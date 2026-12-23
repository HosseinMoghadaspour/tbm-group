import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_content_ai_settings_ai_provider" AS ENUM('auto', 'anthropic', 'openai');
  DROP INDEX "content_automation_assets_filename_idx";
  ALTER TABLE "content_automation_assets" ALTER COLUMN "filename" SET NOT NULL;
  ALTER TABLE "content_automation_assets" ALTER COLUMN "mime_type" SET NOT NULL;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_name" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_role" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_bio" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewer_name" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewer_role" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_review_note" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_name" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_role" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_bio" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewer_name" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewer_role" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_review_note" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "content_ai_settings" ADD COLUMN "ai_provider" "enum_content_ai_settings_ai_provider" DEFAULT 'auto';
  ALTER TABLE "content_automation_assets" DROP COLUMN "url";
  ALTER TABLE "content_automation_assets" DROP COLUMN "thumbnail_u_r_l";
  ALTER TABLE "content_automation_assets" DROP COLUMN "width";
  ALTER TABLE "content_automation_assets" DROP COLUMN "height";
  ALTER TABLE "content_automation_assets" DROP COLUMN "focal_x";
  ALTER TABLE "content_automation_assets" DROP COLUMN "focal_y";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_automation_assets" ALTER COLUMN "filename" DROP NOT NULL;
  ALTER TABLE "content_automation_assets" ALTER COLUMN "mime_type" DROP NOT NULL;
  ALTER TABLE "content_automation_assets" ADD COLUMN "url" varchar;
  ALTER TABLE "content_automation_assets" ADD COLUMN "thumbnail_u_r_l" varchar;
  ALTER TABLE "content_automation_assets" ADD COLUMN "width" numeric;
  ALTER TABLE "content_automation_assets" ADD COLUMN "height" numeric;
  ALTER TABLE "content_automation_assets" ADD COLUMN "focal_x" numeric;
  ALTER TABLE "content_automation_assets" ADD COLUMN "focal_y" numeric;
  CREATE UNIQUE INDEX "content_automation_assets_filename_idx" ON "content_automation_assets" USING btree ("filename");
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_name";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_role";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_bio";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewer_name";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewer_role";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_review_note";
  ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewed_at";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_name";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_role";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_bio";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewer_name";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewer_role";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_review_note";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewed_at";
  ALTER TABLE "content_ai_settings" DROP COLUMN "ai_provider";
  DROP TYPE "public"."enum_content_ai_settings_ai_provider";`)
}
