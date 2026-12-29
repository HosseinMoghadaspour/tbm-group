import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Payload's Vercel Blob adapter requires these fields on the media collection.
  // The prefix default backfills existing media rows without changing filenames or public URLs.
  await db.execute(sql`
    ALTER TABLE "media"
      ADD COLUMN IF NOT EXISTS "prefix" varchar DEFAULT 'media';
  `)

  await db.execute(sql`
    ALTER TABLE "media"
      ADD COLUMN IF NOT EXISTS "_objectkey" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "media"
      DROP COLUMN IF EXISTS "_objectkey";
  `)

  await db.execute(sql`
    ALTER TABLE "media"
      DROP COLUMN IF EXISTS "prefix";
  `)
}
