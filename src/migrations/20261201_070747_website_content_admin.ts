import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_pages_page_type" AS ENUM('marketing', 'faq', 'contact');
  CREATE TABLE "site_pages_content_intro_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"image" varchar,
  	"href" varchar,
  	"tag" varchar
  );
  
  CREATE TABLE "site_pages_content_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_faq_groups_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_faq_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_form_side_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_contact_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"q" varchar NOT NULL,
  	"a" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages_content_meta_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar NOT NULL
  );
  
  CREATE TABLE "site_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"page_type" "enum_site_pages_page_type" DEFAULT 'marketing' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_pages_locales" (
  	"content_eyebrow" varchar,
  	"content_title" varchar NOT NULL,
  	"content_intro" varchar,
  	"content_image" varchar,
  	"content_primary_cta" varchar,
  	"content_secondary_cta" varchar,
  	"content_intro_title" varchar,
  	"content_cards_title" varchar,
  	"content_cards_intro" varchar,
  	"content_closing_title" varchar,
  	"content_closing_text" varchar,
  	"content_faq_title" varchar,
  	"content_home_label" varchar,
  	"content_ways_eyebrow" varchar,
  	"content_ways_title" varchar,
  	"content_email" varchar,
  	"content_phone" varchar,
  	"content_fax" varchar,
  	"content_sellers" varchar,
  	"content_after_sales" varchar,
  	"content_emergency" varchar,
  	"content_head_office" varchar,
  	"content_address" varchar,
  	"content_contact_details_email_main" varchar,
  	"content_contact_details_email_sales" varchar,
  	"content_contact_details_email_manager" varchar,
  	"content_contact_details_phone_tehran" varchar,
  	"content_contact_details_phone_dezful" varchar,
  	"content_contact_details_phone_fax" varchar,
  	"content_contact_details_phone_sales_primary" varchar,
  	"content_contact_details_phone_sales_secondary" varchar,
  	"content_contact_details_phone_after_sales" varchar,
  	"content_contact_details_phone_emergency" varchar,
  	"content_map_title" varchar,
  	"content_map_cta" varchar,
  	"content_request_eyebrow" varchar,
  	"content_request_title" varchar,
  	"content_request_text" varchar,
  	"content_form_side_title" varchar,
  	"content_faq_eyebrow" varchar,
  	"content_cta_title" varchar,
  	"content_cta_text" varchar,
  	"content_cta_label" varchar,
  	"content_meta_title" varchar,
  	"content_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "products_content_description" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "products_content_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "products_content_applications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "products_content_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"sort_order" numeric DEFAULT 0,
  	"is_active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_locales" (
  	"content_title" varchar NOT NULL,
  	"content_category" varchar,
  	"content_excerpt" varchar NOT NULL,
  	"content_image" varchar,
  	"content_meta_title" varchar,
  	"content_meta_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "home_page_trust" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_products_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"image" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "home_page_about_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_sectors_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"image" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "home_page_services_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_page_locales" (
  	"hero_eyebrow" varchar,
  	"hero_title" varchar,
  	"hero_description" varchar,
  	"hero_hero_image" varchar,
  	"hero_meta_title" varchar,
  	"hero_meta_description" varchar,
  	"hero_primary_cta" varchar,
  	"hero_secondary_cta" varchar,
  	"products_eyebrow" varchar,
  	"products_title" varchar,
  	"products_description" varchar,
  	"about_eyebrow" varchar,
  	"about_title" varchar,
  	"about_image" varchar,
  	"sectors_eyebrow" varchar,
  	"sectors_title" varchar,
  	"services_eyebrow" varchar,
  	"services_title" varchar,
  	"contact_eyebrow" varchar,
  	"contact_title" varchar,
  	"contact_description" varchar,
  	"contact_button" varchar,
  	"contact_address" varchar,
  	"contact_email_label" varchar,
  	"contact_phone_label" varchar,
  	"contact_about_link" varchar,
  	"contact_view_all" varchar,
  	"contact_form_title" varchar,
  	"contact_form_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "footer_locales" (
  	"description" varchar,
  	"address" varchar,
  	"tagline" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "site_pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "products_id" integer;
  ALTER TABLE "site_pages_content_intro_body" ADD CONSTRAINT "site_pages_content_intro_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_highlights" ADD CONSTRAINT "site_pages_content_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_cards" ADD CONSTRAINT "site_pages_content_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_faqs" ADD CONSTRAINT "site_pages_content_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_faq_groups_items" ADD CONSTRAINT "site_pages_content_faq_groups_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages_content_faq_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_faq_groups" ADD CONSTRAINT "site_pages_content_faq_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_benefits" ADD CONSTRAINT "site_pages_content_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_form_side_items" ADD CONSTRAINT "site_pages_content_form_side_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_facts" ADD CONSTRAINT "site_pages_content_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_contact_faq" ADD CONSTRAINT "site_pages_content_contact_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_content_meta_keywords" ADD CONSTRAINT "site_pages_content_meta_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_pages_locales" ADD CONSTRAINT "site_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_content_description" ADD CONSTRAINT "products_content_description_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_content_features" ADD CONSTRAINT "products_content_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_content_applications" ADD CONSTRAINT "products_content_applications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_content_faqs" ADD CONSTRAINT "products_content_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_trust" ADD CONSTRAINT "home_page_trust_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_products_items" ADD CONSTRAINT "home_page_products_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_about_paragraphs" ADD CONSTRAINT "home_page_about_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_stats" ADD CONSTRAINT "home_page_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_sectors_items" ADD CONSTRAINT "home_page_sectors_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_services_items" ADD CONSTRAINT "home_page_services_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_locales" ADD CONSTRAINT "home_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_pages_content_intro_body_order_idx" ON "site_pages_content_intro_body" USING btree ("_order");
  CREATE INDEX "site_pages_content_intro_body_parent_id_idx" ON "site_pages_content_intro_body" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_intro_body_locale_idx" ON "site_pages_content_intro_body" USING btree ("_locale");
  CREATE INDEX "site_pages_content_highlights_order_idx" ON "site_pages_content_highlights" USING btree ("_order");
  CREATE INDEX "site_pages_content_highlights_parent_id_idx" ON "site_pages_content_highlights" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_highlights_locale_idx" ON "site_pages_content_highlights" USING btree ("_locale");
  CREATE INDEX "site_pages_content_cards_order_idx" ON "site_pages_content_cards" USING btree ("_order");
  CREATE INDEX "site_pages_content_cards_parent_id_idx" ON "site_pages_content_cards" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_cards_locale_idx" ON "site_pages_content_cards" USING btree ("_locale");
  CREATE INDEX "site_pages_content_faqs_order_idx" ON "site_pages_content_faqs" USING btree ("_order");
  CREATE INDEX "site_pages_content_faqs_parent_id_idx" ON "site_pages_content_faqs" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_faqs_locale_idx" ON "site_pages_content_faqs" USING btree ("_locale");
  CREATE INDEX "site_pages_content_faq_groups_items_order_idx" ON "site_pages_content_faq_groups_items" USING btree ("_order");
  CREATE INDEX "site_pages_content_faq_groups_items_parent_id_idx" ON "site_pages_content_faq_groups_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_faq_groups_items_locale_idx" ON "site_pages_content_faq_groups_items" USING btree ("_locale");
  CREATE INDEX "site_pages_content_faq_groups_order_idx" ON "site_pages_content_faq_groups" USING btree ("_order");
  CREATE INDEX "site_pages_content_faq_groups_parent_id_idx" ON "site_pages_content_faq_groups" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_faq_groups_locale_idx" ON "site_pages_content_faq_groups" USING btree ("_locale");
  CREATE INDEX "site_pages_content_benefits_order_idx" ON "site_pages_content_benefits" USING btree ("_order");
  CREATE INDEX "site_pages_content_benefits_parent_id_idx" ON "site_pages_content_benefits" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_benefits_locale_idx" ON "site_pages_content_benefits" USING btree ("_locale");
  CREATE INDEX "site_pages_content_form_side_items_order_idx" ON "site_pages_content_form_side_items" USING btree ("_order");
  CREATE INDEX "site_pages_content_form_side_items_parent_id_idx" ON "site_pages_content_form_side_items" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_form_side_items_locale_idx" ON "site_pages_content_form_side_items" USING btree ("_locale");
  CREATE INDEX "site_pages_content_facts_order_idx" ON "site_pages_content_facts" USING btree ("_order");
  CREATE INDEX "site_pages_content_facts_parent_id_idx" ON "site_pages_content_facts" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_facts_locale_idx" ON "site_pages_content_facts" USING btree ("_locale");
  CREATE INDEX "site_pages_content_contact_faq_order_idx" ON "site_pages_content_contact_faq" USING btree ("_order");
  CREATE INDEX "site_pages_content_contact_faq_parent_id_idx" ON "site_pages_content_contact_faq" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_contact_faq_locale_idx" ON "site_pages_content_contact_faq" USING btree ("_locale");
  CREATE INDEX "site_pages_content_meta_keywords_order_idx" ON "site_pages_content_meta_keywords" USING btree ("_order");
  CREATE INDEX "site_pages_content_meta_keywords_parent_id_idx" ON "site_pages_content_meta_keywords" USING btree ("_parent_id");
  CREATE INDEX "site_pages_content_meta_keywords_locale_idx" ON "site_pages_content_meta_keywords" USING btree ("_locale");
  CREATE UNIQUE INDEX "site_pages_slug_idx" ON "site_pages" USING btree ("slug");
  CREATE INDEX "site_pages_updated_at_idx" ON "site_pages" USING btree ("updated_at");
  CREATE INDEX "site_pages_created_at_idx" ON "site_pages" USING btree ("created_at");
  CREATE UNIQUE INDEX "site_pages_locales_locale_parent_id_unique" ON "site_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_pages_locales_parent_id_idx" ON "site_pages_locales" USING btree ("_parent_id");
  CREATE INDEX "products_content_description_order_idx" ON "products_content_description" USING btree ("_order");
  CREATE INDEX "products_content_description_parent_id_idx" ON "products_content_description" USING btree ("_parent_id");
  CREATE INDEX "products_content_description_locale_idx" ON "products_content_description" USING btree ("_locale");
  CREATE INDEX "products_content_features_order_idx" ON "products_content_features" USING btree ("_order");
  CREATE INDEX "products_content_features_parent_id_idx" ON "products_content_features" USING btree ("_parent_id");
  CREATE INDEX "products_content_features_locale_idx" ON "products_content_features" USING btree ("_locale");
  CREATE INDEX "products_content_applications_order_idx" ON "products_content_applications" USING btree ("_order");
  CREATE INDEX "products_content_applications_parent_id_idx" ON "products_content_applications" USING btree ("_parent_id");
  CREATE INDEX "products_content_applications_locale_idx" ON "products_content_applications" USING btree ("_locale");
  CREATE INDEX "products_content_faqs_order_idx" ON "products_content_faqs" USING btree ("_order");
  CREATE INDEX "products_content_faqs_parent_id_idx" ON "products_content_faqs" USING btree ("_parent_id");
  CREATE INDEX "products_content_faqs_locale_idx" ON "products_content_faqs" USING btree ("_locale");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE UNIQUE INDEX "products_locales_locale_parent_id_unique" ON "products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_locales_parent_id_idx" ON "products_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_trust_order_idx" ON "home_page_trust" USING btree ("_order");
  CREATE INDEX "home_page_trust_parent_id_idx" ON "home_page_trust" USING btree ("_parent_id");
  CREATE INDEX "home_page_trust_locale_idx" ON "home_page_trust" USING btree ("_locale");
  CREATE INDEX "home_page_products_items_order_idx" ON "home_page_products_items" USING btree ("_order");
  CREATE INDEX "home_page_products_items_parent_id_idx" ON "home_page_products_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_products_items_locale_idx" ON "home_page_products_items" USING btree ("_locale");
  CREATE INDEX "home_page_about_paragraphs_order_idx" ON "home_page_about_paragraphs" USING btree ("_order");
  CREATE INDEX "home_page_about_paragraphs_parent_id_idx" ON "home_page_about_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "home_page_about_paragraphs_locale_idx" ON "home_page_about_paragraphs" USING btree ("_locale");
  CREATE INDEX "home_page_stats_order_idx" ON "home_page_stats" USING btree ("_order");
  CREATE INDEX "home_page_stats_parent_id_idx" ON "home_page_stats" USING btree ("_parent_id");
  CREATE INDEX "home_page_stats_locale_idx" ON "home_page_stats" USING btree ("_locale");
  CREATE INDEX "home_page_sectors_items_order_idx" ON "home_page_sectors_items" USING btree ("_order");
  CREATE INDEX "home_page_sectors_items_parent_id_idx" ON "home_page_sectors_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_sectors_items_locale_idx" ON "home_page_sectors_items" USING btree ("_locale");
  CREATE INDEX "home_page_services_items_order_idx" ON "home_page_services_items" USING btree ("_order");
  CREATE INDEX "home_page_services_items_parent_id_idx" ON "home_page_services_items" USING btree ("_parent_id");
  CREATE INDEX "home_page_services_items_locale_idx" ON "home_page_services_items" USING btree ("_locale");
  CREATE UNIQUE INDEX "home_page_locales_locale_parent_id_unique" ON "home_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_locales_parent_id_idx" ON "home_page_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "footer_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_site_pages_fk" FOREIGN KEY ("site_pages_id") REFERENCES "public"."site_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_site_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("site_pages_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_pages_content_intro_body" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_faq_groups_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_faq_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_form_side_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_contact_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_content_meta_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_pages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_content_description" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_content_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_content_applications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_content_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_trust" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_products_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_about_paragraphs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_sectors_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_services_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "footer_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_pages_content_intro_body" CASCADE;
  DROP TABLE "site_pages_content_highlights" CASCADE;
  DROP TABLE "site_pages_content_cards" CASCADE;
  DROP TABLE "site_pages_content_faqs" CASCADE;
  DROP TABLE "site_pages_content_faq_groups_items" CASCADE;
  DROP TABLE "site_pages_content_faq_groups" CASCADE;
  DROP TABLE "site_pages_content_benefits" CASCADE;
  DROP TABLE "site_pages_content_form_side_items" CASCADE;
  DROP TABLE "site_pages_content_facts" CASCADE;
  DROP TABLE "site_pages_content_contact_faq" CASCADE;
  DROP TABLE "site_pages_content_meta_keywords" CASCADE;
  DROP TABLE "site_pages" CASCADE;
  DROP TABLE "site_pages_locales" CASCADE;
  DROP TABLE "products_content_description" CASCADE;
  DROP TABLE "products_content_features" CASCADE;
  DROP TABLE "products_content_applications" CASCADE;
  DROP TABLE "products_content_faqs" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_locales" CASCADE;
  DROP TABLE "home_page_trust" CASCADE;
  DROP TABLE "home_page_products_items" CASCADE;
  DROP TABLE "home_page_about_paragraphs" CASCADE;
  DROP TABLE "home_page_stats" CASCADE;
  DROP TABLE "home_page_sectors_items" CASCADE;
  DROP TABLE "home_page_services_items" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "home_page_locales" CASCADE;
  DROP TABLE "footer_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_site_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_products_fk";
  
  DROP INDEX "payload_locked_documents_rels_site_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_products_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "site_pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "products_id";
  DROP TYPE "public"."enum_site_pages_page_type";`)
}
