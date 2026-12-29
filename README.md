<div align="center">

# EnglishPro

**Learn • Practice • Grow**

پلتفرم فارسی و راست‌چین آموزش زبان انگلیسی<br>
A Persian-first (RTL) platform for teaching English

[![CI](https://github.com/AmirrezaArezoumand/English-class/actions/workflows/ci.yml/badge.svg)](https://github.com/AmirrezaArezoumand/English-class/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-20232a?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ed?logo=docker&logoColor=white)

<img src="docs/screenshots/home-desktop.jpg" alt="صفحه‌ی اصلی در دسکتاپ" width="100%">

<img src="docs/screenshots/home-mobile-gold.jpg" alt="بنفش و طلایی" width="19%">
<img src="docs/screenshots/home-mobile-blue.jpg" alt="آبی" width="19%">
<img src="docs/screenshots/home-mobile.jpg" alt="نئونی" width="19%">
<img src="docs/screenshots/home-mobile-purple.jpg" alt="بنفش و فیروزه‌ای" width="19%">
<img src="docs/screenshots/home-mobile-light.jpg" alt="سفید" width="19%">

<sub>تصاویر صفحهٔ اصلی با محتوای نمایشی گرفته شده‌اند.</sub>

</div>

<div dir="rtl">

## نسخهٔ نمایشی

[نمایش نسخهٔ عمومی EnglishPro](https://englishpro-arez.vercel.app/)

در Vercel، اگر `DATABASE_URL` تنظیم نشده باشد، نسخهٔ نمایشی با دوره‌های نمونه، جست‌وجو، تمرین و تعیین سطح کوتاه نمایش داده می‌شود. برای اجرای همین حالت روی رایانه، `SHOWCASE=1` را بدون `DATABASE_URL` تنظیم کنید. در این حالت ثبت‌نام، پیامک، پرداخت و ذخیرهٔ اطلاعات کاربران غیرفعال است. برای راه‌اندازی کامل، مراحل پایین را دنبال کنید.

با پنج دکمهٔ زیر بنر، رنگ‌بندی بنفش و طلایی، آبی، نئونی، بنفش و فیروزه‌ای یا سفید را انتخاب کنید. انتخاب شما در مرورگر ذخیره می‌شود. تنظیمات نمایش از منوی «درباره ما» در دسکتاپ و «تنظیمات» در موبایل هم در دسترس است.

## امکانات

| برای زبان‌آموز | برای مدیر سایت |
|---|---|
| دوره‌ی ویدیویی با ادامه از همان‌جا | ساخت دوره، فصل و درس و آپلود ویدیو |
| آزمون، تکلیف و درصد پیشرفت | طراحی آزمون و تصحیح تکلیف |
| گواهی PDF با صفحه‌ی اعتبارسنجی | کلاس زنده و زمان‌بندی تعیین سطح |
| کلاس زنده و رزرو تعیین سطح | کد تخفیف و سفارش‌ها |
| خرید دوره با درگاه پرداخت | ویرایش صفحه‌ی اصلی، بلاگ و منابع |
| بلاگ و منابع رایگان | مدیریت کاربران و پیام‌ها |

- ورود بدون رمز، با کد پیامکی
- تاریخ شمسی، ساعت تهران و اعداد فارسی
- حالت تیره و روشن، طراحی موبایل‌محور با نوار پایین

<div align="center">
<img src="docs/screenshots/admin.jpg" alt="پنل مدیریت" width="80%">
</div>

## فناوری‌ها

| بخش | ابزار |
|---|---|
| برنامه | Next.js (App Router)، React، TypeScript |
| ظاهر | Tailwind CSS، فونت وزیرمتن |
| داده | PostgreSQL، Prisma، اعتبارسنجی با Zod |
| فایل و ویدیو | فضای سازگار با S3 |
| پیامک | کاوه‌نگار یا SMS.ir |
| پرداخت | زرین‌پال |
| استقرار | Docker Compose، Caddy |

## شروع سریع

پیش‌نیاز: Node.js نسخه‌ی 22.18 یا بالاتر (پیشنهاد: 24) و PostgreSQL 16.

<div dir="ltr">

```bash
git clone https://github.com/AmirrezaArezoumand/English-class.git
cd English-class
cp .env.example .env          # DATABASE_URL and AUTH_SECRET must be set
npm ci
npm run db:migrate
npm run dev                   # http://localhost:3000
```

</div>

`AUTH_SECRET` را با این دستور بسازید:

<div dir="ltr">

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

</div>

اگر Docker دارید، `docker compose up -d` پایگاه داده و فضای S3 آزمایشی را بالا می‌آورد.
بدون Docker، PostgreSQL را نصب کنید. برای امتحان آپلود هم (با Python) این دو دستور را در یک ترمینال جدا بزنید:

<div dir="ltr">

```bash
pip install "moto[server]"
moto_server -p 9000
```

</div>

سپس یک‌بار `npm run storage:setup` را اجرا کنید.

**ورود و پنل مدیریت:** در حالت توسعه، کد ورود در ترمینال چاپ می‌شود. پس از اولین ورود:

<div dir="ltr">

```bash
npm run make-admin -- 09121234567
```

</div>

## تنظیمات

همه‌ی تنظیمات در `.env` است؛ نمونه‌ی کامل در [`.env.example`](.env.example).

| متغیر | کاربرد |
|---|---|
| `DATABASE_URL` | نشانی PostgreSQL |
| `AUTH_SECRET` | کلید محرمانه، دست‌کم ۳۲ نویسه |
| `APP_ORIGIN` | نشانی عمومی سایت |
| `SMS_PROVIDER` | `console` (فقط توسعه)، `kavenegar` یا `smsir` |
| `S3_*` | فضای ذخیره‌سازی فایل و ویدیو |
| `PAYMENT_PROVIDER` | `mock` (فقط توسعه) یا `zarinpal` |

## دستورها

| دستور | کار |
|---|---|
| `npm run dev` | اجرای توسعه |
| `npm run build` | ساخت نسخه‌ی production |
| `npm test` | تست‌ها (تست‌های پایگاه داده با `TEST_DATABASE_URL`) |
| `npm run typecheck` | بررسی تایپ‌ها |
| `npm run db:migrate` | اعمال تغییرات پایگاه داده |

## استقرار

روی یک سرور لینوکسی، با HTTPS خودکار و پشتیبان روزانه‌ی پایگاه داده. راهنمای کامل: **[docs/05-deploy.md](docs/05-deploy.md)**

<div dir="ltr">

```bash
cp deploy/env.example .env.production   # fill in every value
docker compose -f compose.prod.yaml --env-file .env.production up -d --build
```

</div>

## ساختار پروژه

<div dir="ltr">

```text
src/app          pages and routes
src/features     auth, courses, payments, live, placement, learning, content
src/services     sms, storage, payment (swappable adapters)
src/components   shared UI
prisma           schema and migrations
deploy           Caddy, backup and smoke test
```

</div>

## امنیت

- بررسی نقش در سمت سرور برای همه‌ی عملیات محافظت‌شده
- محدودیت تعداد برای کد ورود و فرم تماس
- CSP با nonce و هدرهای محافظتی
- ویدیو و تکلیف با لینک موقت و امضاشده
- رمزها و کلیدها هرگز در مخزن قرار نمی‌گیرند

## هنوز آزمایش نشده

ارسال پیامک با حساب واقعی، فضای S3 ایرانی، درگاه زرین‌پال با حساب واقعی و اجرا روی دامنه‌ی واقعی.

## مستندات

| سند | موضوع |
|---|---|
| [ریسک‌ها](docs/00-risks.md) | استقرار، پرداخت، پیامک |
| [معماری](docs/01-architecture.md) | استک و تصمیم‌ها |
| [مدل داده](docs/02-data-model.md) | موجودیت‌ها و قواعد |
| [نقشه‌ی صفحات](docs/03-sitemap.md) | مسیرها و دسترسی‌ها |
| [نقشه‌ی راه](docs/04-roadmap.md) | فازها و خلاصه‌ی وضعیت |
| [استقرار](docs/05-deploy.md) | نصب روی سرور |
| [راهنمای استفاده](docs/06-usage.md) | دوره، کلاس، پرداخت، گواهی و محتوا |

## روش کار با Git

`main` همیشه پایدار است. هر کار روی شاخه‌ی جدا انجام و پس از تأیید ادغام می‌شود. پیام کامیت‌ها به سبک [Conventional Commits](https://www.conventionalcommits.org) است.

</div>
