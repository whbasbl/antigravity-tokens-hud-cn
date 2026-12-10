#!/usr/bin/env node
"use strict";

/**
 * Antigravity Tokens HUD CN - Local Encrypted Account Vault & Switcher
 *
 * Inspired by BoyGR/antigravity-account-switcher (MIT License).
 * Captures the official Antigravity OS credential ("gemini:antigravity") as raw bytes,
 * stores per-account credentials encrypted via OS-native protection (Windows DPAPI CurrentUser /
 * macOS Keychain / Linux secret-tool), and never writes plaintext OAuth tokens to JSON or UI.
 */

const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const INSTALL_DIR = __dirname;
const ACCOUNTS_FILE = path.join(INSTALL_DIR, "accounts.json");
const VAULT_DIR = path.join(INSTALL_DIR, "vault");
const WIN_CRED_TARGET = "gemini:antigravity";
const MAC_SERVICE = "gemini";
const MAC_ACCOUNT = "antigravity";
const VAULT_SERVICE = "antigravity-hud-vault";
const ROLLBACK_SLOT = "__last_before_switch__";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function vaultKeyForEmail(email) {
  const norm = normalizeEmail(email);
  if (norm === ROLLBACK_SLOT) return "_last_before_switch";
  return crypto.createHash("sha256").update(norm).digest("hex").slice(0, 24);
}

function ensureVaultDir() {
  if (!fs.existsSync(VAULT_DIR)) {
    fs.mkdirSync(VAULT_DIR, { recursive: true, mode: 0o700 });
  }
}

function loadRegistry() {
  try {
    if (fs.existsSync(ACCOUNTS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ACCOUNTS_FILE, "utf8"));
      if (parsed && typeof parsed === "object" && parsed.accounts && typeof parsed.accounts === "object") {
        return parsed;
      }
    }
  } catch (_) {}
  return { version: 1, accounts: {} };
}

function saveRegistry(reg) {
  const tmp = ACCOUNTS_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(reg, null, 2), { encoding: "utf8", mode: 0o600 });
  fs.renameSync(tmp, ACCOUNTS_FILE);
}

// ============================================================================
// Windows DPAPI + Win32 Credential Manager Interop (Raw Bytes, Zero Plaintext)
// ============================================================================

const WIN_INTEROP_CS = `
using System;
using System.Runtime.InteropServices;

public class AgyHudCredInterop {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct CREDENTIAL {
        public int Flags;
        public int Type;
        public string TargetName;
        public string Comment;
        public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
        public int CredentialBlobSize;
        public IntPtr CredentialBlob;
        public int Persist;
        public int AttributeCount;
        public IntPtr Attributes;
        public string TargetAlias;
        public string UserName;
    }

    [DllImport("Advapi32.dll", SetLastError = true, EntryPoint = "CredReadW", CharSet = CharSet.Unicode)]
    public static extern bool CredRead(string target, int type, int reservedFlag, out IntPtr credentialPtr);

    [DllImport("Advapi32.dll", SetLastError = true, EntryPoint = "CredWriteW", CharSet = CharSet.Unicode)]
    public static extern bool CredWrite([In] ref CREDENTIAL credential, int flags);

    [DllImport("Advapi32.dll", SetLastError = true, EntryPoint = "CredFree")]
    public static extern void CredFree(IntPtr buffer);

    public static byte[] ReadRaw(string target, out string userName, out int persist) {
        userName = "antigravity";
        persist = 2;
        IntPtr ptr;
        if (!CredRead(target, 1, 0, out ptr)) return null;
        try {
            var c = (CREDENTIAL)Marshal.PtrToStructure(ptr, typeof(CREDENTIAL));
            if (!string.IsNullOrEmpty(c.UserName)) userName = c.UserName;
            if (c.Persist > 0) persist = c.Persist;
            if (c.CredentialBlobSize <= 0 || c.CredentialBlob == IntPtr.Zero) return new byte[0];
            byte[] buf = new byte[c.CredentialBlobSize];
            Marshal.Copy(c.CredentialBlob, buf, 0, c.CredentialBlobSize);
            return buf;
        } finally {
            CredFree(ptr);
        }
    }

    public static bool WriteRaw(string target, string userName, int persist, byte[] data) {
        IntPtr blob = IntPtr.Zero;
        try {
            if (data != null && data.Length > 0) {
                blob = Marshal.AllocHGlobal(data.Length);
                Marshal.Copy(data, 0, blob, data.Length);
            }
            var c = new CREDENTIAL();
            c.Type = 1;
            c.TargetName = target;
            c.UserName = string.IsNullOrEmpty(userName) ? "antigravity" : userName;
            c.CredentialBlobSize = data != null ? data.Length : 0;
            c.CredentialBlob = blob;
            c.Persist = persist > 0 ? persist : 2;
            return CredWrite(ref c, 0);
        } finally {
            if (blob != IntPtr.Zero) Marshal.FreeHGlobal(blob);
        }
    }
}
`;

function runWinPs(script) {
  const fullScript = `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)\n$OutputEncoding = [System.Text.UTF8Encoding]::new($false)\n${script}`;
  const encoded = Buffer.from(fullScript, "utf16le").toString("base64");
  const out = execFileSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-EncodedCommand", encoded],
    { encoding: "utf8", timeout: 12000, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }
  );
  return String(out || "").trim();
}

function winCaptureToVaultFile(dpapiFilePath) {
  const escapedPath = dpapiFilePath.replace(/'/g, "''");
  const escapedTmp = (dpapiFilePath + ".tmp").replace(/'/g, "''");
  const script = `
Add-Type -AssemblyName System.Security
Add-Type -TypeDefinition @'
${WIN_INTEROP_CS}
'@
$u = 'antigravity'
$p = 2
$raw = [AgyHudCredInterop]::ReadRaw('${WIN_CRED_TARGET}', [ref]$u, [ref]$p)
if ($null -eq $raw -or $raw.Length -eq 0) {
  [PSCustomObject]@{ ok = $false; error = '未在 Windows 凭据管理器中找到 gemini:antigravity，请先在官方客户端完成登录' } | ConvertTo-Json -Compress
  exit 0
}
$payload = [PSCustomObject]@{ userName = $u; persist = $p; blobBase64 = [Convert]::ToBase64String($raw) } | ConvertTo-Json -Compress
$plainBytes = [Text.Encoding]::UTF8.GetBytes($payload)
$protected = [System.Security.Cryptography.ProtectedData]::Protect($plainBytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
[IO.File]::WriteAllBytes('${escapedTmp}', $protected)
Move-Item -LiteralPath '${escapedTmp}' -Destination '${escapedPath}' -Force
[PSCustomObject]@{ ok = $true; size = $raw.Length } | ConvertTo-Json -Compress
`;
  return JSON.parse(runWinPs(script));
}

function winApplyFromVaultFile(dpapiFilePath) {
  const escapedPath = dpapiFilePath.replace(/'/g, "''");
  const script = `
Add-Type -AssemblyName System.Security
Add-Type -TypeDefinition @'
${WIN_INTEROP_CS}
'@
if (-not (Test-Path '${escapedPath}')) {
  [PSCustomObject]@{ ok = $false; error = '未找到该账号的加密凭据文件，请先登录该账号后点击「保存当前账号」' } | ConvertTo-Json -Compress
  exit 0
}
$protected = [IO.File]::ReadAllBytes('${escapedPath}')
$plainBytes = [System.Security.Cryptography.ProtectedData]::Unprotect($protected, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
$obj = [Text.Encoding]::UTF8.GetString($plainBytes) | ConvertFrom-Json
$raw = [Convert]::FromBase64String($obj.blobBase64)
$ok = [AgyHudCredInterop]::WriteRaw('${WIN_CRED_TARGET}', [string]$obj.userName, [int]$obj.persist, $raw)
if (-not $ok) {
  [PSCustomObject]@{ ok = $false; error = '写入 Windows 凭据管理器失败' } | ConvertTo-Json -Compress
  exit 0
}
[PSCustomObject]@{ ok = $true } | ConvertTo-Json -Compress
`;
  return JSON.parse(runWinPs(script));
}

// ============================================================================
// macOS Keychain & Linux secret-tool Vault Operations
// ============================================================================

function macCaptureToKeychain(slotKey) {
  let raw = "";
  try {
    raw = execFileSync("/usr/bin/security", ["find-generic-password", "-s", MAC_SERVICE, "-a", MAC_ACCOUNT, "-w"], {
      encoding: "utf8",
      timeout: 8000,
      stdio: ["ignore", "pipe", "pipe"]
    }).trim();
  } catch (_) {}
  if (!raw) return { ok: false, error: "未在 macOS 钥匙串中找到 Antigravity 凭据，请先在官方客户端完成登录并允许钥匙串访问" };
  execFileSync("/usr/bin/security", ["add-generic-password", "-U", "-s", VAULT_SERVICE, "-a", slotKey, "-w", raw], {
    timeout: 8000,
    stdio: ["ignore", "pipe", "pipe"]
  });
  return { ok: true, size: raw.length };
}

function macApplyFromKeychain(slotKey) {
  let raw = "";
  try {
    raw = execFileSync("/usr/bin/security", ["find-generic-password", "-s", VAULT_SERVICE, "-a", slotKey, "-w"], {
      encoding: "utf8",
      timeout: 8000,
      stdio: ["ignore", "pipe", "pipe"]
    }).trim();
  } catch (_) {}
  if (!raw) return { ok: false, error: "未在 macOS 钥匙串中找到该账号的备份凭据" };
  execFileSync("/usr/bin/security", ["add-generic-password", "-U", "-s", MAC_SERVICE, "-a", MAC_ACCOUNT, "-w", raw], {
    timeout: 8000,
    stdio: ["ignore", "pipe", "pipe"]
  });
  return { ok: true };
}

function macDeleteFromKeychain(slotKey) {
  try {
    execFileSync("/usr/bin/security", ["delete-generic-password", "-s", VAULT_SERVICE, "-a", slotKey], {
      timeout: 5000,
      stdio: ["ignore", "ignore", "ignore"]
    });
  } catch (_) {}
}

function linuxStandaloneTokenPath() {
  return path.join(os.homedir(), ".gemini", "jetski-standalone-oauth-token");
}

function linuxCaptureToVault(slotKey) {
  let raw = "";
  try {
    raw = execFileSync("secret-tool", ["lookup", "service", MAC_SERVICE, "username", MAC_ACCOUNT], {
      encoding: "utf8",
      timeout: 6000,
      stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (_) {}
  if (!raw && fs.existsSync(linuxStandaloneTokenPath())) {
    raw = fs.readFileSync(linuxStandaloneTokenPath(), "utf8");
  }
  if (!raw) return { ok: false, error: "未在 Linux 密钥环或本地令牌文件中找到 Antigravity 凭据" };
  try {
    execFileSync("secret-tool", ["store", `--label=Antigravity HUD Vault (${slotKey})`, "service", VAULT_SERVICE, "username", slotKey], {
      input: raw,
      encoding: "utf8",
      timeout: 6000,
      stdio: ["pipe", "ignore", "pipe"]
    });
    return { ok: true, size: raw.length };
  } catch (_) {
    ensureVaultDir();
    fs.writeFileSync(path.join(VAULT_DIR, `${slotKey}.token`), raw, { encoding: "utf8", mode: 0o600 });
    return { ok: true, size: raw.length };
  }
}

function linuxApplyFromVault(slotKey) {
  let raw = "";
  try {
    raw = execFileSync("secret-tool", ["lookup", "service", VAULT_SERVICE, "username", slotKey], {
      encoding: "utf8",
      timeout: 6000,
      stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (_) {}
  const fallbackFile = path.join(VAULT_DIR, `${slotKey}.token`);
  if (!raw && fs.existsSync(fallbackFile)) {
    raw = fs.readFileSync(fallbackFile, "utf8");
  }
  if (!raw) return { ok: false, error: "未找到该账号的备份凭据" };
  let wrote = false;
  try {
    execFileSync("secret-tool", ["store", "--label=Antigravity", "service", MAC_SERVICE, "username", MAC_ACCOUNT], {
      input: raw,
      encoding: "utf8",
      timeout: 6000,
      stdio: ["pipe", "ignore", "pipe"]
    });
    wrote = true;
  } catch (_) {}
  if (fs.existsSync(path.dirname(linuxStandaloneTokenPath())) && (!wrote || fs.existsSync(linuxStandaloneTokenPath()))) {
    fs.writeFileSync(linuxStandaloneTokenPath(), raw, { encoding: "utf8", mode: 0o600 });
    wrote = true;
  }
  return wrote ? { ok: true } : { ok: false, error: "写入 Linux 密钥环失败" };
}

function linuxDeleteFromVault(slotKey) {
  try {
    execFileSync("secret-tool", ["clear", "service", VAULT_SERVICE, "username", slotKey], {
      timeout: 5000,
      stdio: ["ignore", "ignore", "ignore"]
    });
  } catch (_) {}
  try { fs.unlinkSync(path.join(VAULT_DIR, `${slotKey}.token`)); } catch (_) {}
}

// ============================================================================
// Unified Cross-Platform Vault Facade
// ============================================================================

function isVaultSupported() {
  return process.platform === "win32" || process.platform === "darwin" || process.platform === "linux";
}

function hasVaultBlob(email) {
  const key = vaultKeyForEmail(email);
  if (process.platform === "win32") {
    return fs.existsSync(path.join(VAULT_DIR, `${key}.dpapi`));
  }
  if (process.platform === "darwin") {
    try {
      execFileSync("/usr/bin/security", ["find-generic-password", "-s", VAULT_SERVICE, "-a", key], {
        timeout: 4000,
        stdio: ["ignore", "ignore", "ignore"]
      });
      return true;
    } catch (_) {
      return false;
    }
  }
  if (fs.existsSync(path.join(VAULT_DIR, `${key}.token`))) return true;
  try {
    const out = execFileSync("secret-tool", ["lookup", "service", VAULT_SERVICE, "username", key], {
      encoding: "utf8",
      timeout: 4000,
      stdio: ["ignore", "pipe", "ignore"]
    });
    return Boolean(out);
  } catch (_) {
    return false;
  }
}

function captureActiveCredentialToSlot(slotEmail) {
  const key = vaultKeyForEmail(slotEmail);
  try {
    if (process.platform === "win32") {
      ensureVaultDir();
      return winCaptureToVaultFile(path.join(VAULT_DIR, `${key}.dpapi`));
    }
    if (process.platform === "darwin") {
      return macCaptureToKeychain(key);
    }
    if (process.platform === "linux") {
      return linuxCaptureToVault(key);
    }
    return { ok: false, error: "当前操作系统不支持本地加密凭据库" };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

function applyVaultSlotToSystem(slotEmail) {
  const key = vaultKeyForEmail(slotEmail);
  try {
    if (process.platform === "win32") {
      return winApplyFromVaultFile(path.join(VAULT_DIR, `${key}.dpapi`));
    }
    if (process.platform === "darwin") {
      return macApplyFromKeychain(key);
    }
    if (process.platform === "linux") {
      return linuxApplyFromVault(key);
    }
    return { ok: false, error: "当前操作系统不支持本地加密凭据库" };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

function deleteVaultSlot(slotEmail) {
  const key = vaultKeyForEmail(slotEmail);
  if (process.platform === "win32") {
    try { fs.unlinkSync(path.join(VAULT_DIR, `${key}.dpapi`)); } catch (_) {}
  } else if (process.platform === "darwin") {
    macDeleteFromKeychain(key);
  } else if (process.platform === "linux") {
    linuxDeleteFromVault(key);
  }
}

// ============================================================================
// High-Level Account Registry & Switching API (Safe Non-Sensitive Output Only)
// ============================================================================

function sanitizeAccountRecord(rec) {
  return {
    email: rec.email,
    name: rec.name || "",
    tier: rec.tier || "",
    label: rec.label || "",
    pinned: Boolean(rec.pinned),
    hasVault: Boolean(rec.hasVault),
    lastQuota: rec.lastQuota || null,
    savedAt: rec.savedAt || null,
    updatedAt: rec.updatedAt || null
  };
}

function listAccounts() {
  const reg = loadRegistry();
  const list = Object.values(reg.accounts || {}).map(rec => {
    const clean = sanitizeAccountRecord(rec);
    if (process.platform === "win32") {
      clean.hasVault = hasVaultBlob(clean.email);
    }
    return clean;
  });
  list.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
  });
  return list;
}

function saveCurrentAccount(meta = {}) {
  const email = normalizeEmail(meta.email);
  if (!email || !email.includes("@")) {
    return { ok: false, error: "未能获取有效的当前登录邮箱" };
  }
  const cap = captureActiveCredentialToSlot(email);
  if (!cap.ok) return cap;

  const reg = loadRegistry();
  const prev = reg.accounts[email] || {};
  const now = new Date().toISOString();
  reg.accounts[email] = {
    email,
    name: typeof meta.name === "string" && meta.name.trim() ? meta.name.trim() : (prev.name || ""),
    tier: typeof meta.tier === "string" && meta.tier.trim() ? meta.tier.trim() : (prev.tier || ""),
    label: typeof meta.label === "string" ? meta.label.trim().slice(0, 32) : (prev.label || ""),
    pinned: typeof meta.pinned === "boolean" ? meta.pinned : Boolean(prev.pinned),
    hasVault: true,
    lastQuota: meta.lastQuota || prev.lastQuota || null,
    savedAt: prev.savedAt || now,
    updatedAt: now
  };
  saveRegistry(reg);
  return {
    ok: true,
    account: sanitizeAccountRecord(reg.accounts[email]),
    message: `已加密保存账号 ${email}`
  };
}

function syncActiveAccountMeta(meta = {}) {
  const email = normalizeEmail(meta.email);
  if (!email) return false;
  const reg = loadRegistry();
  const rec = reg.accounts[email];
  if (!rec) return false;
  let changed = false;
  if (meta.name && meta.name !== rec.name) { rec.name = meta.name; changed = true; }
  if (meta.tier && meta.tier !== rec.tier) { rec.tier = meta.tier; changed = true; }
  if (meta.lastQuota) {
    const prevStr = JSON.stringify(rec.lastQuota || null);
    const nextStr = JSON.stringify(meta.lastQuota);
    if (prevStr !== nextStr) {
      rec.lastQuota = meta.lastQuota;
      changed = true;
    }
  }
  if (changed) {
    rec.updatedAt = new Date().toISOString();
    saveRegistry(reg);
  }
  return changed;
}

function updateAccountMeta(emailRaw, patch = {}) {
  const email = normalizeEmail(emailRaw);
  const reg = loadRegistry();
  const rec = reg.accounts[email];
  if (!rec) return { ok: false, error: `未找到已保存账号 ${email}` };
  if (typeof patch.label === "string") rec.label = patch.label.trim().slice(0, 32);
  if (typeof patch.pinned === "boolean") rec.pinned = patch.pinned;
  rec.updatedAt = new Date().toISOString();
  saveRegistry(reg);
  return { ok: true, account: sanitizeAccountRecord(rec), message: "已更新账号信息" };
}

function deleteAccount(emailRaw) {
  const email = normalizeEmail(emailRaw);
  const reg = loadRegistry();
  if (!reg.accounts[email]) return { ok: false, error: `未找到已保存账号 ${email}` };
  delete reg.accounts[email];
  saveRegistry(reg);
  deleteVaultSlot(email);
  return { ok: true, message: `已删除账号 ${email} 及其加密凭据` };
}

function switchAccount(targetEmailRaw, currentMeta = {}) {
  const targetEmail = normalizeEmail(targetEmailRaw);
  const reg = loadRegistry();
  const targetRec = reg.accounts[targetEmail];
  if (!targetRec) {
    return { ok: false, error: `未在账号库中找到 ${targetEmail}，请先登录该账号并保存` };
  }
  if (!hasVaultBlob(targetEmail)) {
    return { ok: false, error: `${targetEmail} 缺少加密凭据，请先登录该账号重新保存` };
  }

  // 1. Always save a rollback snapshot of current OS credential before overwriting
  captureActiveCredentialToSlot(ROLLBACK_SLOT);

  // 2. Safeguard: if current active account is known and different, auto-capture its credential
  //    so the user never loses the account they are switching away from
  const currentEmail = normalizeEmail(currentMeta.email);
  if (currentEmail && currentEmail !== targetEmail && currentEmail.includes("@")) {
    saveCurrentAccount(currentMeta);
  }

  // 3. Apply target credential to OS Credential Manager / Keychain
  const applied = applyVaultSlotToSystem(targetEmail);
  if (!applied.ok) return applied;

  // Refresh registry timestamp
  const freshReg = loadRegistry();
  if (freshReg.accounts[targetEmail]) {
    freshReg.accounts[targetEmail].updatedAt = new Date().toISOString();
    saveRegistry(freshReg);
  }

  return {
    ok: true,
    targetEmail,
    requiresRestart: true,
    message: `已写入 ${targetEmail} 凭据，请完全退出并重新打开 Antigravity 生效`
  };
}

function hasRollbackSnapshot() {
  return hasVaultBlob(ROLLBACK_SLOT);
}

function rollbackLastSwitch() {
  if (!hasVaultBlob(ROLLBACK_SLOT)) {
    return { ok: false, error: "未找到可回滚的切号前凭据快照" };
  }
  const applied = applyVaultSlotToSystem(ROLLBACK_SLOT);
  if (!applied.ok) return applied;
  return {
    ok: true,
    requiresRestart: true,
    message: "已还原切号前的系统凭据，请完全退出并重新打开 Antigravity 生效"
  };
}

module.exports = {
  isVaultSupported,
  hasRollbackSnapshot,
  listAccounts,
  saveCurrentAccount,
  syncActiveAccountMeta,
  updateAccountMeta,
  deleteAccount,
  switchAccount,
  rollbackLastSwitch
};

// ============================================================================
// Standalone CLI (works even without CDP / HUD running)
// ============================================================================

if (require.main === module) {
  const args = process.argv.slice(2);
  const cmd = (args[0] || "list").toLowerCase();

  function getFlag(name) {
    const i = args.indexOf(name);
    return i >= 0 && i + 1 < args.length ? args[i + 1] : undefined;
  }

  function printHelp() {
    console.log("Antigravity 中文额度面板 - 本地加密账号管理 CLI");
    console.log("用法：");
    console.log("  node accounts.js list                                      查看已保存账号");
    console.log("  node accounts.js save <email> [--name 昵称] [--label 备注]   加密保存当前登录账号");
    console.log("  node accounts.js switch <email>                            切换系统凭据至目标账号（需重启客户端）");
    console.log("  node accounts.js label <email> <备注>                      修改账号备注");
    console.log("  node accounts.js pin <email> / unpin <email>               置顶/取消置顶");
    console.log("  node accounts.js delete <email>                            删除账号及加密凭据");
    console.log("  node accounts.js rollback                                  还原上一次切号前的系统凭据");
  }

  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    printHelp();
  } else if (cmd === "list") {
    const list = listAccounts();
    if (args.includes("--json")) {
      console.log(JSON.stringify(list, null, 2));
    } else if (list.length === 0) {
      console.log("暂无已保存账号。可在 HUD 面板点击「账号 -> 保存当前账号」，或运行：node accounts.js save <你的邮箱>");
    } else {
      console.log(`已保存 ${list.length} 个账号（凭据均经系统加密存储）：`);
      for (const a of list) {
        const pin = a.pinned ? "[置顶] " : "";
        const lbl = a.label ? ` (${a.label})` : "";
        const tier = a.tier ? ` · ${a.tier}` : "";
        const q = a.lastQuota ? ` | 上次额度: ${a.lastQuota.summary || ""}` : "";
        console.log(`  - ${pin}${a.email}${lbl}${tier} [${a.hasVault ? "凭据就绪" : "缺凭据"}]${q}`);
      }
    }
  } else if (cmd === "save") {
    const email = args[1];
    const res = saveCurrentAccount({
      email,
      name: getFlag("--name"),
      tier: getFlag("--tier"),
      label: getFlag("--label")
    });
    if (!res.ok) { console.error("保存失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else if (cmd === "switch") {
    const email = args[1];
    const res = switchAccount(email, { email: getFlag("--current") });
    if (!res.ok) { console.error("切换失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else if (cmd === "label") {
    const res = updateAccountMeta(args[1], { label: args.slice(2).join(" ") });
    if (!res.ok) { console.error("修改失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else if (cmd === "pin" || cmd === "unpin") {
    const res = updateAccountMeta(args[1], { pinned: cmd === "pin" });
    if (!res.ok) { console.error("操作失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else if (cmd === "delete" || cmd === "rm") {
    const res = deleteAccount(args[1]);
    if (!res.ok) { console.error("删除失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else if (cmd === "rollback") {
    const res = rollbackLastSwitch();
    if (!res.ok) { console.error("回滚失败：", res.error); process.exit(1); }
    console.log(res.message);
  } else {
    printHelp();
    process.exit(1);
  }
}
