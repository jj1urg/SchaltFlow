import { projectBlobs, projects, type ProjectBlobRow, type ProjectRow } from '@schema';
import { and, desc, eq, sql } from 'void/db';
import { db } from 'void/db';
import {
  type AppType,
  MAX_PROJECT_GZIP_BYTES,
  MAX_PROJECT_RAW_BYTES,
  MAX_PROJECTS_PER_USER,
  MAX_USER_TOTAL_GZIP_BYTES,
  MAX_USER_TOTAL_RAW_BYTES,
  type ProjectMetaDto,
  type QuotaSummary,
} from './quota';

export function toProjectDto(row: ProjectRow): ProjectMetaDto {
  return {
    id: row.id,
    appType: row.appType,
    name: row.name,
    revision: row.revision,
    contentSha256: row.contentSha256,
    rawBytes: row.rawBytes,
    gzipBytes: row.gzipBytes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getUserQuota(userId: string): Promise<QuotaSummary> {
  const [agg] = await db
    .select({
      count: sql<number>`count(*)`,
      rawBytes: sql<number>`coalesce(sum(${projects.rawBytes}), 0)`,
      gzipBytes: sql<number>`coalesce(sum(${projects.gzipBytes}), 0)`,
    })
    .from(projects)
    .where(eq(projects.userId, userId));

  return {
    usedProjects: Number(agg?.count ?? 0),
    maxProjects: MAX_PROJECTS_PER_USER,
    usedRawBytes: Number(agg?.rawBytes ?? 0),
    usedGzipBytes: Number(agg?.gzipBytes ?? 0),
    maxTotalRawBytes: MAX_USER_TOTAL_RAW_BYTES,
    maxTotalGzipBytes: MAX_USER_TOTAL_GZIP_BYTES,
    maxProjectRawBytes: MAX_PROJECT_RAW_BYTES,
    maxProjectGzipBytes: MAX_PROJECT_GZIP_BYTES,
  };
}

export async function listUserProjects(
  userId: string,
  appType?: AppType,
): Promise<ProjectMetaDto[]> {
  const condition = appType
    ? and(eq(projects.userId, userId), eq(projects.appType, appType))
    : eq(projects.userId, userId);

  const rows = await db.select().from(projects).where(condition).orderBy(desc(projects.updatedAt));

  return rows.map(toProjectDto);
}

export async function getOwnedProject(
  userId: string,
  projectId: string,
): Promise<ProjectRow | null> {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);

  return row ?? null;
}

export async function getProjectBlob(projectId: string): Promise<ProjectBlobRow | null> {
  const [row] = await db
    .select()
    .from(projectBlobs)
    .where(eq(projectBlobs.projectId, projectId))
    .limit(1);

  return row ?? null;
}
