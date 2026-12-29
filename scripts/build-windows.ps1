# Builds the Mashi desktop installer on Windows.
# Usage (PowerShell): powershell -ExecutionPolicy Bypass -File scripts\build-windows.ps1
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

foreach ($tool in "node", "npm", "cargo", "cmake") {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "$tool is not found. Run scripts\setup-windows.ps1, then open a new window."
    }
}

# The bundle configuration expects the default Rust output folder.
Remove-Item Env:CARGO_TARGET_DIR -ErrorAction SilentlyContinue

npm ci
if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }

npm run tauri build -- --config src-tauri/bundle/windows.json --bundles nsis
if ($LASTEXITCODE -ne 0) { throw "The build failed" }

Write-Host "Installer: src-tauri\target\release\bundle\nsis\"
