import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_name" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_role" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_author_bio" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewer_name" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewer_role" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_review_note" varchar;
    ALTER TABLE "posts_locales" ADD COLUMN "editorial_reviewed_at" timestamp(3) with time zone;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_name" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_role" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_author_bio" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewer_name" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewer_role" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_review_note" varchar;
    ALTER TABLE "_posts_v_locales" ADD COLUMN "version_editorial_reviewed_at" timestamp(3) with time zone;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_name";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_role";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_author_bio";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewer_name";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewer_role";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_review_note";
    ALTER TABLE "posts_locales" DROP COLUMN "editorial_reviewed_at";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_name";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_role";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_author_bio";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewer_name";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewer_role";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_review_note";
    ALTER TABLE "_posts_v_locales" DROP COLUMN "version_editorial_reviewed_at";
  `)
}
