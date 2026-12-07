import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_content_automation_assets_asset_type" AS ENUM('cover', 'presentation');
  CREATE TABLE "content_automation_assets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"asset_type" "enum_content_automation_assets_asset_type" NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "content_automation_runs" DROP CONSTRAINT "content_automation_runs_cover_media_id_media_id_fk";
  
  ALTER TABLE "content_automation_runs_rels" DROP CONSTRAINT "content_automation_runs_rels_media_fk";
  
  DROP INDEX "media_private_until_approved_idx";
  DROP INDEX "content_automation_runs_cover_media_idx";
  DROP INDEX "content_automation_runs_rels_media_id_idx";
  ALTER TABLE "content_automation_runs" ADD COLUMN "cover_asset_id" integer;
  ALTER TABLE "content_automation_runs_rels" ADD COLUMN "content_automation_assets_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "content_automation_assets_id" integer;
  CREATE INDEX "content_automation_assets_updated_at_idx" ON "content_automation_assets" USING btree ("updated_at");
  CREATE INDEX "content_automation_assets_created_at_idx" ON "content_automation_assets" USING btree ("created_at");
  CREATE UNIQUE INDEX "content_automation_assets_filename_idx" ON "content_automation_assets" USING btree ("filename");
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_cover_asset_id_content_auto_63730a16_fk" FOREIGN KEY ("cover_asset_id") REFERENCES "public"."content_automation_assets"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs_rels" ADD CONSTRAINT "content_automation_runs_rels_content_automation_assets_fk" FOREIGN KEY ("content_automation_assets_id") REFERENCES "public"."content_automation_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_content_automation_assets_fk" FOREIGN KEY ("content_automation_assets_id") REFERENCES "public"."content_automation_assets"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "content_automation_runs_cover_asset_idx" ON "content_automation_runs" USING btree ("cover_asset_id");
  CREATE INDEX "content_automation_runs_rels_content_automation_assets_i_idx" ON "content_automation_runs_rels" USING btree ("content_automation_assets_id");
  CREATE INDEX "payload_locked_documents_rels_content_automation_assets__idx" ON "payload_locked_documents_rels" USING btree ("content_automation_assets_id");
  ALTER TABLE "media" DROP COLUMN "private_until_approved";
  ALTER TABLE "content_automation_runs" DROP COLUMN "cover_media_id";
  ALTER TABLE "content_automation_runs_rels" DROP COLUMN "media_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_automation_assets" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "content_automation_assets" CASCADE;
  ALTER TABLE "content_automation_runs" DROP CONSTRAINT "content_automation_runs_cover_asset_id_content_auto_63730a16_fk";
  
  ALTER TABLE "content_automation_runs_rels" DROP CONSTRAINT "content_automation_runs_rels_content_automation_assets_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_content_automation_assets_fk";
  
  DROP INDEX "content_automation_runs_cover_asset_idx";
  DROP INDEX "content_automation_runs_rels_content_automation_assets_i_idx";
  DROP INDEX "payload_locked_documents_rels_content_automation_assets__idx";
  ALTER TABLE "media" ADD COLUMN "private_until_approved" boolean DEFAULT false;
  ALTER TABLE "content_automation_runs" ADD COLUMN "cover_media_id" integer;
  ALTER TABLE "content_automation_runs_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_cover_media_id_media_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs_rels" ADD CONSTRAINT "content_automation_runs_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "media_private_until_approved_idx" ON "media" USING btree ("private_until_approved");
  CREATE INDEX "content_automation_runs_cover_media_idx" ON "content_automation_runs" USING btree ("cover_media_id");
  CREATE INDEX "content_automation_runs_rels_media_id_idx" ON "content_automation_runs_rels" USING btree ("media_id");
  ALTER TABLE "content_automation_runs" DROP COLUMN "cover_asset_id";
  ALTER TABLE "content_automation_runs_rels" DROP COLUMN "content_automation_assets_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "content_automation_assets_id";
  DROP TYPE "public"."enum_content_automation_assets_asset_type";`)
}
