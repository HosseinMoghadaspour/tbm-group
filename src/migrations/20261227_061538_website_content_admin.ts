import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE IF NOT EXISTS "video_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"base_instructions" varchar DEFAULT '- ویدیو عمودی ۹:۱۶ و حدود ۳۰ تا ۴۵ ثانیه باشد؛ ۵ تا ۷ صحنهٔ کوتاه.
  - زبان فارسی ساده، صمیمی و محاوره‌ای برای مشتری عادی (نه فقط مهندس).
  - هر صحنه فقط یک پیام روشن داشته باشد؛ متن روی تصویر کوتاه و جذاب (حداکثر ۶ تا ۸ کلمه) و گویندگی یک یا دو جملهٔ کوتاه.
  - از گفتن قیمت، موجودی، مدل دقیق، زمان تحویل، گارانتی یا وعدهٔ مهندسی قطعی خودداری کن؛ به‌جایش مشتری را به پشتیبانی TBM راهنمایی کن.
  - جملهٔ شروع (هوک) کنجکاوی‌برانگیز و مرتبط با دغدغهٔ واقعی مشتری باشد.
  - صحنهٔ آخر و کپشن با دعوت روشن به تماس با پشتیبانی TBM تمام شود: ۰۲۱ ۸۸۷۰ ۰۲۸۰ (تهران) یا ۰۶۱ ۴۲۳۲ ۹۰۷۰ (دزفول).
  - ادعای ساختگی، مقایسهٔ توهین‌آمیز با رقبا یا اطلاعات نادرست ننویس.
  - موضوعی که مدیر می‌نویسد اولویت دارد؛ فقط دربارهٔ همان موضوع بساز.',
  	"default_cta" varchar DEFAULT 'برای مشاوره و انتخاب درست، همین حالا با پشتیبانی TBM تماس بگیرید: ۰۲۱ ۸۸۷۰ ۰۲۸۰ (تهران) یا ۰۶۱ ۴۲۳۲ ۹۰۷۰ (دزفول).',
  	"heygen_avatar_id" varchar,
  	"heygen_background_color" varchar DEFAULT '#061729',
  	"heygen_api_key" varchar,
  	"elevenlabs_voice_id" varchar DEFAULT '21m00Tcm4TlvDq8ikWAM',
  	"elevenlabs_model_id" varchar DEFAULT 'eleven_multilingual_v2',
  	"elevenlabs_api_key" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "video_settings" CASCADE;`)
}
