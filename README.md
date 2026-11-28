# Discord AI Assistant

Render 上で 24 時間稼働する、DM 対応の Discord AI Bot です。TypeScript / discord.js / OpenAI Responses API / Render PostgreSQL を使用します。

## 機能
- Discord の DM に返信（サーバー内チャンネルには返信しません）
- 指定された人格プロンプト：coding に詳しい、日本語を基本に相手の言語に合わせる、絵文字なし、自然でゆるい口調、会話を続けるだけの質問を控える
- ユーザー ID ごとに分離した会話履歴と長期メモ
- adaptive memory：過去の会話を参照する必要がありそうな発言でのみ長期メモをモデルへ渡す
- 一定件数ごとに会話を非同期要約し、PostgreSQLへ長期メモとして保存
- OpenAI Responses API（モデルは環境変数で変更可能。既定はコストと品質のバランスを取った gpt-5-mini）
- Render Background Worker + PostgreSQL による常時稼働

## Discord の表示
- ステータス：オンライン
- アクティビティ：配信中（Streaming）
- 表示テキスト：`Code:All | Select:None | Hack:None`
- 配信URL：`STREAMING_URL`（既定はTwitch。自分の配信チャンネルURLに変更可能）

## Render へデプロイ
1. Render Dashboard で **New → Blueprint** を選び、このリポジトリを指定します。
2. Blueprintの内容・リージョン・料金を確認します。PostgreSQLと常時稼働Workerは有料プランになる場合があります。
3. WorkerのEnvironmentに `DISCORD_BOT_TOKEN` と `OPENAI_API_KEY` をSecretとして登録します。
4. `STREAMING_URL` を自分のTwitchまたはYouTube配信URLに設定します。
5. デプロイ後、LogsでDiscord接続成功を確認します。

**TokenをGitHubやChatGPTのチャットに貼らないでください。** RenderのWorker → Environmentで `DISCORD_BOT_TOKEN` のValue欄に直接入力してください。

## Discord Developer Portal
Bot → Privileged Gateway Intents で **Message Content Intent** を有効にしてください。

## ローカル実行
Node.js 22以上とPostgreSQLが必要です。
```bash
npm install
cp .env.example .env
# .envへ秘密情報とDB接続URLを設定
npm run dev
```

## 主な環境変数
| 変数 | 説明 |
|---|---|
| DISCORD_BOT_TOKEN | Discord Bot Token（Render Secret） |
| OPENAI_API_KEY | OpenAI API Key（Render Secret） |
| DATABASE_URL | PostgreSQL接続URL |
| OPENAI_MODEL | 既定 `gpt-5-mini` |
| STREAMING_URL | Twitch/YouTubeの配信URL |
| PRESENCE_TEXT | Discordの配信アクティビティ表示名 |
| MEMORY_MODE | `adaptive` / `always` / `off` |
| MAX_CONTEXT_MESSAGES | モデルへ渡す直近会話件数 |
| SUMMARY_TRIGGER_MESSAGES | 要約を始めるメッセージ数 |

## セキュリティ
- TokenとAPI Keyは環境変数だけで扱い、ログやGitHubへ出しません。
- Bot自身・他のBot・サーバー内メッセージには応答しません。
- 会話履歴と長期メモはDiscordユーザーIDごとに分離します。
- Render Blueprintを適用する前に料金を確認してください。
