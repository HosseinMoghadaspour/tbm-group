import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "videos" ADD COLUMN "destination_eitaa" boolean DEFAULT true;
    ALTER TABLE "videos" ADD COLUMN "destination_telegram" boolean DEFAULT true;
    ALTER TABLE "videos" ADD COLUMN "destination_telegram_story" boolean DEFAULT true;
    ALTER TABLE "videos" ADD COLUMN "destination_bale" boolean DEFAULT true;
    ALTER TABLE "videos" ADD COLUMN "destination_whatsapp" boolean DEFAULT true;
    ALTER TABLE "videos" ADD COLUMN "destination_rubika" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_eitaa" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_telegram" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_telegram_story" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_bale" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_whatsapp" boolean DEFAULT true;
    ALTER TABLE "_videos_v" ADD COLUMN "version_destination_rubika" boolean DEFAULT true;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "videos" DROP COLUMN "destination_eitaa";
    ALTER TABLE "videos" DROP COLUMN "destination_telegram";
    ALTER TABLE "videos" DROP COLUMN "destination_telegram_story";
    ALTER TABLE "videos" DROP COLUMN "destination_bale";
    ALTER TABLE "videos" DROP COLUMN "destination_whatsapp";
    ALTER TABLE "videos" DROP COLUMN "destination_rubika";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_eitaa";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_telegram";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_telegram_story";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_bale";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_whatsapp";
    ALTER TABLE "_videos_v" DROP COLUMN "version_destination_rubika";
  `)
}
