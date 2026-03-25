# GitHub Codespaces で試す（最短手順）

Docker Desktop が使えなくても、**GitHub 上のクラウド環境**でこのアプリを動かせます。

## 事前条件

- **GitHub アカウント**があること
- 組織リポジトリの場合、**Codespaces が有効**になっていること（無料枠・契約は [GitHub の案内](https://github.com/features/codespaces) を参照）
- 社内規程で **GitHub / 外部クラウドが許可**されていること（必要なら情シスに確認）

## 1. リポジトリを GitHub に置く

まだ GitHub にない場合:

1. [Git for Windows](https://git-scm.com/download/win) をインストールし、**新しい**ターミナルを開く（初回のみ）。
2. GitHub で **New repository** を作成（Private 推奨。**README は追加しない**と楽です）。
3. プロジェクトフォルダで PowerShell を開き、次のいずれかを実行:

**スクリプトでまとめて実行（推奨）:**

```powershell
cd "...\renesas-esg-monitor"
.\prepare-github-push.ps1 -RemoteUrl "https://github.com/<あなた>/<リポジトリ名>.git"
```

**手動で実行する場合:**

```bash
cd renesas-esg-monitor
git init
git add .
git commit -m "Initial commit: Renesas ESG Monitor"
git branch -M main
git remote add origin https://github.com/<あなた>/<リポジトリ名>.git
git push -u origin main
```

※ 機密を含むファイルを push しないこと（`.gitignore` に `.env` と `data/internal/*` があります）。
※ `push` で認証を求められたら、GitHub の **Personal Access Token**（`repo`）をパスワード欄に入れるか、`gh auth login` を利用してください。

## 2. Codespace を起動

1. ブラウザで **GitHub 上の該当リポジトリ**を開く
2. 緑色の **Code** ボタンをクリック
3. **Codespaces** タブを選ぶ
4. **Create codespace on main**（または作業したいブランチ）をクリック
5. 環境の準備（初回は **数分**かかることがあります）

`.devcontainer/devcontainer.json` により **Node 20** が入り、コンテナ作成後に **`npm install`** が自動実行されます。

## 3. 開発サーバーを起動

Codespace の**ターミナル**（下部）で:

```bash
npm run dev
```

`next dev` は **0.0.0.0:3000** で待ち受ける設定です（リモートからポート転送しやすいため）。

## 4. ブラウザで開く

- ターミナルにポート転送の通知が出たら **Open in Browser** を選ぶ  
  または  
- 左の **Ports**（ポート）ビューで **3000** を右クリック → **Open in Browser**

表示 URL は `https://xxxxx-3000.app.github.dev` のような形になります。

## 5. OpenAI など（任意）

Codespace 内のターミナルで **Secrets はターミナルに直書きしない**のが安全です。推奨:

1. GitHub リポジトリ → **Settings → Secrets and variables → Codespaces**
2. **New repository secret** で例: `OPENAI_API_KEY` を登録

アプリから読み込めるよう、Codespace では環境変数名がコンテナに渡る設定が必要な場合があります。Codespaces の **secrets は自動的に環境変数として利用可能**な名前規則があります（GitHub の「Codespaces secrets」ドキュメント参照）。

ローカルと同じく、ルートに **`.env`** を Codespace 内で作る方法もあります（**コミットしない**こと）。

```bash
echo 'OPENAI_API_KEY=sk-...' >> .env
```

`.env` は `.gitignore` に含まれています。

## トラブル時

| 現象 | 対処 |
|------|------|
| **Create codespace** が無い | 組織設定で Codespaces がオフ、または権限不足。オーナーに確認。 |
| `npm install` が失敗 | ターミナルで再度 `npm install`。プロキシ環境なら GitHub / docs を参照。 |
| ポート 3000 が開かない | `npm run dev` が動いているか確認。Ports に 3000 が表示されるか見る。 |
| ビルドが遅い | Codespace のマシン種別を上げる（有料／組織設定による）。 |

## 参考

- 同様の Docker 手順: [DOCKER.md](./DOCKER.md)
