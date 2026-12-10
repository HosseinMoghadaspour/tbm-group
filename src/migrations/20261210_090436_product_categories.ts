import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_product_categories_groups_icon" AS ENUM('stabilizer', 'ups', 'generator', 'project', 'solar', 'panel', 'none');
  CREATE TABLE "product_categories_groups_categories_capacities" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_series_capacities" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_series" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_series_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_table_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_table_columns_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_table_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_table_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "product_categories_groups_categories_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_product_categories_groups_icon" DEFAULT 'none',
  	"image" varchar
  );
  
  CREATE TABLE "product_categories_groups_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "product_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "product_categories_locales" (
  	"eyebrow" varchar DEFAULT 'TBM GROUP / PRODUCT CATEGORIES',
  	"title" varchar DEFAULT 'دسته‌بندی محصولات',
  	"intro" varchar DEFAULT 'نمایش ساختار گرافیکی جامع و زیرمجموعه‌های محصولات TBM.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "product_categories_groups_categories_capacities" ADD CONSTRAINT "product_categories_groups_categories_capacities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_series_capacities" ADD CONSTRAINT "product_categories_groups_categories_series_capacit_c1dd7815_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories_series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_series" ADD CONSTRAINT "product_categories_groups_categories_series_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_series_locales" ADD CONSTRAINT "product_categories_groups_categories_series_locales_paren_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories_series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_table_columns" ADD CONSTRAINT "product_categories_groups_categories_table_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_table_columns_locales" ADD CONSTRAINT "product_categories_groups_categories_table_columns_locale_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories_table_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_table_rows_cells" ADD CONSTRAINT "product_categories_groups_categories_table_rows_cel_c63ceba1_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_table_rows" ADD CONSTRAINT "product_categories_groups_categories_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories" ADD CONSTRAINT "product_categories_groups_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_categories_locales" ADD CONSTRAINT "product_categories_groups_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups" ADD CONSTRAINT "product_categories_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_groups_locales" ADD CONSTRAINT "product_categories_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_categories_locales" ADD CONSTRAINT "product_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "product_categories_groups_categories_capacities_order_idx" ON "product_categories_groups_categories_capacities" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_capacities_parent_id_idx" ON "product_categories_groups_categories_capacities" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_series_capaci_b8e323c9_idx" ON "product_categories_groups_categories_series_capacities" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_series_capaci_9a6a4b65_idx" ON "product_categories_groups_categories_series_capacities" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_series_order_idx" ON "product_categories_groups_categories_series" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_series_parent_id_idx" ON "product_categories_groups_categories_series" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_groups_categories_series_locales_locale_p" ON "product_categories_groups_categories_series_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_categories_groups_categories_series_locales_pare_idx" ON "product_categories_groups_categories_series_locales" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_table_columns_order_idx" ON "product_categories_groups_categories_table_columns" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_table_columns_d4663857_idx" ON "product_categories_groups_categories_table_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_groups_categories_table_columns_locales_l" ON "product_categories_groups_categories_table_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_categories_groups_categories_table_columns_local_idx" ON "product_categories_groups_categories_table_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_table_rows_cells_order_idx" ON "product_categories_groups_categories_table_rows_cells" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_table_rows_ce_4fa71ee9_idx" ON "product_categories_groups_categories_table_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_table_rows_order_idx" ON "product_categories_groups_categories_table_rows" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_table_rows_parent_id_idx" ON "product_categories_groups_categories_table_rows" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_categories_order_idx" ON "product_categories_groups_categories" USING btree ("_order");
  CREATE INDEX "product_categories_groups_categories_parent_id_idx" ON "product_categories_groups_categories" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_groups_categories_locales_locale_parent_i" ON "product_categories_groups_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_categories_groups_categories_locales_parent_id_idx" ON "product_categories_groups_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "product_categories_groups_order_idx" ON "product_categories_groups" USING btree ("_order");
  CREATE INDEX "product_categories_groups_parent_id_idx" ON "product_categories_groups" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_groups_locales_locale_parent_id_unique" ON "product_categories_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_categories_groups_locales_parent_id_idx" ON "product_categories_groups_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_categories_locales_locale_parent_id_unique" ON "product_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_categories_locales_parent_id_idx" ON "product_categories_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "product_categories_groups_categories_capacities" CASCADE;
  DROP TABLE "product_categories_groups_categories_series_capacities" CASCADE;
  DROP TABLE "product_categories_groups_categories_series" CASCADE;
  DROP TABLE "product_categories_groups_categories_series_locales" CASCADE;
  DROP TABLE "product_categories_groups_categories_table_columns" CASCADE;
  DROP TABLE "product_categories_groups_categories_table_columns_locales" CASCADE;
  DROP TABLE "product_categories_groups_categories_table_rows_cells" CASCADE;
  DROP TABLE "product_categories_groups_categories_table_rows" CASCADE;
  DROP TABLE "product_categories_groups_categories" CASCADE;
  DROP TABLE "product_categories_groups_categories_locales" CASCADE;
  DROP TABLE "product_categories_groups" CASCADE;
  DROP TABLE "product_categories_groups_locales" CASCADE;
  DROP TABLE "product_categories" CASCADE;
  DROP TABLE "product_categories_locales" CASCADE;
  DROP TYPE "public"."enum_product_categories_groups_icon";`)
}
