#!/usr/bin/env node
"use strict";

/**
 * Antigravity Tokens HUD CN - Verified Updater
 *
 * Usage:
 *   node update.js                 # Check & apply latest release (SHA-256 + syntax verified)
 *   node update.js --check         # Check only, do not download or modify files
 *   node update.js --rollback      # Restore previous version from .backup/
 *   node update.js --force         # Re-apply even if already on latest version
 */

const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { execFileSync, spawn } = require("child_process");

const REPO = "whbasbl/antigravity-tokens-hud-cn";
const INSTALL_DIR = __dirname;
const BACKUP_DIR = path.join(INSTALL_DIR, ".backup");
const CORE_FILES = ["index.js", "i18n_zh.js", "accounts.js", "client_widget.js", "token_stats.py", "package.json", "update.js"];
const WIN_FILES = ["launch-antigravity.vbs", "uninstall.ps1"];
const MAC_FILES = ["launch-mac.command", "uninstall.sh"];
const LINUX_FILES = ["uninstall.sh"];

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex").toLowerCase();
}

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
    const pkg = JSON.parse(fs.readFileSync(path.join(INSTALL_DIR, "package.json"), "utf8"));
    return pkg.version || "0.0.0";
  } catch (_) {
    return "0.0.0";
  }
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "antigravity-tokens-hud-cn-updater", Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(12000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.json();
}

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "antigravity-tokens-hud-cn-updater" },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

function parseChecksums(text) {
  const map = new Map();
  for (const line of String(text || "").split(/\r?\n/)) {
    const m = line.trim().match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
    if (m) map.set(m[2].trim(), m[1].toLowerCase());
  }
  return map;
}

function getFilesForPlatform() {
  if (process.platform === "win32") return [...CORE_FILES, ...WIN_FILES];
  if (process.platform === "darwin") return [...CORE_FILES, ...MAC_FILES];
  return [...CORE_FILES, ...LINUX_FILES];
}

function verifySyntax(stagingDir, files) {
  for (const f of files) {
    const p = path.join(stagingDir, f);
    if (!fs.existsSync(p)) continue;
    if (f.endsWith(".js")) {
      execFileSync(process.execPath, ["--check", p], { stdio: "pipe", timeout: 10000 });
    } else if (f.endsWith(".py")) {
      const py = process.platform === "win32" ? "python" : "python3";
      try {
        execFileSync(py, ["-m", "py_compile", p], { stdio: "pipe", timeout: 10000 });
      } catch (e) {
        throw new Error(`Python 语法检查失败 (${f}): ${e.message}`);
      }
    }
  }
}

function restartDaemon() {
  try {
    if (process.platform === "win32") {
      const ps = `Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*antigravity-tokens-hud*index.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
      execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { windowsHide: true, timeout: 6000 });
      const vbs = fs.existsSync(path.join(INSTALL_DIR, "launch-antigravity-cn.vbs"))
        ? path.join(INSTALL_DIR, "launch-antigravity-cn.vbs")
        : path.join(INSTALL_DIR, "launch-antigravity.vbs");
      if (fs.existsSync(vbs)) {
        const child = spawn("wscript.exe", [vbs, "/hud-only"], { detached: true, stdio: "ignore", windowsHide: true });
        child.unref();
      } else {
        const child = spawn(process.execPath, [path.join(INSTALL_DIR, "index.js")], { detached: true, stdio: "ignore", windowsHide: true });
        child.unref();
      }
    } else {
      try { execFileSync("pkill", ["-f", path.join(INSTALL_DIR, "index.js")], { stdio: "ignore" }); } catch (_) {}
      const plist = path.join(os.homedir(), "Library/LaunchAgents/com.whbasbl.antigravity-tokens-hud-cn.plist");
      if (process.platform === "darwin" && fs.existsSync(plist)) {
        try { execFileSync("launchctl", ["unload", plist], { stdio: "ignore" }); } catch (_) {}
        execFileSync("launchctl", ["load", plist], { stdio: "ignore" });
      } else {
        const child = spawn(process.execPath, [path.join(INSTALL_DIR, "index.js")], { detached: true, stdio: "ignore" });
        child.unref();
      }
    }
    return true;
  } catch (e) {
    console.warn(`自动重启后台提示：${e.message}（可重新双击桌面快捷方式生效）`);
    return false;
  }
}

function rollback() {
  if (!fs.existsSync(BACKUP_DIR)) {
    console.error("未找到可回滚的备份目录（.backup/）。");
    process.exit(1);
  }
  const files = fs.readdirSync(BACKUP_DIR).filter(f => fs.statSync(path.join(BACKUP_DIR, f)).isFile());
  if (files.length === 0) {
    console.error("备份目录为空，无法回滚。");
    process.exit(1);
  }
  for (const f of files) {
    fs.copyFileSync(path.join(BACKUP_DIR, f), path.join(INSTALL_DIR, f));
  }
  console.log(`已从 .backup/ 回滚 ${files.length} 个文件，当前版本：v${getLocalVersion()}`);
  restartDaemon();
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--rollback")) {
    rollback();
    return;
  }

  const checkOnly = args.includes("--check");
  const force = args.includes("--force");
  const tagIdx = args.indexOf("--tag");
  const requestedTag = tagIdx >= 0 ? args[tagIdx + 1] : null;

  const localVer = getLocalVersion();
  const apiUrl = requestedTag
    ? `https://api.github.com/repos/${REPO}/releases/tags/${encodeURIComponent(requestedTag)}`
    : `https://api.github.com/repos/${REPO}/releases/latest`;

  console.log(`当前版本：v${localVer}，正在检查 GitHub 最新 Release...`);
  const rel = await fetchJson(apiUrl);
  const tag = rel.tag_name;
  const remoteVer = String(tag || "").replace(/^v/i, "");
  if (!tag) throw new Error("未能从 GitHub Releases 获取版本标签。");

  const cmp = compareSemver(remoteVer, localVer);
  if (checkOnly) {
    if (cmp > 0) {
      console.log(`发现新版本：v${remoteVer}（当前 v${localVer}）`);
      console.log(`发布说明：${rel.html_url || `https://github.com/${REPO}/releases/tag/${tag}`}`);
      console.log(`执行更新：node "${path.join(INSTALL_DIR, "update.js")}"`);
    } else {
      console.log(`当前已是最新版本（v${localVer}）。`);
    }
    return;
  }

  if (cmp <= 0 && !force) {
    console.log(`当前已是最新版本（v${localVer}），无需更新（如需重装可加 --force）。`);
    return;
  }

  // Require checksums.txt asset from the GitHub Release for supply-chain integrity
  const checksumAsset = (rel.assets || []).find(a => a.name === "checksums.txt");
  if (!checksumAsset || !checksumAsset.browser_download_url) {
    throw new Error(`Release ${tag} 缺少 checksums.txt 校验文件，为保障安全已中止自动覆盖。请手动前往 ${rel.html_url} 下载。`);
  }

  console.log(`发现新版本 ${tag}，正在下载 checksums.txt 校验清单...`);
  const checksumBuf = await fetchBuffer(checksumAsset.browser_download_url);
  const checksums = parseChecksums(checksumBuf.toString("utf8"));
  if (checksums.size === 0) {
    throw new Error("checksums.txt 格式无效，已中止更新。");
  }

  const targetFiles = getFilesForPlatform().filter(f => checksums.has(f));
  if (!targetFiles.includes("client_widget.js") || !targetFiles.includes("index.js")) {
    throw new Error("checksums.txt 缺少核心文件哈希记录，已中止更新。");
  }

  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-hud-update-"));
  try {
    for (const f of targetFiles) {
      const rawUrl = `https://raw.githubusercontent.com/${REPO}/${encodeURIComponent(tag)}/${f}`;
      const buf = await fetchBuffer(rawUrl);
      const actual = sha256(buf);
      const expected = checksums.get(f);
      if (actual !== expected) {
        throw new Error(`SHA-256 校验失败 (${f})：\n  期望: ${expected}\n  实际: ${actual}`);
      }
      fs.writeFileSync(path.join(stagingDir, f), buf);
      console.log(`  [校验通过] ${f} (${actual.slice(0, 12)}...)`);
    }

    console.log("正在执行语法预检...");
    verifySyntax(stagingDir, targetFiles);

    // Backup current files before replacing
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    for (const f of targetFiles) {
      const curPath = path.join(INSTALL_DIR, f);
      if (fs.existsSync(curPath)) {
        fs.copyFileSync(curPath, path.join(BACKUP_DIR, f));
      }
    }

    // Apply verified files
    for (const f of targetFiles) {
      const dstPath = path.join(INSTALL_DIR, f);
      fs.copyFileSync(path.join(stagingDir, f), dstPath);
      if (process.platform !== "win32" && (f.endsWith(".sh") || f.endsWith(".command") || f === "index.js" || f === "accounts.js" || f === "token_stats.py" || f === "update.js")) {
        try { fs.chmodSync(dstPath, 0o755); } catch (_) {}
      }
    }

    // Keep macOS Desktop launcher in sync if present
    if (process.platform === "darwin" && targetFiles.includes("launch-mac.command")) {
      const desktopCmd = path.join(os.homedir(), "Desktop", "Antigravity (中文额度面板).command");
      if (fs.existsSync(desktopCmd)) {
        fs.copyFileSync(path.join(INSTALL_DIR, "launch-mac.command"), desktopCmd);
        try { fs.chmodSync(desktopCmd, 0o755); } catch (_) {}
      }
    }

    console.log(`已更新到 ${tag}（旧版备份已保存至 .backup/，随时可运行 --rollback 回滚）。`);
    restartDaemon();
    console.log("后台服务已重启，HUD 面板将在几秒内自动热刷新（无需重启 Antigravity）。");
  } finally {
    try { fs.rmSync(stagingDir, { recursive: true, force: true }); } catch (_) {}
  }
}

main().catch(err => {
  console.error(`更新失败：${err.message}`);
  process.exit(1);
});
