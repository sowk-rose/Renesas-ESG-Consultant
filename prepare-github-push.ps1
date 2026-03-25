param(
  [Parameter(Mandatory = $false)]
  [string]$RemoteUrl
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Find-Git {
  $candidates = @(
    "git",
    "$env:ProgramFiles\Git\bin\git.exe",
    "${env:ProgramFiles(x86)}\Git\bin\git.exe",
    "$env:LocalAppData\Programs\Git\bin\git.exe"
  )
  foreach ($c in $candidates) {
    if ($c -eq "git") {
      $g = Get-Command git -ErrorAction SilentlyContinue
      if ($g) { return $g.Source }
    } elseif (Test-Path $c) { return $c }
  }
  return $null
}

$git = Find-Git
if (-not $git) {
  Write-Host "Git not found" -ForegroundColor Yellow
  exit 1
}

Write-Host "Using: $git" -ForegroundColor Green
& $git --version

if (-not (Test-Path .git)) {
  & $git init
  & $git branch -M main
}

& $git add .
& $git status

$stat = & $git status --porcelain
if ([string]::IsNullOrWhiteSpace($stat)) {
  Write-Host "No changes to commit" -ForegroundColor Yellow
} else {
  & $git commit -m "Initial commit: Renesas ESG Monitor"
}

if (-not $RemoteUrl) {
  Write-Host "Please provide RemoteUrl" -ForegroundColor Cyan
  exit 0
}

$hasOrigin = & $git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
  & $git remote add origin $RemoteUrl
} else {
  Write-Host "Remote origin already exists: $hasOrigin" -ForegroundColor Yellow
}

Write-Host "Pushing to GitHub..." -ForegroundColor Green
& $git push -u origin main

if ($LASTEXITCODE -ne 0) {
  Write-Host "Push failed" -ForegroundColor Yellow
  exit $LASTEXITCODE
}

Write-Host ""
Write-Host "Success! Create Codespaces on GitHub" -ForegroundColor Green
