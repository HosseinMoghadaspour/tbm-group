# انتشار روی Vercel

این سند برای انتشار **نسخهٔ عمومی/بازبینی** سایت روی Vercel است. پروژه یک اپ Next.js + Payload با PostgreSQL است؛ Vercel خودش دیتابیس و worker ندارد، بنابراین چند مورد باید از قبل آماده شود.

---

## ۱. چیزهایی که Vercel نیاز دارد

| مورد | توضیح |
|---|---|
| حساب Vercel | import از GitHub یا deploy با CLI |
| PostgreSQL میزبانی‌شده | Neon / Vercel Postgres / Supabase. `localhost` روی Vercel کار نمی‌کند. |
| `DATABASE_URL` | رشتهٔ اتصال pooled (برای Neon ترجیحاً `-pooler`) |
| `PAYLOAD_SECRET` | یک رشتهٔ تصادفی طولانی |
| `NEXT_PUBLIC_SERVER_URL` | آدرس عمومی Vercel، مثل `https://tbm-group.vercel.app` |
| `CRON_SECRET` / `PREVIEW_SECRET` | رشته‌های تصادفی |

### محیط اجرا

- Node.js 22 (مطابق `package.json`)
- Install Command: `pnpm install --frozen-lockfile`
- Build Command: طبق `vercel.json` اول مهاجرت‌ها و بعد `pnpm build`
- Output: پیش‌فرض Next.js

---

## ۲. ساخت دیتابیس

### گزینهٔ ساده: Vercel Postgres / Neon

1. در داشبورد Vercel به **Storage** بروید.
2. یک دیتابیس **Postgres** بسازید (پلن رایگان کافی است).
3. آن را به پروژه وصل کنید یا `DATABASE_URL` را از تنظیمات آن بردارید.
4. برای Neon از آدرس **pooled** استفاده کنید.

### اجرای مهاجرت‌ها

`vercel.json` دستور build را طوری تنظیم می‌کند که مهاجرت‌ها روی همان دیتابیس اجرا شوند:

```json
"buildCommand": "DATABASE_URL=\"${DATABASE_URL_UNPOOLED:-$DATABASE_URL}\" pnpm payload migrate && pnpm build"
```

اتصال unpooled برای مهاجرت استفاده می‌شود چون PgBouncer با دستورات DDL مشکل دارد. اگر خواستید مهاجرت را دستی از سیستم خودتان اجرا کنید:

```bash
DATABASE_URL="postgresql://..." pnpm install
DATABASE_URL="postgresql://..." pnpm payload migrate
```

بعد از مهاجرت، دیتابیس خالی است و سایت از محتوای پیش‌فرض/استاتیک استفاده می‌کند. برای محتوای واقعی، ادمین را بسازید و محتوا را وارد کنید.

> اگر دیتابیس توسعه را دارید، آن را به Vercel منتقل نکنید؛ تاریخچهٔ مهاجرت‌های توسعه با فایل‌های فعلی هم‌خوان نیست. از دیتابیس خالی شروع کنید.

---

## ۳. ساخت پروژه در Vercel

1. در Vercel: **Add New → Project**.
2. مخزن `HosseinMoghadaspour/tbm-group` را import کنید.
3. Framework را **Next.js** بگذارید.
4. متغیرهای محیطی را اضافه کنید:

```env
DATABASE_URL=postgresql://...
PAYLOAD_SECRET=...
NEXT_PUBLIC_SERVER_URL=https://<project>.vercel.app
CRON_SECRET=...
PREVIEW_SECRET=...

# اختیاری
DIDAR_API_KEY=
DIDAR_OWNER_ID=
DIDAR_PIPELINE_ID=
DIDAR_PIPELINE_STAGE_ID=
RESEND_API_KEY=                 # کلید واقعی Resend؛ در Git ثبت نشود
LEAD_FROM_EMAIL=no-reply@tbmgroup.ir
LEAD_NOTIFICATION_EMAIL=
MEDIA_BLOB_READ_WRITE_TOKEN=    # توکن مخزن عمومی media در Vercel
PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN= # توکن مخزن خصوصی خروجی AI
NEXT_PUBLIC_INSTAGRAM_URL=https://www.instagram.com/stbilizer_tbm
NEXT_PUBLIC_TELEGRAM_URL=https://t.me/iran_stabilizer
NEXT_PUBLIC_TELEGRAM_STORY_URL=https://t.me/TbmPowersys
NEXT_PUBLIC_EITAA_URL=https://eitaa.com/tbmgroup
NEXT_PUBLIC_RUBIKA_URL=https://rubika.ir/Tbmgroup
NEXT_PUBLIC_BALE_URL=https://ble.ir/tbmpower
NEXT_PUBLIC_WHATSAPP_URL=https://chat.whatsapp.com/4QGzF8tmEwTFS0Qmgospak?s=cl&p=a&iam=2
```

5. Deploy را بزنید.

> اگر آدرس نهایی Vercel را از قبل نمی‌دانید، اولین deploy را با `NEXT_PUBLIC_SERVER_URL` خالی انجام دهید؛ بعد از گرفتن لینک، مقدار را به آدرس Vercel تغییر دهید و **Redeploy** کنید تا canonical و لینک‌ها درست شوند.

---

## ۴. محدودیت‌های Vercel برای این پروژه

### worker و Redis

- Vercel یک فرآیند دائمی برای BullMQ ندارد؛ بنابراین در محیط Vercel صف غیرفعال می‌شود.
- نتیجه: ایمیل خودکار سرنخ، اطلاع‌رسانی فروش و ارسال به وب‌هوک تلفنچی **از طریق worker اجرا نمی‌شود**.
- خود سرنخ در پنل ذخیره می‌شود و مسیر دستی دیدار کار می‌کند.
- برای رفتار کامل (worker + Redis) از Docker/VPS استفاده کنید؛ `docker-compose.yml` آماده است.

### فایل‌های رسانه و ذخیره‌سازی

- مجموعهٔ عمومی Payload با `@payloadcms/storage-vercel-blob` به Blob store عمومی `tbm-group-public-media` متصل است. توکن آن `MEDIA_BLOB_READ_WRITE_TOKEN` است.
- `Media` از آپلود مستقیم کلاینت استفاده می‌کند تا محدودیت 4.5MB آپلود سمت سرور Vercel دور زده شود. فایل‌ها از URL عمومی Blob خوانده می‌شوند؛ دسترسی عمومی این مجموعه با سیاست فعلی سایت سازگار است.
- فایل‌های خام هوش مصنوعی در Blob store جداگانه و خصوصی `tbm-group-private-ai-assets-prod` ذخیره می‌شوند. توکن آن `PRIVATE_ASSETS_BLOB_READ_WRITE_TOKEN` است و فقط سمت سرور استفاده می‌شود.
- مجموعهٔ `content-automation-assets` اکنون فقط متادیتا و pathname خصوصی را در PostgreSQL نگه می‌دارد؛ فایل خام از URL عمومی سرو نمی‌شود. هنگام تأیید سردبیر، برنامه باینری خصوصی را با توکن سرور می‌خواند و آن را به مجموعهٔ عمومی `media` منتقل می‌کند.
- روی Vercel اگر یکی از دو توکن Blob تعریف نشده باشد، برنامه از دیسک موقت استفاده نمی‌کند و با خطای روشن متوقف می‌شود. در توسعهٔ محلی، اگر توکن‌ها تنظیم نشده باشند، ذخیره‌سازی محلی حفظ می‌شود.
- تصاویر استاتیک داخل `public/images` همچنان از خود build سرو می‌شوند.
- **فایل‌های قدیمی خودکار منتقل نمی‌شوند.** محتویات قبلی `public/media` و فایل‌های خصوصی سرور/بکاپ قبلی را به مخزن مناسب منتقل کنید و سپس URL فایل‌های موجود در دیتابیس را بررسی کنید. فایل خصوصی تأییدنشده را به Blob عمومی منتقل نکنید.

#### انتقال فایل‌های قبلی

اسکریپت `pnpm storage:migrate` ابتدا فقط Dry Run انجام می‌دهد و فایل‌های قابل انتقال، فایل‌های گم‌شده و خطاها را گزارش می‌کند. آن را روی سروری اجرا کنید که فایل‌های قدیمی را در اختیار دارد، اما `DATABASE_URL` باید به **همان دیتابیس فعلی Vercel** اشاره کند و هر دو توکن Blob در محیط محلی تعریف شده باشند.

```bash
# مرحلهٔ اول: فقط گزارش، بدون تغییر فایل یا دیتابیس
pnpm storage:migrate

# اگر فایل‌ها و دیتابیس درست شناسایی شدند:
pnpm storage:migrate --apply
```

- مسیر پیش‌فرض رسانه‌های عمومی `public/media` است. برای مسیر دیگری، متغیر `LEGACY_MEDIA_DIR` را قبل از اجرا تنظیم کنید.
- خروجی‌های خصوصی از `private/content-automation-assets` خوانده می‌شوند و فقط به Blob خصوصی منتقل می‌شوند.
- اسکریپت فایل مبدأ را حذف نمی‌کند. پس از تأیید تصاویر و ویدیوها در سایت و فایل‌های AI در پنل، بکاپ قدیمی را جداگانه نگه دارید یا پاک‌سازی کنید.
- قبل از اجرای `--apply` از دیتابیس بکاپ بگیرید و مطمئن شوید `DATABASE_URL` به دیتابیس Production درست متصل است.

### زمان‌بند خودکار

- `autoRun` پی‌لود روی Vercel غیرفعال شده است (`VERCEL=1`).
- برای انتشار زمان‌بندی‌شده/کارهای پس‌زمینه در پروداکشن Vercel، از **Vercel Cron** استفاده کنید:
  ```http
  GET /api/payload-jobs/run?queue=default
  Authorization: Bearer <CRON_SECRET>
  ```
  (Vercel به‌صورت خودکار هدر `Authorization: Bearer $CRON_SECRET` را برای cron می‌فرستد.)

### ایمیل و هوش مصنوعی

- آداپتور Resend در Payload همیشه ثبت است. اگر `RESEND_API_KEY` تعریف نشده باشد، ارسال ایمیل با خطای مشخص رد می‌شود و متن ایمیل در log چاپ نمی‌شود.
- برای فعال‌کردن ایمیل واقعی، کلید را در Environment Variables محیط Production (و Preview برای آزمایش) اضافه کنید؛ دامنهٔ فرستنده را در Resend تأیید کنید و رکوردهای SPF/DKIM را در DNS بسازید.
- `LEAD_FROM_EMAIL` باید روی آدرس یک دامنهٔ تأییدشده باشد. `LEAD_NOTIFICATION_EMAIL` نیز مقصد اعلان‌های فروش است.
- فایل‌های خام AI در Blob خصوصی ذخیره می‌شوند؛ این ذخیره‌سازی به Worker دائمی وابسته نیست، اما اجرای زمان‌بندی‌شدهٔ Jobهای Payload همچنان به Worker/صف دائمی نیاز دارد.

---

## ۵. بعد از deploy

1. `https://<project>.vercel.app/fa` را باز کنید.
2. `https://<project>.vercel.app/admin` وارد شوید. اگر هنوز کاربری ساخته نشده، اولین ادمین را همان‌جا بسازید و بلافاصله رمز را عوض کنید.
3. چند مسیر را تست کنید:
   - `/fa/products`
   - `/fa/contact`
   - `/admin`
   - `/sitemap.xml`
4. لینک را برای بازبینی بفرستید.
5. بعد از تأیید، دامنهٔ نهایی را به پروژه متصل و `NEXT_PUBLIC_SERVER_URL` را با آن هماهنگ کنید. برای worker و صف دائمی از Docker/VPS استفاده کنید؛ Blob رسانه در Vercel اکنون پایدار است.

---

## ۷. انتشار بازبینی فعلی

| مورد | مقدار |
|---|---|
| آدرس سایت | https://tbm-group-omega.vercel.app |
| پنل مدیریت | https://tbm-group-omega.vercel.app/admin |
| پروژهٔ Vercel | `tbm-group` در حساب `hosseinmoghadaspour0636-2289` |
| دیتابیس | Neon با نام `tbm-group-db` (منطقهٔ `iad1`)، متصل به همان پروژه |
| وضعیت | Production، وضعیت Ready |

- مهاجرت‌ها هنگام build روی همین دیتابیس اجرا شده‌اند و پنل ادمین کار می‌کند.
- اولین کاربر ادمین ساخته شده است؛ رمز اولیه را صاحب پروژه باید در اولین ورود عوض کند.
- فرم درخواست مشاوره روی همین محیط تست شد و سرنخ در دیتابیس ذخیره می‌شود (`/api/leads/request`).
- صفحات `/fa`، `/en`، `/ar`، محصولات، مقالات، تماس، `sitemap.xml`، `robots.txt` و `llms.txt` پاسخ ۲۰۰ می‌دهند.
- محدودیت‌ها: بدون worker دائمی/Redis در Vercel؛ ارسال ایمیل تا افزودن کلید واقعی Resend فعال نیست؛ فایل‌های قدیمی رسانه هنوز باید به Blobهای جدید منتقل شوند.
- محتوای صفحات از دادهٔ استاتیک پروژه می‌آید. مقالات، ویدیوها و ارائه‌های پیش‌فرض سه‌زبانه نیز به‌صورت داخلی در مخزن قرار دارند و تا زمان انتشار نسخهٔ CMS با همان نشانی (slug) در سایت نمایش داده می‌شوند؛ با انتشار نسخهٔ CMS، محتوای پنل جایگزین می‌شود.
- دامنهٔ `*.vercel.app` ممکن است روی بعضی شبکه‌ها/ISPها در دسترس نباشد؛ دامنهٔ اصلی `tbmgroup.ir` این مشکل را ندارد.

---

## ۸. نکتهٔ امنیتی

- هیچ کلید واقعی را در GitHub یا فایل‌های پروژه قرار ندهید.
- کلیدها را فقط در Environment Variables ورسل یا `.env` سرور بگذارید.
- `NEXT_PUBLIC_*` برای مرورگر قابل مشاهده است؛ کلید API دیدار/Resend/Anthropic/OpenAI را هرگز با `NEXT_PUBLIC_` ذخیره نکنید.
- برای هوش مصنوعی می‌توانید کلید Claude (`ANTHROPIC_API_KEY`) یا ChatGPT (`OPENAI_API_KEY`) یا هر دو را تنظیم کنید و سرویس فعال را از بخش «مدیریت چت» در پنل مدیریت یا با `AI_PROVIDER` انتخاب کنید.
