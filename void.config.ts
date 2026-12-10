import { defineConfig } from 'void/config';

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
        name: 'description',
        content:
          'SchaltFlow Logic（論理回路シミュレータ）・SchaltFlow Analog（出版品質電気回路図エディタ）を統合管理するダッシュボード＆任意クラウド同期ハブ。',
      },
      { name: 'theme-color', content: '#0b1120' },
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
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
  },
  routing: {
    headers: {
      '/favicon.svg': ['Content-Type: image/svg+xml', 'Cache-Control: public, max-age=86400'],
      '/*': ['X-Content-Type-Options: nosniff', 'Referrer-Policy: strict-origin-when-cross-origin'],
    },
  },
  worker: {
    compatibility_date: '2026-12-01',
    compatibility_flags: ['nodejs_compat'],
  },
  cloudflare: {
    name: 'schaltflow',
  },
});
