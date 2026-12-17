import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_videos_post_status" AS ENUM('idle', 'publishing', 'sent', 'failed');
  CREATE TYPE "public"."enum__videos_v_version_post_status" AS ENUM('idle', 'publishing', 'sent', 'failed');
  ALTER TABLE "videos" ADD COLUMN "instagram_caption" varchar;
  ALTER TABLE "videos" ADD COLUMN "post_enabled" boolean DEFAULT true;
  ALTER TABLE "videos" ADD COLUMN "post_status" "enum_videos_post_status" DEFAULT 'idle';
  ALTER TABLE "videos" ADD COLUMN "post_media_id" varchar;
  ALTER TABLE "videos" ADD COLUMN "post_published_at" timestamp(3) with time zone;
  ALTER TABLE "videos" ADD COLUMN "post_last_attempt_at" timestamp(3) with time zone;
  ALTER TABLE "videos" ADD COLUMN "post_error" varchar;
  ALTER TABLE "videos" ADD COLUMN "channel_deliveries" jsonb;
  ALTER TABLE "_videos_v" ADD COLUMN "version_instagram_caption" varchar;
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_enabled" boolean DEFAULT true;
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_status" "enum__videos_v_version_post_status" DEFAULT 'idle';
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_media_id" varchar;
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_published_at" timestamp(3) with time zone;
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_last_attempt_at" timestamp(3) with time zone;
  ALTER TABLE "_videos_v" ADD COLUMN "version_post_error" varchar;
  ALTER TABLE "_videos_v" ADD COLUMN "version_channel_deliveries" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "videos" DROP COLUMN "instagram_caption";
  ALTER TABLE "videos" DROP COLUMN "post_enabled";
  ALTER TABLE "videos" DROP COLUMN "post_status";
  ALTER TABLE "videos" DROP COLUMN "post_media_id";
  ALTER TABLE "videos" DROP COLUMN "post_published_at";
  ALTER TABLE "videos" DROP COLUMN "post_last_attempt_at";
  ALTER TABLE "videos" DROP COLUMN "post_error";
  ALTER TABLE "videos" DROP COLUMN "channel_deliveries";
  ALTER TABLE "_videos_v" DROP COLUMN "version_instagram_caption";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_enabled";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_status";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_media_id";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_published_at";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_last_attempt_at";
  ALTER TABLE "_videos_v" DROP COLUMN "version_post_error";
  ALTER TABLE "_videos_v" DROP COLUMN "version_channel_deliveries";
  DROP TYPE "public"."enum_videos_post_status";
  DROP TYPE "public"."enum__videos_v_version_post_status";`)
}
