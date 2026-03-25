# Docker で動かす（Node.js を Windows に入れない）

## 前提

- [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) をインストールし、**起動した状態**で WSL 2 バックエンドを利用できること（社内ポリシーで許可されていること）。
- 初回はイメージビルドで数分かかります。

## 起動

プロジェクト直下（`renesas-esg-monitor`）で:

```powershell
docker compose up --build
```

または:

```powershell
powershell -ExecutionPolicy Bypass -File .\docker-dev.ps1
```

ブラウザで **http://localhost:3000** を開きます。

## 停止

ターミナルで `Ctrl+C` のあと:

```powershell
docker compose down
```

## 環境変数（任意）

ホストに `.env` を置くと `docker compose` が読み取り、コンテナに渡します（`.env` は Git 対象外）。

- `OPENAI_API_KEY` / `OPENAI_MODEL`
- `RENESAS_SITE_REVIEW_URLS`
- `ESG_EXTRA_RSS_URLS`

## 社内ナレッジのアップロード保存先

`./data/internal` がホストにマウントされています。コンテナを消しても、このフォルダの中身は残ります。

## トラブルシュート

| 現象 | 対処 |
|------|------|
| `docker` が見つからない | Docker Desktop をインストールし、PC 再起動後に PATH を確認。 |
| ビルド失敗 / ネットワーク | プロキシ環境では Docker のプロキシ設定が必要なことがあります。 |
| ポート 3000 が使用中 | `docker-compose.yml` の `3000:3000` を `3001:3000` などに変更。 |

## 本番イメージについて

この `Dockerfile` は **開発用**（`next dev`）です。本番は `next build` + `next start` 用のマルチステージビルドに差し替えてください。

---

## Docker Desktop が管理者制限で使えない場合

Docker Desktop は Windows 側の仮想化・WSL 連携のため、**管理者権限や情シスの許可**が無いと入れられないことがあります。そのときの現実的な選択肢は次のとおりです。

### A. GitHub Codespaces（ローカルに Docker 不要）

**手順の詳細は [CODESPACES.md](./CODESPACES.md) を参照してください。**

概要: リポジトリを GitHub に push → **Code → Codespaces → Create codespace** → ターミナルで `npm run dev` → ポート **3000** をブラウザで開く。このリポジトリの **`.devcontainer/devcontainer.json`** で Node 20 と `npm install` が自動実行されます。

※ 社内規程で GitHub / Codespaces が使えるかは情シスに確認してください。

### B. WSL2 の Ubuntu の中だけで Docker Engine を使う

すでに **WSL2 と Ubuntu** が使えるなら、**Docker Desktop は入れずに**、Linux 側にだけ Docker を入れる方法があります（Windows の管理者は別途 WSL を有効化したときに必要だった可能性あり）。

概要:

1. Ubuntu (WSL) を起動。
2. 公式手順に沿って `docker.io` または Docker Engine をインストール（`sudo` は **Linux 内**の話）。
3. プロジェクトを WSL のファイルシステム側（例: `~/projects/renesas-esg-monitor`）に置き、`docker compose up --build`。

参考: [WSL でのコンテナ開発](https://learn.microsoft.com/ja-jp/windows/wsl/tutorials/wsl-containers)（Microsoft）

### C. 社内 Linux サーバ・開発用 VM

情シスが用意する **Linux VM や jump サーバ**に Docker または Node が入っている場合、`git clone` して同じリポジトリで `docker compose` や `npm run dev` を実行します。**SSH Remote** で Cursor / VS Code から接続する運用になります。

### D. 結局 PC に何も入れられない場合

- **ポータブル版 Node.js（zip 展開のみ）**がポリシーで許可されるか相談する。  
- または **C / D の環境**を IT に正式申請するのが確実です。

**Docker Desktop だけ**がブロックされているなら **A（Codespaces）** か **B（WSL 内 Docker）** が次に試しやすいです。
