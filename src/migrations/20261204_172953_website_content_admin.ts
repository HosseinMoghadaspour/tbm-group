import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "advisor_data" jsonb;
  ALTER TABLE "leads" ADD COLUMN "contact_consent_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN "company" varchar;
  ALTER TABLE "leads" ADD COLUMN "city" varchar;
  ALTER TABLE "leads" ADD COLUMN "customer_type" varchar;
  ALTER TABLE "leads" ADD COLUMN "request_type" varchar;
  ALTER TABLE "leads" ADD COLUMN "product_category" varchar;
  ALTER TABLE "leads" ADD COLUMN "budget" varchar;
  ALTER TABLE "leads" ADD COLUMN "purchase_timeframe" varchar;
  ALTER TABLE "leads" ADD COLUMN "urgency" varchar;
  ALTER TABLE "leads" ADD COLUMN "lead_score" varchar DEFAULT 'INFORMATION';
  ALTER TABLE "leads" ADD COLUMN "technical_profile" jsonb;
  ALTER TABLE "leads" ADD COLUMN "recommendations" jsonb;
  ALTER TABLE "leads" ADD COLUMN "conversation_session_id" varchar;
  ALTER TABLE "chat_conversations" ADD COLUMN "advisor_profile" jsonb;
  ALTER TABLE "chat_conversations" ADD COLUMN "recommendations" jsonb;
  ALTER TABLE "chat_conversations" ADD COLUMN "human_escalation" boolean DEFAULT false;
  ALTER TABLE "chat_conversations" ADD COLUMN "escalation_reason" varchar;
  ALTER TABLE "chat_conversations" ADD COLUMN "lead_id" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "advisor_data";
  ALTER TABLE "leads" DROP COLUMN "contact_consent_at";
  ALTER TABLE "leads" DROP COLUMN "company";
  ALTER TABLE "leads" DROP COLUMN "city";
  ALTER TABLE "leads" DROP COLUMN "customer_type";
  ALTER TABLE "leads" DROP COLUMN "request_type";
  ALTER TABLE "leads" DROP COLUMN "product_category";
  ALTER TABLE "leads" DROP COLUMN "budget";
  ALTER TABLE "leads" DROP COLUMN "purchase_timeframe";
  ALTER TABLE "leads" DROP COLUMN "urgency";
  ALTER TABLE "leads" DROP COLUMN "lead_score";
  ALTER TABLE "leads" DROP COLUMN "technical_profile";
  ALTER TABLE "leads" DROP COLUMN "recommendations";
  ALTER TABLE "leads" DROP COLUMN "conversation_session_id";
  ALTER TABLE "chat_conversations" DROP COLUMN "advisor_profile";
  ALTER TABLE "chat_conversations" DROP COLUMN "recommendations";
  ALTER TABLE "chat_conversations" DROP COLUMN "human_escalation";
  ALTER TABLE "chat_conversations" DROP COLUMN "escalation_reason";
  ALTER TABLE "chat_conversations" DROP COLUMN "lead_id";`)
}
