---
type: architecture
title: SchaltFlow Hub アーキテクチャ設計書
description: Void Framework (Vite+ / React / D1 / Better Auth) を用いた統合ダッシュボード・認証・D1 完結クラウド同期 API の設計
tags: [architecture, void, cloudflare, d1, better-auth, sync]
generated:
  by: agent/antigravity
  at: 2026-12-10T22:00:00+09:00
---

# SchaltFlow Hub アーキテクチャ設計書

## 1. 役割とドメイン構成

`SchaltFlow` は `https://schaltflow.arrow-xt.com/*` を担当する統合ハブ Worker です。

- `https://schaltflow.arrow-xt.com/` — アプリランチャー＆クラウドプロジェクト管理ダッシュボード（SSR + React Hydration）
- `https://schaltflow.arrow-xt.com/api/auth/*` — Better Auth OAuth ハンドラ（GitHub / Google のみ）
- `https://schaltflow.arrow-xt.com/api/me` — セッション＆クォータ取得（未ログイン時も HTTP 200）
- `https://schaltflow.arrow-xt.com/api/projects/*` — D1 メタデータ＋gzip ペイロード CRUD / 複製 API

同ドメイン配下の `/logic*`（`schaltflow-logic`）および `/analog*`（`schaltflow-analog`）は Cloudflare Workers Routes により別リポジトリの静的 SPA Worker へ振り分けられ、同一オリジンの Host-Only Cookie で安全に `/api/*` を共有します。

## 2. D1 完結スキーマと容量保護ガードレール

Cloudflare Workers Free + D1 の日次無料枠ハードストップ範囲内（課金リスク 0）で安全に運用するため、R2 (`void/storage`) は使用せず D1 単体で完結させています。

- **D1 (`db/schema.ts` + `@auth-schema`)**:
  - Better Auth 管理テーブル（`user`, `session`, `account`, `verification`）。`auth.ts` で `account.encryptOAuthTokens: true` を有効化し、D1 保存時の OAuth トークンを `BETTER_AUTH_SECRET` で暗号化しています。
  - `projects`（`id`, `user_id`, `app_type`, `name`, `revision`, `content_sha256`, `raw_bytes`, `gzip_bytes`, `created_at`, `updated_at`）— 一覧取得やクォータ集計はこの軽量テーブルのみ参照
  - `project_blobs`（`project_id` PK FK → `projects.id` `ON DELETE CASCADE`, `gzip_base64`, `updated_at`）— gzip 圧縮＋Base64 化した実体データ専用テーブル
  - `share_links`（将来の読み取り専用共有 URL `/s/:id` 向け拡張テーブル）
- **D1 容量・書込保護 (`src/lib/quota.ts`, `src/lib/compression.ts`)**:
  - Web Streams `CompressionStream('gzip')` で圧縮し Base64 TEXT として保存
  - `content_sha256` 一致時は D1 書込と `revision` 更新をスキップ
  - 単一プロジェクト上限: 非圧縮 5 MB / gzip 後 **512 KB**（Base64 約 683 KB、D1 の 1 行 1 MB 制限に対して十分な余裕を確保）
  - アカウント上限: 50 プロジェクト / 非圧縮合計 50 MB / gzip 合計 **10 MB**
  - 楽観的ロック: `expectedRevision` 不一致時はペイロードを上書きせず `409 Conflict`＋サーバ最新メタ情報を返却
