import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "products"
      ADD COLUMN "advisor_data" jsonb;

    ALTER TABLE "leads"
      ADD COLUMN "contact_consent_at" timestamptz,
      ADD COLUMN "company" varchar,
      ADD COLUMN "city" varchar,
      ADD COLUMN "customer_type" varchar,
      ADD COLUMN "request_type" varchar,
      ADD COLUMN "product_category" varchar,
      ADD COLUMN "budget" varchar,
      ADD COLUMN "purchase_timeframe" varchar,
      ADD COLUMN "urgency" varchar,
      ADD COLUMN "lead_score" varchar DEFAULT 'INFORMATION',
      ADD COLUMN "technical_profile" jsonb,
      ADD COLUMN "recommendations" jsonb,
      ADD COLUMN "conversation_session_id" varchar;

    ALTER TABLE "chat_conversations"
      ADD COLUMN "advisor_profile" jsonb,
      ADD COLUMN "recommendations" jsonb,
      ADD COLUMN "human_escalation" boolean DEFAULT false,
      ADD COLUMN "escalation_reason" varchar,
      ADD COLUMN "lead_id" varchar;

    CREATE INDEX "leads_lead_score_idx" ON "leads" USING btree ("lead_score");
    CREATE INDEX "leads_conversation_session_id_idx" ON "leads" USING btree ("conversation_session_id");
    CREATE INDEX "chat_conversations_human_escalation_idx" ON "chat_conversations" USING btree ("human_escalation");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "leads_lead_score_idx";
    DROP INDEX IF EXISTS "leads_conversation_session_id_idx";
    DROP INDEX IF EXISTS "chat_conversations_human_escalation_idx";

    ALTER TABLE "products" DROP COLUMN IF EXISTS "advisor_data";

    ALTER TABLE "leads"
      DROP COLUMN IF EXISTS "contact_consent_at",
      DROP COLUMN IF EXISTS "company",
      DROP COLUMN IF EXISTS "city",
      DROP COLUMN IF EXISTS "customer_type",
      DROP COLUMN IF EXISTS "request_type",
      DROP COLUMN IF EXISTS "product_category",
      DROP COLUMN IF EXISTS "budget",
      DROP COLUMN IF EXISTS "purchase_timeframe",
      DROP COLUMN IF EXISTS "urgency",
      DROP COLUMN IF EXISTS "lead_score",
      DROP COLUMN IF EXISTS "technical_profile",
      DROP COLUMN IF EXISTS "recommendations",
      DROP COLUMN IF EXISTS "conversation_session_id";

    ALTER TABLE "chat_conversations"
      DROP COLUMN IF EXISTS "recommendations",
      DROP COLUMN IF EXISTS "advisor_profile",
      DROP COLUMN IF EXISTS "human_escalation",
      DROP COLUMN IF EXISTS "escalation_reason",
      DROP COLUMN IF EXISTS "lead_id";
  `)
}
