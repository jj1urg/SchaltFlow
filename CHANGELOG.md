# Changelog

本プロジェクトは SchaltFlow Suite 共通の独自バージョニング形式 **`vx.y-rz.w`**（`package.json` は SemVer 互換の `x.y.0-rz.w`）を採用しています。

---

## 2026-12-11 — v0.1-r2.1 Cloudflare ルート・公開設定を `void.config.ts` / `void.lock.json` へ同期

### 実施内容

- **Cloudflare Workers ルート・公開設定の明示化** (`void.config.ts`, `void.lock.json`):
  - 本番の Workers Route (`schaltflow.arrow-xt.com/*`, `zone_name: 'arrow-xt.com'`) と `workers_dev: false` / `preview_urls: true` を `void.config.ts` に明示し、`void deploy` および Cloudflare Workers Builds との設定整合を確保しました。

---

## 2026-12-10 — v0.1-r2.0 OAuth トークン暗号化 (`encryptOAuthTokens: true`)・OGP 画像・PNG ファビコン追加

### 実施内容

- **OAuth トークン保存時の暗号化を有効化** (`auth.ts`, `docs/architecture.md`):
  - Better Auth の `account.encryptOAuthTokens: true` を有効化し、D1 の `account` テーブルに保存される OAuth `accessToken` / `refreshToken` / `idToken` を `BETTER_AUTH_SECRET` で自動暗号化して保存するようにしました。
- **OGP プレビュー画像・PNG アイコン追加** (`public/og-image.png`, `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`, `void.config.ts`):
  - `SchaltFlow Logic`・`SchaltFlow Analog` とデザイン言語を統一した統合ハブ向け 1200×630 24-bit RGB sRGB OGP 画像 (`og-image.png`) と各サイズ PNG アイコンを作成し、`og:image` / `twitter:image` / `apple-touch-icon` / PNG `icon` リンクおよび配信ヘッダを `void.config.ts` へ設定しました。

---

## 2026-12-10 — v0.1-r1.0 D1 単独ストレージ構成へ移行（R2 依存除去・Workers Free ハードストップ対応）

### 実施内容

- **D1 スキーマ再構成 (`db/schema.ts`, `db/migrations/`)**:
  - R2 依存（`void/storage`、`projects.r2_key`、`share_links.r2_snapshot_key`）を完全に除去し、Workers Free + D1 無料枠のハードストップ範囲内で完結する構成へ移行しました。
  - プロジェクト一覧・クォータ集計時に大きなペイロードを読み込まないよう、gzip 圧縮＋Base64 エンコードした実体データ専用の `project_blobs` テーブル（`ON DELETE CASCADE`）を分離追加しました。
- **圧縮・クォータ保護強化 (`src/lib/compression.ts`, `src/lib/quota.ts`, `src/lib/projectService.ts`)**:
  - Workers / ブラウザ / Node 共通で安全に動作するチャンク分割 Base64 エンコード／デコードおよび `gunzipBase64ToUtf8` を追加しました。
  - D1 の 1 行 1 MB 上限および 500 MB DB 上限に対し安全余裕を持たせるため、1 件あたりの gzip 上限を **512 KB**（Base64 約 683 KB）、1 アカウントあたりの gzip 合計上限を **10 MB** に設定しました。
- **同期 REST API・ダッシュボード UI・テスト更新 (`routes/api/projects/*`, `pages/index.tsx`, `tests/hub.test.ts`, `docs/`)**:
  - `POST /api/projects`、`GET/PUT/PATCH/DELETE /api/projects/:id`、`POST /api/projects/:id/duplicate` をすべて D1 (`projects` + `project_blobs`) 完結へ書き換え、`PUT` 時は楽観的ロック確認を先に実行してからペイロード更新を行う安全な順序へ改善しました。
  - ダッシュボードのクォータ表示・ドキュメント・ユニットテストを更新しました。

---

## 2026-12-10 — v0.1-r0.0 SchaltFlow Hub 初期実装（Void Framework・GitHub/Google OAuth・D1＋R2 同期 API・ダッシュボード UI）

### 実施内容

- **Void Framework プロジェクト構築** (`package.json`, `void.config.ts`, `vite.config.ts`, `tsconfig.json`, `auth.ts`):
  - Vite+ + React 19 + Void (`void` / `@void/react`) による Cloudflare Workers 向け統合ハブを初期化しました（ローカル開発ポート `127.0.0.1:5175`）。
  - GitHub / Google ソーシャルログイン専用（パスワード保存ゼロ）の Better Auth 設定を構成しました。
- **D1 スキーマ＆R2 同期 REST API** (`db/schema.ts`, `db/migrations/`, `src/lib/`, `routes/api/`):
  - `projects` および将来 Phase 2 共有用の `share_links` テーブル（Drizzle D1）とマイグレーションを定義しました。
  - `GET /api/me`（未ログイン時も `200 { user: null }`）、`GET/POST /api/projects`、`GET/PUT/PATCH/DELETE /api/projects/:id`、`POST /api/projects/:id/duplicate` を実装しました。
  - gzip 圧縮保存、SHA-256 一致時の R2 書込スキップ、楽観的ロック (`409 Conflict`)、単一／アカウント単位のクォータ保護（5 MB / gzip 1 MB / 50 件 / 50 MB）を組み込みました。
- **統合ダッシュボード UI & GitHub Issue 導線** (`pages/layout.tsx`, `pages/index.server.ts`, `pages/index.tsx`, `src/styles.css`, `.github/ISSUE_TEMPLATE/`):
  - SchaltFlow Logic / Analog ランチャーカード、OAuth サインイン、R2 クォータメーター、プロジェクト検索・フィルタ・名前変更・複製・削除、およびプライバシー配慮型 GitHub Issue フィードバックボタンを実装しました。
- **ユニットテスト＆ドキュメント** (`tests/hub.test.ts`, `AGENTS.md`, `README.md`, `docs/`):
  - クォータ境界・gzip＋SHA-256 ラウンドトリップ・バージョン／フィードバック URL のユニットテストと OKF ドキュメントを整備しました。
