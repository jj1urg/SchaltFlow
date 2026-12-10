import { projectBlobs, projects } from '@schema';
import { defineHandler } from 'void';
import { requireAuth } from 'void/auth';
import { and, db, eq } from 'void/db';
import { z } from 'zod';
import {
  getOwnedProject,
  getProjectBlob,
  getUserQuota,
  toProjectDto,
} from '../../../../src/lib/projectService';
import { sanitizeProjectName, validateUserQuota } from '../../../../src/lib/quota';

const duplicateBodySchema = z
  .object({
    name: z.string().min(1).max(160).optional(),
  })
  .optional();

export const POST = defineHandler.withValidator({
  body: duplicateBodySchema,
})(async (c, { body }) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const projectId = c.req.param('id');

  const existing = await getOwnedProject(user.id, projectId);
  if (!existing) {
    return c.json({ error: '複製元のプロジェクトが見つかりません。' }, 404);
  }

  const currentQuota = await getUserQuota(user.id);
  const quotaCheck = validateUserQuota({
    currentCount: currentQuota.usedProjects,
    currentTotalRawBytes: currentQuota.usedRawBytes,
    nextRawBytes: existing.rawBytes,
    currentTotalGzipBytes: currentQuota.usedGzipBytes,
    nextGzipBytes: existing.gzipBytes,
    isCreating: true,
  });
  if (!quotaCheck.ok) {
    return c.json({ error: quotaCheck.message, code: quotaCheck.code }, 403);
  }

  const srcBlob = await getProjectBlob(existing.id);
  if (!srcBlob) {
    return c.json({ error: '複製元のプロジェクトデータ実体が見つかりません。' }, 404);
  }

  const id = crypto.randomUUID();
  const name = sanitizeProjectName(body?.name ?? `${existing.name} (Copy)`);
  const now = Date.now();

  const [created] = await db
    .insert(projects)
    .values({
      id,
      userId: user.id,
      appType: existing.appType,
      name,
      revision: 1,
      contentSha256: existing.contentSha256,
      rawBytes: existing.rawBytes,
      gzipBytes: existing.gzipBytes,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  try {
    await db.insert(projectBlobs).values({
      projectId: id,
      gzipBase64: srcBlob.gzipBase64,
      updatedAt: now,
    });
  } catch (err) {
    await db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
      .catch(() => undefined);
    throw err;
  }

  const quota = await getUserQuota(user.id);
  return c.json({ project: toProjectDto(created), quota }, 201);
});
