const api = window.desktopAutopilot;

const i18n = {
  zh: {
    appName: "AutoWin Studio",
    appSubtitle: "Windows 自动化测试 IDE",
    navWorkspace: "工作台",
    navPicked: "拾取元素名称",
    navRuntime: "运行环境",
    navLogs: "日志",
    navSandboxLogs: "沙箱日志分析",
    navConfigDecrypt: "配置文件解密",
    navBrowser: "浏览器调试",
    navAgent: "Agent 助手",
    themeSetting: "主题",
    themeSystem: "跟随系统",
    themeLight: "浅色",
    themeDark: "深色",
    targetWindow: "目标窗口",
    refresh: "刷新",
    inspect: "检查",
    mainTitle: "桌面自动化测试工作台",
    noTarget: "未选择目标窗口",
    doctor: "诊断",
    assert: "断言",
    wait: "等待",
    pickElement: "拾取元素",
    record: "录制",
    stop: "停止",
    generate: "生成代码",
    savePy: "保存 .py",
    elements: "元素",
    filter: "筛选",
    actions: "操作步骤",
    clear: "清空",
    textInput: "输入文本",
    type: "输入",
    press: "按键",
    pythonScript: "Python 脚本",
    copy: "复制",
    runtimeHealth: "运行环境检查",
    runChecks: "开始检查",
    agentPrompt: "Agent 提示词",
    logs: "诊断日志",
    exportLogs: "导出日志",
    logsCopied: "日志已复制",
    logsCleared: "日志已清空",
    logsExported: "日志已导出",
    sandboxLogAnalysis: "Windows 沙箱日志分析",
    chooseMainLog: "选择 main.log",
    useDefaultMainLog: "默认路径",
    autoRefresh: "实时刷新",
    autoRefreshOn: "实时刷新中",
    autoRefreshOff: "已暂停刷新",
    sandboxLogLoaded: "沙箱日志已读取",
    sandboxLogMissing: "未找到沙箱 main.log",
    configDecryptTitle: "配置文件解密",
    configDecryptHint: "支持 local.conf、*.json、*.txt、*.sdp 和普通日志文本。",
    selectDecryptFile: "选择文件",
    saveDecryptResult: "另存结果",
    dropDecryptFile: "拖拽文件到这里",
    dropDecryptFileHint: "松开后自动解密解析，也可以使用上方“选择文件”。",
    supportedDecryptFiles: "支持类型",
    decryptAlgorithm: "自动算法",
    decryptReady: "配置文件解密就绪",
    decryptDone: "解密完成",
    decryptFailed: "解密失败",
    decryptEmpty: "请选择需要解密的配置、缓存或日志文件。",
    decryptNoPath: "无法读取拖拽文件路径，请使用“选择文件”。",
    fileSize: "文件大小",
    browserLab: "浏览器调试",
    browserLabSubtitle: "内嵌 Chromium 调试网页，外部启动 IE/Chrome/Firefox 用于内核兼容验证。",
    engineChromium: "Chromium 内嵌",
    engineChrome: "Chrome 外部",
    engineIE: "IE 外部",
    engineFirefox: "Firefox 外部",
    openUrl: "打开",
    back: "后退",
    forward: "前进",
    playwrightSnippet: "Playwright 片段",
    browserEngineNote: "说明：Electron 可内嵌 Chromium。IE/Firefox 不能直接嵌入当前窗口，会调用本机浏览器打开，用于兼容性验证。",
    aboutIntro: "面向 Windows PC 应用的自动化测试 IDE，支持桌面控件检查、操作录制、Python 代码生成、沙箱日志分析与浏览器调试。",
    version: "版本",
    userData: "用户数据",
    coreFeatures: "核心能力",
    aboutFeatureDesktop: "Electron、Qt、MFC、Win32、WPF、UWP 等桌面应用自动化。",
    aboutFeatureSandbox: "Windows 沙箱日志关键节点实时分析。",
    aboutFeatureBrowser: "Chromium 调试台与多浏览器内核兼容验证。",
    aboutFeatureAgent: "面向 Claude Code 等 agent 的脚本与提示词导出。",
    close: "关闭",
    runDoctorFromHelp: "检查运行环境",
    startUsing: "开始使用",
    idle: "空闲",
    ready: "就绪",
    scanning: "扫描中",
    readingWindows: "正在读取顶层窗口",
    windowCount: (count) => `${count} 个窗口`,
    inspecting: "检查中",
    picking: "拾取中",
    clickElementToPick: "点击任意应用元素，仅拾取信息，不记录操作",
    pickedElement: (name) => `已拾取：${name}`,
    pickedResults: "拾取元素名称",
    pickedPanelHint: "点击“拾取元素”，再点击目标应用中的控件；本次点击不会加入操作步骤。",
    licenseMenu: "注册密钥",
    licenseTitle: "注册密钥",
    licenseIntro: "激活 AutoWin Studio 后可使用窗口识别、元素拾取、录制、代码生成、浏览器调试和沙箱日志分析等全部功能。",
    licenseKey: "密钥",
    licensePlaceholder: "例如 AWS1-PRO-20270428-XXXXXXXX-XXXXXXXXXXXX",
    activate: "激活",
    activated: "已激活",
    notActivated: "未激活",
    activationRequired: "请先在帮助菜单中注册密钥，激活后可使用全部功能。",
    licenseInvalid: "密钥无效，请检查后重试。",
    licenseActivated: "激活成功",
    pickedEmpty: "暂无拾取结果。点击“拾取元素”，再点击目标应用中的控件。",
    copyLocator: "复制定位",
    addClick: "添加点击",
    pickedClick: (point) => `点击窗口坐标 ${point}`,
    point: "坐标",
    relativePoint: "窗口内坐标",
    locator: "定位器",
    visualLocator: "视觉定位",
    controlType: "控件类型",
    className: "类名",
    automationId: "AutomationId",
    pickFailed: "拾取失败",
    elementCount: (count) => `${count} 个元素`,
    noElements: "暂无元素",
    noActions: "暂无操作步骤",
    unnamed: "未命名",
    element: "元素",
    assertVisible: (name) => `断言 ${name} 可见`,
    remove: "删除",
    waitOneSecond: "等待 1 秒",
    typeText: (text) => `输入 ${text}`,
    pressKey: (key) => `按下 ${key}`,
    recording: "录制中",
    recordStopped: "录制已停止",
    recorderStopped: "录制器已停止",
    escStopsRecording: "按 Esc 停止底层录制",
    checking: "检查中",
    runtimeDeps: "运行时依赖",
    checkDone: "检查完成",
    ok: "正常",
    missing: "缺失",
    seconds: (count) => `${count} 秒`,
    noLocator: "无定位器",
    generatedPython: "生成的 Python 脚本:",
    agentIntro: "你是一个 Windows 桌面自动化测试 agent。",
    agentInstruction: "请基于 AutoWin Studio 生成的 action schema 与 Python 代码继续完善测试脚本。",
    selectedTarget: "目标窗口",
    selectedTest: "测试名称",
    notSelected: "未选择",
    click: "点击",
    doubleClick: "双击",
    helpEyebrow: "帮助",
    guideTitle: "新手引导",
    featuresTitle: "功能说明",
    mfcNote: "MFC/Win32 模式",
    guideHtml: `
      <h3>推荐流程</h3>
      <ol>
        <li>点击“刷新”，选择要测试的 Windows 窗口。</li>
        <li>点击“检查”，读取目标应用的 UI Automation 元素树。</li>
        <li>点击“拾取元素”，再点目标应用里的控件，可以像开发者工具一样只获取元素信息，不写入操作步骤。</li>
        <li>双击元素添加点击动作，或用“输入 / 按键 / 等待 / 断言”补充步骤。</li>
        <li>点击“生成代码”，得到可继续维护的 Python 自动化脚本。</li>
        <li>在“Agent 助手”页复制提示词，让 Claude Code 等工具继续完善测试。</li>
      </ol>
      <h3>语言切换</h3>
      <p>在顶部菜单“语言”中选择“中文”或“English”，界面会立即切换，并在下次启动时保留。</p>
      <h3>MFC/Win32 应用</h3>
      <p>如果控件名称不完整，录制会使用目标窗口内相对坐标生成脚本，先定位窗口再点击窗口内部位置，更适合 MFC 小窗口、弹窗和传统 Win32 控件。</p>
    `,
    featuresHtml: `
      <h3>当前能力</h3>
      <ul>
        <li>面向 Electron、Qt、Win32、WPF、UWP 等桌面应用的窗口发现。</li>
        <li>基于 UI Automation 的元素检查、locator 生成和 Python 脚本生成。</li>
        <li>支持开发者工具式元素拾取，拾取行为不会污染录制步骤。</li>
        <li>支持 MFC/Win32 后端回退和窗口内相对坐标录制，适合传统桌面小窗口。</li>
        <li>工作台三栏宽度支持拖拽调整，并自动记住布局。</li>
        <li>支持录制低层鼠标键盘动作，也支持手动编排操作步骤。</li>
        <li>提供运行时诊断，方便确认 pywinauto、uiautomation、pynput 等依赖是否可用。</li>
      </ul>
      <h3>扩展建议</h3>
      <p>后续可以继续增加图像定位、OCR、测试报告、截图断言、失败回放、项目管理和更多 provider。</p>
    `
  },
  en: {
    appName: "AutoWin Studio",
    appSubtitle: "Windows Automation Test IDE",
    navWorkspace: "Workspace",
    navPicked: "Picked Element Names",
    navRuntime: "Runtime",
    navLogs: "Logs",
    navSandboxLogs: "Sandbox Logs",
    navConfigDecrypt: "Config Decryption",
    navBrowser: "Browser Lab",
    navAgent: "Agent Kit",
    themeSetting: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    targetWindow: "Target Window",
    refresh: "Refresh",
    inspect: "Inspect",
    mainTitle: "Desktop Automation Studio",
    noTarget: "No target selected",
    doctor: "Doctor",
    assert: "Assert",
    wait: "Wait",
    pickElement: "Pick Element",
    record: "Record",
    stop: "Stop",
    generate: "Generate",
    savePy: "Save .py",
    elements: "Elements",
    filter: "Filter",
    actions: "Actions",
    clear: "Clear",
    textInput: "Text",
    type: "Type",
    press: "Press",
    pythonScript: "Python",
    copy: "Copy",
    runtimeHealth: "Runtime Health",
    runChecks: "Run Checks",
    agentPrompt: "Agent Prompt",
    logs: "Diagnostic Logs",
    exportLogs: "Export Logs",
    logsCopied: "Logs copied",
    logsCleared: "Logs cleared",
    logsExported: "Logs exported",
    sandboxLogAnalysis: "Windows Sandbox Log Analysis",
    chooseMainLog: "Choose main.log",
    useDefaultMainLog: "Default Path",
    autoRefresh: "Live Refresh",
    autoRefreshOn: "Live refresh on",
    autoRefreshOff: "Live refresh paused",
    sandboxLogLoaded: "Sandbox log loaded",
    sandboxLogMissing: "Sandbox main.log not found",
    configDecryptTitle: "Config File Decryption",
    configDecryptHint: "Supports local.conf, *.json, *.txt, *.sdp, and plain log text.",
    selectDecryptFile: "Choose File",
    saveDecryptResult: "Save Result",
    dropDecryptFile: "Drop file here",
    dropDecryptFileHint: "Release to decrypt automatically, or use Choose File above.",
    supportedDecryptFiles: "Supported Types",
    decryptAlgorithm: "Auto Algorithms",
    decryptReady: "Config decryption ready",
    decryptDone: "Decryption complete",
    decryptFailed: "Decryption failed",
    decryptEmpty: "Choose a config, cache, or log file to decrypt.",
    decryptNoPath: "Unable to read the dropped file path. Use Choose File instead.",
    fileSize: "File Size",
    browserLab: "Browser Lab",
    browserLabSubtitle: "Debug pages in embedded Chromium and launch IE/Chrome/Firefox externally for engine checks.",
    engineChromium: "Embedded Chromium",
    engineChrome: "External Chrome",
    engineIE: "External IE",
    engineFirefox: "External Firefox",
    openUrl: "Open",
    back: "Back",
    forward: "Forward",
    playwrightSnippet: "Playwright Snippet",
    browserEngineNote: "Electron can embed Chromium. IE/Firefox cannot be embedded here, so AutoWin Studio launches the installed browser for compatibility checks.",
    aboutIntro: "A Windows PC automation testing IDE for desktop inspection, recording, Python generation, sandbox log analysis, and browser debugging.",
    version: "Version",
    userData: "User Data",
    coreFeatures: "Core Features",
    aboutFeatureDesktop: "Automation for Electron, Qt, MFC, Win32, WPF, UWP, and similar desktop apps.",
    aboutFeatureSandbox: "Live analysis of key Windows sandbox log checkpoints.",
    aboutFeatureBrowser: "Chromium debugger plus multi-browser compatibility launchers.",
    aboutFeatureAgent: "Script and prompt export for Claude Code and similar agents.",
    close: "Close",
    runDoctorFromHelp: "Check Runtime",
    startUsing: "Start",
    idle: "Idle",
    ready: "Ready",
    scanning: "Scanning",
    readingWindows: "Reading top-level windows",
    windowCount: (count) => `${count} windows`,
    inspecting: "Inspecting",
    picking: "Picking",
    clickElementToPick: "Click any app element to inspect it without recording an action",
    pickedElement: (name) => `Picked: ${name}`,
    pickedResults: "Picked Element Names",
    pickedPanelHint: "Click Pick Element, then click a control in the target app. The pick is not added as an action.",
    licenseMenu: "Register License",
    licenseTitle: "Register License",
    licenseIntro: "Activate AutoWin Studio to unlock window discovery, element picking, recording, code generation, browser debugging, sandbox log analysis, and other full features.",
    licenseKey: "License Key",
    licensePlaceholder: "Example: AWS1-PRO-20270428-XXXXXXXX-XXXXXXXXXXXX",
    activate: "Activate",
    activated: "Activated",
    notActivated: "Not activated",
    activationRequired: "Register a license key from the Help menu to unlock all features.",
    licenseInvalid: "Invalid license key. Check it and try again.",
    licenseActivated: "Activated",
    pickedEmpty: "No picked elements yet. Click Pick Element, then click a control in the target app.",
    copyLocator: "Copy Locator",
    addClick: "Add Click",
    pickedClick: (point) => `Click window point ${point}`,
    point: "Point",
    relativePoint: "Window point",
    locator: "Locator",
    visualLocator: "Visual locator",
    controlType: "Control type",
    className: "Class name",
    automationId: "AutomationId",
    pickFailed: "Pick failed",
    elementCount: (count) => `${count} elements`,
    noElements: "No elements",
    noActions: "No actions",
    unnamed: "Unnamed",
    element: "element",
    assertVisible: (name) => `Assert ${name} visible`,
    remove: "Remove",
    waitOneSecond: "Wait 1s",
    typeText: (text) => `Type ${text}`,
    pressKey: (key) => `Press ${key}`,
    recording: "Recording",
    recordStopped: "Recording stopped",
    recorderStopped: "Recorder stopped",
    escStopsRecording: "Esc stops low-level recording",
    checking: "Checking",
    runtimeDeps: "Runtime dependencies",
    checkDone: "Checks complete",
    ok: "OK",
    missing: "Missing",
    seconds: (count) => `${count}s`,
    noLocator: "no locator",
    generatedPython: "Generated Python:",
    agentIntro: "You are a Windows desktop automation testing agent.",
    agentInstruction: "Continue improving the test script using the action schema and Python generated by AutoWin Studio.",
    selectedTarget: "Target window",
    selectedTest: "Test name",
    notSelected: "Not selected",
    click: "Click",
    doubleClick: "Double click",
    helpEyebrow: "Help",
    guideTitle: "Quick Guide",
    featuresTitle: "Feature Guide",
    mfcNote: "MFC/Win32 Mode",
    guideHtml: `
      <h3>Suggested workflow</h3>
      <ol>
        <li>Click Refresh, then select the Windows app you want to test.</li>
        <li>Click Inspect to read the target app's UI Automation element tree.</li>
        <li>Click Pick Element, then click a control in the target app to inspect it without adding an action.</li>
        <li>Double-click an element to add a click action, or add Type, Press, Wait, and Assert steps manually.</li>
        <li>Click Generate to produce maintainable Python automation code.</li>
        <li>Open Agent Kit and copy the prompt for Claude Code or other coding agents.</li>
      </ol>
      <h3>Language switching</h3>
      <p>Use the Language menu to switch between Chinese and English. Your choice is saved for the next launch.</p>
      <h3>MFC/Win32 apps</h3>
      <p>If control names are incomplete, recorded clicks use target-window-relative coordinates. Generated scripts locate the window first, then click inside it, which works better for MFC dialogs and legacy Win32 controls.</p>
    `,
    featuresHtml: `
      <h3>Current capabilities</h3>
      <ul>
        <li>Window discovery for Electron, Qt, Win32, WPF, UWP, and similar desktop apps.</li>
        <li>UI Automation inspection, locator generation, and Python script generation.</li>
        <li>DevTools-style element picking that does not pollute recorded actions.</li>
        <li>MFC/Win32 backend fallback and window-relative click recording for legacy desktop dialogs.</li>
        <li>Resizable three-pane workspace layout with saved widths.</li>
        <li>Low-level mouse and keyboard recording plus manual action composition.</li>
        <li>Runtime diagnostics for pywinauto, uiautomation, pynput, and related dependencies.</li>
      </ul>
      <h3>Extension ideas</h3>
      <p>Next additions can include image matching, OCR, reports, screenshot assertions, replay, project management, and more providers.</p>
    `
  }
};

const state = {
  language: "zh",
  theme: "system",
  appInfo: null,
  windows: [],
  target: null,
  elements: [],
  pickedElements: [],
  selectedElement: null,
  actions: [],
  code: "",
  recording: false,
  picking: false,
  license: { activated: false, keyMasked: "", activatedAt: "" },
  sandboxLog: { path: "", text: "", autoRefresh: true, timer: null, lastModifiedAt: "" },
  configDecrypt: { path: "", text: "", algorithm: "", size: 0 },
  browser: { url: "https://example.com", engine: "chromium" },
  statusKey: { title: "idle", text: "ready" }
};

const els = {
  targetSelect: document.querySelector("#targetSelect"),
  workspaceTopbar: document.querySelector("#workspaceTopbar"),
  refreshWindows: document.querySelector("#refreshWindows"),
  inspectTarget: document.querySelector("#inspectTarget"),
  elementTree: document.querySelector("#elementTree"),
  elementFilter: document.querySelector("#elementFilter"),
  warnings: document.querySelector("#warnings"),
  actionList: document.querySelector("#actionList"),
  codeOutput: document.querySelector("#codeOutput"),
  generateCode: document.querySelector("#generateCode"),
  saveCode: document.querySelector("#saveCode"),
  copyCode: document.querySelector("#copyCode"),
  clearActions: document.querySelector("#clearActions"),
  recordToggle: document.querySelector("#recordToggle"),
  recordingDot: document.querySelector("#recordingDot"),
  statusTitle: document.querySelector("#statusTitle"),
  statusText: document.querySelector("#statusText"),
  targetSummary: document.querySelector("#targetSummary"),
  addAssert: document.querySelector("#addAssert"),
  addWait: document.querySelector("#addWait"),
  pickElement: document.querySelector("#pickElement"),
  addType: document.querySelector("#addType"),
  textInput: document.querySelector("#textInput"),
  addPress: document.querySelector("#addPress"),
  keySelect: document.querySelector("#keySelect"),
  runDoctor: document.querySelector("#runDoctor"),
  doctorRefresh: document.querySelector("#doctorRefresh"),
  doctorList: document.querySelector("#doctorList"),
  logOutput: document.querySelector("#logOutput"),
  logPath: document.querySelector("#logPath"),
  refreshLogs: document.querySelector("#refreshLogs"),
  copyLogs: document.querySelector("#copyLogs"),
  clearLogs: document.querySelector("#clearLogs"),
  exportLogs: document.querySelector("#exportLogs"),
  sandboxLogPath: document.querySelector("#sandboxLogPath"),
  sandboxSummary: document.querySelector("#sandboxSummary"),
  sandboxTimeline: document.querySelector("#sandboxTimeline"),
  sandboxRawLog: document.querySelector("#sandboxRawLog"),
  refreshSandboxLog: document.querySelector("#refreshSandboxLog"),
  selectSandboxLog: document.querySelector("#selectSandboxLog"),
  useDefaultSandboxLog: document.querySelector("#useDefaultSandboxLog"),
  toggleSandboxAutoRefresh: document.querySelector("#toggleSandboxAutoRefresh"),
  selectConfigDecryptFile: document.querySelector("#selectConfigDecryptFile"),
  copyConfigDecryptResult: document.querySelector("#copyConfigDecryptResult"),
  saveConfigDecryptResult: document.querySelector("#saveConfigDecryptResult"),
  clearConfigDecryptResult: document.querySelector("#clearConfigDecryptResult"),
  configDecryptDropZone: document.querySelector("#configDecryptDropZone"),
  configDecryptPath: document.querySelector("#configDecryptPath"),
  configDecryptMeta: document.querySelector("#configDecryptMeta"),
  configDecryptOutput: document.querySelector("#configDecryptOutput"),
  browserEngine: document.querySelector("#browserEngine"),
  browserUrl: document.querySelector("#browserUrl"),
  browserGo: document.querySelector("#browserGo"),
  browserBack: document.querySelector("#browserBack"),
  browserForward: document.querySelector("#browserForward"),
  browserReload: document.querySelector("#browserReload"),
  browserDevTools: document.querySelector("#browserDevTools"),
  debugWebview: document.querySelector("#debugWebview"),
  playwrightSnippet: document.querySelector("#playwrightSnippet"),
  copyPlaywright: document.querySelector("#copyPlaywright"),
  aboutVersion: document.querySelector("#aboutVersion"),
  aboutAppId: document.querySelector("#aboutAppId"),
  pickedList: document.querySelector("#pickedList"),
  clearPicked: document.querySelector("#clearPicked"),
  agentPrompt: document.querySelector("#agentPrompt"),
  copyAgentPrompt: document.querySelector("#copyAgentPrompt"),
  helpOverlay: document.querySelector("#helpOverlay"),
  helpEyebrow: document.querySelector("#helpEyebrow"),
  helpTitle: document.querySelector("#helpTitle"),
  helpBody: document.querySelector("#helpBody"),
  closeHelp: document.querySelector("#closeHelp"),
  helpDoctor: document.querySelector("#helpDoctor"),
  helpStart: document.querySelector("#helpStart"),
  aboutOverlay: document.querySelector("#aboutOverlay"),
  closeAbout: document.querySelector("#closeAbout"),
  licenseOverlay: document.querySelector("#licenseOverlay"),
  closeLicense: document.querySelector("#closeLicense"),
  licenseStatusBadge: document.querySelector("#licenseStatusBadge"),
  licenseStatusText: document.querySelector("#licenseStatusText"),
  licenseKeyInput: document.querySelector("#licenseKeyInput"),
  activateLicense: document.querySelector("#activateLicense"),
  licenseMessage: document.querySelector("#licenseMessage"),
  workGrid: document.querySelector(".work-grid")
};

function t(key, ...args) {
  const value = i18n[state.language]?.[key] ?? i18n.zh[key] ?? key;
  return typeof value === "function" ? value(...args) : value;
}

function applyLanguage(language) {
  state.language = language === "en" ? "en" : "zh";
  document.documentElement.lang = state.language === "zh" ? "zh-CN" : "en";
  document.title = t("appName");

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });

  els.recordToggle.textContent = state.recording ? t("stop") : t("record");
  renderStatus();
  activeTargetFromSelect();
  renderTree();
  renderPickedResults();
  renderActions();
  renderDoctorCards();
  renderAgentPrompt();
  renderPlaywrightSnippet();
  renderAbout();
  renderLicense();
  applyLicenseGate();
}

function applyTheme(theme) {
  state.theme = ["light", "dark", "system"].includes(theme) ? theme : "system";
  document.documentElement.dataset.theme = state.theme;
}

function closeAppMenus() {
  document.querySelectorAll(".app-menu-popover.open").forEach((panel) => panel.classList.remove("open"));
  document.querySelectorAll(".app-menu-title.active").forEach((button) => button.classList.remove("active"));
}

function openNetToolsFromMenu(toolId = "dashboard") {
  switchView("nettools");
  window.dispatchEvent(new CustomEvent("autowin:open-nettools", { detail: toolId }));
}

async function handleAppMenuAction(action, value) {
  if (action === "language") {
    await api.setLanguage(value);
    return;
  }
  if (action === "theme") {
    await api.setTheme(value);
    return;
  }
  if (action === "nettools") {
    openNetToolsFromMenu(value || "dashboard");
    return;
  }
  if (action === "help") {
    if (value === "doctor") {
      switchView("doctor");
      runDoctor();
      return;
    }
    if (value === "logs") {
      switchView("logs");
      refreshLogs();
      return;
    }
    if (value === "about") {
      openAboutDialog();
      return;
    }
    if (value === "license") {
      openLicenseDialog();
      return;
    }
    openHelp(value || "guide");
  }
}

function currentTestName() {
  const title = state.target?.title || "autowin_test";
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48) || "autowin_test";
}

function setStatus(titleKey, textKey, recording = state.recording, textArgs = []) {
  state.statusKey = { title: titleKey, text: textKey, textArgs };
  state.recording = recording;
  renderStatus();
}

function renderStatus() {
  els.statusTitle.textContent = t(state.statusKey.title);
  els.statusText.textContent = t(state.statusKey.text, ...(state.statusKey.textArgs || []));
  els.recordingDot.classList.toggle("recording", state.recording);
}

function renderLicense() {
  if (!els.licenseStatusBadge) return;
  const activated = Boolean(state.license?.activated);
  els.licenseStatusBadge.textContent = activated ? t("activated") : t("notActivated");
  els.licenseStatusBadge.classList.toggle("active", activated);
  els.licenseStatusText.textContent = activated
    ? `${t("licenseActivated")} ${state.license.keyMasked || ""}`.trim()
    : t("activationRequired");
}

function applyLicenseGate() {
  const activated = Boolean(state.license?.activated);
  document.body.classList.toggle("license-locked", !activated);
  [
    els.refreshWindows,
    els.inspectTarget,
    els.addAssert,
    els.addWait,
    els.recordToggle,
    els.generateCode,
    els.saveCode,
    els.pickElement,
    els.addType,
    els.addPress,
    els.clearActions,
    els.clearPicked,
    els.selectSandboxLog,
    els.useDefaultSandboxLog,
    els.toggleSandboxAutoRefresh,
    els.selectConfigDecryptFile,
    els.copyConfigDecryptResult,
    els.saveConfigDecryptResult,
    els.clearConfigDecryptResult,
    els.browserGo,
    els.browserBack,
    els.browserForward,
    els.browserReload,
    els.browserDevTools,
    els.copyPlaywright,
    els.copyAgentPrompt
  ].filter(Boolean).forEach((node) => {
    node.disabled = !activated;
    node.title = activated ? "" : t("activationRequired");
  });
}

function handleLicenseRequired(result) {
  if (!result?.licenseRequired) return false;
  renderWarnings(result.warnings || [result.message || t("activationRequired")]);
  setStatus("ready", "activationRequired", false);
  openLicenseDialog(result.message || t("activationRequired"));
  return true;
}

function activeTargetFromSelect() {
  const index = Number(els.targetSelect.value);
  state.target = state.windows[index] || null;
  els.targetSummary.textContent = state.target ? `${state.target.title} · PID ${state.target.pid}` : t("noTarget");
}

async function loadWindows() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  setStatus("scanning", "readingWindows");
  const result = await api.listWindows();
  if (handleLicenseRequired(result)) return;
  state.windows = result.windows || [];
  els.targetSelect.innerHTML = state.windows
    .map((item, index) => `<option value="${index}">${escapeHtml(item.title)} · ${item.pid}</option>`)
    .join("");
  activeTargetFromSelect();
  renderWarnings(result.warnings || []);
  setStatus("ready", "windowCount", false, [state.windows.length]);
}

async function inspectTarget() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  if (!state.target) return;
  setStatus("inspecting", "inspecting");
  const result = await api.inspectTarget({ ...state.target, depth: 4 });
  if (handleLicenseRequired(result)) return;
  state.elements = result.elements || [];
  renderWarnings(result.warnings || []);
  renderTree();
  setStatus("ready", "elementCount", false, [flattenElements(state.elements).length]);
}

async function pickElement() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  if (state.picking) return;
  if (state.recording) {
    await api.stopRecorder();
    state.recording = false;
    els.recordToggle.textContent = t("record");
  }
  state.picking = true;
  els.pickElement.disabled = true;
  setStatus("picking", "clickElementToPick", false);
  const result = await api.pickElement(state.target || {});
  if (handleLicenseRequired(result)) {
    state.picking = false;
    els.pickElement.disabled = false;
    applyLicenseGate();
    return;
  }
  state.picking = false;
  els.pickElement.disabled = false;

  if (result.canceled) {
    setStatus("ready", "ready", false);
    return;
  }

  if (result.element) {
    renderWarnings(result.warnings || []);
    state.pickedElements.unshift(result.element);
    renderPickedResults();
    switchView("picked");
    setStatus("ready", "pickedElement", false, [result.element.name || result.element.control_type || t("element")]);
    return;
  }

  renderWarnings(result.warnings || [t("pickFailed")]);
  setStatus("ready", "pickFailed", false);
}

function renderWarnings(warnings) {
  const filtered = warnings.filter(Boolean);
  els.warnings.classList.toggle("active", filtered.length > 0);
  els.warnings.textContent = filtered.join("  ");
}

function renderTree() {
  if (!els.elementTree) return;
  const filter = els.elementFilter.value.trim().toLowerCase();
  if (!state.elements.length) {
    els.elementTree.innerHTML = `<div class="node-meta">${escapeHtml(t("noElements"))}</div>`;
    return;
  }
  els.elementTree.innerHTML = state.elements.map((node) => renderNode(node, filter)).join("");
  els.elementTree.querySelectorAll("[data-node-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.nodeId;
      state.selectedElement = flattenElements(state.elements).find((item) => elementId(item) === id);
      renderTree();
    });
    button.addEventListener("dblclick", () => {
      const id = button.dataset.nodeId;
      const element = flattenElements(state.elements).find((item) => elementId(item) === id);
      if (element) addElementAction("click", element);
    });
  });
}

function renderNode(node, filter) {
  const children = node.children || [];
  const haystack = `${node.name} ${node.automation_id} ${node.class_name} ${node.control_type}`.toLowerCase();
  const childHtml = children.map((child) => renderNode(child, filter)).join("");
  if (filter && !haystack.includes(filter) && !childHtml) return "";
  const id = elementId(node);
  const selected = state.selectedElement && elementId(state.selectedElement) === id;
  return `
    <div class="tree-node ${selected ? "selected" : ""}">
      <button data-node-id="${escapeAttr(id)}">
        <div class="node-title">
          <span>${escapeHtml(node.name || node.control_type || t("unnamed"))}</span>
          <span>${escapeHtml(node.control_type || "")}</span>
        </div>
        <div class="node-meta">${escapeHtml(locatorLabel(node.locator))}</div>
        <div class="node-meta">${escapeHtml(node.class_name || "")}</div>
      </button>
      ${childHtml ? `<div class="node-children">${childHtml}</div>` : ""}
    </div>
  `;
}

function addElementAction(type, element) {
  state.actions.push({
    type,
    label: `${actionName(type)} ${element.name || element.control_type || t("element")}`,
    locator: element.locator,
    rectangle: element.rectangle
  });
  renderActions();
  refreshGeneratedCode();
}

function addSelectedAssert() {
  if (!state.selectedElement) return;
  state.actions.push({
    type: "assert_visible",
    label: t("assertVisible", state.selectedElement.name || t("element")),
    locator: state.selectedElement.locator,
    rectangle: state.selectedElement.rectangle
  });
  renderActions();
  refreshGeneratedCode();
}

function renderActions() {
  if (!els.actionList) return;
  if (!state.actions.length) {
    els.actionList.innerHTML = `<div class="node-meta">${escapeHtml(t("noActions"))}</div>`;
    renderAgentPrompt();
    return;
  }
  els.actionList.innerHTML = state.actions
    .map(
      (action, index) => `
      <div class="action-card">
        <div class="action-index">${index + 1}</div>
        <div>
          <div class="action-title">${escapeHtml(action.label || actionName(action.type))}</div>
          <div class="action-meta">${escapeHtml(actionSummary(action))}</div>
        </div>
        <button class="secondary compact" data-remove-action="${index}">${escapeHtml(t("remove"))}</button>
      </div>
    `
    )
    .join("");
  els.actionList.querySelectorAll("[data-remove-action]").forEach((button) => {
    button.addEventListener("click", () => {
      state.actions.splice(Number(button.dataset.removeAction), 1);
      renderActions();
      refreshGeneratedCode();
    });
  });
  renderAgentPrompt();
}

function renderPickedResults() {
  if (!els.pickedList) return;
  if (!state.pickedElements.length) {
    els.pickedList.innerHTML = `<div class="node-meta">${escapeHtml(t("pickedEmpty"))}</div>`;
    return;
  }
  els.pickedList.innerHTML = state.pickedElements
    .map((element, index) => {
      const locator = element.locator || {};
      const point = element.point ? `${element.point.x}, ${element.point.y}` : "";
      const relativePoint = element.relativePoint ? `${element.relativePoint.x}, ${element.relativePoint.y}` : "";
      const coordinateLocator = element.coordinateLocator || null;
      const title = element.name || element.control_type || t("unnamed");
      return `
        <article class="picked-card">
          <div class="picked-card-header">
            <div>
              <div class="picked-card-title">${escapeHtml(title)}</div>
              <div class="picked-card-meta">
                ${escapeHtml(t("controlType"))}: ${escapeHtml(element.control_type || "")}<br>
                ${escapeHtml(t("locator"))}: ${escapeHtml(locatorLabel(locator))}<br>
                ${escapeHtml(t("point"))}: ${escapeHtml(point)}<br>
                ${escapeHtml(t("relativePoint"))}: ${escapeHtml(relativePoint || "-")}
              </div>
            </div>
            <div class="button-column">
              <button class="primary compact" data-add-picked-click="${index}">${escapeHtml(t("addClick"))}</button>
              <button class="secondary compact" data-copy-picked="${index}">${escapeHtml(t("copyLocator"))}</button>
            </div>
          </div>
          <div class="picked-card-meta">
            ${escapeHtml(t("automationId"))}: ${escapeHtml(element.automation_id || "")}<br>
            ${escapeHtml(t("className"))}: ${escapeHtml(element.class_name || "")}<br>
            ${escapeHtml(t("visualLocator"))}: ${element.visualLocator ? "image_template" : "-"}<br>
            ${coordinateLocator ? `${escapeHtml(t("locator"))}: ${escapeHtml(locatorLabel(coordinateLocator))}` : ""}
          </div>
          <pre>${escapeHtml(JSON.stringify(element, null, 2))}</pre>
        </article>
      `;
    })
    .join("");
  els.pickedList.querySelectorAll("[data-add-picked-click]").forEach((button) => {
    button.addEventListener("click", () => {
      const element = state.pickedElements[Number(button.dataset.addPickedClick)];
      addPickedClickAction(element);
    });
  });
  els.pickedList.querySelectorAll("[data-copy-picked]").forEach((button) => {
    button.addEventListener("click", () => {
      const element = state.pickedElements[Number(button.dataset.copyPicked)];
      navigator.clipboard.writeText(JSON.stringify(element?.coordinateLocator || element?.locator || {}, null, 2));
    });
  });
}

function addPickedClickAction(element) {
  if (!element) return;
  const relativePoint = element.relativePoint || null;
  const locator = element.coordinateLocator || element.locator || {};
  const labelPoint = relativePoint ? `${relativePoint.x}, ${relativePoint.y}` : locatorLabel(locator);
  state.actions.push({
    type: "click",
    label: t("pickedClick", labelPoint),
    locator,
    rectangle: element.rectangle,
    relativePoint,
    visualLocator: element.visualLocator || null,
    targetRectangle: element.targetWindow?.rectangle || element.hostWindow?.rectangle || null
  });
  renderActions();
  refreshGeneratedCode();
  switchView("workspace");
}

async function refreshGeneratedCode() {
  if (!state.license?.activated) {
    state.code = "";
    els.codeOutput.value = "";
    renderAgentPrompt();
    return;
  }
  const result = await api.generateCode({
    testName: currentTestName(),
    target: state.target,
    actions: state.actions
  });
  if (handleLicenseRequired(result)) return;
  state.code = result.code || "";
  els.codeOutput.value = state.code;
  renderAgentPrompt();
}

function renderAgentPrompt() {
  const target = state.target ? `${state.target.title} (pid ${state.target.pid})` : t("notSelected");
  els.agentPrompt.value = [
    t("agentIntro"),
    `${t("selectedTarget")}: ${target}`,
    `${t("selectedTest")}: ${currentTestName()}`,
    t("agentInstruction"),
    "",
    "Action schema:",
    JSON.stringify(state.actions, null, 2),
    "",
    t("generatedPython"),
    state.code
  ].join("\n");
}

function normalizeBrowserUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return raw;
  if (/^localhost(:\d+)?(\/|$)/i.test(raw)) return `http://${raw}`;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(raw)) return `https://${raw}`;
  return raw;
}

async function openBrowserUrl() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  const url = normalizeBrowserUrl(els.browserUrl.value);
  if (!url) return;
  state.browser.url = url;
  state.browser.engine = els.browserEngine.value;
  els.browserUrl.value = url;
  if (state.browser.engine === "chromium") {
    els.debugWebview.src = url;
  } else {
    const result = await api.openExternalBrowser({ url, engine: state.browser.engine });
    if (handleLicenseRequired(result)) return;
    if (!result.ok) setStatus("ready", "runtimeDeps", false);
  }
  renderPlaywrightSnippet();
}

function renderPlaywrightSnippet() {
  if (!els.playwrightSnippet) return;
  const url = normalizeBrowserUrl(els.browserUrl?.value || state.browser.url || "https://example.com");
  els.playwrightSnippet.value = [
    "from playwright.sync_api import sync_playwright",
    "",
    "",
    "def test_page():",
    "    with sync_playwright() as p:",
    "        browser = p.chromium.launch(headless=False)",
    "        page = browser.new_page()",
    `        page.goto(${JSON.stringify(url)})`,
    "        # page.get_by_role('button', name='登录').click()",
    "        # page.locator('input[name=\"q\"]').fill('AutoWin Studio')",
    "        browser.close()",
    "",
    "",
    "if __name__ == '__main__':",
    "    test_page()"
  ].join("\n");
}

function renderAbout() {
  if (!state.appInfo || !els.aboutVersion) return;
  els.aboutVersion.textContent = state.appInfo.version || "-";
  els.aboutAppId.textContent = state.appInfo.appId || "-";
}

async function toggleRecording() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  if (state.recording) {
    await api.stopRecorder();
    state.recording = false;
    els.recordToggle.textContent = t("record");
    setStatus("ready", "recordStopped", false);
    return;
  }
  const result = await api.startRecorder(state.target || {});
  if (handleLicenseRequired(result)) return;
  if (result.ok) {
    state.recording = true;
    els.recordToggle.textContent = t("stop");
    setStatus("recording", "escStopsRecording", true);
  }
}

let lastDoctorChecks = [];

async function runDoctor() {
  switchView("doctor");
  setStatus("checking", "runtimeDeps");
  const result = await api.runDoctor();
  lastDoctorChecks = result.checks || [];
  renderDoctorCards();
  setStatus("ready", result.warnings?.[0] ? "runtimeDeps" : "checkDone");
}

function renderDoctorCards() {
  if (!els.doctorList || !lastDoctorChecks.length) return;
  els.doctorList.innerHTML = lastDoctorChecks
    .map(
      (check) => `
      <div class="check-card ${check.ok ? "ok" : "fail"}">
        <strong>${check.ok ? t("ok") : t("missing")} · ${escapeHtml(check.name)}</strong>
        <span>${escapeHtml(check.detail || "")}</span>
      </div>
    `
    )
    .join("");
}

async function refreshLogs() {
  const logs = await api.readLogs();
  els.logOutput.value = logs.combined || "";
  els.logPath.textContent = logs.dir || "";
}

const sandboxLogRules = [
  {
    id: "load",
    title: "加载沙箱模块",
    pattern: /LOAD SAFETYWORK MODULE/i,
    explain: "客户端启动时加载沙箱模块，通常会同时输出版本信息，是分析链路的起点。"
  },
  {
    id: "checkAbility",
    title: "检测沙箱能力",
    pattern: /enter safetywork plugin checkSandboxAbility/i,
    explain: "开始检测当前客户端是否具备沙箱能力。"
  },
  {
    id: "hasAbility",
    title: "确认沙箱能力",
    pattern: /enter safetywork plugin hasSandboxAbility/i,
    explain: "检测到沙箱能力后才会继续启用沙箱模块；如果缺失，客户端可能降级为纯 SDP。"
  },
  {
    id: "afterLogin",
    title: "登录后进入沙箱模块",
    pattern: /enter safetywork plugin afterLogin/i,
    explain: "SDP 登录成功后的第一个沙箱业务节点，之后会并行获取策略并启动沙箱。"
  },
  {
    id: "getPolicy",
    title: "获取沙箱策略",
    pattern: /sdpUdpApi,messageCode:64,req:.*getPolicy/i,
    explain: "向服务端拉取当前工作域/个人域策略。策略异常会影响沙箱启动和网络访问。"
  },
  { id: "step0", title: "初始化沙箱", pattern: /startStep0/i, explain: "初始化沙箱环境。" },
  { id: "step1", title: "创建沙箱", pattern: /startStep1/i, explain: "创建沙箱。已存在的沙箱不一定会重复出现这一步。" },
  { id: "step2", title: "启动沙箱", pattern: /startStep2/i, explain: "启动沙箱实例。" },
  { id: "step3", title: "设置沙箱策略", pattern: /startStep3/i, explain: "把策略写入沙箱环境。" },
  {
    id: "float",
    title: "启动贴边小窗口",
    pattern: /UUDesktop\.exe,args:allsandboxes/i,
    explain: "看到该节点通常代表策略设置完毕，开始打开贴边小窗口。"
  },
  {
    id: "desktop",
    title: "打开沙箱桌面",
    pattern: /UUSandBoxDll\.runAppInSpace,args:.*UUDesktop\.exe/i,
    explain: "开始在沙箱中打开桌面/资源管理器；出现后通常表示 Windows 沙箱启动链路已完成。"
  },
  {
    id: "wsOpen",
    title: "长连接打开",
    pattern: /websocket\.event\.open/i,
    explain: "长连接打开，属于心跳/通信类日志。"
  },
  {
    id: "wsData",
    title: "长连接心跳",
    pattern: /websocket\.event\.data/i,
    explain: "心跳日志会大量出现，通常不是故障重点。"
  },
  {
    id: "exit",
    title: "触发沙箱退出",
    pattern: /enter safetywork plugin (exit|logout)/i,
    explain: "exit/logout 会触发沙箱退出流程。"
  },
  {
    id: "unload",
    title: "卸载沙箱模块",
    pattern: /UNLOAD SAFETYWORK MODULE/i,
    explain: "客户端退出，沙箱模块卸载。"
  }
];

async function refreshSandboxLog(path) {
  if (!state.license?.activated) {
    renderSandboxLog({
      ok: false,
      path: state.sandboxLog.path || "",
      defaultPath: "",
      text: "",
      error: t("activationRequired")
    });
    return;
  }
  const result = await api.readSandboxLog(path || state.sandboxLog.path || "");
  if (handleLicenseRequired(result)) return;
  renderSandboxLog(result);
  if (result.ok) setStatus("ready", "sandboxLogLoaded", false);
  else setStatus("ready", "sandboxLogMissing", false);
}

function renderSandboxLog(result) {
  state.sandboxLog.path = result.path || result.defaultPath || "";
  state.sandboxLog.text = result.text || "";
  state.sandboxLog.lastModifiedAt = result.modifiedAt || "";
  els.sandboxLogPath.textContent = [
    state.sandboxLog.path || result.defaultPath || "",
    result.ok ? `${formatBytes(result.size)} · ${result.modifiedAt || ""}${result.truncated ? " · 已显示尾部 2MB" : ""}` : result.error || ""
  ]
    .filter(Boolean)
    .join(" | ");
  els.sandboxRawLog.value = result.ok ? result.text || "" : `未找到日志：${result.path || result.defaultPath}\n${result.error || ""}`;
  renderSandboxAnalysis(analyzeSandboxLog(result.text || "", result));
}

async function selectConfigDecryptFile() {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  const result = await api.selectConfigDecryptFile();
  if (handleLicenseRequired(result)) return;
  renderConfigDecryptResult(result);
}

async function decryptConfigFilePath(filePath) {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  if (!filePath) {
    renderConfigDecryptResult({ ok: false, error: t("decryptNoPath") });
    return;
  }
  setStatus("checking", "decryptReady", false);
  const result = await api.decryptConfigFile(filePath);
  if (handleLicenseRequired(result)) return;
  renderConfigDecryptResult(result);
}

async function handleConfigDecryptDrop(event) {
  event.preventDefault();
  els.configDecryptDropZone.classList.remove("dragging");
  const file = event.dataTransfer?.files?.[0];
  const filePath = file ? api.getPathForFile(file) : "";
  await decryptConfigFilePath(filePath);
}

function handleConfigDecryptDrag(event) {
  event.preventDefault();
  els.configDecryptDropZone.classList.add("dragging");
}

function renderConfigDecryptResult(result = {}) {
  if (!els.configDecryptOutput) return;
  if (result.canceled) return;
  if (!result.ok) {
    state.configDecrypt = { path: result.path || "", text: "", algorithm: "", size: 0 };
    els.configDecryptPath.textContent = result.path || t("configDecryptHint");
    els.configDecryptOutput.value = result.error || t("decryptFailed");
    els.configDecryptMeta.innerHTML = `<div class="analysis-issue">${escapeHtml(result.error || t("decryptFailed"))}</div>`;
    setStatus("ready", "decryptFailed", false);
    return;
  }

  state.configDecrypt = {
    path: result.path || "",
    text: result.text || "",
    algorithm: result.algorithm || "",
    size: result.size || 0
  };
  els.configDecryptPath.textContent = result.path || "";
  els.configDecryptOutput.value = result.text || "";
  els.configDecryptMeta.innerHTML = `
    <div class="summary-card strong">
      <span>${escapeHtml(t("decryptAlgorithm"))}</span>
      <strong>${escapeHtml(result.algorithm || "-")}</strong>
    </div>
    <div class="summary-card">
      <span>${escapeHtml(t("fileSize"))}</span>
      <strong>${escapeHtml(formatBytes(result.size || 0))}</strong>
    </div>
  `;
  setStatus("ready", "decryptDone", false);
}

function clearConfigDecryptResult() {
  state.configDecrypt = { path: "", text: "", algorithm: "", size: 0 };
  els.configDecryptPath.textContent = t("configDecryptHint");
  els.configDecryptOutput.value = t("decryptEmpty");
  els.configDecryptMeta.innerHTML = "";
  setStatus("ready", "decryptReady", false);
}

function analyzeSandboxLog(text, result = {}) {
  const lines = text.split(/\r?\n/);
  const matches = sandboxLogRules.map((rule) => {
    const matched = [];
    lines.forEach((line, index) => {
      if (rule.pattern.test(line)) matched.push({ line, index: index + 1, time: extractLogTime(line) });
    });
    return { ...rule, matched, count: matched.length, first: matched[0], last: matched[matched.length - 1] };
  });
  const byId = Object.fromEntries(matches.map((item) => [item.id, item]));
  const issues = [];
  if (!result.ok) issues.push("未读取到 main.log。Windows 默认位置是 %PUBLIC%\\SafetyWork\\logs\\main.log；如果启用了日志加密/脱敏，需要到 log\\desktop.log.xxx 中查看沙箱模块日志。");
  if (result.ok && !byId.load.count) issues.push("未发现 LOAD SAFETYWORK MODULE，当前文件可能不是沙箱模块 main.log，或日志截取点太晚。");
  if (byId.checkAbility.count && !byId.hasAbility.count) issues.push("发现沙箱能力检测，但未发现 hasSandboxAbility，可能没有启用沙箱能力或日志不完整。");
  if (byId.afterLogin.count && !byId.getPolicy.count) issues.push("已进入 afterLogin，但未发现 getPolicy 请求，需要关注策略拉取是否失败。");
  if (byId.getPolicy.count && !byId.step0.count) issues.push("已请求策略，但未进入 startStep0，沙箱初始化可能没有开始。");
  if (byId.step2.count && !byId.step3.count) issues.push("已启动沙箱，但未发现 startStep3，可能卡在策略设置。");
  if (byId.step3.count && !byId.desktop.count) issues.push("已设置策略，但未发现打开沙箱桌面，关注贴边小窗口或 UUSandBoxDll.runAppInSpace。");

  let phase = "未识别";
  if (byId.unload.count) phase = "客户端已退出";
  else if (byId.exit.count) phase = "正在退出沙箱";
  else if (byId.desktop.count) phase = "沙箱桌面已打开";
  else if (byId.float.count) phase = "正在打开贴边小窗口";
  else if (byId.step3.count) phase = "策略设置完成或进行中";
  else if (byId.step2.count) phase = "沙箱已启动";
  else if (byId.step0.count) phase = "沙箱初始化中";
  else if (byId.afterLogin.count) phase = "登录后沙箱流程已开始";
  else if (byId.hasAbility.count) phase = "沙箱能力已确认";
  else if (byId.load.count) phase = "沙箱模块已加载";

  return { matches, issues, phase, lineCount: lines.length };
}

function renderSandboxAnalysis(analysis) {
  const completed = analysis.matches.filter((item) => item.count).length;
  els.sandboxSummary.innerHTML = `
    <div class="summary-card strong">
      <span>当前阶段</span>
      <strong>${escapeHtml(analysis.phase)}</strong>
    </div>
    <div class="summary-card">
      <span>命中节点</span>
      <strong>${completed}/${analysis.matches.length}</strong>
    </div>
    <div class="summary-card">
      <span>日志行数</span>
      <strong>${analysis.lineCount}</strong>
    </div>
    <div class="summary-card ${analysis.issues.length ? "warn" : "ok"}">
      <span>诊断提示</span>
      <strong>${analysis.issues.length || "正常"}</strong>
    </div>
    ${analysis.issues.map((issue) => `<div class="analysis-issue">${escapeHtml(issue)}</div>`).join("")}
  `;
  els.sandboxTimeline.innerHTML = analysis.matches
    .map((item) => {
      const sample = item.last?.line || "";
      const meta = item.count ? `${item.count} 次${item.last?.time ? ` · ${item.last.time}` : ""} · 行 ${item.last?.index}` : "未命中";
      return `
        <article class="timeline-item ${item.count ? "hit" : "miss"}">
          <div class="timeline-dot"></div>
          <div>
            <div class="timeline-title">${escapeHtml(item.title)}</div>
            <div class="timeline-meta">${escapeHtml(meta)}</div>
            <p>${escapeHtml(item.explain)}</p>
            ${sample ? `<pre>${escapeHtml(sample.slice(0, 500))}</pre>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

function setupSandboxLogAutoRefresh() {
  if (state.sandboxLog.timer) clearInterval(state.sandboxLog.timer);
  state.sandboxLog.timer = setInterval(() => {
    if (state.sandboxLog.autoRefresh && document.querySelector("#sandboxLogsView").classList.contains("active")) {
      refreshSandboxLog();
    }
  }, 3000);
}

function extractLogTime(line) {
  return (line.match(/\d{4}[-/]\d{2}[-/]\d{2}[ T]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?/) || [])[0] || "";
}

function formatBytes(value) {
  const bytes = Number(value || 0);
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes > 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelector(`#${viewName}View`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  els.workspaceTopbar.classList.toggle("hidden", viewName !== "workspace");
  if (viewName === "sandboxLogs") refreshSandboxLog();
}

function restoreLayout() {
  const saved = JSON.parse(localStorage.getItem("desktopAutopilot.layout") || "null");
  const layout = saved || { left: 32, middle: 30, right: 38 };
  applyLayout(layout);
}

function applyLayout(layout) {
  const total = layout.left + layout.middle + layout.right || 100;
  const normalized = {
    left: Math.max(18, (layout.left / total) * 100),
    middle: Math.max(18, (layout.middle / total) * 100),
    right: Math.max(22, (layout.right / total) * 100)
  };
  els.workGrid.style.setProperty("--left-pane", `${normalized.left}fr`);
  els.workGrid.style.setProperty("--middle-pane", `${normalized.middle}fr`);
  els.workGrid.style.setProperty("--right-pane", `${normalized.right}fr`);
  localStorage.setItem("desktopAutopilot.layout", JSON.stringify(normalized));
}

function setupSplitters() {
  document.querySelectorAll(".splitter").forEach((splitter) => {
    splitter.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      splitter.setPointerCapture(event.pointerId);
      splitter.classList.add("dragging");
      document.body.classList.add("resizing-layout");

      const startX = event.clientX;
      const columns = getComputedStyle(els.workGrid).gridTemplateColumns.split(" ").map((value) => Number.parseFloat(value));
      const layout = {
        left: columns[0],
        middle: columns[2],
        right: columns[4]
      };
      const dragSide = splitter.dataset.splitter;

      const onMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const next = { ...layout };
        if (dragSide === "left") {
          next.left = layout.left + dx;
          next.middle = layout.middle - dx;
        } else {
          next.middle = layout.middle + dx;
          next.right = layout.right - dx;
        }
        if (next.left < 260 || next.middle < 280 || next.right < 320) return;
        applyLayout(next);
      };

      const onUp = () => {
        splitter.classList.remove("dragging");
        document.body.classList.remove("resizing-layout");
        splitter.removeEventListener("pointermove", onMove);
        splitter.removeEventListener("pointerup", onUp);
        splitter.removeEventListener("pointercancel", onUp);
      };

      splitter.addEventListener("pointermove", onMove);
      splitter.addEventListener("pointerup", onUp);
      splitter.addEventListener("pointercancel", onUp);
    });
  });
}

function openHelp(topic = "guide") {
  const isFeatures = topic === "features";
  els.helpEyebrow.textContent = t("helpEyebrow");
  els.helpTitle.textContent = isFeatures ? t("featuresTitle") : t("guideTitle");
  els.helpBody.innerHTML = isFeatures ? t("featuresHtml") : t("guideHtml");
  els.helpOverlay.classList.add("active");
  els.helpOverlay.setAttribute("aria-hidden", "false");
}

function closeHelp() {
  els.helpOverlay.classList.remove("active");
  els.helpOverlay.setAttribute("aria-hidden", "true");
}

function openAboutDialog() {
  renderAbout();
  els.aboutOverlay.classList.add("active");
  els.aboutOverlay.setAttribute("aria-hidden", "false");
}

function closeAboutDialog() {
  els.aboutOverlay.classList.remove("active");
  els.aboutOverlay.setAttribute("aria-hidden", "true");
}

function openLicenseDialog(message = "") {
  renderLicense();
  els.licenseMessage.textContent = message || "";
  els.licenseOverlay.classList.add("active");
  els.licenseOverlay.setAttribute("aria-hidden", "false");
  setTimeout(() => els.licenseKeyInput?.focus(), 0);
}

function closeLicenseDialog() {
  els.licenseOverlay.classList.remove("active");
  els.licenseOverlay.setAttribute("aria-hidden", "true");
}

async function submitLicense() {
  const result = await api.activateLicense(els.licenseKeyInput.value);
  state.license = {
    activated: Boolean(result.activated),
    keyMasked: result.keyMasked || "",
    activatedAt: result.activatedAt || ""
  };
  renderLicense();
  applyLicenseGate();
  els.licenseMessage.textContent = result.ok ? t("licenseActivated") : result.message || t("licenseInvalid");
  if (result.ok) {
    els.licenseKeyInput.value = "";
    await loadWindows();
    await refreshGeneratedCode();
  }
}

function flattenElements(nodes) {
  return nodes.flatMap((node) => [node, ...flattenElements(node.children || [])]);
}

function elementId(node) {
  return `${node.control_type}|${node.automation_id}|${node.name}|${(node.rectangle || []).join(",")}`;
}

function locatorLabel(locator) {
  if (!locator || !locator.strategy) return t("noLocator");
  return `${locator.strategy}: ${locator.value}`;
}

function actionSummary(action) {
  if (action.type === "type") return action.text || "";
  if (action.type === "press") return action.key || "";
  if (action.type === "wait") return t("seconds", action.seconds || 1);
  if (action.relativePoint) return `${t("relativePoint")}: ${action.relativePoint.x}, ${action.relativePoint.y}`;
  return locatorLabel(action.locator);
}

function actionName(value) {
  return {
    click: t("click"),
    double_click: t("doubleClick"),
    type: t("type"),
    press: t("press"),
    wait: t("wait"),
    assert_visible: t("assert")
  }[value] || String(value || "");
}

function appendRecordedEvent(event) {
  if (event.type === "type") {
    const last = state.actions[state.actions.length - 1];
    if (last?.type === "type" && last.recorded === true) {
      last.text = `${last.text || ""}${event.text || ""}`;
      last.label = t("typeText", last.text);
      last.updatedAt = Date.now();
      return;
    }
    state.actions.push({
      ...event,
      recorded: true,
      label: t("typeText", event.text || "")
    });
    return;
  }

  state.actions.push(event);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

els.refreshWindows.addEventListener("click", loadWindows);
els.inspectTarget.addEventListener("click", inspectTarget);
els.targetSelect.addEventListener("change", activeTargetFromSelect);
els.elementFilter.addEventListener("input", renderTree);
els.generateCode.addEventListener("click", refreshGeneratedCode);
els.saveCode.addEventListener("click", async () => {
  if (!state.license?.activated) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  await refreshGeneratedCode();
  const result = await api.saveScript({ name: `${currentTestName()}.py`, code: state.code });
  handleLicenseRequired(result);
});
els.copyCode.addEventListener("click", () => navigator.clipboard.writeText(els.codeOutput.value));
els.clearActions.addEventListener("click", () => {
  state.actions = [];
  renderActions();
  refreshGeneratedCode();
});
els.addAssert.addEventListener("click", addSelectedAssert);
els.pickElement.addEventListener("click", pickElement);
els.clearPicked.addEventListener("click", () => {
  state.pickedElements = [];
  renderPickedResults();
});
els.addWait.addEventListener("click", () => {
  state.actions.push({ type: "wait", seconds: 1, label: t("waitOneSecond") });
  renderActions();
  refreshGeneratedCode();
});
els.addType.addEventListener("click", () => {
  state.actions.push({ type: "type", text: els.textInput.value, label: t("typeText", els.textInput.value) });
  els.textInput.value = "";
  renderActions();
  refreshGeneratedCode();
});
els.addPress.addEventListener("click", () => {
  state.actions.push({ type: "press", key: els.keySelect.value, label: t("pressKey", els.keySelect.value) });
  renderActions();
  refreshGeneratedCode();
});
els.recordToggle.addEventListener("click", toggleRecording);
els.runDoctor.addEventListener("click", runDoctor);
els.doctorRefresh.addEventListener("click", runDoctor);
els.refreshLogs.addEventListener("click", refreshLogs);
els.copyLogs.addEventListener("click", async () => {
  await refreshLogs();
  await navigator.clipboard.writeText(els.logOutput.value);
  setStatus("ready", "logsCopied", false);
});
els.clearLogs.addEventListener("click", async () => {
  const logs = await api.clearLogs();
  els.logOutput.value = logs.combined || "";
  els.logPath.textContent = logs.dir || "";
  setStatus("ready", "logsCleared", false);
});
els.exportLogs.addEventListener("click", async () => {
  const result = await api.exportLogs();
  if (result.ok) setStatus("ready", "logsExported", false);
});
els.refreshSandboxLog.addEventListener("click", () => refreshSandboxLog());
els.selectSandboxLog.addEventListener("click", async () => {
  const result = await api.selectSandboxLog();
  if (handleLicenseRequired(result)) return;
  renderSandboxLog(result);
});
els.useDefaultSandboxLog.addEventListener("click", () => refreshSandboxLog("__DEFAULT__"));
els.toggleSandboxAutoRefresh.addEventListener("click", () => {
  state.sandboxLog.autoRefresh = !state.sandboxLog.autoRefresh;
  els.toggleSandboxAutoRefresh.classList.toggle("subtle", !state.sandboxLog.autoRefresh);
  setStatus("ready", state.sandboxLog.autoRefresh ? "autoRefreshOn" : "autoRefreshOff", false);
});
els.selectConfigDecryptFile.addEventListener("click", selectConfigDecryptFile);
els.configDecryptDropZone.addEventListener("dragenter", handleConfigDecryptDrag);
els.configDecryptDropZone.addEventListener("dragover", handleConfigDecryptDrag);
els.configDecryptDropZone.addEventListener("dragleave", () => els.configDecryptDropZone.classList.remove("dragging"));
els.configDecryptDropZone.addEventListener("drop", handleConfigDecryptDrop);
els.copyConfigDecryptResult.addEventListener("click", () => navigator.clipboard.writeText(els.configDecryptOutput.value));
els.saveConfigDecryptResult.addEventListener("click", async () => {
  if (!state.configDecrypt.text) return;
  const result = await api.saveConfigDecryptResult({
    sourcePath: state.configDecrypt.path,
    text: state.configDecrypt.text
  });
  handleLicenseRequired(result);
});
els.clearConfigDecryptResult.addEventListener("click", clearConfigDecryptResult);
els.browserGo.addEventListener("click", openBrowserUrl);
els.browserUrl.addEventListener("keydown", (event) => {
  if (event.key === "Enter") openBrowserUrl();
});
els.browserEngine.addEventListener("change", () => {
  state.browser.engine = els.browserEngine.value;
  renderPlaywrightSnippet();
});
els.browserBack.addEventListener("click", () => els.debugWebview.canGoBack() && els.debugWebview.goBack());
els.browserForward.addEventListener("click", () => els.debugWebview.canGoForward() && els.debugWebview.goForward());
els.browserReload.addEventListener("click", () => els.debugWebview.reload());
els.browserDevTools.addEventListener("click", () => els.debugWebview.openDevTools());
els.copyPlaywright.addEventListener("click", () => navigator.clipboard.writeText(els.playwrightSnippet.value));
els.copyAgentPrompt.addEventListener("click", () => navigator.clipboard.writeText(els.agentPrompt.value));
els.closeHelp.addEventListener("click", closeHelp);
els.closeAbout.addEventListener("click", closeAboutDialog);
els.closeLicense.addEventListener("click", closeLicenseDialog);
els.activateLicense.addEventListener("click", submitLicense);
els.licenseKeyInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitLicense();
});
els.helpStart.addEventListener("click", closeHelp);
els.helpDoctor.addEventListener("click", () => {
  closeHelp();
  runDoctor();
});
els.helpOverlay.addEventListener("click", (event) => {
  if (event.target === els.helpOverlay) closeHelp();
});
els.aboutOverlay.addEventListener("click", (event) => {
  if (event.target === els.aboutOverlay) closeAboutDialog();
});
els.licenseOverlay.addEventListener("click", (event) => {
  if (event.target === els.licenseOverlay) closeLicenseDialog();
});
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => switchView(item.dataset.view));
});
document.querySelector("#appMenuBar")?.addEventListener("click", async (event) => {
  const toggle = event.target.closest("[data-menu-toggle]");
  if (toggle) {
    const panel = document.querySelector(`[data-menu-panel="${toggle.dataset.menuToggle}"]`);
    const wasOpen = panel?.classList.contains("open");
    closeAppMenus();
    if (panel && !wasOpen) {
      panel.classList.add("open");
      toggle.classList.add("active");
    }
    return;
  }
  const item = event.target.closest("[data-menu-action]");
  if (item) {
    closeAppMenus();
    await handleAppMenuAction(item.dataset.menuAction, item.dataset.value);
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest("#appMenuBar")) closeAppMenus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAppMenus();
});

api.onLanguageChanged((language) => applyLanguage(language));
api.onThemeChanged((theme) => applyTheme(theme));
api.onLicenseChanged((license) => {
  state.license = license || { activated: false, keyMasked: "", activatedAt: "" };
  renderLicense();
  applyLicenseGate();
});
api.onLogsUpdated(() => {
  if (document.querySelector("#logsView").classList.contains("active")) refreshLogs();
});
api.onOpenHelp((topic) => {
  if (topic === "doctor") {
    runDoctor();
    return;
  }
  if (topic === "logs") {
    switchView("logs");
    refreshLogs();
    return;
  }
  if (topic === "sandboxLogs") {
    switchView("sandboxLogs");
    return;
  }
  if (topic === "configDecrypt") {
    switchView("configDecrypt");
    return;
  }
  if (topic === "about") {
    openAboutDialog();
    return;
  }
  if (topic === "license") {
    openLicenseDialog();
    return;
  }
  openHelp(topic);
});
api.onRecorderEvent((event) => {
  if (event.type === "info" || event.type === "warning") {
    setStatus(event.type === "warning" ? "recording" : "recording", "escStopsRecording", state.recording);
    return;
  }
  appendRecordedEvent(event);
  renderActions();
  refreshGeneratedCode();
});
api.onRecorderLog((message) => {
  state.statusKey = { title: "recording", text: "runtimeDeps", textArgs: [] };
  els.statusTitle.textContent = t("recording");
  els.statusText.textContent = message.trim();
});
api.onRecorderStopped(() => {
  state.recording = false;
  els.recordToggle.textContent = t("record");
  if (state.picking) return;
  setStatus("ready", "recorderStopped", false);
});

async function bootstrap() {
  const current = await api.getSettings();
  state.license = current.license || (await api.getLicense());
  applyLanguage(current.language || "zh");
  applyTheme(current.theme || "system");
  state.appInfo = await api.getAppInfo();
  state.license = state.appInfo.license || state.license;
  renderAbout();
  renderLicense();
  applyLicenseGate();
  restoreLayout();
  setupSplitters();
  setupSandboxLogAutoRefresh();
  clearConfigDecryptResult();
  await loadWindows();
  await refreshGeneratedCode();
  await refreshSandboxLog();
  renderPlaywrightSnippet();
}

bootstrap();
