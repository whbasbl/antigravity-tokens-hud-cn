#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");

let accountsApi = null;
try {
  accountsApi = require("./accounts");
} catch (_) {}

function getDevToolsFilePath() {
  const home = os.homedir();
  if (process.platform === "darwin") {
    return path.join(home, "Library/Application Support/Antigravity/DevToolsActivePort");
  } else if (process.platform === "win32") {
    const appData = process.env.APPDATA || path.join(home, "AppData/Roaming");
    return path.join(appData, "Antigravity/DevToolsActivePort");
  } else {
    const configHome = process.env.XDG_CONFIG_HOME || path.join(home, ".config");
    return path.join(configHome, "Antigravity/DevToolsActivePort");
  }
}

const DEVTOOLS_FILE = getDevToolsFilePath();
const TOKEN_STATS_SCRIPT = path.join(__dirname, "token_stats.py");
const I18N_SCRIPT_PATH = path.join(__dirname, "i18n_zh.js");
const CLIENT_SCRIPT_PATH = path.join(__dirname, "client_widget.js");
const CONFIG_FILE = path.join(__dirname, "config.json");
const PACKAGE_FILE = path.join(__dirname, "package.json");
const UPDATE_REPO = "whbasbl/antigravity-tokens-hud-cn";
const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

let updateStatus = {
  currentVersion: "0.0.0",
  latestVersion: null,
  hasUpdate: false,
  releaseUrl: `https://github.com/${UPDATE_REPO}/releases/latest`,
  updateCmd:
    process.platform === "win32"
      ? `node "${path.join(__dirname, "update.js")}"`
      : `node "${path.join(__dirname, "update.js")}"`
};

function parseSemver(v) {
  const m = String(v || "").trim().replace(/^v/i, "").match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

function getLocalVersion() {
  try {
    return JSON.parse(fs.readFileSync(PACKAGE_FILE, "utf8")).version || "0.0.0";
  } catch (_) {
    return "0.0.0";
  }
}

function isUpdateCheckEnabled() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
      if (cfg && cfg.checkUpdates === false) return false;
    }
  } catch (_) {}
  return true;
}

async function checkForUpdateOnce() {
  const currentVersion = getLocalVersion();
  updateStatus.currentVersion = currentVersion;
  if (!isUpdateCheckEnabled()) {
    updateStatus.hasUpdate = false;
    return;
  }
  try {
    let tag = null;
    let releaseUrl = `https://github.com/${UPDATE_REPO}/releases/latest`;
    const res = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
      headers: { "User-Agent": "antigravity-tokens-hud-cn", Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000)
    });
    if (res.ok) {
      const data = await res.json();
      tag = data?.tag_name || null;
      if (data?.html_url) releaseUrl = data.html_url;
    } else {
      // Fallback when GitHub API rate-limits anonymous IP: follow releases/latest redirect
      const webRes = await fetch(`https://github.com/${UPDATE_REPO}/releases/latest`, {
        method: "HEAD",
        redirect: "follow",
        signal: AbortSignal.timeout(8000)
      });
      const m = String(webRes.url || "").match(/\/releases\/tag\/([^/?#]+)/);
      if (m) {
        tag = decodeURIComponent(m[1]);
        releaseUrl = webRes.url;
      }
    }
    if (tag) {
      const latestVersion = tag.replace(/^v/i, "");
      updateStatus = {
        ...updateStatus,
        currentVersion,
        latestVersion,
        hasUpdate: compareSemver(latestVersion, currentVersion) > 0,
        releaseUrl
      };
    }
  } catch (_) {
    // Non-fatal: keep previous status when offline
  }
}

let cdpMessageId = 1;
function nextCdpId() {
  cdpMessageId = (cdpMessageId + 1) & 0x7fffffff;
  return cdpMessageId;
}

// Map of pageId -> { ws, verified: boolean, injected: boolean, scriptMtime: number, probeId: number|null, cmdPollId: number|null, lastProbeAt: number, url: string }
const activePages = new Map();
let verifiedTarget = null; // { port, pid, exe, verifiedAt }
let lastVerifyAttemptAt = 0;
let isUpdating = false;

let cachedI18nMtime = 0;
let cachedI18nScript = "";
let cachedClientMtime = 0;
let cachedClientScript = "";

function readScriptCached(filePath, prevMtime, prevCode) {
  try {
    const st = fs.statSync(filePath);
    const mtime = st.mtimeMs || 0;
    if (mtime !== prevMtime || !prevCode) {
      return { mtime, code: fs.readFileSync(filePath, "utf8") };
    }
    return { mtime: prevMtime, code: prevCode };
  } catch (_) {
    return { mtime: 0, code: "" };
  }
}

let cachedAccountsPayload = { supported: false, hasRollback: false, list: [], lastResult: null };
let lastAccountsRefreshAt = 0;

function refreshAccountsPayload(force = false, actionResult = undefined) {
  if (!accountsApi) return cachedAccountsPayload;
  const now = Date.now();
  if (force || now - lastAccountsRefreshAt > 15000) {
    lastAccountsRefreshAt = now;
    try {
      cachedAccountsPayload = {
        supported: accountsApi.isVaultSupported(),
        hasRollback: typeof accountsApi.hasRollbackSnapshot === "function" ? accountsApi.hasRollbackSnapshot() : false,
        list: accountsApi.listAccounts(),
        lastResult: actionResult !== undefined ? actionResult : cachedAccountsPayload.lastResult
      };
    } catch (_) {}
  } else if (actionResult !== undefined) {
    cachedAccountsPayload = { ...cachedAccountsPayload, lastResult: actionResult };
  }
  return cachedAccountsPayload;
}

function pushAccountsSnapshotToVerifiedPages() {
  const accountsJson = JSON.stringify(cachedAccountsPayload);
  for (const entry of activePages.values()) {
    if (!entry.verified || entry.ws.readyState !== WebSocket.OPEN) continue;
    entry.ws.send(JSON.stringify({
      id: nextCdpId(),
      method: "Runtime.evaluate",
      params: {
        expression: `window.__AGY_ACCOUNTS__ = ${accountsJson}; if (window.__AGY_RENDER__) window.__AGY_RENDER__();`,
        returnByValue: false
      }
    }));
  }
}

function handleAccountCommand(rawJson) {
  if (!accountsApi || !rawJson) return;
  let cmd = null;
  try {
    cmd = JSON.parse(rawJson);
  } catch (_) {
    return;
  }
  if (!cmd || typeof cmd.action !== "string") return;

  if (cmd.action === "sync_meta") {
    try {
      const changed = accountsApi.syncActiveAccountMeta(cmd.payload || {});
      if (changed) refreshAccountsPayload(true);
    } catch (_) {}
    return;
  }

  let res = { ok: false, error: "未知账号操作" };
  try {
    if (cmd.action === "save_current") {
      res = accountsApi.saveCurrentAccount(cmd.payload || {});
    } else if (cmd.action === "switch") {
      res = accountsApi.switchAccount(cmd.targetEmail, cmd.currentAccount || {});
    } else if (cmd.action === "set_label") {
      res = accountsApi.updateAccountMeta(cmd.email, { label: cmd.label || "" });
    } else if (cmd.action === "toggle_pin") {
      res = accountsApi.updateAccountMeta(cmd.email, { pinned: Boolean(cmd.pinned) });
    } else if (cmd.action === "delete") {
      res = accountsApi.deleteAccount(cmd.email);
    } else if (cmd.action === "rollback") {
      res = accountsApi.rollbackLastSwitch();
    }
  } catch (e) {
    res = { ok: false, error: e.message || String(e) };
  }

  const actionResult = {
    id: cmd.id || String(Date.now()),
    action: cmd.action,
    ok: Boolean(res.ok),
    requiresRestart: Boolean(res.requiresRestart),
    message: res.ok ? (res.message || "操作成功") : (res.error || "操作失败"),
    at: Date.now()
  };
  refreshAccountsPayload(true, actionResult);
  pushAccountsSnapshotToVerifiedPages();
}

function readDevToolsActivePort() {
  try {
    if (!fs.existsSync(DEVTOOLS_FILE)) return null;
    const content = fs.readFileSync(DEVTOOLS_FILE, "utf8").trim().split("\n");
    if (content.length >= 1 && content[0]) {
      const p = parseInt(content[0].trim(), 10);
      if (p > 0 && p <= 65535) return p;
    }
  } catch (_) {}
  return null;
}

/**
 * OS-level verified discovery:
 * Never blindly trust a port number (e.g. 9222/58321).
 * Only returns a loopback TCP listening port whose owning OS process is verified
 * to be a genuine Antigravity binary (Google LLC code-signed on Windows/macOS)
 * launched with --remote-debugging-port.
 */
function discoverVerifiedAntigravityPort() {
  return new Promise((resolve) => {
    const dtPort = readDevToolsActivePort();

    if (process.platform === "win32") {
      const psScript = `
$dtPort = ${dtPort ? Number(dtPort) : 0}
$netLines = netstat.exe -ano -p tcp 2>$null
if (-not $netLines) { return }
$listeners = @()
foreach ($line in $netLines) {
  if ($line -match '^\\s*TCP\\s+(127\\.0\\.0\\.1|\\[::1\\]):(\\d+)\\s+\\S+\\s+LISTENING\\s+(\\d+)\\s*$') {
    $listeners += [PSCustomObject]@{ LocalPort = [int]$Matches[2]; OwningProcess = [int]$Matches[3] }
  }
}
if ($listeners.Count -eq 0) { return }
$procs = @{}
Get-CimInstance Win32_Process -Filter "Name='Antigravity.exe'" -ErrorAction SilentlyContinue | ForEach-Object { $procs[[int]$_.ProcessId] = $_ }
$sigCache = @{}
foreach ($l in $listeners) {
  if (-not $procs.ContainsKey($l.OwningProcess)) { continue }
  $p = $procs[$l.OwningProcess]
  $cmd = [string]$p.CommandLine
  if (-not $cmd -or $cmd -match 'antigravity-tokens-hud') { continue }
  $portMatch = $false
  if ($cmd -match '--remote-debugging-port=(\\d+)') {
    $cmdPort = [int]$Matches[1]
    if ($cmdPort -eq $l.LocalPort) { $portMatch = $true }
    elseif ($cmdPort -eq 0 -and $dtPort -gt 0 -and $l.LocalPort -eq $dtPort) { $portMatch = $true }
  } elseif ($dtPort -gt 0 -and $l.LocalPort -eq $dtPort) {
    $portMatch = $true
  }
  if (-not $portMatch) { continue }
  $exe = [string]$p.ExecutablePath
  if (-not $exe -or -not (Test-Path $exe)) { continue }
  if (-not $sigCache.ContainsKey($exe)) {
    try {
      $sig = Get-AuthenticodeSignature -FilePath $exe -ErrorAction Stop
      $sigCache[$exe] = ($sig.Status -eq 'Valid' -and [string]$sig.SignerCertificate.Subject -match 'Google LLC')
    } catch {
      $sigCache[$exe] = $false
    }
  }
  if ($sigCache[$exe]) {
    [PSCustomObject]@{ port = [int]$l.LocalPort; pid = [int]$l.OwningProcess; exe = $exe } | ConvertTo-Json -Compress
    break
  }
}
`;
      const encoded = Buffer.from(psScript, "utf16le").toString("base64");
      const child = execFile(
        "powershell.exe",
        ["-NoProfile", "-NonInteractive", "-EncodedCommand", encoded],
        { timeout: 8000, windowsHide: true },
        (err, stdout) => {
          if (err || !stdout || !stdout.trim()) return resolve(null);
          try {
            const parsed = JSON.parse(stdout.trim());
            if (parsed && Number.isInteger(parsed.port) && parsed.port > 0) {
              return resolve({ port: parsed.port, pid: parsed.pid, exe: parsed.exe, verifiedAt: Date.now() });
            }
          } catch (_) {}
          resolve(null);
        }
      );
      if (child.stdin) child.stdin.end();
      return;
    }

    // macOS / Linux: verify loopback TCP listener via lsof -Fpn + ps (+ shallow codesign on macOS)
    const shScript = `
PATH="/opt/homebrew/bin:/usr/local/bin:/usr/sbin:/usr/bin:/bin:\${PATH:-}"
DT_PORT="${dtPort ? Number(dtPort) : 0}"
lsof -nP -iTCP -sTCP:LISTEN -Fpn 2>/dev/null | awk '
  /^p/ { pid = substr($0, 2) }
  /^n(127\\.0\\.0\\.1|\\[::1\\]):[0-9]+$/ { print pid, substr($0, 2) }
' | while read -r PID ADDR; do
  PORT="\${ADDR##*:}"
  case "$PORT" in ''|*[!0-9]*) continue ;; esac
  CMD="$(ps -p "$PID" -o args= 2>/dev/null || true)"
  case "$CMD" in
    *antigravity-tokens-hud*) continue ;;
    *[Aa]ntigravity*) ;;
    *) continue ;;
  esac
  MATCH=0
  case "$CMD" in
    *"--remote-debugging-port=$PORT"*) MATCH=1 ;;
    *"--remote-debugging-port=0"*) [ "$DT_PORT" = "$PORT" ] && MATCH=1 ;;
  esac
  [ "$MATCH" = "0" ] && [ "$DT_PORT" = "$PORT" ] && MATCH=1
  [ "$MATCH" = "1" ] || continue
  if [ "$(uname -s)" = "Darwin" ]; then
    APP_PATH="$(printf '%s' "$CMD" | sed -n 's|^\\(.*\\.app\\)/Contents/.*|\\1|p')"
    [ -n "$APP_PATH" ] || continue
    codesign --verify "$APP_PATH" >/dev/null 2>&1 || continue
    codesign -dvv "$APP_PATH" 2>&1 | grep -q "Google LLC" || continue
  fi
  printf '{"port":%s,"pid":%s}\\n' "$PORT" "$PID"
  break
done
`;
    const child = execFile("/bin/sh", ["-c", shScript], { timeout: 8000 }, (err, stdout) => {
      if (err || !stdout || !stdout.trim()) return resolve(null);
      try {
        const parsed = JSON.parse(stdout.trim().split("\n")[0]);
        if (parsed && Number.isInteger(parsed.port) && parsed.port > 0) {
          return resolve({ port: parsed.port, pid: parsed.pid, exe: "antigravity", verifiedAt: Date.now() });
        }
      } catch (_) {}
      resolve(null);
    });
    if (child.stdin) child.stdin.end();
  });
}

async function verifyCdpEndpoint(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(800) });
    if (!res.ok) return false;
    const ver = await res.json();
    const browser = String(ver?.Browser || "");
    const ua = String(ver?.["User-Agent"] || "");
    // Must report Antigravity (Electron) in User-Agent or Browser header
    return /Antigravity\//i.test(ua) || /Antigravity/i.test(browser);
  } catch (_) {
    return false;
  }
}

async function getVerifiedDevToolsTarget() {
  const now = Date.now();
  // Reuse cached verified target for up to 15s if endpoint still responds;
  // periodically re-verify OS PID & signature to detect port takeover.
  if (verifiedTarget && now - verifiedTarget.verifiedAt < 15000) {
    if (await verifyCdpEndpoint(verifiedTarget.port)) {
      return verifiedTarget;
    }
    verifiedTarget = null;
  }

  // Avoid hammering OS process/signature checks more than once every 3s
  if (now - lastVerifyAttemptAt < 3000) {
    return verifiedTarget;
  }
  lastVerifyAttemptAt = now;

  const found = await discoverVerifiedAntigravityPort();
  if (found && await verifyCdpEndpoint(found.port)) {
    verifiedTarget = found;
    return verifiedTarget;
  }

  verifiedTarget = null;
  return null;
}

function isSafeLoopbackWsUrl(rawUrl, expectedPort) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "ws:") return false;
    if (u.hostname !== "127.0.0.1" && u.hostname !== "localhost" && u.hostname !== "[::1]") return false;
    if (Number(u.port) !== Number(expectedPort)) return false;
    if (!u.pathname.startsWith("/devtools/page/")) return false;
    return true;
  } catch (_) {
    return false;
  }
}

async function listAntigravityPages(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return [];
    const list = await res.json();
    if (!Array.isArray(list)) return [];
    return list.filter(p => {
      if (p.type !== "page" || !p.url || !p.webSocketDebuggerUrl) return false;
      if (!isSafeLoopbackWsUrl(p.webSocketDebuggerUrl, port)) return false;
      try {
        const pageUrl = new URL(p.url);
        const isLoopback = pageUrl.hostname === "127.0.0.1" || pageUrl.hostname === "localhost";
        const isAgyScheme = pageUrl.protocol === "antigravity:";
        return isLoopback || isAgyScheme;
      } catch (_) {
        return false;
      }
    });
  } catch (_) {
    return [];
  }
}

function fetchTokenStats() {
  return new Promise((resolve) => {
    const pythonBin = process.platform === "win32" ? "python" : "python3";
    const env = { ...process.env };
    if (process.platform !== "win32") {
      env.PATH = ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin", process.env.PATH || ""].join(":");
    }
    execFile(pythonBin, [TOKEN_STATS_SCRIPT, "--json"], { timeout: 10000, env, windowsHide: true }, (err, stdout) => {
      if (err || !stdout) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (_) {
        resolve(null);
      }
    });
  });
}

// Zero-payload read-only identity probe: verify the page is genuinely Antigravity UI
// before ever sending window.__AGY_DATA__ or injecting client_widget.js.
const IDENTITY_PROBE_EXPR = `(() => {
  try {
    const hasRouter = Boolean(window.__TSR_ROUTER__ && window.__TSR_ROUTER__.state);
    const hasAgyDom = Boolean(document.querySelector(".agy-button, [data-cascade-id], .bg-sidebar"));
    return hasRouter && hasAgyDom;
  } catch (_) {
    return false;
  }
})()`;

function sendIdentityProbe(entry) {
  if (!entry || entry.ws.readyState !== WebSocket.OPEN) return;
  const id = nextCdpId();
  entry.probeId = id;
  entry.lastProbeAt = Date.now();
  entry.ws.send(JSON.stringify({
    id,
    method: "Runtime.evaluate",
    params: {
      expression: IDENTITY_PROBE_EXPR,
      returnByValue: true
    }
  }));
}

function connectPageWebSocket(page) {
  return new Promise((resolve) => {
    let resolved = false;
    let ws = null;
    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        try { if (ws) ws.close(); } catch (_) {}
        resolve(null);
      }
    }, 2000);

    try {
      ws = new WebSocket(page.webSocketDebuggerUrl);
      const entry = {
        ws,
        verified: false,
        injected: false,
        i18nMtime: 0,
        scriptMtime: 0,
        probeId: null,
        cmdPollId: null,
        cmdPollAt: 0,
        lastProbeAt: 0,
        pageId: page.id,
        url: page.url
      };

      ws.onopen = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          activePages.set(page.id, entry);
          sendIdentityProbe(entry);
          resolve(entry);
        }
      };

      ws.onmessage = (msg) => {
        try {
          const data = JSON.parse(msg.data);
          if (entry.probeId && data.id === entry.probeId) {
            entry.probeId = null;
            if (data.result?.result?.value === true) {
              entry.verified = true;
            } else {
              entry.verified = false;
            }
          }
          if (entry.cmdPollId && data.id === entry.cmdPollId) {
            entry.cmdPollId = null;
            const rawPoll = data.result?.result?.value;
            if (entry.verified && typeof rawPoll === "string" && rawPoll.length > 0) {
              try {
                const parsed = JSON.parse(rawPoll);
                if (parsed && parsed.alive === false) {
                  entry.injected = false;
                }
                if (parsed && typeof parsed.cmd === "string" && parsed.cmd.length > 0) {
                  handleAccountCommand(parsed.cmd);
                }
              } catch (_) {
                handleAccountCommand(rawPoll);
              }
            }
          }
          if (data.error) {
            const msgText = data.error.message || "";
            if (msgText.includes("execution context") || msgText.includes("detached") || msgText.includes("Target closed")) {
              entry.verified = false;
              entry.injected = false;
              try { ws.close(); } catch (_) {}
              activePages.delete(page.id);
            }
          }
        } catch (_) {}
      };

      ws.onerror = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          resolve(null);
        }
        activePages.delete(page.id);
      };

      ws.onclose = () => {
        activePages.delete(page.id);
      };
    } catch (_) {
      if (!resolved) {
        resolved = true;
        clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

let activePort = null;

function closeAllPages() {
  for (const [, entry] of activePages) {
    try { entry.ws.close(); } catch (_) {}
  }
  activePages.clear();
}

async function updateLoop() {
  if (isUpdating) return;
  isUpdating = true;

  try {
    const target = await getVerifiedDevToolsTarget();
    if (!target) {
      closeAllPages();
      activePort = null;
      return;
    }

    if (activePort !== target.port) {
      activePort = target.port;
      closeAllPages();
    }

    const pages = await listAntigravityPages(activePort);
    const currentPageIds = new Set(pages.map(p => p.id));

    for (const [id, entry] of activePages) {
      if (!currentPageIds.has(id)) {
        try { entry.ws.close(); } catch (_) {}
        activePages.delete(id);
      }
    }

    for (const page of pages) {
      const existing = activePages.get(page.id);
      if (!existing || existing.ws.readyState !== WebSocket.OPEN) {
        if (existing) {
          try { existing.ws.close(); } catch (_) {}
          activePages.delete(page.id);
        }
        await connectPageWebSocket(page);
      } else if (!existing.verified && Date.now() - existing.lastProbeAt > 3000) {
        sendIdentityProbe(existing);
      }
    }

    // Only fetch and transmit token stats if at least one page passed BOTH
    // OS-level Antigravity PID/signature check AND in-page DOM identity probe.
    const verifiedEntries = Array.from(activePages.values()).filter(
      e => e.verified && e.ws.readyState === WebSocket.OPEN
    );
    if (verifiedEntries.length === 0) return;

    const stats = await fetchTokenStats();
    if (!stats) return;

    const i18nFile = readScriptCached(I18N_SCRIPT_PATH, cachedI18nMtime, cachedI18nScript);
    cachedI18nMtime = i18nFile.mtime;
    cachedI18nScript = i18nFile.code;

    const clientFile = readScriptCached(CLIENT_SCRIPT_PATH, cachedClientMtime, cachedClientScript);
    cachedClientMtime = clientFile.mtime;
    cachedClientScript = clientFile.code;

    const payload = JSON.stringify(stats);
    const updatePayload = JSON.stringify(updateStatus);
    const accountsPayload = JSON.stringify(refreshAccountsPayload(false));

    for (const entry of verifiedEntries) {
      const i18nChanged = cachedI18nMtime > 0 && entry.i18nMtime !== cachedI18nMtime;
      const scriptChanged = entry.scriptMtime !== cachedClientMtime;
      let evalCode = "";
      if (!entry.injected || i18nChanged || scriptChanged) {
        evalCode = `
          ${cachedI18nScript}
          window.__AGY_DATA__ = ${payload};
          window.__AGY_UPDATE__ = ${updatePayload};
          window.__AGY_ACCOUNTS__ = ${accountsPayload};
          ${cachedClientScript}
        `;
        entry.injected = true;
        entry.i18nMtime = cachedI18nMtime;
        entry.scriptMtime = cachedClientMtime;
      } else {
        evalCode = `
          window.__AGY_DATA__ = ${payload};
          window.__AGY_UPDATE__ = ${updatePayload};
          window.__AGY_ACCOUNTS__ = ${accountsPayload};
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        `;
      }

      entry.ws.send(JSON.stringify({
        id: nextCdpId(),
        method: "Runtime.evaluate",
        params: {
          expression: evalCode,
          returnByValue: false
        }
      }));

      // Poll widget liveness (to auto-reinject on page reload) and any pending account command
      if (!entry.cmdPollId || Date.now() - (entry.cmdPollAt || 0) > 5000) {
        const pollId = nextCdpId();
        entry.cmdPollId = pollId;
        entry.cmdPollAt = Date.now();
        const requireI18n = cachedI18nMtime > 0 ? "Boolean(window.__AGY_ZH_I18N__) && " : "";
        entry.ws.send(JSON.stringify({
          id: pollId,
          method: "Runtime.evaluate",
          params: {
            expression: `JSON.stringify({ alive: ${requireI18n}Boolean(window.__AGY_RENDER__), cmd: typeof window.__AGY_TAKE_ACC_CMD__ === "function" ? window.__AGY_TAKE_ACC_CMD__() : null })`,
            returnByValue: true
          }
        }));
      }
    }
  } catch (_) {
    // Non-fatal, retry next tick
  } finally {
    isUpdating = false;
  }
}

console.log("[Antigravity Tokens HUD CN] Daemon running (strict process + page identity verification enabled).");
updateStatus.currentVersion = getLocalVersion();
setTimeout(checkForUpdateOnce, 10000);
setInterval(checkForUpdateOnce, UPDATE_CHECK_INTERVAL_MS);
setInterval(updateLoop, 1000);
updateLoop();
