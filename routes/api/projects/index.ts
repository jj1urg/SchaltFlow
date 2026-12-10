import { projects } from '@schema';
import { defineHandler } from 'void';
import { requireAuth } from 'void/auth';
import { db } from 'void/db';
import { storage } from 'void/storage';
import { z } from 'zod';
import { gzipUtf8 } from '../../../src/lib/compression';
import { getUserQuota, listUserProjects, toProjectDto } from '../../../src/lib/projectService';
import {
  buildProjectR2Key,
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
    isCreating: true,
  });
  if (!quotaCheck.ok) {
    return c.json({ error: quotaCheck.message, code: quotaCheck.code }, 403);
  }

  const id = crypto.randomUUID();
  const r2Key = buildProjectR2Key(user.id, body.appType, id);
  const now = Date.now();
  const name = sanitizeProjectName(body.name);

  await storage.put(r2Key, gzipped, {
    httpMetadata: {
      contentType: 'application/json; charset=utf-8',
      contentEncoding: 'gzip',
    },
    customMetadata: {
      userId: user.id,
      projectId: id,
      appType: body.appType,
      sha256,
    },
  });

  try {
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
        r2Key,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const quota = await getUserQuota(user.id);
    return c.json({ project: toProjectDto(created), quota }, 201);
  } catch (err) {
    // Clean up orphaned R2 object if D1 insert fails
    await storage.delete(r2Key).catch(() => undefined);
    throw err;
  }
});
