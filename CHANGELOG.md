# Changelog

本プロジェクトは SchaltFlow Suite 共通の独自バージョニング形式 **`vx.y-rz.w`**（`package.json` は SemVer 互換の `x.y.0-rz.w`）を採用しています。

---

## 2026-12-24 — v0.3-r0.3 SEO メタデータ・JSON-LD 構造化データ拡充および OGP 画像軽量化

### 実施内容

- **`<title>`・`<meta description>`・OGP テキスト最適化** (`void.config.ts`, `public/sitemap.xml`, `tests/hub.test.ts`):
  - 検索結果での視認性と日本語検索キーワード適合を高めるため、`<title>`・`og:title`・`twitter:title` および各種 description を「無料・オンライン・論理回路・電気回路図・Verilog シミュレータ」訴求へ刷新しました。
  - `og:locale:alternate` (`en_US`) を追加し、`og:image` / `twitter:image` のキャッシュバストクエリを `?v=3` へ更新、`sitemap.xml` の `/` `lastmod` を `2026-12-24` に更新しました。
- **JSON-LD 構造化データ拡充** (`void.config.ts`):
  - `WebSite` + `SoftwareApplication`（`isAccessibleForFree`, `license`, `screenshot`, `featureList`, `hasPart`）に加え、Logic / Analog / Digital の 3 子アプリを個別 `SoftwareApplication` ノードとして `@graph` へ追加しました。
- **OGP 画像軽量化** (`public/og-image.png`, `tests/hub.test.ts`):
  - 1200×630 PNG の視認性を保ったまま 911 KB → 269 KB（約 70% 削減）へ最適化し、解像度・サイズ上限をテストで検証するようにしました。

---

## 2026-12-24 — v0.3-r0.2 Google Search Console 所有権確認（HTML ファイル＋メタタグ）を追加

### 実施内容

- **Google Search Console 所有権確認対応** (`public/google0ddfd3527e927ff6.html`, `void.config.ts`, `tests/hub.test.ts`):
  - Google Search Console 用の所有権確認 HTML ファイルを `public/` 配下へ配置し、`void.config.ts` の `routing.headers` に `Content-Type: text/html; charset=utf-8` 配信ヘッダを追加しました。
  - `void.config.ts` の `head.meta` に `<meta name="google-site-verification" ... />` を追加し、ユニットテストでファイルおよび設定の整合性を検証するようにしました。

---

## 2026-12-21 — v0.3-r0.1 OGP 画像を 3 アプリ（Logic / Analog / Digital）対応デザインへ刷新

### 実施内容

- **OGP 画像刷新** (`public/og-image.png`, `void.config.ts`):
  - Hub の OGP 画像（1200×630）を Logic・Analog・Digital の 3 アプリカード＋クラウド同期 3 行構成へ更新し、`og:image` / `twitter:image` のキャッシュバストクエリを `?v=2` へ更新しました。

---

## 2026-12-20 — v0.3-r0.0 SchaltFlow Digital 有効化＆検索エンジン・AI 検索向け SEO 対応

### 実施内容

- **SchaltFlow Digital (`/digital/`) の有効化** (`src/lib/apps.ts`, `pages/index.tsx`, `pages/layout.tsx`, `src/styles.css`, `tests/hub.test.ts`):
  - ダッシュボードの `SchaltFlow Digital` カードを正式有効化し、ヘッダーナビ・スマホ下部クイック切替ドック・クラウドプロジェクト一覧のアプリ種別フィルタ（`Digital`）および紫アクセントのバッジ／起動ボタンに対応しました。
- **検索エンジン・AI 検索向け SEO / GEO 対応** (`public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `void.config.ts`, `tests/hub.test.ts`):
  - `/robots.txt`・`/sitemap.xml`（4 アプリ全 URL 網羅）・`/llms.txt`（AI クローラー向け Markdown 概要）を設置し、`<link rel="canonical">` および JSON-LD 構造化データ（`WebSite` + `SoftwareApplication`）を追加しました。

---

## 2026-12-11 — v0.2-r0.2 アプリカードのタグ表示を統一（Logic / Analog 双方に `PWA`）

### 実施内容

- **アプリカードタグの整理** (`pages/index.tsx`):
  - `SchaltFlow Analog` カードの `90° Routing` タグを削除し、`SchaltFlow Logic` と揃えて `PWA` タグへ統一しました。

---

## 2026-12-11 — v0.2-r0.1 プレビュービルド時に本番ルート (`triggers`) を除外

### 実施内容

- **プレビューデプロイ対応** (`void.config.ts`):
  - `CLOUDFLARE_PREVIEW_BUILD=true` 時は `cloudflare.routes`（`triggers`）を出力しないよう分岐し、`npx cf previews deploy --prebuilt` での Cloudflare Workers Preview デプロイに対応しました。

---

## 2026-12-11 — v0.2-r0.0 スマートフォン・タブレット向けタッチデバイス UI 対応

### 実施内容

- **スマホ・タブレット向け 3 軸レスポンシブ＆タッチ UI 対応** (`void.config.ts`, `pages/layout.tsx`, `pages/index.tsx`, `src/styles.css`):
  - `viewport-fit=cover`・`100dvh`・`env(safe-area-inset-*)` に対応し、iPhone ノッチ / Dynamic Island・iPad ホームインジケータ環境でも表示崩れを防ぎました。
  - タッチデバイス (`pointer: coarse`) で 40〜48px のタップ領域確保、`touch-action: manipulation`、`hover: none` 時のホバー残留防止、入力欄 `font-size: 16px`（iOS Safari 自動ズーム防止）を適用しました。
  - **タブレット幅 (`641px〜1024px`)**: Logic / Analog の 2 列グリッド＋将来カード全幅配置と横伸びクォータバーを構成しました。
  - **スマホ縦画面 (`<= 640px`)**: 画面下部に親指で切替できるモバイルボトムドック（ハブ / Logic / Analog）を追加し、OAuth ボタン全幅化・フィルタ 3 等分・プロジェクト行の「エディタで開く」全幅ボタンと補助操作 3 等分分離（誤タップ防止）を実装しました。
  - **スマホ横画面 (`max-height: 520px` + タッチ)**: スリムヘッダー・2 列カード・ボトムドック自動退避で限られた縦幅を最大限活用します。
  - フッターの表記を現在の実構成に合わせて `Powered by Cloudflare Workers & D1` に更新しました。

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
