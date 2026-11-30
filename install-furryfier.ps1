# Furryfier installer for Windows
# Launch with INSTALLER.bat (double click).
# This script is intentionally ASCII-only to avoid encoding issues in Windows PowerShell 5.1.

$ErrorActionPreference = "Stop"

$ScriptDir     = Split-Path -Parent $MyInvocation.MyCommand.Path
$PluginSource  = Join-Path $ScriptDir "userplugins\furryfier"
$VencordDir    = Join-Path $env:USERPROFILE "Documents\Vencord"

function Write-Step {
    param([string]$Message)
    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
    param([string]$Message)
    Write-Host "  [OK] $Message" -ForegroundColor Green
}

function Write-Warn2 {
    param([string]$Message)
    Write-Host "  [!]  $Message" -ForegroundColor Yellow
}

function Write-Err {
    param([string]$Message)
    Write-Host "  [X]  $Message" -ForegroundColor Red
}

function Test-Cmd {
    param([string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Run-Cmd {
    param(
        [string]$Exe,
        [string[]]$Params
    )
    & $Exe @Params
    if ($LASTEXITCODE -ne 0) {
        throw "Command failed: $Exe $($Params -join ' ')"
    }
}

function Ensure-Prereqs {
    Write-Step "Checking prerequisites"

    if (-not (Test-Cmd "git")) {
        Write-Err "Git is missing. Download it from https://git-scm.com/downloads"
        throw "Git is required."
    }
    Write-Ok "git found"

    if (-not (Test-Cmd "node")) {
        Write-Err "Node.js is missing. Download the LTS from https://nodejs.org/"
        throw "Node.js is required (18+)."
    }
    Write-Ok "node found"

    if (-not (Test-Cmd "pnpm")) {
        Write-Warn2 "pnpm is missing."
        $reply = Read-Host "Install pnpm globally with npm now? (y/n)"
        if ($reply -match '^[yY]') {
            Run-Cmd "npm" @("i", "-g", "pnpm")
            Write-Warn2 "If pnpm is still not recognized, close and reopen this terminal."
        }
        else {
            throw "pnpm is required. Install it with: npm i -g pnpm"
        }
    }
    else {
        Write-Ok "pnpm found"
    }
}

function Get-Vencord {
    Write-Step "Preparing Vencord source"
    Write-Host "       $VencordDir"

    if (Test-Path (Join-Path $VencordDir ".git")) {
        Write-Host "       Existing checkout found, pulling latest changes..."
        Run-Cmd "git" @("-C", $VencordDir, "pull")
    }
    else {
        if (Test-Path $VencordDir) {
            Write-Warn2 "$VencordDir exists but is not a git checkout."
            $reply = Read-Host "Delete it and clone fresh? (y/n)"
            if ($reply -match '^[yY]') {
                Remove-Item -Recurse -Force $VencordDir
            }
            else {
                throw "Cannot clone into an existing non-empty folder."
            }
        }

        $parent = Split-Path -Parent $VencordDir
        New-Item -ItemType Directory -Force -Path $parent | Out-Null
        Run-Cmd "git" @("clone", "https://github.com/Vendicated/Vencord.git", $VencordDir)
    }

    Write-Ok "Source ready"
}

function Copy-Plugin {
    Write-Step "Installing the furryfier plugin"

    if (-not (Test-Path (Join-Path $PluginSource "index.tsx"))) {
        throw "Plugin source not found: $PluginSource"
    }

    $destRoot = Join-Path $VencordDir "src\userplugins"
    New-Item -ItemType Directory -Force -Path $destRoot | Out-Null

    $emptyFiles = Get-ChildItem -Path $destRoot -File | Where-Object { $_.Length -eq 0 }
    if ($emptyFiles) {
        foreach ($file in $emptyFiles) {
            Write-Err "Empty file found: $($file.FullName)"
            Remove-Item -Force $file.FullName
            Write-Warn2 "Removed it (prevents the localeCompare error)."
        }
    }

    $target = Join-Path $destRoot "furryfier"

    if (Test-Path $target) {
        $reply = Read-Host "furryfier already exists. Overwrite it? (y/n)"
        if ($reply -match '^[yY]') {
            $backup = "$target.bak"
            if (Test-Path $backup) {
                Remove-Item -Recurse -Force $backup
            }
            Move-Item -Force $target $backup
            Write-Ok "Backup created: $backup"
        }
        else {
            Write-Warn2 "Copy skipped, existing plugin kept."
            return
        }
    }

    Copy-Item -Recurse -Force $PluginSource $target
    Write-Ok "Plugin installed at $target"
}

function Build-Vencord {
    param([switch]$DevWatch)

    Push-Location $VencordDir
    try {
        Write-Step "Installing dependencies (pnpm install --frozen-lockfile)"
        Run-Cmd "pnpm" @("install", "--frozen-lockfile")

        if ($DevWatch) {
            Write-Warn2 "Dev watch mode started. Press Ctrl+C to stop it."
            & pnpm build --dev --watch
            return
        }

        Write-Step "Building Vencord (pnpm build)"
        Run-Cmd "pnpm" @("build")
    }
    finally {
        Pop-Location
    }

    Write-Ok "Build finished"
}

function Inject-Vencord {
    Write-Step "Injecting into Discord Desktop (pnpm inject)"

    $vesktopSettings = Join-Path $env:APPDATA "vesktop\settings.json"
    if (Test-Path $vesktopSettings) {
        Write-Warn2 "Vesktop detected. If you use Vesktop instead, set vencordDir in its settings.json to:"
        Write-Host "       $(Join-Path $VencordDir 'dist')"
    }

    Push-Location $VencordDir
    try {
        Run-Cmd "pnpm" @("inject")
    }
    finally {
        Pop-Location
    }

    Write-Ok "Injected. Fully quit Discord (tray icon) and restart it."
    Write-Warn2 "Then enable 'Furryfier' in Vencord Settings > Plugins."
}

function Uninstall-Plugin {
    Write-Step "Removing the furryfier plugin"

    $target = Join-Path $VencordDir "src\userplugins\furryfier"
    if (Test-Path $target) {
        Remove-Item -Recurse -Force $target
        Write-Ok "Removed $target"
    }
    else {
        Write-Warn2 "Plugin folder was not present."
    }

    Build-Vencord
    Inject-Vencord
}

function Show-Menu {
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Magenta
    Write-Host "        FURRYFIER INSTALLER  v2           " -ForegroundColor Magenta
    Write-Host "=========================================" -ForegroundColor Magenta
    Write-Host " Vencord folder: $VencordDir"
    Write-Host ""
    Write-Host "  1) Full install   (clone/update + plugin + build + inject)"
    Write-Host "  2) Rebuild only   (after editing the plugin)"
    Write-Host "  3) Update Vencord (git pull + rebuild + inject)"
    Write-Host "  4) Uninstall furryfier and rebuild"
    Write-Host "  5) Open the Vencord folder"
    Write-Host "  6) Dev mode       (pnpm build --dev --watch)"
    Write-Host "  0) Quit"
    Write-Host ""
}

$running = $true

while ($running) {
    Show-Menu
    $choice = Read-Host "Choose an option"

    try {
        switch ($choice) {
            "1" {
                Ensure-Prereqs
                Get-Vencord
                Copy-Plugin
                Build-Vencord
                Inject-Vencord
            }
            "2" {
                Ensure-Prereqs
                Build-Vencord
                Inject-Vencord
            }
            "3" {
                Ensure-Prereqs
                Get-Vencord
                Copy-Plugin
                Build-Vencord
                Inject-Vencord
            }
            "4" {
                Ensure-Prereqs
                Uninstall-Plugin
            }
            "5" {
                if (Test-Path $VencordDir) {
                    Start-Process explorer.exe $VencordDir
                }
                else {
                    Write-Warn2 "Vencord folder does not exist yet."
                }
            }
            "6" {
                Ensure-Prereqs
                Build-Vencord -DevWatch
            }
            "0" {
                Write-Host ""
                Write-Ok "Bye."
                $running = $false
            }
            default {
                Write-Warn2 "Unknown option: $choice"
            }
        }
    }
    catch {
        Write-Host ""
        Write-Err $_.Exception.Message
    }
}

Write-Host ""
Read-Host "Press Enter to close"
