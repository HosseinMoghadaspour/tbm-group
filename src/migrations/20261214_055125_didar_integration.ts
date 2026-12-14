import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_didar_sync_status" AS ENUM('not_synced', 'synced', 'partial', 'failed');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'syncTelefonchiCalls' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'syncTelefonchiCalls' BEFORE 'schedulePublish';
  ALTER TABLE "leads" ADD COLUMN "didar_contact_id" varchar;
  ALTER TABLE "leads" ADD COLUMN "didar_deal_id" varchar;
  ALTER TABLE "leads" ADD COLUMN "didar_customer_code" varchar;
  ALTER TABLE "leads" ADD COLUMN "didar_sync_status" "enum_leads_didar_sync_status" DEFAULT 'not_synced';
  ALTER TABLE "leads" ADD COLUMN "didar_synced_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN "didar_last_action" varchar;
  ALTER TABLE "leads" ADD COLUMN "didar_last_error" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'pollContentAutomation', 'generateContentRun', 'applyScheduledAiGeneration', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'pollContentAutomation', 'generateContentRun', 'applyScheduledAiGeneration', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  ALTER TABLE "leads" DROP COLUMN "didar_contact_id";
  ALTER TABLE "leads" DROP COLUMN "didar_deal_id";
  ALTER TABLE "leads" DROP COLUMN "didar_customer_code";
  ALTER TABLE "leads" DROP COLUMN "didar_sync_status";
  ALTER TABLE "leads" DROP COLUMN "didar_synced_at";
  ALTER TABLE "leads" DROP COLUMN "didar_last_action";
  ALTER TABLE "leads" DROP COLUMN "didar_last_error";
  DROP TYPE "public"."enum_leads_didar_sync_status";`)
}
