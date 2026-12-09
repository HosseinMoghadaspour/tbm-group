import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_leads_recommendation_tier" AS ENUM('recommended', 'economic', 'professional', 'preliminary');
  CREATE TABLE "advisor_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"automatic_recommendation_enabled" boolean DEFAULT true,
  	"technical_fit_threshold" numeric DEFAULT 85 NOT NULL,
  	"technical_fit_weights_capacity" numeric DEFAULT 50 NOT NULL,
  	"technical_fit_weights_voltage" numeric DEFAULT 25 NOT NULL,
  	"technical_fit_weights_data_completeness" numeric DEFAULT 15 NOT NULL,
  	"technical_fit_weights_technology" numeric DEFAULT 10 NOT NULL,
  	"overall_weights_technical" numeric DEFAULT 60 NOT NULL,
  	"overall_weights_inventory" numeric DEFAULT 15 NOT NULL,
  	"overall_weights_service" numeric DEFAULT 10 NOT NULL,
  	"overall_weights_budget" numeric DEFAULT 10 NOT NULL,
  	"overall_weights_commercial" numeric DEFAULT 5 NOT NULL,
  	"show_provisional_tiers" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "leads" ADD COLUMN "recommended_sku" varchar;
  ALTER TABLE "leads" ADD COLUMN "recommended_product" varchar;
  ALTER TABLE "leads" ADD COLUMN "recommendation_tier" "enum_leads_recommendation_tier";
  ALTER TABLE "leads" ADD COLUMN "recommendation_score" numeric;
  ALTER TABLE "leads" ADD COLUMN "recommendation_confidence" numeric;
  ALTER TABLE "leads" ADD COLUMN "recommendation_summary" varchar;
  ALTER TABLE "leads" ADD COLUMN "alternative_products" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "advisor_settings" CASCADE;
  ALTER TABLE "leads" DROP COLUMN "recommended_sku";
  ALTER TABLE "leads" DROP COLUMN "recommended_product";
  ALTER TABLE "leads" DROP COLUMN "recommendation_tier";
  ALTER TABLE "leads" DROP COLUMN "recommendation_score";
  ALTER TABLE "leads" DROP COLUMN "recommendation_confidence";
  ALTER TABLE "leads" DROP COLUMN "recommendation_summary";
  ALTER TABLE "leads" DROP COLUMN "alternative_products";
  DROP TYPE "public"."enum_leads_recommendation_tier";`)
}
