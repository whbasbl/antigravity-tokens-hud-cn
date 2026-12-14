# Antigravity Tokens HUD CN - Windows Uninstaller
$ErrorActionPreference = "SilentlyContinue"

Write-Host "正在卸载 Antigravity Tokens HUD CN..." -ForegroundColor Yellow

$InstallDir = "$env:USERPROFILE\.antigravity-tokens-hud"
$startupFolder = [Environment]::GetFolderPath("Startup")
$legacyVbs = Join-Path $startupFolder "antigravity-tokens-hud.vbs"
if (Test-Path $legacyVbs) {
    Remove-Item $legacyVbs -Force
    Write-Host "[OK] 已移除旧开机启动项" -ForegroundColor Green
}

# Stop HUD daemon
Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    ($_.Name -eq "node.exe" -or $_.Name -eq "Antigravity.exe") -and $_.CommandLine -like "*antigravity-tokens-hud*index.js*"
} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

# Restore Antigravity 中文 shortcut if pointed to our launcher, and remove standalone HUD shortcut
$desktop = [Environment]::GetFolderPath("Desktop")
$ws = New-Object -ComObject WScript.Shell

$cnLnk = Join-Path $desktop "Antigravity 中文.lnk"
$hansExe = "$env:LOCALAPPDATA\Programs\antigravity-hans\antigravity-hans.exe"
if (Test-Path $cnLnk) {
    $l = $ws.CreateShortcut($cnLnk)
    if ($l.Arguments -like "*launch-antigravity*.vbs*") {
        if (Test-Path $hansExe) {
            $l.TargetPath = $hansExe
            $l.Arguments = "--app --nogui"
            $l.WorkingDirectory = Split-Path $hansExe
            $l.Save()
            Write-Host "[OK] 已将桌面「Antigravity 中文」快捷方式还原为 antigravity-hans" -ForegroundColor Green
        } else {
            Remove-Item $cnLnk -Force
            Write-Host "[OK] 已移除桌面快捷方式：Antigravity 中文" -ForegroundColor Green
        }
    }
}

$hudLnk = Join-Path $desktop "Antigravity (Tokens HUD).lnk"
if (Test-Path $hudLnk) {
    Remove-Item $hudLnk -Force
    Write-Host "[OK] 已移除桌面快捷方式：Antigravity (Tokens HUD)" -ForegroundColor Green
}

if (Test-Path $InstallDir) {
    Remove-Item $InstallDir -Recurse -Force
    Write-Host "[OK] 已删除安装目录 $InstallDir" -ForegroundColor Green
}

Write-Host "卸载完成。重启 Antigravity 即可清除当前窗口中已渲染的 HUD 面板。" -ForegroundColor Green
