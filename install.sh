#!/usr/bin/env bash
set -euo pipefail

REPO_RAW_URL="https://raw.githubusercontent.com/whbasbl/antigravity-tokens-hud-cn/main"
INSTALL_DIR="$HOME/.antigravity-tokens-hud"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"

echo "=============================================="
echo "  Antigravity Tokens HUD CN - macOS / Linux 安装"
echo "=============================================="

if ! command -v node >/dev/null 2>&1; then
  echo "错误：未检测到 Node.js 18+，请先安装 Node.js 后重试。"
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "错误：未检测到 Python 3，请先安装 Python 3.8+ 后重试。"
  exit 1
fi

mkdir -p "$INSTALL_DIR"
for f in index.js client_widget.js token_stats.py package.json uninstall.sh; do
  if [[ -n "$SCRIPT_DIR" && -f "$SCRIPT_DIR/$f" ]]; then
    cp "$SCRIPT_DIR/$f" "$INSTALL_DIR/$f"
  else
    curl -fsSL "$REPO_RAW_URL/$f" -o "$INSTALL_DIR/$f"
  fi
done
chmod +x "$INSTALL_DIR/index.js" "$INSTALL_DIR/token_stats.py" "$INSTALL_DIR/uninstall.sh"

# Restart existing daemon if any
pkill -f "$INSTALL_DIR/index.js" 2>/dev/null || true

if [[ "$(uname -s)" == "Darwin" ]]; then
  PLIST="$HOME/Library/LaunchAgents/com.whbasbl.antigravity-tokens-hud-cn.plist"
  NODE_BIN="$(command -v node)"
  mkdir -p "$HOME/Library/LaunchAgents"
  cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.whbasbl.antigravity-tokens-hud-cn</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE_BIN</string>
    <string>$INSTALL_DIR/index.js</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
</dict>
</plist>
EOF
  launchctl unload "$PLIST" 2>/dev/null || true
  launchctl load "$PLIST"
  echo "[OK] 已配置 macOS LaunchAgent 并启动后台服务。"
else
  nohup node "$INSTALL_DIR/index.js" >/dev/null 2>&1 &
  echo "[OK] 已在后台启动 HUD 服务。"
fi

echo ""
echo "安装完成！请使用 --remote-debugging-address=127.0.0.1 --remote-debugging-port=<随机高端口> 启动 Antigravity（不建议使用固定 9222 端口）。"
