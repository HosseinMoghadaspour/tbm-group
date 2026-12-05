import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_loss_reason" AS ENUM('price', 'technical_fit', 'availability', 'competitor', 'timing', 'no_response', 'cancelled', 'other');
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'qualified' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'quoted' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'negotiation' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'won' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'lost' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'nurture' BEFORE 'closed';
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'disqualified' BEFORE 'closed';
  ALTER TABLE "leads" ADD COLUMN "assigned_to_id" integer;
  ALTER TABLE "leads" ADD COLUMN "next_follow_up_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN "closed_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN "won_sku" varchar;
  ALTER TABLE "leads" ADD COLUMN "loss_reason" "enum_leads_loss_reason";
  ALTER TABLE "leads" ADD COLUMN "sales_notes" varchar;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "leads_assigned_to_idx" ON "leads" USING btree ("assigned_to_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads" DROP CONSTRAINT "leads_assigned_to_id_users_id_fk";
  
  ALTER TABLE "leads" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "leads" ALTER COLUMN "status" SET DEFAULT 'new'::text;
  -- Preserve records when rolling back by mapping the new pipeline stages
  -- to the legacy terminal state before restoring the old enum.
  UPDATE "leads"
    SET "status" = 'closed'
    WHERE "status" NOT IN ('new', 'contacted', 'closed');
  DROP TYPE "public"."enum_leads_status";
  CREATE TYPE "public"."enum_leads_status" AS ENUM('new', 'contacted', 'closed');
  ALTER TABLE "leads" ALTER COLUMN "status" SET DEFAULT 'new'::"public"."enum_leads_status";
  ALTER TABLE "leads" ALTER COLUMN "status" SET DATA TYPE "public"."enum_leads_status" USING "status"::"public"."enum_leads_status";
  DROP INDEX "leads_assigned_to_idx";
  ALTER TABLE "leads" DROP COLUMN "assigned_to_id";
  ALTER TABLE "leads" DROP COLUMN "next_follow_up_at";
  ALTER TABLE "leads" DROP COLUMN "closed_at";
  ALTER TABLE "leads" DROP COLUMN "won_sku";
  ALTER TABLE "leads" DROP COLUMN "loss_reason";
  ALTER TABLE "leads" DROP COLUMN "sales_notes";
  DROP TYPE "public"."enum_leads_loss_reason";`)
}
