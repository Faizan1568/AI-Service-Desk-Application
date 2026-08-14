# Add portable Node.js to PATH for this session
$nodePath = "$env:LOCALAPPDATA\nodejs"
if (Test-Path "$nodePath\node.exe") {
    $env:Path = "$nodePath;$env:Path"
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host "🚀 Starting AI Service Desk..." -ForegroundColor Cyan
Write-Host "📦 Node: $(node --version)" -ForegroundColor Green

# Start backend
Write-Host "`n▶ Starting backend on http://localhost:5000" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$nodePath;' + `$env:Path; Set-Location '$root\backend'; npm run dev"

Start-Sleep -Seconds 3

# Start frontend
Write-Host "▶ Starting frontend on http://localhost:3000" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$nodePath;' + `$env:Path; Set-Location '$root\frontend'; npm run dev"

Start-Sleep -Seconds 5

Write-Host "`n✅ Development servers starting!" -ForegroundColor Green
Write-Host "🌐 Open: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔑 Add your GEMINI_API_KEY in backend\.env for AI features" -ForegroundColor Magenta
