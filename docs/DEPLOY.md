# Render デプロイ手順

1. Render にログインし、New → Blueprint を選択します。
2. GitHub の `Roblox-script-obfuscations/discord-bot-render` を選択します。
3. Blueprint の作成前に、表示される PostgreSQL と Worker のプラン・リージョン・料金を確認します。
4. 作成後、`discord-ai-bot` Worker の Environment を開きます。
5. `DISCORD_BOT_TOKEN` と `OPENAI_API_KEY` の Secret 値を入力して保存します。
6. Manual Deploy → Deploy latest commit を実行します。
7. Logs で `Logged in as ...` が表示されていることを確認します。

## Discord Bot Token

Discord Developer Portal → Applications → 対象アプリ → Bot → Reset Token / Copy Token から取得します。Token は一度でも公開されたら Developer Portal で再発行してください。

Message Content Intent を有効にしてください。Token は GitHub に登録せず、Render の Environment にだけ登録します。
