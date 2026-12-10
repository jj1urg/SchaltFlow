export interface FeedbackEnvInfo {
  viewportWidth?: number;
  viewportHeight?: number;
  devicePixelRatio?: number;
  coarsePointer?: boolean;
  maxTouchPoints?: number;
  isStandalone?: boolean;
  userAgent?: string;
}

export const FEEDBACK_REPO_URL = 'https://github.com/jj1urg/SchaltFlow';

export function detectOsFamily(userAgent?: string, maxTouchPoints = 0): string {
  if (!userAgent) return 'unknown';
  if (/iPad/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) {
    return 'iPadOS';
  }
  if (/iPhone|iPod/i.test(userAgent)) return 'iOS';
  if (/Android/i.test(userAgent)) return 'Android';
  if (/Windows/i.test(userAgent)) return 'Windows';
  if (/Macintosh|Mac OS X/i.test(userAgent)) return 'macOS';
  if (/CrOS/i.test(userAgent)) return 'ChromeOS';
  if (/Linux/i.test(userAgent)) return 'Linux';
  return 'unknown';
}

export function detectBrowserFamily(userAgent?: string): string {
  if (!userAgent) return 'unknown';
  if (/EdgA?\/|EdgiOS\//i.test(userAgent)) return 'Edge';
  if (/OPR\/|Opera/i.test(userAgent)) return 'Opera';
  if (/Firefox\/|FxiOS\//i.test(userAgent)) return 'Firefox';
  if (/Chrome\/|CriOS\//i.test(userAgent)) return 'Chrome';
  if (/Safari\//i.test(userAgent)) return 'Safari';
  return 'unknown';
}

export function buildFeedbackIssueUrl(appVersionFull: string, env: FeedbackEnvInfo = {}): string {
  const osFamily = detectOsFamily(env.userAgent, env.maxTouchPoints ?? 0);
  const browserFamily = detectBrowserFamily(env.userAgent);

  let viewportText = 'unknown';
  if (typeof env.viewportWidth === 'number' && typeof env.viewportHeight === 'number') {
    const w = Math.round(env.viewportWidth);
    const h = Math.round(env.viewportHeight);
    const orientation = w >= h ? 'landscape' : 'portrait';
    const dpr =
      typeof env.devicePixelRatio === 'number' && env.devicePixelRatio > 0
        ? `, DPR ${Number(env.devicePixelRatio.toFixed(2))}x`
        : '';
    viewportText = `${w}x${h} (${orientation}${dpr})`;
  }

  const displayText = env.isStandalone ? 'standalone (PWA)' : 'browser';
  const pointerText =
    typeof env.coarsePointer === 'boolean'
      ? env.coarsePointer
        ? 'coarse pointer'
        : 'fine pointer'
      : 'unknown pointer';
  const touchText =
    typeof env.maxTouchPoints === 'number'
      ? env.maxTouchPoints > 0
        ? `touch: ${env.maxTouchPoints}pt`
        : 'touch: off'
      : 'touch: unknown';

  const body = [
    '## 内容（不具合報告・機能要望・ご意見）',
    '<!-- ここに内容をご記入ください -->',
    '',
    '---',
    '### 環境情報（自動入力・個人情報なし）',
    `- App: SchaltFlow Hub (${appVersionFull})`,
    `- OS / Browser: ${osFamily} / ${browserFamily}`,
    `- Viewport: ${viewportText}`,
    `- Display: ${displayText}`,
    `- Input: ${pointerText} (${touchText})`,
  ].join('\n');

  const params = new URLSearchParams({ body });
  return `${FEEDBACK_REPO_URL}/issues/new?${params.toString()}`;
}
