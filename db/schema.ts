import { userTable } from '@auth-schema';
import { index, integer, sqliteTable, text } from 'void/schema-d1';

export const projects = sqliteTable(
  'projects',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => userTable.id, { onDelete: 'cascade' }),
    appType: text('app_type', { enum: ['logic', 'analog', 'digital'] }).notNull(),
    name: text('name').notNull(),
    revision: integer('revision').notNull().default(1),
    contentSha256: text('content_sha256').notNull(),
    rawBytes: integer('raw_bytes').notNull(),
    gzipBytes: integer('gzip_bytes').notNull(),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('idx_projects_user_updated').on(table.userId, table.updatedAt),
    index('idx_projects_user_app').on(table.userId, table.appType),
  ],
);

/**
 * Separated gzipped JSON payload table so metadata listings and quota queries on `projects`
 * never scan or transfer large Base64 blobs in D1.
 */
export const projectBlobs = sqliteTable('project_blobs', {
  projectId: text('project_id')
    .primaryKey()
    .references(() => projects.id, { onDelete: 'cascade' }),
  gzipBase64: text('gzip_base64').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

/**
 * Phase 2 extension table for read-only snapshot URL sharing (/s/:id).
 * Prepared upfront so sharing can be enabled without altering `projects`.
 */
export const shareLinks = sqliteTable(
  'share_links',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    gzipBase64: text('gzip_base64').notNull(),
    createdAt: integer('created_at').notNull(),
    revokedAt: integer('revoked_at'),
  },
  (table) => [index('idx_share_links_project').on(table.projectId)],
);

export type ProjectRow = typeof projects.$inferSelect;
export type NewProjectRow = typeof projects.$inferInsert;
export type ProjectBlobRow = typeof projectBlobs.$inferSelect;
export type NewProjectBlobRow = typeof projectBlobs.$inferInsert;
