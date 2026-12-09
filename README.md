# Antigravity Tokens HUD 中文增强版

为 **Google Antigravity 2.0** 打造的轻量级纯中文侧栏实时监控面板（不修改官方 `app.asar` 文件），在左侧栏「设置」按钮上方实时展示：

- **当前登录账号**：彩色渐变展示账号昵称、邮箱与套餐徽章（如 `Pro` / `Ultra`），切号一目了然。
- **当前会话上下文**：实时读取本地会话 SQLite 数据库，显示当前模型名、上下文 Token 用量与占用百分比。
- **多模型额度监控**：同步官方设置中的全部模型分组（如 **Gemini 额度**、**Claude / GPT 额度**），完整显示 5 小时额度、每周额度与重置倒计时。
- **深浅主题自动适配**：自动检测客户端当前主题——浅色模式下为纯白底 + 纯黑不透明文字与进度条，深色模式下自动切换为深灰不透明卡片 + 亮色文字与进度条，账号均保持彩色渐变。
- **跨版本自适配**：
  - 侧栏挂载自动识别左侧栏底部纵向容器（`flex-col`），避免版本改版新增横向包裹层导致错位；
  - 额度读取支持 4 级自动降级（动态扫描 Redux Store 任意额度 slice → `retrieveUserQuotaSummary` → 模糊匹配 RPC → `listAvailableModels` 回退）；
  - 账号读取支持多级降级与句柄失效自动重扫；
  - 模型分组与窗口（5 小时 / 每日 / 每周）动态渲染，官方新增分组自动适配；
  - 后台服务通过系统 TCP 监听表 + 进程校验（Windows/macOS 校验 **Google LLC 数字签名**）自动发现合法 Antigravity 的调试端口，不盲扫固定端口；
  - 修改 `client_widget.js` 后自动检测文件更新时间并热重载，无需重启后台。
- **原生兼容 `antigravity-hans` 中文启动器**：Windows 安装脚本会自动检测本机是否装有 `antigravity-hans`，若存在则合并到桌面「Antigravity 中文」快捷方式，一键同时启用界面汉化与中文 Tokens HUD；且后台使用独立 `node.exe` 运行，不占用 `Antigravity.exe` 进程名，避免闪退冲突。

---

## 环境要求

- Google Antigravity 2.0 桌面客户端
- Node.js 18+（Windows 安装脚本可自动通过 `winget` 安装）
- Python 3.8+（用于只读解析本地会话 SQLite 数据库）

---

## 快速安装

### Windows（PowerShell 一键安装）

建议先查阅 [install.ps1](install.ps1) 后执行：

```powershell
irm https://raw.githubusercontent.com/whbasbl/antigravity-tokens-hud-cn/main/install.ps1 | iex
```

或手动克隆后安装：

```powershell
git clone https://github.com/whbasbl/antigravity-tokens-hud-cn.git
cd antigravity-tokens-hud-cn
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

**安装后使用方式：**
1. 完全退出当前运行的 Antigravity（包括右下角系统托盘图标）。
2. 双击桌面快捷方式打开即可生效：
   - 若本机装有 `antigravity-hans`：直接双击 **「Antigravity 中文」**（已自动合并一键启动）。
   - 若使用官方原版客户端：双击 **「Antigravity (Tokens HUD)」**。

### macOS / Linux

```bash
git clone https://github.com/whbasbl/antigravity-tokens-hud-cn.git
cd antigravity-tokens-hud-cn
bash ./install.sh
```

> macOS / Linux 启动客户端时建议显式绑定本机回环并使用随机高端口，例如：`--remote-debugging-address=127.0.0.1 --remote-debugging-port=59123`（避免使用固定的 `9222`）。

---

## 卸载方式

### Windows

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.antigravity-tokens-hud\uninstall.ps1"
```

卸载脚本会自动停止 HUD 后台进程、清理安装目录，并自动将「Antigravity 中文」快捷方式还原回原始 `antigravity-hans`（若曾合并）或移除「Antigravity (Tokens HUD)」快捷方式。

### macOS / Linux

```bash
bash ~/.antigravity-tokens-hud/uninstall.sh
```

---

## 隐私与安全说明

> [!WARNING]
> **重要安全风险提示（请在使用前务必了解）：**
> 本工具依赖 Chromium / Electron 的 `--remote-debugging-port`（Chrome DevTools Protocol，CDP）向客户端注入界面。**CDP 协议本身没有任何密码或 Token 认证机制**——只要客户端以调试端口模式运行，**本机同一操作系统用户下的任何软件**（包括潜在恶意程序）理论上都可以发现并连接该本地端口，进而在 Antigravity 渲染进程中执行任意 JS、读取已登录账号与当前界面内容、甚至操控客户端操作。
>
> - **不要在多人共用电脑、网吧或存在不可信软件的设备上使用本工具**；
> - 如对本地进程隔离有严格要求，或暂时不需要 HUD，请直接通过**官方原版快捷方式**启动 Antigravity（不开启调试端口，本工具也不会挂载）。

### 本项目已实施的防御加固（`v1.1.1+`）

尽管无法绕过 CDP 协议本身的无认证限制，但本工具在实现上尽量收敛了暴露面并阻止跨应用误注入与端口伪造窃取：

1. **严格回环绑定 + 随机高端口**：独立启动器强制附加 `--remote-debugging-address=127.0.0.1`（禁止非本机访问），并每次随机分配 `51000–61999` 高端口替代常见默认端口 `9222`。
2. **操作系统级进程与数字签名校验**（防误注入其他应用 / 防本地程序占端口窃取数据）：
   - 后台不再盲连 `9222` 等固定端口；
   - **Windows**：先查回环 TCP 监听表（`netstat`）与 `Win32_Process` 映射，确认监听端口归属 `Antigravity.exe` 且命令行匹配，并对可执行文件执行 `Get-AuthenticodeSignature` 校验，**仅信任具有有效 `Google LLC` 数字签名的进程**；
   - **macOS / Linux**：通过 `lsof` + `ps` 校验回环端口归属 Antigravity 进程（macOS 同步执行 `codesign --verify` 校验 `Google LLC` 签名）；
   - 每 15 秒周期性复核端口归属，若目标进程退出或端口被其他程序接管则立即断开。
3. **WebSocket 地址与零载荷页面身份探针**：
   - 严格校验 `webSocketDebuggerUrl` 仅指向已验证的 `ws://127.0.0.1:<port>/devtools/page/...`；
   - **在发送任何会话 Token 统计数据（`window.__AGY_DATA__`）之前**，先发送不携带任何数据的只读身份探针，确认目标页面确为 Antigravity 主界面（存在 `__TSR_ROUTER__` 及官方 DOM 特征）后才注入；其他窗口、Chrome 或非官方页面一律拒绝。
4. **纯本地只读、不改盘**：不联网上传任何数据，只读解析本地 `~/.gemini/antigravity/conversations/*.db`，全程不修改官方 `app.asar` 与客户端二进制文件。

---

## 致谢与协议

本项目基于 [myslithell/antigravity-tokens-hud](https://github.com/myslithell/antigravity-tokens-hud)（MIT License）二次开发并大幅增强，感谢原作者的开源贡献。

本项目同样以 [MIT License](LICENSE) 开源发布。
