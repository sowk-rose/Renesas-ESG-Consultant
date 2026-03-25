# Start app via Docker (no Node.js install on Windows required if Docker works)
# Usage: powershell -ExecutionPolicy Bypass -File .\docker-dev.ps1
# Doc: see DOCKER.md

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host ""
    Write-Host "docker コマンドが見つかりません。" -ForegroundColor Yellow
    Write-Host " ・Docker Desktop for Windows をインストールし、起動してから再試行してください。" -ForegroundColor Cyan
    Write-Host " ・https://www.docker.com/products/docker-desktop/" -ForegroundColor Gray
    exit 1
}

Write-Host "Docker でビルド＆起動します → http://localhost:3000 （終了: Ctrl+C → docker compose down）" -ForegroundColor Green
& docker compose up --build
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "失敗した場合: Docker Desktop が起動しているか、WSL2 が有効か確認してください（詳細は DOCKER.md）。" -ForegroundColor Yellow
    exit $LASTEXITCODE
}
