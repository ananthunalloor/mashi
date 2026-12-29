# Installs the tools to build the Mashi desktop app on Windows 10 or 11.
# Usage (PowerShell): powershell -ExecutionPolicy Bypass -File scripts\setup-windows.ps1
$ErrorActionPreference = "Stop"

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw "winget is not available. Install 'App Installer' from the Microsoft Store."
}

function Install-Package([string]$Id, [string[]]$Extra = @()) {
    winget list --id $Id --exact --accept-source-agreements | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "==> $Id is already installed"
        return
    }
    Write-Host "==> Installing $Id"
    winget install --id $Id --exact --accept-source-agreements --accept-package-agreements @Extra
    if ($LASTEXITCODE -ne 0) { throw "winget could not install $Id" }
}

Install-Package "Microsoft.VisualStudio.2022.BuildTools" @(
    "--override", "--passive --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
)
Install-Package "Microsoft.EdgeWebView2Runtime"
Install-Package "Rustlang.Rustup"
Install-Package "OpenJS.NodeJS.LTS"
Install-Package "Kitware.CMake"
Install-Package "LLVM.LLVM"

# bindgen needs libclang from LLVM.
$libclang = "$env:ProgramFiles\LLVM\bin"
if (-not (Test-Path "$libclang\libclang.dll")) { throw "libclang.dll is not in $libclang" }
[Environment]::SetEnvironmentVariable("LIBCLANG_PATH", $libclang, "User")

Write-Host ""
Write-Host "Setup is complete. Open a new PowerShell window, then run scripts\build-windows.ps1"
Write-Host "If the Visual Studio Build Tools were already installed, make sure that"
Write-Host "the 'Desktop development with C++' workload is selected."
