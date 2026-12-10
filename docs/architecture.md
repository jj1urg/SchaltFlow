---
type: architecture
title: SchaltFlow Hub アーキテクチャ設計書
description: Void Framework (Vite+ / React / D1 / R2 / Better Auth) を用いた統合ダッシュボード・認証・同期 API の設計
tags: [architecture, void, cloudflare, d1, r2, better-auth, sync]
generated:
  by: agent/antigravity
  at: 2026-12-10T21:40:00+09:00
---

# SchaltFlow Hub アーキテクチャ設計書

## 1. 役割とドメイン構成

`SchaltFlow` は `https://schaltflow.arrow-xt.com/*` を担当する統合ハブ Worker です。

- `https://schaltflow.arrow-xt.com/` — アプリランチャー＆クラウドプロジェクト管理ダッシュボード（SSR + React Hydration）
- `https://schaltflow.arrow-xt.com/api/auth/*` — Better Auth OAuth ハンドラ（GitHub / Google のみ）
- `https://schaltflow.arrow-xt.com/api/me` — セッション＆クォータ取得（未ログイン時も HTTP 200）
- `https://schaltflow.arrow-xt.com/api/projects/*` — D1 メタデータ＋R2 gzip 本体 CRUD / 複製 API

同ドメイン配下の `/logic*`（`schaltflow-logic`）および `/analog*`（`schaltflow-analog`）は Cloudflare Workers Routes により別リポジトリの静的 SPA Worker へ振り分けられ、同一オリジンの Host-Only Cookie で安全に `/api/*` を共有します。

## 2. D1 スキーマと R2 保護ガードレール

- **D1 (`db/schema.ts` + `@auth-schema`)**:
  - Better Auth 管理テーブル（`user`, `session`, `account`, `verification`）
  - `projects`（`id`, `user_id`, `app_type`, `name`, `revision`, `content_sha256`, `raw_bytes`, `gzip_bytes`, `r2_key`, `created_at`, `updated_at`）
  - `share_links`（将来の読み取り専用共有 URL `/s/:id` 向け拡張テーブル）
- **R2 保護 (`src/lib/quota.ts`, `src/lib/compression.ts`)**:
  - Web Streams `CompressionStream('gzip')` で圧縮保存
  - `content_sha256` 一致時は R2 書込と `revision` 更新をスキップ
  - 単一プロジェクト上限: 非圧縮 5 MB / gzip 後 1 MB
  - アカウント上限: 50 プロジェクト / 非圧縮合計 50 MB
  - 楽観的ロック: `expectedRevision` 不一致時は `409 Conflict`＋サーバ最新メタ情報を返却
