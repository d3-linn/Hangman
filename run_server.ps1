param(
  [int]$Port = 8000
)

try {
  $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
} catch {
  $scriptDir = Get-Location
}

Set-Location $scriptDir

try {
  $nodeCmd = (Get-Command node -ErrorAction Stop).Source
} catch {
  $nodeCmd = $null
}

if ($nodeCmd) {
  Write-Host "Starting Node server (server.js) on port $Port using $nodeCmd..."
  Start-Process -FilePath $nodeCmd -ArgumentList 'server.js',$Port -WorkingDirectory $scriptDir
} else {
  try { $pythonCmd = (Get-Command python -ErrorAction Stop).Source } catch { $pythonCmd = $null }
  if ($pythonCmd) {
    Write-Host "Node not found; starting Python HTTP server on port $Port using $pythonCmd..."
    Start-Process -FilePath $pythonCmd -ArgumentList '-m','http.server',$Port -WorkingDirectory $scriptDir
  } else {
    Write-Host "Neither Node nor Python found on PATH. Install one to serve files." -ForegroundColor Red
    exit 1
  }
}

Start-Sleep -Milliseconds 600
Write-Host "Opening browser..."
Start-Process "http://localhost:$Port"

Write-Host "Server started. Close the server process to stop it." -ForegroundColor Green
