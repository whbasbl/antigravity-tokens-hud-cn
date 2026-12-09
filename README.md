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
  - 后台服务自动探测 `DevToolsActivePort`、常用端口（含 `antigravity-hans` 的 `58321–58325` 及 `9222`）以及运行中客户端的 `--remote-debugging-port` 参数；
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

> macOS / Linux 启动客户端时需附带本地调试端口参数，例如：`--remote-debugging-port=9222`。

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

- **纯本地、零联网**：本工具不向任何外部服务器发送请求，仅以只读方式读取本地 `~/.gemini/antigravity/conversations/*.db`，并通过本机回环地址（`127.0.0.1`）的 Chrome DevTools Protocol（CDP）向界面注入展示组件。
- **不改官方安装文件**：全程不修改 `app.asar` 或客户端二进制文件。
- **本地调试端口提醒**：开启 `--remote-debugging-port` 后，本机其他进程也可访问该本地调试端口。如对本机隔离环境有严格要求，可直接使用官方原快捷方式启动（此时 HUD 不会注入）。

---

## 致谢与协议

本项目基于 [myslithell/antigravity-tokens-hud](https://github.com/myslithell/antigravity-tokens-hud)（MIT License）二次开发并大幅增强，感谢原作者的开源贡献。

本项目同样以 [MIT License](LICENSE) 开源发布。
