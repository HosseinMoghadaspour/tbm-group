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
RESEND_API_KEY=
LEAD_NOTIFICATION_EMAIL=
NEXT_PUBLIC_EITAA_URL=
NEXT_PUBLIC_WHATSAPP_URL=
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

### فایل‌های رسانه

- آپلودهای Payload به‌صورت پیش‌فرض در `public/media` ذخیره می‌شوند؛ فایل‌سیستم Vercel موقتی است.
- تصاویر استاتیک داخل `public/images` مشکلی ندارند.
- برای آپلود پایدار در ادمین، باید `@payloadcms/storage-vercel-blob` (یا S3) اضافه و `BLOB_READ_WRITE_TOKEN` تنظیم شود. برای نسخهٔ بازبینی، آپلود جدید را در نظر نگیرید.

### زمان‌بند خودکار

- `autoRun` پی‌لود روی Vercel غیرفعال شده است (`VERCEL=1`).
- برای انتشار زمان‌بندی‌شده/کارهای پس‌زمینه در پروداکشن Vercel، از **Vercel Cron** استفاده کنید:
  ```http
  GET /api/payload-jobs/run?queue=default
  Authorization: Bearer <CRON_SECRET>
  ```
  (Vercel به‌صورت خودکار هدر `Authorization: Bearer $CRON_SECRET` را برای cron می‌فرستد.)

### هوش مصنوعی و دارایی‌های خصوصی

- `private/content-automation-assets` روی Vercel پایدار نیست.
- برای نسخهٔ بازبینی، `CONTENT_AUTOMATION_ENABLED=false` بگذارید.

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
5. بعد از تأیید، یا روی همان Vercel با دامنهٔ `tbmgroup.ir` بروید، یا برای worker/رسانه به VPS/Docker منتقل شوید.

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
- محدودیت‌ها: بدون worker/Redis، بدون ایمیل خودکار و ارسال خودکار تلفنچی، و بدون آپلود پایدار رسانه.
- محتوای صفحات از دادهٔ استاتیک پروژه می‌آید و دیتابیس CMS خالی است؛ برای ویرایش محتوا از پنل، ابتدا باید محتوا وارد شود.
- دامنهٔ `*.vercel.app` ممکن است روی بعضی شبکه‌ها/ISPها در دسترس نباشد؛ دامنهٔ اصلی `tbmgroup.ir` این مشکل را ندارد.

---

## ۸. نکتهٔ امنیتی

- هیچ کلید واقعی را در GitHub یا فایل‌های پروژه قرار ندهید.
- کلیدها را فقط در Environment Variables ورسل یا `.env` سرور بگذارید.
- `NEXT_PUBLIC_*` برای مرورگر قابل مشاهده است؛ کلید API دیدار/Resend/Anthropic را هرگز با `NEXT_PUBLIC_` ذخیره نکنید.
