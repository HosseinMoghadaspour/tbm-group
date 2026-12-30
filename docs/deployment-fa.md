# راهنمای استقرار TBM Group روی دامنه tbmgroup.ir

این سند برای استقرار نسخهٔ Next.js/Payload روی یک سرور لینوکسی با Docker Compose نوشته شده است. اگر از سرویس ابری (Vercel، Coolify، Liara و…) استفاده می‌کنید، بخش Caddy را رد کنید و فقط متغیرهای محیطی و مهاجرت دیتابیس را انجام دهید.

> **مهم:** قبل از سوییچ DNS، از سایت قدیمی (وردپرس) یک بکاپ کامل از فایل‌ها و دیتابیس بگیرید. ریدایرکت‌های آدرس‌های قدیمی در `redirects.ts` آماده شده‌اند، اما محتوای قدیمی (محصولات/مقالات) باید جداگانه منتقل شود.
>
> **دیتابیس پروداکشن را از محیط توسعه کپی نکنید.** تاریخچهٔ مهاجرت‌ها در دیتابیس توسعه بازنویسی شده است. روی سرور با یک دیتابیس خالی شروع کنید تا `payload migrate` هر ۱۹ مهاجرت را به ترتیب اجرا کند. اگر دیتابیس موجودی دارید، اول با `pnpm payload migrate:status` وضعیت را بررسی کنید.

---

## ۱. پیش‌نیازها

- دامنه `tbmgroup.ir` با دسترسی به پنل DNS.
- یک سرور لینوکسی (پیشنهاد: Ubuntu 22.04/24.04، حداقل ۴ گیگ رم و ۲ هسته).
- Docker Engine 24+ و Docker Compose v2.
- پورت‌های `80` و `443` باز؛ پورت `3000` عمومی نباشد.
- دسترسی SSH به سرور.

### رکوردهای DNS

| نوع | نام | مقدار |
|---|---|---|
| A | `@` | IP سرور |
| A | `www` | IP سرور |

پیش از سوییچ، TTL رکوردها را به ۳۰۰ ثانیه کاهش دهید.

---

## ۲. آماده‌سازی سرور

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl ufw

# Docker (در صورت نصب نبودن)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # سپس یک‌بار خارج/وارد شوید
```

فایروال:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

> پورت 3000 را باز نکنید. Caddy داخل شبکهٔ Compose به `app:3000` دسترسی دارد.

---

## ۳. دریافت کد و تنظیم محیط

```bash
sudo mkdir -p /srv/tbm && sudo chown $USER:$USER /srv/tbm
git clone https://github.com/HosseinMoghadaspour/tbm-group.git /srv/tbm
cd /srv/tbm
cp .env.example .env
chmod 600 .env
nano .env
```

### حداقل متغیرهای لازم

```env
DATABASE_URL=postgresql://tbm:tbm@postgres:5432/tbm_group
PAYLOAD_SECRET=<رشتهٔ تصادفی طولانی>
NEXT_PUBLIC_SERVER_URL=https://tbmgroup.ir
CRON_SECRET=<رشتهٔ تصادفی>
PREVIEW_SECRET=<رشتهٔ تصادفی>
REDIS_URL=redis://redis:6379

# ایمیل سرنخ‌ها (اختیاری ولی توصیه‌شده)
RESEND_API_KEY=
LEAD_FROM_EMAIL=no-reply@tbmgroup.ir
LEAD_NOTIFICATION_EMAIL=

# شبکه‌های اجتماعی (حساب‌های رسمی تأییدشده)
NEXT_PUBLIC_INSTAGRAM_URL=https://www.instagram.com/stbilizer_tbm
NEXT_PUBLIC_TELEGRAM_URL=https://t.me/iran_stabilizer
NEXT_PUBLIC_TELEGRAM_STORY_URL=https://t.me/TbmPowersys
NEXT_PUBLIC_EITAA_URL=https://eitaa.com/tbmgroup
NEXT_PUBLIC_RUBIKA_URL=https://rubika.ir/Tbmgroup
NEXT_PUBLIC_BALE_URL=https://ble.ir/tbmpower
NEXT_PUBLIC_WHATSAPP_URL=https://chat.whatsapp.com/4QGzF8tmEwTFS0Qmgospak?s=cl&p=a&iam=2

# نماد اعتماد؛ خالی بگذارید تا مقادیر قدیمی استفاده شوند
NEXT_PUBLIC_ENAMAD_ID=
NEXT_PUBLIC_ENAMAD_CODE=

# سئو و آنالیتیکس
GOOGLE_SITE_VERIFICATION=
BING_SITE_VERIFICATION=
INDEXNOW_KEY=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_GTM_ID=
```

> `DATABASE_URL` و `REDIS_URL` داخل `docker-compose.yml` به سرویس‌های Compose بازنویسی می‌شوند، اما همین مقادیر برای اجرای دستی دستورات (migrate/backup) لازم‌اند.
>
> کلید هوش مصنوعی فقط `OPENAI_API_KEY` (ChatGPT) است؛ سایر تنظیمات مرتبط با `CONTENT_AUTOMATION_*` در صورت نیاز به تولید محتوا فعال می‌شوند.
>
> برای ارسال ایمیل با Resend، دامنهٔ `tbmgroup.ir` را در پنل Resend تأیید کنید و رکوردهای **SPF/DKIM** را در DNS اضافه کنید؛ در غیر این صورت ایمیل سرنخ‌ها به spam می‌رود یا ارسال نمی‌شود.

---

## ۴. اجرای اولیه

```bash
cd /srv/tbm
docker compose build
docker compose up -d
```

ترتیب اجرا در Compose:

1. `postgres` و `redis` بالا می‌آیند و healthcheck می‌دهند.
2. سرویس `migrate` مهاجرت‌های Payload را اجرا می‌کند.
3. سرویس `app` بیلد را می‌گیرد و `next start` را اجرا می‌کند.
4. سرویس `worker` صف ایمیل/سرنخ را بالا می‌آورد.

بررسی وضعیت:

```bash
docker compose ps
docker compose logs -f app
```

---

## ۵. فعال‌سازی HTTPS با Caddy

```bash
docker compose -f docker-compose.yml -f docker-compose.tls.yml up -d --build
```

- Caddy به‌صورت خودکار گواهی Let’s Encrypt را برای `tbmgroup.ir` می‌گیرد و تمدید می‌کند.
- `www.tbmgroup.ir` به `https://tbmgroup.ir` ریدایرکت می‌شود.
- هدرهای امنیتی در `Caddyfile` تنظیم شده‌اند.
- گواهی‌ها در volume `caddy_data` نگهداری می‌شوند؛ آن را پاک نکنید.

اگر سرور شما از قبل Nginx/Coolify دارد، Caddy را اجرا نکنید و فقط ترافیک 80/443 را به `127.0.0.1:3000` (یا کانتینر `app:3000`) پروکسی کنید.

اگر دامنه پشت Cloudflare است، رکوردها را ابتدا **DNS-only** بگذارید تا Caddy گواهی بگیرد؛ یا حالت SSL را روی **Full (strict)** تنظیم کنید.

---

## ۶. ساخت ادمین و محتوا

1. `https://tbmgroup.ir/admin` را باز کنید.
2. اولین کاربر ادمین را بسازید.
3. از منوی پنل، صفحات، محصولات، هدر/فوتر و تنظیمات AI را تکمیل کنید.

> دکمهٔ «seed database» فقط برای محیط توسعه است و دیتابیس را بازنویسی می‌کند. روی پروداکشن اجرا نکنید.

---

## ۷. چک‌لیست بعد از انتشار

- [ ] `https://tbmgroup.ir` به `https://tbmgroup.ir/fa` ریدایرکت می‌شود.
- [ ] چند آدرس قدیمی را تست کنید:
  ```bash
  curl -I https://tbmgroup.ir/about-us
  curl -I https://tbmgroup.ir/product/tbm-stb-hsf-200k-t
  curl -I https://tbmgroup.ir/product-category/stabilizer/stb-hyb
  ```
  باید `301` و مقصد `/fa/...` برگردانند.
- [ ] `https://tbmgroup.ir/sitemap.xml` و `robots.txt` باز می‌شوند.
- [ ] نماد اعتماد در فوتر دیده می‌شود و لینک آن معتبر است.
- [ ] لوگوی مشتریان و لینک‌های ایتا/واتساپ در صفحهٔ اصلی و فوتر دیده می‌شوند.
- [ ] فرم تماس/مشاوره یک سرنخ در پنل ثبت می‌کند.
- [ ] ایمیل خودکار/اعلان سرنخ با Resend ارسال می‌شود (در صورت تنظیم کلید).
- [ ] در Google Search Console دامنه را تأیید و `sitemap.xml` را ثبت کنید.
- [ ] در صورت تنظیم `INDEXNOW_KEY`، بعد از انتشار محتوا ایندکس سریع ارسال می‌شود.
- [ ] برای اینماد، اطلاعات سایت/پلتفرم جدید را در پنل eNamad به‌روزرسانی کنید.

---

## ۸. بکاپ

### دیتابیس

```bash
docker compose exec -T postgres pg_dump -U tbm tbm_group | gzip > /srv/backups/tbm-db-$(date +%F).sql.gz
```

### فایل‌های رسانه و دارایی‌های خصوصی

```bash
docker run --rm \
  -v tbm_media_uploads:/media:ro \
  -v /srv/backups:/backup \
  alpine tar czf /backup/tbm-media-$(date +%F).tar.gz -C /media .
```

> نام volumeها را با `docker volume ls` بررسی کنید؛ بسته به نام پوشه ممکن است `tbm-group_media_uploads` باشد.

یک cron روزانه پیشنهاد می‌شود و نسخه‌ها را خارج از سرور (S3/سرور دیگر) نگه دارید.

---

## ۹. به‌روزرسانی نسخه

```bash
cd /srv/tbm
git pull
docker compose build
docker compose up -d
docker compose -f docker-compose.yml -f docker-compose.tls.yml up -d
```

مهاجرت‌ها به‌صورت خودکار قبل از بالا آمدن `app` اجرا می‌شوند. قبل از هر به‌روزرسانی، بکاپ بگیرید.

---

## ۱۰. عیب‌یابی سریع

| نشانه | بررسی |
|---|---|
| خطای 502 از Caddy | `docker compose logs app`؛ آیا app بالا آمده و migrate موفق بوده؟ |
| خطای اتصال دیتابیس | `docker compose ps` و `docker compose logs postgres` |
| گواهی SSL گرفته نمی‌شود | DNS و باز بودن پورت 80/443؛ `docker compose logs caddy` |
| ریدایرکت‌ها اعمال نمی‌شوند | `redirects.ts` در بیلد جدید باشد؛ `docker compose build` دوباره |
| تصاویر/رسانه قدیمی لود نمی‌شوند | volume `media_uploads` و مسیر `public/media` |
| ایمیل ارسال نمی‌شود | `RESEND_API_KEY` و `LEAD_NOTIFICATION_EMAIL` و لاگ `worker` |

---

## ۱۱. نکتهٔ مهاجرت محتوا

ریدایرکت‌ها آدرس‌های قدیمی را به نزدیک‌ترین صفحهٔ جدید می‌فرستند، اما برای حفظ کامل سئو:

1. محصولات قدیمی (۷۸ مورد) را در مجموعهٔ `products` بسازید و آدرس هرکدام را در `legacy-redirects.ts` به صفحهٔ دقیق محصول تغییر دهید.
2. مقالات قدیمی (۱۰۸ مورد) را در مجموعهٔ `posts` منتقل کنید و به `/fa/posts/<slug>` اشاره دهید.
3. پس از انتقال، `node scripts/generate-legacy-redirects.mjs` را دوباره اجرا نکنید مگر با به‌روزرسانی قواعد؛ در غیر این صورت ریدایرکت‌های دستی حفظ شوند.

بعد از هر تغییر در `redirects.ts`:

```bash
npx vitest run --config ./vitest.config.mts tests/int/legacy-redirects.int.spec.ts
npx tsc --noEmit
```
