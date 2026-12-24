import { defineConfig } from 'void/config';

const isPreviewBuild = process.env.CLOUDFLARE_PREVIEW_BUILD === 'true';

export default defineConfig({
  target: 'cloudflare',
  auth: {
    // Social OAuth only (zero local password storage)
    providers: ['github', 'google'],
  },
  head: {
    title: 'SchaltFlow — Unified Circuit & Logic Suite',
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
          'SchaltFlow Logic（論理回路シミュレータ）・SchaltFlow Analog（出版品質電気回路図エディタ）・SchaltFlow Digital（ビヘイビア HDL シミュレータ）を統合管理するダッシュボード＆任意クラウド同期ハブ。',
      },
      {
        name: 'keywords',
        content:
          'SchaltFlow,論理回路シミュレータ,電気回路図エディタ,Verilog,SystemVerilog,CircuiTikZ,Typst,SPICE,FSM,波形ビューア,PWA',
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
      { property: 'og:url', content: 'https://schaltflow.arrow-xt.com/' },
      { property: 'og:title', content: 'SchaltFlow — Unified Circuit & Logic Suite' },
      {
        property: 'og:description',
        content:
          '論理回路シミュレータ (Logic)・出版品質電気回路図エディタ (Analog)・ビヘイビア HDL シミュレータ (Digital) の統合ダッシュボード＆クラウド同期ハブ。',
      },
      {
        property: 'og:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=2',
      },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'SchaltFlow — Unified Circuit & Logic Suite',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'SchaltFlow — Unified Circuit & Logic Suite' },
      {
        name: 'twitter:description',
        content:
          '論理回路シミュレータ (Logic)・出版品質電気回路図エディタ (Analog)・ビヘイビア HDL シミュレータ (Digital) の統合ダッシュボード＆クラウド同期ハブ。',
      },
      {
        name: 'twitter:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=2',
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
              name: 'SchaltFlow',
              alternateName: 'SchaltFlow Suite',
              url: 'https://schaltflow.arrow-xt.com/',
              inLanguage: ['ja', 'en'],
              description:
                '論理回路シミュレータ (SchaltFlow Logic)・出版品質電気回路図エディタ＆アナログシミュレータ (SchaltFlow Analog)・ビヘイビア Verilog/SystemVerilog シミュレータ (SchaltFlow Digital) を統合したブラウザ完結ワークベンチ。',
            },
            {
              '@type': 'SoftwareApplication',
              name: 'SchaltFlow',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web, iOS, Android, macOS, Windows, Linux',
              url: 'https://schaltflow.arrow-xt.com/',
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
