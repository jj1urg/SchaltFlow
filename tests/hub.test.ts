import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { filterHubProjects, HUB_APPS, HUB_FILTER_TABS, getAppUiMeta } from '../src/lib/apps';
import {
  base64ToUint8Array,
  gunzipBase64ToUtf8,
  gunzipToUtf8,
  gzipUtf8,
  uint8ArrayToBase64,
} from '../src/lib/compression';
import { buildFeedbackIssueUrl } from '../src/lib/feedback';
import {
  formatBytes,
  getAppEditorUrl,
  MAX_PROJECT_GZIP_BYTES,
  MAX_PROJECT_RAW_BYTES,
  MAX_PROJECTS_PER_USER,
  MAX_USER_TOTAL_GZIP_BYTES,
  MAX_USER_TOTAL_RAW_BYTES,
  sanitizeProjectName,
  validateProjectPayloadSize,
  validateUserQuota,
} from '../src/lib/quota';
import { formatAppVersion } from '../src/lib/version';

describe('D1 Quota Guardrails & Helpers', () => {
  it('enforces per-project raw and gzip size limits (safe under D1 1 MB row cap)', () => {
    expect(MAX_PROJECT_GZIP_BYTES).toBe(512 * 1024);
    expect(validateProjectPayloadSize(1024, 256)).toEqual({ ok: true });

    const tooBigRaw = validateProjectPayloadSize(MAX_PROJECT_RAW_BYTES + 1, 100_000);
    expect(tooBigRaw.ok).toBe(false);
    if (!tooBigRaw.ok) expect(tooBigRaw.code).toBe('PAYLOAD_TOO_LARGE');

    const tooBigGzip = validateProjectPayloadSize(2 * 1024 * 1024, MAX_PROJECT_GZIP_BYTES + 1);
    expect(tooBigGzip.ok).toBe(false);
    if (!tooBigGzip.ok) expect(tooBigGzip.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('enforces per-account project count, raw bytes, and gzip bytes limits on create and update', () => {
    // Creating 50th project succeeds, 51st fails
    expect(
      validateUserQuota({
        currentCount: MAX_PROJECTS_PER_USER - 1,
        currentTotalRawBytes: 100_000,
        nextRawBytes: 50_000,
        currentTotalGzipBytes: 20_000,
        nextGzipBytes: 10_000,
        isCreating: true,
      }),
    ).toEqual({ ok: true });

    const overCount = validateUserQuota({
      currentCount: MAX_PROJECTS_PER_USER,
      currentTotalRawBytes: 100_000,
      nextRawBytes: 50_000,
      isCreating: true,
    });
    expect(overCount.ok).toBe(false);
    if (!overCount.ok) expect(overCount.code).toBe('QUOTA_EXCEEDED');

    // Updating an existing project even when at max project count succeeds if within total bytes
    expect(
      validateUserQuota({
        currentCount: MAX_PROJECTS_PER_USER,
        currentTotalRawBytes: MAX_USER_TOTAL_RAW_BYTES,
        nextRawBytes: 100_000,
        replacingRawBytes: 120_000,
        currentTotalGzipBytes: MAX_USER_TOTAL_GZIP_BYTES,
        nextGzipBytes: 20_000,
        replacingGzipBytes: 30_000,
        isCreating: false,
      }),
    ).toEqual({ ok: true });

    // Exceeding total raw bytes on update fails
    const overRawBytes = validateUserQuota({
      currentCount: 10,
      currentTotalRawBytes: MAX_USER_TOTAL_RAW_BYTES - 100,
      nextRawBytes: 500,
      replacingRawBytes: 100,
      isCreating: false,
    });
    expect(overRawBytes.ok).toBe(false);
    if (!overRawBytes.ok) expect(overRawBytes.code).toBe('QUOTA_EXCEEDED');

    // Exceeding total gzip bytes fails
    const overGzipBytes = validateUserQuota({
      currentCount: 10,
      currentTotalRawBytes: 1_000_000,
      nextRawBytes: 200_000,
      currentTotalGzipBytes: MAX_USER_TOTAL_GZIP_BYTES - 1024,
      nextGzipBytes: 2048,
      isCreating: true,
    });
    expect(overGzipBytes.ok).toBe(false);
    if (!overGzipBytes.ok) expect(overGzipBytes.code).toBe('QUOTA_EXCEEDED');
  });

  it('builds editor URLs, sanitized names, and byte labels', () => {
    expect(getAppEditorUrl('logic')).toBe('/logic/');
    expect(getAppEditorUrl('analog', 'proj-123')).toBe('/analog/?project=proj-123');
    expect(getAppEditorUrl('digital')).toBe('/digital/');
    expect(getAppEditorUrl('digital', 'proj-456')).toBe('/digital/?project=proj-456');
    expect(sanitizeProjectName('   My   Circuit \n Name  ')).toBe('My Circuit Name');
    expect(sanitizeProjectName('   ')).toBe('Untitled Project');
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB');
  });
});

describe('Gzip + Base64 Compression & SHA-256 Hashing', () => {
  it('round-trips UTF-8 Japanese circuit JSON via gzip and Base64 with stable SHA-256', async () => {
    const sample = JSON.stringify({
      version: 1,
      name: '半加算器デモ回路',
      gates: Array.from({ length: 40 }, (_, i) => ({ id: `g_${i}`, type: 'AND', x: i * 20, y: 0 })),
    });

    const a = await gzipUtf8(sample);
    const b = await gzipUtf8(sample);

    expect(a.sha256).toHaveLength(64);
    expect(a.sha256).toBe(b.sha256);
    expect(a.gzipped.byteLength).toBeLessThan(a.rawBytes);

    const restored = await gunzipToUtf8(a.gzipped);
    expect(restored).toBe(sample);

    const b64 = uint8ArrayToBase64(a.gzipped);
    expect(base64ToUint8Array(b64)).toEqual(a.gzipped);
    expect(await gunzipBase64ToUtf8(b64)).toBe(sample);
  });
});

describe('Version & Feedback Helpers', () => {
  it('formats SchaltFlow version strings and builds privacy-safe Hub Issue URLs', () => {
    expect(formatAppVersion('0.1.0-r0.0')).toEqual({
      short: 'v0.1',
      full: 'v0.1-r0.0',
      raw: '0.1.0-r0.0',
    });

    const url = new URL(
      buildFeedbackIssueUrl('v0.1-r0.0', {
        viewportWidth: 1440,
        viewportHeight: 900,
        devicePixelRatio: 2,
        coarsePointer: false,
        maxTouchPoints: 0,
        isStandalone: false,
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      }),
    );
    expect(url.origin + url.pathname).toBe('https://github.com/jj1urg/SchaltFlow/issues/new');
    const body = url.searchParams.get('body') ?? '';
    expect(body).toContain('SchaltFlow Hub (v0.1-r0.0)');
    expect(body).toContain('OS / Browser: macOS / Chrome');
    expect(body).toContain('1440x900 (landscape, DPR 2x)');
    expect(body).not.toContain('131.0.0.0');
  });
});

describe('Hub App Registry & Digital Integration', () => {
  it('activates SchaltFlow Digital alongside Logic and Analog with filter support', () => {
    expect(HUB_APPS.map((a) => a.id)).toEqual(['logic', 'analog', 'digital']);
    const digitalApp = HUB_APPS.find((a) => a.id === 'digital');
    expect(digitalApp).toBeDefined();
    expect(digitalApp?.href).toBe('/digital/');
    expect(HUB_FILTER_TABS.map(([id]) => id)).toEqual(['all', 'logic', 'analog', 'digital']);

    expect(getAppUiMeta('digital')).toEqual({
      label: 'Digital',
      badgeClass: 'purple',
      openBtnClass: 'open-digital',
    });

    const sampleProjects = [
      { id: '1', appType: 'logic' as const, name: 'TD4 CPU' },
      { id: '2', appType: 'analog' as const, name: 'Inverting Amp' },
      { id: '3', appType: 'digital' as const, name: 'Traffic FSM' },
    ];
    expect(filterHubProjects(sampleProjects, 'digital', '').map((p) => p.id)).toEqual(['3']);
    expect(filterHubProjects(sampleProjects, 'all', 'fsm').map((p) => p.id)).toEqual(['3']);
  });

  it('publishes robots.txt, sitemap.xml, and llms.txt covering all Suite apps for search and AI crawlers', () => {
    const publicDir = resolve(process.cwd(), 'public');
    const robots = readFileSync(resolve(publicDir, 'robots.txt'), 'utf-8');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://schaltflow.arrow-xt.com/sitemap.xml');

    const sitemap = readFileSync(resolve(publicDir, 'sitemap.xml'), 'utf-8');
    expect(sitemap).toContain('<loc>https://schaltflow.arrow-xt.com/</loc>');
    expect(sitemap).toContain('<loc>https://schaltflow.arrow-xt.com/logic/</loc>');
    expect(sitemap).toContain('<loc>https://schaltflow.arrow-xt.com/analog/</loc>');
    expect(sitemap).toContain('<loc>https://schaltflow.arrow-xt.com/digital/</loc>');

    const llms = readFileSync(resolve(publicDir, 'llms.txt'), 'utf-8');
    expect(llms).toContain('# SchaltFlow');
    expect(llms).toContain('https://schaltflow.arrow-xt.com/logic/');
    expect(llms).toContain('https://schaltflow.arrow-xt.com/analog/');
    expect(llms).toContain('https://schaltflow.arrow-xt.com/digital/');
  });

  it('publishes Google Search Console verification file and meta tag configuration', () => {
    const verificationHtml = readFileSync(
      resolve(process.cwd(), 'public', 'google0ddfd3527e927ff6.html'),
      'utf-8',
    );
    const expectedToken = 'google-site-verification: google0ddfd3527e927ff6.html';
    expect(verificationHtml.trim()).toBe(expectedToken);

    const voidConfig = readFileSync(resolve(process.cwd(), 'void.config.ts'), 'utf-8');
    expect(voidConfig).toContain("name: 'google-site-verification'");
    expect(voidConfig).toContain("content: 'aQAd_GHa8bAl8W_BLFScuX7P1tc7MhinZXmnnYqBRIU'");
    expect(voidConfig).toContain("'/google0ddfd3527e927ff6.html'");
  });

  it('optimizes SEO title, JSON-LD structured data for all Suite apps, and OGP image size', () => {
    const voidConfig = readFileSync(resolve(process.cwd(), 'void.config.ts'), 'utf-8');
    expect(voidConfig).toContain(
      "title: 'SchaltFlow — 無料オンライン論理回路・電気回路図・Verilog シミュレータ'",
    );
    expect(voidConfig).toContain('isAccessibleForFree: true');
    expect(voidConfig).toContain('featureList:');
    expect(voidConfig).toContain("'@id': 'https://schaltflow.arrow-xt.com/logic/#software'");
    expect(voidConfig).toContain("'@id': 'https://schaltflow.arrow-xt.com/analog/#software'");
    expect(voidConfig).toContain("'@id': 'https://schaltflow.arrow-xt.com/digital/#software'");
    expect(voidConfig).toContain('https://schaltflow.arrow-xt.com/og-image.png?v=3');

    const ogPng = readFileSync(resolve(process.cwd(), 'public', 'og-image.png'));
    expect(ogPng.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
    expect(ogPng.readUInt32BE(16)).toBe(1200);
    expect(ogPng.readUInt32BE(20)).toBe(630);
    expect(ogPng.byteLength).toBeLessThan(400 * 1024);
  });
});
