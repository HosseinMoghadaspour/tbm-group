import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * The private content asset collection no longer uses Payload's upload fields
 * (files live in private Vercel Blob storage and metadata is stored in
 * `filename`, `mimeType`, `filesize` and `blobPathname`). Remove the legacy
 * upload columns and index, and keep the metadata fields required.
 *
 * `aiProvider` and the post editorial profile are added by their own manual
 * migrations (20261223_120000_ai_provider_setting and
 * 20261223_180000_post_editorial_profile); the matching snapshot file records
 * the complete schema so future generated migrations do not duplicate them.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "content_automation_assets"
      SET "filename" = 'content-asset-' || "id"::text
      WHERE "filename" IS NULL;
    UPDATE "content_automation_assets"
      SET "mime_type" = 'application/octet-stream'
      WHERE "mime_type" IS NULL;
    DROP INDEX IF EXISTS "content_automation_assets_filename_idx";
    ALTER TABLE "content_automation_assets" ALTER COLUMN "filename" SET NOT NULL;
    ALTER TABLE "content_automation_assets" ALTER COLUMN "mime_type" SET NOT NULL;
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "url";
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "thumbnail_u_r_l";
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "width";
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "height";
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "focal_x";
    ALTER TABLE "content_automation_assets" DROP COLUMN IF EXISTS "focal_y";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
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
  `)
}
