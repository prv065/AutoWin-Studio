const { app, BrowserWindow, ipcMain, dialog, Menu, screen, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { spawn, spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { TextDecoder } = require("node:util");
const { maskLicenseKey, normalizeLicenseKey, verifyLicenseKey } = require("../shared/license");
const { decryptFile } = require("../shared/configDecryptor");
const { registerNetToolsHandlers } = require("./nettools");

const DEV_ROOT = path.resolve(__dirname, "..", "..");
const APP_ID = "com.autowin.studio";
const DEFAULT_SETTINGS = {
  language: "zh",
  theme: "system",
  sandboxLogPath: "",
  license: { activated: false, key: "", activatedAt: "" }
};

let mainWindow;
let recorderProcess;
let settings = { ...DEFAULT_SETTINGS, license: { ...DEFAULT_SETTINGS.license } };
let pickerOverlayWindows = [];

const I18N = {
  zh: {
    appName: "AutoWin Studio",
    appDetail: "Windows 桌面应用自动化测试 IDE",
    file: "文件",
    edit: "编辑",
    view: "视图",
    window: "窗口",
    language: "语言",
    theme: "主题",
    themeSystem: "跟随系统",
    themeLight: "浅色",
    themeDark: "深色",
    help: "帮助",
    quit: "退出",
    undo: "撤销",
    redo: "重做",
    cut: "剪切",
    copy: "复制",
    paste: "粘贴",
    selectAll: "全选",
    reload: "重新加载",
    devTools: "开发者工具",
    resetZoom: "实际大小",
    zoomIn: "放大",
    zoomOut: "缩小",
    fullscreen: "全屏",
    minimize: "最小化",
    close: "关闭",
    chinese: "中文",
    english: "English",
    guide: "打开新手引导",
    helpCenter: "功能说明",
    runDoctor: "运行环境检查",
    openLogs: "查看日志",
    openSandboxLogs: "Windows 沙箱日志分析",
    openConfigDecrypt: "配置文件解密",
    netTools: "NetTools",
    openNetTools: "打开 NetTools",
    netToolsPing: "Ping 工具",
    netToolsDns: "DNS 查询",
    netToolsPorts: "端口扫描",
    netToolsRfc: "RFC 文档库",
    registerLicense: "注册密钥",
    about: "关于 AutoWin Studio",
    aboutTitle: "关于",
    licenseRequired: "请先在“帮助 > 注册密钥”中激活 AutoWin Studio，激活后可使用全部功能。",
    licenseInvalid: "注册密钥无效。",
    pickerTitle: "元素拾取",
    pickerHint: "点击要拾取的控件，Esc 取消。本次点击不会传给目标应用。",
    saveScriptTitle: "保存生成的 Python 脚本",
    pythonScript: "Python 脚本",
    pythonMissing: "未找到 Python。请安装 Python 3，或设置 AUTOWIN_PYTHON 环境变量。",
    listWindowsFailed: "无法读取窗口列表。",
    inspectFailed: "元素检查失败。",
    pickFailed: "元素拾取失败。",
    actionFailed: "操作执行失败。",
    codegenFailed: "代码生成失败。",
    doctorFailed: "运行环境检查失败。"
  },
  en: {
    appName: "AutoWin Studio",
    appDetail: "Windows desktop application automation testing IDE",
    file: "File",
    edit: "Edit",
    view: "View",
    window: "Window",
    language: "Language",
    theme: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    help: "Help",
    quit: "Quit",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    selectAll: "Select All",
    reload: "Reload",
    devTools: "Developer Tools",
    resetZoom: "Actual Size",
    zoomIn: "Zoom In",
    zoomOut: "Zoom Out",
    fullscreen: "Full Screen",
    minimize: "Minimize",
    close: "Close",
    chinese: "中文",
    english: "English",
    guide: "Open Quick Guide",
    helpCenter: "Feature Guide",
    runDoctor: "Runtime Check",
    openLogs: "Open Logs",
    openSandboxLogs: "Windows Sandbox Log Analysis",
    openConfigDecrypt: "Config File Decryption",
    netTools: "NetTools",
    openNetTools: "Open NetTools",
    netToolsPing: "Ping Tool",
    netToolsDns: "DNS Lookup",
    netToolsPorts: "Port Scanner",
    netToolsRfc: "RFC Library",
    registerLicense: "Register License",
    about: "About AutoWin Studio",
    aboutTitle: "About",
    licenseRequired: "Activate AutoWin Studio from Help > Register License to unlock all features.",
    licenseInvalid: "Invalid license key.",
    pickerTitle: "Element Picker",
    pickerHint: "Click a control to inspect it. Press Esc to cancel. The click will not reach the target app.",
    saveScriptTitle: "Save generated Python script",
    pythonScript: "Python Script",
    pythonMissing: "Python was not found. Install Python 3 or set the AUTOWIN_PYTHON environment variable.",
    listWindowsFailed: "Unable to list windows.",
    inspectFailed: "Inspection failed.",
    pickFailed: "Element pick failed.",
    actionFailed: "Action failed.",
    codegenFailed: "Code generation failed.",
    doctorFailed: "Runtime check failed."
  }
};

function tr(key) {
  return I18N[settings.language]?.[key] || I18N.zh[key] || key;
}

function settingsPath() {
  return path.join(app.getPath("userData"), "settings.json");
}

function logDir() {
  const dir = path.join(app.getPath("userData"), "logs");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function logFile(name) {
  return path.join(logDir(), name);
}

function mainLog(message, fields = {}) {
  try {
    const extras = Object.entries(fields)
      .map(([key, value]) => `${key}=${JSON.stringify(value)}`)
      .join(" ");
    const line = `[${new Date().toISOString()}] ${message}${extras ? ` ${extras}` : ""}\n`;
    fs.appendFileSync(logFile("main.log"), line, "utf8");
    mainWindow?.webContents.send("logs:updated");
  } catch {
    // Logging must never block automation.
  }
}

function normalizePath(value) {
  if (!value) return "";
  try {
    return path.resolve(value);
  } catch {
    return String(value);
  }
}

function uniquePaths(paths) {
  const seen = new Set();
  const result = [];
  for (const item of paths) {
    const normalized = normalizePath(item);
    if (!normalized) continue;
    const key = process.platform === "win32" ? normalized.toLowerCase() : normalized;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }
  return result;
}

function exists(value) {
  return Boolean(value && fs.existsSync(value));
}

function isWindows() {
  return process.platform === "win32";
}

function isLinux() {
  return process.platform === "linux";
}

function platformInfo() {
  return {
    platform: process.platform,
    arch: process.arch,
    release: os.release(),
    isWindows: isWindows(),
    isLinux: isLinux(),
    isMac: process.platform === "darwin",
    desktopSession: process.env.XDG_SESSION_TYPE || "",
    display: process.env.DISPLAY || process.env.WAYLAND_DISPLAY || ""
  };
}

function unsupportedOnLinux(feature = "该功能") {
  return {
    ok: false,
    platformUnsupported: true,
    message: `${feature} 当前仅在 Windows 版开放，Linux/Ubuntu 首版先保留网络、运维、Helm、配置解密和浏览器调试能力。`,
    warnings: [`${feature} 当前仅在 Windows 版开放。`],
    platform: platformInfo()
  };
}

function getAppRootCandidates() {
  const exeDir = process.execPath ? path.dirname(process.execPath) : "";
  const resourcesPath = process.resourcesPath || "";
  let appPath = "";
  try {
    appPath = app.getAppPath();
  } catch {
    appPath = "";
  }

  return uniquePaths([
    process.env.AUTOWIN_APP_ROOT,
    DEV_ROOT,
    appPath,
    resourcesPath ? path.join(resourcesPath, "app") : "",
    resourcesPath ? path.join(resourcesPath, "app.asar.unpacked") : "",
    resourcesPath,
    exeDir ? path.join(exeDir, "resources", "app") : "",
    exeDir ? path.join(exeDir, "resources", "app.asar.unpacked") : "",
    exeDir
  ]);
}

function getRuntimeCandidates() {
  return uniquePaths(
    getAppRootCandidates().flatMap((root) => [
      path.join(root, "runtime"),
      root.endsWith(`${path.sep}runtime`) ? root : ""
    ])
  );
}

function getRuntimePath() {
  return getRuntimeCandidates().find((candidate) => exists(path.join(candidate, "list_windows.py"))) || path.join(DEV_ROOT, "runtime");
}

function getAppRoot() {
  const runtime = getRuntimePath();
  return exists(runtime) ? path.dirname(runtime) : getAppRootCandidates()[0] || DEV_ROOT;
}

function getBundledPythonCandidates() {
  if (!isWindows()) return [];
  return uniquePaths(
    getAppRootCandidates().flatMap((root) => [
      path.join(root, "vendor", "python", "python.exe"),
      root.endsWith(`${path.sep}python`) ? path.join(root, "python.exe") : ""
    ])
  );
}

function getBundledPythonPath() {
  return getBundledPythonCandidates().find((candidate) => exists(candidate)) || "";
}

function getPathProbe() {
  const runtimeCandidates = getRuntimeCandidates();
  const pythonCandidates = getBundledPythonCandidates();
  return {
    cwd: process.cwd(),
    dirname: __dirname,
    execPath: process.execPath,
    resourcesPath: process.resourcesPath,
    appPath: (() => {
      try {
        return app.getAppPath();
      } catch {
        return "";
      }
    })(),
    appRootCandidates: getAppRootCandidates().map((candidate) => ({ path: candidate, exists: exists(candidate) })),
    runtimeCandidates: runtimeCandidates.map((candidate) => ({
      path: candidate,
      exists: exists(candidate),
      markerExists: exists(path.join(candidate, "list_windows.py"))
    })),
    bundledPythonCandidates: pythonCandidates.map((candidate) => ({ path: candidate, exists: exists(candidate) })),
    selectedAppRoot: getAppRoot(),
    selectedRuntime: getRuntimePath(),
    selectedBundledPython: getBundledPythonPath()
  };
}

function loadSettings() {
  try {
    const loaded = JSON.parse(fs.readFileSync(settingsPath(), "utf8"));
    settings = {
      ...DEFAULT_SETTINGS,
      ...loaded,
      license: { ...DEFAULT_SETTINGS.license, ...(loaded.license || {}) }
    };
  } catch {
    settings = { ...DEFAULT_SETTINGS, license: { ...DEFAULT_SETTINGS.license } };
  }
}

function saveSettings() {
  try {
    fs.mkdirSync(app.getPath("userData"), { recursive: true });
    fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), "utf8");
  } catch {
    // Settings are convenient, not critical.
  }
}

function setLanguage(language) {
  settings.language = language === "en" ? "en" : "zh";
  saveSettings();
  setApplicationMenu();
  app.setName(tr("appName"));
  mainWindow?.setTitle(tr("appName"));
  mainWindow?.webContents.send("language:changed", settings.language);
}

function setTheme(theme) {
  settings.theme = ["light", "dark", "system"].includes(theme) ? theme : "system";
  saveSettings();
  setApplicationMenu();
  mainWindow?.webContents.send("theme:changed", settings.theme);
}

function getLicenseState() {
  const key = normalizeLicenseKey(settings.license?.key || "");
  const verification = verifyLicenseKey(key);
  const activated = Boolean(settings.license?.activated && verification.ok);
  const expired = Boolean(settings.license?.activated && verification.reason === "expired");
  const permanent = activated && Boolean(verification.permanent || verification.expires === "PERM");
  const expiresAt = activated ? verification.expiresAt || "" : verification.expiresAt || settings.license?.expiresAt || "";
  const daysRemaining = activated && !permanent && expiresAt
    ? Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000))
    : null;
  return {
    activated,
    keyMasked: activated || expired ? maskLicenseKey(key) : "",
    activatedAt: activated ? settings.license?.activatedAt || "" : "",
    plan: activated || expired ? verification.plan || "" : "",
    expires: activated ? verification.expires || "" : verification.expires || "",
    expiresAt,
    permanent,
    daysRemaining,
    expired
  };
}

function activateLicense(key) {
  const normalized = normalizeLicenseKey(key);
  const verification = verifyLicenseKey(normalized);
  if (!verification.ok) {
    return { ok: false, ...getLicenseState(), message: tr("licenseInvalid") };
  }
  const previousKey = normalizeLicenseKey(settings.license?.key || "");
  const now = new Date().toISOString();
  settings.license = {
    activated: true,
    key: normalized,
    activatedAt: previousKey === normalized ? settings.license?.activatedAt || now : now,
    plan: verification.plan || "",
    expiresAt: verification.expiresAt || "",
    permanent: Boolean(verification.permanent || verification.expires === "PERM")
  };
  saveSettings();
  const state = getLicenseState();
  mainWindow?.webContents.send("license:changed", state);
  return { ok: true, ...state };
}

function removeLicense() {
  settings.license = { ...DEFAULT_SETTINGS.license };
  saveSettings();
  const state = getLicenseState();
  mainWindow?.webContents.send("license:changed", state);
  return { ok: true, ...state };
}

function requireLicense(fallback = {}) {
  if (getLicenseState().activated) return null;
  return {
    ok: false,
    licenseRequired: true,
    message: tr("licenseRequired"),
    warnings: [tr("licenseRequired")],
    ...fallback
  };
}

function getAppIconPath() {
  const packagedIcon = path.join(process.resourcesPath || "", "icon.ico");
  const packagedPngIcon = path.join(process.resourcesPath || "", "icon.png");
  if (fs.existsSync(packagedPngIcon)) return packagedPngIcon;
  if (fs.existsSync(packagedIcon)) return packagedIcon;
  const root = getAppRoot();
  const devIcons = [
    path.join(root, "logo-redesign", "app-icon-box-only-light-hollow-v2-512.png"),
    path.join(root, "app-icon.ico"),
    path.join(root, "build", "app-icon.ico"),
    path.join(root, "build", "icon.ico")
  ];
  return devIcons.find((icon) => fs.existsSync(icon));
}

function createWindow() {
  mainLog("createWindow", { pathProbe: getPathProbe() });
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1180,
    minHeight: 760,
    title: tr("appName"),
    icon: getAppIconPath(),
    backgroundColor: "#f4f6f8",
    autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
        webviewTag: true
      }
    });

  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.on("did-finish-load", () => {
    mainWindow?.webContents.send("language:changed", settings.language);
  });
}

function closePickerOverlays() {
  for (const overlay of pickerOverlayWindows) {
    if (!overlay.isDestroyed()) overlay.close();
  }
  pickerOverlayWindows = [];
}

function createOverlayPick() {
  closePickerOverlays();

  return new Promise((resolve) => {
    let settled = false;
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      ipcMain.removeListener("picker-overlay:pick", pickHandler);
      ipcMain.removeListener("picker-overlay:cancel", cancelHandler);
      closePickerOverlays();
      resolve(payload);
    };

    const pickHandler = (_event, point) => finish({ ok: true, point });
    const cancelHandler = () => finish({ ok: false, canceled: true });

    ipcMain.on("picker-overlay:pick", pickHandler);
    ipcMain.on("picker-overlay:cancel", cancelHandler);

    for (const display of screen.getAllDisplays()) {
      const overlay = new BrowserWindow({
        x: display.bounds.x,
        y: display.bounds.y,
        width: display.bounds.width,
        height: display.bounds.height,
        frame: false,
        transparent: true,
        resizable: false,
        movable: false,
        skipTaskbar: true,
        alwaysOnTop: true,
        fullscreenable: false,
        hasShadow: false,
        title: tr("pickerTitle"),
        icon: getAppIconPath(),
        webPreferences: {
          preload: path.join(__dirname, "overlayPreload.js"),
          contextIsolation: true,
          nodeIntegration: false,
          additionalArguments: [
            `--picker-title=${encodeURIComponent(tr("pickerTitle"))}`,
            `--picker-hint=${encodeURIComponent(tr("pickerHint"))}`
          ]
        }
      });

      overlay.setAlwaysOnTop(true, "screen-saver");
      overlay.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
      overlay.loadFile(path.join(__dirname, "..", "overlay", "picker.html"));
      overlay.on("closed", () => {
        pickerOverlayWindows = pickerOverlayWindows.filter((item) => item !== overlay);
      });
      pickerOverlayWindows.push(overlay);
    }
  });
}

function runPython(script, args = [], options = {}) {
  const runtimePath = getRuntimePath();
  const scriptPath = path.join(runtimePath, script);
  const candidates = getPythonCandidates();

  return new Promise((resolve) => {
    let index = 0;
    let stdout = "";
    let stderr = "";

    const trySpawn = () => {
      const candidate = candidates[index];
      if (!candidate) {
        mainLog("python candidates exhausted", { script, stderr, pathProbe: getPathProbe() });
        resolve({
          ok: false,
          code: -1,
          data: null,
          stdout,
          stderr: stderr || tr("pythonMissing")
        });
        return;
      }

      if (!exists(scriptPath)) {
        mainLog("python script missing", { script, scriptPath, pathProbe: getPathProbe() });
      }
      mainLog("spawn python", { script, scriptPath, cwd: getAppRoot(), command: candidate.command, prefixArgs: candidate.prefixArgs });
      const child = spawn(candidate.command, [...candidate.prefixArgs, scriptPath, ...args], {
        cwd: getAppRoot(),
        windowsHide: true,
        env: getPythonEnv()
      });

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString("utf8");
        options.onStdout?.(chunk.toString("utf8"));
      });
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString("utf8");
        options.onStderr?.(chunk.toString("utf8"));
      });
      child.on("close", (code) => {
        const payload = parseJson(stdout);
        mainLog("python closed", {
          script,
          code,
          stdoutLength: stdout.length,
          stderrLength: stderr.length,
          parsed: Boolean(payload)
        });
        resolve({
          ok: code === 0,
          code,
          data: payload,
          stdout,
          stderr
        });
      });
      child.on("error", (error) => {
        mainLog("python spawn error", { script, command: candidate.command, code: error.code, message: error.message });
        if (error.code === "ENOENT") {
          index += 1;
          trySpawn();
          return;
        }
        resolve({
          ok: false,
          code: -1,
          data: null,
          stdout,
          stderr: error.message
        });
      });
    };

    trySpawn();
  });
}

function getPythonCandidates() {
  const candidates = [];
  const add = (command, prefixArgs = []) => {
    if (command && !candidates.some((item) => item.command === command)) {
      candidates.push({ command, prefixArgs });
    }
  };

  const bundledPython = getBundledPythonPath();
  if (bundledPython) add(bundledPython);
  add(process.env.AUTOWIN_PYTHON);
  add(process.env.DESKTOP_AUTOPILOT_PYTHON);

  if (!isWindows()) {
    add("python3");
    add("python");
    return candidates;
  }

  const localAppData = process.env.LOCALAPPDATA;
  const programFiles = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"]].filter(Boolean);
  const commonRoots = [
    path.join("D:", "Programs", "Python"),
    localAppData ? path.join(localAppData, "Programs", "Python") : "",
    ...programFiles.map((root) => path.join(root, "Python"))
  ].filter(Boolean);

  for (const root of commonRoots) {
    for (const version of ["Python313", "Python312", "Python311", "Python310", "Python39"]) {
      const executable = path.join(root, version, "python.exe");
      if (fs.existsSync(executable)) add(executable);
    }
  }

  add("python");
  add("py", ["-3"]);

  return candidates;
}

function spawnPythonProcess(script, args = []) {
  const runtimePath = getRuntimePath();
  const scriptPath = path.join(runtimePath, script);
  if (!exists(scriptPath)) {
    mainLog("recorder script missing", { script, scriptPath, pathProbe: getPathProbe() });
  }
  for (const candidate of getPythonCandidates()) {
    try {
      mainLog("spawn recorder python", { script, scriptPath, cwd: getAppRoot(), command: candidate.command, prefixArgs: candidate.prefixArgs });
      return spawn(candidate.command, [...candidate.prefixArgs, scriptPath, ...args], {
        cwd: getAppRoot(),
        windowsHide: true,
        env: getPythonEnv()
      });
    } catch (error) {
      mainLog("recorder spawn failed", { script, command: candidate.command, code: error.code, message: error.message });
      continue;
    }
  }
  return null;
}

function getPythonEnv() {
  const paths = [process.env.PATH || ""];
  const bundledPython = getBundledPythonPath();
  const bundledRoot = bundledPython ? path.dirname(bundledPython) : "";
  if (isWindows() && bundledPython) {
    paths.unshift(
      bundledRoot,
      path.join(bundledRoot, "DLLs"),
      path.join(bundledRoot, "Lib", "site-packages", "pywin32_system32")
    );
  }
  return {
    ...process.env,
    PYTHONIOENCODING: "utf-8",
    AUTOWIN_LOG_DIR: logDir(),
    PATH: paths.filter(Boolean).join(path.delimiter)
  };
}

function setApplicationMenu() {
  const netToolsItems = [
    ["dashboard", tr("openNetTools")],
    ["ip-calc", "IP 子网计算器"],
    ["subnet", "子网划分工具"],
    ["mac", "MAC 地址查询"],
    ["ping", tr("netToolsPing")],
    ["traceroute", "Traceroute"],
    ["dns", tr("netToolsDns")],
    ["port-scan", tr("netToolsPorts")],
    ["config", "配置生成器"],
    ["monitor", "网络监控"],
    ["speedtest", "测网速"],
    ["ip-geo", "IP 归属地查询"],
    ["ip-tools", "IP 计算器"],
    ["rfc", tr("netToolsRfc")],
    ["ports", "常用端口列表"],
    ["http", "HTTP 状态码"],
    ["regex", "正则表达式测试"]
  ].map(([tool, label]) => ({
    label,
    click: () => mainWindow?.webContents.send("nettools:open", tool)
  }));

  const template = [
    {
      label: tr("edit"),
      submenu: [
        { role: "undo", label: tr("undo") },
        { role: "redo", label: tr("redo") },
        { type: "separator" },
        { role: "cut", label: tr("cut") },
        { role: "copy", label: tr("copy") },
        { role: "paste", label: tr("paste") },
        { role: "selectAll", label: tr("selectAll") }
      ]
    },
    {
      label: tr("view"),
      submenu: [
        { role: "reload", label: tr("reload") },
        { role: "toggleDevTools", label: tr("devTools") },
        { type: "separator" },
        { role: "resetZoom", label: tr("resetZoom") },
        { role: "zoomIn", label: tr("zoomIn") },
        { role: "zoomOut", label: tr("zoomOut") },
        { type: "separator" },
        { role: "togglefullscreen", label: tr("fullscreen") }
      ]
    },
    {
      label: tr("language"),
      submenu: [
        {
          label: tr("chinese"),
          type: "radio",
          checked: settings.language === "zh",
          click: () => setLanguage("zh")
        },
        {
          label: tr("english"),
          type: "radio",
          checked: settings.language === "en",
          click: () => setLanguage("en")
        }
      ]
    },
    {
      label: tr("theme"),
      submenu: [
        {
          label: tr("themeSystem"),
          type: "radio",
          checked: settings.theme === "system",
          click: () => setTheme("system")
        },
        {
          label: tr("themeLight"),
          type: "radio",
          checked: settings.theme === "light",
          click: () => setTheme("light")
        },
        {
          label: tr("themeDark"),
          type: "radio",
          checked: settings.theme === "dark",
          click: () => setTheme("dark")
        }
      ]
    },
    {
      label: tr("netTools"),
      submenu: [netToolsItems[0], { type: "separator" }, ...netToolsItems.slice(1)]
    },
    {
      label: tr("help"),
      submenu: [
        {
          label: tr("guide"),
          click: () => mainWindow?.webContents.send("help:open", "guide")
        },
        {
          label: tr("helpCenter"),
          click: () => mainWindow?.webContents.send("help:open", "features")
        },
        {
          label: tr("runDoctor"),
          click: () => mainWindow?.webContents.send("help:open", "doctor")
        },
        {
          label: tr("openLogs"),
          click: () => mainWindow?.webContents.send("help:open", "logs")
        },
        {
          label: tr("openSandboxLogs"),
          click: () => mainWindow?.webContents.send("help:open", "sandboxLogs")
        },
        {
          label: tr("openConfigDecrypt"),
          click: () => mainWindow?.webContents.send("help:open", "configDecrypt")
        },
        {
          label: tr("registerLicense"),
          click: () => mainWindow?.webContents.send("help:open", "license")
        },
        { type: "separator" },
        {
          label: tr("about"),
          click: () => mainWindow?.webContents.send("help:open", "about")
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function parseJson(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const lastLine = trimmed.split(/\r?\n/).reverse().find(Boolean);
    if (!lastLine) return null;
    try {
      return JSON.parse(lastLine);
    } catch {
      return null;
    }
  }
}

ipcMain.handle("windows:list", async () => {
  const locked = requireLicense({ windows: [] });
  if (locked) return locked;
  if (!isWindows()) return { ...unsupportedOnLinux("工作台窗口识别"), windows: [] };
  mainLog("ipc windows:list started");
  const result = await runPython("list_windows.py");
  mainLog("ipc windows:list completed", { ok: result.ok, count: result.data?.windows?.length || 0, stderr: result.stderr });
  return result.data || { windows: [], warnings: [result.stderr || tr("listWindowsFailed")] };
});

ipcMain.handle("target:inspect", async (_event, target) => {
  const locked = requireLicense({ elements: [] });
  if (locked) return locked;
  if (!isWindows()) return { ...unsupportedOnLinux("元素检查"), elements: [] };
  const args = [];
  if (target?.pid) args.push("--pid", String(target.pid));
  if (target?.title) args.push("--title", target.title);
  if (target?.depth) args.push("--depth", String(target.depth));
  const result = await runPython("inspect_target.py", args);
  return result.data || { elements: [], warnings: [result.stderr || tr("inspectFailed")] };
});

ipcMain.handle("target:pickElement", async (_event, target) => {
  const locked = requireLicense({ element: null });
  if (locked) return locked;
  if (!isWindows()) return { ...unsupportedOnLinux("元素拾取"), element: null };
  const picked = await createOverlayPick();
  if (!picked.ok) return { element: null, canceled: true, warnings: [] };

  const args = ["--x", String(Math.round(picked.point.x)), "--y", String(Math.round(picked.point.y))];
  if (target?.pid) args.push("--pid", String(target.pid));
  if (target?.title) args.push("--title", target.title);
  const result = await runPython("pick_at_point.py", args);
  return result.data || { element: null, warnings: [result.stderr || tr("pickFailed")] };
});

ipcMain.handle("action:run", async (_event, action) => {
  const locked = requireLicense();
  if (locked) return locked;
  if (!isWindows()) return unsupportedOnLinux("桌面自动化动作执行");
  const result = await runPython("run_action.py", ["--action", JSON.stringify(action)]);
  return result.data || { ok: false, message: result.stderr || tr("actionFailed") };
});

ipcMain.handle("code:generate", async (_event, payload) => {
  const locked = requireLicense({ code: "" });
  if (locked) return locked;
  if (!isWindows()) {
    return {
      ok: true,
      code: "# Linux/Ubuntu 首版暂未开放桌面 UIA/Win32 自动化脚本生成。\n# 可使用 TestTools 的浏览器调试和 Agent 助手，或后续接入 Linux provider 后生成脚本。\n",
      warnings: ["Linux/Ubuntu 首版暂未开放桌面自动化脚本生成。"]
    };
  }
  const result = await runPython("codegen.py", ["--payload", JSON.stringify(payload)]);
  return result.data || { code: "", warnings: [result.stderr || tr("codegenFailed")] };
});

ipcMain.handle("doctor:run", async () => {
  const result = await runPython("doctor.py");
  return result.data || { checks: [], warnings: [result.stderr || tr("doctorFailed")] };
});

ipcMain.handle("monitoring:system", async () => {
  const osMod = require("node:os");
  const fs = require("node:fs");
  const { spawnSync } = require("node:child_process");
  try {
    const cpu = getCpuUsage();
    const mem = getMemoryInfo(osMod, fs);
    const disk = getDiskInfo(spawnSync);
    const procs = getTopProcesses(spawnSync);
    return {
      ok: true,
      system: { hostname: osMod.hostname(), platform: osMod.type(), release: osMod.release(), arch: osMod.arch(), uptime: osMod.uptime() },
      cpu, memory: mem, disk, processes: procs
    };
  } catch (err) {
    return { ok: false, message: err.message };
  }
});

ipcMain.handle("monitoring:services", async () => {
  const { spawnSync } = require("node:child_process");
  if (process.platform === "linux") {
    const services = ["nginx", "sshd", "docker", "containerd"].map(getServiceStatus);
    return { ok: true, services };
  }
  const services = [
    { name: "AutoWin Studio", status: "active" },
    getServiceStatusWindows("Winmgmt"),
    getServiceStatusWindows("TermService"),
    getServiceStatusWindows("EventLog"),
    getServiceStatusWindows("Dnscache")
  ];
  return { ok: true, services };
});

function getCpuUsage() {
  const osMod = require("node:os");
  const cpus = osMod.cpus();
  if (process.platform === "win32") {
    try {
      const result = spawnSync("powershell.exe", ["-NoProfile", "-Command",
        "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;" +
        "$p=(Get-Counter '\\Processor(_Total)\\% Processor Time' -SampleInterval 1 -MaxSamples 2);" +
        "$p.CounterSamplesCookedValue | Select-Object -Last 1"
      ], { encoding: "utf8", windowsHide: true, timeout: 8000 });
      const val = parseFloat((result.stdout || "").trim());
      if (Number.isFinite(val)) return { usage: Math.round(val * 100) / 100, cores: cpus.length, model: cpus[0]?.model || "", loadAvg: osMod.loadavg().map(v => Math.round(v * 100) / 100) };
    } catch {}
  }
  // Linux fallback: read /proc/stat
  try {
    const readStat = () => { const l = fs.readFileSync("/proc/stat", "utf8").split("\n")[0].trim().split(/\s+/); const v = l.slice(1).map(Number); return { idle: v[3] + (v[4] || 0), total: v.reduce((s, x) => s + x, 0) }; };
    const s1 = readStat();
    const { execSync } = require("node:child_process");
    execSync("sleep 0.2", { timeout: 1000 });
    const s2 = readStat();
    const td = s2.total - s1.total;
    const id = s2.idle - s1.idle;
    const usage = td > 0 ? Math.round(((td - id) / td) * 10000) / 100 : 0;
    return { usage, cores: cpus.length, model: cpus[0]?.model || "", loadAvg: osMod.loadavg().map(v => Math.round(v * 100) / 100) };
  } catch {}
  return { usage: 0, cores: cpus.length, model: cpus[0]?.model || "", loadAvg: osMod.loadavg().map(v => Math.round(v * 100) / 100) };
}

function getMemoryInfo(osMod, fsMod) {
  const total = osMod.totalmem();
  const free = osMod.freemem();
  let buffers = 0, cached = 0;
  if (process.platform === "linux") {
    try {
      const meminfo = fsMod.readFileSync("/proc/meminfo", "utf8");
      const gv = (k) => { const m = meminfo.match(new RegExp(`${k}:\\s+(\\d+)`)); return m ? Number(m[1]) * 1024 : 0; };
      buffers = gv("Buffers"); cached = gv("Cached") + gv("SReclaimable");
    } catch {}
  }
  const used = total - free - buffers - cached;
  return { total, used: used > 0 ? used : total - free, free, buffers, cached, usagePercent: total > 0 ? Math.round((used > 0 ? used : total - free) / total * 10000) / 100 : 0 };
}

function getDiskInfo(spawnSyncFn) {
  try {
    if (process.platform === "win32") {
      const r = spawnSyncFn("powershell.exe", ["-NoProfile", "-Command",
        "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;" +
        "Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Select-Object DeviceID,Size,FreeSpace,FileSystem | ConvertTo-Json -Compress"
      ], { encoding: "utf8", windowsHide: true, timeout: 5000 });
      const parsed = JSON.parse(r.stdout || "[]");
      const disks = (Array.isArray(parsed) ? parsed : [parsed]);
      return disks.map(d => {
        const size = Number(d.Size) || 0;
        const free = Number(d.FreeSpace) || 0;
        const used = size - free;
        return { filesystem: d.DeviceID || "", size: formatBytes(size), used: formatBytes(used), available: formatBytes(free), usePercent: size > 0 ? Math.round(used / size * 100) + "%" : "0%", mount: d.DeviceID || "" };
      });
    }
    const r = spawnSyncFn("df", ["-h", "-x", "tmpfs", "-x", "devtmpfs", "-x", "squashfs"], { encoding: "utf8", timeout: 3000 });
    if (r.status !== 0 || !r.stdout) return [];
    return r.stdout.trim().split("\n").slice(1).map(line => {
      const p = line.trim().split(/\s+/);
      return { filesystem: p[0] || "", size: p[1] || "", used: p[2] || "", available: p[3] || "", usePercent: p[4] || "", mount: p[5] || "/" };
    }).filter(d => d.mount);
  } catch { return []; }
}

function getTopProcesses(spawnSyncFn) {
  try {
    if (process.platform === "win32") {
      const r = spawnSyncFn("powershell.exe", ["-NoProfile", "-Command",
        "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;" +
        "Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 20 Name,Id,CPU,WorkingSet64 | ConvertTo-Json -Compress"
      ], { encoding: "utf8", windowsHide: true, timeout: 5000 });
      const parsed = JSON.parse(r.stdout || "[]");
      return (Array.isArray(parsed) ? parsed : [parsed]).map(p => ({
        pid: p.Id, user: "", cpu: Math.round(Number(p.CPU || 0) * 100) / 100, mem: 0,
        memMB: Math.round(Number(p.WorkingSet64 || 0) / 1024 / 1024),
        command: p.Name || ""
      }));
    }
    const r = spawnSyncFn("ps", ["aux", "--sort=-%mem"], { encoding: "utf8", timeout: 3000 });
    if (!r.stdout) return [];
    return r.stdout.trim().split("\n").slice(1, 21).map(line => {
      const p = line.trim().split(/\s+/);
      return { user: p[0] || "", pid: Number(p[1]) || 0, cpu: Number(p[2]) || 0, mem: Number(p[3]) || 0, command: p.slice(10).join(" ").slice(0, 120) || "" };
    });
  } catch { return []; }
}

function getServiceStatus(name) {
  try {
    const r = spawnSync("systemctl", ["is-active", name], { encoding: "utf8", timeout: 3000 });
    const s = (r.stdout || "").trim();
    return { name, status: ["active", "inactive", "failed"].includes(s) ? s : "unknown" };
  } catch { return { name, status: "unknown" }; }
}

function getServiceStatusWindows(name) {
  try {
    const r = spawnSync("powershell.exe", ["-NoProfile", "-Command",
      `(Get-Service -Name '${name}' -ErrorAction SilentlyContinue).Status.ToString()`
    ], { encoding: "utf8", windowsHide: true, timeout: 3000 });
    const s = (r.stdout || "").trim().toLowerCase();
    return { name, status: s === "running" ? "active" : s === "stopped" ? "inactive" : "unknown" };
  } catch { return { name, status: "unknown" }; }
}

function formatBytes(value) {
  const bytes = Number(value || 0);
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

ipcMain.handle("project:saveScript", async (_event, payload) => {
  const locked = requireLicense();
  if (locked) return locked;
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: tr("saveScriptTitle"),
    defaultPath: payload?.name || "desktop_test.py",
    filters: [{ name: tr("pythonScript"), extensions: ["py"] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  const fs = require("node:fs/promises");
  await fs.writeFile(filePath, payload?.code || "", "utf8");
  return { ok: true, path: filePath, url: pathToFileURL(filePath).toString() };
});

ipcMain.handle("recorder:start", async (_event, target) => {
  const locked = requireLicense();
  if (locked) return locked;
  if (!isWindows()) return unsupportedOnLinux("录制");
  if (recorderProcess) return { ok: true, alreadyRunning: true };

  const args = [];
  if (target?.pid) args.push("--pid", String(target.pid));
  if (target?.title) args.push("--title", target.title);
  recorderProcess = spawnPythonProcess("recorder.py", args);

  if (!recorderProcess) {
    return { ok: false, message: tr("pythonMissing") };
  }

  let buffer = "";
  recorderProcess.stdout.on("data", (chunk) => {
    buffer += chunk.toString("utf8");
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";
    for (const line of lines) {
      const event = parseJson(line);
      if (event) mainWindow?.webContents.send("recorder:event", event);
    }
  });
  recorderProcess.stderr.on("data", (chunk) => {
    mainWindow?.webContents.send("recorder:log", chunk.toString("utf8"));
  });
  recorderProcess.on("close", () => {
    recorderProcess = null;
    mainWindow?.webContents.send("recorder:stopped");
  });
  recorderProcess.on("error", (error) => {
    recorderProcess = null;
    mainWindow?.webContents.send("recorder:log", error.message);
  });

  return { ok: true };
});

ipcMain.handle("recorder:stop", async () => {
  if (!recorderProcess) return { ok: true, alreadyStopped: true };
  recorderProcess.kill();
  recorderProcess = null;
  return { ok: true };
});

ipcMain.handle("settings:get", async () => ({
  ...settings,
  license: getLicenseState(),
  platform: platformInfo()
}));

ipcMain.handle("settings:setTheme", async (_event, theme) => {
  setTheme(theme);
  return settings;
});

ipcMain.handle("license:activate", async (_event, key) => activateLicense(key));

ipcMain.handle("license:get", async () => getLicenseState());

ipcMain.handle("license:remove", async () => removeLicense());

ipcMain.handle("logs:read", async () => readLogs());

ipcMain.handle("logs:clear", async () => {
  for (const name of ["main.log", "runtime.log"]) {
    fs.writeFileSync(logFile(name), "", "utf8");
  }
  mainLog("logs cleared");
  return readLogs();
});

ipcMain.handle("logs:export", async () => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: "导出 AutoWin Studio 诊断日志",
    defaultPath: `autowin-diagnostics-${new Date().toISOString().slice(0, 10)}.txt`,
    filters: [{ name: "Text", extensions: ["txt"] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  const logs = readLogs();
  fs.writeFileSync(filePath, logs.combined, "utf8");
  return { ok: true, path: filePath };
});

ipcMain.handle("sandboxLog:read", async (_event, requestedPath) => {
  const locked = requireLicense({ text: "", path: requestedPath || "", defaultPath: defaultSandboxLogPath() });
  if (locked) return locked;
  if (!isWindows()) {
    return {
      ...unsupportedOnLinux("Windows 沙箱日志分析"),
      text: "",
      path: requestedPath || "",
      defaultPath: "",
      error: "Linux/Ubuntu 首版暂不支持 Windows 沙箱日志分析。"
    };
  }
  const filePath = requestedPath === "__DEFAULT__" ? defaultSandboxLogPath() : requestedPath || settings.sandboxLogPath || defaultSandboxLogPath();
  settings.sandboxLogPath = filePath;
  saveSettings();
  return readSandboxLog(filePath);
});

ipcMain.handle("sandboxLog:select", async () => {
  const locked = requireLicense({ text: "", path: settings.sandboxLogPath || defaultSandboxLogPath(), defaultPath: defaultSandboxLogPath() });
  if (locked) return locked;
  if (!isWindows()) {
    return {
      ...unsupportedOnLinux("Windows 沙箱日志分析"),
      text: "",
      path: "",
      defaultPath: "",
      error: "Linux/Ubuntu 首版暂不支持 Windows 沙箱日志分析。"
    };
  }
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: "选择 Windows 沙箱 main.log",
    defaultPath: settings.sandboxLogPath || defaultSandboxLogPath(),
    filters: [
      { name: "Log", extensions: ["log", "txt"] },
      { name: "All Files", extensions: ["*"] }
    ],
    properties: ["openFile"]
  });
  if (canceled || !filePaths?.[0]) return { canceled: true, ...(await readSandboxLog(settings.sandboxLogPath || defaultSandboxLogPath())) };
  settings.sandboxLogPath = filePaths[0];
  saveSettings();
  return readSandboxLog(filePaths[0]);
});

ipcMain.handle("configDecrypt:select", async () => {
  const locked = requireLicense();
  if (locked) return locked;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: tr("openConfigDecrypt"),
    defaultPath: app.getPath("downloads"),
    filters: [
      { name: "Config / Log", extensions: ["json", "conf", "txt", "sdp", "log"] },
      { name: "All Files", extensions: ["*"] }
    ],
    properties: ["openFile"]
  });
  if (canceled || !filePaths?.[0]) return { ok: false, canceled: true };
  return decryptFile(filePaths[0]);
});

ipcMain.handle("configDecrypt:decrypt", async (_event, filePath) => {
  const locked = requireLicense();
  if (locked) return locked;
  return decryptFile(filePath);
});

ipcMain.handle("configDecrypt:save", async (_event, payload = {}) => {
  const locked = requireLicense();
  if (locked) return locked;
  const defaultName = payload.sourcePath ? `${path.basename(payload.sourcePath)}.decrypt.txt` : "config-decrypt-result.txt";
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: tr("openConfigDecrypt"),
    defaultPath: defaultName,
    filters: [
      { name: "Text", extensions: ["txt"] },
      { name: "JSON", extensions: ["json"] },
      { name: "All Files", extensions: ["*"] }
    ]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  fs.writeFileSync(filePath, payload.text || "", "utf8");
  return { ok: true, path: filePath, url: pathToFileURL(filePath).toString() };
});

function writeHelmChartTemp(files = {}) {
  const chartDir = path.join(app.getPath("temp"), `autowin-helm-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  fs.mkdirSync(chartDir, { recursive: true });
  for (const [relativePath, content] of Object.entries(files)) {
    const safeParts = String(relativePath)
      .split(/[\\/]+/)
      .filter((part) => part && part !== "." && part !== "..");
    if (!safeParts.length) continue;
    const targetPath = path.join(chartDir, ...safeParts);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, String(content || ""), "utf8");
  }
  return chartDir;
}

function decodeProcessOutput(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  const buffer = Buffer.isBuffer(value) ? value : Buffer.from(value);
  const encodings = process.platform === "win32" ? ["utf-8", "gb18030", "gbk"] : ["utf-8"];
  for (const encoding of encodings) {
    try {
      return new TextDecoder(encoding, { fatal: true }).decode(buffer);
    } catch {
      // Try the next likely console encoding.
    }
  }
  return buffer.toString("utf8");
}

function runHelm(args, cwd) {
  const helmCommand = resolveExecutable("helm");
  if (!helmCommand) {
    return {
      ok: false,
      exitCode: -1,
      stdout: "",
      stderr: "未找到 helm 命令。",
      output: "未找到 helm 命令。请先安装 Helm，并确认 helm 已加入系统 PATH。Windows 可安装后重新打开本软件；Ubuntu 可执行：sudo apt install helm 或按 Helm 官方方式安装。"
    };
  }
  const result = spawnSync(helmCommand, args, {
    cwd,
    encoding: "buffer",
    shell: false,
    windowsHide: true,
    timeout: 60000
  });
  if (result.error) {
    const message = result.error.code === "ETIMEDOUT" ? "Helm 命令执行超时。" : result.error.message;
    return {
      ok: false,
      exitCode: -1,
      stdout: "",
      stderr: message,
      output: message
    };
  }
  const stdout = decodeProcessOutput(result.stdout);
  const stderr = decodeProcessOutput(result.stderr);
  return {
    ok: result.status === 0,
    exitCode: result.status ?? 0,
    stdout,
    stderr,
    output: `${stdout}${stderr ? `\n${stderr}` : ""}`.trim()
  };
}

ipcMain.handle("helm:selectYaml", async () => {
  const locked = requireLicense();
  if (locked) return locked;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: "选择 Kubernetes YAML",
    defaultPath: app.getPath("documents"),
    filters: [
      { name: "Kubernetes YAML", extensions: ["yaml", "yml"] },
      { name: "All Files", extensions: ["*"] }
    ],
    properties: ["openFile"]
  });
  if (canceled || !filePaths?.[0]) return { ok: false, canceled: true };
  const filePath = filePaths[0];
  return {
    ok: true,
    path: filePath,
    name: path.basename(filePath),
    text: fs.readFileSync(filePath, "utf8")
  };
});

ipcMain.handle("helm:run", async (_event, payload = {}) => {
  const locked = requireLicense();
  if (locked) return locked;
  const command = ["lint", "template", "package"].includes(payload.command) ? payload.command : "lint";
  const chartDir = writeHelmChartTemp(payload.files || {});
  const releaseName = String(payload.releaseName || "preview").replace(/[^a-zA-Z0-9-]/g, "-") || "preview";
  const requestedValues = String(payload.valuesFile || "").replace(/[\\/]/g, "");
  const valuesFile = /^values(?:-[a-z0-9-]+)?\.yaml$/i.test(requestedValues) ? path.join(chartDir, requestedValues) : "";
  const valuesArgs = valuesFile && fs.existsSync(valuesFile) ? ["-f", valuesFile] : [];
  let args;
  let packageFiles = [];

  if (command === "lint") {
    args = ["lint", chartDir, ...valuesArgs];
  } else if (command === "template") {
    args = ["template", releaseName, chartDir, ...valuesArgs];
  } else {
    const destination = path.join(app.getPath("temp"), `autowin-helm-packages-${Date.now()}`);
    fs.mkdirSync(destination, { recursive: true });
    args = ["package", chartDir, "--destination", destination];
  }

  const result = runHelm(args, chartDir);
  const packageDir = args?.[args.indexOf("--destination") + 1];
  if (command === "package" && packageDir && fs.existsSync(packageDir)) {
    packageFiles = fs.readdirSync(packageDir)
      .filter((file) => file.endsWith(".tgz"))
      .map((file) => path.join(packageDir, file));
  }
  return {
    ...result,
    command: `helm ${args.join(" ")}`,
    chartDir,
    packageFiles,
    message: result.ok ? "Helm 命令执行完成" : "Helm 命令执行失败，请确认本机已安装 helm 并加入 PATH"
  };
});

ipcMain.handle("language:set", async (_event, language) => {
  setLanguage(language);
  return settings;
});

ipcMain.handle("app:info", async () => ({
  name: tr("appName"),
  version: app.getVersion(),
  appId: APP_ID,
  userData: app.getPath("userData"),
  iconPath: getAppIconPath() || "",
  platform: platformInfo(),
  license: getLicenseState()
}));

ipcMain.handle("browser:openExternal", async (_event, payload = {}) => {
  const locked = requireLicense();
  if (locked) return locked;
  const url = normalizeUrl(payload.url || "");
  const engine = payload.engine || "default";
  if (!url) return { ok: false, message: "URL is required." };
  try {
    if (engine === "firefox") return launchBrowser(isWindows() ? ["firefox.exe"] : ["firefox", "firefox-esr"], url);
    if (engine === "ie") {
      if (!isWindows()) return { ok: false, message: "IE 仅 Windows 可用，Linux/Ubuntu 请使用 Chromium、Chrome 或 Firefox。" };
      return launchBrowser(
        [
          path.join(process.env.ProgramFiles || "", "Internet Explorer", "iexplore.exe"),
          path.join(process.env["ProgramFiles(x86)"] || "", "Internet Explorer", "iexplore.exe"),
          "iexplore.exe"
        ],
        url
      );
    }
    if (engine === "chrome") {
      return launchBrowser(
        isWindows()
          ? [
              path.join(process.env.ProgramFiles || "", "Google", "Chrome", "Application", "chrome.exe"),
              path.join(process.env["ProgramFiles(x86)"] || "", "Google", "Chrome", "Application", "chrome.exe"),
              "chrome.exe"
            ]
          : ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"],
        url
      );
    }
    await shell.openExternal(url);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});

registerNetToolsHandlers({
  ipcMain,
  shell,
  getMainWindow: () => mainWindow
});

app.setName("AutoWin Studio");
app.setAppUserModelId(APP_ID);
app.whenReady().then(() => {
  loadSettings();
  mainLog("app ready", {
    version: app.getVersion(),
    userData: app.getPath("userData"),
    pathProbe: getPathProbe(),
    path: process.env.PATH
  });
  app.setName(tr("appName"));
  setApplicationMenu();
  createWindow();
});

function readLogs() {
  const read = (name) => {
    try {
      return fs.readFileSync(logFile(name), "utf8");
    } catch {
      return "";
    }
  };
  const main = read("main.log");
  const runtime = read("runtime.log");
  return {
    dir: logDir(),
    main,
    runtime,
    combined: [
      "=== AutoWin Studio Diagnostics ===",
      `Time: ${new Date().toISOString()}`,
      `App version: ${app.getVersion()}`,
      `User data: ${app.getPath("userData")}`,
      `Resources: ${process.resourcesPath}`,
      `Selected runtime: ${getRuntimePath()}`,
      `Selected bundled Python: ${getBundledPythonPath() || "(not found)"}`,
      `Path probe: ${JSON.stringify(getPathProbe(), null, 2)}`,
      "",
      "=== main.log ===",
      main || "(empty)",
      "",
      "=== runtime.log ===",
      runtime || "(empty)"
    ].join("\n")
  };
}

function defaultSandboxLogPath() {
  const publicDir = process.env.PUBLIC || path.join(process.env.SystemDrive || "C:", "Users", "Public");
  return path.join(publicDir, "SafetyWork", "logs", "main.log");
}

function readSandboxLog(filePath) {
  try {
    const stats = fs.statSync(filePath);
    const maxBytes = 2 * 1024 * 1024;
    const start = Math.max(0, stats.size - maxBytes);
    const fd = fs.openSync(filePath, "r");
    const buffer = Buffer.alloc(stats.size - start);
    fs.readSync(fd, buffer, 0, buffer.length, start);
    fs.closeSync(fd);
    return {
      ok: true,
      path: filePath,
      defaultPath: defaultSandboxLogPath(),
      truncated: start > 0,
      size: stats.size,
      modifiedAt: stats.mtime.toISOString(),
      text: buffer.toString("utf8")
    };
  } catch (error) {
    return {
      ok: false,
      path: filePath,
      defaultPath: defaultSandboxLogPath(),
      truncated: false,
      size: 0,
      modifiedAt: "",
      text: "",
      error: error.message
    };
  }
}

function normalizeUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed;
  if (/^localhost(:\d+)?(\/|$)/i.test(trimmed)) return `http://${trimmed}`;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

function launchBrowser(candidates, url) {
  for (const candidate of candidates.filter(Boolean)) {
    const command = resolveExecutable(candidate);
    if (!command) continue;
    try {
      const child = spawn(command, [url], { detached: true, stdio: "ignore", windowsHide: false });
      child.unref();
      return { ok: true, command };
    } catch {
      continue;
    }
  }
  return { ok: false, message: "未找到对应浏览器，请确认已安装。" };
}

function resolveExecutable(candidate) {
  if (!candidate) return "";
  if (candidate.includes(":") || candidate.includes("\\") || candidate.includes("/")) {
    return fs.existsSync(candidate) ? candidate : "";
  }
  const lookup = process.platform === "win32"
    ? spawnSync("where", [candidate], { encoding: "buffer", windowsHide: true })
    : spawnSync("sh", ["-lc", `command -v ${candidate}`], { encoding: "buffer" });
  if (lookup.status !== 0) return "";
  return decodeProcessOutput(lookup.stdout).split(/\r?\n/).find(Boolean) || "";
}

app.on("window-all-closed", () => {
  if (recorderProcess) recorderProcess.kill();
  closePickerOverlays();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
