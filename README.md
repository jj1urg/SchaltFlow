# SchaltFlow

**SchaltFlow Suite 統合ダッシュボード ＆ 共通 OAuth 認証・クラウド同期ハブ**

- **本番 URL**: https://schaltflow.arrow-xt.com/
  - **SchaltFlow Logic**: https://schaltflow.arrow-xt.com/logic/
  - **SchaltFlow Analog**: https://schaltflow.arrow-xt.com/analog/

[Void Framework](https://void.cloud)（Vite+ + React 19 + Cloudflare Workers + D1 + Better Auth）で構築された、SchaltFlow エコシステムの統合ハブです。

## 主な機能

- **アプリランチャー**: SchaltFlow Logic・SchaltFlow Analog（および将来の Digital）へワンクリック遷移
- **パスワードレス OAuth 認証**: GitHub / Google OAuth のみ（パスワード保存ゼロ、同一オリジン Host-Only Cookie）
- **クラウドプロジェクト管理 ＆ 同期 REST API (`/api/me`, `/api/projects/*`)**:
  - プロジェクト一覧・アプリ別フィルタ・検索・名前変更（メタデータのみ更新）・複製・削除
  - D1 完結・無料枠保護ガードレール（`project_blobs` テーブル分離・gzip 圧縮保存・SHA-256 差分スキップ・1 件 5 MB / gzip 512 KB 上限・1 アカウント 50 件 / 非圧縮合計 50 MB / gzip 合計 10 MB 上限・楽観的ロック `409 Conflict`）

## クイックスタート

```bash
npm install
# .env に OAuth クライアント ID / Secret を記載（AUTH_GITHUB_CLIENT_ID 等）
npm run dev            # http://127.0.0.1:5175 で起動
```

### 検証・マイグレーション・デプロイ

```bash
npm run db:generate    # D1 + Better Auth SQL マイグレーション生成
npm test               # ユニットテスト
npm run check          # フォーマット・型付きリント
npm run build          # プロダクションビルド
npx void deploy        # Cloudflare Workers へプロビジョニング＆デプロイ
```

本番シークレットの設定：

```bash
npx void secret put AUTH_GITHUB_CLIENT_ID
npx void secret put AUTH_GITHUB_CLIENT_SECRET
npx void secret put AUTH_GOOGLE_CLIENT_ID
npx void secret put AUTH_GOOGLE_CLIENT_SECRET
```

## License

[MIT License](./LICENSE) — Copyright (c) 2026 JJ1URG
