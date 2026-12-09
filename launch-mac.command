#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/sbin:/usr/bin:/bin:${PATH:-}"

INSTALL_DIR="$HOME/.antigravity-tokens-hud"
PLIST="$HOME/Library/LaunchAgents/com.whbasbl.antigravity-tokens-hud-cn.plist"

# 1. Ensure HUD daemon is running
if ! pgrep -f "$INSTALL_DIR/index.js" >/dev/null 2>&1; then
  if [[ -f "$PLIST" ]]; then
    launchctl load "$PLIST" >/dev/null 2>&1 || true
  fi
  if ! pgrep -f "$INSTALL_DIR/index.js" >/dev/null 2>&1; then
    NODE_BIN="$(command -v node || true)"
    if [[ -z "$NODE_BIN" ]]; then
      echo "错误：未检测到 Node.js，请先安装 Node.js 18+。"
      exit 1
    fi
    nohup "$NODE_BIN" "$INSTALL_DIR/index.js" >/dev/null 2>&1 &
  fi
fi

# 2. If antigravity-hans is installed on macOS, prefer it
for cand in \
  "$HOME/.local/bin/antigravity-hans" \
  "/usr/local/bin/antigravity-hans" \
  "/opt/homebrew/bin/antigravity-hans" \
  "$(command -v antigravity-hans 2>/dev/null || true)"; do
  if [[ -n "$cand" && -x "$cand" ]]; then
    exec "$cand" --app --nogui
  fi
done

# 3. Locate official Antigravity.app
APP_PATH=""
if [[ -d "/Applications/Antigravity.app" ]]; then
  APP_PATH="/Applications/Antigravity.app"
elif [[ -d "$HOME/Applications/Antigravity.app" ]]; then
  APP_PATH="$HOME/Applications/Antigravity.app"
fi

if [[ -z "$APP_PATH" ]]; then
  echo "错误：未在 /Applications 或 ~/Applications 找到 Antigravity.app。"
  exit 1
fi

# 4. Warn if Antigravity is already running without a debugging port
RUNNING_AGY="$(ps -axo command | grep -E 'Antigravity\.app/Contents/MacOS/Antigravity' | grep -v grep || true)"
if [[ -n "$RUNNING_AGY" ]] && ! printf '%s' "$RUNNING_AGY" | grep -q -- '--remote-debugging-port='; then
  echo "提示：检测到 Antigravity 已在运行，但未开启本地调试端口。"
  echo "请先按 Cmd+Q 完全退出 Antigravity，然后再次双击本启动器。"
  open -a "$APP_PATH"
  exit 0
fi

# 5. Pick a free random high port in 51000-61999 (avoiding fixed port 9222)
PORT=""
for _ in 1 2 3 4 5 6 7 8 9 10; do
  CAND=$((51000 + RANDOM % 11000))
  if ! lsof -nP -iTCP:"$CAND" -sTCP:LISTEN >/dev/null 2>&1; then
    PORT="$CAND"
    break
  fi
done
PORT="${PORT:-59123}"

open -a "$APP_PATH" --args --remote-debugging-address=127.0.0.1 --remote-debugging-port="$PORT"
