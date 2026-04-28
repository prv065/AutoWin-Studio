const { app, BrowserWindow, ipcMain, dialog, Menu, screen } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const { pathToFileURL } = require("node:url");

const DEV_ROOT = path.resolve(__dirname, "..", "..");
const APP_ID = "com.autowin.studio";

let mainWindow;
let recorderProcess;
let settings = { language: "zh" };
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
    about: "关于 AutoWin Studio",
    aboutTitle: "关于",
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
    about: "About AutoWin Studio",
    aboutTitle: "About",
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
    settings = { ...settings, ...loaded };
  } catch {
    settings = { language: "zh" };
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

function getAppIconPath() {
  const packagedIcon = path.join(process.resourcesPath || "", "icon.ico");
  if (fs.existsSync(packagedIcon)) return packagedIcon;
  const devIcon = path.join(getAppRoot(), "build", "icon.ico");
  return fs.existsSync(devIcon) ? devIcon : undefined;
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
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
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
  const template = [
    {
      label: tr("file"),
      submenu: [{ role: "quit", label: tr("quit") }]
    },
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
      label: tr("window"),
      submenu: [
        { role: "minimize", label: tr("minimize") },
        { role: "close", label: tr("close") }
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
        { type: "separator" },
        {
          label: tr("about"),
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: tr("aboutTitle"),
              message: tr("appName"),
              detail: tr("appDetail")
            });
          }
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
  mainLog("ipc windows:list started");
  const result = await runPython("list_windows.py");
  mainLog("ipc windows:list completed", { ok: result.ok, count: result.data?.windows?.length || 0, stderr: result.stderr });
  return result.data || { windows: [], warnings: [result.stderr || tr("listWindowsFailed")] };
});

ipcMain.handle("target:inspect", async (_event, target) => {
  const args = [];
  if (target?.pid) args.push("--pid", String(target.pid));
  if (target?.title) args.push("--title", target.title);
  if (target?.depth) args.push("--depth", String(target.depth));
  const result = await runPython("inspect_target.py", args);
  return result.data || { elements: [], warnings: [result.stderr || tr("inspectFailed")] };
});

ipcMain.handle("target:pickElement", async (_event, target) => {
  const picked = await createOverlayPick();
  if (!picked.ok) return { element: null, canceled: true, warnings: [] };

  const args = ["--x", String(Math.round(picked.point.x)), "--y", String(Math.round(picked.point.y))];
  if (target?.pid) args.push("--pid", String(target.pid));
  if (target?.title) args.push("--title", target.title);
  const result = await runPython("pick_at_point.py", args);
  return result.data || { element: null, warnings: [result.stderr || tr("pickFailed")] };
});

ipcMain.handle("action:run", async (_event, action) => {
  const result = await runPython("run_action.py", ["--action", JSON.stringify(action)]);
  return result.data || { ok: false, message: result.stderr || tr("actionFailed") };
});

ipcMain.handle("code:generate", async (_event, payload) => {
  const result = await runPython("codegen.py", ["--payload", JSON.stringify(payload)]);
  return result.data || { code: "", warnings: [result.stderr || tr("codegenFailed")] };
});

ipcMain.handle("doctor:run", async () => {
  const result = await runPython("doctor.py");
  return result.data || { checks: [], warnings: [result.stderr || tr("doctorFailed")] };
});

ipcMain.handle("project:saveScript", async (_event, payload) => {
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

ipcMain.handle("settings:get", async () => settings);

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

ipcMain.handle("language:set", async (_event, language) => {
  setLanguage(language);
  return settings;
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

app.on("window-all-closed", () => {
  if (recorderProcess) recorderProcess.kill();
  closePickerOverlays();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
