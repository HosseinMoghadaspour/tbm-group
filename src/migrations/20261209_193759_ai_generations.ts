import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ai_generations_target" AS ENUM('posts', 'pages', 'products', 'presentations', 'videos', 'site-pages', 'home-page', 'footer');
  CREATE TYPE "public"."enum_ai_generations_locale" AS ENUM('fa', 'en', 'ar');
  CREATE TYPE "public"."enum_ai_generations_status" AS ENUM('pending', 'scheduled', 'applied', 'discarded', 'failed');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'applyScheduledAiGeneration' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'applyScheduledAiGeneration' BEFORE 'schedulePublish';
  CREATE TABLE "ai_generations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"target" "enum_ai_generations_target" NOT NULL,
  	"target_id" varchar,
  	"target_label" varchar,
  	"locale" "enum_ai_generations_locale" DEFAULT 'fa' NOT NULL,
  	"instructions" varchar,
  	"generated" jsonb,
  	"status" "enum_ai_generations_status" DEFAULT 'pending' NOT NULL,
  	"scheduled_at" timestamp(3) with time zone,
  	"applied_at" timestamp(3) with time zone,
  	"model" varchar,
  	"error" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ai_generations_id" integer;
  CREATE INDEX "ai_generations_status_idx" ON "ai_generations" USING btree ("status");
  CREATE INDEX "ai_generations_updated_at_idx" ON "ai_generations" USING btree ("updated_at");
  CREATE INDEX "ai_generations_created_at_idx" ON "ai_generations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ai_generations_fk" FOREIGN KEY ("ai_generations_id") REFERENCES "public"."ai_generations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_ai_generations_id_idx" ON "payload_locked_documents_rels" USING btree ("ai_generations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_ai_generations_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_ai_generations_id_idx";
  DROP TABLE IF EXISTS "ai_generations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ai_generations_id";
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'pollContentAutomation', 'generateContentRun', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'pollContentAutomation', 'generateContentRun', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_ai_generations_target";
  DROP TYPE "public"."enum_ai_generations_locale";
  DROP TYPE "public"."enum_ai_generations_status";`)
}
