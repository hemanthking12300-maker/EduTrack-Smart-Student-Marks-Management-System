Write-Host "Starting EduTrack Frontend (Vite Dev Server)..." -ForegroundColor Cyan
Push-Location (Join-Path $PSScriptRoot "frontend")
npm run dev
Pop-Location
