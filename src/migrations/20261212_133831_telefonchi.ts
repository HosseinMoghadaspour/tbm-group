import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_phone_calls_provider" AS ENUM('telefonchi');
  CREATE TYPE "public"."enum_phone_calls_direction" AS ENUM('incoming', 'outgoing', 'local');
  CREATE TABLE "phone_calls" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"provider" "enum_phone_calls_provider" DEFAULT 'telefonchi',
  	"call_id" varchar,
  	"request_id" varchar,
  	"direction" "enum_phone_calls_direction",
  	"status" varchar,
  	"source_number" varchar,
  	"dest_number" varchar,
  	"extension" varchar,
  	"trunk" varchar,
  	"service_id" varchar,
  	"wait_seconds" numeric,
  	"talk_seconds" numeric,
  	"started_at" timestamp(3) with time zone,
  	"ended_at" timestamp(3) with time zone,
  	"recording_file_id" varchar,
  	"note" varchar,
  	"lead_id" integer,
  	"raw" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "leads" ADD COLUMN "telefonchi_last_request_id" varchar;
  ALTER TABLE "leads" ADD COLUMN "telefonchi_last_call_id" varchar;
  ALTER TABLE "leads" ADD COLUMN "telefonchi_last_call_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN "telefonchi_last_call_status" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "phone_calls_id" integer;
  ALTER TABLE "phone_calls" ADD CONSTRAINT "phone_calls_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "phone_calls_call_id_idx" ON "phone_calls" USING btree ("call_id");
  CREATE INDEX "phone_calls_request_id_idx" ON "phone_calls" USING btree ("request_id");
  CREATE INDEX "phone_calls_lead_idx" ON "phone_calls" USING btree ("lead_id");
  CREATE INDEX "phone_calls_updated_at_idx" ON "phone_calls" USING btree ("updated_at");
  CREATE INDEX "phone_calls_created_at_idx" ON "phone_calls" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_phone_calls_fk" FOREIGN KEY ("phone_calls_id") REFERENCES "public"."phone_calls"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_phone_calls_id_idx" ON "payload_locked_documents_rels" USING btree ("phone_calls_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_phone_calls_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_phone_calls_id_idx";
  DROP TABLE IF EXISTS "phone_calls" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "phone_calls_id";
  ALTER TABLE "leads" DROP COLUMN "telefonchi_last_request_id";
  ALTER TABLE "leads" DROP COLUMN "telefonchi_last_call_id";
  ALTER TABLE "leads" DROP COLUMN "telefonchi_last_call_at";
  ALTER TABLE "leads" DROP COLUMN "telefonchi_last_call_status";
  DROP TYPE "public"."enum_phone_calls_provider";
  DROP TYPE "public"."enum_phone_calls_direction";`)
}
