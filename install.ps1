# Antigravity Tokens HUD CN - Windows Installer
$ErrorActionPreference = "Stop"

$RepoRawUrl = "https://raw.githubusercontent.com/whbasbl/antigravity-tokens-hud-cn/main"
$InstallDir = "$env:USERPROFILE\.antigravity-tokens-hud"

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  Antigravity Tokens HUD CN - Windows 安装程序" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check Antigravity
$appDataAgy = "$env:APPDATA\Antigravity"
$localAgy = "$env:LOCALAPPDATA\Programs\Antigravity"
$pfAgy = "$env:ProgramFiles\Antigravity"
if (-not (Test-Path $appDataAgy) -and -not (Test-Path $localAgy) -and -not (Test-Path $pfAgy)) {
    Write-Host "未检测到 Google Antigravity 2.0，请先安装客户端后再运行。" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] 已检测到 Antigravity 客户端" -ForegroundColor Green

# 2. Check / Install Node.js 18+
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd -and (Test-Path "$env:ProgramFiles\nodejs\node.exe")) {
    $nodeCmd = Get-Command "$env:ProgramFiles\nodejs\node.exe"
}
$needNode = $false
if (-not $nodeCmd) {
    $needNode = $true
} else {
    try {
        $ver = (& $nodeCmd.Source -v) -replace '^v', ''
        if ([int]($ver.Split('.')[0]) -lt 18) { $needNode = $true }
    } catch { $needNode = $true }
}

if ($needNode) {
    Write-Host "未检测到 Node.js 18+，正在尝试自动安装 Node.js LTS..." -ForegroundColor Yellow
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id OpenJS.NodeJS.LTS --source winget --silent --accept-package-agreements --accept-source-agreements
    } elseif (Get-Command scoop -ErrorAction SilentlyContinue) {
        scoop install nodejs-lts
    } elseif (Get-Command choco -ErrorAction SilentlyContinue) {
        choco install nodejs-lts -y
    } else {
        Write-Host "请先手动安装 Node.js 18+ (https://nodejs.org/) 后重新运行安装脚本。" -ForegroundColor Red
        exit 1
    }
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
}
Write-Host "[OK] Node.js 就绪" -ForegroundColor Green

# 3. Check / Install Python 3.8+
$pyCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pyCmd) { $pyCmd = Get-Command python3 -ErrorAction SilentlyContinue }
$needPy = $false
if (-not $pyCmd) {
    $needPy = $true
} else {
    try {
        $pyVer = (& $pyCmd.Source -c "import sys; print(sys.version_info.major, sys.version_info.minor)").Trim().Split(" ")
        if ([int]$pyVer[0] -lt 3 -or ([int]$pyVer[0] -eq 3 -and [int]$pyVer[1] -lt 8)) { $needPy = $true }
    } catch { $needPy = $true }
}

if ($needPy) {
    Write-Host "未检测到 Python 3.8+，正在尝试自动安装 Python 3.12..." -ForegroundColor Yellow
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id Python.Python.3.12 --source winget --silent --accept-package-agreements --accept-source-agreements
    } elseif (Get-Command scoop -ErrorAction SilentlyContinue) {
        scoop install python
    } elseif (Get-Command choco -ErrorAction SilentlyContinue) {
        choco install python3 -y
    } else {
        Write-Host "请先手动安装 Python 3.8+ (https://www.python.org/) 后重新运行。" -ForegroundColor Red
        exit 1
    }
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
}
Write-Host "[OK] Python 3 就绪" -ForegroundColor Green

# 4. Copy / Download HUD files
New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
$files = @("index.js", "accounts.js", "client_widget.js", "token_stats.py", "package.json", "update.js", "launch-antigravity.vbs", "uninstall.ps1")
foreach ($f in $files) {
    if ($PSScriptRoot -and (Test-Path (Join-Path $PSScriptRoot $f))) {
        Copy-Item (Join-Path $PSScriptRoot $f) (Join-Path $InstallDir $f) -Force
    } else {
        Invoke-WebRequest -Uri "$RepoRawUrl/$f" -OutFile (Join-Path $InstallDir $f) -UseBasicParsing
    }
}
Write-Host "[OK] 已安装文件到 $InstallDir" -ForegroundColor Green

# 5. Stop any old HUD daemon so new version loads cleanly
Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    ($_.Name -eq "node.exe" -or $_.Name -eq "Antigravity.exe") -and $_.CommandLine -like "*antigravity-tokens-hud*index.js*"
} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

# 6. Configure Desktop one-click shortcut
$desktop = [Environment]::GetFolderPath("Desktop")
$ws = New-Object -ComObject WScript.Shell
$vbsPath = Join-Path $InstallDir "launch-antigravity.vbs"
$agyIcon = "$env:LOCALAPPDATA\Programs\antigravity\Antigravity.exe,0"
if (-not (Test-Path "$env:LOCALAPPDATA\Programs\antigravity\Antigravity.exe") -and (Test-Path "$env:ProgramFiles\Antigravity\Antigravity.exe")) {
    $agyIcon = "$env:ProgramFiles\Antigravity\Antigravity.exe,0"
}

$hansExe = "$env:LOCALAPPDATA\Programs\antigravity-hans\antigravity-hans.exe"
$cnLnk = Join-Path $desktop "Antigravity 中文.lnk"
if ((Test-Path $hansExe) -and (Test-Path $cnLnk)) {
    $lnk = $ws.CreateShortcut($cnLnk)
    $lnk.TargetPath = "$env:SystemRoot\System32\wscript.exe"
    $lnk.Arguments = "`"$vbsPath`""
    $lnk.WorkingDirectory = $InstallDir
    $lnk.IconLocation = $agyIcon
    $lnk.Description = "Antigravity 中文 + Tokens HUD"
    $lnk.Save()
    Write-Host "[OK] 已检测到 antigravity-hans，已合并更新桌面快捷方式：Antigravity 中文" -ForegroundColor Green
} else {
    $hudLnk = Join-Path $desktop "Antigravity (Tokens HUD).lnk"
    $lnk = $ws.CreateShortcut($hudLnk)
    $lnk.TargetPath = "$env:SystemRoot\System32\wscript.exe"
    $lnk.Arguments = "`"$vbsPath`""
    $lnk.WorkingDirectory = $InstallDir
    $lnk.IconLocation = $agyIcon
    $lnk.Description = "Antigravity + Tokens HUD CN"
    $lnk.Save()
    Write-Host "[OK] 已创建桌面一键快捷方式：Antigravity (Tokens HUD)" -ForegroundColor Green
}

# 7. Start HUD background daemon
cscript.exe //nologo $vbsPath /hud-only | Out-Null
Start-Sleep -Seconds 2
$running = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    $_.Name -eq "node.exe" -and $_.CommandLine -like "*antigravity-tokens-hud*index.js*"
}

Write-Host ""
if ($running) {
    Write-Host "安装完成！HUD 后台已启动。" -ForegroundColor Green
    Write-Host "请完全退出当前 Antigravity（含系统托盘）后，双击桌面快捷方式打开即可生效。" -ForegroundColor Cyan
} else {
    Write-Host "文件已安装，但后台进程未能自动拉起，请手动测试：node `"$InstallDir\index.js`"" -ForegroundColor Yellow
}
