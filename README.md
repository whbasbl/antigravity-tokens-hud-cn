<h1 align="center">Antigravity 中文一体化增强套件</h1>

<p align="center">
  <b>全界面零改包中文汉化 · 实时中文额度面板 · 本地加密多账号一键切换（单项目开箱即用）</b>
</p>

<p align="center">
  <a href="https://github.com/whbasbl/antigravity-tokens-hud-cn/releases"><img src="https://img.shields.io/github/v/release/whbasbl/antigravity-tokens-hud-cn?label=最新版本&color=2ea043" alt="最新版本" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/开源协议-MIT-0969da" alt="MIT 协议" /></a>
  <img src="https://img.shields.io/badge/支持平台-Windows%20%7C%20macOS%20%7C%20Linux-555" alt="支持平台" />
</p>

---

为 **Google Antigravity 2.0** 桌面客户端打造的**三合一纯中文增强套件**，**无需再额外部署其他汉化项目**，也**不修改官方安装文件（`app.asar`）**——一次安装即可同时获得：
1. **全界面零改包实时中文汉化**（支持在面板右上角 `中 / EN` 一键热切换，严格隔离代码与对话正文）；
2. **左侧栏常驻中文额度面板**（当前账号、对话上下文、Gemini / Claude / GPT 双窗口实时剩余额度）；
3. **本地加密多账号管理与切号**（Windows DPAPI / macOS 钥匙串 / Linux 密钥环加密存储）。

## 效果预览

![全界面中文汉化与侧栏实时额度面板总览](docs/images/x-card-1-overview.png)

![本地加密多账号管理与深浅双主题自动适配](docs/images/x-card-2-accounts-themes.png)

![三平台一键安装与安全校验速查卡](docs/images/x-card-3-install-guide.png)

<details>
<summary>点击展开文本版面板结构示意</summary>

```text
┌────────────────────────────────────┐
│ 你的昵称           [Pro] [中] [↻]  │  ← 彩色渐变文字 + 套餐 + 中/英热切 + 刷新
│ yourname@gmail.com        [账号(2)] │  ← 邮箱 + 本地加密多账号管理抽屉
├────────────────────────────────────┤
│ 上下文 · gemini-4-neon  28.8% (288k/1M)
│ ██████░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
├────────────────────────────────────┤
│ Gemini 额度                        │
│ 5 小时              60% (1小时23分) │
│ ████████████████████░░░░░░░░░░░░░░ │
│ 每周                12% (4天1小时)  │
│ ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
├────────────────────────────────────┤
│ Claude / GPT 额度                  │
│ 5 小时                        100% │
│ ██████████████████████████████████ │
│ 每周                50% (4天2小时)  │
│ █████████████████░░░░░░░░░░░░░░░░░ │
└────────────────────────────────────┘
  [ ⚙ 设置 ]
```

</details>

---

## 核心特色

- **内置全界面零改包中文汉化（单项目搞定，无需再装第三方汉化器）**：内置 1,640+ 条 MIT 精选中文 UI 词库与 25+ 动态句式规则（覆盖侧边栏、设置全分类、自动化、插件市场、对话工具栏、Swarm 协同及**左侧对话栏右键菜单**），通过 `MutationObserver` 实时翻译并严格隔离代码编辑区、文件查看器、用户输入与 AI 回复正文；点击面板右上角 **`中` / `EN`** 可零延迟热切中英文（若本机已自行运行外部 `antigravity-hans`，也会自动退让为互补补丁模式，互不冲突）。
- **顶部彩色渐变账号栏 + 本地加密多账号管理与切号**：一眼看清当前登录账号、邮箱和套餐；点击 **`账号(N)`** 按钮即可在面板内展开本地加密账号库（支持「保存当前账号」、自定义备注、置顶、删除、一键切换凭据及切号前回滚），也支持脱离界面直接通过 `node accounts.js` CLI 管理。全程零明文落盘（Windows DPAPI `CurrentUser` / macOS Keychain / Linux `secret-tool`），不新增任何本地 HTTP 监听端口。
- **实时会话上下文监控**：只读解析本机对话数据库，切换对话秒级更新当前模型与上下文占比。
- **全模型双窗口额度常驻 + 实时强制刷新**：同步展示 **Gemini 额度** 与 **Claude / GPT 额度** 的「5 小时」和「每周」剩余百分比及重置倒计时；检测到对话 Token 变动或切号时自动触发 `forceRefresh: true` 云端刷新（10 秒防抖），平时每 30 秒自动强制同步，面板右上角还提供 `↻` 按钮一键立即刷新（**无需打开设置页**也能保持准确）。
- **深浅主题自动适配**：自动跟随客户端浅色/深色主题——浅色模式呈现纯白底 + 纯黑不透明字体与进度条，深色模式自动切换暗底亮字，账号栏始终为彩色渐变。
- **跨版本自适配 + 安全更新提醒**：自动定位左侧栏纵向容器防排版错位、多级接口自动降级、后端新增模型组自动动态展示；后台每 6 小时检查一次新 Release 并在面板底部提醒（不静默自动执行远程代码），用户确认后一行命令即可带 SHA-256 与语法校验安全升级。

---

## 环境要求

- 已安装 **Google Antigravity 2.0** 桌面客户端
- **Node.js 18+**（Windows 一键安装脚本可自动通过 `winget` 安装）
- **Python 3.8+**（用于只读统计本地对话 Token，Windows 安装脚本同样可自动安装）

---

## 一键安装

### Windows（推荐）

打开 **PowerShell**，复制运行下面这行命令（建议先点开 [install.ps1](install.ps1) 浏览脚本内容）：

```powershell
irm https://raw.githubusercontent.com/whbasbl/antigravity-tokens-hud-cn/main/install.ps1 | iex
```

也可以先下载仓库再本地安装：

```powershell
git clone https://github.com/whbasbl/antigravity-tokens-hud-cn.git
cd antigravity-tokens-hud-cn
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

**安装完成后的使用步骤：**
1. **完全退出**当前运行的 Antigravity（包括右下角系统托盘图标里的退出）。
2. 双击桌面新建的 **「Antigravity 中文」** 快捷方式打开客户端（无需再安装任何其他汉化工具）。
3. 打开后稍等 2–3 秒，整个客户端界面即自动切换为简体中文，左侧栏「设置」按钮上方同时出现中文额度与多账号面板。

### macOS / Linux

一键安装（建议先查阅 [install.sh](install.sh)）：

```bash
curl -fsSL https://raw.githubusercontent.com/whbasbl/antigravity-tokens-hud-cn/main/install.sh | bash
```

或手动克隆后安装：

```bash
git clone https://github.com/whbasbl/antigravity-tokens-hud-cn.git
cd antigravity-tokens-hud-cn
bash ./install.sh
```

- **macOS 使用方式**：安装脚本会自动配置 LaunchAgent 后台自启（补齐完整 `PATH`），并在桌面生成一键启动器 **「Antigravity (中文额度面板).command」**。请先按 `Cmd+Q` 完全退出 Antigravity，再双击该桌面图标即可自动以 `127.0.0.1` + 随机高端口启动官方客户端并自动启用**全界面中文汉化 + 中文额度面板 + 多账号管理**（无需再安装 `antigravity-hans`，不修改 `Antigravity.app` 签名）。*(注：macOS 分支已完成代码加固与语法校验，欢迎在物理 Mac 上使用并提 Issue 反馈。)*
- **Linux 使用方式**：启动客户端时需附带本机调试端口参数，建议绑定 `127.0.0.1` 并使用随机高端口，例如：`--remote-debugging-address=127.0.0.1 --remote-debugging-port=59123`。

---

## 多账号管理与一键切号（本地加密存储）

内置了借鉴自 [BoyGR/antigravity-account-switcher](https://github.com/BoyGR/antigravity-account-switcher) 的**合规会话捕获式**多账号管理功能（**不内置任何第三方 OAuth 密钥，始终通过官方 Antigravity 客户端完成 Google 登录**），同时支持 **HUD 面板内嵌操作** 与 **命令行 CLI**：

### 在 HUD 面板中使用（推荐）

1. **保存第 1 个账号**：在官方客户端正常登录账号 A，点击 HUD 面板右上角 **`账号`** 展开抽屉，点击 **`+ 保存当前账号`**（凭据将以系统加密形式保存到本地）。
2. **保存更多账号**：在官方客户端内退出登录并登录账号 B，再次点击 **`账号`** → **`+ 保存当前账号`**。
3. **管理与一键切换**：
   - 支持为每个账号添加**自定义备注**（如“主力号”“备用 Pro”）、**置顶（★）**、查看**上次同步额度摘要**以及**删除**；
   - 点击目标账号的 **`切换`** → **`确认切换?`**，工具会先自动为当前登录账号做一份加密备份与回滚快照，再将目标账号凭据写入系统凭据库（`gemini:antigravity`）；
   - **安全重启生效**：本工具不会强杀正在生成回复的 Antigravity 进程，切号后会提示您**完全退出（含托盘图标）并重新打开 Antigravity** 即可生效；如需撤销，可随时点击 **`撤销回滚`** 恢复切号前的系统凭据。

### 独立命令行 CLI（无需启动 HUD 也能用）

```powershell
# Windows (PowerShell) —— macOS / Linux 将路径替换为 ~/.antigravity-tokens-hud/accounts.js
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" list
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" save yourname@gmail.com --label 主力号
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" switch another@gmail.com
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" label yourname@gmail.com 工作主力
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" pin yourname@gmail.com
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" rollback
node "$env:USERPROFILE\.antigravity-tokens-hud\accounts.js" delete old@gmail.com
```

### 凭据加密与隐私机制

- **零明文落盘**：`accounts.json` 仅存非敏感元数据（邮箱、昵称、套餐、备注、置顶、上次额度摘要）；实际 OAuth 凭据在 Windows 下以 **DPAPI (`CurrentUser`)** 加密存于 `~/.antigravity-tokens-hud/vault/*.dpapi`（仅当前 Windows 登录用户可解密），macOS 存于系统**钥匙串**（`antigravity-hud-vault`），Linux 存于 `secret-tool` 密钥环。
- **零新增监听端口 & 零凭据传入前端**：HUD 面板指令复用经过 Google 数字签名校验的既有 CDP 通道，原始凭据全程留在本地 Node 进程与操作系统凭据库之间，**绝不传给渲染层或 `window` 全局对象**。
- **卸载清理提示**：执行 `uninstall.ps1` / `uninstall.sh` 会一并移除本地加密备份库（不会影响 Antigravity 当前正在使用的系统登录态）。

---

## 检查更新与一键安全升级

当 GitHub 发布新版本时，HUD 面板底部会出现 **「发现新版 vX.X.X」** 提示（默认每 6 小时静默检查一次，**不会自动下载或执行代码**）。

点击面板上的 **「复制更新命令」**，或在终端执行以下对应命令即可安全升级（自动核对 Release 附带的 `checksums.txt` SHA-256 哈希与 JS/Python 语法，备份旧版至 `.backup/` 后原子替换并热刷新，无需重启 Antigravity）：

- **Windows（PowerShell）**：
  ```powershell
  node "$env:USERPROFILE\.antigravity-tokens-hud\update.js"
  ```
- **macOS / Linux**：
  ```bash
  node ~/.antigravity-tokens-hud/update.js
  ```
- **仅检查是否有新版本**：`node ~/.antigravity-tokens-hud/update.js --check`
- **一键回滚上一版本**：`node ~/.antigravity-tokens-hud/update.js --rollback`
- **关闭联网检查更新（纯离线模式）**：在 `~/.antigravity-tokens-hud/config.json` 中写入 `{"checkUpdates": false}` 即可完全不访问 GitHub。

---

## 一键卸载

### Windows

在 PowerShell 中运行：

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\.antigravity-tokens-hud\uninstall.ps1"
```

卸载脚本会自动停止后台进程、清理安装目录，并把桌面「Antigravity 中文」还原回原来的 `antigravity-hans`（或删除新建的 HUD 快捷方式），完全无残留。

### macOS / Linux

```bash
bash ~/.antigravity-tokens-hud/uninstall.sh
```

---

## 常见问题

**Q：会修改 Antigravity 官方安装文件或导致无法更新吗？**  
不会。本工具全程不改写 `app.asar` 或任何官方程序文件，官方正常自动更新即可。

**Q：还需要另外安装 `antigravity-hans` 吗？**  
不需要。从 `v1.3.0` 起本项目已完整内置零改包全界面中文汉化引擎（含 `中 / EN` 一键热切），新设备只需安装这一个项目即可。如果你本机此前已装过并仍在运行 `antigravity-hans`，内置引擎也会自动切换为互补模式，互不冲突。

**Q：上下文上限为什么显示 `1M`？**  
本地对话数据库只记录已用 Token，脚本默认按 `1M` 基准换算百分比；如果所用模型实际窗口不同，该百分比仅供参考。

---

## 隐私与安全说明

> [!WARNING]
> **重要安全风险提示（使用前请务必知晓）：**
> 本工具依赖 Chromium / Electron 的本地调试接口（`--remote-debugging-port`，即 CDP）向界面挂载面板。**CDP 协议本身没有任何密码或 Token 认证机制**——只要客户端以调试端口模式启动，**本机同一系统用户下的任何软件**（包括潜在恶意程序）理论上都可以连上该本地端口，在客户端内执行 JS、读取账号与界面信息或操控客户端。
>
> - **切勿在多人共用电脑、网吧或装有不可信软件的设备上使用**；
> - 如对本地进程隔离要求较高，或平时不需要额度面板，直接通过**官方原快捷方式**打开 Antigravity 即可（不开启调试端口，面板不会挂载）。

### 本工具已做的安全防护

虽然无法改变 CDP 协议本身无认证的限制，但工具在实现层尽力做到了以下加固：

1. **仅绑定本机回环 + 随机高端口**：独立启动器强制附加 `--remote-debugging-address=127.0.0.1`，并每次随机选用 `51000–61999` 高端口，避开常见默认端口 `9222`。
2. **系统级进程与 Google 官方数字签名校验**（防止误注入其他软件或被假冒进程窃取统计数据）：
   - 后台不盲扫固定端口，而是通过系统回环 TCP 监听表反查端口归属 PID 与命令行；
   - **Windows** 通过 `Get-AuthenticodeSignature`、**macOS** 通过 `codesign --verify` 严格校验进程可执行文件具备有效的 **`Google LLC` 官方数字签名**，每 15 秒复核一次，进程退出或端口被抢占立即断开。
3. **WebSocket 地址校验 + 零载荷页面身份探针**：
   - 只连接已验证的 `ws://127.0.0.1:<端口>/devtools/page/...` 且 `/json/version` 带有 `Antigravity/` 标识的目标；
   - 发送任何会话统计数据前，先发零载荷只读探针确认页面确为 Antigravity 主界面，绝不向 Chrome 或其他 Electron 应用泄露数据。
4. **核心功能纯本地、可选低频查更新**：账号、上下文与额度监控全程在本地运行，不上传任何用户或对话数据；仅在未关闭更新检查时每 6 小时向 `api.github.com`（或 `github.com`）发起一次只读最新版本查询，不自动下载或执行远程代码；如需严格零联网，可在 `config.json` 中配置 `{"checkUpdates": false}` 完全关闭。
5. **SHA-256 校验更新**：运行 `update.js` 手动升级时，强制按确切 Release Tag 拉取并核对 `checksums.txt` 的 SHA-256 哈希，未通过语法或哈希校验拒绝写入。

---

## 致谢与开源协议

- 实时侧栏 HUD 框架基于 [myslithell/antigravity-tokens-hud](https://github.com/myslithell/antigravity-tokens-hud)（MIT 协议）二次开发并深度中文化增强；
- 合规会话捕获与多账号切换设计借鉴自 [BoyGR/antigravity-account-switcher](https://github.com/BoyGR/antigravity-account-switcher)（MIT 协议）；
- 内置零改包运行时中文汉化引擎与精选中文 UI 词库借鉴并融合自 [guuguo/antigravity-zh-launcher](https://github.com/guuguo/antigravity-zh-launcher)（MIT 协议）与 [qqxpee/antigravity2-cn](https://github.com/qqxpee/antigravity2-cn)（MIT 协议）。

感谢上述原作者的开源工作。本项目以 [MIT License](LICENSE) 开源发布。
