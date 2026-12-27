import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "video_settings" (
      "id" serial PRIMARY KEY NOT NULL,
      "base_instructions" varchar,
      "default_cta" varchar,
      "heygen_avatar_id" varchar,
      "heygen_background_color" varchar,
      "heygen_api_key" varchar,
      "elevenlabs_voice_id" varchar,
      "elevenlabs_model_id" varchar,
      "elevenlabs_api_key" varchar,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "video_settings" CASCADE;
  `)
}
