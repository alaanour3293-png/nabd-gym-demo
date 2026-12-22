import fs from 'node:fs';
import cfg from './site.config.js';
import { esc, t, num, money, waLink, telLink, write, copyAssets, themeCSS, favicon, page, sitemap, robots, headersFile } from './engine/common.mjs';

const DIST = 'dist';
const img = (n) => `/assets/img/${n}`;
const CLASS = (s) => cfg.classes.find((c) => c.slug === s);
const P = (lang, path) => (lang === 'ar' ? path : `/en${path}`);

const U = {
  classes: { ar: 'الحصص', en: 'Classes' },
  allClasses: { ar: 'كل الحصص', en: 'All classes' },
  book: { ar: 'احجز الحصة', en: 'Book this class' },
  trial: { ar: 'احجز حصة تجريبية', en: 'Book a trial session' },
  plans: { ar: 'الاشتراكات', en: 'Membership' },
  allPlans: { ar: 'الاشتراكات والأسعار', en: 'Membership and prices' },
  join: { ar: 'اشترك على واتساب', en: 'Join on WhatsApp' },
  trainers: { ar: 'المدربين', en: 'Coaches' },
  allTrainers: { ar: 'كل المدربين', en: 'All coaches' },
  profile: { ar: 'صفحة المدرب', en: 'Coach profile' },
  schedule: { ar: 'جدول الحصص', en: 'Class schedule' },
  mins: { ar: 'دقيقة', en: 'min' },
  popular: { ar: 'الأكثر طلبًا', en: 'Most popular' },
  month: { ar: 'شهريًا', en: 'per month' },
  featured: { ar: 'حصص مختارة', en: 'Selected classes' },
  day: { ar: 'اليوم', en: 'Day' },
  time: { ar: 'الوقت', en: 'Time' },
  classCol: { ar: 'الحصة', en: 'Class' },
  certs: { ar: 'شهادات واعتمادات', en: 'Certificates' },
  contactCoach: { ar: 'كلم المدرب على واتساب', en: 'Message the coach' },
  back: { ar: 'كل المدربين', en: 'All coaches' },
  hours: { ar: 'المواعيد', en: 'Opening hours' },
};

function classCard(c, lang) {
  const href = P(lang, `/classes/#${c.slug}`);
  const wa = waLink(cfg, `${t(cfg.waMessages.trial, lang)}\n${t(c.name, lang)}`);
  return `<article class="card class-card" id="${c.slug}">
  <a class="card-media" href="${href}" aria-label="${esc(t(c.name, lang))}"><img src="${img(c.photo)}" alt="${esc(t(c.name, lang))}" loading="lazy" width="600" height="400"></a>
  <div class="card-body">
    <div class="listing-specs"><span><b>${c.mins}</b> ${esc(t(U.mins, lang))}</span><span>${esc(t(c.level, lang))}</span></div>
    <h3 class="card-title"><a href="${href}">${esc(t(c.name, lang))}</a></h3>
    <p class="card-text">${esc(t(c.desc, lang))}</p>
    <div class="card-foot"><a class="btn btn-primary btn-sm" href="${wa}" target="_blank" rel="noopener">${esc(t(U.book, lang))}</a></div>
  </div>
</article>`;
}
const classGrid = (items, lang, cls = 'grid grid-3') => `<div class="${cls}">${items.map((c) => classCard(c, lang)).join('')}</div>`;

function planCard(p, lang) {
  const wa = waLink(cfg, `${t({ ar: 'السلام عليكم، عايز أشترك في باقة', en: 'Hello, I would like to join the plan' }, lang)} ${t(p.name, lang)} — ${money(p.price, cfg, lang)}.`);
  const feats = p.features.map((f) => `<li>${esc(t(f, lang))}</li>`).join('');
  return `<article class="card plan${p.popular ? ' plan--popular' : ''}">
  ${p.popular ? `<span class="badge badge-plan">${esc(t(U.popular, lang))}</span>` : ''}
  <div class="card-body">
    <h3 class="card-title">${esc(t(p.name, lang))}</h3>
    <p class="plan-tagline">${esc(t(p.tagline, lang))}</p>
    <p class="plan-price">${money(p.price, cfg, lang)} <span>${esc(t(U.month, lang))}</span></p>
    <ul class="plan-features">${feats}</ul>
    <a class="btn ${p.popular ? 'btn-primary' : 'btn-ghost'} btn-block" href="${wa}" target="_blank" rel="noopener">${esc(t(U.join, lang))}</a>
  </div>
</article>`;
}

function trainerCard(tr, lang) {
  const href = P(lang, `/trainer/${tr.slug}/`);
  return `<article class="card trainer-card">
  <a class="card-media card-media--tall" href="${href}" aria-label="${esc(t(tr.name, lang))}"><img src="${img(tr.photo)}" alt="${esc(t(tr.name, lang))}" loading="lazy" width="600" height="750"></a>
  <div class="card-body">
    <h3 class="card-title"><a href="${href}">${esc(t(tr.name, lang))}</a></h3>
    <p class="plan-tagline">${esc(t(tr.role, lang))}</p>
    <div class="card-foot"><a class="btn btn-ghost btn-sm" href="${href}">${esc(t(U.profile, lang))}</a></div>
  </div>
</article>`;
}

function trialForm(lang) {
  const T = cfg.trial;
  const classOpts = cfg.classes.map((c) => `<option value="${esc(t(c.name, lang))}">${esc(t(c.name, lang))}</option>`).join('');
  const dayOpts = cfg.schedule.map((d) => `<option value="${esc(t(d.day, lang))}">${esc(t(d.day, lang))}</option>`).join('');
  return `<form id="trial-form" class="summary" novalidate>
    <h2 style="font-size:1.1rem">${esc(t(T.title, lang))}</h2>
    <p class="card-text">${esc(t(T.lead, lang))}</p>
    <div class="form-grid">
      <div class="field"><label for="t-name">${esc(t(T.fields.name, lang))}</label><input id="t-name" name="name" required></div>
      <div class="field"><label for="t-phone">${esc(t(T.fields.phone, lang))}</label><input id="t-phone" name="phone" inputmode="tel" required></div>
      <div class="field"><label for="t-class">${esc(t(T.fields.class, lang))}</label><select id="t-class" name="class">${classOpts}</select></div>
      <div class="field"><label for="t-day">${esc(t(T.fields.day, lang))}</label><select id="t-day" name="day">${dayOpts}</select></div>
    </div>
    <button class="btn btn-wa btn-lg btn-block" type="submit">${esc(t(T.cta, lang))}</button>
    <p class="card-text" id="trial-msg" style="margin-top:8px"></p>
  </form>`;
}

function trialScript(lang) {
  const T = cfg.trial;
  const need = t({ ar: 'اكتب الاسم ورقم الموبايل.', en: 'Please add your name and phone number.' }, lang);
  return `<script>(function(){var f=document.getElementById('trial-form');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f);var el=document.getElementById('trial-msg');if(!d.get('name')||!d.get('phone')){el.textContent=${JSON.stringify(need)};return;}var m=[${JSON.stringify(t(T.title, lang))},'',${JSON.stringify(t(T.fields.name, lang))}+': '+d.get('name'),${JSON.stringify(t(T.fields.phone, lang))}+': '+d.get('phone'),${JSON.stringify(t(T.fields.class, lang))}+': '+d.get('class'),${JSON.stringify(t(T.fields.day, lang))}+': '+d.get('day')].join('\\n');window.open('https://wa.me/${cfg.whatsapp}?text='+encodeURIComponent(m),'_blank','noopener');});})();</script>`;
}

function scheduleTable(lang) {
  const rows = cfg.schedule.map((d) => d.slots.map((s, i) => {
    const c = CLASS(s.class);
    return `<tr>${i === 0 ? `<th scope="row" rowspan="${d.slots.length}">${esc(t(d.day, lang))}</th>` : ''}<td dir="ltr" class="sched-time">${esc(s.time)}</td><td><a href="${P(lang, `/classes/#${c.slug}`)}">${esc(t(c.name, lang))}</a></td><td>${c.mins} ${esc(t(U.mins, lang))}</td></tr>`;
  }).join('')).join('');
  return `<table class="hours-table sched-table"><thead><tr><th scope="col">${esc(t(U.day, lang))}</th><th scope="col">${esc(t(U.time, lang))}</th><th scope="col">${esc(t(U.classCol, lang))}</th><th scope="col">${esc(t({ ar: 'المدة', en: 'Length' }, lang))}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function homeBody(lang) {
  const featured = cfg.featuredClasses.map(CLASS);
  const whys = [
    { h: { ar: 'حصص كل يوم', en: 'Classes every day' }, p: { ar: 'قوة وكارديو وHIIT ومات، من السبت للجمعة، الصبح وبعد الشغل.', en: 'Strength, cardio, HIIT and mat, Saturday to Friday, mornings and after work.' } },
    { h: { ar: 'مدرب معاك', en: 'A coach with you' }, p: { ar: 'المدرب بيظبط الوزن ويصحح الحركة، ومش هتتمرن لوحدك في أول شهر.', en: 'The coach sets the weight and corrects your form, so you are not training alone in your first month.' } },
    { h: { ar: 'اشتراك شهري', en: 'Monthly membership' }, p: { ar: 'بدون رسوم تسجيل ولا عقد سنوي، وأول حصة تجريبية مجانية.', en: 'No joining fee, no yearly contract, and the first trial session is free.' } },
  ].map((w) => `<article class="card"><div class="card-body"><h3 class="card-title">${esc(t(w.h, lang))}</h3><p class="card-text">${esc(t(w.p, lang))}</p></div></article>`).join('');
  return `<section class="hero"><div class="container hero-inner"><div class="hero-copy">
    <span class="kicker">${esc(t({ ar: 'جيم في كفر الشيخ', en: 'A gym in Kafr El Sheikh' }, lang))}</span>
    <h1>${esc(t({ ar: 'تمرين بجد، ومتابعة من مدرب', en: 'Train properly, with a coach watching' }, lang))}</h1>
    <p class="lead">${esc(t({ ar: 'صالة أوزان وأجهزة وكارديو، وحصص جماعية كل يوم بجدول ثابت، واشتراك شهري بدون رسوم تسجيل. ابعت لنا على واتساب واحجز حصتك التجريبية المجانية.', en: 'A weights floor, machines and cardio, group classes every day on a fixed schedule, and a monthly membership with no joining fee. Message us on WhatsApp and book your free trial session.' }, lang))}</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="${P(lang, '/plans/')}">${esc(t(U.allPlans, lang))}</a>
      <a class="btn btn-wa btn-lg" href="${waLink(cfg, t(cfg.waMessages.header, lang))}" target="_blank" rel="noopener">${esc(t(U.trial, lang))}</a>
    </div>
  </div><div class="hero-media">
    <img src="${img('hero.jpg')}" alt="${esc(t({ ar: 'صالة الأوزان في الجيم', en: 'The weights floor at the gym' }, lang))}" width="1200" height="900" fetchpriority="high">
  </div></div></section>
<section class="section"><div class="container">
  <div class="section-head"><div><h2>${esc(t(U.featured, lang))}</h2><p class="lead">${esc(t({ ar: 'الحصص اللي بتيجي عليها أكتر — والجدول الكامل في صفحة الجدول.', en: 'The classes people come for most, with the full week on the schedule page.' }, lang))}</p></div><a class="btn btn-ghost btn-sm" href="${P(lang, '/classes/')}">${esc(t(U.allClasses, lang))}</a></div>
  ${classGrid(featured, lang)}
</div></section>
<section class="section section--tint"><div class="container"><div class="grid grid-3">${whys}</div></div></section>
<section class="section"><div class="container">
  <div class="section-head"><div><h2>${esc(t(U.allPlans, lang))}</h2></div><a class="btn btn-ghost btn-sm" href="${P(lang, '/plans/')}">${esc(t({ ar: 'التفاصيل', en: 'Details' }, lang))}</a></div>
  <div class="grid grid-3">${cfg.plans.map((p) => planCard(p, lang)).join('')}</div>
</div></section>
<section class="section section--tint"><div class="container"><div class="split" style="align-items:start">
  ${trialForm(lang)}
  <div>
    <div class="notice">${esc(t(cfg.trial.note, lang))}</div>
    <div class="hero-media" style="margin-top:16px"><img src="${img('gym1.jpg')}" alt="${esc(t({ ar: 'صالة الجيم', en: 'The gym floor' }, lang))}" width="1200" height="900" loading="lazy"></div>
  </div>
</div></div></section>
${trialScript(lang)}`;
}

function classesBody(lang) {
  return `<section class="section"><div class="container">
    <h1>${esc(t(U.allClasses, lang))}</h1>
    <p class="lead">${esc(t({ ar: '٦ حصص في الأسبوع بنفس المدربين، والميعاد الثابت في صفحة الجدول. اضغط على أي حصة تحجزها على واتساب.', en: 'Six classes through the week with the same coaches, and the fixed times on the schedule page. Tap any class to book it on WhatsApp.' }, lang))}</p>
    ${classGrid(cfg.classes, lang, 'grid grid-2')}
    <div class="band" style="margin-top:34px"><div><h2>${esc(t(U.schedule, lang))}</h2><p>${esc(t({ ar: 'الجدول الأسبوعي كامل باليوم والوقت والمدة.', en: 'The full week with the day, the time and how long each class runs.' }, lang))}</p></div><a class="btn btn-primary btn-lg" href="${P(lang, '/schedule/')}">${esc(t(U.schedule, lang))}</a></div>
  </div></section>`;
}

function scheduleBody(lang) {
  return `<section class="section"><div class="container">
    <h1>${esc(t(U.schedule, lang))}</h1>
    <p class="lead">${esc(t({ ar: 'الجدول ثابت كل أسبوع. الوصول قبل الحصة بـ ١٠ دقايق، والحصة بتبدأ في ميعادها.', en: 'The same schedule every week. Arrive ten minutes before, and classes start on time.' }, lang))}</p>
    ${scheduleTable(lang)}
    <div class="notice" style="margin-top:18px">${esc(t({ ar: 'الحصص الجماعية مشتركة لأعضاء بلس وبريميوم، والأساسي بيشمل الصالة والأجهزة.', en: 'Group classes are included for Plus and Premium members; Basic covers the floor and machines.' }, lang))}</div>
    <div class="hero-actions" style="margin-top:20px"><a class="btn btn-wa btn-lg" href="${waLink(cfg, t(cfg.waMessages.header, lang))}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, lang))}</a><a class="btn btn-ghost btn-lg" href="${P(lang, '/plans/')}">${esc(t(U.allPlans, lang))}</a></div>
  </div></section>`;
}

function plansBody(lang) {
  const notes = cfg.planNotes.map((n) => `<li>${esc(t(n, lang))}</li>`).join('');
  return `<section class="section"><div class="container">
    <h1>${esc(t(U.allPlans, lang))}</h1>
    <p class="lead">${esc(t({ ar: '٣ اشتراكات شهرية، والفرق بينهم في الحصص الجماعية والمتابعة الشخصية. مفيش رسوم تسجيل في أي باقة.', en: 'Three monthly memberships; the difference is group classes and personal coaching. No joining fee on any plan.' }, lang))}</p>
    <div class="grid grid-3" style="margin-top:26px">${cfg.plans.map((p) => planCard(p, lang)).join('')}</div>
    <ul class="plan-notes">${notes}</ul>
    <div class="split" style="align-items:start;margin-top:30px">
      ${trialForm(lang)}
      <div><div class="hero-media"><img src="${img('gym2.jpg')}" alt="${esc(t({ ar: 'أجهزة الجيم', en: 'Gym machines' }, lang))}" width="1200" height="900" loading="lazy"></div></div>
    </div>
  </div></section>
${trialScript(lang)}`;
}

function trainersBody(lang) {
  return `<section class="section"><div class="container">
    <h1>${esc(t(U.allTrainers, lang))}</h1>
    <p class="lead">${esc(t({ ar: '٣ مدربين، كل واحد مسؤول عن نوع تمرين. تعرف مين بيقف معاك قبل ما تشترك.', en: 'Three coaches, each responsible for one kind of training, so you know who will be with you before you join.' }, lang))}</p>
    <div class="grid grid-3" style="margin-top:26px">${cfg.trainers.map((tr) => trainerCard(tr, lang)).join('')}</div>
  </div></section>`;
}

function trainerBody(lang, tr) {
  const certs = tr.certs.map((c) => `<li>${esc(t(c, lang))}</li>`).join('');
  const wa = waLink(cfg, `${t({ ar: 'السلام عليكم، عايز أتمرن مع', en: 'Hello, I would like to train with' }, lang)} ${t(tr.name, lang)}.`);
  return `<section class="section"><div class="container"><div class="split" style="align-items:start">
    <div class="hero-media"><img src="${img(tr.photo)}" alt="${esc(t(tr.name, lang))}" width="900" height="1100"></div>
    <div>
      <span class="kicker">${esc(t(tr.role, lang))}</span>
      <h1>${esc(t(tr.name, lang))}</h1>
      <p class="lead">${esc(t(tr.bio, lang))}</p>
      <h2 style="font-size:1.1rem;margin-top:18px">${esc(t(U.certs, lang))}</h2>
      <ul class="plan-features">${certs}</ul>
      <div class="hero-actions" style="margin-top:20px">
        <a class="btn btn-wa btn-lg" href="${wa}" target="_blank" rel="noopener">${esc(t(U.contactCoach, lang))}</a>
        <a class="btn btn-ghost btn-lg" href="${P(lang, '/trainers/')}">${esc(t(U.back, lang))}</a>
      </div>
    </div>
  </div></div></section>`;
}

function contactBody(lang) {
  const map = `<iframe title="${esc(t({ ar: 'خريطة الجيم', en: 'Gym map' }, lang))}" src="https://maps.google.com/maps?q=${encodeURIComponent(cfg.mapQuery)}&z=14&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  return `<section class="section"><div class="container"><h1>${esc(t({ ar: 'الجيم والمواعيد', en: 'The gym and opening hours' }, lang))}</h1>
    <div class="split" style="align-items:start"><div>
      <p>${esc(t(cfg.address, lang))}</p>
      <table class="hours-table"><tbody>
        <tr><th scope="row">${esc(t({ ar: 'السبت — الخميس', en: 'Sat — Thu' }, lang))}</th><td dir="ltr">6:00 — 23:00</td></tr>
        <tr><th scope="row">${esc(t({ ar: 'الجمعة', en: 'Friday' }, lang))}</th><td dir="ltr">14:00 — 23:00</td></tr>
      </tbody></table>
      <div class="hero-actions">
        <a class="btn btn-wa" href="${waLink(cfg, t(cfg.waMessages.header, lang))}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, lang))}</a>
        <a class="btn btn-ghost" href="${telLink(cfg)}" dir="ltr">${esc(cfg.phoneDisplay)}</a>
      </div>
    </div><div class="map-wrap">${map}</div></div>
    <div class="split" style="align-items:start;margin-top:30px">${trialForm(lang)}<div><div class="notice">${esc(t(cfg.trial.note, lang))}</div></div></div>
  </div></section>
${trialScript(lang)}`;
}

const pages = [
  {
    key: 'home', pathAr: '/', pathEn: '/en/',
    title: { ar: 'جيم نبض — صالة أوزان وحصص جماعية في كفر الشيخ', en: 'Nabd Fitness — weights floor and group classes in Kafr El Sheikh' },
    desc: { ar: 'جيم في كفر الشيخ: صالة أوزان وأجهزة وكارديو، حصص قوة وHIIT ومات كل يوم، ٣ مدربين، واشتراك شهري من ٤٥٠ جنيه بدون رسوم تسجيل.', en: 'A gym in Kafr El Sheikh: weights floor, machines and cardio, daily strength, HIIT and mat classes, three coaches, and monthly membership from 450 EGP with no joining fee.' },
    body: homeBody,
  },
  {
    key: 'classes', pathAr: '/classes/', pathEn: '/en/classes/',
    title: { ar: 'الحصص الجماعية — جيم نبض', en: 'Group classes — Nabd Fitness' },
    desc: { ar: '٦ حصص: قوة وأوزان، HIIT، مات ويوجا، كارديو، كور، وتعريف بالأجهزة، بالمدة والمستوى.', en: 'Six classes: strength, HIIT, mat and yoga, cardio, core and a machines induction, with length and level.' },
    body: classesBody,
  },
  {
    key: 'schedule', pathAr: '/schedule/', pathEn: '/en/schedule/',
    title: { ar: 'جدول الحصص الأسبوعي — جيم نبض', en: 'Weekly class schedule — Nabd Fitness' },
    desc: { ar: 'جدول الحصص من السبت للجمعة: اليوم والوقت والحصة والمدة، ثابت كل أسبوع.', en: 'The class schedule Saturday to Friday: day, time, class and length, the same every week.' },
    body: scheduleBody,
  },
  {
    key: 'plans', pathAr: '/plans/', pathEn: '/en/plans/',
    title: { ar: 'الاشتراكات والأسعار — جيم نبض', en: 'Membership and prices — Nabd Fitness' },
    desc: { ar: '٣ اشتراكات شهرية: أساسي ٤٥٠، بلس ٧٥٠، بريميوم ١٢٠٠ جنيه، بدون رسوم تسجيل، وأول حصة تجريبية مجانية.', en: 'Three monthly plans: Basic 450, Plus 750 and Premium 1200 EGP, with no joining fee and a free first trial session.' },
    body: plansBody,
  },
  {
    key: 'trainers', pathAr: '/trainers/', pathEn: '/en/trainers/',
    title: { ar: 'المدربين — جيم نبض', en: 'Coaches — Nabd Fitness' },
    desc: { ar: 'مدربين القوة والمات والكارديو في الجيم، وصفحة لكل مدرب فيها تخصصه وشهاداته.', en: 'The strength, mat and cardio coaches at the gym, each with a page showing their specialty and certificates.' },
    body: trainersBody,
  },
  ...cfg.trainers.map((tr) => ({
    key: 'trainer', navKey: 'trainers',
    pathAr: `/trainer/${tr.slug}/`, pathEn: `/en/trainer/${tr.slug}/`,
    title: { ar: `${t(tr.name, 'ar')} — ${t(tr.role, 'ar')} | جيم نبض`, en: `${t(tr.name, 'en')} — ${t(tr.role, 'en')} | Nabd Fitness` },
    desc: { ar: `${t(tr.name, 'ar')}، ${t(tr.role, 'ar')} في جيم نبض. ${t(tr.bio, 'ar')}`, en: `${t(tr.name, 'en')}, ${t(tr.role, 'en')} at Nabd Fitness. ${t(tr.bio, 'en')}` },
    body: (l) => trainerBody(l, tr), image: img(tr.photo),
  })),
  {
    key: 'contact', pathAr: '/contact/', pathEn: '/en/contact/',
    title: { ar: 'الجيم والمواعيد — جيم نبض', en: 'The gym and opening hours — Nabd Fitness' },
    desc: { ar: 'عنوان الجيم في كفر الشيخ، مواعيد العمل، الخريطة، ورقم الواتساب لحجز حصة تجريبية.', en: 'The gym address in Kafr El Sheikh, opening hours, the map, and the WhatsApp number to book a trial session.' },
    body: contactBody,
  },
];

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyAssets('assets', DIST);
write(DIST, 'assets/theme.css', themeCSS(cfg));
write(DIST, 'favicon.svg', favicon(cfg));
write(DIST, 'robots.txt', robots(cfg));
write(DIST, 'sitemap.xml', sitemap(cfg, pages));
write(DIST, '_headers', headersFile());
let n = 0;
for (const pg of pages) {
  for (const lang of ['ar', 'en']) {
    write(DIST, (lang === 'ar' ? pg.pathAr.slice(1) : pg.pathEn.slice(1)) + 'index.html', page(cfg, lang, pg, pg.body(lang)));
    n++;
  }
}
console.log('built ' + n + ' pages');
