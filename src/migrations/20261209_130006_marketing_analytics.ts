import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_analytics_events_locale" AS ENUM('fa', 'en', 'ar');
  CREATE TYPE "public"."enum_analytics_events_device_type" AS ENUM('mobile', 'tablet', 'desktop');
  CREATE TABLE "analytics_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"event" varchar NOT NULL,
  	"path" varchar,
  	"locale" "enum_analytics_events_locale",
  	"session_id" varchar,
  	"referrer" varchar,
  	"device_type" "enum_analytics_events_device_type",
  	"params" jsonb,
  	"consent" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "leads" ADD COLUMN "attribution_source" varchar;
  ALTER TABLE "leads" ADD COLUMN "attribution_medium" varchar;
  ALTER TABLE "leads" ADD COLUMN "attribution_campaign" varchar;
  ALTER TABLE "leads" ADD COLUMN "landing_page" varchar;
  ALTER TABLE "leads" ADD COLUMN "attribution" jsonb;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "analytics_events_id" integer;
  CREATE INDEX "analytics_events_event_idx" ON "analytics_events" USING btree ("event");
  CREATE INDEX "analytics_events_path_idx" ON "analytics_events" USING btree ("path");
  CREATE INDEX "analytics_events_locale_idx" ON "analytics_events" USING btree ("locale");
  CREATE INDEX "analytics_events_session_id_idx" ON "analytics_events" USING btree ("session_id");
  CREATE INDEX "analytics_events_updated_at_idx" ON "analytics_events" USING btree ("updated_at");
  CREATE INDEX "analytics_events_created_at_idx" ON "analytics_events" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_analytics_events_fk" FOREIGN KEY ("analytics_events_id") REFERENCES "public"."analytics_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_analytics_events_id_idx" ON "payload_locked_documents_rels" USING btree ("analytics_events_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_analytics_events_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_analytics_events_id_idx";
  DROP TABLE IF EXISTS "analytics_events" CASCADE;
  ALTER TABLE "leads" DROP COLUMN "attribution_source";
  ALTER TABLE "leads" DROP COLUMN "attribution_medium";
  ALTER TABLE "leads" DROP COLUMN "attribution_campaign";
  ALTER TABLE "leads" DROP COLUMN "landing_page";
  ALTER TABLE "leads" DROP COLUMN "attribution";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "analytics_events_id";
  DROP TYPE "public"."enum_analytics_events_locale";
  DROP TYPE "public"."enum_analytics_events_device_type";`)
}
