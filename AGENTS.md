# AGENTS.md — SchaltFlow (Hub) 開発ガイドライン

このファイルは、SchaltFlow Suite 統合ハブ（`SchaltFlow/`）リポジトリで作業する AI エージェントおよび開発者向けの共通ルールを定義します。

---

## 1. Void Framework

- 本プロジェクトは Cloudflare Workers 向けのフルスタック Vite フレームワーク **[Void](https://void.cloud)**（Vite+ + React + D1 + Better Auth）を使用しています。
- Void の API・CLI・ルーティング仕様を確認する際は、`node_modules/void/docs/` 内の Markdown ドキュメント（`guide/quickstart.md`, `guide/auth.md`, `guide/database.md`, `reference/cli.md`）を参照してください。
- スキーマ変更後は必ず `npm run db:generate`（`void db generate`）を実行し、生成された `db/migrations/` の SQL を確認・コミットしてください。

---

## 2. バージョン管理 & VCS 運用

- SchaltFlow Suite 共通の独自バージョニング形式 **`vx.y-rz.w`**（`package.json` は SemVer 互換の **`x.y.0-rz.w`**）を採用します。
- VCS は Git と **Jujutsu (`jj`)** の共存（colocated）リポジトリとして運用します（通常開発 `develop`、リリース `main`）。
- コミットメッセージは `:絵文字: プレフィックス: 要約` 形式に従います。
- 人間専用ファイル（`docs/main.md` / `docs/memo.md` が存在する場合）は明示的な指示なしに編集しないでください。

---

## 3. 設計上の重要原則

- **Local-First & ソーシャルログインのみ**: パスワード認証・パスワード保存は一切行わず、GitHub / Google OAuth のみ提供します。未ログイン時でも `/api/me` は `200 { user: null, quota: null }` を返し、各エディタ（`/logic/`, `/analog/`）の起動を妨げないようにします。
- **同一オリジン × 別 Worker パス分離**: `/logic/*` と `/analog/*` は別リポジトリの Worker へ Cloudflare Workers Routes で振り分けられるため、エディタへのリンクは通常の `<a href="/logic/">` / `<a href="/analog/">` を使用します。
- **D1 完結・容量保護ガードレール**: Workers Free + D1 無料枠ハードストップ内で安全に運用するため、`void/storage` (R2) は使用せず、プロジェクト JSON は gzip 圧縮＋Base64 化して専用テーブル `project_blobs` へ分離保存します（メタデータ一覧取得時にペイロードを読まない）。SHA-256 一致時の書込スキップ・単一上限（非圧縮 5 MB / gzip 512 KB）・アカウント上限（50 件 / 非圧縮合計 50 MB / gzip 合計 10 MB）を厳守します。
- **テスト駆動開発（TDD）の徹底**: テストコードを伴う機能追加・仕様変更・バグ修正は、① 先にテストを作成し失敗を確認（Red） → ② 実装して合格を確認（Green） → ③ リファクタリング＆再検証、の順で進めてください。

---

## 4. 開発・検証コマンド

```bash
npm run prepare      # void prepare（.void/ 型・Better Auth スキーマ生成）
npm run db:generate  # void db generate（D1 SQL マイグレーション生成）
npm test             # vp test run
npm run check        # vp check（フォーマット・型付きリント）
npm run build        # vp build
```
