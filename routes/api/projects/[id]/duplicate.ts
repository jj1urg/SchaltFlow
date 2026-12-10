import { projects } from '@schema';
import { defineHandler } from 'void';
import { requireAuth } from 'void/auth';
import { db } from 'void/db';
import { storage } from 'void/storage';
import { z } from 'zod';
import { getOwnedProject, getUserQuota, toProjectDto } from '../../../../src/lib/projectService';
import {
  buildProjectR2Key,
  sanitizeProjectName,
  validateUserQuota,
} from '../../../../src/lib/quota';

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
    isCreating: true,
  });
  if (!quotaCheck.ok) {
    return c.json({ error: quotaCheck.message, code: quotaCheck.code }, 403);
  }

  const srcObj = await storage.get(existing.r2Key);
  if (!srcObj) {
    return c.json({ error: '複製元のプロジェクトデータ実体が見つかりません。' }, 404);
  }

  const id = crypto.randomUUID();
  const r2Key = buildProjectR2Key(user.id, existing.appType, id);
  const name = sanitizeProjectName(body?.name ?? `${existing.name} (Copy)`);
  const now = Date.now();
  const bytes = await srcObj.arrayBuffer();

  await storage.put(r2Key, bytes, {
    httpMetadata: {
      contentType: 'application/json; charset=utf-8',
      contentEncoding: 'gzip',
    },
    customMetadata: {
      userId: user.id,
      projectId: id,
      appType: existing.appType,
      sha256: existing.contentSha256,
    },
  });

  try {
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
        r2Key,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const quota = await getUserQuota(user.id);
    return c.json({ project: toProjectDto(created), quota }, 201);
  } catch (err) {
    await storage.delete(r2Key).catch(() => undefined);
    throw err;
  }
});
