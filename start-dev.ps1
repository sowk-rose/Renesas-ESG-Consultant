# Renesas ESG Monitor: npm install + dev server
# Run from Explorer: right-click -> Run with PowerShell
# Or:  cd ...\renesas-esg-monitor ; powershell -ExecutionPolicy Bypass -File .\start-dev.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host ""
    Write-Host "Node.js が PATH にありません。次のいずれかを試してください。" -ForegroundColor Yellow
    Write-Host "  1) https://nodejs.org/  から LTS インストーラー" -ForegroundColor Cyan
    Write-Host "  2) winget install OpenJS.NodeJS.LTS （管理者・承認が必要）" -ForegroundColor Cyan
    Write-Host "  3) Docker が使える場合:  .\docker-dev.ps1  （Node をホストに入れない）" -ForegroundColor Cyan
    Write-Host "  4) ポータブル版: nodejs.org の「Windows Binary (.zip)」をユーザー配下に展開し、その node.exe のフォルダーを PATH に追加" -ForegroundColor Cyan
    Write-Host "  5) WSL2 / 会社支給 VM / GitHub Codespaces など別環境で npm install && npm run dev" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

Write-Host "node $(node -v) / npm $(npm -v)" -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "Starting http://localhost:3000 ... (Ctrl+C to stop)" -ForegroundColor Green
npm run dev
