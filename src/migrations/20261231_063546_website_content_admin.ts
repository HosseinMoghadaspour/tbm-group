import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_ai_settings" ALTER COLUMN "ai_provider" SET DEFAULT 'openai';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_ai_settings" ALTER COLUMN "ai_provider" SET DEFAULT 'auto';`)
}
