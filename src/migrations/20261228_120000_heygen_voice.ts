import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "video_settings" ADD COLUMN IF NOT EXISTS "heygen_voice_id" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "video_settings" DROP COLUMN IF EXISTS "heygen_voice_id";
  `)
}
