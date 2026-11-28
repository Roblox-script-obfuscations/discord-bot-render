# Discord AI Assistant

Render 上で 24 時間稼働する、DM 対応の Discord AI Bot です。TypeScript / discord.js / OpenAI Responses API / Render PostgreSQL を使用します。

## 機能

- Discord の DM に返信（サーバー内チャンネルには返信しません）
- OpenAI Responses API による日本語中心の自然な会話
- 指定された人格プロンプト（絵文字なし、coding に詳しい、質問を控えた自然な口調）
- ユーザー ID ごとに分離した会話履歴と長期メモ
- 古い会話の要約によるコンテキスト圧縮
- PostgreSQL に会話データを永続保存
- 起動時に Discord の配信中プレゼンスを設定

## Discord の表示

- ステータス: オンライン
- アクティビティ: 配信中
- 表示名: `Code:All | Select:None | Hack:None`

Discord の配信中アクティビティには URL が必要なため、初期設定では Twitch のトップ URL を使用しています。必要なら `STREAMING_URL` で変更できます。

## Render へのデプロイ

1. このリポジトリを Render に接続します。
2. Render Dashboard で **New → Blueprint** を選び、このリポジトリを指定します。
3. Blueprint が PostgreSQL と Background Worker を作成します。
4. Worker の Environment に次の Secret を登録します。
   - `DISCORD_BOT_TOKEN`: Discord Developer Portal で発行した Bot Token
   - `OPENAI_API_KEY`: OpenAI API Key
5. `DISCORD_BOT_TOKEN` と `OPENAI_API_KEY` を保存してデプロイします。

**Token を GitHub、チャット、ソースコード、ログに貼らないでください。** Render の Environment に Secret として登録します。値は他人に共有しないでください。

## Discord Developer Portal の設定

Bot → Privileged Gateway Intents で **Message Content Intent** を有効にしてください。DM の本文を読むために必要です。Bot に DM を送れる状態にしておいてください。

## ローカル実行

Node.js 22 以上を使用します。

```bash
npm install
cp .env.example .env
# .env に Discord / OpenAI のキーと DATABASE_URL を設定
npm run dev
```

PostgreSQL が必要です。ローカル DB を用意するか、Render PostgreSQL の External URL を使用してください（External URL は外部公開情報として扱わず、秘密として管理してください）。

## 環境変数

| 変数 | 必須 | 説明 |
|---|---|---|
| DISCORD_BOT_TOKEN | はい | Discord Bot Token |
| OPENAI_API_KEY | はい | OpenAI API Key |
| DATABASE_URL | はい | PostgreSQL 接続 URL |
| OPENAI_MODEL | いいえ | 既定 `gpt-5-mini` |
| STREAMING_URL | いいえ | 配信アクティビティ URL |
| MAX_CONTEXT_MESSAGES | いいえ | 直近履歴の件数（既定 20） |
| SUMMARY_TRIGGER_MESSAGES | いいえ | 要約を試す履歴件数（既定 40） |
| LOG_LEVEL | いいえ | `info` / `debug`（既定 info） |

## 安全設計

- Bot Token / OpenAI API Key は環境変数のみで読み込みます。
- Token と API Key をログ出力しません。
- DM のみを処理し、Bot 同士の応答ループを防止します。
- ユーザーごとに会話履歴・記憶を分離します。
- DB はパラメータ化クエリを使用します。
- ユーザーからのメッセージは信頼できない入力として扱います。

## 注意

Render の Background Worker と PostgreSQL はプラン・リージョン・利用量により料金が発生する場合があります。Blueprint を作成する前に Render Dashboard の料金表示を確認してください。Bot は Discord の Gateway 接続を維持するため、Static Site ではなく Background Worker として実行します。
