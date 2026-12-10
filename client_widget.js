(() => {
  const SETTINGS_LABELS = ["Settings", "设置", "設定", "設置"];

  // Supplementary zh-CN patch for Settings tabs (Appearance / Models / Environments)
  // Scoped strictly to [role="dialog"] and active only when Chinese UI is detected.
  const SETTINGS_ZH_MAP = {
    // 通用设置
    "Search settings": "搜索设置",
    "Delete All Data": "删除全部数据",
    // 外观 (Appearance)
    "Font size": "字体大小",
    "Seasonal touches": "节日彩蛋",
    "Small holiday details through Jan 1": "元旦前展示的小节日装饰细节",
    "Agent emotes": "智能体表情动效",
    "Play hover and status emotes on agent avatars": "在智能体头像上播放悬停与状态表情动效",
    // 模型 (Models)
    "Upgrade to AI Ultra": "升级至 AI Ultra",
    "Model Credits": "模型积分",
    "Orchestrator Settings": "编排器设置",
    "Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.":
      "选择编排器使用的模型。更强的大模型负责规划、更快更省的模型负责执行，可用更少 Token 获得高质量结果。",
    "Model selection": "模型选择",
    "Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.":
      "默认使用服务端托管路由与编排器额度；自定义可为编排与执行分别指定模型。",
    "Orchestrator Model": "编排器模型",
    "Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.":
      "负责规划任务、制定设计决策并审查结果。建议选择旗舰模型；也可在模型菜单的 Orchestrator 行按对话单独指定。",
    "Executor Model": "执行器模型",
    "Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.":
      "负责落实计划：搜索、编辑、构建与测试。建议选择更快、更经济的模型。",
    "API Keys": "API 密钥",
    "your Google AI Studio key": "您的 Google AI Studio 密钥",
    "to use Gemini models at API pricing for chats on this computer.":
      "以按 API 价格在此电脑的对话中使用 Gemini 模型。",
    "Gemini API Key": "Gemini API 密钥",
    "Enter API key": "输入 API 密钥",
    // 环境 (Environments)
    "Configure global network secrets and environment variables for your remote environments.":
      "为远程环境配置全局网络密钥与环境变量。",
    "Network secrets": "网络密钥",
    "+ Add secret": "+ 添加密钥",
    "Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.":
      "不会暴露给环境内部代码，仅由代理在向允许的主机发起请求时自动注入。",
    "No global network secrets saved yet.": "尚未保存任何全局网络密钥。",
    "No network secrets saved for this project yet.": "该项目尚未保存任何网络密钥。",
    "Environment variables": "环境变量",
    "+ Add variable": "+ 添加变量",
    "Available directly inside your environment. Code running in the environment can read these values.":
      "在环境内部直接可用，环境中运行的代码可以读取这些变量值。",
    "No global environment variables saved yet.": "尚未保存任何全局环境变量。",
    "No environment variables saved for this project yet.": "该项目尚未保存任何环境变量。",
    "Add Network Secret": "添加网络密钥",
    "Add Environment Variable": "添加环境变量",
    "Allowed hosts": "允许的主机",
    "At least one host is required (comma-separated). Leaving this empty does not allow all hosts.":
      "至少需要填写一个主机名（英文逗号分隔）。留空不会放行所有主机。",
    "Header name": "请求头名称",
    "Cookie name": "Cookie 名称",
    "Query param": "查询参数名",
    // 自动化 (Automations / sidecars-view)
    "Connect an account so the agent can run automations while you're offline.":
      "连接账号后，智能体即可在您离线时运行自动化任务。",
    "Refreshing credentials...": "正在刷新凭据...",
    "Connect": "连接",
    "Set up or change a remote automation in chat": "在对话中创建或修改远程自动化",
    "Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.":
      "描述需要执行的任务与时间——智能体会补充询问细节并为您配置定时计划。",
    "Set up in chat": "在对话中配置",
    "No automations yet": "暂无自动化任务",
    "Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.":
      "按定时计划自动运行提示词（例如每天早上汇总昨天的改动），运行记录会显示在这里。",
    "Sidecar feature is not available.": "当前不可用自动化功能。",
    // 左侧对话栏及通用右键菜单 (Context Menu)
    "Rename": "重命名",
    "Pin": "置顶",
    "Unpin": "取消置顶",
    "Pin This Conversation": "置顶此对话",
    "Unpin This Conversation": "取消置顶此对话",
    "Pin Entire Project": "置顶整个项目",
    "Unpin Project": "取消置顶项目",
    "Pin Entire Workspace": "置顶整个工作区",
    "Unpin Workspace": "取消置顶工作区",
    "Mark Read": "标为已读",
    "Mark Unread": "标为未读",
    "Mark as Read": "标为已读",
    "Mark as Unread": "标为未读",
    "Move to Group": "移至分组",
    "New Group": "新建分组",
    "Remove from Group": "移出分组",
    "Move to Project": "移至项目",
    "Move to Workspace": "移至工作区",
    "Copy": "复制",
    "Cut": "剪切",
    "Paste": "粘贴",
    "Select All": "全选",
    "Conversation Name": "对话名称",
    "Conversation ID": "对话 ID",
    "Workspace Name": "工作区名称",
    "Worktree Name": "工作树名称",
    "Project Name": "项目名称",
    "Fork": "分支到新对话",
    "Split": "分屏显示",
    "Split Right": "向右分屏",
    "Split Down": "向下分屏",
    "Replace with New": "替换为新对话",
    "Remove from Split": "移出分屏",
    "Share": "分享",
    "View Debug": "查看调试信息",
    "Stop": "停止",
    "Archive": "归档",
    "Restore": "还原",
    "Delete": "删除",
    "Delete Permanently": "永久删除",
    "Resolve": "标记已解决",
    "Return to Inbox": "移回收件箱",
    "Wake now": "立即唤醒",
    "Snooze": "稍后提醒",
    "Telemetry": "遥测统计",
    "Open in Tab": "在标签页中打开",
    "Open in New Tab": "在新标签页中打开",
    "Open in New Window": "在新窗口中打开",
    "Open in Side Panel": "在侧边面板打开",
    "Open in Built-in Browser": "在内置浏览器打开",
    "Open in External Browser": "在外部浏览器打开",
    "Open Image in New Tab": "在新标签页打开图片",
    "Copy Link": "复制链接",
    "Copy Link Address": "复制链接地址",
    "Copy Image": "复制图片",
    "Copy Path": "复制路径"
  };

  const SETTINGS_ZH_PATTERNS = [
    [
      /^Connect an account for (.+?) so the agent can run automations while you're offline\.$/,
      "连接 $1 账号后，智能体即可在您离线时运行自动化任务。"
    ],
    [
      /^No automations match [“"](.+?)[”"]\.$/,
      "没有匹配“$1”的自动化任务。"
    ]
  ];

  function translateZhText(normalized) {
    if (SETTINGS_ZH_MAP[normalized]) return SETTINGS_ZH_MAP[normalized];
    for (const [re, tpl] of SETTINGS_ZH_PATTERNS) {
      if (re.test(normalized)) return normalized.replace(re, tpl);
    }
    return null;
  }

  function isChineseUiActive() {
    if (window.__antigravityZhPatchInstalled) return true;
    try {
      const sb = findSettingsButton();
      if (sb && /设置|設定|設置/.test(sb.textContent || "")) return true;
    } catch (_) {}
    return false;
  }

  function enableDomContextMenuForZh() {
    if (!isChineseUiActive()) return;
    try {
      const startEl = findSettingsButton() || document.querySelector("button");
      if (!startEl) return;
      const fk = Object.keys(startEl).find(k => k.startsWith("__reactFiber"));
      if (!fk) return;
      let cur = startEl[fk];
      while (cur) {
        let dep = cur.dependencies && cur.dependencies.firstContext;
        while (dep) {
          const v = dep.memoizedValue;
          if (v && typeof v.get === "function") {
            try {
              const cfg = v.get("contextMenuSystem");
              if (cfg && typeof cfg === "object" && cfg.useNativeMenu === true && !Object.isFrozen(cfg)) {
                cfg.useNativeMenu = false;
                return;
              }
            } catch (_) {}
          }
          dep = dep.next;
        }
        cur = cur.return;
      }
    } catch (_) {}
  }

  const ZH_PATCH_SELECTOR =
    '[role="dialog"], [data-testid="sidecars-view"], [role="menu"], [data-radix-menu-content], [data-radix-popper-content-wrapper]';

  function applySettingsZhPatch() {
    if (!isChineseUiActive()) return;
    enableDomContextMenuForZh();
    const roots = document.querySelectorAll(ZH_PATCH_SELECTOR);
    if (!roots.length) return;
    for (const root of roots) {
      if (root.closest("#antigravity-token-widget")) continue;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const raw = node.nodeValue;
        if (!raw || !/[A-Za-z]/.test(raw)) continue;
        const normalized = raw.replace(/\s+/g, " ").trim();
        const mapped = translateZhText(normalized);
        if (mapped) {
          const lead = /^\s/.test(raw) ? " " : "";
          const trail = /\s$/.test(raw) ? " " : "";
          node.nodeValue = lead + mapped + trail;
        }
      }
      for (const el of root.querySelectorAll("input[placeholder], textarea[placeholder]")) {
        const ph = el.getAttribute("placeholder");
        const mapped = ph ? translateZhText(ph.trim()) : null;
        if (mapped) el.setAttribute("placeholder", mapped);
      }
    }
  }

  function getActiveConvId() {
    try {
      // 1. TanStack Router state
      if (window.__TSR_ROUTER__?.state) {
        const matches = window.__TSR_ROUTER__.state.matches || [];
        for (let i = matches.length - 1; i >= 0; i--) {
          const cid = matches[i]?.params?.cascadeId || matches[i]?.params?.conversationId;
          if (cid) return cid;
        }
        const pathname = window.__TSR_ROUTER__.state.location?.pathname || "";
        const parts = pathname.split("/");
        const idx = parts.indexOf("c");
        if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
      }

      // 2. Main chat view container in DOM
      const mainChat = document.querySelector('div:not([data-testid="conversation-row-sidebar"])[data-cascade-id]');
      if (mainChat) {
        const id = mainChat.getAttribute("data-cascade-id");
        if (id) return id;
      }

      // 3. Currently selected row in sidebar
      const selRow =
        document.querySelector('[data-selected="true"][data-cascade-id]') ||
        document.querySelector('[data-selected="true"]');
      if (selRow) {
        const id = selRow.getAttribute("data-cascade-id");
        if (id) return id;
      }

      // 4. URL pathname (/c/<id>)
      const parts = window.location.pathname.split("/");
      const idx = parts.indexOf("c");
      if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];

      // 5. Fallback: any element with data-cascade-id
      const anyChat = document.querySelector("[data-cascade-id]");
      if (anyChat) {
        const id = anyChat.getAttribute("data-cascade-id");
        if (id) return id;
      }
    } catch (_) {}
    return null;
  }

  function getActiveModelName() {
    try {
      const modelRe = /(Gemini\s+[\d.]+\s+[A-Za-z0-9-]+|Claude\s+[A-Za-z0-9.\s-]+|GPT[-\s][\w.-]+|Orchestrator\s*\([^)]+\)|DeepSeek[\w\s.-]*|o[1-9][-\w]*)/i;
      const btns = Array.from(document.querySelectorAll('button, [role="button"]')).filter(b => {
        const txt = (b.innerText || b.textContent || "").trim();
        if (!txt || txt.length > 80 || !modelRe.test(txt)) return false;
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      // Prefer composer model selector in main area (right of sidebar, lower half)
      const scored = btns
        .map(b => {
          const r = b.getBoundingClientRect();
          let score = 0;
          if (r.left > 260) score += 2;
          if (r.top > window.innerHeight * 0.45) score += 2;
          return { b, score };
        })
        .sort((a, b) => b.score - a.score);
      const picked = scored[0]?.b;
      if (picked) {
        const txt = (picked.innerText || picked.textContent || "").replace(/\s+/g, " ").trim();
        const m = txt.match(modelRe);
        if (m) {
          return m[1]
            .replace(/\s+(Extra\s+High|XHigh|High|Medium|Low|Fast|Thinking)$/i, "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-");
        }
        return txt.split(" ")[0].toLowerCase();
      }
    } catch (_) {}
    return "当前会话";
  }

  function fmtK(n) {
    if (!n || n <= 0) return "0";
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "k";
    return String(n);
  }

  function formatResetTime(seconds) {
    if (!seconds) return "";
    const sec = parseInt(String(seconds), 10);
    if (isNaN(sec)) return "";
    const diff = sec - Math.floor(Date.now() / 1000);
    if (diff <= 0) return "即将重置";
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    if (days > 0) return `${days}天${hours}小时`;
    if (hours > 0) return `${hours}小时${mins}分`;
    return `${mins}分钟`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseRgbLuminance(colorStr) {
    if (!colorStr || typeof colorStr !== "string") return null;
    const m = colorStr.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (alpha <= 0.05) return null;
    return 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
  }

  function detectThemePalette(refEl) {
    let isDark = false;
    try {
      let el = refEl;
      let lum = null;
      for (let i = 0; i < 8 && el && lum == null; i++) {
        lum = parseRgbLuminance(getComputedStyle(el).backgroundColor);
        el = el.parentElement;
      }
      if (lum == null) lum = parseRgbLuminance(getComputedStyle(document.body).backgroundColor);
      if (lum == null) lum = parseRgbLuminance(getComputedStyle(document.documentElement).backgroundColor);
      if (lum != null) {
        isDark = lum < 128;
      } else {
        isDark =
          document.documentElement.classList.contains("dark") ||
          window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ||
          false;
      }
    } catch (_) {}

    if (isDark) {
      return {
        mode: "dark",
        bg: "#18181b",
        border: "#3f3f46",
        borderHover: "#a1a1aa",
        dividerStrong: "#3f3f46",
        dividerSoft: "#27272a",
        text: "#f4f4f5",
        barFill: "#f4f4f5",
        barTrack: "#3f3f46",
        badgeBg: "#27272a",
        badgeBorder: "#71717a",
        badgeText: "#f4f4f5",
        gradient:
          "background: linear-gradient(90deg, #fb7185, #fb923c, #34d399, #60a5fa, #c084fc); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent;"
      };
    }

    return {
      mode: "light",
      bg: "#ffffff",
      border: "#d4d4d8",
      borderHover: "#000000",
      dividerStrong: "#d4d4d8",
      dividerSoft: "#e4e4e7",
      text: "#000000",
      barFill: "#000000",
      barTrack: "#d4d4d8",
      badgeBg: "#e4e4e7",
      badgeBorder: "#000000",
      badgeText: "#000000",
      gradient:
        "background: linear-gradient(90deg, #e11d48, #ea580c, #059669, #2563eb, #7c3aed); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent;"
    };
  }

  function findSettingsButton() {
    const candidates = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
      if (el.closest("#antigravity-token-widget")) return false;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || r.left > 360) return false;
      const label = [
        el.innerText || "",
        el.textContent || "",
        el.getAttribute("aria-label") || "",
        el.getAttribute("title") || ""
      ].join(" ");
      return SETTINGS_LABELS.some(k => label.includes(k));
    });
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
    return candidates[0];
  }

  function findVerticalMountTarget(settingsBtn) {
    let anchor = settingsBtn;
    let parent = settingsBtn.parentElement;
    for (let i = 0; i < 6 && parent; i++) {
      const cs = getComputedStyle(parent);
      const aRect = anchor.getBoundingClientRect();
      const pRect = parent.getBoundingClientRect();
      const isVerticalFlex = cs.display.includes("flex") && cs.flexDirection === "column";
      const isBlockContainer = (cs.display === "block" || cs.display === "grid") && pRect.width >= 180;
      if ((isVerticalFlex || isBlockContainer) && aRect.height < 220 && pRect.width >= 180) {
        return { mountParent: parent, mountAnchor: anchor };
      }
      if (parent.getBoundingClientRect().height > window.innerHeight * 0.7) break;
      anchor = parent;
      parent = parent.parentElement;
    }
    return { mountParent: settingsBtn.parentElement, mountAnchor: settingsBtn };
  }

  // --- Multi-tier React Fiber / Redux handle discovery ---
  let cachedHandles = { userClient: null, quotaClient: null, reduxStore: null, ts: 0 };

  function resetHandles() {
    cachedHandles = { userClient: null, quotaClient: null, reduxStore: null, ts: 0 };
  }

  function looksLikeQuotaRpcObj(obj) {
    if (typeof obj.retrieveUserQuotaSummary === "function") return "retrieveUserQuotaSummary";
    const keys = Object.keys(obj);
    if (keys.length > 3 && keys.length < 400) {
      return keys.find(k => typeof obj[k] === "function" && /quota.*summary/i.test(k)) || null;
    }
    return null;
  }

  function looksLikeUserRpcObj(obj) {
    if (typeof obj.getUserStatus === "function") return "getUserStatus";
    const keys = Object.keys(obj);
    if (keys.length > 3 && keys.length < 400) {
      return keys.find(k => typeof obj[k] === "function" && /^(get|fetch|retrieve).*user.*status$/i.test(k)) || null;
    }
    return null;
  }

  function inspectObjForHandles(obj, handles) {
    if (!obj || typeof obj !== "object") return;
    try {
      if (!handles.userClient && looksLikeUserRpcObj(obj)) {
        handles.userClient = obj;
      }
      if (!handles.quotaClient && looksLikeQuotaRpcObj(obj)) {
        handles.quotaClient = obj;
      }
      if (!handles.reduxStore && typeof obj.getState === "function" && typeof obj.subscribe === "function") {
        const st = obj.getState();
        if (st && typeof st === "object") {
          const hasQuotaOrQuerySlice =
            st.modelQuotaApi !== undefined ||
            Object.values(st).some(v => v && typeof v === "object" && v.queries && typeof v.queries === "object");
          if (hasQuotaOrQuerySlice) {
            handles.reduxStore = obj;
          }
        }
      }
    } catch (_) {}
  }

  function inspectNestedObj(obj, handles, depth = 0) {
    if (!obj || typeof obj !== "object" || depth > 3) return;
    if (obj instanceof Node || obj === window || obj === document) return;
    inspectObjForHandles(obj, handles);
    if (handles.userClient && handles.quotaClient && handles.reduxStore) return;
    try {
      const keys = Object.keys(obj);
      if (keys.length > 40) return;
      for (const k of keys) {
        if (k === "children" || k === "_owner" || k === "return" || k === "sibling" || k === "child" || k === "stateNode") continue;
        const v = obj[k];
        if (v && typeof v === "object") {
          inspectNestedObj(v, handles, depth + 1);
          if (handles.userClient && handles.quotaClient && handles.reduxStore) return;
        }
      }
    } catch (_) {}
  }

  function inspectFiberNodeForHandles(n, handles) {
    if (!n) return;
    if (n.memoizedProps) {
      inspectObjForHandles(n.memoizedProps.value, handles);
      inspectObjForHandles(n.memoizedProps.store, handles);
      if (n.memoizedProps.services && typeof n.memoizedProps.services === "object") {
        inspectNestedObj(n.memoizedProps.services, handles, 0);
      }
      if (n.memoizedProps.value && typeof n.memoizedProps.value === "object") {
        inspectObjForHandles(n.memoizedProps.value.store, handles);
        inspectObjForHandles(n.memoizedProps.value.client, handles);
      }
    }
    if (n.type && typeof n.type === "object") {
      inspectObjForHandles(n.type._currentValue, handles);
    }
    let dep = n.dependencies && n.dependencies.firstContext;
    while (dep) {
      inspectObjForHandles(dep.memoizedValue, handles);
      if (dep.context) inspectObjForHandles(dep.context._currentValue, handles);
      dep = dep.next;
    }
  }

  function getAntigravityHandles(forceRescan = false) {
    const now = Date.now();
    if (
      !forceRescan &&
      cachedHandles.userClient &&
      cachedHandles.quotaClient &&
      now - cachedHandles.ts < 60000
    ) {
      return cachedHandles;
    }
    if (forceRescan) resetHandles();
    try {
      const startEl = findSettingsButton() || document.querySelector("button");
      if (!startEl) return cachedHandles;
      const fk = Object.keys(startEl).find(k => k.startsWith("__reactFiber"));
      if (!fk) return cachedHandles;

      let cur = startEl[fk];
      let root = cur;
      while (cur) {
        inspectFiberNodeForHandles(cur, cachedHandles);
        root = cur;
        cur = cur.return;
      }

      if (!(cachedHandles.userClient && cachedHandles.quotaClient && cachedHandles.reduxStore) && root) {
        const stack = [root];
        let steps = 0;
        while (stack.length && steps < 12000) {
          const n = stack.pop();
          if (!n) continue;
          steps++;
          inspectFiberNodeForHandles(n, cachedHandles);
          if (cachedHandles.userClient && cachedHandles.quotaClient && cachedHandles.reduxStore) break;
          if (n.sibling) stack.push(n.sibling);
          if (n.child) stack.push(n.child);
        }
      }
      cachedHandles.ts = now;
    } catch (_) {}
    return cachedHandles;
  }

  function isValidQuotaGroups(arr) {
    return Array.isArray(arr) && arr.length > 0 && arr.some(g => Array.isArray(g?.buckets) && g.buckets.length > 0);
  }

  function extractGroupsFromReduxState(state) {
    if (!state || typeof state !== "object") return null;
    const fastQueries = state.modelQuotaApi?.queries;
    if (fastQueries && typeof fastQueries === "object") {
      if (isValidQuotaGroups(fastQueries.all?.data?.groups)) return fastQueries.all.data.groups;
      for (const entry of Object.values(fastQueries)) {
        if (isValidQuotaGroups(entry?.data?.groups)) return entry.data.groups;
      }
    }
    for (const slice of Object.values(state)) {
      if (!slice || typeof slice !== "object" || !slice.queries || typeof slice.queries !== "object") continue;
      for (const entry of Object.values(slice.queries)) {
        const groups = entry?.data?.groups || entry?.data?.response?.groups;
        if (isValidQuotaGroups(groups)) return groups;
      }
    }
    return null;
  }

  function synthesizeGroupsFromModels(models) {
    if (!Array.isArray(models) || models.length === 0) return null;
    const byPool = new Map();
    for (const m of models) {
      if (!m?.quotaInfo || m.quotaInfo.remainingFraction == null) continue;
      const name = String(m.displayName || m.modelId || "");
      const isGemini = /gemini|orchestrator/i.test(name);
      const isThirdParty = /claude|gpt|openai|anthropic/i.test(name);
      const poolKey = isGemini ? "Gemini Models" : (isThirdParty ? "Claude and GPT models" : "Other Models");
      if (!byPool.has(poolKey)) {
        byPool.set(poolKey, {
          displayName: poolKey,
          buckets: [
            {
              bucketId: isGemini ? "gemini-model" : "3p-model",
              window: "model",
              remaining: { value: m.quotaInfo.remainingFraction },
              resetTime: m.quotaInfo.resetTime || null
            }
          ]
        });
      }
    }
    return byPool.size > 0 ? Array.from(byPool.values()) : null;
  }

  async function invokeQuotaSummary(rpcHolder, quotaMethod, forceRefresh = false) {
    // New Antigravity cloudCodeService expects boolean forceRefresh;
    // older RPC clients expect an object ({ forceRefresh } or {}).
    const args = forceRefresh ? [true, false, { forceRefresh: true }, {}] : [false, {}];
    for (const arg of args) {
      try {
        const res = await Promise.race([
          rpcHolder[quotaMethod](arg),
          new Promise(r => setTimeout(() => r(null), 3500))
        ]);
        const groups = res?.response?.groups || res?.groups;
        if (isValidQuotaGroups(groups)) return groups;
      } catch (_) {}
    }
    return null;
  }

  function hasDetailedWindows(groups) {
    return Array.isArray(groups) && groups.some(g =>
      Array.isArray(g?.buckets) && g.buckets.some(b => /5h|week/i.test(String(b.window || b.bucketId || "")))
    );
  }

  async function fetchOfficialQuotas(forceRefresh = false) {
    try {
      const handles = getAntigravityHandles();
      const rpcHolder = handles.quotaClient || handles.userClient;
      const quotaMethod = rpcHolder ? looksLikeQuotaRpcObj(rpcHolder) : null;

      // When forceRefresh is requested, bypass potentially stale Redux cache and call cloudCodeService(true) directly
      if (forceRefresh && rpcHolder && quotaMethod) {
        const groups = await invokeQuotaSummary(rpcHolder, quotaMethod, true);
        if (groups) return groups;
      }

      // Tier 1: Redux RTK Query cache when active (fast initial paint)
      if (!forceRefresh && handles.reduxStore) {
        const groups = extractGroupsFromReduxState(handles.reduxStore.getState());
        if (groups) return groups;
      }

      // Tier 2 & 3: Direct cloudCodeService / quota summary RPC
      if (rpcHolder && quotaMethod) {
        const groups = await invokeQuotaSummary(rpcHolder, quotaMethod, forceRefresh);
        if (groups) return groups;
      }

      // Tier 4: Fallback to listAvailableModels quotaInfo
      if (handles.userClient && typeof handles.userClient.listAvailableModels === "function") {
        const lm = await Promise.race([
          handles.userClient.listAvailableModels({}),
          new Promise(r => setTimeout(() => r(null), 2500))
        ]);
        const synth = synthesizeGroupsFromModels(lm?.models || lm?.response?.models);
        if (synth) return synth;
      }
    } catch (_) {}
    return null;
  }

  function extractAccountFromObject(obj) {
    if (!obj || typeof obj !== "object") return null;
    const us = obj.response?.userStatus || obj.userStatus || obj.response || obj;
    if (!us || typeof us !== "object") return null;
    const email = typeof us.email === "string" ? us.email : "";
    const name = typeof us.name === "string" ? us.name : "";
    const tier =
      us.userTier?.name ||
      us.planStatus?.planInfo?.planName ||
      (typeof us.tier === "string" ? us.tier : "") ||
      "";
    if (!email && !name) return null;
    return { name, email, tier };
  }

  async function fetchUserAccount() {
    try {
      const handles = getAntigravityHandles();
      const userMethod = handles.userClient ? looksLikeUserRpcObj(handles.userClient) : null;
      if (handles.userClient && userMethod) {
        const res = await Promise.race([
          handles.userClient[userMethod]({}),
          new Promise(r => setTimeout(() => r(null), 2000))
        ]);
        const acc = extractAccountFromObject(res);
        if (acc) return acc;
      }
      if (handles.reduxStore) {
        const st = handles.reduxStore.getState();
        if (st && typeof st === "object") {
          for (const slice of Object.values(st)) {
            const direct = extractAccountFromObject(slice);
            if (direct) return direct;
            if (slice?.queries && typeof slice.queries === "object") {
              for (const q of Object.values(slice.queries)) {
                const fromQ = extractAccountFromObject(q?.data);
                if (fromQ) return fromQ;
              }
            }
          }
        }
      }
    } catch (_) {}
    return null;
  }

  let cachedQuotas = null;
  let lastQuotaFetch = 0;
  let lastForceQuotaFetch = 0;
  let quotaMissCount = 0;
  let quotaRefreshPending = false;
  let quotaInFlight = false;
  let quotaDebounceTimer = null;
  let lastObservedUsageSig = null;
  let lastObservedAccountEmail = null;

  let cachedAccount = null;
  let lastAccountFetch = 0;
  let accountMissCount = 0;

  function scheduleTriggeredQuotaRefresh(delayMs = 1500) {
    if (quotaDebounceTimer) clearTimeout(quotaDebounceTimer);
    quotaDebounceTimer = setTimeout(() => {
      quotaDebounceTimer = null;
      const now = Date.now();
      if (now - lastForceQuotaFetch >= 10000) {
        quotaRefreshPending = true;
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      }
    }, delayMs);
  }

  async function getQuotas(manualForce = false) {
    const now = Date.now();
    const wantPeriodicForce = !cachedQuotas || now - lastForceQuotaFetch >= 30000;
    const wantTriggeredForce = quotaRefreshPending && now - lastForceQuotaFetch >= 10000;
    const shouldForce = manualForce || wantPeriodicForce || wantTriggeredForce;
    const interval = hasDetailedWindows(cachedQuotas) ? 30000 : 4000;

    if (!quotaInFlight && (shouldForce || now - lastQuotaFetch > interval)) {
      quotaInFlight = true;
      quotaRefreshPending = false;
      lastQuotaFetch = now;
      if (shouldForce) lastForceQuotaFetch = now;
      try {
        const q = await fetchOfficialQuotas(shouldForce);
        if (q) {
          if (hasDetailedWindows(q) || !hasDetailedWindows(cachedQuotas)) {
            cachedQuotas = q;
          }
          quotaMissCount = 0;
        } else {
          quotaMissCount++;
          if (quotaMissCount >= 3) {
            quotaMissCount = 0;
            getAntigravityHandles(true);
          }
        }
      } finally {
        quotaInFlight = false;
      }
    }
    return cachedQuotas;
  }

  async function getUserAccount(manualForce = false) {
    const now = Date.now();
    if (manualForce || !cachedAccount || now - lastAccountFetch > 15000) {
      lastAccountFetch = now;
      const acc = await fetchUserAccount();
      if (acc) {
        if (lastObservedAccountEmail && acc.email && acc.email !== lastObservedAccountEmail) {
          // Account switched: immediately refresh quota for the new account
          lastForceQuotaFetch = 0;
          quotaRefreshPending = true;
        }
        lastObservedAccountEmail = acc.email || lastObservedAccountEmail;
        cachedAccount = acc;
        accountMissCount = 0;
      } else {
        accountMissCount++;
        if (accountMissCount >= 2) {
          accountMissCount = 0;
          getAntigravityHandles(true);
        }
      }
    }
    return cachedAccount;
  }

  function formatGroupLabel(displayName, idx) {
    const raw = String(displayName || "").trim();
    if (/gemini/i.test(raw)) return "Gemini 额度";
    if (/claude/i.test(raw) && /gpt/i.test(raw)) return "Claude / GPT 额度";
    if (/claude/i.test(raw)) return "Claude 额度";
    if (/gpt|openai/i.test(raw)) return "GPT 额度";
    return raw ? `${raw} 额度` : `模型组 ${idx + 1} 额度`;
  }

  function extractGroupBuckets(group) {
    if (!group || !Array.isArray(group.buckets)) return [];
    const items = [];
    const orderScore = b => {
      const w = String(b.window || b.bucketId || "").toLowerCase();
      if (w.includes("5h")) return 1;
      if (w.includes("day") || w.includes("24h") || w.includes("daily")) return 2;
      if (w.includes("week")) return 3;
      return 4;
    };
    const sorted = [...group.buckets].sort((a, b) => orderScore(a) - orderScore(b));
    for (const b of sorted) {
      const val = b?.remaining?.value ?? b?.remainingFraction;
      if (val == null || isNaN(Number(val))) continue;
      const w = String(b.window || b.bucketId || "").toLowerCase();
      let label = "当前额度";
      if (w.includes("5h")) label = "5 小时";
      else if (w.includes("week")) label = "每周";
      else if (w.includes("day") || w.includes("24h") || w.includes("daily")) label = "每日";
      else if (b.displayName) label = b.displayName;
      items.push({
        label,
        pct: Math.min(100, Math.max(0, Math.round(Number(val) * 100))),
        reset: b?.resetTime?.seconds ? formatResetTime(b.resetTime.seconds) : ""
      });
    }
    return items;
  }

  // --- Zero-port CDP account command queue & helpers ---
  window.__AGY_ACC_CMD_QUEUE__ = window.__AGY_ACC_CMD_QUEUE__ || [];
  window.__AGY_TAKE_ACC_CMD__ = function() {
    if (!Array.isArray(window.__AGY_ACC_CMD_QUEUE__) || window.__AGY_ACC_CMD_QUEUE__.length === 0) {
      return null;
    }
    return window.__AGY_ACC_CMD_QUEUE__.shift();
  };

  function queueAccountCmd(cmd, pendingText) {
    const id = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    window.__AGY_ACC_CMD_QUEUE__.push(JSON.stringify({ ...cmd, id }));
    if (pendingText) {
      window.__AGY_ACC_PENDING__ = { id, text: pendingText, at: Date.now() };
      window.__AGY_ACC_DISMISSED_ID__ = null;
    }
  }

  function buildQuotaSummary(renderedGroups) {
    if (!Array.isArray(renderedGroups) || renderedGroups.length === 0) return null;
    const parts = [];
    for (const g of renderedGroups) {
      const shortName = /gemini/i.test(g.label)
        ? "G"
        : (/claude/i.test(g.label) ? "C" : (/gpt/i.test(g.label) ? "GPT" : g.label.slice(0, 3)));
      const vals = g.buckets.slice(0, 2).map(b => `${b.pct}%`).join("/");
      if (vals) parts.push(`${shortName} ${vals}`);
    }
    if (parts.length === 0) return null;
    return { summary: parts.join(" · "), updatedAt: Date.now() };
  }

  function buildCurrentAccountPayload(account, renderedGroups) {
    if (!account || !account.email) return null;
    return {
      email: account.email,
      name: account.name || "",
      tier: account.tier || "",
      lastQuota: buildQuotaSummary(renderedGroups)
    };
  }

  let lastAccMetaSyncSig = null;
  let lastAccMetaSyncAt = 0;

  function maybeSyncSavedAccountMeta(account, renderedGroups, savedList) {
    if (!account || !account.email || !Array.isArray(savedList) || savedList.length === 0) return;
    const norm = account.email.trim().toLowerCase();
    const exists = savedList.some(a => String(a.email || "").toLowerCase() === norm);
    if (!exists) return;
    const payload = buildCurrentAccountPayload(account, renderedGroups);
    if (!payload) return;
    const sig = `${norm}|${payload.name}|${payload.tier}|${payload.lastQuota ? payload.lastQuota.summary : ""}`;
    const now = Date.now();
    if (sig !== lastAccMetaSyncSig && now - lastAccMetaSyncAt > 10000) {
      lastAccMetaSyncSig = sig;
      lastAccMetaSyncAt = now;
      queueAccountCmd({ action: "sync_meta", payload }, null);
    }
  }

  window.__AGY_RENDER__ = async function() {
    const data = window.__AGY_DATA__;
    if (!data) return;

    // Never overwrite the widget DOM while the user is typing inside the inline remark input
    const existingWidget = document.getElementById("antigravity-token-widget");
    if (
      existingWidget &&
      document.activeElement &&
      existingWidget.contains(document.activeElement) &&
      document.activeElement.tagName === "INPUT"
    ) {
      applySettingsZhPatch();
      return;
    }

    const settingsBtn = findSettingsButton();
    if (!settingsBtn) return;

    const { mountParent, mountAnchor } = findVerticalMountTarget(settingsBtn);
    if (!mountParent) return;

    const palette = detectThemePalette(mountParent);

    let container = document.getElementById("antigravity-token-widget");
    const containerBaseStyle = [
      "padding: 10px 12px",
      "margin: 0 0 6px 0",
      "width: 100%",
      "box-sizing: border-box",
      "border-radius: 10px",
      `background: ${palette.bg}`,
      `border: 1px solid ${palette.border}`,
      'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
      "font-size: 12.5px",
      "line-height: 1.4",
      `color: ${palette.text}`,
      "opacity: 1",
      "user-select: none",
      "cursor: default",
      "font-variant-numeric: tabular-nums",
      "transition: border-color 0.2s ease"
    ].join("; ");

    if (!container) {
      container = document.createElement("div");
      container.id = "antigravity-token-widget";
      mountParent.insertBefore(container, mountAnchor);
    } else if (container.parentElement !== mountParent || container.nextElementSibling !== mountAnchor) {
      mountParent.insertBefore(container, mountAnchor);
    }

    container.dataset.themeMode = palette.mode;
    container.style.cssText = containerBaseStyle;
    container.onmouseenter = () => {
      container.style.borderColor = palette.borderHover;
    };
    container.onmouseleave = () => {
      container.style.borderColor = palette.border;
    };
    container.onclick = null;

    // 1. Session Context from SQLite
    const activeId = getActiveConvId();
    let session = null;
    if (data.sessions && activeId && data.sessions[activeId]) {
      session = data.sessions[activeId];
    } else if (activeId && data.current_session && data.current_session.session_id === activeId) {
      session = data.current_session;
    } else if (!activeId && data.current_session) {
      session = data.current_session;
    } else {
      session = {
        session_id: activeId || "new",
        context_size: 0,
        max_context: 1000000,
        context_percent: 0.0
      };
    }

    const pct = session.context_percent != null ? session.context_percent : 0.0;
    const barWidth = Math.min(100, Math.max(0, pct));
    const ctxK = fmtK(session.context_size || 0);
    const maxK = (session.max_context || 1000000) >= 1000000 ? "1M" : fmtK(session.max_context);
    const modelName = getActiveModelName();

    // Detect token usage change (e.g. a new model reply finished) to trigger timely quota refresh
    const usageSig = `${activeId || ""}:${session.context_size || 0}:${session.output_tokens || 0}`;
    if (lastObservedUsageSig !== null && usageSig !== lastObservedUsageSig) {
      scheduleTriggeredQuotaRefresh(1500);
    }
    lastObservedUsageSig = usageSig;

    // 2. Official Quota Summary & Account Info (multi-tier auto-adaptive + timely forceRefresh)
    const manualForce = Boolean(window.__AGY_MANUAL_REFRESH__);
    window.__AGY_MANUAL_REFRESH__ = false;
    const account = await getUserAccount(manualForce);
    const quotaGroups = await getQuotas(manualForce);
    const renderedGroups = (quotaGroups || [])
      .map((g, idx) => ({
        label: formatGroupLabel(g.displayName, idx),
        buckets: extractGroupBuckets(g)
      }))
      .filter(g => g.buckets.length > 0);

    // 2.5 Encrypted multi-account state (pushed by index.js, zero tokens in renderer)
    const accState = window.__AGY_ACCOUNTS__ || { supported: false, hasRollback: false, list: [], lastResult: null };
    const savedList = Array.isArray(accState.list) ? accState.list : [];
    if (accState.supported) {
      maybeSyncSavedAccountMeta(account, renderedGroups, savedList);
    }

    const nowTs = Date.now();
    if (window.__AGY_ACC_PENDING__) {
      const done = accState.lastResult && accState.lastResult.id === window.__AGY_ACC_PENDING__.id;
      const expired = nowTs - window.__AGY_ACC_PENDING__.at > 15000;
      if (done || expired) window.__AGY_ACC_PENDING__ = null;
    }
    if (window.__AGY_ACC_CONFIRM__ && nowTs - window.__AGY_ACC_CONFIRM__.at > 6000) {
      window.__AGY_ACC_CONFIRM__ = null;
    }

    const tipLines = [];
    if (account) {
      tipLines.push(
        `当前账号：${account.name || ""}${account.email ? ` (${account.email})` : ""}${account.tier ? ` · ${account.tier}` : ""}`
      );
    }
    tipLines.push(`当前会话上下文：${ctxK} / ${maxK}（${pct.toFixed(1)}%）`);
    for (const g of renderedGroups) {
      const parts = g.buckets.map(b => `${b.label} ${b.pct}%${b.reset ? `（${b.reset}后重置）` : ""}`);
      tipLines.push(`${g.label}：${parts.join(" ｜ ")}`);
    }
    container.title = tipLines.join("\n");

    const shortTier = account?.tier ? account.tier.replace(/^Google\s+AI\s+/i, "") : "";
    const refreshBusy = Boolean(window.__AGY_REFRESH_BUSY__);
    const accOpen = Boolean(window.__AGY_ACC_OPEN__);
    const currentEmailNorm = account?.email ? account.email.trim().toLowerCase() : "";
    const currentIsSaved = Boolean(currentEmailNorm && savedList.some(a => String(a.email || "").toLowerCase() === currentEmailNorm));
    const accBtnText = savedList.length > 0 ? `账号(${savedList.length})` : "账号";
    const accToggleBtnHtml = accState.supported
      ? `<button type="button" data-agy-toggle-acc="1" title="展开/收起本地加密账号管理与切换面板" style="flex-shrink: 0; font-size: 11px; font-weight: 700; color: ${accOpen ? palette.bg : palette.text}; background: ${accOpen ? palette.text : "transparent"}; border: 1px solid ${accOpen ? palette.text : palette.border}; height: 20px; padding: 0 5px; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; line-height: 1;">${escapeHtml(accBtnText)}</button>`
      : "";
    const refreshBtnHtml = `<button type="button" data-agy-refresh-quota="1" title="立即强制刷新账号与最新额度" style="flex-shrink: 0; font-size: 12px; font-weight: 700; color: ${palette.text}; background: transparent; border: 1px solid ${palette.border}; width: 22px; height: 20px; padding: 0; border-radius: 4px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; line-height: 1; opacity: ${refreshBusy ? "0.45" : "1"};">${refreshBusy ? "…" : "↻"}</button>`;
    const accountBlock = account
      ? `
      <!-- 0. 当前账号 -->
      <div style="margin-bottom: 7px; padding-bottom: 6px; border-bottom: 1px solid ${palette.dividerStrong};">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
          <span style="font-weight: 800; font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; ${palette.gradient}">${escapeHtml(account.name || account.email)}</span>
          <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
            ${shortTier ? `<span style="font-size: 11px; font-weight: 700; color: ${palette.badgeText}; background: ${palette.badgeBg}; border: 1px solid ${palette.badgeBorder}; padding: 0px 6px; border-radius: 4px;">${escapeHtml(shortTier)}</span>` : ""}
            ${accToggleBtnHtml}
            ${refreshBtnHtml}
          </div>
        </div>
        ${account.email ? `<div style="display: inline-block; max-width: 100%; font-size: 12px; font-weight: 700; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; ${palette.gradient}">${escapeHtml(account.email)}</div>` : ""}
      </div>`
      : `
      <div style="margin-bottom: 6px; display: flex; justify-content: flex-end; gap: 4px;">
        ${accToggleBtnHtml}
        ${refreshBtnHtml}
      </div>`;

    // Restart / operation feedback banner
    const lastRes = accState.lastResult;
    const resDismissed = Boolean(lastRes && window.__AGY_ACC_DISMISSED_ID__ === lastRes.id);
    const showRestartBanner = Boolean(lastRes && lastRes.requiresRestart && !resDismissed);
    const showRecentBanner = Boolean(
      !showRestartBanner &&
      accOpen &&
      lastRes &&
      !resDismissed &&
      lastRes.at &&
      nowTs - lastRes.at < 20000
    );
    const pendingInfo = window.__AGY_ACC_PENDING__;
    const confirmInfo = window.__AGY_ACC_CONFIRM__;
    const isRollbackConfirm = Boolean(confirmInfo && confirmInfo.type === "rollback");

    let accBannerHtml = "";
    if (pendingInfo && accOpen) {
      accBannerHtml = `
      <div style="margin-bottom: 6px; padding: 5px 7px; border-radius: 6px; border: 1px solid ${palette.border}; background: ${palette.badgeBg}; font-size: 11px; font-weight: 600; color: ${palette.text};">
        ${escapeHtml(pendingInfo.text)}
      </div>`;
    } else if (showRestartBanner) {
      accBannerHtml = `
      <div style="margin-bottom: 7px; padding: 6px 7px; border-radius: 6px; border: 1.5px solid ${palette.text}; background: ${palette.badgeBg}; font-size: 11px; color: ${palette.text};">
        <div style="font-weight: 700; line-height: 1.35; margin-bottom: 4px;">${escapeHtml(lastRes.message)}</div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
          ${accState.hasRollback ? `<button type="button" data-agy-acc-rollback="1" style="font-size: 10.5px; font-weight: 700; color: ${isRollbackConfirm ? palette.bg : palette.text}; background: ${isRollbackConfirm ? palette.text : palette.bg}; border: 1px solid ${palette.text}; padding: 1px 6px; border-radius: 4px; cursor: pointer;">${isRollbackConfirm ? "确认回滚?" : "撤销回滚"}</button>` : "<span></span>"}
          <button type="button" data-agy-acc-dismiss="1" style="font-size: 10.5px; font-weight: 600; color: ${palette.text}; background: transparent; border: 1px solid ${palette.border}; padding: 1px 6px; border-radius: 4px; cursor: pointer;">知道了</button>
        </div>
      </div>`;
    } else if (showRecentBanner) {
      accBannerHtml = `
      <div style="margin-bottom: 6px; padding: 5px 7px; border-radius: 6px; border: 1px solid ${lastRes.ok ? palette.border : palette.text}; background: ${palette.badgeBg}; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: ${palette.text};">
        <span style="font-weight: 600; line-height: 1.3; word-break: break-all;">${escapeHtml(lastRes.message)}</span>
        <button type="button" data-agy-acc-dismiss="1" style="flex-shrink: 0; font-size: 11px; font-weight: 700; color: ${palette.text}; background: transparent; border: none; padding: 0 3px; cursor: pointer;">×</button>
      </div>`;
    }

    let accountDrawerHtml = "";
    if (accState.supported && accOpen) {
      const saveDisabled = !account?.email || Boolean(pendingInfo);
      const saveBtnLabel = currentIsSaved ? "更新当前凭据" : "+ 保存当前账号";
      const rowsHtml = savedList.length > 0
        ? savedList
            .map(item => {
              const email = String(item.email || "");
              const isCurrent = Boolean(currentEmailNorm && email.toLowerCase() === currentEmailNorm);
              const isEditing = window.__AGY_ACC_EDITING__ === email;
              const isSwitchConfirm = Boolean(confirmInfo && confirmInfo.type === "switch" && confirmInfo.email === email);
              const isDelConfirm = Boolean(confirmInfo && confirmInfo.type === "delete" && confirmInfo.email === email);
              const titleText = item.label || item.name || email.split("@")[0];
              const itemTier = item.tier ? item.tier.replace(/^Google\s+AI\s+/i, "") : "";
              const quotaSummary = item.lastQuota && item.lastQuota.summary ? item.lastQuota.summary : "";
              const editDraft = isEditing
                ? (window.__AGY_ACC_EDIT_VAL__ !== undefined ? window.__AGY_ACC_EDIT_VAL__ : (item.label || ""))
                : "";

              const actionRowHtml = isEditing
                ? `
              <div style="display: flex; align-items: center; gap: 4px; margin-top: 5px;">
                <input type="text" data-agy-acc-label-input="1" data-email="${escapeHtml(email)}" maxlength="32" value="${escapeHtml(editDraft)}" placeholder="备注名（如 主力号）" style="flex: 1; min-width: 0; font-size: 11px; padding: 2px 5px; border-radius: 4px; border: 1px solid ${palette.text}; background: ${palette.bg}; color: ${palette.text}; outline: none; user-select: text;" />
                <button type="button" data-agy-acc-label-save="1" data-email="${escapeHtml(email)}" style="flex-shrink: 0; font-size: 10.5px; font-weight: 700; color: ${palette.bg}; background: ${palette.text}; border: 1px solid ${palette.text}; padding: 1px 6px; border-radius: 4px; cursor: pointer;">存</button>
                <button type="button" data-agy-acc-label-cancel="1" style="flex-shrink: 0; font-size: 10.5px; font-weight: 600; color: ${palette.text}; background: transparent; border: 1px solid ${palette.border}; padding: 1px 5px; border-radius: 4px; cursor: pointer;">取消</button>
              </div>`
                : `
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: 5px;">
                <div style="display: flex; align-items: center; gap: 4px;">
                  ${
                    isCurrent
                      ? `<span style="font-size: 10.5px; font-weight: 700; color: ${palette.text};">使用中</span>`
                      : item.hasVault
                        ? `<button type="button" data-agy-acc-switch="${escapeHtml(email)}" style="font-size: 10.5px; font-weight: 700; color: ${isSwitchConfirm ? palette.bg : palette.badgeText}; background: ${isSwitchConfirm ? palette.text : palette.badgeBg}; border: 1px solid ${isSwitchConfirm ? palette.text : palette.badgeBorder}; padding: 1px 7px; border-radius: 4px; cursor: pointer;">${isSwitchConfirm ? "确认切换?" : "切换"}</button>`
                        : `<span style="font-size: 10.5px; font-weight: 600; color: ${palette.text};">缺凭据</span>`
                  }
                  <button type="button" data-agy-acc-edit="${escapeHtml(email)}" data-label="${escapeHtml(item.label || "")}" style="font-size: 10.5px; font-weight: 600; color: ${palette.text}; background: transparent; border: 1px solid ${palette.border}; padding: 1px 5px; border-radius: 4px; cursor: pointer;">备注</button>
                </div>
                <div style="display: flex; align-items: center; gap: 3px;">
                  <button type="button" data-agy-acc-pin="${escapeHtml(email)}" data-pinned="${item.pinned ? "1" : "0"}" title="${item.pinned ? "取消置顶" : "置顶账号"}" style="font-size: 11px; font-weight: 700; color: ${palette.text}; background: transparent; border: 1px solid ${palette.border}; padding: 0 5px; height: 19px; border-radius: 4px; cursor: pointer; line-height: 1;">${item.pinned ? "★" : "☆"}</button>
                  <button type="button" data-agy-acc-del="${escapeHtml(email)}" style="font-size: 10.5px; font-weight: 600; color: ${isDelConfirm ? palette.bg : palette.text}; background: ${isDelConfirm ? palette.text : "transparent"}; border: 1px solid ${isDelConfirm ? palette.text : palette.border}; padding: 1px 5px; border-radius: 4px; cursor: pointer;">${isDelConfirm ? "确认?" : "删"}</button>
                </div>
              </div>`;

              return `
            <div style="padding: 6px 7px; margin-top: 5px; border-radius: 6px; border: 1px solid ${isCurrent ? palette.text : palette.border}; background: ${palette.bg};">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
                <span style="font-size: 11.5px; font-weight: 700; color: ${palette.text}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.pinned ? "★ " : ""}${escapeHtml(titleText)}</span>
                <div style="display: flex; align-items: center; gap: 3px; flex-shrink: 0;">
                  ${isCurrent ? `<span style="font-size: 10px; font-weight: 700; color: ${palette.bg}; background: ${palette.text}; padding: 0 5px; border-radius: 4px;">当前</span>` : ""}
                  ${itemTier ? `<span style="font-size: 10px; font-weight: 700; color: ${palette.badgeText}; background: ${palette.badgeBg}; border: 1px solid ${palette.badgeBorder}; padding: 0 4px; border-radius: 4px;">${escapeHtml(itemTier)}</span>` : ""}
                </div>
              </div>
              <div style="font-size: 10.5px; font-weight: 500; color: ${palette.text}; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(email)}</div>
              ${quotaSummary ? `<div style="font-size: 10.5px; font-weight: 600; color: ${palette.text}; margin-top: 2px;">上次额度：${escapeHtml(quotaSummary)}</div>` : ""}
              ${actionRowHtml}
            </div>`;
            })
            .join("")
        : `<div style="margin-top: 5px; padding: 6px 7px; border-radius: 6px; border: 1px dashed ${palette.border}; font-size: 11px; color: ${palette.text}; line-height: 1.45;">暂无已保存账号。点击上方「+ 保存当前账号」即可加密备份当前登录会话；切号后需完全退出并重启 Antigravity 生效。</div>`;

      accountDrawerHtml = `
      <!-- 0.5 加密账号管理抽屉 -->
      <div style="margin-bottom: 7px; padding-bottom: 7px; border-bottom: 1px solid ${palette.dividerStrong};">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 5px;">
          <span style="font-size: 11.5px; font-weight: 700; color: ${palette.text};">本地加密账号库</span>
          <button type="button" data-agy-acc-save="1" ${saveDisabled ? "disabled" : ""} style="font-size: 11px; font-weight: 700; color: ${palette.badgeText}; background: ${palette.badgeBg}; border: 1px solid ${palette.badgeBorder}; padding: 1px 7px; border-radius: 4px; cursor: ${saveDisabled ? "not-allowed" : "pointer"}; opacity: ${saveDisabled ? "0.45" : "1"};">${escapeHtml(saveBtnLabel)}</button>
        </div>
        ${accBannerHtml}
        <div style="max-height: 220px; overflow-y: auto;">
          ${rowsHtml}
        </div>
        <div style="margin-top: 5px; display: flex; align-items: center; justify-content: space-between; gap: 4px;">
          <span style="font-size: 10px; font-weight: 500; color: ${palette.text};">系统加密存储 · 切号后需重启生效</span>
          ${accState.hasRollback && !showRestartBanner ? `<button type="button" data-agy-acc-rollback="1" style="flex-shrink: 0; font-size: 10px; font-weight: 700; color: ${isRollbackConfirm ? palette.bg : palette.text}; background: ${isRollbackConfirm ? palette.text : "transparent"}; border: 1px solid ${isRollbackConfirm ? palette.text : palette.border}; padding: 0 5px; border-radius: 4px; cursor: pointer;">${isRollbackConfirm ? "确认回滚?" : "回滚凭据"}</button>` : ""}
        </div>
      </div>`;
    } else if (showRestartBanner) {
      accountDrawerHtml = accBannerHtml;
    }

    const quotaBlocksHtml =
      renderedGroups.length > 0
        ? renderedGroups
            .map((g, gIdx) => {
              const isLast = gIdx === renderedGroups.length - 1;
              const rowsHtml = g.buckets
                .map((b, bIdx) => {
                  const rowLast = bIdx === g.buckets.length - 1;
                  return `
        <div style="${rowLast ? "" : "margin-bottom: 5px;"}">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 3px;">
            <span style="font-weight: 600; color: ${palette.text}; font-size: 11.5px;">${escapeHtml(b.label)}</span>
            <span style="font-size: 11.5px; color: ${palette.text}; font-weight: 600;">${b.pct}%${b.reset ? ` <span style="font-weight: 500; color: ${palette.text};">(${escapeHtml(b.reset)})</span>` : ""}</span>
          </div>
          <div style="background: ${palette.barTrack}; height: 5px; border-radius: 3px; overflow: hidden;">
            <div style="background: ${palette.barFill}; width: ${b.pct}%; height: 100%; transition: width 0.3s ease;"></div>
          </div>
        </div>`;
                })
                .join("");
              return `
      <div style="${isLast ? "" : `margin-bottom: 7px; padding-bottom: 6px; border-bottom: 1px solid ${palette.dividerSoft};`}">
        <div style="font-weight: 700; color: ${palette.text}; font-size: 12px; margin-bottom: 4px;">${escapeHtml(g.label)}</div>
        ${rowsHtml}
      </div>`;
            })
            .join("")
        : `<div style="font-size: 11.5px; color: ${palette.text}; font-weight: 500;">额度同步中...</div>`;

    const upd = window.__AGY_UPDATE__;
    const showUpdate = Boolean(upd && upd.hasUpdate && upd.latestVersion);
    const copiedRecently = window.__AGY_UPDATE_COPIED_AT__ && Date.now() - window.__AGY_UPDATE_COPIED_AT__ < 3000;
    const updateBlockHtml = showUpdate
      ? `
      <!-- 3. 新版本提示 -->
      <div style="margin-top: 7px; padding-top: 6px; border-top: 1px solid ${palette.dividerStrong}; display: flex; align-items: center; justify-content: space-between; gap: 6px;">
        <span style="font-size: 11.5px; font-weight: 700; color: ${palette.text}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">发现新版 v${escapeHtml(upd.latestVersion)}</span>
        <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
          <button type="button" data-agy-copy-update="1" style="font-size: 11px; font-weight: 700; color: ${palette.badgeText}; background: ${palette.badgeBg}; border: 1px solid ${palette.badgeBorder}; padding: 1px 6px; border-radius: 4px; cursor: pointer; line-height: 1.3;">${copiedRecently ? "已复制命令" : "复制更新命令"}</button>
          <a href="${escapeHtml(upd.releaseUrl || "https://github.com/whbasbl/antigravity-tokens-hud-cn/releases/latest")}" target="_blank" rel="noopener noreferrer" style="font-size: 11px; font-weight: 600; color: ${palette.text}; text-decoration: underline; cursor: pointer;">详情</a>
        </div>
      </div>`
      : "";

    container.innerHTML = `
      ${accountBlock}
      ${accountDrawerHtml}
      <!-- 1. 上下文 -->
      <div style="margin-bottom: 7px; padding-bottom: 6px; border-bottom: 1px solid ${palette.dividerSoft};">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 4px;">
          <span style="font-weight: 700; color: ${palette.text}; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">上下文 · ${escapeHtml(modelName)}</span>
          <span style="flex-shrink: 0; font-size: 12px; color: ${palette.text}; font-weight: 600;">${pct.toFixed(1)}% <span style="font-weight: 500; color: ${palette.text};">(${ctxK}/${maxK})</span></span>
        </div>
        <div style="background: ${palette.barTrack}; height: 5px; border-radius: 3px; overflow: hidden;">
          <div style="background: ${palette.barFill}; width: ${barWidth}%; height: 100%; transition: width 0.3s ease;"></div>
        </div>
      </div>
      <!-- 2. 动态模型额度组 -->
      ${quotaBlocksHtml}
      ${updateBlockHtml}
    `;

    // Account drawer interactions
    const toggleAccBtn = container.querySelector('[data-agy-toggle-acc="1"]');
    if (toggleAccBtn) {
      toggleAccBtn.onclick = (e) => {
        e.stopPropagation();
        window.__AGY_ACC_OPEN__ = !window.__AGY_ACC_OPEN__;
        window.__AGY_ACC_EDITING__ = null;
        window.__AGY_ACC_CONFIRM__ = null;
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    const saveAccBtn = container.querySelector('[data-agy-acc-save="1"]');
    if (saveAccBtn) {
      saveAccBtn.onclick = (e) => {
        e.stopPropagation();
        const payload = buildCurrentAccountPayload(account, renderedGroups);
        if (!payload) return;
        queueAccountCmd({ action: "save_current", payload }, "正在加密保存当前账号凭据...");
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    const dismissBtn = container.querySelector('[data-agy-acc-dismiss="1"]');
    if (dismissBtn) {
      dismissBtn.onclick = (e) => {
        e.stopPropagation();
        window.__AGY_ACC_DISMISSED_ID__ = lastRes ? lastRes.id : "dismissed";
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    const rollbackBtn = container.querySelector('[data-agy-acc-rollback="1"]');
    if (rollbackBtn) {
      rollbackBtn.onclick = (e) => {
        e.stopPropagation();
        if (window.__AGY_ACC_CONFIRM__ && window.__AGY_ACC_CONFIRM__.type === "rollback") {
          window.__AGY_ACC_CONFIRM__ = null;
          queueAccountCmd({ action: "rollback" }, "正在还原切号前凭据...");
        } else {
          window.__AGY_ACC_CONFIRM__ = { type: "rollback", email: "", at: Date.now() };
        }
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    for (const btn of container.querySelectorAll("[data-agy-acc-switch]")) {
      btn.onclick = (e) => {
        e.stopPropagation();
        const targetEmail = btn.getAttribute("data-agy-acc-switch");
        if (!targetEmail) return;
        if (
          window.__AGY_ACC_CONFIRM__ &&
          window.__AGY_ACC_CONFIRM__.type === "switch" &&
          window.__AGY_ACC_CONFIRM__.email === targetEmail
        ) {
          window.__AGY_ACC_CONFIRM__ = null;
          const currentAccount = buildCurrentAccountPayload(account, renderedGroups) || {};
          queueAccountCmd(
            { action: "switch", targetEmail, currentAccount },
            `正在切换至 ${targetEmail}...`
          );
        } else {
          window.__AGY_ACC_CONFIRM__ = { type: "switch", email: targetEmail, at: Date.now() };
        }
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    for (const btn of container.querySelectorAll("[data-agy-acc-pin]")) {
      btn.onclick = (e) => {
        e.stopPropagation();
        const email = btn.getAttribute("data-agy-acc-pin");
        const curPinned = btn.getAttribute("data-pinned") === "1";
        if (!email) return;
        queueAccountCmd({ action: "toggle_pin", email, pinned: !curPinned }, null);
      };
    }

    for (const btn of container.querySelectorAll("[data-agy-acc-del]")) {
      btn.onclick = (e) => {
        e.stopPropagation();
        const email = btn.getAttribute("data-agy-acc-del");
        if (!email) return;
        if (
          window.__AGY_ACC_CONFIRM__ &&
          window.__AGY_ACC_CONFIRM__.type === "delete" &&
          window.__AGY_ACC_CONFIRM__.email === email
        ) {
          window.__AGY_ACC_CONFIRM__ = null;
          queueAccountCmd({ action: "delete", email }, `正在删除 ${email}...`);
        } else {
          window.__AGY_ACC_CONFIRM__ = { type: "delete", email, at: Date.now() };
        }
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
    }

    for (const btn of container.querySelectorAll("[data-agy-acc-edit]")) {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const email = btn.getAttribute("data-agy-acc-edit");
        const curLabel = btn.getAttribute("data-label") || "";
        window.__AGY_ACC_EDITING__ = email;
        window.__AGY_ACC_EDIT_VAL__ = curLabel;
        window.__AGY_ACC_CONFIRM__ = null;
        if (window.__AGY_RENDER__) await window.__AGY_RENDER__();
        const inp = document.querySelector('#antigravity-token-widget [data-agy-acc-label-input="1"]');
        if (inp) {
          inp.focus();
          try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {}
        }
      };
    }

    const labelInput = container.querySelector('[data-agy-acc-label-input="1"]');
    if (labelInput) {
      const commitLabel = () => {
        const email = labelInput.getAttribute("data-email");
        const val = labelInput.value.trim();
        window.__AGY_ACC_EDITING__ = null;
        window.__AGY_ACC_EDIT_VAL__ = undefined;
        try { labelInput.blur(); } catch (_) {}
        if (email) {
          queueAccountCmd({ action: "set_label", email, label: val }, "正在保存备注...");
        }
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      };
      labelInput.onclick = (e) => e.stopPropagation();
      labelInput.oninput = () => {
        window.__AGY_ACC_EDIT_VAL__ = labelInput.value;
      };
      labelInput.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          commitLabel();
        } else if (e.key === "Escape") {
          e.preventDefault();
          window.__AGY_ACC_EDITING__ = null;
          window.__AGY_ACC_EDIT_VAL__ = undefined;
          try { labelInput.blur(); } catch (_) {}
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        }
      };
      const labelSaveBtn = container.querySelector('[data-agy-acc-label-save="1"]');
      if (labelSaveBtn) {
        labelSaveBtn.onclick = (e) => {
          e.stopPropagation();
          commitLabel();
        };
      }
      const labelCancelBtn = container.querySelector('[data-agy-acc-label-cancel="1"]');
      if (labelCancelBtn) {
        labelCancelBtn.onclick = (e) => {
          e.stopPropagation();
          window.__AGY_ACC_EDITING__ = null;
          window.__AGY_ACC_EDIT_VAL__ = undefined;
          try { labelInput.blur(); } catch (_) {}
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        };
      }
    }

    const refreshBtn = container.querySelector('[data-agy-refresh-quota="1"]');
    if (refreshBtn) {
      refreshBtn.onclick = async (e) => {
        e.stopPropagation();
        if (window.__AGY_REFRESH_BUSY__) return;
        window.__AGY_REFRESH_BUSY__ = true;
        refreshBtn.textContent = "…";
        refreshBtn.style.opacity = "0.45";
        try {
          window.__AGY_MANUAL_REFRESH__ = true;
          if (window.__AGY_RENDER__) await window.__AGY_RENDER__();
        } finally {
          window.__AGY_REFRESH_BUSY__ = false;
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        }
      };
    }

    if (showUpdate) {
      const copyBtn = container.querySelector('[data-agy-copy-update="1"]');
      if (copyBtn) {
        copyBtn.onclick = (e) => {
          e.stopPropagation();
          const cmd = upd.updateCmd || "node ~/.antigravity-tokens-hud/update.js";
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(cmd);
            }
          } catch (_) {}
          window.__AGY_UPDATE_COPIED_AT__ = Date.now();
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        };
      }
    }
    applySettingsZhPatch();
  };

  if (!window.__AGY_LISTENER_SET__) {
    window.__AGY_LISTENER_SET__ = true;
    let lastId = null;
    let lastPath = window.location.pathname;

    if (window.__TSR_ROUTER__ && typeof window.__TSR_ROUTER__.subscribe === "function") {
      try {
        window.__TSR_ROUTER__.subscribe(() => {
          if (window.__AGY_RENDER__) window.__AGY_RENDER__();
        });
      } catch (_) {}
    }

    setInterval(() => {
      const currentId = getActiveConvId();
      const currentPath = window.location.pathname;
      if (currentId !== lastId || currentPath !== lastPath) {
        lastId = currentId;
        lastPath = currentPath;
        if (window.__AGY_RENDER__) window.__AGY_RENDER__();
      }
    }, 100);
  }

  window.__AGY_APPLY_ZH_PATCH__ = applySettingsZhPatch;

  try {
    if (window.__AGY_ZH_OBSERVER__) window.__AGY_ZH_OBSERVER__.disconnect();
  } catch (_) {}
  {
    let zhRaf = 0;
    const scheduleZh = () => {
      if (zhRaf) return;
      zhRaf = requestAnimationFrame(() => {
        zhRaf = 0;
        if (window.__AGY_APPLY_ZH_PATCH__) window.__AGY_APPLY_ZH_PATCH__();
      });
    };
    window.__AGY_ZH_OBSERVER__ = new MutationObserver(() => {
      if (document.querySelector(ZH_PATCH_SELECTOR)) scheduleZh();
    });
    if (document.body) {
      window.__AGY_ZH_OBSERVER__.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (window.__AGY_RENDER__) {
    window.__AGY_RENDER__();
  }
  applySettingsZhPatch();
})();
