<div dir="rtl">

# جيم نبض — نموذج موقع جيم: حصص وجدول أسبوعي ومدربين واشتراكات وحجز حصة تجريبية

**Live:** https://nabd-gym-demo.pages.dev

**النموذج المباشر:** https://nabd-gym-demo.pages.dev

موقع جيم: ست حصص بمددها ومستوياتها، جدول أسبوعي كامل، صفحة لكل مدرب، ثلاث باقات اشتراك بأسعارها، وحجز حصة تجريبية بيوصل على واتساب.

## إيه اللي جواه

- ١٨ صفحة: الحصص، الجدول، الاشتراكات، المدربين، وصفحة لكل مدرب.
- جدول أسبوعي من السبت للجمعة باليوم والوقت والحصة والمدة.
- ثلاث باقات بأسعارها ومميزاتها، وملاحظات الدفع والتجميد.
- نموذج حصة تجريبية بيبعت الاسم والموبايل والحصة واليوم على واتساب.

## فكرة الملف الواحد

كل النصوص والأسعار والصور والألوان ورقم الواتساب في ملف واحد: `site.config.js`.
الهيدر والفوتر وعنوان الصفحة وOpen Graph وخريطة الموقع في `engine/common.mjs`، و`build.mjs` بيولّد الصفحات من الإعداد.
يعني نسخة باسم عميل تاني = تعديل ملف واحد وإعادة بناء.

## التشغيل

```bash
node build.mjs
```

بيطلع الموقع كامل في مجلد `dist/` من غير أي مكتبات خارجية — Node بس.

النشر على Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name nabd-gym-demo
```

## صورة

![جيم نبض على الموبايل](preview.png)

</div>

---

## English

# Nabd Fitness — A gym site demo: classes, a weekly schedule, coaches, membership plans and trial booking

**Live demo:** https://nabd-gym-demo.pages.dev

A gym site: six classes with length and level, a full weekly schedule, a page per coach, three membership plans with prices, and trial booking that arrives on WhatsApp.

### What is in it

- 18 pages: classes, schedule, membership, coaches, and a page per coach.
- A weekly schedule Saturday to Friday with day, time, class and length.
- Three membership plans with prices, features and payment notes.
- A trial form that sends name, phone, class and preferred day to WhatsApp.

### The one-config-file idea

All copy, prices, photos, colours and the WhatsApp number live in one file: `site.config.js`.
The header, footer, page head, Open Graph and sitemap live in `engine/common.mjs`, and `build.mjs` generates the pages from the config.
A version under a different client's name means editing one file and rebuilding.

### Run it

```bash
node build.mjs
```

This writes the whole site into `dist/` with no dependencies beyond Node.

Deploy to Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name nabd-gym-demo
```

### Preview

![Nabd Fitness on a phone](preview.png)

---

Pages: ١٨ صفحة (٩ لكل لغة) · Arabic first with an English toggle · Built by [Alaa Ali](https://dr-alaa-ali.pages.dev)

## What it does not do

This is a demo with sample data. There is no database, no login and no payments; the data resets when you reload.
