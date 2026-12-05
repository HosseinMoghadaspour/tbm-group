import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

// The previous smart-power-advisor migration already creates these columns.
// Keep this generated schema checkpoint migration as a no-op so that fresh
// databases do not execute the same ALTER TABLE statements twice.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`SELECT 1;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`SELECT 1;`)
}
