import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "content_ai_settings" ADD COLUMN "anthropic_api_key" varchar;
    ALTER TABLE "content_ai_settings" ADD COLUMN "openai_api_key" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "content_ai_settings" DROP COLUMN "anthropic_api_key";
    ALTER TABLE "content_ai_settings" DROP COLUMN "openai_api_key";
  `)
}
