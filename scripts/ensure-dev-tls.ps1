param(
  [switch]$TrustMachine
)

$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$tlsDir = Join-Path $repoRoot '.cache\tls'
$caCert = Join-Path $tlsDir 'qurl-local-dev-ca.crt'

go run (Join-Path $scriptDir 'dev-tls.go') -out $tlsDir

if ($IsWindows -or $env:OS -eq 'Windows_NT') {
  certutil -user -addstore Root $caCert | Out-Host
  Write-Host "Trusted qurl local dev CA for the current Windows user."

  if ($TrustMachine) {
    certutil -addstore Root $caCert | Out-Host
    Write-Host "Trusted qurl local dev CA machine-wide."
  }

  $caTimestamp = (Get-Item $caCert).LastWriteTime
  $staleBrowserProcesses = Get-Process -ErrorAction SilentlyContinue |
    Where-Object {
      $_.ProcessName -in @('chrome', 'msedge', 'Codex', 'msedgewebview2') -and
      $_.StartTime -lt $caTimestamp
    } |
    ForEach-Object { $_.ProcessName.ToLowerInvariant() } |
    Select-Object -Unique

  if ($staleBrowserProcesses) {
    $processList = ($staleBrowserProcesses | Sort-Object) -join ', '
    Write-Warning "Restart these already-running browser apps so they reload the new local CA: $processList"
  }
} else {
  Write-Host "Generated dev TLS files. Trust $caCert with your OS/browser trust store if needed."
}

Write-Host "Local app URL: https://localhost:3000/"
