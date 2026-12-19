import type { AppType } from './quota';

export type HubFilterKind = 'all' | AppType;

export interface HubAppDescriptor {
  id: AppType;
  name: string;
  shortLabel: string;
  path: string;
  href: string;
  description: string;
  pills: { label: string; tone?: 'green' | 'amber' | 'purple' | 'blue' }[];
  ctaLabel: string;
}

export const HUB_APPS: readonly HubAppDescriptor[] = [
  {
    id: 'logic',
    name: 'SchaltFlow Logic',
    shortLabel: 'Logic',
    path: '/logic/',
    href: '/logic/',
    description:
      '4 値信号 (0/1/X/Z) のリアルタイム可視化・階層ライブ拡大表示・波形タイムチャート・Verilog / SystemVerilog インポートに対応したモダン論理回路シミュレータ。',
    pills: [
      { label: '4-State (0/1/X/Z)', tone: 'green' },
      { label: 'Verilog / SV' },
      { label: 'PWA' },
    ],
    ctaLabel: 'SchaltFlow Logic を開く',
  },
  {
    id: 'analog',
    name: 'SchaltFlow Analog',
    shortLabel: 'Analog',
    path: '/analog/',
    href: '/analog/',
    description:
      '論文・講義資料品質の電気・電子回路図エディタ＆DC/AC/過渡シミュレーション。IEC / JIS・IEEE / ANSI 規格記号切替、シャープ 90° 自動配線、SVG / PNG / CircuiTikZ / Typst 出力に対応。',
    pills: [
      { label: 'IEC / JIS / IEEE', tone: 'amber' },
      { label: 'DC / AC / Tran' },
      { label: 'PWA' },
    ],
    ctaLabel: 'SchaltFlow Analog を開く',
  },
  {
    id: 'digital',
    name: 'SchaltFlow Digital',
    shortLabel: 'Digital',
    path: '/digital/',
    href: '/digital/',
    description:
      'ブラウザ完結型ビヘイビア Verilog / SystemVerilog 離散イベントシミュレータ。波形タイムトラベルと連動する階層ブロック図・プロセス＆レジスタ図・FSM 状態遷移図をライブ可視化。',
    pills: [
      { label: 'SystemVerilog / VCD', tone: 'purple' },
      { label: 'Time-Travel Visual' },
      { label: 'PWA' },
    ],
    ctaLabel: 'SchaltFlow Digital を開く',
  },
];

export const HUB_FILTER_TABS: readonly (readonly [HubFilterKind, string])[] = [
  ['all', 'すべて'],
  ['logic', 'Logic'],
  ['analog', 'Analog'],
  ['digital', 'Digital'],
];

export function getAppUiMeta(appType: AppType): {
  label: string;
  badgeClass: 'green' | 'amber' | 'purple';
  openBtnClass: 'open-logic' | 'open-analog' | 'open-digital';
} {
  if (appType === 'analog') {
    return { label: 'Analog', badgeClass: 'amber', openBtnClass: 'open-analog' };
  }
  if (appType === 'digital') {
    return { label: 'Digital', badgeClass: 'purple', openBtnClass: 'open-digital' };
  }
  return { label: 'Logic', badgeClass: 'green', openBtnClass: 'open-logic' };
}

export function filterHubProjects<T extends { appType: AppType; name: string }>(
  projects: readonly T[],
  filter: HubFilterKind,
  search: string,
): T[] {
  const q = search.trim().toLowerCase();
  return projects.filter((p) => {
    if (filter !== 'all' && p.appType !== filter) return false;
    if (q && !p.name.toLowerCase().includes(q)) return false;
    return true;
  });
}
