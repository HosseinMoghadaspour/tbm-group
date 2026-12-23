import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_content_ai_settings_ai_provider" AS ENUM('auto', 'anthropic', 'openai');
    ALTER TABLE "content_ai_settings" ADD COLUMN "ai_provider" "public"."enum_content_ai_settings_ai_provider" DEFAULT 'auto';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "content_ai_settings" DROP COLUMN "ai_provider";
    DROP TYPE "public"."enum_content_ai_settings_ai_provider";
  `)
}
