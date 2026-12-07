import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_presentations_locale" AS ENUM('fa', 'en', 'ar');
  CREATE TYPE "public"."enum_content_automation_plans_publish_mode" AS ENUM('review', 'auto');
  CREATE TABLE "presentations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"locale" "enum_presentations_locale" DEFAULT 'fa' NOT NULL,
  	"file_id" integer NOT NULL,
  	"cover_image_id" integer,
  	"related_post_id" integer,
  	"published_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "presentations_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "content_ai_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"approved_facts" varchar,
  	"default_reference_notes" varchar,
  	"alert_webhook_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "content_automation_plans" ADD COLUMN "publish_mode" "enum_content_automation_plans_publish_mode" DEFAULT 'review' NOT NULL;
  ALTER TABLE "content_automation_runs_rels" ADD COLUMN "presentations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "presentations_id" integer;
  ALTER TABLE "presentations" ADD CONSTRAINT "presentations_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "presentations" ADD CONSTRAINT "presentations_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "presentations" ADD CONSTRAINT "presentations_related_post_id_posts_id_fk" FOREIGN KEY ("related_post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "presentations_locales" ADD CONSTRAINT "presentations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."presentations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "presentations_slug_idx" ON "presentations" USING btree ("slug");
  CREATE INDEX "presentations_file_idx" ON "presentations" USING btree ("file_id");
  CREATE INDEX "presentations_cover_image_idx" ON "presentations" USING btree ("cover_image_id");
  CREATE INDEX "presentations_related_post_idx" ON "presentations" USING btree ("related_post_id");
  CREATE INDEX "presentations_updated_at_idx" ON "presentations" USING btree ("updated_at");
  CREATE INDEX "presentations_created_at_idx" ON "presentations" USING btree ("created_at");
  CREATE UNIQUE INDEX "presentations_locales_locale_parent_id_unique" ON "presentations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "presentations_locales_parent_id_idx" ON "presentations_locales" USING btree ("_parent_id");
  ALTER TABLE "content_automation_runs_rels" ADD CONSTRAINT "content_automation_runs_rels_presentations_fk" FOREIGN KEY ("presentations_id") REFERENCES "public"."presentations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_presentations_fk" FOREIGN KEY ("presentations_id") REFERENCES "public"."presentations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "content_automation_runs_rels_presentations_id_idx" ON "content_automation_runs_rels" USING btree ("presentations_id");
  CREATE INDEX "payload_locked_documents_rels_presentations_id_idx" ON "payload_locked_documents_rels" USING btree ("presentations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "presentations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "presentations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "content_ai_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "presentations" CASCADE;
  DROP TABLE "presentations_locales" CASCADE;
  DROP TABLE "content_ai_settings" CASCADE;
  ALTER TABLE "content_automation_runs_rels" DROP CONSTRAINT "content_automation_runs_rels_presentations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_presentations_fk";
  
  DROP INDEX "content_automation_runs_rels_presentations_id_idx";
  DROP INDEX "payload_locked_documents_rels_presentations_id_idx";
  ALTER TABLE "content_automation_plans" DROP COLUMN "publish_mode";
  ALTER TABLE "content_automation_runs_rels" DROP COLUMN "presentations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "presentations_id";
  DROP TYPE "public"."enum_presentations_locale";
  DROP TYPE "public"."enum_content_automation_plans_publish_mode";`)
}
