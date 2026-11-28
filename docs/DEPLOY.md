# Render デプロイ手順

1. Render にログインし、**New → Blueprint** を選択します。
2. GitHub の `Roblox-script-obfuscations/discord-bot-render` を選択します。
3. Blueprintの内容を確認します。PostgreSQLと常時稼働Background Workerの料金・リージョンを確認してから適用してください。
4. 作成された `discord-ai-bot` Worker の **Environment** を開きます。
5. `DISCORD_BOT_TOKEN` と `OPENAI_API_KEY` のValue欄に、それぞれのSecretを入力して保存します。
6. `STREAMING_URL` を自分のTwitchまたはYouTubeの配信URLに設定します。
7. Manual Deploy → Deploy latest commit を実行し、LogsでDiscord接続を確認します。

## Discord Bot Token
Discord Developer Portal → Applications → 対象アプリ → Bot から取得します。TokenはチャットやGitHubに貼らず、Render EnvironmentのSecret欄に直接入力してください。Tokenを誤って公開した場合はDeveloper Portalで再発行してください。

## Discordの配信ステータス
- Activity Type: Streaming
- Activity Name: `Code:All | Select:None | Hack:None`
- URL: `STREAMING_URL`（TwitchまたはYouTubeの配信URL）

## 記憶と会話履歴
- 会話履歴はユーザーIDごとにPostgreSQLへ保存します。
- 長期メモは一定件数ごとに会話を要約して更新します。
- `MEMORY_MODE=adaptive` は、過去の話を参照する表現がある場合にだけ長期メモをモデルへ渡します。`always` は毎回渡し、`off` は渡しません。
