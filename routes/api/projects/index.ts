import { projectBlobs, projects } from '@schema';
import { defineHandler } from 'void';
import { requireAuth } from 'void/auth';
import { and, db, eq } from 'void/db';
import { z } from 'zod';
import { gzipUtf8, uint8ArrayToBase64 } from '../../../src/lib/compression';
import { getUserQuota, listUserProjects, toProjectDto } from '../../../src/lib/projectService';
import {
  sanitizeProjectName,
  validateProjectPayloadSize,
  validateUserQuota,
} from '../../../src/lib/quota';

const listQuerySchema = z.object({
  app: z.enum(['logic', 'analog', 'digital']).optional(),
});

const createProjectBodySchema = z.object({
  appType: z.enum(['logic', 'analog', 'digital']),
  name: z.string().min(1).max(160),
  data: z.unknown(),
});

export const GET = defineHandler.withValidator({
  query: listQuerySchema,
})(async (c, { query }) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const [items, quota] = await Promise.all([
    listUserProjects(user.id, query.app),
    getUserQuota(user.id),
  ]);
  return { projects: items, quota };
});

export const POST = defineHandler.withValidator({
  body: createProjectBodySchema,
})(async (c, { body }) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);

  if (body.data === undefined || body.data === null || typeof body.data !== 'object') {
    return c.json({ error: 'プロジェクトデータ (JSON オブジェクト) が必要です。' }, 400);
  }

  const serialized = JSON.stringify(body.data);
  const { rawBytes, gzipped, sha256 } = await gzipUtf8(serialized);

  const sizeCheck = validateProjectPayloadSize(rawBytes, gzipped.byteLength);
  if (!sizeCheck.ok) {
    return c.json({ error: sizeCheck.message, code: sizeCheck.code }, 413);
  }

  const currentQuota = await getUserQuota(user.id);
  const quotaCheck = validateUserQuota({
    currentCount: currentQuota.usedProjects,
    currentTotalRawBytes: currentQuota.usedRawBytes,
    nextRawBytes: rawBytes,
    currentTotalGzipBytes: currentQuota.usedGzipBytes,
    nextGzipBytes: gzipped.byteLength,
    isCreating: true,
  });
  if (!quotaCheck.ok) {
    return c.json({ error: quotaCheck.message, code: quotaCheck.code }, 403);
  }

  const id = crypto.randomUUID();
  const now = Date.now();
  const name = sanitizeProjectName(body.name);
  const gzipBase64 = uint8ArrayToBase64(gzipped);

  const [created] = await db
    .insert(projects)
    .values({
      id,
      userId: user.id,
      appType: body.appType,
      name,
      revision: 1,
      contentSha256: sha256,
      rawBytes,
      gzipBytes: gzipped.byteLength,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  try {
    await db.insert(projectBlobs).values({
      projectId: id,
      gzipBase64,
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
