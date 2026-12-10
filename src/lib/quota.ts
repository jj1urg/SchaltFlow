export type AppType = 'logic' | 'analog' | 'digital';

export const MAX_PROJECTS_PER_USER = 50;
export const MAX_PROJECT_RAW_BYTES = 5 * 1024 * 1024; // 5 MB uncompressed
/**
 * 512 KB gzip (~683 KB Base64 TEXT) stays safely below Cloudflare D1's 1 MB row limit.
 */
export const MAX_PROJECT_GZIP_BYTES = 512 * 1024;
export const MAX_USER_TOTAL_RAW_BYTES = 50 * 1024 * 1024; // 50 MB total uncompressed per account
export const MAX_USER_TOTAL_GZIP_BYTES = 10 * 1024 * 1024; // 10 MB total compressed per account
export const MAX_PROJECT_NAME_LENGTH = 120;

export interface QuotaSummary {
  usedProjects: number;
  maxProjects: number;
  usedRawBytes: number;
  usedGzipBytes: number;
  maxTotalRawBytes: number;
  maxTotalGzipBytes: number;
  maxProjectRawBytes: number;
  maxProjectGzipBytes: number;
}

export interface ProjectMetaDto {
  id: string;
  appType: AppType;
  name: string;
  revision: number;
  contentSha256: string;
  rawBytes: number;
  gzipBytes: number;
  createdAt: number;
  updatedAt: number;
}

export type QuotaCheckResult =
  | { ok: true }
  | { ok: false; code: 'PAYLOAD_TOO_LARGE' | 'QUOTA_EXCEEDED'; message: string };

export function sanitizeProjectName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Untitled Project';
  return cleaned.slice(0, MAX_PROJECT_NAME_LENGTH);
}

export function validateProjectPayloadSize(rawBytes: number, gzipBytes: number): QuotaCheckResult {
  if (rawBytes > MAX_PROJECT_RAW_BYTES) {
    return {
      ok: false,
      code: 'PAYLOAD_TOO_LARGE',
      message: `プロジェクトサイズ (${formatBytes(rawBytes)}) が 1 件あたりの上限 (${formatBytes(MAX_PROJECT_RAW_BYTES)}) を超えています。`,
    };
  }
  if (gzipBytes > MAX_PROJECT_GZIP_BYTES) {
    return {
      ok: false,
      code: 'PAYLOAD_TOO_LARGE',
      message: `圧縮後サイズ (${formatBytes(gzipBytes)}) が 1 件あたりの上限 (${formatBytes(MAX_PROJECT_GZIP_BYTES)}) を超えています。`,
    };
  }
  return { ok: true };
}

export function validateUserQuota(params: {
  currentCount: number;
  currentTotalRawBytes: number;
  nextRawBytes: number;
  /** Non-zero when updating an existing project (previous rawBytes replaced in place) */
  replacingRawBytes?: number;
  currentTotalGzipBytes?: number;
  nextGzipBytes?: number;
  replacingGzipBytes?: number;
  isCreating?: boolean;
}): QuotaCheckResult {
  const {
    currentCount,
    currentTotalRawBytes,
    nextRawBytes,
    replacingRawBytes = 0,
    currentTotalGzipBytes = 0,
    nextGzipBytes = 0,
    replacingGzipBytes = 0,
    isCreating = false,
  } = params;

  if (isCreating && currentCount >= MAX_PROJECTS_PER_USER) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      message: `保存プロジェクト数が上限 (${MAX_PROJECTS_PER_USER} 件) に達しています。不要なプロジェクトを削除してください。`,
    };
  }

  const projectedRawBytes = Math.max(0, currentTotalRawBytes - replacingRawBytes) + nextRawBytes;
  if (projectedRawBytes > MAX_USER_TOTAL_RAW_BYTES) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      message: `アカウントの合計保存容量 (${formatBytes(projectedRawBytes)}) が上限 (${formatBytes(MAX_USER_TOTAL_RAW_BYTES)}) を超えます。`,
    };
  }

  const projectedGzipBytes =
    Math.max(0, currentTotalGzipBytes - replacingGzipBytes) + nextGzipBytes;
  if (projectedGzipBytes > MAX_USER_TOTAL_GZIP_BYTES) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      message: `アカウントの圧縮後合計サイズ (${formatBytes(projectedGzipBytes)}) が上限 (${formatBytes(MAX_USER_TOTAL_GZIP_BYTES)}) を超えます。`,
    };
  }

  return { ok: true };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getAppEditorUrl(appType: AppType, projectId?: string): string {
  const basePath =
    appType === 'analog' ? '/analog/' : appType === 'digital' ? '/digital/' : '/logic/';
  if (!projectId) return basePath;
  return `${basePath}?project=${encodeURIComponent(projectId)}`;
}
