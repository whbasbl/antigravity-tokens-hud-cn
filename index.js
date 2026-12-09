#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFile } = require("child_process");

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
const CLIENT_SCRIPT_PATH = path.join(__dirname, "client_widget.js");

let cdpMessageId = 1;
function nextCdpId() {
  cdpMessageId = (cdpMessageId + 1) & 0x7fffffff;
  return cdpMessageId;
}

// Map of pageId -> { ws, injected: boolean, scriptMtime: number, url: string }
const activePages = new Map();
let currentPort = null;
let isUpdating = false;

// Common local CDP ports (covers antigravity-hans 58321-58325 and default 9222)
const CANDIDATE_PORTS = [58321, 58322, 58323, 58324, 58325, 9222];
let lastCmdlineScanAt = 0;

async function probePort(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(500) });
    return res.ok;
  } catch (_) {
    return false;
  }
}

function discoverProcessCdpPorts() {
  return new Promise((resolve) => {
    const now = Date.now();
    if (now - lastCmdlineScanAt < 10000) return resolve([]);
    lastCmdlineScanAt = now;

    const parsePorts = (text) => {
      const ports = new Set();
      const re = /--remote-debugging-port=(\d{2,5})/g;
      let m;
      while ((m = re.exec(text || "")) !== null) {
        const p = parseInt(m[1], 10);
        if (p > 0 && p <= 65535) ports.add(p);
      }
      return Array.from(ports);
    };

    if (process.platform === "win32") {
      execFile(
        "powershell.exe",
        [
          "-NoProfile",
          "-NonInteractive",
          "-Command",
          "(Get-CimInstance Win32_Process -Filter \"Name='Antigravity.exe'\" -ErrorAction SilentlyContinue | Select-Object -ExpandProperty CommandLine) -join \"`n\""
        ],
        { timeout: 3000, windowsHide: true },
        (err, stdout) => resolve(err ? [] : parsePorts(stdout))
      );
      return;
    }

    execFile("ps", ["-axo", "command"], { timeout: 2500 }, (err, stdout) => {
      if (err || !stdout) return resolve([]);
      const relevant = stdout
        .split("\n")
        .filter(line => /antigravity/i.test(line) && line.includes("--remote-debugging-port="))
        .join("\n");
      resolve(parsePorts(relevant));
    });
  });
}

async function getDevToolsInfo() {
  if (fs.existsSync(DEVTOOLS_FILE)) {
    try {
      const content = fs.readFileSync(DEVTOOLS_FILE, "utf8").trim().split("\n");
      if (content.length >= 1 && content[0]) {
        const port = parseInt(content[0].trim(), 10);
        if (await probePort(port)) return { port };
      }
    } catch (_) {}
  }
  if (currentPort && await probePort(currentPort)) return { port: currentPort };
  for (const port of CANDIDATE_PORTS) {
    if (await probePort(port)) return { port };
  }
  const dynamicPorts = await discoverProcessCdpPorts();
  for (const port of dynamicPorts) {
    if (await probePort(port)) return { port };
  }
  return null;
}

async function listAntigravityPages(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(1500) });
    const list = await res.json();
    return list.filter(
      p => p.type === "page" && p.url && (p.url.includes("127.0.0.1") || p.url.includes("localhost") || p.url.includes("antigravity"))
    );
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
      const entry = { ws, injected: false, scriptMtime: 0, pageId: page.id, url: page.url };

      ws.onopen = () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timer);
          activePages.set(page.id, entry);
          resolve(entry);
        }
      };

      ws.onmessage = (msg) => {
        try {
          const data = JSON.parse(msg.data);
          if (data.error) {
            const msgText = data.error.message || "";
            if (msgText.includes("execution context") || msgText.includes("detached") || msgText.includes("Target closed")) {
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

async function updateLoop() {
  if (isUpdating) return;
  isUpdating = true;

  try {
    const info = await getDevToolsInfo();
    if (!info) {
      for (const [, entry] of activePages) {
        try { entry.ws.close(); } catch (_) {}
      }
      activePages.clear();
      return;
    }

    if (currentPort !== info.port) {
      currentPort = info.port;
      for (const [, entry] of activePages) {
        try { entry.ws.close(); } catch (_) {}
      }
      activePages.clear();
    }

    const pages = await listAntigravityPages(currentPort);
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
      }
    }

    if (activePages.size === 0) return;

    const stats = await fetchTokenStats();
    if (!stats) return;

    let clientScript = "";
    let scriptMtime = 0;
    try {
      const st = fs.statSync(CLIENT_SCRIPT_PATH);
      scriptMtime = st.mtimeMs || 0;
      clientScript = fs.readFileSync(CLIENT_SCRIPT_PATH, "utf8");
    } catch (_) {}

    const payload = JSON.stringify(stats);

    for (const [, entry] of activePages) {
      if (entry.ws.readyState !== WebSocket.OPEN) continue;

      const scriptChanged = entry.scriptMtime !== scriptMtime;
      let evalCode = "";
      if (!entry.injected || scriptChanged) {
        evalCode = `
          window.__AGY_DATA__ = ${payload};
          ${clientScript}
        `;
        entry.injected = true;
        entry.scriptMtime = scriptMtime;
      } else {
        evalCode = `
          window.__AGY_DATA__ = ${payload};
          if (window.__AGY_RENDER__) {
            window.__AGY_RENDER__();
          } else {
            ${clientScript}
          }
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
    }
  } catch (_) {
    // Non-fatal, retry next tick
  } finally {
    isUpdating = false;
  }
}

console.log("[Antigravity Tokens HUD CN] Daemon running. Monitoring Antigravity DevTools...");
setInterval(updateLoop, 1000);
updateLoop();
