# مدل داده

تعریف کامل: [schema.draft.prisma](schema.draft.prisma)

```mermaid
erDiagram
  User ||--o| TeacherProfile : has
  TeacherProfile ||--o{ Course : teaches
  TeacherProfile ||--o{ LiveClass : holds
  TeacherProfile ||--o{ InterviewSlot : offers
  Course ||--o{ Chapter : contains
  Chapter ||--o{ Lesson : contains
  Lesson ||--o| Quiz : has
  Lesson ||--o| Assignment : has
  User ||--o{ Enrollment : owns
  Course ||--o{ Enrollment : grants
  User ||--o{ Order : places
  Order ||--o{ OrderItem : includes
  Order ||--o{ Payment : paid_by
  LiveClass ||--o{ ClassRegistration : has
  User ||--o{ PlacementRequest : submits
  User ||--o{ Certificate : earns
```

## قواعدی که کد باید تضمین کند

- **چندمدرسی:** دوره، کلاس و زمان مصاحبه همیشه به مدرس وصل‌اند.
- **callback تکراری:** تأیید پرداخت در یک تراکنش، با تغییر وضعیت فقط از `PENDING`؛ `Enrollment` یکتا روی کاربر و دوره.
- **مبلغ:** همیشه در سرور از روی قیمت پایگاه داده محاسبه می‌شود.
- **ظرفیت کلاس و سقف کد تخفیف:** داخل تراکنش با قفل ردیف بررسی می‌شود.
- **رزرو پرداخت‌نشده:** `HELD` با مهلت؛ پس از مهلت آزاد می‌شود. پرداخت موفقِ دیرهنگام بدون ظرفیت، برای پیگیری ادمین علامت می‌خورد.
- **لینک جلسه:** فقط برای ثبت‌نام `CONFIRMED`.
- **آمار صفحه‌ی اصلی:** پیش‌فرض مخفی.
- **آیتم سفارش:** دقیقاً یکی از `courseId` یا `liveClassId` (در migration با CHECK).

> در فاز ۷ به‌جای جدول‌های `Page` و `Stat`، صفحه‌های ثابت و آمار در `SiteSetting` نگه داشته می‌شوند و شکلشان در `src/features/content/settings.ts` بررسی می‌شود.
