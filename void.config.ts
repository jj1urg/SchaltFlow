import { defineConfig } from 'void/config';

const isPreviewBuild = process.env.CLOUDFLARE_PREVIEW_BUILD === 'true';

export default defineConfig({
  target: 'cloudflare',
  auth: {
    // Social OAuth only (zero local password storage)
    providers: ['github', 'google'],
  },
  head: {
    title: 'SchaltFlow — 無料オンライン論理回路・電気回路図・Verilog シミュレータ',
    titleTemplate: '%s | SchaltFlow',
    htmlAttrs: { lang: 'ja' },
    meta: [
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1.0, viewport-fit=cover',
      },
      {
        name: 'description',
        content:
          'インストール不要・無料のブラウザ完結電子回路ワークベンチ。論理回路シミュレータ(Logic)、CircuiTikZ/Typst出力・SPICE解析対応の電気回路図エディタ(Analog)、Verilog/SystemVerilogシミュレータ(Digital)を統合。PWA・クラウド同期対応。',
      },
      {
        name: 'keywords',
        content:
          'SchaltFlow,論理回路シミュレータ,電気回路図エディタ,電子回路シミュレータ,Verilog,SystemVerilog,CircuiTikZ,Typst,SPICE,FSM,VCD,波形ビューア,無料,オンライン,ブラウザ,PWA',
      },
      { name: 'robots', content: 'index, follow' },
      {
        name: 'google-site-verification',
        content: 'aQAd_GHa8bAl8W_BLFScuX7P1tc7MhinZXmnnYqBRIU',
      },
      { name: 'theme-color', content: '#0b1120' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { name: 'apple-mobile-web-app-title', content: 'SchaltFlow' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'SchaltFlow' },
      { property: 'og:locale', content: 'ja_JP' },
      { property: 'og:locale:alternate', content: 'en_US' },
      { property: 'og:url', content: 'https://schaltflow.arrow-xt.com/' },
      {
        property: 'og:title',
        content: 'SchaltFlow — 無料オンライン論理回路・電気回路図・Verilog シミュレータ',
      },
      {
        property: 'og:description',
        content:
          'インストール不要・無料のブラウザ完結ワークベンチ。論理回路シミュレータ (Logic)・電気回路図エディタ＆SPICE解析 (Analog)・Verilog/SystemVerilog シミュレータ (Digital) を統合。',
      },
      {
        property: 'og:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=3',
      },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'SchaltFlow — 論理回路・電気回路図・HDL 検証ワークベンチ',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      {
        name: 'twitter:title',
        content: 'SchaltFlow — 無料オンライン論理回路・電気回路図・Verilog シミュレータ',
      },
      {
        name: 'twitter:description',
        content:
          'インストール不要・無料のブラウザ完結ワークベンチ。論理回路シミュレータ (Logic)・電気回路図エディタ＆SPICE解析 (Analog)・Verilog/SystemVerilog シミュレータ (Digital) を統合。',
      },
      {
        name: 'twitter:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=3',
      },
    ],
    link: [
      { rel: 'canonical', href: 'https://schaltflow.arrow-xt.com/' },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
      { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    ],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': 'https://schaltflow.arrow-xt.com/#website',
              name: 'SchaltFlow',
              alternateName: ['SchaltFlow Suite', 'SchaltFlow Hub'],
              url: 'https://schaltflow.arrow-xt.com/',
              inLanguage: ['ja', 'en'],
              description:
                'インストール不要・無料で使える論理回路シミュレータ (SchaltFlow Logic)・出版品質電気回路図エディタ＆SPICEアナログシミュレータ (SchaltFlow Analog)・ビヘイビア Verilog/SystemVerilog シミュレータ (SchaltFlow Digital) を統合したブラウザ完結ワークベンチ。',
            },
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://schaltflow.arrow-xt.com/#software',
              name: 'SchaltFlow',
              alternateName: 'SchaltFlow Suite',
              applicationCategory: 'DeveloperApplication',
              applicationSubCategory: 'Electronic Design Automation & Circuit Simulator',
              operatingSystem: 'Web, iOS, Android, macOS, Windows, Linux',
              browserRequirements:
                'Requires a modern web browser with JavaScript enabled (PWA offline-capable)',
              url: 'https://schaltflow.arrow-xt.com/',
              image: 'https://schaltflow.arrow-xt.com/og-image.png?v=3',
              screenshot: 'https://schaltflow.arrow-xt.com/og-image.png?v=3',
              inLanguage: ['ja', 'en'],
              isAccessibleForFree: true,
              license: 'https://opensource.org/licenses/MIT',
              description:
                '論理回路シミュレーション・出版品質の電気回路図作成＆SPICE解析・Verilog/SystemVerilog 離散イベント検証をブラウザ完結・無料で実行できる Local-First 電子回路ワークベンチ。',
              featureList: [
                '4値信号 (0/1/X/Z) リアルタイム論理回路シミュレーション・階層ライブズーム・Verilog/SystemVerilog 合成インポート (SchaltFlow Logic)',
                'IEC/JIS・IEEE/ANSI 規格対応 電気回路図エディタ・DC/AC/過渡 SPICE 解析・SVG/PNG/CircuiTikZ/Typst 出力 (SchaltFlow Analog)',
                'ビヘイビア Verilog/SystemVerilog 離散イベントシミュレーション・VCD 波形出力・FSM 状態遷移図ライブ可視化 (SchaltFlow Digital)',
                'インストール不要・無料・PWA オフライン動作・GitHub/Google OAuth による任意クラウドプロジェクト同期',
              ],
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'JPY',
              },
              sameAs: [
                'https://github.com/jj1urg/SchaltFlow',
                'https://github.com/jj1urg/SchaltFlow-Logic',
                'https://github.com/jj1urg/SchaltFlow-Analog',
                'https://github.com/jj1urg/SchaltFlow-Digital',
              ],
              hasPart: [
                { '@id': 'https://schaltflow.arrow-xt.com/logic/#software' },
                { '@id': 'https://schaltflow.arrow-xt.com/analog/#software' },
                { '@id': 'https://schaltflow.arrow-xt.com/digital/#software' },
              ],
            },
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://schaltflow.arrow-xt.com/logic/#software',
              name: 'SchaltFlow Logic',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web, iOS, Android, macOS, Windows, Linux',
              url: 'https://schaltflow.arrow-xt.com/logic/',
              inLanguage: ['ja', 'en'],
              isAccessibleForFree: true,
              isPartOf: { '@id': 'https://schaltflow.arrow-xt.com/#software' },
              description:
                '4値信号 (0/1/X/Z) リアルタイム可視化・階層ライブズーム・波形タイムチャート・Verilog/SystemVerilog 合成インポートに対応した無料オンライン論理回路シミュレータ。',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'JPY',
              },
              sameAs: 'https://github.com/jj1urg/SchaltFlow-Logic',
            },
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://schaltflow.arrow-xt.com/analog/#software',
              name: 'SchaltFlow Analog',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web, iOS, Android, macOS, Windows, Linux',
              url: 'https://schaltflow.arrow-xt.com/analog/',
              inLanguage: ['ja', 'en'],
              isAccessibleForFree: true,
              isPartOf: { '@id': 'https://schaltflow.arrow-xt.com/#software' },
              description:
                'IEC/JIS・IEEE/ANSI 規格記号切替、シャープ 90° 自動配線、DC/AC/過渡 SPICE 解析、SVG/PNG/LaTeX (CircuiTikZ)/Typst (zap) 出力に対応した出版品質電気回路図エディタ＆アナログシミュレータ。',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'JPY',
              },
              sameAs: 'https://github.com/jj1urg/SchaltFlow-Analog',
            },
            {
              '@type': 'SoftwareApplication',
              '@id': 'https://schaltflow.arrow-xt.com/digital/#software',
              name: 'SchaltFlow Digital',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web, iOS, Android, macOS, Windows, Linux',
              url: 'https://schaltflow.arrow-xt.com/digital/',
              inLanguage: ['ja', 'en'],
              isAccessibleForFree: true,
              isPartOf: { '@id': 'https://schaltflow.arrow-xt.com/#software' },
              description:
                'IEEE 1364 層別イベントキュー準拠のブラウザ完結ビヘイビア Verilog/SystemVerilog シミュレータ。VCD 波形出力とタイムトラベル連動の階層ブロック図・データフロー・FSM 状態遷移図をライブ可視化。',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'JPY',
              },
              sameAs: 'https://github.com/jj1urg/SchaltFlow-Digital',
            },
          ],
        }),
      },
    ],
  },
  routing: {
    headers: {
      '/robots.txt': [
        'Content-Type: text/plain; charset=utf-8',
        'Cache-Control: public, max-age=3600',
      ],
      '/sitemap.xml': [
        'Content-Type: application/xml; charset=utf-8',
        'Cache-Control: public, max-age=3600',
      ],
      '/llms.txt': [
        'Content-Type: text/markdown; charset=utf-8',
        'Cache-Control: public, max-age=3600',
      ],
      '/google0ddfd3527e927ff6.html': [
        'Content-Type: text/html; charset=utf-8',
        'Cache-Control: public, max-age=3600',
      ],
      '/favicon.svg': ['Content-Type: image/svg+xml', 'Cache-Control: public, max-age=86400'],
      '/favicon-32.png': ['Content-Type: image/png', 'Cache-Control: public, max-age=86400'],
      '/icon-192.png': ['Content-Type: image/png', 'Cache-Control: public, max-age=86400'],
      '/icon-512.png': ['Content-Type: image/png', 'Cache-Control: public, max-age=86400'],
      '/apple-touch-icon.png': ['Content-Type: image/png', 'Cache-Control: public, max-age=86400'],
      '/og-image.png': ['Content-Type: image/png', 'Cache-Control: public, max-age=86400'],
      '/*': ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin'],
    },
  },
  worker: {
    compatibility_date: '2026-12-01',
    compatibility_flags: ['nodejs_compat'],
  },
  cloudflare: {
    name: 'schaltflow',
    workers_dev: false,
    preview_urls: true,
    ...(isPreviewBuild
      ? {}
      : {
          routes: [
            {
              pattern: 'schaltflow.arrow-xt.com/*',
              zone_name: 'arrow-xt.com',
            },
          ],
        }),
  },
});
