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
          'SchaltFlow Logic（論理回路シミュレータ）・SchaltFlow Analog（出版品質電気回路図エディタ）を統合管理するダッシュボード＆任意クラウド同期ハブ。',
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
          'デジタル論理回路シミュレータ (Logic) と出版品質電気回路図エディタ (Analog) の統合ダッシュボード＆クラウド同期ハブ。',
      },
      {
        property: 'og:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=1',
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
          'デジタル論理回路シミュレータ (Logic) と出版品質電気回路図エディタ (Analog) の統合ダッシュボード＆クラウド同期ハブ。',
      },
      {
        name: 'twitter:image',
        content: 'https://schaltflow.arrow-xt.com/og-image.png?v=1',
      },
    ],
    link: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
      { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    ],
  },
  routing: {
    headers: {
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
