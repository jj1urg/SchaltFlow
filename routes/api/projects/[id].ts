import { projects } from '@schema';
import { defineHandler } from 'void';
import { requireAuth } from 'void/auth';
import { and, db, eq } from 'void/db';
import { storage } from 'void/storage';
import { z } from 'zod';
import { gunzipToUtf8, gzipUtf8 } from '../../../src/lib/compression';
import { getOwnedProject, getUserQuota, toProjectDto } from '../../../src/lib/projectService';
import {
  sanitizeProjectName,
  validateProjectPayloadSize,
  validateUserQuota,
} from '../../../src/lib/quota';

const updateProjectBodySchema = z.object({
  name: z.string().min(1).max(160).optional(),
  data: z.unknown(),
  expectedRevision: z.number().int().positive().optional(),
});

const renameProjectBodySchema = z.object({
  name: z.string().min(1).max(160),
});

export const GET = defineHandler(async (c) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const projectId = c.req.param('id');

  const existing = await getOwnedProject(user.id, projectId);
  if (!existing) {
    return c.json({ error: 'プロジェクトが見つかりません。' }, 404);
  }

  const obj = await storage.get(existing.r2Key);
  if (!obj) {
    return c.json({ error: 'プロジェクトデータ実体が見つかりません。' }, 404);
  }

  const rawJson = await gunzipToUtf8(await obj.arrayBuffer());
  const data = JSON.parse(rawJson) as unknown;

  c.header('ETag', `"rev-${existing.revision}-${existing.contentSha256.slice(0, 12)}"`);
  return {
    project: toProjectDto(existing),
    data,
  };
});

export const PUT = defineHandler.withValidator({
  body: updateProjectBodySchema,
})(async (c, { body }) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const projectId = c.req.param('id');

  const existing = await getOwnedProject(user.id, projectId);
  if (!existing) {
    return c.json({ error: 'プロジェクトが見つかりません。' }, 404);
  }

  // Optimistic locking conflict check
  if (body.expectedRevision !== undefined && body.expectedRevision !== existing.revision) {
    return c.json(
      {
        error: '他端末でプロジェクトが更新されています。',
        code: 'REVISION_CONFLICT',
        serverProject: toProjectDto(existing),
      },
      409,
    );
  }

  if (body.data === undefined || body.data === null || typeof body.data !== 'object') {
    return c.json({ error: 'プロジェクトデータ (JSON オブジェクト) が必要です。' }, 400);
  }

  const nextName = body.name !== undefined ? sanitizeProjectName(body.name) : existing.name;
  const serialized = JSON.stringify(body.data);
  const { rawBytes, gzipped, sha256 } = await gzipUtf8(serialized);

  // Skip R2 write and revision bump when content hash & name are identical (saves R2 Class A ops)
  if (sha256 === existing.contentSha256 && nextName === existing.name) {
    const quota = await getUserQuota(user.id);
    return {
      project: toProjectDto(existing),
      skipped: true,
      quota,
    };
  }

  const sizeCheck = validateProjectPayloadSize(rawBytes, gzipped.byteLength);
  if (!sizeCheck.ok) {
    return c.json({ error: sizeCheck.message, code: sizeCheck.code }, 413);
  }

  const currentQuota = await getUserQuota(user.id);
  const quotaCheck = validateUserQuota({
    currentCount: currentQuota.usedProjects,
    currentTotalRawBytes: currentQuota.usedRawBytes,
    nextRawBytes: rawBytes,
    replacingRawBytes: existing.rawBytes,
    isCreating: false,
  });
  if (!quotaCheck.ok) {
    return c.json({ error: quotaCheck.message, code: quotaCheck.code }, 403);
  }

  const contentChanged = sha256 !== existing.contentSha256;
  if (contentChanged) {
    await storage.put(existing.r2Key, gzipped, {
      httpMetadata: {
        contentType: 'application/json; charset=utf-8',
        contentEncoding: 'gzip',
      },
      customMetadata: {
        userId: user.id,
        projectId: existing.id,
        appType: existing.appType,
        sha256,
      },
    });
  }

  const nextRevision = existing.revision + 1;
  const now = Date.now();

  const [updated] = await db
    .update(projects)
    .set({
      name: nextName,
      revision: nextRevision,
      contentSha256: sha256,
      rawBytes,
      gzipBytes: gzipped.byteLength,
      updatedAt: now,
    })
    .where(
      and(
        eq(projects.id, existing.id),
        eq(projects.userId, user.id),
        eq(projects.revision, existing.revision),
      ),
    )
    .returning();

  if (!updated) {
    const latest = await getOwnedProject(user.id, projectId);
    return c.json(
      {
        error: '同時更新が検知されました。',
        code: 'REVISION_CONFLICT',
        serverProject: latest ? toProjectDto(latest) : undefined,
      },
      409,
    );
  }

  const quota = await getUserQuota(user.id);
  return {
    project: toProjectDto(updated),
    skipped: false,
    quota,
  };
});

/** Rename project metadata in D1 only (zero R2 write). */
export const PATCH = defineHandler.withValidator({
  body: renameProjectBodySchema,
})(async (c, { body }) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const projectId = c.req.param('id');

  const existing = await getOwnedProject(user.id, projectId);
  if (!existing) {
    return c.json({ error: 'プロジェクトが見つかりません。' }, 404);
  }

  const nextName = sanitizeProjectName(body.name);
  const [updated] = await db
    .update(projects)
    .set({
      name: nextName,
      updatedAt: Date.now(),
    })
    .where(and(eq(projects.id, existing.id), eq(projects.userId, user.id)))
    .returning();

  return { project: toProjectDto(updated) };
});

export const DELETE = defineHandler(async (c) => {
  c.header('Cache-Control', 'no-store');
  const user = requireAuth(c);
  const projectId = c.req.param('id');

  const existing = await getOwnedProject(user.id, projectId);
  if (!existing) {
    return c.json({ error: 'プロジェクトが見つかりません。' }, 404);
  }

  await storage.delete(existing.r2Key);
  await db.delete(projects).where(and(eq(projects.id, existing.id), eq(projects.userId, user.id)));

  const quota = await getUserQuota(user.id);
  return { deleted: true, id: existing.id, quota };
});
