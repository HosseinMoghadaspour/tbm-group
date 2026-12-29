import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // The preceding CI-generated migration removed these fields because the
  // Vercel Blob token was absent from its schema-generation environment.
  // Restore them idempotently; keep existing media records and URLs intact.
  await db.execute(sql`
    ALTER TABLE "media"
      ADD COLUMN IF NOT EXISTS "prefix" varchar DEFAULT 'media';
  `)

  await db.execute(sql`
    ALTER TABLE "media"
      ADD COLUMN IF NOT EXISTS "_objectkey" varchar;
  `)
}

// Keep the storage columns on rollback: they are backward-compatible
// metadata used by the configured media storage adapter.
export async function down(_args: MigrateDownArgs): Promise<void> {}
