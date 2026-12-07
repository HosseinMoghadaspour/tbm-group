import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_content_automation_plans_days_of_week" AS ENUM('0', '1', '2', '3', '4', '5', '6');
  CREATE TYPE "public"."enum_content_automation_plans_content_type" AS ENUM('article', 'article_with_slides', 'slides_only');
  CREATE TYPE "public"."enum_content_automation_plans_locale_mode" AS ENUM('fa-en-ar', 'fa');
  CREATE TYPE "public"."enum_content_automation_plans_frequency" AS ENUM('daily', 'weekdays', 'weekly', 'monthly');
  CREATE TYPE "public"."enum_content_automation_runs_status" AS ENUM('queued', 'generating', 'awaiting_review', 'approved', 'published', 'rejected', 'failed');
  CREATE TYPE "public"."enum_content_automation_runs_content_type" AS ENUM('article', 'article_with_slides', 'slides_only');
  CREATE TYPE "public"."enum_content_automation_runs_trigger" AS ENUM('scheduled', 'manual');
  CREATE TYPE "public"."enum_content_automation_runs_image_status" AS ENUM('not_requested', 'generated', 'missing_configuration', 'failed');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'pollContentAutomation' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'generateContentRun' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'pollContentAutomation' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'generateContentRun' BEFORE 'schedulePublish';
  CREATE TABLE "content_automation_plans_days_of_week" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_content_automation_plans_days_of_week",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "content_automation_plans" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"enabled" boolean DEFAULT false,
  	"topic" varchar NOT NULL,
  	"editorial_brief" varchar NOT NULL,
  	"reference_notes" varchar,
  	"category_id" integer,
  	"content_type" "enum_content_automation_plans_content_type" DEFAULT 'article_with_slides' NOT NULL,
  	"locale_mode" "enum_content_automation_plans_locale_mode" DEFAULT 'fa-en-ar' NOT NULL,
  	"generate_cover_image" boolean DEFAULT true,
  	"auto_publish" boolean DEFAULT false,
  	"frequency" "enum_content_automation_plans_frequency" DEFAULT 'daily' NOT NULL,
  	"run_time" varchar DEFAULT '09:00' NOT NULL,
  	"time_zone" varchar DEFAULT 'Asia/Tehran' NOT NULL,
  	"day_of_month" numeric DEFAULT 1,
  	"next_run_at" timestamp(3) with time zone,
  	"last_run_at" timestamp(3) with time zone,
  	"last_run_status" varchar,
  	"runs_count" numeric DEFAULT 0,
  	"generate_now" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "content_automation_runs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"plan_id" integer,
  	"created_by_id" integer,
  	"status" "enum_content_automation_runs_status" DEFAULT 'queued' NOT NULL,
  	"content_type" "enum_content_automation_runs_content_type",
  	"topic" varchar,
  	"dedupe_key" varchar,
  	"trigger" "enum_content_automation_runs_trigger" DEFAULT 'scheduled',
  	"scheduled_for" timestamp(3) with time zone,
  	"generated_post_id" integer,
  	"cover_media_id" integer,
  	"image_status" "enum_content_automation_runs_image_status",
  	"cover_prompt" varchar,
  	"slides_by_locale" jsonb,
  	"ai_provider" varchar,
  	"ai_model" varchar,
  	"generated_at" timestamp(3) with time zone,
  	"approved_by_id" integer,
  	"approved_at" timestamp(3) with time zone,
  	"published_at" timestamp(3) with time zone,
  	"review_notes" varchar,
  	"retry_now" boolean DEFAULT false,
  	"error_message" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "content_automation_runs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "posts_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "media" ADD COLUMN "private_until_approved" boolean DEFAULT false;
  ALTER TABLE "payload_jobs" ADD COLUMN "meta" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "content_automation_plans_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "content_automation_runs_id" integer;
  ALTER TABLE "content_automation_plans_days_of_week" ADD CONSTRAINT "content_automation_plans_days_of_week_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."content_automation_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "content_automation_plans" ADD CONSTRAINT "content_automation_plans_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_plan_id_content_automation_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."content_automation_plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_generated_post_id_posts_id_fk" FOREIGN KEY ("generated_post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_cover_media_id_media_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs" ADD CONSTRAINT "content_automation_runs_approved_by_id_users_id_fk" FOREIGN KEY ("approved_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "content_automation_runs_rels" ADD CONSTRAINT "content_automation_runs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."content_automation_runs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "content_automation_runs_rels" ADD CONSTRAINT "content_automation_runs_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "content_automation_plans_days_of_week_order_idx" ON "content_automation_plans_days_of_week" USING btree ("order");
  CREATE INDEX "content_automation_plans_days_of_week_parent_idx" ON "content_automation_plans_days_of_week" USING btree ("parent_id");
  CREATE INDEX "content_automation_plans_category_idx" ON "content_automation_plans" USING btree ("category_id");
  CREATE INDEX "content_automation_plans_updated_at_idx" ON "content_automation_plans" USING btree ("updated_at");
  CREATE INDEX "content_automation_plans_created_at_idx" ON "content_automation_plans" USING btree ("created_at");
  CREATE INDEX "content_automation_runs_plan_idx" ON "content_automation_runs" USING btree ("plan_id");
  CREATE INDEX "content_automation_runs_created_by_idx" ON "content_automation_runs" USING btree ("created_by_id");
  CREATE UNIQUE INDEX "content_automation_runs_dedupe_key_idx" ON "content_automation_runs" USING btree ("dedupe_key");
  CREATE INDEX "content_automation_runs_generated_post_idx" ON "content_automation_runs" USING btree ("generated_post_id");
  CREATE INDEX "content_automation_runs_cover_media_idx" ON "content_automation_runs" USING btree ("cover_media_id");
  CREATE INDEX "content_automation_runs_approved_by_idx" ON "content_automation_runs" USING btree ("approved_by_id");
  CREATE INDEX "content_automation_runs_updated_at_idx" ON "content_automation_runs" USING btree ("updated_at");
  CREATE INDEX "content_automation_runs_created_at_idx" ON "content_automation_runs" USING btree ("created_at");
  CREATE INDEX "content_automation_runs_rels_order_idx" ON "content_automation_runs_rels" USING btree ("order");
  CREATE INDEX "content_automation_runs_rels_parent_idx" ON "content_automation_runs_rels" USING btree ("parent_id");
  CREATE INDEX "content_automation_runs_rels_path_idx" ON "content_automation_runs_rels" USING btree ("path");
  CREATE INDEX "content_automation_runs_rels_media_id_idx" ON "content_automation_runs_rels" USING btree ("media_id");
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_content_automation_plans_fk" FOREIGN KEY ("content_automation_plans_id") REFERENCES "public"."content_automation_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_content_automation_runs_fk" FOREIGN KEY ("content_automation_runs_id") REFERENCES "public"."content_automation_runs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_rels_media_id_idx" ON "posts_rels" USING btree ("media_id");
  CREATE INDEX "_posts_v_rels_media_id_idx" ON "_posts_v_rels" USING btree ("media_id");
  CREATE INDEX "media_private_until_approved_idx" ON "media" USING btree ("private_until_approved");
  CREATE INDEX "payload_locked_documents_rels_content_automation_plans_i_idx" ON "payload_locked_documents_rels" USING btree ("content_automation_plans_id");
  CREATE INDEX "payload_locked_documents_rels_content_automation_runs_id_idx" ON "payload_locked_documents_rels" USING btree ("content_automation_runs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "content_automation_plans_days_of_week" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "content_automation_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "content_automation_runs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "content_automation_runs_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_jobs_stats" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "content_automation_plans_days_of_week" CASCADE;
  DROP TABLE "content_automation_plans" CASCADE;
  DROP TABLE "content_automation_runs" CASCADE;
  DROP TABLE "content_automation_runs_rels" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_media_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_content_automation_plans_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_content_automation_runs_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "posts_rels_media_id_idx";
  DROP INDEX "_posts_v_rels_media_id_idx";
  DROP INDEX "media_private_until_approved_idx";
  DROP INDEX "payload_locked_documents_rels_content_automation_plans_i_idx";
  DROP INDEX "payload_locked_documents_rels_content_automation_runs_id_idx";
  ALTER TABLE "posts_rels" DROP COLUMN "media_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "media_id";
  ALTER TABLE "media" DROP COLUMN "private_until_approved";
  ALTER TABLE "payload_jobs" DROP COLUMN "meta";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "content_automation_plans_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "content_automation_runs_id";
  DROP TYPE "public"."enum_content_automation_plans_days_of_week";
  DROP TYPE "public"."enum_content_automation_plans_content_type";
  DROP TYPE "public"."enum_content_automation_plans_locale_mode";
  DROP TYPE "public"."enum_content_automation_plans_frequency";
  DROP TYPE "public"."enum_content_automation_runs_status";
  DROP TYPE "public"."enum_content_automation_runs_content_type";
  DROP TYPE "public"."enum_content_automation_runs_trigger";
  DROP TYPE "public"."enum_content_automation_runs_image_status";`)
}
