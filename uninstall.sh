#!/usr/bin/env bash
set -euo pipefail

INSTALL_DIR="$HOME/.antigravity-tokens-hud"
PLIST="$HOME/Library/LaunchAgents/com.whbasbl.antigravity-tokens-hud-cn.plist"
DESKTOP_LAUNCHER="$HOME/Desktop/Antigravity (中文额度面板).command"

echo "正在卸载 Antigravity 中文额度面板..."

if [[ -f "$PLIST" ]]; then
  launchctl unload "$PLIST" 2>/dev/null || true
  rm -f "$PLIST"
  echo "[OK] 已移除 macOS LaunchAgent"
fi

if [[ -f "$DESKTOP_LAUNCHER" ]]; then
  rm -f "$DESKTOP_LAUNCHER"
  echo "[OK] 已移除桌面一键启动器"
fi

pkill -f "$INSTALL_DIR/index.js" 2>/dev/null || true
if [[ "$(uname -s)" == "Darwin" ]]; then
  while /usr/bin/security delete-generic-password -s "antigravity-hud-vault" >/dev/null 2>&1; do :; done
  echo "[OK] 已清理 macOS 钥匙串中的 HUD 账号备份条目（不影响当前登录账号）"
fi
rm -rf "$INSTALL_DIR"
echo "[OK] 已删除 $INSTALL_DIR"
echo "卸载完成，重启 Antigravity 即可恢复原状。"
