const { app, BrowserWindow, ipcMain, dialog, Menu, screen, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { execFileSync, spawn, spawnSync } = require("node:child_process");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const os = require("node:os");
const { maskLicenseKey, normalizeLicenseKey, verifyLicenseKey } = require("../shared/license");
const { decryptFile } = require("../shared/configDecryptor");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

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
let activePackagerBuild = null;
let settings = { ...DEFAULT_SETTINGS, license: { ...DEFAULT_SETTINGS.license } };
let pickerOverlayWindows = [];

function isPackagerGuiMode() {
  return process.argv.includes("--packager-gui") || process.env.AUTOWIN_PACKAGER_GUI === "1";
}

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
    doctorFailed: "运行环境检查失败。",
    monitorPlatform: "监控平台",
    monitorDesc: "实时监控系统性能、服务状态和运行环境",
    monitorRefresh: "刷新监控",
    monitorStartCheck: "开始检查",
    hostname: "主机名",
    system: "系统",
    uptime: "运行时间",
    load: "负载",
    cpuLabel: "CPU",
    memoryLabel: "内存",
    diskLabel: "磁盘",
    serviceStatus: "服务状态",
    topProcesses: "Top 进程",
    pid: "PID",
    user: "用户",
    cpuPercent: "CPU%",
    memPercent: "内存%",
    command: "命令",
    realtimeData: "数据实时刷新中",
    dataUnavailable: "监控数据不可用"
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
    doctorFailed: "Runtime check failed.",
    monitorPlatform: "Monitor Platform",
    monitorDesc: "Real-time system performance, service status and runtime monitoring",
    monitorRefresh: "Refresh",
    monitorStartCheck: "Start Check",
    hostname: "Hostname",
    system: "System",
    uptime: "Uptime",
    load: "Load",
    cpuLabel: "CPU",
    memoryLabel: "Memory",
    diskLabel: "Disk",
    serviceStatus: "Service Status",
    topProcesses: "Top Processes",
    pid: "PID",
    user: "User",
    cpuPercent: "CPU%",
    memPercent: "MEM%",
    command: "Command",
    realtimeData: "Real-time data refreshing",
    dataUnavailable: "Monitoring data unavailable"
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
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const localTs = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const line = `[${localTs}] ${message}${extras ? ` ${extras}` : ""}\n`;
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
  const permanent = Boolean(verification.permanent);
  const expiresAt = activated ? verification.expiresAt || "" : "";
  let daysRemaining = null;
  if (activated && !permanent && expiresAt) {
    const expiresTime = new Date(expiresAt).getTime();
    if (!Number.isNaN(expiresTime)) {
      daysRemaining = Math.max(0, Math.ceil((expiresTime - Date.now()) / 86400000));
    }
  }
  return {
    activated,
    keyMasked: activated ? maskLicenseKey(key) : "",
    activatedAt: activated ? settings.license?.activatedAt || "" : "",
    plan: activated ? verification.plan || "" : "",
    expiresAt,
    permanent,
    daysRemaining,
    expired: activated && !permanent && (daysRemaining !== null && daysRemaining <= 0)
  };
}

function activateLicense(key) {
  const normalized = normalizeLicenseKey(key);
  const verification = verifyLicenseKey(normalized);
  if (!verification.ok) {
    settings.license = { ...DEFAULT_SETTINGS.license };
    saveSettings();
    return { ok: false, ...getLicenseState(), message: tr("licenseInvalid") };
  }
  settings.license = {
    activated: true,
    key: normalized,
    activatedAt: settings.license?.activatedAt || toLocalISOString(),
    plan: verification.plan || "",
    expiresAt: verification.expiresAt || ""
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
  if (_csAppMode && _csAppMode.isCSMode && _csAppMode.isCSMode()) {
    if (_csLicense && _csLicense.isLicenseValid()) return null;
    return {
      ok: false,
      licenseRequired: true,
      message: "服务端授权验证未通过，请联系管理员",
      warnings: ["服务端授权验证未通过"],
      ...fallback
    };
  }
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
  if (fs.existsSync(packagedIcon)) return packagedIcon;
  const root = getAppRoot();
  const devIcons = [path.join(root, "app-icon.ico"), path.join(root, "build", "app-icon.ico"), path.join(root, "build", "icon.ico")];
  return devIcons.find((icon) => fs.existsSync(icon));
}

function getAppIconUrl() {
  const iconPath = getAppIconPath();
  return iconPath ? pathToFileURL(iconPath).href : "";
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
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: "#f4f6f8",
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
        webviewTag: true
      }
    });
  mainWindow.setMenuBarVisibility(false);

  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"), {
    hash: isPackagerGuiMode() ? "packager" : ""
  });
  getProxyServer().setMainWindow(mainWindow);
  getCsUpdater().initUpdater(mainWindow, getCsApiClient());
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
  if (bundledPython) {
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
  // The renderer owns the visible menu bar. Keep Electron's native menu hidden.
  Menu.setApplicationMenu(null);
  mainWindow?.setMenuBarVisibility(false);
  return;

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

function runRendererMenuCommand(command) {
  const win = BrowserWindow.getFocusedWindow() || mainWindow;
  const wc = win?.webContents;
  if (!win || !wc) return { ok: false };

  switch (command) {
    case "undo":
      wc.undo();
      break;
    case "redo":
      wc.redo();
      break;
    case "cut":
      wc.cut();
      break;
    case "copy":
      wc.copy();
      break;
    case "paste":
      wc.paste();
      break;
    case "selectAll":
      wc.selectAll();
      break;
    case "reload":
      wc.reload();
      break;
    case "devTools":
      wc.toggleDevTools();
      break;
    case "resetZoom":
      wc.setZoomLevel(0);
      break;
    case "zoomIn":
      wc.setZoomLevel(wc.getZoomLevel() + 1);
      break;
    case "zoomOut":
      wc.setZoomLevel(wc.getZoomLevel() - 1);
      break;
    case "fullscreen":
      win.setFullScreen(!win.isFullScreen());
      break;
    case "minimize":
      win.minimize();
      break;
    case "maximize":
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.maximize();
      }
      break;
    case "close":
      win.close();
      break;
    default:
      return { ok: false };
  }
  return { ok: true };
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

function runGit(args, fallback = "") {
  try {
    return execFileSync("git", args, { cwd: DEV_ROOT, encoding: "utf8" }).trim();
  } catch {
    return fallback;
  }
}

function getPackagerBranches() {
  const output = runGit(["branch", "--list"], "main");
  return output.split(/\r?\n/).map((line) => line.replace(/^\*?\s+/, "").trim()).filter(Boolean);
}

function getCurrentPackagerBranch() {
  return runGit(["branch", "--show-current"], "main") || "main";
}

function hasPackagerChanges() {
  return Boolean(runGit(["status", "--porcelain"], ""));
}

function switchPackagerBranch(branch) {
  const result = spawnSync("git", ["checkout", branch], { cwd: DEV_ROOT, encoding: "utf8", windowsHide: true });
  return result.status === 0;
}

function normalizePackagerOutputDir(rawOutput, fallback = "release") {
  return path.resolve(DEV_ROOT, String(rawOutput || "").trim() || fallback);
}

function stagePackagerIcon(rawIcon) {
  const icon = String(rawIcon || "app-icon.ico").trim() || "app-icon.ico";
  const source = path.isAbsolute(icon) ? icon : path.resolve(DEV_ROOT, icon);
  if (!fs.existsSync(source)) {
    throw new Error(`图标文件不存在: ${source}`);
  }

  const ext = path.extname(source).toLowerCase();
  if (![".ico", ".png"].includes(ext)) {
    throw new Error("图标文件仅支持 .ico 或 .png");
  }

  const defaultIcon = path.resolve(DEV_ROOT, "app-icon.ico");
  if (path.resolve(source).toLowerCase() === defaultIcon.toLowerCase()) {
    return "app-icon.ico";
  }

  const relative = path.relative(DEV_ROOT, source);
  const insideRoot = relative && !relative.startsWith("..") && !path.isAbsolute(relative);
  if (insideRoot) return relative.split(path.sep).join("/");

  const stats = fs.statSync(source);
  const hash = crypto
    .createHash("sha1")
    .update(`${path.resolve(source).toLowerCase()}:${stats.size}:${stats.mtimeMs}`)
    .digest("hex")
    .slice(0, 10);
  const safeName = path.basename(source).replace(/[^a-zA-Z0-9._-]/g, "_") || `icon${ext}`;
  const relativeDest = path.join("build", "custom-icons", `${hash}-${safeName}`);
  const dest = path.resolve(DEV_ROOT, relativeDest);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(source, dest);
  return relativeDest.split(path.sep).join("/");
}

function findPackagerFiles(outputDir, config, type) {
  if (!fs.existsSync(outputDir)) return [];
  const productName = String(config.productName || "").trim().toLowerCase();
  const version = String(config.version || "").trim().toLowerCase();
  return fs.readdirSync(outputDir)
    .filter((file) => {
      const lower = file.toLowerCase();
      if (type === "web") return lower.endsWith(".tar.gz") && (!productName || lower.startsWith(`${productName}-${version}-linux-x64`));
      if (config.platform === "linux") return lower.endsWith(".appimage") || lower.endsWith(".deb");
      return lower.endsWith(".exe");
    })
    .map((file) => path.join(outputDir, file))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
}

function sendPackagerEvent(payload) {
  mainWindow?.webContents.send("packager:build-event", payload);
}

function startPackagerProcess(type, config = {}) {
  if (activePackagerBuild) {
    return { ok: false, message: "当前有正在进行的构建任务", activeBuild: { id: activePackagerBuild.id, type: activePackagerBuild.type } };
  }
  if (type === "electron" && (!Array.isArray(config.targets) || config.targets.length === 0)) {
    return { ok: false, message: "请至少选择一个输出产物" };
  }

  const originalBranch = getCurrentPackagerBranch();
  const branchSwitched = type === "electron" && config.branch && config.branch !== originalBranch;
  if (branchSwitched) {
    if (hasPackagerChanges()) return { ok: false, message: "当前有未提交的更改，请先提交或暂存后再切换分支打包" };
    if (!switchPackagerBranch(config.branch)) return { ok: false, message: `无法切换到分支 ${config.branch}` };
  }

  const buildId = crypto.randomUUID();
  const runner = type === "web" ? "package-web-runner.js" : "package-runner.js";
  const runnerPath = path.join(DEV_ROOT, "build", runner);
  let stagedIcon = "app-icon.ico";
  try {
    if (type === "electron") stagedIcon = stagePackagerIcon(config.icon || "app-icon.ico");
  } catch (error) {
    if (branchSwitched) switchPackagerBranch(originalBranch);
    return { ok: false, message: error.message || "图标文件处理失败" };
  }
  const options = type === "web"
    ? {
        productName: config.productName || "autowin-studio-server",
        version: config.version || app.getVersion(),
        output: config.output || "release"
      }
    : {
        productName: config.productName || "AutoWin Studio",
        appId: config.appId || APP_ID,
        version: config.version || app.getVersion(),
        platform: config.platform || (process.platform === "linux" ? "linux" : "win"),
        targets: config.targets,
        icon: stagedIcon,
        output: config.output || "release",
        skipPython: Boolean(config.skipPython),
        refreshPython: Boolean(config.refreshPython)
      };

  const child = spawn(process.env.NODE || process.execPath, [runnerPath, JSON.stringify(options)], {
    cwd: DEV_ROOT,
    env: {
      ...process.env,
      ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://npmmirror.com/mirrors/electron/",
      ELECTRON_BUILDER_BINARIES_MIRROR: process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://npmmirror.com/mirrors/electron-builder-binaries/"
    },
    shell: process.platform === "win32",
    windowsHide: true
  });

  activePackagerBuild = {
    id: buildId,
    type,
    config: options,
    child,
    startTime: Date.now(),
    originalBranch,
    branchSwitched
  };

  const onData = (chunk, stderr = false) => {
    const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
    for (const line of lines) sendPackagerEvent({ type: "log", text: stderr ? `[stderr] ${line}` : line, stderr });
  };
  child.stdout.on("data", (chunk) => onData(chunk));
  child.stderr.on("data", (chunk) => onData(chunk, true));
  child.on("close", (code) => {
    const outputDir = normalizePackagerOutputDir(options.output || "release");
    if (activePackagerBuild?.branchSwitched) switchPackagerBranch(activePackagerBuild.originalBranch);
    activePackagerBuild = null;
    if (code === 0) {
      sendPackagerEvent({ type: "complete", ok: true, buildId, outputDir, files: findPackagerFiles(outputDir, options, type) });
    } else {
      sendPackagerEvent({ type: "error", message: `构建进程退出码: ${code}` });
    }
  });
  child.on("error", (error) => {
    if (activePackagerBuild?.branchSwitched) switchPackagerBranch(activePackagerBuild.originalBranch);
    activePackagerBuild = null;
    sendPackagerEvent({ type: "error", message: `启动构建进程失败: ${error.message}` });
  });

  sendPackagerEvent({ type: "log", text: `构建任务已启动: ${buildId}` });
  return { ok: true, buildId };
}

ipcMain.handle("windows:list", async () => {
  const locked = requireLicense({ windows: [] });
  if (locked) return locked;
  mainLog("ipc windows:list started");
  const result = await runPython("list_windows.py");
  mainLog("ipc windows:list completed", { ok: result.ok, count: result.data?.windows?.length || 0, stderr: result.stderr });
  return result.data || { windows: [], warnings: [result.stderr || tr("listWindowsFailed")] };
});

ipcMain.handle("target:inspect", async (_event, target) => {
  const locked = requireLicense({ elements: [] });
  if (locked) return locked;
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
  const result = await runPython("run_action.py", ["--action", JSON.stringify(action)]);
  return result.data || { ok: false, message: result.stderr || tr("actionFailed") };
});

ipcMain.handle("code:generate", async (_event, payload) => {
  const locked = requireLicense({ code: "" });
  if (locked) return locked;
  const result = await runPython("codegen.py", ["--payload", JSON.stringify(payload)]);
  return result.data || { code: "", warnings: [result.stderr || tr("codegenFailed")] };
});

ipcMain.handle("doctor:run", async () => {
  const result = await runPython("doctor.py");
  return result.data || { checks: [], warnings: [result.stderr || tr("doctorFailed")] };
});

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
  license: getLicenseState()
}));

ipcMain.handle("settings:setTheme", async (_event, theme) => {
  setTheme(theme);
  return settings;
});

ipcMain.handle("app-menu:command", async (_event, command) => runRendererMenuCommand(command));

ipcMain.handle("license:activate", async (_event, key) => activateLicense(key));

ipcMain.handle("license:get", async () => getLicenseState());

ipcMain.handle("license:remove", async () => removeLicense());

ipcMain.handle("logs:read", async (_event, params) => readLogs(params));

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
    defaultPath: `autowin-diagnostics-${toLocalISOString().slice(0, 10)}.txt`,
    filters: [{ name: "Text", extensions: ["txt"] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  const main = (function () { try { return fs.readFileSync(logFile("main.log"), "utf8"); } catch { return ""; } })();
  const runtime = (function () { try { return fs.readFileSync(logFile("runtime.log"), "utf8"); } catch { return ""; } })();
  const combined = [
    "=== AutoWin Studio Diagnostics ===",
    "Time: " + toLocalISOString(),
    "App version: " + app.getVersion(),
    "User data: " + app.getPath("userData"),
    "Resources: " + process.resourcesPath,
    "Selected runtime: " + getRuntimePath(),
    "Selected bundled Python: " + getBundledPythonPath() || "(not found)",
    "",
    "=== main.log ===",
    main || "(empty)",
    "",
    "=== runtime.log ===",
    runtime || "(empty)"
  ].join("\n");
  fs.writeFileSync(filePath, combined, "utf8");
  return { ok: true, path: filePath };
});

ipcMain.handle("sandboxLog:read", async (_event, requestedPath) => {
  const locked = requireLicense({ text: "", path: requestedPath || "", defaultPath: defaultSandboxLogPath() });
  if (locked) return locked;
  const filePath = requestedPath === "__DEFAULT__" ? defaultSandboxLogPath() : requestedPath || settings.sandboxLogPath || defaultSandboxLogPath();
  settings.sandboxLogPath = filePath;
  saveSettings();
  return readSandboxLog(filePath);
});

ipcMain.handle("sandboxLog:select", async () => {
  const locked = requireLicense({ text: "", path: settings.sandboxLogPath || defaultSandboxLogPath(), defaultPath: defaultSandboxLogPath() });
  if (locked) return locked;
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
  const locked = requireLicense({ text: "", path: "", defaultPath: "" });
  if (locked) return locked;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: "选择配置文件",
    filters: [
      { name: "Config", extensions: ["conf", "cfg", "config", "txt", "xml", "json", "ini", "properties", "sdp"] },
      { name: "All Files", extensions: ["*"] }
    ],
    properties: ["openFile"]
  });
  if (canceled || !filePaths?.[0]) return { canceled: true };
  return decryptFile(filePaths[0]);
});

ipcMain.handle("configDecrypt:decrypt", async (_event, filePath) => {
  const locked = requireLicense({ text: "", path: filePath || "", defaultPath: "" });
  if (locked) return locked;
  if (!filePath) return { ok: false, error: "未提供文件路径。" };
  return decryptFile(filePath);
});

ipcMain.handle("configDecrypt:save", async (_event, payload) => {
  const locked = requireLicense({ text: "", path: payload?.sourcePath || "", defaultPath: "" });
  if (locked) return locked;
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: "保存解密结果",
    defaultPath: "decrypted-config.txt",
    filters: [{ name: "Text", extensions: ["txt"] }]
  });
  if (canceled || !filePath) return { ok: false, canceled: true };
  fs.writeFileSync(filePath, payload?.text || "", "utf8");
  return { ok: true, path: filePath };
});

let _proxyServer, _registryProxy, _routeManager, _logAnalyzer;
let _csAuth, _csServerConfig, _csApiClient, _csPolicyEngine, _csWebSocket, _csDevice, _csAppMode, _csUpdater;
let _caManager;

function lazyRequire(mod, cacheKey) {
  if (cacheKey[mod]) return cacheKey[mod];
  cacheKey[mod] = require(mod);
  return cacheKey[mod];
}

const _lazyCache = {};

function getProxyServer() { return _proxyServer || (_proxyServer = require("./proxy-server")); }
function getRegistryProxy() { return _registryProxy || (_registryProxy = require("./registry-proxy")); }
function getRouteManager() { return _routeManager || (_routeManager = process.platform === "linux" ? require("../v1.2/nettools/tools/route-manager-linux") : require("./route-manager")); }
function getLogAnalyzer() { return _logAnalyzer || (_logAnalyzer = require("./log-analyzer")); }
function getCsAuth() { return _csAuth || (_csAuth = require("../client/auth")); }
function getCsServerConfig() { return _csServerConfig || (_csServerConfig = require("../client/server-config")); }
function getCsApiClient() { return _csApiClient || (_csApiClient = require("../client/api-client")); }
function getCsPolicyEngine() { return _csPolicyEngine || (_csPolicyEngine = require("../client/policy-engine")); }
function getCsWebSocket() { return _csWebSocket || (_csWebSocket = require("../client/websocket")); }
function getCsDevice() { return _csDevice || (_csDevice = require("../client/device")); }
function getCsAppMode() { return _csAppMode || (_csAppMode = require("../client/app-mode")); }
function getCsUpdater() { return _csUpdater || (_csUpdater = require("../client/updater")); }
function getCsLicense() { return _csLicense || (_csLicense = require("../client/license")); }
function getCsNotification() { return _csNotification || (_csNotification = require("../client/notification")); }
function getCaManager() { return _caManager || (_caManager = require("./ca-manager")); }

ipcMain.handle("cs:app-mode:getInfo", async () => getCsAppMode().getModeInfo());
ipcMain.handle("cs:app-mode:setCS", async (_event, enabled) => getCsAppMode().setCSMode(enabled));
ipcMain.handle("cs:app-mode:isCS", async () => getCsAppMode().isCSMode());
ipcMain.handle("cs:app-mode:isPortable", async () => getCsAppMode().isPortableMode());

ipcMain.handle("cs:update:check", async () => getCsUpdater().checkForUpdates(app.getVersion()));
ipcMain.handle("cs:update:download", async () => getCsUpdater().downloadUpdate());
ipcMain.handle("cs:update:install", async () => getCsUpdater().installUpdate());
ipcMain.handle("cs:update:dismiss", async () => getCsUpdater().dismissUpdate());
ipcMain.handle("cs:update:getState", async () => getCsUpdater().getState());

ipcMain.handle("cs:servers:list", async () => getCsServerConfig().getServers());
ipcMain.handle("cs:servers:get", async (_event, id) => getCsServerConfig().getServer(id));
ipcMain.handle("cs:servers:add", async (_event, server) => getCsServerConfig().addServer(server));
ipcMain.handle("cs:servers:update", async (_event, id, updates) => getCsServerConfig().updateServer(id, updates));
ipcMain.handle("cs:servers:delete", async (_event, id) => getCsServerConfig().deleteServer(id));
ipcMain.handle("cs:servers:getLastId", async () => getCsServerConfig().getLastServerId());
ipcMain.handle("cs:servers:setLastId", async (_event, id) => getCsServerConfig().setLastServerId(id));
ipcMain.handle("cs:servers:getLastUsername", async () => getCsServerConfig().getLastUsername());
ipcMain.handle("cs:servers:setLastUsername", async (_event, username) => getCsServerConfig().setLastUsername(username));
ipcMain.handle("cs:servers:testConnection", async (_event, host, port) => getCsServerConfig().testConnection(host, port));

ipcMain.handle("cs:auth:login", async (_event, username, password, serverId, remember, autoLogin) => {
  const result = await getCsAuth().login(username, password, serverId, remember, autoLogin);
  if (result.success) {
    const policy = result.data?.policy;
    if (policy) getCsPolicyEngine().setPolicy(policy);
    const settings = getCsPolicyEngine().getPolicySettings();
    if (settings.keepAlive) {
      getCsWebSocket().connect();
    }
    getCsLicense().checkLicense().catch(() => {});
    getCsLicense().startPeriodicCheck();
    getCsNotification().fetchNotifications().catch(() => {});
  }
  return result;
});
ipcMain.handle("cs:auth:logout", async () => {
  getCsWebSocket().disconnect();
  getCsPolicyEngine().clearPolicy();
  getCsLicense().clearLicense();
  getCsNotification().clearAllData();
  await getCsAuth().logout();
  return { ok: true };
});
ipcMain.handle("cs:auth:isAuthenticated", async () => getCsAuth().isAuthenticated());
ipcMain.handle("cs:auth:getCurrentUser", async () => getCsAuth().getCurrentUser());
ipcMain.handle("cs:auth:getState", async () => getCsAuth().getAuthState());
ipcMain.handle("cs:auth:getRemembered", async () => getCsAuth().getRememberedLogin());
ipcMain.handle("cs:auth:shouldAutoLogin", async () => getCsAuth().shouldAutoLogin());
ipcMain.handle("cs:auth:tryAutoLogin", async () => {
  const result = await getCsAuth().tryAutoLogin();
  if (result.success) {
    const policy = result.data?.policy;
    if (policy) getCsPolicyEngine().setPolicy(policy);
    const settings = getCsPolicyEngine().getPolicySettings();
    if (settings.keepAlive) {
      getCsWebSocket().connect();
    }
    getCsLicense().checkLicense().catch(() => {});
    getCsLicense().startPeriodicCheck();
    getCsNotification().fetchNotifications().catch(() => {});
  }
  return result;
});

ipcMain.handle("cs:policy:getCurrent", async () => getCsPolicyEngine().getCurrentPolicy());
ipcMain.handle("cs:policy:hasPolicy", async () => getCsPolicyEngine().hasPolicy());
ipcMain.handle("cs:policy:getEnabledFeatures", async () => getCsPolicyEngine().getEnabledFeatures());
ipcMain.handle("cs:policy:isFeatureEnabled", async (_event, featureId) => getCsPolicyEngine().isFeatureEnabled(featureId));
ipcMain.handle("cs:policy:getEnabledNavItems", async () => getCsPolicyEngine().getEnabledNavItems());
ipcMain.handle("cs:policy:getSettings", async () => getCsPolicyEngine().getPolicySettings());
ipcMain.handle("cs:policy:fetch", async () => getCsPolicyEngine().fetchPolicy());

ipcMain.handle("cs:device:getInfo", async () => getCsDevice().getDeviceInfo());
ipcMain.handle("cs:device:getId", async () => getCsDevice().getDeviceId());

ipcMain.handle("cs:ws:connect", async () => getCsWebSocket().connect());
ipcMain.handle("cs:ws:disconnect", async () => getCsWebSocket().disconnect());
ipcMain.handle("cs:ws:isConnected", async () => getCsWebSocket().isConnected());

ipcMain.handle("cs:license:check", async () => getCsLicense().checkLicense());
ipcMain.handle("cs:license:getInfo", async () => getCsLicense().getLicenseInfo());
ipcMain.handle("cs:license:isValid", async () => getCsLicense().isLicenseValid());
ipcMain.handle("cs:license:isExpired", async () => getCsLicense().isLicenseExpired());
ipcMain.handle("cs:license:getDaysRemaining", async () => getCsLicense().getDaysRemaining());
ipcMain.handle("cs:license:getModules", async () => getCsLicense().getLicenseModules());
ipcMain.handle("cs:license:hasModule", async (_event, moduleName) => getCsLicense().hasModule(moduleName));
ipcMain.handle("cs:license:clear", async () => getCsLicense().clearLicense());

ipcMain.handle("cs:notification:list", async () => getCsNotification().getNotifications());
ipcMain.handle("cs:notification:unreadCount", async () => getCsNotification().getUnreadCount());
ipcMain.handle("cs:notification:markRead", async (_event, id) => getCsNotification().markAsRead(id));
ipcMain.handle("cs:notification:markAllRead", async () => getCsNotification().markAllAsRead());
ipcMain.handle("cs:notification:remove", async (_event, id) => getCsNotification().removeNotification(id));
ipcMain.handle("cs:notification:clearAll", async () => getCsNotification().clearAll());
ipcMain.handle("cs:notification:fetch", async () => getCsNotification().fetchNotifications());

getCsWebSocket().on("policy.update", (policy) => {
  getCsPolicyEngine().setPolicy(policy);
  mainWindow?.webContents.send("cs:policy:updated", policy);
});
getCsWebSocket().on("policy.force_refresh", () => {
  getCsPolicyEngine().fetchPolicy(true).then((policy) => {
    if (policy) mainWindow?.webContents.send("cs:policy:updated", policy);
  });
});
getCsWebSocket().on("force.logout", (payload) => {
  getCsWebSocket().disconnect();
  getCsPolicyEngine().clearPolicy();
  getCsAuth().logout();
  mainWindow?.webContents.send("cs:auth:forceLogout", payload);
});
getCsWebSocket().on("device.kick", (payload) => {
  getCsWebSocket().disconnect();
  getCsPolicyEngine().clearPolicy();
  getCsAuth().logout();
  mainWindow?.webContents.send("cs:auth:deviceKicked", payload);
});
getCsWebSocket().on("connected", () => {
  mainWindow?.webContents.send("cs:ws:statusChanged", { connected: true });
});
getCsWebSocket().on("disconnected", (info) => {
  mainWindow?.webContents.send("cs:ws:statusChanged", { connected: false, ...info });
});
getCsWebSocket().on("reconnecting", (info) => {
  mainWindow?.webContents.send("cs:ws:statusChanged", { connected: false, reconnecting: true, ...info });
});
getCsWebSocket().on("notification", (payload) => {
  const notification = getCsNotification().handleWebSocketNotification(payload);
  mainWindow?.webContents.send("cs:notification", payload);
  if (notification) {
    mainWindow?.webContents.send("cs:notification:received", notification);
  }
});

ipcMain.handle("proxy:start", async (_event, config) => {
  const locked = requireLicense({ text: "", path: "", defaultPath: "" });
  if (locked) return locked;
  try { return await getProxyServer().startProxy(config); } catch (err) { return { error: err.message }; }
});
ipcMain.handle("proxy:stop", async () => {
  try {
    if (getRegistryProxy().getInjectionStatus().isInjected) await getRegistryProxy().restoreSystemProxy();
    return await getProxyServer().stopProxy();
  } catch (err) { return { error: err.message }; }
});
ipcMain.handle("proxy:status", () => getProxyServer().getStatus());
ipcMain.handle("proxy:list", () => getProxyServer().getFlows());
ipcMain.handle("proxy:detail", (_event, id) => getProxyServer().getFlowDetail(id));
ipcMain.handle("proxy:inject", async (_event, port) => {
  try { return await getRegistryProxy().injectSystemProxy(port || 9898); } catch (err) { return { error: err.message }; }
});
ipcMain.handle("proxy:restore", async () => {
  try { return await getRegistryProxy().restoreSystemProxy(); } catch (err) { return { error: err.message }; }
});
ipcMain.handle("proxy:injectStatus", () => getRegistryProxy().getInjectionStatus());
ipcMain.handle("proxy:checkStatus", async () => {
  try { return await getRegistryProxy().checkCurrentProxyStatus(); } catch (err) { return { error: err.message }; }
});

ipcMain.handle("proxy:setMitm", (_event, enabled) => {
  try { return getProxyServer().setMitmEnabled(enabled); } catch (err) { return { success: false, error: err.message }; }
});

ipcMain.handle("ca:getInfo", () => {
  try { return getCaManager().getCAInfo(); } catch (err) { return { error: err.message }; }
});
ipcMain.handle("ca:install", () => {
  try { return getCaManager().installCA(); } catch (err) { return { success: false, error: err.message }; }
});
ipcMain.handle("ca:uninstall", () => {
  try { return getCaManager().uninstallCA(); } catch (err) { return { success: false, error: err.message }; }
});
ipcMain.handle("ca:checkInstalled", () => {
  try { return { installed: getCaManager().checkCAInstalled() }; } catch (err) { return { installed: false }; }
});
ipcMain.handle("ca:getCertPath", () => {
  try { return { path: getCaManager().getCACertDerPath() }; } catch (err) { return { path: null }; }
});

ipcMain.handle("route:getTable", async () => {
  try { return await getRouteManager().getRouteTable(); } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:getInterfaces", async () => {
  try { return await getRouteManager().getNetworkInterfaces(); } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:traceRoute", async (_event, targetIP) => {
  try { return await getRouteManager().traceRoute(targetIP); } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:add", async (_event, params) => {
  try { 
    const locked = requireLicense({ text: "", path: "", defaultPath: "" });
    if (locked) return locked;
    return await getRouteManager().addRoute(params.destination, params.mask, params.gateway, params.metric, params.interfaceName);
  } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:delete", async (_event, params) => {
  try { 
    const locked = requireLicense({ text: "", path: "", defaultPath: "" });
    if (locked) return locked;
    return await getRouteManager().deleteRoute(params.destination, params.mask, params.gateway);
  } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:change", async (_event, params) => {
  try { 
    const locked = requireLicense({ text: "", path: "", defaultPath: "" });
    if (locked) return locked;
    return await getRouteManager().changeRoute(params.oldDestination, params.oldMask, params.newDestination, params.newMask, params.newGateway, params.metric);
  } catch (err) { return { error: err.message }; }
});

ipcMain.handle("route:checkAdmin", async () => {
  try { return await getRouteManager().checkAdminPrivileges(); } catch (err) { return { isAdmin: false, message: err.message }; }
});

ipcMain.handle("route:getLogs", async (_event, limit = 100) => {
  try { return await getRouteManager().getOperationLogs(limit); } catch (err) { return []; }
});

ipcMain.handle("route:resolveHostname", async (_event, hostname) => {
  try { return await getRouteManager().resolveHostname(hostname); } catch (err) { return null; }
});

ipcMain.handle("proxy:getSystemStatus", async () => {
  try { return await getRouteManager().getSystemProxyStatus(); } catch (err) { return { success: false, error: err.message }; }
});

ipcMain.handle("proxy:detectProcesses", async () => {
  try { return await getRouteManager().detectProxyProcesses(); } catch (err) { return { success: false, error: err.message }; }
});

ipcMain.handle("proxy:detectPorts", async () => {
  try { return await getRouteManager().detectListeningPorts(); } catch (err) { return { success: false, error: err.message }; }
});

ipcMain.handle("proxy:getProcessInfo", async (_event, pid) => {
  try { return await getRouteManager().getProcessInfo(pid); } catch (err) { return null; }
});

ipcMain.handle("proxy:getFullReport", async () => {
  try { return await getRouteManager().getFullProxyReport(); } catch (err) { return { success: false, error: err.message }; }
});

ipcMain.handle("logAnalyzer:checkEnvironment", async () => {
  try {
    const claudeStatus = await getLogAnalyzer().checkClaudeCodeInstallation();
    const configStatus = await getLogAnalyzer().validateClaudeConfig();
    return {
      success: true,
      data: {
        claudeCode: claudeStatus,
        config: configStatus,
        installGuide: getLogAnalyzer().generateInstallGuide()
      }
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:startAnalysis", async (_event, filePath, userProblem = '') => {
  try {
    const result = await getLogAnalyzer().startAnalysis(filePath, userProblem);
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:stopAnalysis", async () => {
  try {
    getLogAnalyzer().stopAnalysis();
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:getStatus", async () => {
  try {
    return { success: true, data: getLogAnalyzer().getAnalysisStatus() };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:getHistory", async () => {
  try {
    return { success: true, data: getLogAnalyzer().getAnalysisHistory() };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:selectFile", async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: "选择日志文件",
      filters: [
        { name: "日志文件", extensions: ["log", "txt", "zip", "json", "xml", "csv"] },
        { name: "所有文件", extensions: ["*"] }
      ],
      properties: ["openFile"]
    });
    
    if (canceled || !filePaths?.[0]) {
      return { success: true, data: null, canceled: true };
    }
    
    return { 
      success: true, 
      data: {
        path: filePaths[0],
        name: require("path").basename(filePaths[0])
      },
      canceled: false
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("logAnalyzer:getFilePath", async (_event, fileName) => {
  try {
    const fs = require('fs');
    const path = require('path');
    
    // 常见的桌面和下载目录
    const possiblePaths = [
      path.join(require('os').homedir(), 'Desktop', fileName),
      path.join(require('os').homedir(), 'Downloads', fileName),
      path.join(require('os').homedir(), fileName),
      path.join(require('os').tmpdir(), fileName)
    ];
    
    // 查找文件是否存在
    for (const filePath of possiblePaths) {
      if (fs.existsSync(filePath)) {
        return { 
          success: true, 
          data: { path: filePath, name: fileName },
          found: true
        };
      }
    }
    
    // 文件未找到，返回提示
    return { 
      success: true, 
      data: null, 
      found: false,
      message: `未找到文件 "${fileName}"，请使用"点击选择文件"方式手动定位`
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("apiClient:sendRequest", async (_event, requestConfig) => {
  try {
    const { url: rawUrl, method = 'GET', headers = {}, body = null, timeout = 30000 } = requestConfig;
    
    if (!rawUrl) {
      return { success: false, error: 'URL不能为空' };
    }

    const http = require('http');
    const https = require('https');
    const { URL } = require('url');

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch (urlError) {
      return { success: false, error: `无效的URL格式: ${urlError.message}` };
    }

    const isHttps = parsedUrl.protocol === 'https:';
    const transport = isHttps ? https : http;

    // 🔧 关键修复：构建干净的环境，绕过系统代理监控
    // 当用户开启代理监控时，所有请求会被拦截到127.0.0.1:9088
    // API请求需要直连目标服务器，避免被拦截
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: method.toUpperCase(),
      headers: {
        ...headers,
        'User-Agent': 'AutoWin-Studio-API-Client/1.0',
        'Accept': '*/*'
      },
      timeout: timeout,
      rejectUnauthorized: false,  // 允许自签名证书
      // 明确指定不使用代理（绕过系统代理监控）
      agent: isHttps 
        ? new https.Agent({ keepAlive: true }) 
        : new http.Agent({ keepAlive: true })
    };

    console.log(`API请求: ${method.toUpperCase()} ${rawUrl}`);
    console.log(`直连模式: ${parsedUrl.hostname}:${options.port}`);

    // 添加Content-Length（如果有body）
    if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      if (typeof body === 'string') {
        options.headers['Content-Length'] = Buffer.byteLength(body);
      }
    }

    return new Promise((resolve, reject) => {
      const req = transport.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk.toString();
        });

        res.on('end', () => {
          const respHeaders = {};
          for (const [key, value] of Object.entries(res.headers)) {
            respHeaders[key] = Array.isArray(value) ? value.join(', ') : value;
          }

          const responseData = {
            success: true,
            data: {
              status: res.statusCode,
              statusText: res.statusMessage || '',
              headers: respHeaders,
              body: data,
              contentType: respHeaders['content-type'] || '',
              size: Buffer.byteLength(data)
            }
          };

          console.log('API响应数据:', {
            status: responseData.data.status,
            contentType: responseData.data.contentType,
            bodyLength: data.length,
            size: responseData.data.size,
            bodyPreview: data.substring(0, 200)
          });

          resolve(responseData);
        });
      });

      req.on('error', (err) => {
        console.error('HTTP请求错误:', err.message);
        reject(new Error(`请求失败: ${err.message}`));
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`请求超时 (${timeout/1000}秒)`));
      });

      // 发送请求体
      if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
        req.write(typeof body === 'string' ? body : JSON.stringify(body));
      }

      req.end();
    });

  } catch (err) {
    console.error('API请求异常:', err);
    return { 
      success: false, 
      error: err.message || '请求失败',
      stack: err.stack 
    };
  }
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
  iconUrl: getAppIconUrl(),
  platform: {
    platform: process.platform,
    arch: process.arch,
    release: require("node:os").release(),
    isLinux: process.platform === "linux",
    isWindows: process.platform === "win32"
  },
  license: getLicenseState()
}));

ipcMain.handle("packager:defaults", async () => ({
  productName: "AutoWin Studio",
  appId: APP_ID,
  version: app.getVersion(),
  icon: "app-icon.ico",
  platform: process.platform === "linux" ? "linux" : "win",
  output: "release"
}));

ipcMain.handle("packager:branches", async () => ({
  branches: getPackagerBranches(),
  current: getCurrentPackagerBranch(),
  hasChanges: hasPackagerChanges()
}));

ipcMain.handle("packager:status", async () => {
  if (!activePackagerBuild) return { idle: true };
  return {
    idle: false,
    id: activePackagerBuild.id,
    type: activePackagerBuild.type,
    config: activePackagerBuild.config,
    startTime: activePackagerBuild.startTime,
    elapsedMs: Date.now() - activePackagerBuild.startTime
  };
});

ipcMain.handle("packager:build-electron", async (_event, config) => startPackagerProcess("electron", config));
ipcMain.handle("packager:build-web", async (_event, config) => startPackagerProcess("web", config));

ipcMain.handle("packager:cancel", async (_event, buildId) => {
  if (!activePackagerBuild || activePackagerBuild.id !== buildId) return { ok: false, message: "无匹配的构建任务" };
  try {
    activePackagerBuild.child.kill("SIGTERM");
  } catch {}
  if (activePackagerBuild.branchSwitched) switchPackagerBranch(activePackagerBuild.originalBranch);
  activePackagerBuild = null;
  sendPackagerEvent({ type: "error", message: "构建已被用户取消" });
  return { ok: true };
});

ipcMain.handle("packager:open-artifact", async (_event, fullPath) => {
  if (!fullPath || !fs.existsSync(fullPath)) return { ok: false, message: "文件不存在" };
  const result = await shell.openPath(fullPath);
  return result ? { ok: false, message: result } : { ok: true };
});

ipcMain.handle("browser:openExternal", async (_event, payload = {}) => {
  const locked = requireLicense();
  if (locked) return locked;
  const url = normalizeUrl(payload.url || "");
  const engine = payload.engine || "default";
  if (!url) return { ok: false, message: "URL is required." };
  try {
    if (engine === "firefox") return launchBrowser(["firefox.exe"], url);
    if (engine === "ie") {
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
        [
          path.join(process.env.ProgramFiles || "", "Google", "Chrome", "Application", "chrome.exe"),
          path.join(process.env["ProgramFiles(x86)"] || "", "Google", "Chrome", "Application", "chrome.exe"),
          "chrome.exe"
        ],
        url
      );
    }
    await shell.openExternal(url);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});

app.setName("AutoWin Studio");
app.setAppUserModelId(APP_ID);
function readProcStat() {
  try {
    const content = fs.readFileSync("/proc/stat", "utf8");
    const line = content.split("\n")[0];
    const parts = line.trim().split(/\s+/);
    const values = parts.slice(1).map(Number);
    const idle = values[3] + (values[4] || 0);
    const total = values.reduce((sum, v) => sum + v, 0);
    return { idle, total };
  } catch {
    return null;
  }
}

async function getCpuUsage() {
  if (process.platform === "win32") {
    return getCpuUsageWindows();
  }
  const stat1 = readProcStat();
  if (!stat1) return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: os.loadavg() };
  await new Promise((resolve) => setTimeout(resolve, 200));
  const stat2 = readProcStat();
  if (!stat2) return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: os.loadavg() };

  const totalDiff = stat2.total - stat1.total;
  const idleDiff = stat2.idle - stat1.idle;
  const usage = totalDiff > 0 ? Math.round(((totalDiff - idleDiff) / totalDiff) * 10000) / 100 : 0;

  return {
    usage,
    cores: os.cpus().length,
    model: os.cpus()[0]?.model || "",
    loadAvg: os.loadavg().map((v) => Math.round(v * 100) / 100)
  };
}

async function getCpuUsageWindows() {
  try {
    const cpus = os.cpus();
    const startMeasure = cpus.map((cpu) => Object.values(cpu.times).reduce((a, b) => a + b, 0));
    const startIdle = cpus.map((cpu) => cpu.times.idle);
    
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    const endCpus = os.cpus();
    const endMeasure = endCpus.map((cpu) => Object.values(cpu.times).reduce((a, b) => a + b, 0));
    const endIdle = endCpus.map((cpu) => cpu.times.idle);
    
    let totalUsage = 0;
    for (let i = 0; i < cpus.length; i++) {
      const idleDiff = endIdle[i] - startIdle[i];
      const totalDiff = endMeasure[i] - startMeasure[i];
      if (totalDiff > 0) {
        totalUsage += ((totalDiff - idleDiff) / totalDiff) * 100;
      }
    }
    const usage = Math.round((totalUsage / cpus.length) * 100) / 100;

    return {
      usage,
      cores: cpus.length,
      model: cpus[0]?.model || "",
      loadAvg: [0, 0, 0]
    };
  } catch {
    return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: [0, 0, 0] };
  }
}

function getMemoryInfo() {
  const total = os.totalmem();
  const free = os.freemem();
  let buffers = 0;
  let cached = 0;
  if (process.platform === "linux") {
    try {
      const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
      const getValue = (key) => {
        const match = meminfo.match(new RegExp(`${key}:\\s+(\\d+)`));
        return match ? Number(match[1]) * 1024 : 0;
      };
      buffers = getValue("Buffers");
      cached = getValue("Cached") + getValue("SReclaimable");
    } catch {}
  }
  const used = total - free - buffers - cached;
  return {
    total,
    used: used > 0 ? used : total - free,
    free,
    buffers,
    cached,
    usagePercent: total > 0 ? Math.round((used > 0 ? used : total - free) / total * 10000) / 100 : 0
  };
}

function _spawnAsync(cmd, args, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { windowsHide: true });
    let stdout = "";
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) { settled = true; try { child.kill(); } catch (_) {} resolve({ status: -1, stdout: "", stderr: "" }); }
    }, timeoutMs);
    child.stdout.on("data", (d) => { stdout += d.toString(); });
    child.stderr.on("data", () => {});
    child.on("error", () => { if (!settled) { settled = true; clearTimeout(timer); resolve({ status: -1, stdout: "", stderr: "" }); } });
    child.on("close", (code) => { if (!settled) { settled = true; clearTimeout(timer); resolve({ status: code || 0, stdout, stderr: "" }); } });
  });
}

async function getDiskInfo() {
  if (process.platform === "linux") {
    try {
      const result = await _spawnAsync("df", ["-h", "-x", "tmpfs", "-x", "devtmpfs", "-x", "squashfs"], 3000);
      if (result.status !== 0 || !result.stdout) return [];
      const lines = result.stdout.trim().split("\n").slice(1);
      return lines.map((line) => {
        const parts = line.trim().split(/\s+/);
        return {
          filesystem: parts[0] || "",
          size: parts[1] || "",
          used: parts[2] || "",
          available: parts[3] || "",
          usePercent: parts[4] || "",
          mount: parts[5] || "/"
        };
      }).filter((item) => item.mount);
    } catch {
      return [];
    }
  } else if (process.platform === "win32") {
    try {
      const fastDisks = getFastDiskInfo();
      if (fastDisks.length > 0) return fastDisks;
      const result = await _spawnAsync("wmic", ["logicaldisk", "get", "DeviceID,Size,FreeSpace,FileSystem"], 5000);
      if (result.status !== 0 || !result.stdout) {
        return await getDiskInfoWinFallback();
      }
      const lines = result.stdout.trim().split("\n").slice(1);
      const disks = [];
      for (const line of lines) {
        const parts = line.trim().split(/\s{2,}/);
        if (parts.length >= 3) {
          const deviceId = parts[0] || "";
          const sizeBytes = Number(parts[1]) || 0;
          const freeBytes = Number(parts[2]) || 0;
          const fileSystem = parts[3] || "";
          if (deviceId && fileSystem && sizeBytes > 0) {
            const usedBytes = sizeBytes - freeBytes;
            const usePercent = sizeBytes > 0 ? Math.round((usedBytes / sizeBytes) * 100) : 0;
            disks.push({
              filesystem: fileSystem,
              size: formatBytes(sizeBytes),
              used: formatBytes(usedBytes),
              available: formatBytes(freeBytes),
              usePercent: usePercent.toString(),
              mount: deviceId
            });
          }
        }
      }
      return disks.length > 0 ? disks : await getDiskInfoWinFallback();
    } catch {
      return await getDiskInfoWinFallback();
    }
  }
  return [];
}

async function getDiskInfoWinFallback() {
  try {
    const result = await _spawnAsync("fsutil", ["volume", "diskfree", "C:"], 3000);
    if (result.status !== 0 || !result.stdout) return [];
    
    const lines = result.stdout.trim().split("\n");
    const disks = [];
    let total = 0, free = 0;
    
    for (const line of lines) {
      const totalMatch = line.match(/总字节数\s*:\s*(\d+)/);
      const freeMatch = line.match(/可用字节数\s*:\s*(\d+)/);
      if (totalMatch) total = Number(totalMatch[1]);
      if (freeMatch) free = Number(freeMatch[1]);
    }
    
    if (total > 0) {
      const used = total - free;
      const usePercent = Math.round((used / total) * 100);
      disks.push({
        filesystem: "NTFS",
        size: formatBytes(total),
        used: formatBytes(used),
        available: formatBytes(free),
        usePercent: usePercent.toString(),
        mount: "C:"
      });
    }
    
    return disks;
  } catch {
    return [];
  }
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function getFastDiskInfo() {
  const disks = [];
  if (process.platform === "win32") {
    for (let code = 65; code <= 90; code++) {
      const letter = String.fromCharCode(code);
      const root = letter + ":\\";
      try {
        const stat = fs.statfsSync(root);
        const total = Number(stat.blocks || 0) * Number(stat.bsize || 0);
        const free = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
        if (total <= 0) continue;
        const used = Math.max(0, total - free);
        disks.push({
          filesystem: "Local Disk",
          size: formatBytes(total),
          used: formatBytes(used),
          available: formatBytes(free),
          usePercent: Math.round((used / total) * 1000) / 10,
          mount: letter + ":"
        });
      } catch {}
    }
  } else {
    try {
      const root = "/";
      const stat = fs.statfsSync(root);
      const total = Number(stat.blocks || 0) * Number(stat.bsize || 0);
      const free = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
      if (total > 0) {
        const used = Math.max(0, total - free);
        disks.push({
          filesystem: root,
          size: formatBytes(total),
          used: formatBytes(used),
          available: formatBytes(free),
          usePercent: Math.round((used / total) * 1000) / 10,
          mount: root
        });
      }
    } catch {}
  }
  return disks;
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && line[i + 1] === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

async function getTopProcesses() {
  if (process.platform === "linux") {
    try {
      const result = await _spawnAsync("ps", ["aux", "--sort=-%mem"], 3000);
      if (!result.stdout) return [];
      const lines = result.stdout.trim().split("\n").slice(1, 21);
      return lines.map((line) => {
        const parts = line.trim().split(/\s+/);
        return {
          user: parts[0] || "",
          pid: Number(parts[1]) || 0,
          cpu: Number(parts[2]) || 0,
          mem: Number(parts[3]) || 0,
          vsz: parts[4] || "",
          rss: parts[5] || "",
          command: parts.slice(10).join(" ").slice(0, 120) || ""
        };
      });
    } catch {
      return [];
    }
  } else if (process.platform === "win32") {
    try {
      const result = await _spawnAsync("tasklist", ["/FO", "CSV", "/NH"], 2500);
      if (result.status !== 0 || !result.stdout.trim()) return [];
      return result.stdout.split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map(parseCsvLine)
        .map((parts) => {
          const memKB = Number(String(parts[4] || "").replace(/[^\d]/g, "")) || 0;
          return {
            user: "",
            pid: Number(parts[1]) || 0,
            cpu: 0,
            mem: Math.round((memKB / 1024) * 100) / 100,
            vsz: "",
            rss: memKB ? formatBytes(memKB * 1024) : "",
            command: parts[0] || ""
          };
        })
        .filter((item) => item.pid)
        .sort((a, b) => b.mem - a.mem)
        .slice(0, 20);
    } catch {
      return [];
    }
  }
  return [];
}

function getSystemInfo() {
  return {
    hostname: os.hostname(),
    platform: os.type(),
    release: os.release(),
    arch: os.arch(),
    uptime: os.uptime()
  };
}

function getServiceStatus(serviceName) {
  if (process.platform !== "linux") return { name: serviceName, status: "unknown" };
  try {
    const result = spawnSync("systemctl", ["is-active", serviceName], {
      encoding: "utf8",
      timeout: 3000
    });
    const status = (result.stdout || "").trim();
    return { name: serviceName, status: ["active", "inactive", "failed"].includes(status) ? status : "unknown" };
  } catch {
    return { name: serviceName, status: "unknown" };
  }
}

let _monitoringCache = { full: null, fullTs: 0, lite: null, liteTs: 0, fullPromise: null, litePromise: null };
const MONITORING_CACHE_TTL = 5000;

async function buildMonitoringSystem(includeProcesses) {
  const [cpuInfo, diskInfo, processes] = await Promise.all([
    getCpuUsage(),
    getDiskInfo(),
    includeProcesses ? getTopProcesses() : Promise.resolve([])
  ]);
  return {
    ok: true,
    system: getSystemInfo(),
    cpu: cpuInfo,
    memory: getMemoryInfo(),
    disk: diskInfo,
    processes
  };
}

async function getMonitoringSystem(options = {}) {
  const includeProcesses = !(options && options.lite);
  const valueKey = includeProcesses ? "full" : "lite";
  const tsKey = includeProcesses ? "fullTs" : "liteTs";
  const promiseKey = includeProcesses ? "fullPromise" : "litePromise";
  const now = Date.now();
  if (_monitoringCache[valueKey] && (now - _monitoringCache[tsKey]) < MONITORING_CACHE_TTL) {
    return _monitoringCache[valueKey];
  }

  if (!_monitoringCache[promiseKey]) {
    _monitoringCache[promiseKey] = buildMonitoringSystem(includeProcesses)
      .then((result) => {
        _monitoringCache[valueKey] = result;
        _monitoringCache[tsKey] = Date.now();
        return result;
      })
      .finally(() => { _monitoringCache[promiseKey] = null; });
  }

  const result = await _monitoringCache[promiseKey];
  return result;
}

async function getMonitoringServices() {
  if (process.platform === "win32") {
    return await getWindowsLocalServices();
  }
  if (process.platform !== "linux") {
    return { 
      ok: true, 
      services: [
        { name: "提示", status: "info", note: "服务监控仅支持 Windows 和 Linux 系统" }
      ]
    };
  }
  const services = ["autowin-server", "nginx", "sshd", "docker", "containerd"];
  return { ok: true, services: services.map(getServiceStatus) };
}

async function getWindowsLocalServices() {
  let runningNames = new Set();
  try {
    const result = await _spawnAsync("tasklist", ["/FO", "CSV", "/NH"], 2500);
    runningNames = new Set((result.stdout || "")
      .split(/\r?\n/)
      .map((line) => parseCsvLine(line)[0])
      .filter(Boolean)
      .map((name) => name.toLowerCase()));
  } catch {}

  const services = [
    { name: "Python", processName: "python.exe" },
    { name: "Node.js", processName: "node.exe" },
    { name: "Electron", processName: "autoWin studio.exe" },
    { name: "Chrome", processName: "chrome.exe" }
  ].map((item) => ({
    name: item.name,
    status: runningNames.has(item.processName.toLowerCase()) ? "active" : "inactive"
  }));

  const localIp = getPrimaryLanIp();
  services.push({ name: "网络连接", status: localIp ? "active" : "inactive", note: localIp || "未检测到网络" });

  return { ok: true, services };
}

function getPrimaryLanIp() {
  try {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      if (name.toLowerCase().includes("wi-fi") || name.toLowerCase().includes("wlan") || 
          name.toLowerCase().includes("ethernet") || name.toLowerCase().includes("本地")) {
        for (const iface of interfaces[name]) {
          if (!iface.internal && iface.family === "IPv4") {
            return iface.address;
          }
        }
      }
    }
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        if (!iface.internal && iface.family === "IPv4") return iface.address;
      }
    }
  } catch {}
  return "";
}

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
  const { registerNetToolsHandlers } = require("./nettools");
  registerNetToolsHandlers({ ipcMain, shell, getMainWindow: () => mainWindow });
  ipcMain.handle("monitoring:system", async (_event, options) => getMonitoringSystem(options || {}));
  ipcMain.handle("monitoring:services", async () => getMonitoringServices());
  createWindow();
});

function readLogs(params) {
  const lines = parseInt((params && params.lines) || "500", 10);
  const filter = (params && params.filter) || "";
  const type = (params && params.type) || "server";

  try {
    const filePath = logFile(type === "access" ? "access.log" : "main.log");
    let logContent;
    try {
      logContent = fs.readFileSync(filePath, "utf8");
    } catch {
      return { ok: true, content: "", totalLines: 0, returnedLines: 0, filter: filter || null };
    }

    let allLines = logContent.split("\n").filter(Boolean);
    if (filter) {
      allLines = allLines.filter(function (l) { return l.toLowerCase().includes(filter.toLowerCase()); });
    }
    const tailLines = allLines.slice(-Math.max(lines, 1));

    return {
      ok: true,
      content: tailLines.join("\n"),
      totalLines: allLines.length,
      returnedLines: tailLines.length,
      filter: filter || null
    };
  } catch (err) {
    return { ok: false, error: err.message, content: "" };
  }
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
  const where = spawnSync("where", [candidate], { encoding: "utf8", windowsHide: true });
  if (where.status !== 0) return "";
  return where.stdout.split(/\r?\n/).find(Boolean) || "";
}

app.on("before-quit", async () => {
  try {
    if (getRegistryProxy().getInjectionStatus().isInjected) {
      await getRegistryProxy().restoreSystemProxy();
    }
  } catch {}
  try { await getProxyServer().stopProxy(); } catch {}
});

app.on("window-all-closed", () => {
  if (recorderProcess) recorderProcess.kill();
  closePickerOverlays();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
