# Changelog

本プロジェクトは SchaltFlow Suite 共通の独自バージョニング形式 **`vx.y-rz.w`**（`package.json` は SemVer 互換の `x.y.0-rz.w`）を採用しています。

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
