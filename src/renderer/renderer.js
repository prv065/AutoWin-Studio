const api = window.desktopAutopilot;

const i18n = {
  zh: {
    appName: "奥问",
    appSubtitle: "AutoWin Studio",
    navHome: "首页",
    navTestTools: "TestTools",
    navOpsTools: "OpstTools",
    navWorkspace: "工作台",
    navPicked: "拾取元素名称",
    navRuntime: "监控平台",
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
    mainTitle: "工作台",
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
    backToTestTools: "返回 TestTools",
    backToOpsTools: "返回 OpstTools",
    pageSizeLabel: "每页显示",
    itemsUnit: "条",
    forward: "前进",
    reload: "刷新",
    devTools: "开发者工具",
    playwrightSnippet: "Playwright 片段",
    browserEngineNote: "说明：Electron 可内嵌 Chromium。IE/Firefox 不能直接嵌入当前窗口，会调用本机浏览器打开，用于兼容性验证。",
    aboutIntro: "奥问把桌面自动化测试、网络诊断、运维排障和 Linux 命令速查收在一个轻快入口里。",
    version: "版本",
    userData: "用户数据",
    coreFeatures: "核心能力",
    aboutFeatureDesktop: "TestTools 集成工作台、拾取元素、浏览器调试、Agent 助手、JSON、SQL、密码和代码加解密工具。",
    aboutFeatureSandbox: "NetTools 集成 Ping、DNS、端口扫描、Traceroute、测速、监控和网络参考。",
    aboutFeatureBrowser: "OpstTools 集成沙箱日志分析、配置文件解密、Linux 常见命令库和 Helm Chart 生成器。",
    aboutFeatureAgent: "固定左侧导航、首页天气、主题跟随和统一工具箱搜索。",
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
    licenseIntro: "激活 AutoWin Studio 后可使用窗口识别、元素拾取、录制、代码生成、浏览器调试、网络工具和运维排障等全部功能。",
    licenseKey: "密钥",
    licensePlaceholder: "例如 AWS1-PRO-20270428-XXXXXXXX-XXXXXXXXXXXX",
    activate: "激活",
    activated: "已激活",
    notActivated: "未激活",
    activationRequired: "请先在帮助菜单中注册密钥，激活后可使用全部功能。",
    linuxDesktopAutomationUnavailable: "Linux/Ubuntu 首版暂未开放桌面窗口识别、元素树、拾取和录制；请先使用浏览器调试、Agent 助手、NetTools 与 OpstTools。",
    linuxSandboxUnavailable: "Windows 沙箱日志分析仅适用于 Windows 客户端日志，Linux/Ubuntu 首版暂未开放。",
    windowsOnly: "Windows 专属",
    ubuntuPreview: "Ubuntu 预览",
    licenseInvalid: "密钥无效，请检查后重试。",
    licenseActivated: "激活成功",
    licenseExpired: "授权已过期",
    licensePermanent: "永久授权",
    licenseNeverExpires: "永久",
    licenseNoExpiry: "未设置",
    licensePlan: "授权类型",
    licenseExpiry: "到期时间",
    licenseRemaining: "剩余时间",
    licenseActivatedAt: "激活时间",
    licenseRemainingDays: (days) => (days <= 0 ? "今天到期" : `剩余 ${days} 天`),
    activateOrReplace: "激活 / 更换",
    replaceLicense: "更换激活",
    removeLicense: "移除授权",
    licenseRemoved: "授权已移除",
    licenseRemoveConfirm: "确定要移除当前授权吗？移除后需要重新激活才能使用完整功能。",
    licenseEnterNewKey: "输入新的授权密钥后点击激活即可更换。",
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
    warning: "警告",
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
    hours: "小时",
    minutes: "分钟",
    cores: "核",
    running: "运行中",
    failed: "失败",
    stopped: "已停止",
    info: "提示",
    unknown: "未知",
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
    dataUnavailable: "监控数据不可用",
    guideHtml: `
      <h3>界面入口</h3>
      <p>奥问左侧菜单固定显示：首页、TestTools、NetTools、OpstTools、日志、运行状态。左下角状态卡始终显示当前状态，不随页面切换移动。</p>
      <h3>自动化测试流程</h3>
      <ol>
        <li>进入 TestTools，打开“工作台”。</li>
        <li>在工作台顶部点击“刷新”，选择要测试的 Windows 窗口。</li>
        <li>点击“检查”，读取目标应用的 UI Automation 元素树。</li>
        <li>点击“拾取元素”，再点目标应用里的控件，可以像开发者工具一样只获取元素信息，不写入操作步骤。</li>
        <li>双击元素添加点击动作，或用“输入 / 按键 / 等待 / 断言”补充步骤。</li>
        <li>点击“生成代码”，得到可继续维护的 Python 自动化脚本。</li>
        <li>在 TestTools 的“Agent 助手”页复制提示词，让 Claude Code 等工具继续完善测试。</li>
      </ol>
      <h3>网络与运维</h3>
      <p>NetTools 用于 Ping、DNS、端口扫描、Traceroute、测速、网络监控和网络速查；OpstTools 用于沙箱日志分析、配置文件解密和 Linux 常见命令查询。</p>
      <h3>搜索与天气</h3>
      <p>TestTools、NetTools、OpstTools 顶部都提供搜索框。实时天气已移到首页右侧卡片，可点击刷新。</p>
      <h3>MFC/Win32 应用</h3>
      <p>如果控件名称不完整，录制会使用目标窗口内相对坐标生成脚本，先定位窗口再点击窗口内部位置，更适合 MFC 小窗口、弹窗和传统 Win32 控件。</p>
    `,
    featuresHtml: `
      <h3>布局与主题</h3>
      <ul>
        <li>固定左侧导航栏，切换页面时宽度、高度和左下角状态卡保持稳定。</li>
        <li>首页、TestTools、NetTools、OpstTools、日志、运行状态按主流程排序。</li>
        <li>三个工具箱使用统一的深蓝/浅色主题、左侧工具菜单、顶部搜索栏和工具卡片布局。</li>
        <li>TestTools 和 OpstTools 的下钻页面提供返回按钮，可快速回到对应工具箱首页。</li>
        <li>终端、代码、配置输出区域会跟随浅色/深色主题切换。</li>
        <li>Linux/Ubuntu 首版保留网络、运维、Helm、配置解密、浏览器调试和参考工具；Windows 桌面自动化与沙箱日志会标记为 Windows 专属。</li>
      </ul>
      <h3>TestTools</h3>
      <ul>
        <li>工作台支持目标窗口刷新、检查、元素树读取、操作编排和 Python 脚本生成。</li>
        <li>拾取元素支持开发者工具式控件识别，拾取行为不会污染录制步骤。</li>
        <li>浏览器调试支持内嵌 Chromium 和外部 IE/Chrome/Firefox 调用。</li>
        <li>Agent 助手可导出给 Claude Code 等 agent 使用的上下文和提示词。</li>
        <li>JSON 工具箱支持格式化、压缩、转义、树形查看、JSON 比对，以及 XML、CSV、Go Struct、C# Class 转换。</li>
        <li>SQL 格式化、密码生成器和代码加解密工具都在前端本地运行，Linux/Ubuntu 版同样可用。</li>
      </ul>
      <h3>NetTools</h3>
      <ul>
        <li>包含 Ping、DNS 查询、端口扫描、Traceroute、测速、网络监控、MAC 查询、IP/子网计算和配置生成器。</li>
        <li>包含 RFC 文档库、HTTP 状态码、常用端口列表和正则表达式测试等速查工具。</li>
        <li>DNS 查询支持指定 DNS 服务器，不指定时使用系统 DNS，并显示解析服务器。</li>
      </ul>
      <h3>OpstTools</h3>
      <ul>
        <li>沙箱日志分析支持读取 Windows 沙箱 main.log 并定位关键流程节点。</li>
        <li>配置文件解密支持选择文件和拖拽上传，自动识别多种常见编码/加密格式。</li>
        <li>Linux 常见命令库支持类型筛选、单列浏览、每页数量设置、动态分页、搜索、右侧首字母跳转、参数说明、示例和 yum/apt 安装命令。</li>
        <li>Helm Chart 生成器支持表单生成 Chart 文件、导入已有 YAML、生成多环境 values、选择模板变量化程度，并调用本机 helm lint/template/package。</li>
      </ul>
      <h3>授权管理</h3>
      <ul>
        <li>注册密钥面板会显示授权类型、到期时间和剩余天数，永久密钥显示为永久授权。</li>
        <li>支持手动移除当前授权，也可以输入新的密钥完成更换激活。</li>
      </ul>
      <h3>扩展建议</h3>
      <p>后续可以继续增加图像定位、OCR、测试报告、截图断言、失败回放、项目管理和更多 provider。</p>
    `
  },
  en: {
    appName: "AutoWin Studio",
    appSubtitle: "Automation and Network Toolkit",
    navHome: "Home",
    navTestTools: "TestTools",
    navOpsTools: "OpstTools",
    navWorkspace: "Workspace",
    navPicked: "Picked Element Names",
    navRuntime: "Monitor",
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
    mainTitle: "Workbench",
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
    backToTestTools: "Back to TestTools",
    backToOpsTools: "Back to OpstTools",
    pageSizeLabel: "Per page",
    itemsUnit: "items",
    forward: "Forward",
    reload: "Reload",
    devTools: "DevTools",
    playwrightSnippet: "Playwright Snippet",
    browserEngineNote: "Electron can embed Chromium. IE/Firefox cannot be embedded here, so AutoWin Studio launches the installed browser for compatibility checks.",
    aboutIntro: "A light workspace for desktop automation testing, network diagnostics, operations troubleshooting, and Linux command lookup.",
    version: "Version",
    userData: "User Data",
    coreFeatures: "Core Features",
    aboutFeatureDesktop: "TestTools combines Workspace, Pick Element, Browser Lab, Agent Kit, JSON, SQL, password, and code crypto tools.",
    aboutFeatureSandbox: "NetTools combines Ping, DNS, port scan, Traceroute, speed test, monitoring, and references.",
    aboutFeatureBrowser: "OpstTools combines sandbox log analysis, config decryption, the Linux command library, and the Helm Chart generator.",
    aboutFeatureAgent: "Fixed left navigation, Home weather, theme support, and unified suite search.",
    close: "Close",
    runDoctorFromHelp: "Check Runtime",
    navMonitorServer: "Server Monitor",
    navPackager: "Packager",
    packagerTitle: "Visual Packager",
    packagerDesc: "Build Electron desktop installers or web server deployment bundles",
    packagerTabElectron: "Electron Desktop",
    packagerTabWeb: "Web Server",
    packagerBasicInfo: "Basic Info",
    packagerProductName: "Product Name",
    packagerProductNameHint: "Output artifact names include this product name",
    packagerAppId: "App ID",
    packagerPlatform: "Target Platform",
    packagerPlatformHint: "Windows outputs setup/portable; Linux outputs AppImage/deb.",
    packagerVersion: "Version",
    packagerBranch: "Source Branch",
    packagerBranchHint: "The build will switch to this branch",
    packagerOutputConfig: "Output Config",
    packagerOutputDir: "Output Directory",
    packagerOutputDirHint: "Relative or absolute path is supported",
    packagerTargets: "Artifacts",
    packagerAdvanced: "Advanced",
    packagerSkipPython: "Skip Python runtime preparation",
    packagerRefreshPython: "Force refresh Python runtime",
    packagerWebConfig: "Web Bundle Config",
    packagerWebNote: "The web bundle packs src/server, src/renderer, src/shared, deploy and related files into a Linux x64 tar.gz.",
    packagerStartBuild: "Start Build",
    packagerCancelBuild: "Cancel Build",
    packagerBuildLog: "Build Log",
    packagerArtifacts: "Artifacts",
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
    licenseIntro: "Activate AutoWin Studio to unlock window discovery, element picking, recording, code generation, browser debugging, network tools, operations tools, and other full features.",
    licenseKey: "License Key",
    licensePlaceholder: "Example: AWS1-PRO-20270428-XXXXXXXX-XXXXXXXXXXXX",
    activate: "Activate",
    activated: "Activated",
    notActivated: "Not activated",
    activationRequired: "Register a license key from the Help menu to unlock all features.",
    linuxDesktopAutomationUnavailable: "Desktop window discovery, element trees, picking, and recording are not enabled in the Linux/Ubuntu preview. Use Browser Lab, Agent Kit, NetTools, and OpstTools first.",
    linuxSandboxUnavailable: "Windows sandbox log analysis applies to Windows client logs only and is not enabled in the Linux/Ubuntu preview.",
    windowsOnly: "Windows only",
    ubuntuPreview: "Ubuntu preview",
    licenseInvalid: "Invalid license key. Check it and try again.",
    licenseActivated: "Activated",
    licenseExpired: "License expired",
    licensePermanent: "Permanent license",
    licenseNeverExpires: "Permanent",
    licenseNoExpiry: "Not set",
    licensePlan: "Plan",
    licenseExpiry: "Expires",
    licenseRemaining: "Remaining",
    licenseActivatedAt: "Activated at",
    licenseRemainingDays: (days) => (days <= 0 ? "Expires today" : `${days} days remaining`),
    activateOrReplace: "Activate / Replace",
    replaceLicense: "Replace activation",
    removeLicense: "Remove license",
    licenseRemoved: "License removed",
    licenseRemoveConfirm: "Remove the current license? You will need to activate again to use all features.",
    licenseEnterNewKey: "Enter a new license key, then click Activate to replace it.",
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
    warning: "Warning",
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
    hours: "h",
    minutes: "min",
    cores: "cores",
    running: "Running",
    failed: "Failed",
    stopped: "Stopped",
    info: "Info",
    unknown: "Unknown",
    monitorPlatform: "Monitor Platform",
    monitorDesc: "Real-time system performance, service status and runtime monitoring",
    monitorRefresh: "Refresh Monitor",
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
    dataUnavailable: "Monitoring data unavailable",
    guideHtml: `
      <h3>Navigation</h3>
      <p>The left sidebar is fixed and ordered as Home, TestTools, NetTools, OpstTools, Logs, and Status. The status card stays pinned at the lower-left corner.</p>
      <h3>Automation workflow</h3>
      <ol>
        <li>Open TestTools, then open Workspace.</li>
        <li>Click Refresh in the workspace header, then select the Windows app you want to test.</li>
        <li>Click Inspect to read the target app's UI Automation element tree.</li>
        <li>Click Pick Element, then click a control in the target app to inspect it without adding an action.</li>
        <li>Double-click an element to add a click action, or add Type, Press, Wait, and Assert steps manually.</li>
        <li>Click Generate to produce maintainable Python automation code.</li>
        <li>Open Agent Kit in TestTools and copy the prompt for Claude Code or other coding agents.</li>
      </ol>
      <h3>Network and operations</h3>
      <p>Use NetTools for Ping, DNS, port scanning, Traceroute, speed test, network monitoring, and network references. Use OpstTools for sandbox logs, config decryption, and Linux command lookup.</p>
      <h3>Search and weather</h3>
      <p>TestTools, NetTools, and OpstTools all provide top search boxes. Real-time weather is shown on the Home page and can be refreshed there.</p>
      <h3>MFC/Win32 apps</h3>
      <p>If control names are incomplete, recorded clicks use target-window-relative coordinates. Generated scripts locate the window first, then click inside it, which works better for MFC dialogs and legacy Win32 controls.</p>
    `,
    featuresHtml: `
      <h3>Layout and theme</h3>
      <ul>
        <li>Fixed left navigation keeps its width, height, and lower-left status card stable across pages.</li>
        <li>Main navigation is ordered as Home, TestTools, NetTools, OpstTools, Logs, and Status.</li>
        <li>The three tool suites share the same deep-blue/light theme, left tool menu, top search, and tool-card layout.</li>
        <li>Drill-down pages in TestTools and OpstTools include back buttons to return to their suite home pages.</li>
        <li>Terminal, code, and configuration output areas follow the active light or dark theme.</li>
        <li>The Linux/Ubuntu preview keeps network, ops, Helm, config decryption, browser debugging, and reference tools; Windows desktop automation and sandbox logs are marked as Windows-only.</li>
      </ul>
      <h3>TestTools</h3>
      <ul>
        <li>Workspace supports target refresh, inspection, element tree reading, action composition, and Python generation.</li>
        <li>Pick Element works like a developer-tool picker and does not pollute recorded steps.</li>
        <li>Browser Lab supports embedded Chromium plus external IE, Chrome, and Firefox launching.</li>
        <li>Agent Kit exports context and prompts for Claude Code and similar agents.</li>
        <li>JSON Toolkit includes format/minify/escape, tree viewing, JSON diffing, and conversion with XML, CSV, Go Struct, and C# Class.</li>
        <li>SQL Formatter, Password Generator, and Code Crypto tools run locally in the renderer and are available in the Linux preview.</li>
      </ul>
      <h3>NetTools</h3>
      <ul>
        <li>Includes Ping, DNS lookup, port scan, Traceroute, speed test, network monitoring, MAC lookup, IP/subnet tools, and config generation.</li>
        <li>Includes RFC docs, HTTP status codes, common ports, and regex testing references.</li>
        <li>DNS lookup supports custom DNS servers and shows which resolver answered the query.</li>
      </ul>
      <h3>OpstTools</h3>
      <ul>
        <li>Sandbox log analysis reads Windows sandbox main.log and highlights key flow checkpoints.</li>
        <li>Config decryption supports file selection and drag-and-drop with automatic format detection.</li>
        <li>The Linux command library supports type filters, one-column browsing, page-size selection, dynamic pagination, search, right-side first-letter jumps, parameters, examples, and yum/apt install commands.</li>
        <li>The Helm Chart generator creates Chart files, imports existing YAML, generates multi-environment values files, controls template variable depth, and calls local helm lint/template/package.</li>
      </ul>
      <h3>License management</h3>
      <ul>
        <li>The license dialog shows plan, expiry time, and remaining days. Permanent keys are shown as permanent licenses.</li>
        <li>You can manually remove the current license or enter a new key to replace the activation.</li>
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
  license: { activated: false, keyMasked: "", activatedAt: "", expiresAt: "", permanent: false, daysRemaining: null, expired: false },
  sandboxLog: { path: "", text: "", autoRefresh: true, timer: null, lastModifiedAt: "" },
  configDecrypt: { path: "", text: "", algorithm: "", size: 0 },
  browser: { url: "https://example.com", engine: "chromium" },
  homeWeather: { loading: false, data: null },
  testTools: {
    active: "dashboard",
    search: "",
    json: {
      tab: "format",
      input: '{\n  "name": "AutoWin Studio",\n  "tools": ["json", "sql", "linux"],\n  "enabled": true\n}',
      output: "",
      left: '{\n  "name": "api",\n  "replicas": 2\n}',
      right: '{\n  "name": "api",\n  "replicas": 3,\n  "image": "nginx:1.25"\n}',
      convertMode: "json-to-xml"
    },
    sql: {
      input: "select id,name from users where status='active' order by created_at desc",
      output: "",
      uppercase: true
    },
    password: {
      length: 16,
      count: 5,
      lower: true,
      upper: true,
      numbers: true,
      symbols: true,
      excludeSimilar: true,
      output: []
    },
    crypto: {
      algorithm: "base64",
      operation: "encrypt",
      input: "AutoWin Studio",
      key: "change-me",
      iv: "1234567890abcdef",
      output: "",
      error: ""
    }
  },
  opsTools: {
    active: "dashboard",
    search: "",
    linux: { search: "", letter: "全部", types: [], page: 1, selected: "ls", pageSize: 10 },
    helm: {
      chartName: "my-app",
      namespace: "default",
      chartVersion: "0.1.0",
      appVersion: "1.0.0",
      description: "A Helm chart for Kubernetes",
      imageRepository: "nginx",
      imageTag: "1.25",
      pullPolicy: "IfNotPresent",
      imagePullSecrets: "",
      replicas: 2,
      containerPort: 80,
      serviceEnabled: true,
      serviceType: "ClusterIP",
      servicePort: 80,
      ingressEnabled: false,
      ingressClassName: "nginx",
      ingressHost: "app.example.com",
      ingressPath: "/",
      ingressTls: false,
      configMapEnabled: true,
      envText: "APP_ENV=prod\nLOG_LEVEL=info",
      secretEnabled: false,
      secretText: "PASSWORD=change-me",
      resourcesEnabled: true,
      cpuRequest: "100m",
      memoryRequest: "128Mi",
      cpuLimit: "500m",
      memoryLimit: "512Mi",
      probesEnabled: true,
      probePath: "/",
      hpaEnabled: false,
      minReplicas: 2,
      maxReplicas: 5,
      cpuTarget: 70,
      templateMode: "standard",
      multiEnvEnabled: true,
      activeEnv: "dev",
      envProfiles: {
        dev: { namespace: "dev", imageTag: "dev", replicas: 1, ingressHost: "dev.example.com" },
        test: { namespace: "test", imageTag: "test", replicas: 2, ingressHost: "test.example.com" },
        prod: { namespace: "prod", imageTag: "1.25", replicas: 3, ingressHost: "app.example.com" }
      },
      importedYamlPath: "",
      importedYamlText: "",
      validationResult: null,
      selectedFile: "values.yaml"
    }
  },
  packager: {
    tab: "electron",
    building: false,
    buildId: "",
    startTime: 0,
    elapsedTimer: null,
    unsubscribeBuildLog: null,
    artifactsOutputDir: "",
    artifacts: []
  },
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
  licenseMeta: document.querySelector("#licenseMeta"),
  licenseKeyInput: document.querySelector("#licenseKeyInput"),
  activateLicense: document.querySelector("#activateLicense"),
  replaceLicense: document.querySelector("#replaceLicense"),
  removeLicense: document.querySelector("#removeLicense"),
  licenseMessage: document.querySelector("#licenseMessage"),
  homeWeatherTitle: document.querySelector("#homeWeatherTitle"),
  homeWeatherMeta: document.querySelector("#homeWeatherMeta"),
  homeWeatherCard: document.querySelector("#homeWeatherCard"),
  testtoolsApp: document.querySelector("#testtoolsApp"),
  opstoolsApp: document.querySelector("#opstoolsApp"),
  packagerTabElectron: document.querySelector("#packagerTabElectron"),
  packagerTabWeb: document.querySelector("#packagerTabWeb"),
  packagerElectronForm: document.querySelector("#packagerElectronForm"),
  packagerWebForm: document.querySelector("#packagerWebForm"),
  pkgProductName: document.querySelector("#pkgProductName"),
  pkgAppId: document.querySelector("#pkgAppId"),
  pkgPlatform: document.querySelector("#pkgPlatform"),
  pkgVersion: document.querySelector("#pkgVersion"),
  pkgBranch: document.querySelector("#pkgBranch"),
  pkgOutputDir: document.querySelector("#pkgOutputDir"),
  pkgTargetSetup: document.querySelector("#pkgTargetSetup"),
  pkgTargetPortable: document.querySelector("#pkgTargetPortable"),
  pkgSkipPython: document.querySelector("#pkgSkipPython"),
  pkgRefreshPython: document.querySelector("#pkgRefreshPython"),
  pkgWebProductName: document.querySelector("#pkgWebProductName"),
  pkgWebVersion: document.querySelector("#pkgWebVersion"),
  pkgStartBuild: document.querySelector("#pkgStartBuild"),
  pkgCancelBuild: document.querySelector("#pkgCancelBuild"),
  pkgBuildStatus: document.querySelector("#pkgBuildStatus"),
  pkgLogArea: document.querySelector("#pkgLogArea"),
  pkgLogOutput: document.querySelector("#pkgLogOutput"),
  pkgBuildElapsed: document.querySelector("#pkgBuildElapsed"),
  pkgArtifacts: document.querySelector("#pkgArtifacts"),
  pkgArtifactList: document.querySelector("#pkgArtifactList"),
  workGrid: document.querySelector(".work-grid")
};

const suiteIcons = {
  back: `<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>`,
  dashboard: `<rect x="4" y="4" width="6" height="6" rx="1.5"></rect><rect x="14" y="4" width="6" height="6" rx="1.5"></rect><rect x="4" y="14" width="6" height="6" rx="1.5"></rect><rect x="14" y="14" width="6" height="6" rx="1.5"></rect>`,
  workspace: `<rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8M8 13h5M8 17h3"></path>`,
  picked: `<path d="M12 3v6M12 15v6M3 12h6M15 12h6"></path><circle cx="12" cy="12" r="3"></circle>`,
  browser: `<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 9h18M7 7h.01M10 7h.01"></path>`,
  agent: `<path d="M12 4a4 4 0 0 1 4 4v2h1a2 2 0 0 1 2 2v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a2 2 0 0 1 2-2h1V8a4 4 0 0 1 4-4Z"></path><path d="M9 15h.01M15 15h.01"></path>`,
  json: `<path d="M8 4 4 8l4 4"></path><path d="m16 4 4 4-4 4"></path><path d="M9 20h6"></path><path d="m14 13-4 7"></path>`,
  sql: `<ellipse cx="12" cy="5" rx="7" ry="3"></ellipse><path d="M5 5v10c0 1.7 3.1 3 7 3s7-1.3 7-3V5"></path><path d="M5 10c0 1.7 3.1 3 7 3s7-1.3 7-3"></path>`,
  password: `<path d="M7 11V8a5 5 0 0 1 10 0v3"></path><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M9 16h.01M12 16h.01M15 16h.01"></path>`,
  crypto: `<path d="M12 3 4 7v6c0 5 3.4 8 8 8s8-3 8-8V7l-8-4Z"></path><path d="M9 12h6M12 9v6"></path>`,
  sandboxLogs: `<path d="M5 4h14v16H5z"></path><path d="M8 8h8M8 12h8M8 16h5"></path>`,
  configDecrypt: `<path d="M7 11V8a5 5 0 0 1 10 0v3"></path><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M12 15v2"></path>`,
  linux: `<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m7 10 3 2-3 2M12 15h5"></path>`,
  helm: `<path d="M5 7h14l-2 12H7L5 7Z"></path><path d="M8 7V5h8v2"></path><path d="M9 11h6M10 15h4"></path>`
};

const testTools = [
  { id: "workspace", title: "工作台", view: "workspace", icon: "workspace", tag: "录制编排", desc: "检查目标窗口、编排动作步骤并生成 Python 自动化脚本。" },
  { id: "picked", title: "拾取元素", view: "picked", icon: "picked", tag: "元素识别", desc: "像开发者工具一样拾取控件信息，不污染录制步骤。" },
  { id: "browser", title: "浏览器调试", view: "browser", icon: "browser", tag: "兼容验证", desc: "内嵌 Chromium 调试页面，也可外部启动 IE/Chrome/Firefox。" },
  { id: "agent", title: "Agent 助手", view: "agent", icon: "agent", tag: "提示词", desc: "导出面向 Claude Code 等 agent 的脚本上下文和提示词。" },
  { id: "json", title: "JSON 工具箱", icon: "json", tag: "数据处理", desc: "格式化、压缩、转义、树形查看、JSON 比对，以及 XML/CSV/Go/C# 转换。" },
  { id: "sql", title: "SQL 格式化", icon: "sql", tag: "SQL", desc: "美化、压缩 SQL 语句，并支持关键字大写。" },
  { id: "password", title: "密码生成器", icon: "password", tag: "安全", desc: "按长度、字符集和数量生成安全随机密码。" },
  { id: "crypto", title: "代码加解密", icon: "crypto", tag: "编码加密", desc: "支持 Base64、URL、Hex、XOR、AES-CBC、AES-GCM 和 SHA-256。" }
];

const opsTools = [
  { id: "sandboxLogs", title: "沙箱日志分析", view: "sandboxLogs", icon: "sandboxLogs", tag: "日志诊断", desc: "解析 Windows 沙箱关键流程节点，快速定位启动、策略和退出问题。" },
  { id: "configDecrypt", title: "配置文件解密", view: "configDecrypt", icon: "configDecrypt", tag: "配置排障", desc: "解密 local.conf、SpaceData、sdp 等客户端配置与缓存文件。" },
  { id: "linux", title: "Linux 常见命令", icon: "linux", tag: "命令速查", desc: "按首字母浏览 Linux 常用命令，查看参数、示例和 yum/apt 安装方式。" },
  { id: "helm", title: "Helm Chart 生成器", icon: "helm", tag: "K8s 交付", desc: "通过表单生成 Chart.yaml、values.yaml 和常用 Kubernetes 模板。" }
];

const linuxCommands = [
  linuxCommand("apt", "Debian/Ubuntu 软件包管理器", "包管理", "apt", ["update 更新软件源", "install 安装软件包", "remove 卸载软件包", "search 搜索软件包"], ["sudo apt update", "sudo apt install nginx", "apt search tcpdump"], "系统内置", "sudo apt install apt"),
  linuxCommand("awk", "按列处理和格式化文本", "文本处理", "gawk", ["-F 指定分隔符", "{print $1} 输出字段", "NR 行号", "BEGIN/END 前后置逻辑"], ["awk -F: '{print $1}' /etc/passwd", "ps aux | awk '$3 > 50 {print $2,$3,$11}'"], "sudo yum install gawk", "sudo apt install gawk"),
  linuxCommand("cat", "查看或拼接文件内容", "文件查看", "coreutils", ["-n 显示行号", "-A 显示不可见字符", "> 重定向覆盖", ">> 追加"], ["cat /etc/os-release", "cat -n app.log | head"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("chmod", "修改文件权限", "权限", "coreutils", ["+x 添加执行权限", "644 普通文件权限", "755 可执行文件/目录权限", "-R 递归"], ["chmod +x deploy.sh", "chmod -R 755 /opt/app"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("chown", "修改文件属主和属组", "权限", "coreutils", ["user:group 指定属主属组", "-R 递归", "--reference 参考权限"], ["chown nginx:nginx /var/www/html", "chown -R app:app /opt/app"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("cp", "复制文件或目录", "文件操作", "coreutils", ["-r 递归目录", "-a 保留属性", "-v 显示过程", "-n 不覆盖"], ["cp app.conf app.conf.bak", "cp -a dist /opt/app"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("curl", "发送 HTTP 请求和下载文件", "网络", "curl", ["-I 只看响应头", "-L 跟随重定向", "-o 输出文件", "-H 添加请求头"], ["curl -I https://example.com", "curl -L -o app.tar.gz https://example.com/app.tar.gz"], "sudo yum install curl", "sudo apt install curl"),
  linuxCommand("df", "查看磁盘分区容量", "系统状态", "coreutils", ["-h 人类可读", "-T 显示文件系统类型", "-i 查看 inode"], ["df -h", "df -Th /data"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("dig", "DNS 查询工具", "网络", "bind-utils / dnsutils", ["@server 指定 DNS", "+short 简洁输出", "A/MX/TXT 指定记录类型", "trace 追踪解析"], ["dig @8.8.8.8 example.com A +short", "dig example.com MX"], "sudo yum install bind-utils", "sudo apt install dnsutils"),
  linuxCommand("du", "统计目录或文件占用", "系统状态", "coreutils", ["-h 人类可读", "-s 汇总", "--max-depth 限制深度", "-a 包含文件"], ["du -sh /var/log", "du -h --max-depth=1 /data | sort -h"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("find", "按条件查找文件", "文件查找", "findutils", ["-name 按名称", "-type f/d 类型", "-mtime 修改时间", "-exec 执行命令"], ["find /var/log -name '*.log' -mtime +7", "find . -type f -name '*.py'"], "sudo yum install findutils", "sudo apt install findutils"),
  linuxCommand("grep", "按模式搜索文本", "文本处理", "grep", ["-i 忽略大小写", "-n 显示行号", "-r 递归", "-E 扩展正则"], ["grep -n 'ERROR' app.log", "grep -rE 'timeout|failed' /var/log"], "sudo yum install grep", "sudo apt install grep"),
  linuxCommand("head", "查看文件开头内容", "文件查看", "coreutils", ["-n 指定行数", "-c 指定字节数"], ["head -n 50 app.log", "head -c 1024 file.bin"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("ip", "查看和配置网络地址/路由", "网络", "iproute", ["addr 地址", "route 路由", "link 网卡", "-s 统计"], ["ip addr", "ip route", "ip -s link show eth0"], "sudo yum install iproute", "sudo apt install iproute2"),
  linuxCommand("journalctl", "查看 systemd 日志", "日志", "systemd", ["-u 服务名", "-f 实时跟踪", "--since 时间范围", "-p 日志级别"], ["journalctl -u nginx -f", "journalctl --since '1 hour ago' -p err"], "sudo yum install systemd", "sudo apt install systemd"),
  linuxCommand("kill", "发送信号终止进程", "进程", "procps-ng / procps", ["-9 强制终止", "-15 默认优雅终止", "-l 列出信号"], ["kill 1234", "kill -9 1234"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("less", "分页查看文本文件", "文件查看", "less", ["G 到末尾", "/ 关键词搜索", "-N 显示行号", "q 退出"], ["less /var/log/messages", "less -N app.log"], "sudo yum install less", "sudo apt install less"),
  linuxCommand("ln", "创建硬链接或软链接", "文件操作", "coreutils", ["-s 创建软链接", "-f 强制覆盖", "-n 不跟随目录软链"], ["ln -s /opt/app/current /usr/local/bin/app", "ln file hardlink"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("ls", "列出目录内容", "文件查看", "coreutils", ["-l 长格式", "-a 显示隐藏文件", "-h 人类可读", "-t 按时间排序"], ["ls -lah /var/log", "ls -lt | head"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("lsof", "查看文件和端口占用", "诊断", "lsof", ["-i 网络连接", "-P 不解析端口名", "-n 不解析主机名", "+D 目录"], ["lsof -i :8080", "lsof -Pn -iTCP -sTCP:LISTEN"], "sudo yum install lsof", "sudo apt install lsof"),
  linuxCommand("mkdir", "创建目录", "文件操作", "coreutils", ["-p 自动创建父目录", "-m 指定权限", "-v 显示过程"], ["mkdir -p /opt/app/logs", "mkdir -m 755 upload"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("mv", "移动或重命名文件", "文件操作", "coreutils", ["-i 覆盖前确认", "-n 不覆盖", "-v 显示过程"], ["mv old.log archive.log", "mv dist /opt/app/current"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("netstat", "查看网络连接和监听端口", "网络", "net-tools", ["-t TCP", "-u UDP", "-l 监听", "-p 进程"], ["netstat -tulnp", "netstat -an | grep 443"], "sudo yum install net-tools", "sudo apt install net-tools"),
  linuxCommand("ping", "测试网络连通性", "网络", "iputils", ["-c 次数", "-i 间隔", "-s 包大小", "-W 超时"], ["ping -c 4 8.8.8.8", "ping -c 3 example.com"], "sudo yum install iputils", "sudo apt install iputils-ping"),
  linuxCommand("ps", "查看进程列表", "进程", "procps-ng / procps", ["aux BSD 风格列表", "-ef 全格式", "-o 指定列", "--sort 排序"], ["ps aux | grep nginx", "ps -eo pid,ppid,cmd,%mem,%cpu --sort=-%cpu | head"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("rm", "删除文件或目录", "文件操作", "coreutils", ["-r 递归", "-f 强制", "-i 确认", "-- 结束选项"], ["rm old.log", "rm -rf /tmp/build-cache"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("rsync", "增量同步文件", "文件同步", "rsync", ["-a 归档", "-v 详细", "-z 压缩", "--delete 删除目标多余文件"], ["rsync -avz ./dist/ user@host:/opt/app/", "rsync -av --delete src/ dst/"], "sudo yum install rsync", "sudo apt install rsync"),
  linuxCommand("scp", "通过 SSH 复制文件", "文件同步", "openssh-clients / openssh-client", ["-r 复制目录", "-P 指定端口", "-i 私钥", "-p 保留时间"], ["scp app.tar.gz user@host:/tmp/", "scp -P 2222 -r dist user@host:/opt/app"], "sudo yum install openssh-clients", "sudo apt install openssh-client"),
  linuxCommand("sed", "流式编辑文本", "文本处理", "sed", ["-n 静默输出", "-i 原地修改", "s/old/new/g 替换", "-e 多表达式"], ["sed -n '1,20p' app.log", "sed -i 's/debug=false/debug=true/g' app.conf"], "sudo yum install sed", "sudo apt install sed"),
  linuxCommand("ss", "查看 socket 和端口监听", "网络", "iproute", ["-t TCP", "-u UDP", "-l 监听", "-p 进程"], ["ss -tulnp", "ss -ant state established"], "sudo yum install iproute", "sudo apt install iproute2"),
  linuxCommand("systemctl", "管理 systemd 服务", "服务", "systemd", ["start 启动", "stop 停止", "restart 重启", "status 查看状态"], ["systemctl status nginx", "sudo systemctl restart docker"], "sudo yum install systemd", "sudo apt install systemd"),
  linuxCommand("tail", "查看文件尾部或实时日志", "日志", "coreutils", ["-n 行数", "-f 实时跟踪", "-F 跟随轮转", "--pid 跟随进程"], ["tail -n 100 app.log", "tail -f /var/log/nginx/access.log"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("tar", "打包和解压归档", "压缩归档", "tar", ["-c 创建", "-x 解压", "-z gzip", "-f 文件"], ["tar -czf app.tar.gz app/", "tar -xzf app.tar.gz -C /opt/app"], "sudo yum install tar", "sudo apt install tar"),
  linuxCommand("top", "实时查看系统资源", "系统状态", "procps-ng / procps", ["-p 指定进程", "-H 显示线程", "P 按 CPU 排序", "M 按内存排序"], ["top", "top -p 1234"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("touch", "创建空文件或更新时间戳", "文件操作", "coreutils", ["-a 只改访问时间", "-m 只改修改时间", "-t 指定时间"], ["touch app.log", "touch -t 202605120900 file.txt"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("tree", "树形显示目录结构", "文件查看", "tree", ["-L 指定深度", "-a 显示隐藏文件", "-d 只显示目录"], ["tree -L 2 /opt/app", "tree -a -d ."], "sudo yum install tree", "sudo apt install tree"),
  linuxCommand("uname", "查看系统内核信息", "系统状态", "coreutils", ["-a 全部信息", "-r 内核版本", "-m 架构"], ["uname -a", "uname -r"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("vim", "终端文本编辑器", "编辑器", "vim", ["-R 只读", "+行号 打开到指定行", "-O 垂直分屏"], ["vim /etc/nginx/nginx.conf", "vim +120 app.log"], "sudo yum install vim", "sudo apt install vim"),
  linuxCommand("wget", "下载文件", "网络", "wget", ["-O 输出文件", "-c 断点续传", "-r 递归下载", "--no-check-certificate 跳过证书校验"], ["wget -O app.tar.gz https://example.com/app.tar.gz", "wget -c https://example.com/big.iso"], "sudo yum install wget", "sudo apt install wget"),
  linuxCommand("whoami", "显示当前用户", "系统状态", "coreutils", ["无常用参数", "--help 查看帮助"], ["whoami", "sudo -u nginx whoami"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("crontab", "管理周期性定时任务", "任务调度", "cronie / cron", ["-e 编辑当前用户任务", "-l 列出任务", "-r 删除任务", "-u 指定用户"], ["crontab -l", "crontab -e", "sudo crontab -u app -l"], "sudo yum install cronie", "sudo apt install cron"),
  linuxCommand("date", "显示或设置系统时间", "系统状态", "coreutils", ["+FORMAT 自定义格式", "-d 解析时间", "-u 使用 UTC"], ["date '+%F %T'", "date -d 'next monday'"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("dmesg", "查看内核环形缓冲日志", "日志", "util-linux", ["-T 显示可读时间", "-w 实时跟踪", "-l 按级别过滤"], ["dmesg -T | tail", "dmesg -w"], "sudo yum install util-linux", "sudo apt install util-linux"),
  linuxCommand("docker", "管理容器、镜像和网络", "容器", "docker", ["ps 查看容器", "logs 查看日志", "exec 进入容器", "images 查看镜像"], ["docker ps", "docker logs -f api", "docker exec -it api bash"], "sudo yum install docker", "sudo apt install docker.io"),
  linuxCommand("firewall-cmd", "管理 firewalld 防火墙", "网络", "firewalld", ["--list-all 查看规则", "--add-port 开放端口", "--reload 重载配置", "--permanent 永久生效"], ["firewall-cmd --list-all", "sudo firewall-cmd --add-port=8080/tcp --permanent"], "sudo yum install firewalld", "sudo apt install firewalld"),
  linuxCommand("free", "查看内存和 swap 使用", "系统状态", "procps-ng / procps", ["-h 人类可读", "-m 以 MB 显示", "-s 间隔刷新"], ["free -h", "free -m -s 2"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("git", "版本控制和代码同步", "开发", "git", ["clone 克隆仓库", "status 查看状态", "pull 拉取更新", "log 查看提交"], ["git status", "git pull --ff-only", "git log --oneline -5"], "sudo yum install git", "sudo apt install git"),
  linuxCommand("hostnamectl", "查看和设置主机名", "系统状态", "systemd", ["status 查看系统信息", "set-hostname 设置主机名"], ["hostnamectl", "sudo hostnamectl set-hostname app-01"], "sudo yum install systemd", "sudo apt install systemd"),
  linuxCommand("iptables", "查看和维护传统防火墙规则", "网络", "iptables", ["-L 列出规则", "-n 不解析名称", "-A 追加规则", "-D 删除规则"], ["sudo iptables -L -n -v", "sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT"], "sudo yum install iptables-services", "sudo apt install iptables"),
  linuxCommand("mysql", "连接 MySQL/MariaDB 客户端", "数据库", "mysql / mariadb", ["-h 主机", "-P 端口", "-u 用户", "-p 输入密码"], ["mysql -h 127.0.0.1 -u root -p", "mysql -e 'show databases;'"], "sudo yum install mysql", "sudo apt install mysql-client"),
  linuxCommand("nc", "TCP/UDP 连接测试和端口探测", "网络", "nmap-ncat / netcat", ["-z 只扫描不发送数据", "-v 详细输出", "-l 监听", "-u 使用 UDP"], ["nc -zv 127.0.0.1 80", "nc -l 9000"], "sudo yum install nmap-ncat", "sudo apt install netcat-openbsd"),
  linuxCommand("nginx", "管理 Nginx Web 服务进程", "服务", "nginx", ["-t 检查配置", "-s reload 重载", "-V 查看编译参数"], ["sudo nginx -t", "sudo nginx -s reload"], "sudo yum install nginx", "sudo apt install nginx"),
  linuxCommand("rpm", "CentOS/RHEL rpm 包管理", "包管理", "rpm", ["-qa 查询已装包", "-ql 查看包文件", "-ivh 安装 rpm", "-e 卸载"], ["rpm -qa | grep nginx", "rpm -ql nginx"], "sudo yum install rpm", "sudo apt install rpm"),
  linuxCommand("sort", "排序文本行", "文本处理", "coreutils", ["-n 按数字排序", "-r 倒序", "-k 指定列", "-u 去重"], ["sort -n numbers.txt", "du -h --max-depth=1 | sort -h"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("ssh", "远程登录 Linux 主机", "网络", "openssh-clients / openssh-client", ["-p 指定端口", "-i 指定私钥", "-L 本地端口转发", "-v 调试输出"], ["ssh user@host", "ssh -p 2222 -i ~/.ssh/id_rsa user@host"], "sudo yum install openssh-clients", "sudo apt install openssh-client"),
  linuxCommand("sudo", "以其他用户权限执行命令", "权限", "sudo", ["-u 指定用户", "-i 登录 shell", "-l 查看权限", "-k 失效缓存"], ["sudo systemctl restart nginx", "sudo -u nginx whoami"], "sudo yum install sudo", "sudo apt install sudo"),
  linuxCommand("tee", "把输出同时写入文件和屏幕", "文本处理", "coreutils", ["-a 追加写入", "-i 忽略中断信号"], ["echo ok | sudo tee /tmp/flag", "command | tee output.log"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("uniq", "过滤相邻重复行", "文本处理", "coreutils", ["-c 统计次数", "-d 只显示重复", "-u 只显示唯一"], ["sort access.log | uniq -c", "uniq -d names.txt"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("docker-compose", "通过 Compose 编排多个容器服务", "容器", "docker-compose / docker compose plugin", ["up -d 后台启动", "down 停止并移除", "logs 查看日志", "ps 查看服务"], ["docker compose up -d", "docker compose logs -f api"], "sudo yum install docker-compose-plugin", "sudo apt install docker-compose-plugin"),
  linuxCommand("ethtool", "查看和调整网卡链路参数", "网络", "ethtool", ["网卡名 查看链路", "-S 查看统计", "-i 查看驱动", "-s 修改速率"], ["ethtool eth0", "ethtool -S eth0"], "sudo yum install ethtool", "sudo apt install ethtool"),
  linuxCommand("file", "识别文件类型", "文件查看", "file", ["-b 简洁输出", "-i MIME 类型", "-L 跟随软链"], ["file app.bin", "file -i upload.dat"], "sudo yum install file", "sudo apt install file"),
  linuxCommand("gcc", "GNU C/C++ 编译器", "开发工具", "gcc", ["-o 输出文件", "-Wall 打开警告", "-g 调试信息", "-O2 优化"], ["gcc main.c -o app", "gcc -Wall -g main.c"], "sudo yum install gcc", "sudo apt install gcc"),
  linuxCommand("gzip", "gzip 压缩和解压文件", "压缩归档", "gzip", ["-d 解压", "-k 保留源文件", "-9 最高压缩率", "-l 查看信息"], ["gzip -k app.log", "gzip -d app.log.gz"], "sudo yum install gzip", "sudo apt install gzip"),
  linuxCommand("helm", "Kubernetes Helm 包管理器", "容器", "helm", ["install 安装 release", "upgrade 升级", "rollback 回滚", "template 本地渲染"], ["helm lint ./chart", "helm template my-app ./chart"], "sudo yum install helm", "sudo apt install helm"),
  linuxCommand("iostat", "查看 CPU 和磁盘 IO 统计", "系统状态", "sysstat", ["-x 扩展统计", "-d 只看磁盘", "间隔 次数", "-m MB 单位"], ["iostat -x 1 5", "iostat -dm"], "sudo yum install sysstat", "sudo apt install sysstat"),
  linuxCommand("java", "运行 Java 应用和查看 JVM 版本", "开发工具", "java", ["-version 查看版本", "-jar 运行 jar", "-Xms 初始堆", "-Xmx 最大堆"], ["java -version", "java -jar app.jar"], "sudo yum install java-17-openjdk", "sudo apt install openjdk-17-jre"),
  linuxCommand("kubectl", "管理 Kubernetes 集群资源", "容器", "kubectl", ["get 查看资源", "describe 查看详情", "logs 查看日志", "apply 应用清单"], ["kubectl get pods -A", "kubectl logs -f deploy/api"], "sudo yum install kubectl", "sudo apt install kubectl"),
  linuxCommand("locate", "通过索引快速查找文件", "文件查找", "mlocate / plocate", ["关键词 查找路径", "-i 忽略大小写", "-n 限制条数"], ["locate nginx.conf", "locate -i app.log | head"], "sudo yum install mlocate", "sudo apt install plocate"),
  linuxCommand("make", "按 Makefile 构建项目", "开发工具", "make", ["目标名 执行目标", "-j 并行构建", "-C 指定目录"], ["make", "make -j4 build", "make -C src test"], "sudo yum install make", "sudo apt install make"),
  linuxCommand("mvn", "Maven Java 项目构建工具", "开发工具", "maven", ["clean 清理", "package 打包", "test 运行测试", "-DskipTests 跳过测试"], ["mvn clean package", "mvn test"], "sudo yum install maven", "sudo apt install maven"),
  linuxCommand("node", "运行 Node.js 脚本和服务", "开发工具", "nodejs", ["-v 查看版本", "script.js 运行脚本", "--inspect 调试"], ["node -v", "node server.js"], "sudo yum install nodejs", "sudo apt install nodejs"),
  linuxCommand("npm", "Node.js 包管理工具", "开发工具", "npm", ["install 安装依赖", "run 运行脚本", "ci 干净安装", "view 查看包信息"], ["npm install", "npm run dev", "npm ci"], "sudo yum install npm", "sudo apt install npm"),
  linuxCommand("nslookup", "交互式 DNS 查询工具", "网络", "bind-utils / dnsutils", ["域名 查询默认记录", "server 指定 DNS", "set type=MX 设置类型"], ["nslookup example.com", "nslookup example.com 8.8.8.8"], "sudo yum install bind-utils", "sudo apt install dnsutils"),
  linuxCommand("passwd", "修改用户密码和密码状态", "权限", "passwd", ["用户名 修改指定用户", "-l 锁定", "-u 解锁", "-S 查看状态"], ["passwd", "sudo passwd app"], "sudo yum install passwd", "sudo apt install passwd"),
  linuxCommand("pip", "Python 包管理器", "开发工具", "python3-pip", ["install 安装包", "freeze 导出依赖", "show 查看包", "-r requirements"], ["pip install requests", "pip install -r requirements.txt"], "sudo yum install python3-pip", "sudo apt install python3-pip"),
  linuxCommand("podman", "无守护进程容器管理工具", "容器", "podman", ["ps 查看容器", "run 运行容器", "logs 查看日志", "build 构建镜像"], ["podman ps", "podman run --rm nginx"], "sudo yum install podman", "sudo apt install podman"),
  linuxCommand("python3", "运行 Python 3 脚本和模块", "开发工具", "python3", ["-V 查看版本", "-m 运行模块", "-c 执行代码", "-m venv 创建虚拟环境"], ["python3 -V", "python3 -m venv .venv"], "sudo yum install python3", "sudo apt install python3"),
  linuxCommand("route", "查看或维护传统路由表", "网络", "net-tools", ["-n 不解析名称", "add 添加路由", "del 删除路由"], ["route -n", "sudo route add default gw 192.168.1.1"], "sudo yum install net-tools", "sudo apt install net-tools"),
  linuxCommand("sar", "采集和查看历史系统性能", "系统状态", "sysstat", ["-u CPU", "-r 内存", "-n DEV 网络", "间隔 次数"], ["sar -u 1 5", "sar -n DEV 1 3"], "sudo yum install sysstat", "sudo apt install sysstat"),
  linuxCommand("stat", "查看文件详细元数据", "文件查看", "coreutils", ["文件名 查看元数据", "-c 自定义格式", "-f 查看文件系统"], ["stat app.log", "stat -c '%a %U %G' app.log"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("tcpdump", "抓取和分析网络数据包", "网络", "tcpdump", ["-i 指定网卡", "-nn 不解析", "-w 写入文件", "port 端口过滤"], ["sudo tcpdump -i eth0 -nn port 443", "sudo tcpdump -w capture.pcap"], "sudo yum install tcpdump", "sudo apt install tcpdump"),
  linuxCommand("traceroute", "追踪到目标主机的网络路径", "网络", "traceroute", ["-n 不解析名称", "-m 最大跳数", "-I 使用 ICMP", "-T 使用 TCP"], ["traceroute example.com", "traceroute -n -m 20 8.8.8.8"], "sudo yum install traceroute", "sudo apt install traceroute"),
  linuxCommand("unzip", "解压 zip 压缩包", "压缩归档", "unzip", ["-l 列出文件", "-d 指定目录", "-o 覆盖", "-q 静默"], ["unzip app.zip -d /opt/app", "unzip -l app.zip"], "sudo yum install unzip", "sudo apt install unzip"),
  linuxCommand("uptime", "查看系统运行时间和负载", "系统状态", "procps-ng / procps", ["-p 易读运行时间", "-s 启动时间"], ["uptime", "uptime -p"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("useradd", "新增系统用户", "权限", "shadow-utils / passwd", ["-m 创建家目录", "-s 指定 shell", "-G 附加组", "-u 指定 UID"], ["sudo useradd -m -s /bin/bash app", "sudo useradd -G docker app"], "sudo yum install shadow-utils", "sudo apt install passwd"),
  linuxCommand("vmstat", "查看虚拟内存、CPU 和 IO 概览", "系统状态", "procps-ng / procps", ["间隔 次数", "-s 汇总", "-d 磁盘统计"], ["vmstat 1 5", "vmstat -s"], "sudo yum install procps-ng", "sudo apt install procps"),
  linuxCommand("wc", "统计行数、词数和字节数", "文本处理", "coreutils", ["-l 行数", "-w 词数", "-c 字节数"], ["wc -l app.log", "find . -type f | wc -l"], "sudo yum install coreutils", "sudo apt install coreutils"),
  linuxCommand("which", "查找命令所在路径", "诊断", "which / debianutils", ["命令名 查找可执行文件", "-a 显示全部匹配"], ["which nginx", "which -a python"], "sudo yum install which", "sudo apt install debianutils"),
  linuxCommand("xargs", "把标准输入转换为命令参数", "文本处理", "findutils", ["-n 每次参数数量", "-I 占位符", "-0 读取 NUL 分隔"], ["find . -name '*.log' | xargs grep ERROR", "printf '%s\\0' *.log | xargs -0 rm"], "sudo yum install findutils", "sudo apt install findutils"),
  linuxCommand("yum", "CentOS/RHEL 软件包管理器", "包管理", "yum", ["install 安装", "remove 卸载", "search 搜索", "repolist 仓库列表"], ["sudo yum install nginx", "yum search tcpdump"], "sudo yum install yum", "CentOS/RHEL 命令，Ubuntu 通常使用 apt")
].sort((left, right) => left.name.localeCompare(right.name));

function linuxCommand(name, summary, category, pkg, params, examples, yum, apt) {
  return { name, summary, category, type: linuxCommandType(category, name), package: pkg, params, examples, install: { yum, apt } };
}

const linuxCommandTypes = ["文件操作", "系统管理", "网络", "开发工具", "容器", "包管理", "数据库", "日志文本", "权限安全"];

function linuxCommandType(category, name) {
  if (["文件操作", "文件查看", "文件查找", "文件同步", "压缩归档", "编辑器"].includes(category)) return "文件操作";
  if (["系统状态", "服务", "进程", "任务调度", "诊断"].includes(category)) return "系统管理";
  if (["网络"].includes(category)) return "网络";
  if (["开发", "开发工具"].includes(category)) return "开发工具";
  if (["容器", "Kubernetes"].includes(category)) return "容器";
  if (["包管理"].includes(category)) return "包管理";
  if (["数据库"].includes(category)) return "数据库";
  if (["日志", "文本处理"].includes(category)) return "日志文本";
  if (["权限", "权限安全", "安全"].includes(category)) return "权限安全";
  if (["docker", "kubectl", "helm", "podman", "crictl", "ctr"].includes(name)) return "容器";
  return "系统管理";
}

function t(key, ...args) {
  const value = i18n[state.language]?.[key] ?? i18n.zh[key] ?? key;
  return typeof value === "function" ? value(...args) : value;
}

function platformState() {
  return state.appInfo?.platform || {};
}

function isLinuxPlatform() {
  if (window.__AUTOWIN_WEB_EDITION__) return true;
  const platform = platformState();
  return platform.isLinux || platform.platform === "linux";
}

function isWindowsPlatform() {
  const platform = platformState();
  return platform.isWindows || platform.platform === "win32" || !platform.platform;
}

function isDesktopAutomationAvailable() {
  return isWindowsPlatform();
}

function isPackagerGuiMode() {
  return window.location.hash === "#packager" || window.__AUTOWIN_PACKAGER_GUI__ === true;
}

function desktopAutomationUnavailableMessage() {
  return isLinuxPlatform() ? t("linuxDesktopAutomationUnavailable") : "";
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
  if (document.querySelector("#testtoolsView")?.classList.contains("active")) renderTestTools();
  if (document.querySelector("#opstoolsView")?.classList.contains("active")) renderOpsTools();
  if (document.querySelector("#packagerView")?.classList.contains("active")) renderPackagerUi();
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
  if (!requireLicenseForNavigation()) return;
  switchView("nettools");
  window.dispatchEvent(new CustomEvent("autowin:open-nettools", { detail: toolId }));
}

function openTestToolsFromMenu(value = "dashboard") {
  if (!requireLicenseForNavigation()) return;
  if (["json", "sql", "password", "crypto"].includes(value)) {
    state.testTools.active = value;
    switchView("testtools");
    return;
  }
  if (value === "dashboard") {
    state.testTools.active = "dashboard";
    switchView("testtools");
    return;
  }
  if (value && value !== "dashboard") {
    switchView(value);
    if (["workspace", "picked"].includes(value) && !isDesktopAutomationAvailable()) {
      renderWarnings([desktopAutomationUnavailableMessage()]);
      setStatus("ready", "linuxDesktopAutomationUnavailable", false);
    }
    return;
  }
  state.testTools.active = "dashboard";
  switchView("testtools");
}

function openOpsToolsFromMenu(value = "dashboard") {
  if (!requireLicenseForNavigation()) return;
  if (value === "sandboxLogs" || value === "configDecrypt") {
    switchView(value);
    if (value === "sandboxLogs" && isLinuxPlatform()) {
      setStatus("ready", "linuxSandboxUnavailable", false);
    }
    return;
  }
  state.opsTools.active = ["linux", "helm"].includes(value) ? value : "dashboard";
  switchView("opstools");
}

function suiteIcon(name) {
  return `<svg class="suite-svg-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${suiteIcons[name] || suiteIcons.dashboard}</svg>`;
}

function renderSuiteToolCard(tool, actionAttr) {
  const disabled = Boolean(tool.disabled);
  return `
    <article class="suite-tool-card ${disabled ? "disabled" : ""}">
      <div class="suite-card-top">
        <div class="suite-tool-icon">${suiteIcon(tool.icon)}</div>
        <span class="suite-tag">${escapeHtml(tool.tag)}</span>
      </div>
      <h4>${escapeHtml(tool.title)}</h4>
      <p>${escapeHtml(tool.desc)}</p>
      <button class="suite-link" ${disabled ? "disabled" : actionAttr}>${disabled ? t("windowsOnly") : "打开 →"}</button>
    </article>
  `;
}

function restoreSuiteSearchFocus(selector, selectionStart = null, selectionEnd = null) {
  requestAnimationFrame(() => {
    const input = document.querySelector(selector);
    if (!input) return;
    input.focus();
    const start = Math.min(selectionStart ?? input.value.length, input.value.length);
    const end = Math.min(selectionEnd ?? start, input.value.length);
    input.setSelectionRange(start, end);
  });
}

function renderTestToolsWithSearchFocus(selectionStart = null, selectionEnd = null) {
  renderTestTools();
  restoreSuiteSearchFocus("#testToolsSearch", selectionStart, selectionEnd);
}

function renderOpsToolsWithSearchFocus(selectionStart = null, selectionEnd = null) {
  renderOpsTools();
  restoreSuiteSearchFocus("#opsToolsSearch", selectionStart, selectionEnd);
}

function renderHomeWeather() {
  if (!els.homeWeatherTitle || !els.homeWeatherMeta) return;
  const weather = state.homeWeather.data;
  els.homeWeatherCard?.classList.toggle("loading", state.homeWeather.loading);
  els.homeWeatherCard?.classList.toggle("error", Boolean(weather && weather.ok === false));
  if (state.homeWeather.loading && !weather) {
    els.homeWeatherTitle.textContent = "定位中";
    els.homeWeatherMeta.textContent = "正在获取当前位置天气";
    return;
  }
  if (!weather) {
    els.homeWeatherTitle.textContent = "未获取";
    els.homeWeatherMeta.textContent = "点击刷新获取实时天气";
    return;
  }
  const temp = Number(weather.temperature);
  const title = weather.ok && Number.isFinite(temp) ? `${weather.city} ${Math.round(temp)}°C` : weather.city || "天气不可用";
  const detail = weather.ok
    ? `${weather.summary || "实时天气"} · 湿度 ${weather.humidity ?? "-"}% · 风速 ${weather.windSpeed ?? "-"} km/h`
    : weather.message || weather.summary || "天气服务暂不可用";
  els.homeWeatherTitle.textContent = title;
  els.homeWeatherMeta.textContent = detail;
}

async function loadHomeWeather() {
  if (!api.getNetToolsWeather || state.homeWeather.loading) return;
  state.homeWeather.loading = true;
  renderHomeWeather();
  try {
    state.homeWeather.data = await api.getNetToolsWeather();
  } catch (error) {
    state.homeWeather.data = { ok: false, city: "天气不可用", summary: "获取失败", message: error.message };
  } finally {
    state.homeWeather.loading = false;
    renderHomeWeather();
  }
}

function renderTestTools() {
  if (!els.testtoolsApp) return;
  const active = state.testTools.active || "dashboard";
  const query = state.testTools.search.trim().toLowerCase();
  const tools = testTools.map((tool) => {
    if (isLinuxPlatform() && ["workspace", "picked"].includes(tool.id)) {
      return {
        ...tool,
        tag: t("windowsOnly"),
        desc: t("linuxDesktopAutomationUnavailable"),
        disabled: true
      };
    }
    return tool;
  });
  const visibleTools = tools.filter((tool) => !query || `${tool.title} ${tool.tag} ${tool.desc}`.toLowerCase().includes(query));
  const activeTool = tools.find((tool) => tool.id === active);
  const title = active === "dashboard" ? "TestTools" : activeTool?.title || "TestTools";
  const dashboardActive = active === "dashboard";
  els.testtoolsApp.innerHTML = `
    <aside class="suite-sidebar">
      <div class="suite-brand">
        <div class="suite-mark">TT</div>
        <div><strong>TestTools</strong><span>自动化测试工具箱</span></div>
      </div>
      <nav class="suite-nav">
        <button class="suite-nav-btn ${dashboardActive ? "active" : ""}" data-test-tool="dashboard">${suiteIcon("dashboard")} 首页</button>
        ${tools.map((tool) => `<button class="suite-nav-btn ${active === tool.id ? "active" : ""} ${tool.disabled ? "disabled" : ""}" ${testToolButtonAttr(tool)}>${suiteIcon(tool.icon)} ${escapeHtml(tool.title)}</button>`).join("")}
      </nav>
      <div class="suite-status"><strong>测试套件</strong><span>${isLinuxPlatform() ? "浏览器 / Agent / JSON / SQL" : "自动化 / JSON / SQL / 安全"}</span></div>
    </aside>
    <main class="suite-main">
      <header class="suite-topbar">
        <div class="suite-search-wrap">
          <input id="testToolsSearch" class="suite-search" value="${escapeAttr(state.testTools.search)}" placeholder="${dashboardActive ? "搜索测试工具..." : "当前工具为本地前端处理，数据不会离开应用"}" ${dashboardActive ? "" : "readonly"} />
        </div>
        ${dashboardActive ? `<span></span>` : `<button class="suite-back-btn" data-test-tool="dashboard">${suiteIcon("back")} ${t("backToTestTools")}</button>`}
        <span class="suite-pill">${escapeHtml(title)}</span>
      </header>
      <div class="suite-content">
        ${dashboardActive ? renderTestToolsDashboard(tools, visibleTools) : renderTestToolPanel(active)}
      </div>
    </main>
  `;
}

function testToolButtonAttr(tool) {
  if (tool.disabled) return "disabled";
  if (tool.view) return `data-test-view="${tool.view}"`;
  return `data-test-tool="${tool.id}"`;
}

function renderTestToolsDashboard(tools, visibleTools) {
  return `
    <section class="suite-hero">
      <div class="suite-hero-title">
        <div class="suite-mark">TT</div>
        <div><h1>TestTools</h1><p>桌面自动化、数据处理、SQL、安全工具集中到一个入口。</p></div>
      </div>
      <div class="suite-stat-grid">
        <div class="suite-stat"><span>工具数量</span><strong>${tools.length}</strong></div>
        <div class="suite-stat"><span>纯前端工具</span><strong>JSON / SQL</strong></div>
        <div class="suite-stat"><span>目标窗口</span><strong>${escapeHtml(isDesktopAutomationAvailable() ? state.target?.title || "未选择" : "Linux 暂缓")}</strong></div>
      </div>
    </section>
    <div class="suite-dashboard-grid">
      <section>
        <div class="suite-section-title">
          <h3>常用工具</h3>
          <span>共 ${visibleTools.length} 个工具</span>
        </div>
        <div class="suite-grid">
          ${visibleTools.map((tool) => renderSuiteToolCard(tool, testToolButtonAttr(tool))).join("") || `<div class="suite-empty">没有匹配的测试工具。</div>`}
        </div>
      </section>
      <aside class="suite-side-stack">
        <section class="suite-panel">
          <h3>快捷入口</h3>
          <ul class="suite-quick-list">
            ${tools.map((tool) => `<li><button ${testToolButtonAttr(tool)}>${suiteIcon(tool.icon)} ${escapeHtml(tool.title)}</button></li>`).join("")}
          </ul>
        </section>
      </aside>
    </div>
  `;
}

function renderTestToolPanel(active) {
  if (active === "json") return renderJsonToolkit();
  if (active === "sql") return renderSqlFormatter();
  if (active === "password") return renderPasswordGenerator();
  if (active === "crypto") return renderCryptoTool();
  return renderTestToolsDashboard(testTools, testTools);
}

function renderJsonToolkit() {
  const json = state.testTools.json;
  const tabs = [
    ["format", "格式化 / 压缩"],
    ["tree", "可视化树"],
    ["diff", "JSON 比对"],
    ["convert", "JSON 转换"]
  ];
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("json")}</div>
      <div><h2>JSON 工具箱</h2><p>格式化、压缩、转义、树形查看、差异比对和结构转换都在同一个页面完成。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="suite-chip-row">
        ${tabs.map(([id, label]) => `<button class="suite-chip ${json.tab === id ? "active" : ""}" data-json-tab="${id}">${label}</button>`).join("")}
      </div>
      ${json.tab === "format" ? renderJsonFormatPanel() : ""}
      ${json.tab === "tree" ? renderJsonTreePanel() : ""}
      ${json.tab === "diff" ? renderJsonDiffPanel() : ""}
      ${json.tab === "convert" ? renderJsonConvertPanel() : ""}
    </section>
  `;
}

function renderJsonFormatPanel() {
  const json = state.testTools.json;
  return `
    <div class="tool-workbench two-col">
      <label class="tool-field">
        <span>JSON 输入</span>
        <textarea class="tool-textarea tall" data-json-field="input" spellcheck="false">${escapeHtml(json.input)}</textarea>
      </label>
      <div class="tool-output-card">
        <div class="tool-output-header">
          <strong>处理结果</strong>
          <button class="secondary compact" data-json-action="copy-output">复制</button>
        </div>
        <pre class="tool-output">${escapeHtml(json.output || "点击左侧操作按钮生成结果。")}</pre>
      </div>
    </div>
    <div class="tool-action-row">
      <button class="primary" data-json-action="format">美化</button>
      <button class="secondary compact" data-json-action="minify">压缩</button>
      <button class="secondary compact" data-json-action="escape">转义</button>
      <button class="secondary compact" data-json-action="unescape">反转义</button>
      <button class="secondary compact" data-json-action="clear">清空</button>
    </div>
  `;
}

function renderJsonTreePanel() {
  const result = parseJsonValue(state.testTools.json.input);
  const body = result.ok
    ? renderJsonTreeNode("root", result.value, "json-root")
    : `<div class="suite-empty">JSON 解析失败：${escapeHtml(result.error)}</div>`;
  return `
    <div class="tool-workbench two-col">
      <label class="tool-field">
        <span>JSON 输入</span>
        <textarea class="tool-textarea tall" data-json-field="input" spellcheck="false">${escapeHtml(state.testTools.json.input)}</textarea>
      </label>
      <div class="json-tree-view">${body}</div>
    </div>
    <div class="tool-action-row">
      <button class="primary" data-json-action="refresh">刷新树形视图</button>
    </div>
  `;
}

function renderJsonDiffPanel() {
  const left = parseJsonValue(state.testTools.json.left);
  const right = parseJsonValue(state.testTools.json.right);
  const diffs = left.ok && right.ok ? diffJsonValues(left.value, right.value) : [];
  return `
    <div class="tool-workbench two-col">
      <label class="tool-field">
        <span>左侧 JSON</span>
        <textarea class="tool-textarea medium" data-json-field="left" spellcheck="false">${escapeHtml(state.testTools.json.left)}</textarea>
      </label>
      <label class="tool-field">
        <span>右侧 JSON</span>
        <textarea class="tool-textarea medium" data-json-field="right" spellcheck="false">${escapeHtml(state.testTools.json.right)}</textarea>
      </label>
    </div>
    <div class="tool-action-row">
      <button class="primary" data-json-action="compare">开始比对</button>
    </div>
    <div class="tool-diff-list">
      ${!left.ok ? `<div class="suite-empty">左侧 JSON 解析失败：${escapeHtml(left.error)}</div>` : ""}
      ${!right.ok ? `<div class="suite-empty">右侧 JSON 解析失败：${escapeHtml(right.error)}</div>` : ""}
      ${left.ok && right.ok && !diffs.length ? `<div class="suite-empty">两段 JSON 内容一致。</div>` : ""}
      ${diffs.map((item) => `
        <article class="tool-diff-row ${item.type}">
          <strong>${escapeHtml(item.path)}</strong>
          <span>${escapeHtml(item.label)}</span>
          <code>${escapeHtml(item.left)}</code>
          <code>${escapeHtml(item.right)}</code>
        </article>
      `).join("")}
    </div>
  `;
}

function renderJsonConvertPanel() {
  const options = [
    ["json-to-xml", "JSON → XML"],
    ["xml-to-json", "XML → JSON"],
    ["json-to-csv", "JSON → CSV"],
    ["csv-to-json", "CSV → JSON"],
    ["json-to-go", "JSON → Go Struct"],
    ["json-to-csharp", "JSON → C# Class"]
  ];
  return `
    <div class="tool-form-row">
      <label class="tool-field compact">
        <span>转换类型</span>
        <select data-json-field="convertMode">
          ${options.map(([value, label]) => `<option value="${value}" ${state.testTools.json.convertMode === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
      <button class="primary" data-json-action="convert">转换</button>
      <button class="secondary compact" data-json-action="copy-output">复制结果</button>
    </div>
    <div class="tool-workbench two-col">
      <label class="tool-field">
        <span>输入</span>
        <textarea class="tool-textarea tall" data-json-field="input" spellcheck="false">${escapeHtml(state.testTools.json.input)}</textarea>
      </label>
      <div class="tool-output-card">
        <div class="tool-output-header"><strong>转换结果</strong></div>
        <pre class="tool-output">${escapeHtml(state.testTools.json.output || "选择转换类型后点击转换。")}</pre>
      </div>
    </div>
  `;
}

function renderSqlFormatter() {
  const sql = state.testTools.sql;
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("sql")}</div>
      <div><h2>SQL 格式化</h2><p>美化、压缩 SQL 语句，可选择是否将常见关键字转为大写。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="tool-form-row">
        <label class="tool-toggle"><input type="checkbox" data-sql-field="uppercase" ${sql.uppercase ? "checked" : ""}> 关键字大写</label>
        <button class="primary" data-sql-action="format">美化 SQL</button>
        <button class="secondary compact" data-sql-action="minify">压缩 SQL</button>
        <button class="secondary compact" data-sql-action="copy-output">复制结果</button>
      </div>
      <div class="tool-workbench two-col">
        <label class="tool-field">
          <span>SQL 输入</span>
          <textarea class="tool-textarea tall" data-sql-field="input" spellcheck="false">${escapeHtml(sql.input)}</textarea>
        </label>
        <div class="tool-output-card">
          <div class="tool-output-header"><strong>输出</strong></div>
          <pre class="tool-output">${escapeHtml(sql.output || "点击美化或压缩生成 SQL。")}</pre>
        </div>
      </div>
    </section>
  `;
}

function renderPasswordGenerator() {
  const pwd = state.testTools.password;
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("password")}</div>
      <div><h2>密码生成器</h2><p>使用浏览器安全随机数生成密码，支持自定义长度、数量和字符规则。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="tool-form-grid">
        <label class="tool-field compact"><span>长度</span><input type="number" min="4" max="128" data-password-field="length" value="${Number(pwd.length) || 16}" /></label>
        <label class="tool-field compact"><span>数量</span><input type="number" min="1" max="50" data-password-field="count" value="${Number(pwd.count) || 5}" /></label>
        <label class="tool-toggle"><input type="checkbox" data-password-field="lower" ${pwd.lower ? "checked" : ""}> 小写字母</label>
        <label class="tool-toggle"><input type="checkbox" data-password-field="upper" ${pwd.upper ? "checked" : ""}> 大写字母</label>
        <label class="tool-toggle"><input type="checkbox" data-password-field="numbers" ${pwd.numbers ? "checked" : ""}> 数字</label>
        <label class="tool-toggle"><input type="checkbox" data-password-field="symbols" ${pwd.symbols ? "checked" : ""}> 特殊符号</label>
        <label class="tool-toggle"><input type="checkbox" data-password-field="excludeSimilar" ${pwd.excludeSimilar ? "checked" : ""}> 排除相似字符</label>
      </div>
      <div class="tool-action-row">
        <button class="primary" data-password-action="generate">生成密码</button>
        <button class="secondary compact" data-password-action="copy">复制全部</button>
      </div>
      <div class="password-list">
        ${pwd.output.length ? pwd.output.map((item) => `<code>${escapeHtml(item)}</code>`).join("") : `<div class="suite-empty">点击“生成密码”创建结果。</div>`}
      </div>
    </section>
  `;
}

function renderCryptoTool() {
  const cryptoState = state.testTools.crypto;
  const algorithms = [
    ["base64", "Base64"],
    ["url", "URL 编码"],
    ["hex", "Hex"],
    ["xor", "XOR"],
    ["aes-cbc", "AES-CBC"],
    ["aes-gcm", "AES-GCM"],
    ["sha-256", "SHA-256 摘要"]
  ];
  const needsKey = ["xor", "aes-cbc", "aes-gcm"].includes(cryptoState.algorithm);
  const needsIv = ["aes-cbc", "aes-gcm"].includes(cryptoState.algorithm);
  const digestOnly = cryptoState.algorithm === "sha-256";
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("crypto")}</div>
      <div><h2>代码加解密</h2><p>常见编码、摘要和对称加密工具，AES 支持向量输入。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="tool-form-grid">
        <label class="tool-field compact">
          <span>规则</span>
          <select data-crypto-field="algorithm">
            ${algorithms.map(([value, label]) => `<option value="${value}" ${cryptoState.algorithm === value ? "selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
        <label class="tool-field compact">
          <span>操作</span>
          <select data-crypto-field="operation" ${digestOnly ? "disabled" : ""}>
            <option value="encrypt" ${cryptoState.operation === "encrypt" ? "selected" : ""}>加密 / 编码</option>
            <option value="decrypt" ${cryptoState.operation === "decrypt" ? "selected" : ""}>解密 / 解码</option>
          </select>
        </label>
        <label class="tool-field compact ${needsKey ? "" : "muted"}"><span>Key</span><input data-crypto-field="key" value="${escapeAttr(cryptoState.key)}" ${needsKey ? "" : "disabled"} /></label>
        <label class="tool-field compact ${needsIv ? "" : "muted"}"><span>IV / 向量</span><input data-crypto-field="iv" value="${escapeAttr(cryptoState.iv)}" ${needsIv ? "" : "disabled"} /></label>
      </div>
      <div class="tool-action-row">
        <button class="primary" data-crypto-action="run">${digestOnly ? "生成摘要" : "执行"}</button>
        <button class="secondary compact" data-crypto-action="copy">复制结果</button>
      </div>
      <div class="tool-workbench two-col">
        <label class="tool-field">
          <span>输入</span>
          <textarea class="tool-textarea tall" data-crypto-field="input" spellcheck="false">${escapeHtml(cryptoState.input)}</textarea>
        </label>
        <div class="tool-output-card ${cryptoState.error ? "error" : ""}">
          <div class="tool-output-header"><strong>${cryptoState.error ? "错误" : "输出"}</strong></div>
          <pre class="tool-output">${escapeHtml(cryptoState.error || cryptoState.output || "点击执行生成结果。")}</pre>
        </div>
      </div>
    </section>
  `;
}

function parseJsonValue(text) {
  try {
    return { ok: true, value: JSON.parse(String(text || "")) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

function jsonPrimitiveLabel(value) {
  if (value === null) return "null";
  if (typeof value === "string") return `"${value}"`;
  return String(value);
}

function renderJsonTreeNode(name, value, id) {
  const label = escapeHtml(name);
  if (Array.isArray(value)) {
    return `
      <details class="json-tree-node" open>
        <summary><strong>${label}</strong><span>Array(${value.length})</span></summary>
        <div class="json-tree-children">
          ${value.map((item, index) => renderJsonTreeNode(String(index), item, `${id}-${index}`)).join("")}
        </div>
      </details>
    `;
  }
  if (value && typeof value === "object") {
    const keys = Object.keys(value);
    return `
      <details class="json-tree-node" open>
        <summary><strong>${label}</strong><span>Object(${keys.length})</span></summary>
        <div class="json-tree-children">
          ${keys.map((key) => renderJsonTreeNode(key, value[key], `${id}-${key}`)).join("")}
        </div>
      </details>
    `;
  }
  return `<div class="json-tree-leaf"><strong>${label}</strong><code>${escapeHtml(jsonPrimitiveLabel(value))}</code></div>`;
}

function diffJsonValues(left, right, pathName = "$", diffs = []) {
  if (Object.is(left, right)) return diffs;
  const leftIsObject = left && typeof left === "object";
  const rightIsObject = right && typeof right === "object";
  if (!leftIsObject || !rightIsObject || Array.isArray(left) !== Array.isArray(right)) {
    diffs.push({
      type: "changed",
      label: "值不同",
      path: pathName,
      left: JSON.stringify(left),
      right: JSON.stringify(right)
    });
    return diffs;
  }
  const keys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)])).sort();
  for (const key of keys) {
    const nextPath = Array.isArray(left) ? `${pathName}[${key}]` : `${pathName}.${key}`;
    if (!(key in left)) {
      diffs.push({ type: "added", label: "右侧新增", path: nextPath, left: "-", right: JSON.stringify(right[key]) });
      continue;
    }
    if (!(key in right)) {
      diffs.push({ type: "removed", label: "右侧缺失", path: nextPath, left: JSON.stringify(left[key]), right: "-" });
      continue;
    }
    diffJsonValues(left[key], right[key], nextPath, diffs);
  }
  return diffs;
}

function handleJsonAction(action) {
  const json = state.testTools.json;
  const parsed = parseJsonValue(json.input);
  if (action === "clear") {
    json.input = "";
    json.output = "";
    renderTestTools();
    return;
  }
  if (action === "copy-output") {
    navigator.clipboard.writeText(json.output || "");
    return;
  }
  if (action === "compare" || action === "refresh") {
    renderTestTools();
    return;
  }
  if (action === "format") {
    json.output = parsed.ok ? JSON.stringify(parsed.value, null, 2) : `JSON 解析失败：${parsed.error}`;
  } else if (action === "minify") {
    json.output = parsed.ok ? JSON.stringify(parsed.value) : `JSON 解析失败：${parsed.error}`;
  } else if (action === "escape") {
    json.output = JSON.stringify(json.input);
  } else if (action === "unescape") {
    try {
      json.output = JSON.parse(json.input);
    } catch (error) {
      json.output = `反转义失败：${error.message}`;
    }
  } else if (action === "convert") {
    json.output = convertJsonText(json.input, json.convertMode);
  }
  renderTestTools();
}

function convertJsonText(text, mode) {
  try {
    if (mode === "xml-to-json") return JSON.stringify(xmlToJson(text), null, 2);
    if (mode === "csv-to-json") return JSON.stringify(csvToJson(text), null, 2);
    const parsed = JSON.parse(text);
    if (mode === "json-to-xml") return jsonToXml(parsed, "root");
    if (mode === "json-to-csv") return jsonToCsv(parsed);
    if (mode === "json-to-go") return jsonToGoStruct(parsed, "AutoGenerated");
    if (mode === "json-to-csharp") return jsonToCSharpClass(parsed, "AutoGenerated");
    return JSON.stringify(parsed, null, 2);
  } catch (error) {
    return `转换失败：${error.message}`;
  }
}

function jsonToXml(value, nodeName = "root", level = 0) {
  const indent = "  ".repeat(level);
  const safeName = String(nodeName).replace(/[^A-Za-z0-9_-]/g, "_") || "item";
  if (Array.isArray(value)) {
    return value.map((item) => jsonToXml(item, safeName, level)).join("\n");
  }
  if (value && typeof value === "object") {
    const inner = Object.entries(value).map(([key, child]) => jsonToXml(child, key, level + 1)).join("\n");
    return `${indent}<${safeName}>\n${inner}\n${indent}</${safeName}>`;
  }
  return `${indent}<${safeName}>${escapeXml(value == null ? "" : value)}</${safeName}>`;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function xmlToJson(text) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(text || ""), "application/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) throw new Error(parseError.textContent.trim().slice(0, 160));
  const nodeToValue = (node) => {
    const children = Array.from(node.children);
    if (!children.length) return node.textContent || "";
    return children.reduce((acc, child) => {
      const value = nodeToValue(child);
      if (child.tagName in acc) {
        acc[child.tagName] = Array.isArray(acc[child.tagName]) ? [...acc[child.tagName], value] : [acc[child.tagName], value];
      } else {
        acc[child.tagName] = value;
      }
      return acc;
    }, {});
  };
  return { [doc.documentElement.tagName]: nodeToValue(doc.documentElement) };
}

function jsonToCsv(value) {
  const rows = Array.isArray(value) ? value : [value];
  if (!rows.every((row) => row && typeof row === "object" && !Array.isArray(row))) {
    throw new Error("JSON → CSV 需要对象或对象数组。");
  }
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const quote = (cell) => {
    const text = typeof cell === "object" && cell !== null ? JSON.stringify(cell) : String(cell ?? "");
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return [headers.join(","), ...rows.map((row) => headers.map((key) => quote(row[key])).join(","))].join("\n");
}

function csvToJson(text) {
  const rows = parseCsvRows(text);
  if (!rows.length) return [];
  const headers = rows[0].map((item) => item.trim());
  return rows.slice(1).filter((row) => row.some(Boolean)).map((row) => Object.fromEntries(headers.map((key, index) => [key, row[index] ?? ""])));
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = String(text || "");
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (char === '"' && quoted && input[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

function jsonToGoStruct(value, rootName) {
  const seen = new Map();
  const typeFor = (val, name) => {
    if (Array.isArray(val)) return `[]${val.length ? typeFor(val[0], name) : "interface{}"}`;
    if (!val || typeof val !== "object") {
      if (typeof val === "number") return Number.isInteger(val) ? "int" : "float64";
      if (typeof val === "boolean") return "bool";
      if (typeof val === "string") return "string";
      return "interface{}";
    }
    const structName = toPascalCase(name || "Item");
    if (!seen.has(structName)) {
      const fields = Object.entries(val).map(([key, child]) => {
        const fieldName = toPascalCase(key);
        return `  ${fieldName} ${typeFor(child, fieldName)} \`json:"${key}"\``;
      }).join("\n");
      seen.set(structName, `type ${structName} struct {\n${fields}\n}`);
    }
    return structName;
  };
  typeFor(value, rootName);
  return Array.from(seen.values()).join("\n\n");
}

function jsonToCSharpClass(value, rootName) {
  const seen = new Map();
  const typeFor = (val, name) => {
    if (Array.isArray(val)) return `List<${val.length ? typeFor(val[0], name) : "object"}>`;
    if (!val || typeof val !== "object") {
      if (typeof val === "number") return Number.isInteger(val) ? "int" : "double";
      if (typeof val === "boolean") return "bool";
      if (typeof val === "string") return "string";
      return "object";
    }
    const className = toPascalCase(name || "Item");
    if (!seen.has(className)) {
      const props = Object.entries(val).map(([key, child]) => `  public ${typeFor(child, key)} ${toPascalCase(key)} { get; set; }`).join("\n");
      seen.set(className, `public class ${className}\n{\n${props}\n}`);
    }
    return className;
  };
  typeFor(value, rootName);
  return "using System.Collections.Generic;\n\n" + Array.from(seen.values()).join("\n\n");
}

function toPascalCase(value) {
  const normalized = String(value || "Field").replace(/^[^A-Za-z_]+/, "");
  const name = normalized.split(/[^A-Za-z0-9]+/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join("");
  return name || "Field";
}

function handleSqlAction(action) {
  const sql = state.testTools.sql;
  if (action === "copy-output") {
    navigator.clipboard.writeText(sql.output || "");
    return;
  }
  sql.output = action === "minify" ? minifySql(sql.input, sql.uppercase) : formatSql(sql.input, sql.uppercase);
  renderTestTools();
}

function applySqlKeywordCase(text, uppercase) {
  if (!uppercase) return text;
  const keywords = ["select", "from", "where", "and", "or", "join", "left", "right", "inner", "outer", "on", "group by", "order by", "having", "limit", "offset", "insert", "into", "values", "update", "set", "delete", "create", "alter", "drop", "case", "when", "then", "else", "end", "as", "distinct", "union"];
  return keywords.reduce((sql, key) => sql.replace(new RegExp(`\\b${key.replace(" ", "\\s+")}\\b`, "gi"), key.toUpperCase()), text);
}

function minifySql(text, uppercase) {
  return applySqlKeywordCase(String(text || "").replace(/\s+/g, " ").trim(), uppercase);
}

function formatSql(text, uppercase) {
  let sql = minifySql(text, uppercase);
  const breaks = ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "OUTER JOIN", "JOIN", "UNION", "VALUES", "SET"];
  for (const keyword of breaks) {
    const pattern = new RegExp(`\\s+${keyword.replace(" ", "\\s+")}\\b`, "gi");
    sql = sql.replace(pattern, (match) => `\n${uppercase ? keyword : match.trim()}`);
  }
  sql = sql.replace(/,\s*/g, ",\n  ");
  return sql.trim();
}

function generatePasswords() {
  const pwd = state.testTools.password;
  const similar = new Set("Il1O0o");
  const pools = [
    pwd.lower ? "abcdefghijklmnopqrstuvwxyz" : "",
    pwd.upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
    pwd.numbers ? "0123456789" : "",
    pwd.symbols ? "!@#$%^&*()-_=+[]{};:,.?/|" : ""
  ].map((pool) => pwd.excludeSimilar ? [...pool].filter((char) => !similar.has(char)).join("") : pool).filter(Boolean);
  const all = pools.join("");
  if (!all) {
    pwd.output = ["请至少选择一种字符类型。"];
    renderTestTools();
    return;
  }
  const length = Math.min(128, Math.max(4, Number(pwd.length) || 16));
  const count = Math.min(50, Math.max(1, Number(pwd.count) || 5));
  pwd.output = Array.from({ length: count }, () => randomPassword(length, pools, all));
  renderTestTools();
}

function randomPassword(length, pools, all) {
  const chars = [];
  for (const pool of pools) chars.push(randomChar(pool));
  while (chars.length < length) chars.push(randomChar(all));
  return shuffleSecure(chars).join("");
}

function randomChar(pool) {
  const bytes = new Uint32Array(1);
  window.crypto.getRandomValues(bytes);
  return pool[bytes[0] % pool.length];
}

function shuffleSecure(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const bytes = new Uint32Array(1);
    window.crypto.getRandomValues(bytes);
    const target = bytes[0] % (index + 1);
    [items[index], items[target]] = [items[target], items[index]];
  }
  return items;
}

async function runCryptoTool() {
  const cryptoState = state.testTools.crypto;
  cryptoState.error = "";
  try {
    cryptoState.output = await transformCryptoText(cryptoState);
  } catch (error) {
    cryptoState.output = "";
    cryptoState.error = error.message;
  }
  renderTestTools();
}

async function transformCryptoText(options) {
  const input = String(options.input || "");
  const operation = options.algorithm === "sha-256" ? "digest" : options.operation;
  if (options.algorithm === "base64") return operation === "decrypt" ? bytesToText(base64ToBytes(input)) : bytesToBase64(textToBytes(input));
  if (options.algorithm === "url") return operation === "decrypt" ? decodeURIComponent(input) : encodeURIComponent(input);
  if (options.algorithm === "hex") return operation === "decrypt" ? bytesToText(hexToBytes(input)) : bytesToHex(textToBytes(input));
  if (options.algorithm === "xor") return xorTransform(input, options.key, operation);
  if (options.algorithm === "sha-256") return bytesToHex(new Uint8Array(await window.crypto.subtle.digest("SHA-256", textToBytes(input))));
  if (options.algorithm === "aes-cbc" || options.algorithm === "aes-gcm") return aesTransform(options, operation);
  return input;
}

function textToBytes(text) {
  return new TextEncoder().encode(String(text || ""));
}

function bytesToText(bytes) {
  return new TextDecoder().decode(bytes);
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(text) {
  const binary = atob(String(text || "").trim());
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(text) {
  const cleaned = String(text || "").replace(/\s+/g, "");
  if (cleaned.length % 2 !== 0) throw new Error("Hex 长度必须为偶数。");
  return Uint8Array.from(cleaned.match(/.{2}/g) || [], (part) => parseInt(part, 16));
}

function xorTransform(input, key, operation) {
  const keyBytes = textToBytes(key || "");
  if (!keyBytes.length) throw new Error("XOR 需要输入 Key。");
  const source = operation === "decrypt" ? base64ToBytes(input) : textToBytes(input);
  const result = source.map((byte, index) => byte ^ keyBytes[index % keyBytes.length]);
  return operation === "decrypt" ? bytesToText(result) : bytesToBase64(result);
}

async function aesTransform(options, operation) {
  const isGcm = options.algorithm === "aes-gcm";
  const keyDigest = await window.crypto.subtle.digest("SHA-256", textToBytes(options.key || ""));
  const key = await window.crypto.subtle.importKey("raw", keyDigest, { name: isGcm ? "AES-GCM" : "AES-CBC" }, false, [operation === "decrypt" ? "decrypt" : "encrypt"]);
  const iv = normalizeIv(options.iv, isGcm ? 12 : 16);
  const algorithm = isGcm ? { name: "AES-GCM", iv } : { name: "AES-CBC", iv };
  const data = operation === "decrypt" ? base64ToBytes(options.input) : textToBytes(options.input);
  const result = await window.crypto.subtle[operation === "decrypt" ? "decrypt" : "encrypt"](algorithm, key, data);
  return operation === "decrypt" ? bytesToText(new Uint8Array(result)) : bytesToBase64(new Uint8Array(result));
}

function normalizeIv(value, length) {
  const input = textToBytes(value || "");
  const iv = new Uint8Array(length);
  iv.set(input.slice(0, length));
  return iv;
}

function renderOpsTools() {
  if (!els.opstoolsApp) return;
  const active = state.opsTools.active || "dashboard";
  const tools = opsTools.map((tool) => {
    if (isLinuxPlatform() && tool.id === "sandboxLogs") {
      return { ...tool, tag: t("windowsOnly"), desc: t("linuxSandboxUnavailable"), disabled: true };
    }
    return tool;
  });
  const searchValue = active === "linux" ? state.opsTools.linux.search : active === "helm" ? "" : state.opsTools.search;
  const title = active === "linux" ? "Linux 常见命令" : active === "helm" ? "Helm Chart 生成器" : "OpstTools";
  const searchPlaceholder = active === "linux" ? "搜索 Linux 命令、参数或示例..." : active === "helm" ? "修改表单后实时生成 Helm Chart..." : "搜索运维工具...";
  els.opstoolsApp.innerHTML = `
    <aside class="suite-sidebar">
      <div class="suite-brand">
        <div class="suite-mark">OT</div>
        <div><strong>OpstTools</strong><span>运维排障工具箱</span></div>
      </div>
      <nav class="suite-nav">
        <button class="suite-nav-btn ${active === "dashboard" ? "active" : ""}" data-ops-tool="dashboard">${suiteIcon("dashboard")} 首页</button>
        ${tools.map((tool) => `<button class="suite-nav-btn ${active === tool.id ? "active" : ""} ${tool.disabled ? "disabled" : ""}" ${tool.disabled ? "disabled" : `data-ops-tool="${tool.id}"`}>${suiteIcon(tool.icon)} ${escapeHtml(tool.title)}</button>`).join("")}
      </nav>
      <div class="suite-status"><strong>运维套件</strong><span>日志 / 解密 / Linux / Helm</span></div>
    </aside>
    <main class="suite-main">
      <header class="suite-topbar">
        <div class="suite-search-wrap">
          <input id="opsToolsSearch" class="suite-search" value="${escapeAttr(searchValue)}" placeholder="${searchPlaceholder}" ${active === "helm" ? "readonly" : ""} />
        </div>
        ${active !== "dashboard" ? `<button class="suite-back-btn" data-ops-tool="dashboard">${suiteIcon("back")} ${t("backToOpsTools")}</button>` : `<span></span>`}
        <span class="suite-pill">${escapeHtml(title)}</span>
      </header>
      <div class="suite-content">
        ${active === "linux" ? renderLinuxCommands() : active === "helm" ? renderHelmGenerator() : renderOpsDashboard(title, tools)}
      </div>
    </main>
  `;
}

function renderOpsDashboard(_title = "OpstTools", tools = opsTools) {
  const query = state.opsTools.search.trim().toLowerCase();
  const visibleTools = tools.filter((tool) => !query || `${tool.title} ${tool.tag} ${tool.desc}`.toLowerCase().includes(query));
  return `
    <section class="suite-hero">
      <div class="suite-hero-title">
        <div class="suite-mark">OT</div>
        <div><h1>OpstTools</h1><p>把排障、解密和 Linux 命令速查放在同一个运维入口。</p></div>
      </div>
      <div class="suite-stat-grid">
        <div class="suite-stat"><span>内置模块</span><strong>${tools.length}</strong></div>
        <div class="suite-stat"><span>Linux 命令</span><strong>${linuxCommands.length}</strong></div>
        <div class="suite-stat"><span>支持包管理</span><strong>yum / apt</strong></div>
      </div>
    </section>
    <div class="suite-dashboard-grid">
      <section>
        <div class="suite-section-title">
          <h3>常用工具</h3>
          <span>共 ${visibleTools.length} 个工具</span>
        </div>
        <div class="suite-grid">
          ${visibleTools.map((tool) => renderSuiteToolCard(tool, `data-ops-tool="${tool.id}"`)).join("") || `<div class="suite-empty">没有匹配的运维工具。</div>`}
        </div>
      </section>
      <aside class="suite-side-stack">
        <section class="suite-panel">
          <h3>快捷入口</h3>
          <ul class="suite-quick-list">
            ${tools.map((tool) => `<li><button ${tool.disabled ? "disabled" : `data-ops-tool="${tool.id}"`}>${suiteIcon(tool.icon)} ${escapeHtml(tool.title)}</button></li>`).join("")}
          </ul>
        </section>
      </aside>
    </div>
  `;
}

function safeK8sName(value, fallback = "my-app") {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 53)
    .replace(/-+$/g, "");
  return normalized || fallback;
}

function parseKeyValueLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const index = line.indexOf("=");
      if (index < 0) return { name: safeK8sName(line, "KEY").toUpperCase().replace(/-/g, "_"), value: "" };
      return {
        name: line.slice(0, index).trim().replace(/[^A-Za-z0-9_]/g, "_").toUpperCase() || "KEY",
        value: line.slice(index + 1).trim()
      };
    });
}

function yamlValue(value) {
  const text = String(value ?? "");
  if (!text) return '""';
  if (/^(true|false|null)$/i.test(text)) return JSON.stringify(text);
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return JSON.stringify(text);
  if (/^[A-Za-z0-9._/@:-]+$/.test(text)) return text;
  return JSON.stringify(text);
}

function yamlPairList(items, emptyIndent = "[]") {
  if (!items.length) return emptyIndent;
  return items.map((item) => `  - name: ${item.name}\n    value: ${JSON.stringify(item.value)}`).join("\n");
}

function yamlNestedPairList(items) {
  if (!items.length) return "    []";
  return yamlPairList(items).replace(/^/gm, "  ");
}

function helmEnvValuesYaml(name, profile) {
  return `# ${name} environment overrides
namespace: ${yamlValue(profile.namespace || name)}
replicaCount: ${Number(profile.replicas) || 1}

image:
  tag: ${JSON.stringify(String(profile.imageTag || ""))}

ingress:
  host: ${yamlValue(profile.ingressHost || `${name}.example.com`)}
`;
}

function addHelmEnvironmentFiles(files, helm) {
  if (!helm.multiEnvEnabled) return files;
  for (const [name, profile] of Object.entries(helm.envProfiles || {})) {
    files[`values-${name}.yaml`] = helmEnvValuesYaml(name, profile);
  }
  return files;
}

function helmValuesYaml(helm) {
  const env = parseKeyValueLines(helm.envText);
  const secret = parseKeyValueLines(helm.secretText);
  const imagePullSecrets = String(helm.imagePullSecrets || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return `replicaCount: ${Number(helm.replicas) || 1}

nameOverride: ""
fullnameOverride: ""
namespace: ${yamlValue(helm.namespace)}

image:
  repository: ${yamlValue(helm.imageRepository)}
  tag: ${JSON.stringify(String(helm.imageTag || ""))}
  pullPolicy: ${yamlValue(helm.pullPolicy)}

imagePullSecrets:${imagePullSecrets.length ? `\n${imagePullSecrets.map((item) => `  - name: ${item}`).join("\n")}` : " []"}

containerPort: ${Number(helm.containerPort) || 80}

service:
  enabled: ${Boolean(helm.serviceEnabled)}
  type: ${yamlValue(helm.serviceType)}
  port: ${Number(helm.servicePort) || 80}

ingress:
  enabled: ${Boolean(helm.ingressEnabled)}
  className: ${JSON.stringify(String(helm.ingressClassName || ""))}
  host: ${yamlValue(helm.ingressHost)}
  path: ${yamlValue(helm.ingressPath || "/")}
  tls: ${Boolean(helm.ingressTls)}

env:${env.length ? `\n${yamlPairList(env)}` : " []"}

configMap:
  enabled: ${Boolean(helm.configMapEnabled)}
  data:
${yamlNestedPairList(env)}

secret:
  enabled: ${Boolean(helm.secretEnabled)}
  stringData:
${yamlNestedPairList(secret)}

resources:
  enabled: ${Boolean(helm.resourcesEnabled)}
  requests:
    cpu: ${yamlValue(helm.cpuRequest)}
    memory: ${yamlValue(helm.memoryRequest)}
  limits:
    cpu: ${yamlValue(helm.cpuLimit)}
    memory: ${yamlValue(helm.memoryLimit)}

probes:
  enabled: ${Boolean(helm.probesEnabled)}
  path: ${yamlValue(helm.probePath || "/")}

autoscaling:
  enabled: ${Boolean(helm.hpaEnabled)}
  minReplicas: ${Number(helm.minReplicas) || 1}
  maxReplicas: ${Number(helm.maxReplicas) || 5}
  targetCPUUtilizationPercentage: ${Number(helm.cpuTarget) || 70}
`;
}

function helmChartFiles() {
  const helm = state.opsTools.helm;
  if (helm.templateMode === "simple") return helmSimpleChartFiles(helm);
  const chartName = safeK8sName(helm.chartName);
  const releaseName = `{{ include "${chartName}.fullname" . }}`;
  const labels = `{{- include "${chartName}.labels" . | nindent 4 }}`;
  const selectorLabels = `{{- include "${chartName}.selectorLabels" . | nindent 6 }}`;
  const podLabels = `{{- include "${chartName}.selectorLabels" . | nindent 8 }}`;
  const files = {
    "Chart.yaml": `apiVersion: v2
name: ${chartName}
description: ${yamlValue(helm.description || "A Helm chart for Kubernetes")}
type: application
version: ${helm.chartVersion || "0.1.0"}
appVersion: ${JSON.stringify(String(helm.appVersion || "1.0.0"))}
`,
    "values.yaml": helmValuesYaml(helm),
    "templates/_helpers.tpl": `{{/*
Expand the name of the chart.
*/}}
{{- define "${chartName}.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "${chartName}.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name (include "${chartName}.name" .) | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}

{{/*
Common labels.
*/}}
{{- define "${chartName}.labels" -}}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version | replace "+" "_" }}
{{ include "${chartName}.selectorLabels" . }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
Selector labels.
*/}}
{{- define "${chartName}.selectorLabels" -}}
app.kubernetes.io/name: {{ include "${chartName}.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}
`,
    "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
spec:
  {{- if not .Values.autoscaling.enabled }}
  replicas: {{ .Values.replicaCount }}
  {{- end }}
  selector:
    matchLabels:
${selectorLabels}
  template:
    metadata:
      labels:
${podLabels}
    spec:
      {{- with .Values.imagePullSecrets }}
      imagePullSecrets:
        {{- toYaml . | nindent 8 }}
      {{- end }}
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          imagePullPolicy: {{ .Values.image.pullPolicy }}
          ports:
            - name: http
              containerPort: {{ .Values.containerPort }}
              protocol: TCP
          {{- if .Values.env }}
          env:
            {{- toYaml .Values.env | nindent 12 }}
          {{- end }}
          {{- if or .Values.configMap.enabled .Values.secret.enabled }}
          envFrom:
            {{- if .Values.configMap.enabled }}
            - configMapRef:
                name: ${releaseName}
            {{- end }}
            {{- if .Values.secret.enabled }}
            - secretRef:
                name: ${releaseName}
            {{- end }}
          {{- end }}
          {{- if .Values.resources.enabled }}
          resources:
            requests:
              {{- toYaml .Values.resources.requests | nindent 14 }}
            limits:
              {{- toYaml .Values.resources.limits | nindent 14 }}
          {{- end }}
          {{- if .Values.probes.enabled }}
          readinessProbe:
            httpGet:
              path: {{ .Values.probes.path }}
              port: http
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: {{ .Values.probes.path }}
              port: http
            initialDelaySeconds: 15
            periodSeconds: 20
          {{- end }}
`,
    "templates/service.yaml": `{{- if .Values.service.enabled }}
apiVersion: v1
kind: Service
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
spec:
  type: {{ .Values.service.type }}
  ports:
    - port: {{ .Values.service.port }}
      targetPort: http
      protocol: TCP
      name: http
  selector:
    {{- include "${chartName}.selectorLabels" . | nindent 4 }}
{{- end }}
`,
    "templates/ingress.yaml": `{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
spec:
  {{- if .Values.ingress.className }}
  ingressClassName: {{ .Values.ingress.className }}
  {{- end }}
  {{- if .Values.ingress.tls }}
  tls:
    - hosts:
        - {{ .Values.ingress.host }}
      secretName: {{ include "${chartName}.fullname" . }}-tls
  {{- end }}
  rules:
    - host: {{ .Values.ingress.host }}
      http:
        paths:
          - path: {{ .Values.ingress.path }}
            pathType: Prefix
            backend:
              service:
                name: ${releaseName}
                port:
                  number: {{ .Values.service.port }}
{{- end }}
`,
    "templates/configmap.yaml": `{{- if .Values.configMap.enabled }}
apiVersion: v1
kind: ConfigMap
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
data:
{{- range .Values.configMap.data }}
  {{ .name }}: {{ .value | quote }}
{{- end }}
{{- end }}
`,
    "templates/secret.yaml": `{{- if .Values.secret.enabled }}
apiVersion: v1
kind: Secret
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
type: Opaque
stringData:
{{- range .Values.secret.stringData }}
  {{ .name }}: {{ .value | quote }}
{{- end }}
{{- end }}
`,
    "templates/hpa.yaml": `{{- if .Values.autoscaling.enabled }}
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ${releaseName}
  minReplicas: {{ .Values.autoscaling.minReplicas }}
  maxReplicas: {{ .Values.autoscaling.maxReplicas }}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: {{ .Values.autoscaling.targetCPUUtilizationPercentage }}
{{- end }}
`,
    "templates/NOTES.txt": `1. Get the application URL:
{{- if .Values.ingress.enabled }}
  https://{{ .Values.ingress.host }}{{ .Values.ingress.path }}
{{- else if eq .Values.service.type "NodePort" }}
  kubectl get svc -n {{ .Values.namespace }} ${releaseName}
{{- else }}
  kubectl port-forward -n {{ .Values.namespace }} svc/${releaseName} 8080:{{ .Values.service.port }}
{{- end }}
`
  };
  if (helm.templateMode === "advanced") {
    files["templates/pdb.yaml"] = `{{- if gt (int .Values.replicaCount) 1 }}
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: ${releaseName}
  namespace: {{ .Values.namespace }}
  labels:
${labels}
spec:
  minAvailable: 1
  selector:
    matchLabels:
${selectorLabels}
{{- end }}
`;
  }
  addHelmEnvironmentFiles(files, helm);
  return files;
}

function helmSimpleChartFiles(helm) {
  const chartName = safeK8sName(helm.chartName);
  const env = parseKeyValueLines(helm.envText);
  const secret = parseKeyValueLines(helm.secretText);
  const labels = `app.kubernetes.io/name: ${chartName}
app.kubernetes.io/instance: ${chartName}`;
  const files = {
    "Chart.yaml": `apiVersion: v2
name: ${chartName}
description: ${yamlValue(helm.description || "A Helm chart for Kubernetes")}
type: application
version: ${helm.chartVersion || "0.1.0"}
appVersion: ${JSON.stringify(String(helm.appVersion || "1.0.0"))}
`,
    "values.yaml": helmValuesYaml(helm),
    "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
  labels:
    ${labels.replace(/\n/g, "\n    ")}
spec:
  replicas: ${Number(helm.replicas) || 1}
  selector:
    matchLabels:
      app.kubernetes.io/name: ${chartName}
  template:
    metadata:
      labels:
        app.kubernetes.io/name: ${chartName}
    spec:
      containers:
        - name: ${chartName}
          image: "${helm.imageRepository}:${helm.imageTag}"
          imagePullPolicy: ${helm.pullPolicy}
          ports:
            - containerPort: ${Number(helm.containerPort) || 80}
${env.length ? `          env:\n${env.map((item) => `            - name: ${item.name}\n              value: ${JSON.stringify(item.value)}`).join("\n")}\n` : ""}${helm.resourcesEnabled ? `          resources:
            requests:
              cpu: ${yamlValue(helm.cpuRequest)}
              memory: ${yamlValue(helm.memoryRequest)}
            limits:
              cpu: ${yamlValue(helm.cpuLimit)}
              memory: ${yamlValue(helm.memoryLimit)}
` : ""}${helm.probesEnabled ? `          readinessProbe:
            httpGet:
              path: ${yamlValue(helm.probePath || "/")}
              port: ${Number(helm.containerPort) || 80}
          livenessProbe:
            httpGet:
              path: ${yamlValue(helm.probePath || "/")}
              port: ${Number(helm.containerPort) || 80}
` : ""}`,
    "templates/service.yaml": helm.serviceEnabled ? `apiVersion: v1
kind: Service
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
spec:
  type: ${helm.serviceType}
  selector:
    app.kubernetes.io/name: ${chartName}
  ports:
    - name: http
      port: ${Number(helm.servicePort) || 80}
      targetPort: ${Number(helm.containerPort) || 80}
` : "# Service disabled\n",
    "templates/ingress.yaml": helm.ingressEnabled ? `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
spec:
  ingressClassName: ${yamlValue(helm.ingressClassName)}
  rules:
    - host: ${yamlValue(helm.ingressHost)}
      http:
        paths:
          - path: ${yamlValue(helm.ingressPath || "/")}
            pathType: Prefix
            backend:
              service:
                name: ${chartName}
                port:
                  number: ${Number(helm.servicePort) || 80}
` : "# Ingress disabled\n"
  };
  if (helm.configMapEnabled) {
    files["templates/configmap.yaml"] = `apiVersion: v1
kind: ConfigMap
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
data:
${env.map((item) => `  ${item.name}: ${JSON.stringify(item.value)}`).join("\n") || "  PLACEHOLDER: \"\"" }
`;
  }
  if (helm.secretEnabled) {
    files["templates/secret.yaml"] = `apiVersion: v1
kind: Secret
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
type: Opaque
stringData:
${secret.map((item) => `  ${item.name}: ${JSON.stringify(item.value)}`).join("\n") || "  PASSWORD: \"change-me\"" }
`;
  }
  if (helm.hpaEnabled) {
    files["templates/hpa.yaml"] = `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ${chartName}
  namespace: ${yamlValue(helm.namespace)}
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ${chartName}
  minReplicas: ${Number(helm.minReplicas) || 1}
  maxReplicas: ${Number(helm.maxReplicas) || 5}
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: ${Number(helm.cpuTarget) || 70}
`;
  }
  return files;
}

function renderHelmGenerator() {
  const helm = state.opsTools.helm;
  const files = helmChartFiles();
  if (!files[helm.selectedFile]) helm.selectedFile = Object.keys(files)[0];
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("helm")}</div>
      <div><h2>Helm Chart 生成器</h2><p>支持导入 YAML、生成多环境 values，并调用本机 helm 做 lint/template/package。</p></div>
    </div>
    <div class="helm-workbench">
      <section class="suite-panel helm-form-panel">
        ${renderHelmOpsPanel(helm)}
        <div class="helm-form-section">
          <h3>基础信息</h3>
          <div class="helm-field-grid">
            ${helmInput("chartName", "Chart 名称", helm.chartName)}
            ${helmInput("namespace", "命名空间", helm.namespace)}
            ${helmInput("chartVersion", "Chart 版本", helm.chartVersion)}
            ${helmInput("appVersion", "App 版本", helm.appVersion)}
            ${helmInput("description", "描述", helm.description, "wide")}
          </div>
        </div>
        <div class="helm-form-section">
          <h3>镜像与工作负载</h3>
          <div class="helm-field-grid">
            ${helmInput("imageRepository", "镜像地址", helm.imageRepository)}
            ${helmInput("imageTag", "镜像 Tag", helm.imageTag)}
            ${helmSelect("pullPolicy", "拉取策略", helm.pullPolicy, ["IfNotPresent", "Always", "Never"])}
            ${helmInput("imagePullSecrets", "镜像凭据", helm.imagePullSecrets, "", "多个用英文逗号分隔")}
            ${helmInput("replicas", "副本数", helm.replicas, "", "", "number")}
            ${helmInput("containerPort", "容器端口", helm.containerPort, "", "", "number")}
          </div>
        </div>
        <div class="helm-form-section">
          <h3>Service 与 Ingress</h3>
          <div class="helm-toggle-row">
            ${helmToggle("serviceEnabled", "生成 Service", helm.serviceEnabled)}
            ${helmToggle("ingressEnabled", "生成 Ingress", helm.ingressEnabled)}
            ${helmToggle("ingressTls", "Ingress TLS", helm.ingressTls)}
          </div>
          <div class="helm-field-grid">
            ${helmSelect("serviceType", "Service 类型", helm.serviceType, ["ClusterIP", "NodePort", "LoadBalancer"])}
            ${helmInput("servicePort", "Service 端口", helm.servicePort, "", "", "number")}
            ${helmInput("ingressClassName", "Ingress Class", helm.ingressClassName)}
            ${helmInput("ingressHost", "Ingress 域名", helm.ingressHost)}
            ${helmInput("ingressPath", "Ingress 路径", helm.ingressPath)}
          </div>
        </div>
        <div class="helm-form-section">
          <h3>配置、安全与弹性</h3>
          <div class="helm-toggle-row">
            ${helmToggle("configMapEnabled", "生成 ConfigMap", helm.configMapEnabled)}
            ${helmToggle("secretEnabled", "生成 Secret", helm.secretEnabled)}
            ${helmToggle("resourcesEnabled", "资源限制", helm.resourcesEnabled)}
            ${helmToggle("probesEnabled", "健康检查", helm.probesEnabled)}
            ${helmToggle("hpaEnabled", "HPA", helm.hpaEnabled)}
          </div>
          <div class="helm-field-grid">
            ${helmTextarea("envText", "环境变量 / ConfigMap", helm.envText, "KEY=value，每行一个")}
            ${helmTextarea("secretText", "Secret 数据", helm.secretText, "KEY=value，每行一个")}
            ${helmInput("cpuRequest", "CPU Request", helm.cpuRequest)}
            ${helmInput("memoryRequest", "Memory Request", helm.memoryRequest)}
            ${helmInput("cpuLimit", "CPU Limit", helm.cpuLimit)}
            ${helmInput("memoryLimit", "Memory Limit", helm.memoryLimit)}
            ${helmInput("probePath", "探针路径", helm.probePath)}
            ${helmInput("minReplicas", "HPA 最小副本", helm.minReplicas, "", "", "number")}
            ${helmInput("maxReplicas", "HPA 最大副本", helm.maxReplicas, "", "", "number")}
            ${helmInput("cpuTarget", "HPA CPU 目标%", helm.cpuTarget, "", "", "number")}
          </div>
        </div>
      </section>
      <section class="helm-output-panel">
        <div class="suite-panel helm-files-panel">
          <div class="helm-output-header">
            <div><h3>Chart 文件</h3><span>${Object.keys(files).length} 个文件，纯前端实时生成</span></div>
            <div class="helm-action-row">
              <button class="secondary compact" data-helm-action="copy">复制当前文件</button>
              <button class="primary compact" data-helm-action="download">下载当前文件</button>
            </div>
          </div>
          <div class="helm-file-list">
            ${Object.keys(files).map((file) => `<button class="helm-file-btn ${helm.selectedFile === file ? "active" : ""}" data-helm-file="${escapeAttr(file)}">${escapeHtml(file)}</button>`).join("")}
          </div>
        </div>
        <pre class="helm-preview" id="helmPreview">${escapeHtml(files[helm.selectedFile] || "")}</pre>
      </section>
    </div>
  `;
}

function helmInput(field, label, value, className = "", hint = "", type = "text") {
  return `
    <label class="helm-field ${className}">
      <span>${label}</span>
      <input type="${type}" data-helm-field="${field}" value="${escapeAttr(value)}" ${type === "number" ? "min=\"0\"" : ""} />
      ${hint ? `<em>${escapeHtml(hint)}</em>` : ""}
    </label>
  `;
}

function renderHelmOpsPanel(helm) {
  const envNames = Object.keys(helm.envProfiles || {});
  const activeEnv = helm.activeEnv || envNames[0] || "dev";
  const profile = helm.envProfiles?.[activeEnv] || {};
  const envControls = helm.multiEnvEnabled ? `
        <label class="helm-field">
          <span>环境配置</span>
          <select data-helm-env-select>
            ${envNames.map((name) => `<option value="${name}" ${activeEnv === name ? "selected" : ""}>${name}</option>`).join("")}
          </select>
        </label>
        ${helmEnvInput("namespace", "环境命名空间", profile.namespace)}
        ${helmEnvInput("imageTag", "环境镜像 Tag", profile.imageTag)}
        ${helmEnvInput("replicas", "环境副本数", profile.replicas, "number")}
        ${helmEnvInput("ingressHost", "环境域名", profile.ingressHost, "text", "wide")}
  ` : `<div class="helm-info-line wide">多环境 values 已关闭，helm lint/template 将只使用默认 values.yaml。</div>`;
  return `
    <div class="helm-form-section">
      <h3>第二期能力</h3>
      <div class="helm-toolbar">
        <button class="secondary compact" data-helm-action="import-yaml">导入已有 YAML</button>
        <button class="secondary compact" data-helm-action="lint">helm lint</button>
        <button class="secondary compact" data-helm-action="template">helm template</button>
        <button class="primary compact" data-helm-action="package">helm package</button>
      </div>
      <div class="helm-field-grid">
        <label class="helm-field">
          <span>模板变量化程度</span>
          <select data-helm-field="templateMode">
            <option value="simple" ${helm.templateMode === "simple" ? "selected" : ""}>低：直接 YAML，少量变量</option>
            <option value="standard" ${helm.templateMode === "standard" ? "selected" : ""}>中：标准 Helm values</option>
            <option value="advanced" ${helm.templateMode === "advanced" ? "selected" : ""}>高：标准模板 + PDB</option>
          </select>
        </label>
        <label class="helm-toggle helm-wide-toggle">
          <input type="checkbox" data-helm-field="multiEnvEnabled" ${helm.multiEnvEnabled ? "checked" : ""} />
          <span>生成 values-dev/test/prod.yaml</span>
        </label>
        ${envControls}
      </div>
      ${helm.importedYamlPath ? `<div class="helm-info-line">已导入：${escapeHtml(helm.importedYamlPath)}</div>` : ""}
      ${renderHelmValidationResult(helm.validationResult)}
    </div>
  `;
}

function helmEnvInput(field, label, value, type = "text", className = "") {
  return `
    <label class="helm-field ${className}">
      <span>${label}</span>
      <input type="${type}" data-helm-env-field="${field}" value="${escapeAttr(value ?? "")}" ${type === "number" ? "min=\"0\"" : ""} />
    </label>
  `;
}

function renderHelmValidationResult(result) {
  if (!result) return "";
  const status = result.loading ? "运行中" : result.ok ? "通过" : "失败";
  const output = result.output || result.message || "";
  const errorHints = result.errorHints || extractHelmErrorHints(output);
  return `
    <div class="helm-validation ${result.ok ? "ok" : result.loading ? "loading" : "error"}">
      <div><strong>${escapeHtml(result.title || "Helm 校验")}</strong><span>${escapeHtml(status)}</span></div>
      ${result.command ? `<code>${escapeHtml(result.command)}</code>` : ""}
      ${errorHints.length ? `<div class="helm-error-list"><strong>错误定位</strong>${errorHints.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}</div>` : ""}
      ${output ? `<pre>${escapeHtml(output)}</pre>` : ""}
      ${result.packageFiles?.length ? `<p>产物：${result.packageFiles.map((file) => escapeHtml(file)).join("，")}</p>` : ""}
    </div>
  `;
}

function extractHelmErrorHints(output) {
  return String(output || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /(^Error:|\[ERROR\]|\berror\b|templates\/|\.ya?ml:\d+)/i.test(line))
    .slice(0, 6);
}

function helmTextarea(field, label, value, hint = "") {
  return `
    <label class="helm-field wide">
      <span>${label}</span>
      <textarea data-helm-field="${field}" spellcheck="false" placeholder="${escapeAttr(hint)}">${escapeHtml(value)}</textarea>
      ${hint ? `<em>${escapeHtml(hint)}</em>` : ""}
    </label>
  `;
}

function helmSelect(field, label, value, options) {
  return `
    <label class="helm-field">
      <span>${label}</span>
      <select data-helm-field="${field}">
        ${options.map((option) => `<option value="${escapeAttr(option)}" ${value === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}
      </select>
    </label>
  `;
}

function helmToggle(field, label, checked) {
  return `
    <label class="helm-toggle">
      <input type="checkbox" data-helm-field="${field}" ${checked ? "checked" : ""} />
      <span>${label}</span>
    </label>
  `;
}

function updateHelmOutputDom() {
  const files = helmChartFiles();
  const helm = state.opsTools.helm;
  if (!files[helm.selectedFile]) helm.selectedFile = Object.keys(files)[0];
  const preview = document.querySelector("#helmPreview");
  if (preview) preview.textContent = files[helm.selectedFile] || "";
  document.querySelectorAll(".helm-file-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.helmFile === helm.selectedFile);
  });
}

function updateHelmStateFromField(field) {
  const key = field.dataset.helmField;
  if (!key || !(key in state.opsTools.helm)) return;
  if (field.type === "checkbox") {
    state.opsTools.helm[key] = field.checked;
    return;
  }
  state.opsTools.helm[key] = field.value;
}

function updateHelmEnvProfileFromField(field) {
  const key = field.dataset.helmEnvField;
  const helm = state.opsTools.helm;
  const envName = helm.activeEnv || "dev";
  helm.envProfiles = helm.envProfiles || {};
  helm.envProfiles[envName] = helm.envProfiles[envName] || {};
  helm.envProfiles[envName][key] = field.value;
}

function firstYamlMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

function importKubernetesYaml(text, sourcePath = "") {
  const helm = state.opsTools.helm;
  const image = firstYamlMatch(text, [/\bimage:\s*["']?([^"'\s]+)["']?/i]);
  if (image) {
    const slashIndex = image.lastIndexOf("/");
    const colonIndex = image.lastIndexOf(":");
    if (colonIndex > slashIndex) {
      helm.imageRepository = image.slice(0, colonIndex);
      helm.imageTag = image.slice(colonIndex + 1);
    } else {
      helm.imageRepository = image;
    }
  }
  const name = firstYamlMatch(text, [/metadata:\s*\n(?:\s+[^\n]+\n){0,6}\s+name:\s*([^\n]+)/i]);
  const fallbackName = firstYamlMatch(text, [/\n\s*name:\s*([a-z0-9.-]+)/i]);
  helm.chartName = safeK8sName(name || fallbackName || helm.chartName);
  helm.namespace = firstYamlMatch(text, [/\n\s*namespace:\s*([^\n]+)/i]) || helm.namespace;
  helm.replicas = firstYamlMatch(text, [/\n\s*replicas:\s*(\d+)/i]) || helm.replicas;
  helm.containerPort = firstYamlMatch(text, [/\n\s*containerPort:\s*(\d+)/i]) || helm.containerPort;
  helm.servicePort = firstYamlMatch(text, [/\n\s*port:\s*(\d+)/i]) || helm.servicePort;
  helm.serviceType = firstYamlMatch(text, [/\n\s*type:\s*(ClusterIP|NodePort|LoadBalancer)/i]) || helm.serviceType;
  const host = firstYamlMatch(text, [/\n\s*host:\s*([^\n]+)/i]);
  if (host) {
    helm.ingressEnabled = true;
    helm.ingressHost = host;
  }
  const ingressPath = firstYamlMatch(text, [/\n\s*path:\s*([^\n]+)/i]);
  if (ingressPath) helm.ingressPath = ingressPath;
  const envPairs = Array.from(text.matchAll(/-\s*name:\s*([A-Za-z_][A-Za-z0-9_]*)\s*\n\s*value:\s*["']?([^"'\n]+)["']?/g))
    .map((match) => `${match[1]}=${match[2]}`);
  if (envPairs.length) helm.envText = envPairs.join("\n");
  helm.importedYamlPath = sourcePath;
  helm.importedYamlText = text;
  helm.validationResult = { ok: true, title: "YAML 导入", message: "已按常见字段提取镜像、副本、端口、Ingress 和环境变量，可继续微调后生成 Chart。" };
}

async function importHelmYaml() {
  const result = await api.selectHelmYaml();
  if (handleLicenseRequired(result)) return;
  if (!result?.ok || result.canceled) return;
  importKubernetesYaml(result.text || "", result.path || result.name || "");
  renderOpsTools();
}

async function runHelmLocalCommand(command) {
  const helm = state.opsTools.helm;
  helm.validationResult = { loading: true, title: `helm ${command}`, message: "正在调用本机 helm..." };
  renderOpsTools();
  const valuesFile = helm.multiEnvEnabled && helm.activeEnv ? `values-${helm.activeEnv}.yaml` : "values.yaml";
  const result = await api.runHelmCommand({
    command,
    releaseName: safeK8sName(helm.chartName),
    valuesFile,
    files: helmChartFiles()
  });
  if (handleLicenseRequired(result)) return;
  helm.validationResult = {
    ok: Boolean(result.ok),
    title: `helm ${command}`,
    command: result.command || "",
    output: result.output || result.message || "",
    packageFiles: result.packageFiles || []
  };
  renderOpsTools();
}

function renderLinuxCommands() {
  const linux = state.opsTools.linux;
  const pageSizeOptions = [5, 10, 20, 50];
  linux.pageSize = pageSizeOptions.includes(Number(linux.pageSize)) ? Number(linux.pageSize) : 10;
  const rows = filteredLinuxCommands();
  const letters = ["全部", ...new Set(rows.map((item) => item.name[0].toUpperCase()))];
  if (!letters.includes(linux.letter)) linux.letter = "全部";
  const pages = Math.max(1, Math.ceil(rows.length / linux.pageSize));
  linux.page = Math.min(Math.max(1, linux.page), pages);
  const pageRows = rows.slice((linux.page - 1) * linux.pageSize, linux.page * linux.pageSize);
  const selectedTypes = new Set(linux.types || []);

  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("linux")}</div>
      <div><h2>Linux 常见命令</h2><p>支持类型筛选、搜索、右侧首字母跳转、分页和命令详情。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="suite-section-title compact">
        <h3>命令类型</h3>
        <span>可单选或多选</span>
      </div>
      <div class="suite-chip-row">
        <button class="suite-chip ${selectedTypes.size === 0 ? "active" : ""}" data-linux-type="全部">全部</button>
        ${linuxCommandTypes.map((type) => `<button class="suite-chip ${selectedTypes.has(type) ? "active" : ""}" data-linux-type="${escapeAttr(type)}">${escapeHtml(type)}</button>`).join("")}
      </div>
    </section>
    <div class="linux-command-shell">
      <section class="suite-panel">
        <div class="suite-table-header">
          <div>
            <h3>命令列表 <span>${rows.length} 条</span></h3>
            <span>筛选后按首字母排序，右侧字母用于快速跳转</span>
          </div>
          <label class="suite-page-size">
            <span>${t("pageSizeLabel")}</span>
            <select data-linux-page-size>
              ${pageSizeOptions.map((size) => `<option value="${size}" ${linux.pageSize === size ? "selected" : ""}>${size}</option>`).join("")}
            </select>
            <span>${t("itemsUnit")}</span>
          </label>
        </div>
        <div class="linux-command-grid">
          ${pageRows.map(renderLinuxCommandCard).join("") || `<div class="suite-empty">没有匹配的命令。</div>`}
        </div>
        <div class="suite-pagination">
          <button class="secondary compact" data-linux-page="${linux.page - 1}" ${linux.page <= 1 ? "disabled" : ""}>上一页</button>
          <span>${linux.page} / ${pages}</span>
          <button class="secondary compact" data-linux-page="${linux.page + 1}" ${linux.page >= pages ? "disabled" : ""}>下一页</button>
        </div>
      </section>
      <aside class="linux-letter-rail" aria-label="Linux 命令首字母跳转">
        ${letters.map((letter) => `<button class="${linux.letter === letter ? "active" : ""}" data-linux-letter="${letter}">${letter}</button>`).join("")}
      </aside>
    </div>
  `;
}

function filteredLinuxCommands() {
  const linux = state.opsTools.linux;
  const query = linux.search.trim().toLowerCase();
  const selectedTypes = new Set(linux.types || []);
  return linuxCommands.filter((item) => {
    const byType = selectedTypes.size === 0 || selectedTypes.has(item.type);
    const haystack = `${item.name} ${item.summary} ${item.type} ${item.category} ${item.package} ${item.params.join(" ")} ${item.examples.join(" ")} ${item.install.yum} ${item.install.apt}`.toLowerCase();
    return byType && (!query || haystack.includes(query));
  });
}

function jumpLinuxCommandLetter(letter) {
  const linux = state.opsTools.linux;
  linux.letter = letter || "全部";
  if (linux.letter === "全部") {
    linux.page = 1;
    return;
  }
  const rows = filteredLinuxCommands();
  const index = rows.findIndex((item) => item.name[0].toUpperCase() === linux.letter);
  linux.page = index >= 0 ? Math.floor(index / linux.pageSize) + 1 : 1;
}

function renderLinuxCommandCard(command) {
  return `
    <article class="linux-command-card ${state.opsTools.linux.letter !== "全部" && command.name[0].toUpperCase() === state.opsTools.linux.letter ? "highlight" : ""}">
      <div class="linux-command-card-head">
        <span class="linux-command-name">${escapeHtml(command.name)}</span>
        <span class="suite-tag">${escapeHtml(command.type)} / ${escapeHtml(command.category)}</span>
      </div>
      <p>${escapeHtml(command.summary)}</p>
      <details>
        <summary>参数、示例与安装</summary>
        <div class="linux-detail-grid">
          <div><span>软件包</span><strong>${escapeHtml(command.package)}</strong></div>
          <div><span>Ubuntu / Debian</span><code>${escapeHtml(command.install.apt)}</code></div>
          <div><span>CentOS / RHEL</span><code>${escapeHtml(command.install.yum)}</code></div>
        </div>
        <h4>常用参数</h4>
        <ul>${command.params.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h4>示例</h4>
        ${command.examples.map((item) => `<pre>${escapeHtml(item)}</pre>`).join("")}
      </details>
    </article>
  `;
}

async function handleAppMenuAction(action, value) {
  if (action === "language") {
    await api.setLanguage(value);
    location.reload();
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
  if (action === "testtools") {
    openTestToolsFromMenu(value || "dashboard");
    return;
  }
  if (action === "opstools") {
    openOpsToolsFromMenu(value || "dashboard");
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


function requireLicenseForNavigation() {
  if (state.license?.activated) return true;
  renderWarnings([t("activationRequired")]);
  setStatus("ready", "activationRequired", false);
  openLicenseDialog(t("activationRequired"));
  return false;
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

function formatLicenseDate(value) {
  if (!value) return t("licenseNoExpiry");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t("licenseNoExpiry");
  return new Intl.DateTimeFormat(state.language === "en" ? "en-US" : "zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function getLicenseDaysRemaining() {
  if (state.license?.permanent || !state.license?.expiresAt) return null;
  const expiresTime = new Date(state.license.expiresAt).getTime();
  if (Number.isNaN(expiresTime)) return null;
  return Math.max(0, Math.ceil((expiresTime - Date.now()) / 86400000));
}

function renderLicense() {
  if (!els.licenseStatusBadge) return;
  const activated = Boolean(state.license?.activated);
  const expired = Boolean(state.license?.expired);
  const permanent = Boolean(state.license?.permanent);
  const daysRemaining = Number.isFinite(Number(state.license?.daysRemaining)) ? Number(state.license.daysRemaining) : getLicenseDaysRemaining();
  els.licenseStatusBadge.textContent = activated ? t("activated") : expired ? t("licenseExpired") : t("notActivated");
  els.licenseStatusBadge.classList.toggle("active", activated);
  els.licenseStatusBadge.classList.toggle("expired", expired);
  els.licenseStatusText.textContent = activated
    ? `${t("licenseActivated")} ${state.license.keyMasked || ""}`.trim()
    : expired
      ? `${t("licenseExpired")} ${state.license.keyMasked || ""}`.trim()
    : t("activationRequired");
  if (els.licenseMeta) {
    const metaRows = [];
    if (activated || expired) {
      if (state.license.plan) metaRows.push(`${t("licensePlan")}：${state.license.plan}`);
      metaRows.push(`${t("licenseExpiry")}：${permanent ? t("licenseNeverExpires") : formatLicenseDate(state.license.expiresAt)}`);
      metaRows.push(`${t("licenseRemaining")}：${permanent ? t("licensePermanent") : expired ? t("licenseExpired") : t("licenseRemainingDays", daysRemaining ?? 0)}`);
      if (state.license.activatedAt) metaRows.push(`${t("licenseActivatedAt")}：${formatLicenseDate(state.license.activatedAt)}`);
    }
    els.licenseMeta.innerHTML = metaRows.map((row) => `<span>${escapeHtml(row)}</span>`).join("");
  }
  if (els.activateLicense) els.activateLicense.textContent = activated ? t("activateOrReplace") : t("activate");
  if (els.replaceLicense) els.replaceLicense.hidden = !activated && !expired;
  if (els.removeLicense) els.removeLicense.hidden = !activated && !expired;
}

function applyLicenseGate() {
  if (isPackagerGuiMode()) {
    document.body.classList.remove("license-locked");
    return;
  }
  const activated = Boolean(state.license?.activated);
  const desktopAvailable = isDesktopAutomationAvailable();
  const sandboxAvailable = isWindowsPlatform();
  document.body.classList.toggle("license-locked", !activated);

  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  navItems.forEach((item) => {
    const isHome = item.dataset.view === "home";
    const locked = !activated && !isHome;
    item.classList.toggle("license-nav-locked", locked);
    item.style.opacity = locked ? "0.5" : "";
    item.style.cursor = locked ? "not-allowed" : "";
    item.title = locked ? t("activationRequired") : "";
  });

  document.querySelectorAll("[data-home-view], [data-home-nettools]").forEach((item) => {
    const locked = !activated;
    item.classList.toggle("license-nav-locked", locked);
    item.style.opacity = locked ? "0.5" : "";
    item.style.cursor = locked ? "not-allowed" : "";
    item.title = locked ? t("activationRequired") : "";
  });

  if (!activated) {
    const homeView = document.querySelector("#homeView");
    if (homeView && !homeView.classList.contains("active")) {
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
      homeView.classList.add("active");
      document.querySelectorAll(".nav-item").forEach((item) => {
        item.classList.toggle("active", item.dataset.view === "home");
      });
      if (els.workspaceTopbar) els.workspaceTopbar.classList.add("hidden");
    }
  }
  const gatedNodes = [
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
    els.copyAgentPrompt,
    els.pkgStartBuild,
    els.pkgCancelBuild
  ].filter(Boolean);
  gatedNodes.forEach((node) => {
    node.disabled = !activated;
    node.title = activated ? "" : t("activationRequired");
  });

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
    els.clearPicked
  ].filter(Boolean).forEach((node) => {
    if (!desktopAvailable) {
      node.disabled = true;
      node.title = desktopAutomationUnavailableMessage();
    }
  });

  [
    els.selectSandboxLog,
    els.useDefaultSandboxLog,
    els.toggleSandboxAutoRefresh,
    els.refreshSandboxLog
  ].filter(Boolean).forEach((node) => {
    if (!sandboxAvailable) {
      node.disabled = true;
      node.title = t("linuxSandboxUnavailable");
    }
  });

  if (els.browserEngine) {
    const ieOption = els.browserEngine.querySelector('option[value="ie"]');
    if (ieOption) ieOption.disabled = !isWindowsPlatform();
    if (!isWindowsPlatform() && els.browserEngine.value === "ie") {
      els.browserEngine.value = "chromium";
      state.browser.engine = "chromium";
    }
  }
}

function formatElapsed(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function renderPackagerUi() {
  if (!els.packagerTabElectron) return;
  const isWeb = state.packager.tab === "web";
  els.packagerTabElectron.className = isWeb ? "secondary" : "primary";
  els.packagerTabWeb.className = isWeb ? "primary" : "secondary";
  if (els.packagerElectronForm) els.packagerElectronForm.style.display = isWeb ? "none" : "";
  if (els.packagerWebForm) els.packagerWebForm.style.display = isWeb ? "" : "none";
}

function appendPackagerLog(line) {
  if (!els.pkgLogOutput) return;
  const text = String(line || "");
  els.pkgLogOutput.textContent = `${els.pkgLogOutput.textContent || ""}${text}\n`;
  els.pkgLogOutput.scrollTop = els.pkgLogOutput.scrollHeight;
}

function clearPackagerArtifacts() {
  state.packager.artifacts = [];
  state.packager.artifactsOutputDir = "";
  if (els.pkgArtifacts) els.pkgArtifacts.style.display = "none";
  if (els.pkgArtifactList) els.pkgArtifactList.innerHTML = "";
}

function renderPackagerArtifacts(files, outputDir) {
  if (!els.pkgArtifactList || !els.pkgArtifacts) return;
  const list = Array.isArray(files) ? files : [];
  state.packager.artifacts = list;
  state.packager.artifactsOutputDir = outputDir || "";
  if (!list.length) {
    els.pkgArtifacts.style.display = "none";
    els.pkgArtifactList.innerHTML = "";
    return;
  }
  els.pkgArtifactList.innerHTML = list.map((fullPath) => {
    const fileName = String(fullPath).split(/[\\/]/).pop() || fullPath;
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px dashed var(--line);">
        <code>${escapeHtml(fileName)}</code>
        <button class="secondary compact" data-packager-download="${escapeAttr(fullPath)}">打开</button>
      </div>
    `;
  }).join("");
  els.pkgArtifacts.style.display = "";
}

function stopPackagerElapsed() {
  if (state.packager.elapsedTimer) {
    clearInterval(state.packager.elapsedTimer);
    state.packager.elapsedTimer = null;
  }
}

function startPackagerElapsed() {
  stopPackagerElapsed();
  state.packager.elapsedTimer = setInterval(() => {
    if (!state.packager.building || !els.pkgBuildElapsed) return;
    els.pkgBuildElapsed.textContent = formatElapsed(Date.now() - state.packager.startTime);
  }, 1000);
}

function setPackagerBuilding(isBuilding) {
  state.packager.building = Boolean(isBuilding);
  if (els.pkgStartBuild) els.pkgStartBuild.disabled = (!state.license?.activated && !isPackagerGuiMode()) || state.packager.building;
  if (els.pkgCancelBuild) {
    els.pkgCancelBuild.style.display = state.packager.building ? "" : "none";
    els.pkgCancelBuild.disabled = !state.packager.building;
  }
}

function collectElectronTargets() {
  const targets = [];
  if (els.pkgPlatform?.value === "linux") {
    if (els.pkgTargetSetup?.checked) targets.push("AppImage");
    if (els.pkgTargetPortable?.checked) targets.push("deb");
  } else {
    if (els.pkgTargetSetup?.checked) targets.push("nsis");
    if (els.pkgTargetPortable?.checked) targets.push("portable");
  }
  return targets;
}

function buildElectronPackagerPayload() {
  return {
    productName: (els.pkgProductName?.value || "AutoWin Studio").trim() || "AutoWin Studio",
    appId: (els.pkgAppId?.value || "com.autowin.studio").trim() || "com.autowin.studio",
    platform: (els.pkgPlatform?.value || "win").trim() || "win",
    version: (els.pkgVersion?.value || "1.1.1").trim() || "1.1.1",
    branch: (els.pkgBranch?.value || "").trim(),
    output: (els.pkgOutputDir?.value || "release").trim() || "release",
    targets: collectElectronTargets(),
    skipPython: Boolean(els.pkgSkipPython?.checked),
    refreshPython: Boolean(els.pkgRefreshPython?.checked)
  };
}

function buildWebPackagerPayload() {
  return {
    productName: (els.pkgWebProductName?.value || "autowin-studio-server").trim() || "autowin-studio-server",
    version: (els.pkgWebVersion?.value || "1.1.1").trim() || "1.1.1",
    output: (els.pkgOutputDir?.value || "release").trim() || "release"
  };
}

function cleanupBuildLogSubscription() {
  if (typeof state.packager.unsubscribeBuildLog === "function") {
    try { state.packager.unsubscribeBuildLog(); } catch {}
  }
  state.packager.unsubscribeBuildLog = null;
}

function bindBuildLogStream() {
  cleanupBuildLogSubscription();
  state.packager.unsubscribeBuildLog = api.onBuildLog((event) => {
    if (!event) return;
    if (event.type === "log") {
      appendPackagerLog(event.text || "");
      return;
    }
    if (event.type === "error") {
      appendPackagerLog(event.message || "构建失败");
      if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = event.message || "构建失败";
      setPackagerBuilding(false);
      stopPackagerElapsed();
      cleanupBuildLogSubscription();
      return;
    }
    if (event.type === "complete") {
      if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = "构建完成";
      appendPackagerLog("构建完成");
      renderPackagerArtifacts(event.files || [], event.outputDir || "");
      setPackagerBuilding(false);
      stopPackagerElapsed();
      cleanupBuildLogSubscription();
    }
  });
}

async function loadPackagerDefaults() {
  if (!api.getPackagerDefaults) return;
  const defaults = await api.getPackagerDefaults();
  if (!defaults || defaults.ok === false) return;
  if (els.pkgProductName && defaults.productName) els.pkgProductName.value = defaults.productName;
  if (els.pkgAppId && defaults.appId) els.pkgAppId.value = defaults.appId;
  if (els.pkgVersion && defaults.version) els.pkgVersion.value = defaults.version;
  if (els.pkgWebVersion && defaults.version) els.pkgWebVersion.value = defaults.version;
  if (els.pkgPlatform && defaults.platform) els.pkgPlatform.value = defaults.platform;
  if (els.pkgOutputDir && defaults.output) els.pkgOutputDir.value = defaults.output;
}

async function loadPackagerBranches() {
  if (!api.getPackagerBranches || !els.pkgBranch) return;
  const result = await api.getPackagerBranches();
  if (!result || result.ok === false) return;
  const branches = Array.isArray(result.branches) ? result.branches : [];
  els.pkgBranch.innerHTML = branches.map((branch) => {
    const selected = branch === result.current ? " selected" : "";
    return `<option value="${escapeAttr(branch)}"${selected}>${escapeHtml(branch)}</option>`;
  }).join("") || '<option value="">main</option>';
}

async function startPackagerBuild() {
  if (!state.license?.activated && !isPackagerGuiMode()) {
    openLicenseDialog(t("activationRequired"));
    return;
  }
  if (state.packager.building) return;
  const isWeb = state.packager.tab === "web";
  const canBuildElectron = typeof api.startElectronBuild === "function";
  const canBuildWeb = typeof api.startWebBuild === "function";
  if ((isWeb && !canBuildWeb) || (!isWeb && !canBuildElectron)) {
    const message = "当前运行环境不支持可视化打包，请使用 Web 服务器版。";
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = message;
    appendPackagerLog(message);
    return;
  }
  const payload = isWeb ? buildWebPackagerPayload() : buildElectronPackagerPayload();
  if (!isWeb && (!payload.targets || payload.targets.length === 0)) {
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = "请至少选择一个输出产物";
    return;
  }

  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = "正在启动构建...";
  if (els.pkgLogArea) els.pkgLogArea.style.display = "";
  if (els.pkgLogOutput) els.pkgLogOutput.textContent = "";
  if (els.pkgBuildElapsed) els.pkgBuildElapsed.textContent = "00:00";
  clearPackagerArtifacts();

  setPackagerBuilding(true);
  state.packager.startTime = Date.now();
  startPackagerElapsed();
  bindBuildLogStream();

  const result = isWeb ? await api.startWebBuild(payload) : await api.startElectronBuild(payload);
  if (!result?.ok) {
    appendPackagerLog(result?.message || "启动构建失败");
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = result?.message || "启动构建失败";
    setPackagerBuilding(false);
    stopPackagerElapsed();
    cleanupBuildLogSubscription();
    return;
  }
  state.packager.buildId = result.buildId || "";
  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = "构建中...";
}

async function cancelPackagerBuild() {
  if (!state.packager.building || !state.packager.buildId || !api.cancelBuild) return;
  const result = await api.cancelBuild(state.packager.buildId);
  appendPackagerLog(result?.ok ? "已请求取消构建" : (result?.message || "取消构建失败"));
  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = result?.ok ? "已取消" : (result?.message || "取消失败");
  setPackagerBuilding(false);
  stopPackagerElapsed();
  cleanupBuildLogSubscription();
}

function downloadPackagerArtifact(fileName) {
  if (typeof api.openPackagerArtifact === "function") {
    api.openPackagerArtifact(fileName);
    return;
  }
  appendPackagerLog("当前运行环境不支持打开打包产物。");
}

function updatePackagerTargetsByPlatform() {
  if (!els.pkgPlatform || !els.pkgTargetSetup || !els.pkgTargetPortable) return;
  const isLinux = els.pkgPlatform.value === "linux";
  const setupLabel = document.getElementById("pkgTargetSetupLabel");
  const portableLabel = document.getElementById("pkgTargetPortableLabel");
  if (setupLabel) setupLabel.textContent = isLinux ? "AppImage (.AppImage)" : "安装包 (setup.exe)";
  if (portableLabel) portableLabel.textContent = isLinux ? "Deb 包 (.deb)" : "便携包 (portable.exe)";
}

async function initPackager() {
  if (!els.packagerTabElectron) return;
  renderPackagerUi();
  await loadPackagerDefaults();
  await loadPackagerBranches();
  updatePackagerTargetsByPlatform();
  setPackagerBuilding(false);
}

function handleLicenseRequired(result) {
  if (!result?.licenseRequired) return false;
  renderWarnings(result.warnings || [result.message || t("activationRequired")]);
  setStatus("ready", "activationRequired", false);
  openLicenseDialog(result.message || t("activationRequired"));
  return true;
}

function activeTargetFromSelect() {
  if (!isDesktopAutomationAvailable()) {
    state.target = null;
    els.targetSummary.textContent = "Linux 暂未开放桌面自动化";
    return;
  }
  const index = Number(els.targetSelect.value);
  state.target = state.windows[index] || null;
  els.targetSummary.textContent = state.target ? `${state.target.title} · PID ${state.target.pid}` : t("noTarget");
}

async function loadWindows() {
  if (!isDesktopAutomationAvailable()) {
    state.windows = [];
    els.targetSelect.innerHTML = "";
    activeTargetFromSelect();
    renderWarnings([desktopAutomationUnavailableMessage()]);
    setStatus("ready", "linuxDesktopAutomationUnavailable", false);
    return;
  }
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
  if (!isDesktopAutomationAvailable()) {
    renderWarnings([desktopAutomationUnavailableMessage()]);
    setStatus("ready", "linuxDesktopAutomationUnavailable", false);
    return;
  }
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
  if (!isDesktopAutomationAvailable()) {
    renderWarnings([desktopAutomationUnavailableMessage()]);
    setStatus("ready", "linuxDesktopAutomationUnavailable", false);
    return;
  }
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
  if (!isDesktopAutomationAvailable()) {
    state.code = "# Linux/Ubuntu 首版暂未开放桌面 UIA/Win32 自动化脚本生成。\n# 可使用浏览器调试的 Playwright 片段，或在 Agent 助手中整理测试思路。\n";
    els.codeOutput.value = state.code;
    renderAgentPrompt();
    return;
  }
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
    if (els.debugWebview) els.debugWebview.src = url;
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
  if (!isDesktopAutomationAvailable()) {
    renderWarnings([desktopAutomationUnavailableMessage()]);
    setStatus("ready", "linuxDesktopAutomationUnavailable", false);
    return;
  }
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
let monitorTimer = null;

async function runDoctor() {
  switchView("doctor");
  const doctorList = document.getElementById("doctorList");
  const monitorDash = document.getElementById("monitorDashboard");
  if (doctorList) { doctorList.style.display = ""; }
  if (monitorDash) { monitorDash.style.display = "none"; }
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
      (check) => {
        const isOk = check.ok || check.status === "ok";
        const isWarn = check.status === "warn";
        const cardClass = isOk ? "ok" : isWarn ? "warn" : "fail";
        const label = isOk ? t("ok") : isWarn ? t("warning") : t("missing");
        return `
      <div class="check-card ${cardClass}">
        <strong>${label} · ${escapeHtml(check.name)}</strong>
        <span>${escapeHtml(check.detail || "")}</span>
      </div>
    `;
      }
    )
    .join("");
}

async function refreshMonitor() {
  const container = document.getElementById("monitorDashboard");
  if (!container) return;
  const doctorList = document.getElementById("doctorList");
  if (doctorList) doctorList.style.display = "none";
  container.style.display = "";
  try {
    const [sysRes, svcRes] = await Promise.all([
      api.getMonitoringSystem(),
      api.getMonitoringServices()
    ]);
    container.innerHTML = renderMonitorDashboard(sysRes, svcRes);
  } catch (err) {
    container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-secondary);">监控数据加载失败: ${escapeHtml(err.message)}</div>`;
  }
}

function renderMonitorDashboard(sysRes, svcRes) {
  if (!sysRes.ok) return `<div style="text-align:center;padding:40px;color:var(--text-secondary);">${t("dataUnavailable")}</div>`;
  const sys = sysRes.system || {};
  const cpu = sysRes.cpu || {};
  const mem = sysRes.memory || {};
  const disk = sysRes.disk || [];
  const procs = sysRes.processes || [];
  const services = (svcRes.services || []);
  const uptimeH = Math.floor(sys.uptime / 3600);
  const uptimeM = Math.floor((sys.uptime % 3600) / 60);
  const cpuUsage = cpu.usage || 0;
  const memUsage = mem.usagePercent || 0;
  const cpuColor = cpuUsage > 80 ? "#ef4444" : cpuUsage > 60 ? "#f59e0b" : "#22c55e";
  const memColor = memUsage > 80 ? "#ef4444" : memUsage > 60 ? "#f59e0b" : "#22c55e";
  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:20px;">
      ${mCard(t("hostname"), sys.hostname || "-")}
      ${mCard(t("system"), `${sys.platform || ""} ${sys.release || ""} ${sys.arch || ""}`)}
      ${mCard(t("uptime"), `${uptimeH}${t("hours")} ${uptimeM}${t("minutes")}`)}
      ${mCard(t("load"), (cpu.loadAvg || []).map(v => v.toFixed(2)).join(" / ") || "-")}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:20px;">
      ${resBar(t("cpuLabel"), cpuUsage, cpuColor, `${cpuUsage.toFixed(1)}% (${cpu.cores || 0}${t("cores")})`, cpu.model || "")}
      ${resBar(t("memoryLabel"), memUsage, memColor, `${formatBytes(mem.used || 0)} / ${formatBytes(mem.total || 0)}`, memUsage > 0 ? `${memUsage.toFixed(1)}%` : "")}
    </div>
    ${disk.length ? `<div style="margin-bottom:20px;"><h3 style="font-size:15px;margin:0 0 10px;">${t("diskLabel")}</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;">${disk.map(d => resBar(d.mount || d.filesystem, parseFloat(d.usePercent) || 0, parseFloat(d.usePercent) > 80 ? "#ef4444" : parseFloat(d.usePercent) > 60 ? "#f59e0b" : "#22c55e", `${d.used || "-"} / ${d.size || "-"}`, d.usePercent ? `${d.usePercent}%` : "-")).join("")}</div></div>` : ""}
    <div style="margin-bottom:20px;">
      <h3 style="font-size:15px;margin:0 0 10px;">${t("serviceStatus")}</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        ${services.map(s => {
  const statusColors = {
    active: "#22c55e",
    failed: "#ef4444",
    inactive: "#f59e0b",
    info: "#3b82f6",
    unknown: "#888"
  };
  const statusLabels = {
    active: t("running"),
    failed: t("failed"),
    inactive: t("stopped"),
    info: t("info"),
    unknown: t("unknown")
  };
  const color = statusColors[s.status] || "#888";
  const label = statusLabels[s.status] || s.status;
  return `<div style="padding:10px 14px;border-radius:8px;background:var(--card);display:flex;align-items:center;gap:8px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};"></span><span>${escapeHtml(s.name)}</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary);">${escapeHtml(label)}${s.note ? `: ${escapeHtml(s.note)}` : ""}</span></div>`;
}).join("")}
      </div>
    </div>
    ${procs.length ? `<div><h3 style="font-size:15px;margin:0 0 10px;">${t("topProcesses")}</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="border-bottom:1px solid var(--border);"><th style="text-align:left;padding:6px 8px;">${t("pid")}</th><th style="text-align:left;padding:6px 8px;">${procs[0].user !== undefined ? t("user") : ""}</th><th style="text-align:right;padding:6px 8px;">${t("cpuPercent")}</th><th style="text-align:right;padding:6px 8px;">${t("memPercent")}</th><th style="text-align:left;padding:6px 8px;">${t("command")}</th></tr></thead><tbody>${procs.slice(0, 15).map(p => `<tr style="border-bottom:1px solid var(--border);"><td style="padding:5px 8px;">${p.pid}</td>${p.user !== undefined ? `<td style="padding:5px 8px;">${escapeHtml(p.user)}</td>` : ""}<td style="padding:5px 8px;text-align:right;">${p.cpu}</td><td style="padding:5px 8px;text-align:right;">${p.memMB ? p.memMB + " MB" : p.mem}</td><td style="padding:5px 8px;max-width:350px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(p.command)}">${escapeHtml(p.command)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
    <div style="margin-top:14px;font-size:12px;color:var(--text-secondary);">${t("realtimeData")}</div>
  `;
}

function mCard(label, value) {
  return `<div style="padding:14px;border-radius:8px;background:var(--card);"><div style="font-size:12px;color:var(--text-secondary);margin-bottom:3px;">${escapeHtml(label)}</div><div style="font-size:14px;font-weight:600;">${escapeHtml(String(value))}</div></div>`;
}

function resBar(label, percent, color, detail, extra) {
  const pct = Math.min(100, Math.max(0, percent));
  return `<div style="padding:14px;border-radius:8px;background:var(--card);"><div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-size:13px;font-weight:600;">${escapeHtml(label)}</span><span style="font-size:12px;color:var(--text-secondary);">${escapeHtml(extra || "")}</span></div><div style="height:8px;border-radius:4px;background:var(--border);overflow:hidden;"><div style="height:100%;border-radius:4px;background:${color};width:${pct}%;transition:width 0.3s;"></div></div><div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${escapeHtml(detail)}</div></div>`;
}

let currentLogType = "server";
let accessLogFilter = { ip: "", method: "", status: "" };

async function refreshLogs(forceType) {
  if (forceType) currentLogType = forceType;
  const logTabServer = document.getElementById("logTabServer");
  const logTabAccess = document.getElementById("logTabAccess");
  const logFilterBar = document.getElementById("logFilterBar");

  if (logTabServer) logTabServer.classList.toggle("active", currentLogType === "server");
  if (logTabAccess) logTabAccess.classList.toggle("active", currentLogType === "access");
  if (logFilterBar) logFilterBar.style.display = currentLogType === "access" ? "" : "none";

  if (currentLogType === "access") {
    await refreshAccessLogs();
  } else {
    await refreshServerLogs();
  }
}

async function refreshServerLogs() {
  const filterInput = document.getElementById("logFilterInput");
  const filterVal = filterInput ? filterInput.value.trim() : "";
  const logs = await api.readLogs({ type: "server", lines: 500, filter: filterVal || undefined });
  els.logOutput.value = logs.content || "";
  els.logPath.textContent = `${logs.totalLines || 0} 行 (显示 ${logs.returnedLines || 0} 行)`;
}

async function refreshAccessLogs() {
  const params = { lines: 100 };
  const ipEl = document.getElementById("accessLogIpFilter");
  const methodEl = document.getElementById("accessLogMethodFilter");
  const statusEl = document.getElementById("accessLogStatusFilter");
  if (ipEl && ipEl.value.trim()) params.ip = ipEl.value.trim();
  if (methodEl && methodEl.value.trim()) params.method = methodEl.value.trim();
  if (statusEl && statusEl.value.trim()) params.status = statusEl.value.trim();

  const result = await api.readAccessLogs(params);
  if (!result.ok || !result.entries) {
    els.logOutput.value = "无访问记录";
    els.logPath.textContent = "0 条记录";
    return;
  }

  const header = "时间                      | IP地址         | 方法 | 路径                          | 状态 | 耗时   | User-Agent";
  const separator = "--------------------------+----------------+------+-------------------------------+------+--------+-------------------------------------------";
  const rows = result.entries.map(function(e) {
    const ts = (e.ts || "").replace("T", " ").slice(0, 19);
    const ip = String(e.ip || "-").padEnd(15);
    const method = String(e.method || "-").padEnd(5);
    const path = String(e.path || "/").padEnd(30);
    const status = String(e.statusCode || "-").padEnd(5);
    const dur = String((e.durationMs || 0) + "ms").padEnd(7);
    const ua = (e.userAgent || "").slice(0, 40);
    return ts + " | " + ip + " | " + method + " | " + path + " | " + status + " | " + dur + " | " + ua;
  });

  els.logOutput.value = [header, separator, ...rows].join("\n");
  els.logPath.textContent = result.total + " 条访问记录 (显示 " + rows.length + " 条)";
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
  if (isLinuxPlatform()) {
    renderSandboxLog({
      ok: false,
      path: "",
      defaultPath: "",
      text: "",
      error: t("linuxSandboxUnavailable")
    });
    setStatus("ready", "linuxSandboxUnavailable", false);
    return;
  }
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
  if (viewName === "packager" && window.__AUTOWIN_WEB_EDITION__) {
    viewName = "home";
  }
  if (viewName !== "home" && viewName !== "packager" && !state.license?.activated) {
    requireLicenseForNavigation();
    return;
  }
  const nextView = document.querySelector(`#${viewName}View`);
  if (!nextView) return;
  const suiteNavView = {
    workspace: "testtools",
    picked: "testtools",
    browser: "testtools",
    agent: "testtools",
    sandboxLogs: "opstools",
    configDecrypt: "opstools"
  }[viewName] || viewName;
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  nextView.classList.add("active");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === suiteNavView);
  });
  els.workspaceTopbar.classList.toggle("hidden", viewName !== "workspace");
  if (["workspace", "picked"].includes(viewName) && !isDesktopAutomationAvailable()) {
    renderWarnings([desktopAutomationUnavailableMessage()]);
    setStatus("ready", "linuxDesktopAutomationUnavailable", false);
  }
  if (viewName === "testtools") renderTestTools();
  if (viewName === "opstools") renderOpsTools();
  if (viewName === "logs") refreshLogs();
  if (viewName === "sandboxLogs") refreshSandboxLog();
  if (viewName === "monitorServer") { if (typeof initServerMonitor === "function") initServerMonitor(); }
  if (viewName === "packager") initPackager();
  if (viewName === "doctor") {
    if (monitorTimer) clearInterval(monitorTimer);
    refreshMonitor();
    monitorTimer = setInterval(refreshMonitor, 5000);
  } else {
    if (monitorTimer) { clearInterval(monitorTimer); monitorTimer = null; }
  }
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
    activatedAt: result.activatedAt || "",
    plan: result.plan || "",
    expires: result.expires || "",
    expiresAt: result.expiresAt || "",
    permanent: Boolean(result.permanent),
    daysRemaining: Number.isFinite(Number(result.daysRemaining)) ? Number(result.daysRemaining) : null,
    expired: Boolean(result.expired)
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

function replaceLicense() {
  els.licenseKeyInput.value = "";
  els.licenseMessage.textContent = t("licenseEnterNewKey");
  els.licenseKeyInput.focus();
}

async function removeLicense() {
  if (!window.confirm(t("licenseRemoveConfirm"))) return;
  const result = await api.removeLicense();
  state.license = {
    activated: Boolean(result.activated),
    keyMasked: result.keyMasked || "",
    activatedAt: result.activatedAt || "",
    plan: result.plan || "",
    expires: result.expires || "",
    expiresAt: result.expiresAt || "",
    permanent: Boolean(result.permanent),
    daysRemaining: Number.isFinite(Number(result.daysRemaining)) ? Number(result.daysRemaining) : null,
    expired: Boolean(result.expired)
  };
  renderLicense();
  applyLicenseGate();
  els.licenseMessage.textContent = t("licenseRemoved");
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

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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
document.addEventListener("click", (e) => {
  if (e.target && e.target.id === "monitorRefreshBtn") refreshMonitor();
});
els.refreshLogs.addEventListener("click", () => refreshLogs());
els.copyLogs.addEventListener("click", async () => {
  await refreshLogs();
  await navigator.clipboard.writeText(els.logOutput.value);
  setStatus("ready", "logsCopied", false);
});
els.clearLogs.addEventListener("click", async () => {
  await api.clearLogs(currentLogType);
  await refreshLogs();
  setStatus("ready", "logsCleared", false);
});
els.exportLogs.addEventListener("click", async () => {
  if (currentLogType === "access") {
    const result = await api.exportAccessLogs();
    if (result.ok) setStatus("ready", "logsExported", false);
  } else {
    const result = await api.exportLogs();
    if (result.ok) setStatus("ready", "logsExported", false);
  }
});
els.refreshSandboxLog.addEventListener("click", () => refreshSandboxLog());
els.selectSandboxLog.addEventListener("click", async () => {
  if (isLinuxPlatform()) {
    refreshSandboxLog();
    return;
  }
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
els.browserBack.addEventListener("click", () => els.debugWebview && els.debugWebview.canGoBack() && els.debugWebview.goBack());
els.browserForward.addEventListener("click", () => els.debugWebview && els.debugWebview.canGoForward() && els.debugWebview.goForward());
els.browserReload.addEventListener("click", () => els.debugWebview && els.debugWebview.reload());
els.browserDevTools.addEventListener("click", () => els.debugWebview && els.debugWebview.openDevTools());
els.copyPlaywright.addEventListener("click", () => navigator.clipboard.writeText(els.playwrightSnippet.value));
els.copyAgentPrompt.addEventListener("click", () => navigator.clipboard.writeText(els.agentPrompt.value));
els.closeHelp.addEventListener("click", closeHelp);
els.closeAbout.addEventListener("click", closeAboutDialog);
els.closeLicense.addEventListener("click", closeLicenseDialog);
els.activateLicense.addEventListener("click", submitLicense);
els.replaceLicense.addEventListener("click", replaceLicense);
els.removeLicense.addEventListener("click", removeLicense);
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
  item.addEventListener("click", () => {
    const view = item.dataset.view;
    if (view !== "home" && !state.license?.activated) {
      requireLicenseForNavigation();
      return;
    }
    switchView(view);
  });
});
document.querySelector("#packagerTabs")?.addEventListener("click", (event) => {
  const tabButton = event.target.closest("[data-packager-tab]");
  if (!tabButton || state.packager.building) return;
  const tab = tabButton.dataset.packagerTab === "web" ? "web" : "electron";
  state.packager.tab = tab;
  renderPackagerUi();
});
els.pkgPlatform?.addEventListener("change", updatePackagerTargetsByPlatform);
els.pkgStartBuild?.addEventListener("click", startPackagerBuild);
els.pkgCancelBuild?.addEventListener("click", cancelPackagerBuild);
els.pkgArtifactList?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-packager-download]");
  if (!btn) return;
  downloadPackagerArtifact(btn.dataset.packagerDownload || "");
});
document.addEventListener("click", (event) => {
  const backButton = event.target.closest("[data-back-view]");
  if (!backButton) return;
  const targetView = backButton.dataset.backView || "home";
  if (targetView === "opstools") state.opsTools.active = "dashboard";
  switchView(targetView);
});
document.querySelector("#homeView")?.addEventListener("click", (event) => {
  const weatherButton = event.target.closest("[data-home-weather-refresh]");
  if (weatherButton) {
    loadHomeWeather();
    return;
  }
  const viewButton = event.target.closest("[data-home-view]");
  if (viewButton) {
    if (!requireLicenseForNavigation()) return;
    switchView(viewButton.dataset.homeView);
    return;
  }
  const nettoolsButton = event.target.closest("[data-home-nettools]");
  if (nettoolsButton) {
    if (!requireLicenseForNavigation()) return;
    openNetToolsFromMenu(nettoolsButton.dataset.homeNettools || "dashboard");
  }
});
els.testtoolsApp?.addEventListener("click", async (event) => {
  const toolButton = event.target.closest("[data-test-tool]");
  if (toolButton) {
    state.testTools.active = toolButton.dataset.testTool || "dashboard";
    renderTestTools();
    return;
  }
  const jsonTab = event.target.closest("[data-json-tab]");
  if (jsonTab) {
    state.testTools.json.tab = jsonTab.dataset.jsonTab || "format";
    renderTestTools();
    return;
  }
  const jsonAction = event.target.closest("[data-json-action]");
  if (jsonAction) {
    handleJsonAction(jsonAction.dataset.jsonAction);
    return;
  }
  const sqlAction = event.target.closest("[data-sql-action]");
  if (sqlAction) {
    handleSqlAction(sqlAction.dataset.sqlAction);
    return;
  }
  const passwordAction = event.target.closest("[data-password-action]");
  if (passwordAction) {
    const action = passwordAction.dataset.passwordAction;
    if (action === "generate") generatePasswords();
    if (action === "copy") navigator.clipboard.writeText(state.testTools.password.output.join("\n"));
    return;
  }
  const cryptoAction = event.target.closest("[data-crypto-action]");
  if (cryptoAction) {
    const action = cryptoAction.dataset.cryptoAction;
    if (action === "run") await runCryptoTool();
    if (action === "copy") navigator.clipboard.writeText(state.testTools.crypto.output || "");
    return;
  }
  const button = event.target.closest("[data-test-view]");
  if (!button) return;
  switchView(button.dataset.testView || "testtools");
});
els.testtoolsApp?.addEventListener("input", (event) => {
  const jsonField = event.target?.closest("[data-json-field]");
  if (jsonField) {
    state.testTools.json[jsonField.dataset.jsonField] = event.target.value;
    return;
  }
  const sqlField = event.target?.closest("[data-sql-field]");
  if (sqlField) {
    const field = sqlField.dataset.sqlField;
    state.testTools.sql[field] = sqlField.type === "checkbox" ? sqlField.checked : sqlField.value;
    return;
  }
  const passwordField = event.target?.closest("[data-password-field]");
  if (passwordField) {
    const field = passwordField.dataset.passwordField;
    state.testTools.password[field] = passwordField.type === "checkbox" ? passwordField.checked : Number(passwordField.value);
    return;
  }
  const cryptoField = event.target?.closest("[data-crypto-field]");
  if (cryptoField) {
    state.testTools.crypto[cryptoField.dataset.cryptoField] = cryptoField.value;
    return;
  }
  if (event.target?.id !== "testToolsSearch") return;
  state.testTools.search = event.target.value;
  if (event.isComposing) return;
  renderTestToolsWithSearchFocus(event.target.selectionStart, event.target.selectionEnd);
});
els.testtoolsApp?.addEventListener("change", (event) => {
  const jsonField = event.target?.closest("[data-json-field]");
  if (jsonField) {
    state.testTools.json[jsonField.dataset.jsonField] = event.target.value;
    if (jsonField.dataset.jsonField === "convertMode") renderTestTools();
    return;
  }
  const sqlField = event.target?.closest("[data-sql-field]");
  if (sqlField) {
    state.testTools.sql[sqlField.dataset.sqlField] = sqlField.type === "checkbox" ? sqlField.checked : sqlField.value;
    return;
  }
  const passwordField = event.target?.closest("[data-password-field]");
  if (passwordField) {
    const field = passwordField.dataset.passwordField;
    state.testTools.password[field] = passwordField.type === "checkbox" ? passwordField.checked : Number(passwordField.value);
    return;
  }
  const cryptoField = event.target?.closest("[data-crypto-field]");
  if (cryptoField) {
    const field = cryptoField.dataset.cryptoField;
    state.testTools.crypto[field] = cryptoField.value;
    if (field === "algorithm") {
      state.testTools.crypto.operation = state.testTools.crypto.algorithm === "sha-256" ? "encrypt" : state.testTools.crypto.operation;
      renderTestTools();
    }
  }
});
els.testtoolsApp?.addEventListener("compositionend", (event) => {
  if (event.target?.id !== "testToolsSearch") return;
  state.testTools.search = event.target.value;
  renderTestToolsWithSearchFocus(event.target.selectionStart, event.target.selectionEnd);
});
els.opstoolsApp?.addEventListener("click", async (event) => {
  const opsTool = event.target.closest("[data-ops-tool]");
  if (opsTool) {
    const value = opsTool.dataset.opsTool || "dashboard";
    if (value === "sandboxLogs" || value === "configDecrypt") {
      switchView(value);
      return;
    }
    state.opsTools.active = ["linux", "helm"].includes(value) ? value : "dashboard";
    switchView("opstools");
    return;
  }

  const helmFile = event.target.closest("[data-helm-file]");
  if (helmFile) {
    state.opsTools.helm.selectedFile = helmFile.dataset.helmFile || "values.yaml";
    updateHelmOutputDom();
    return;
  }

  const helmAction = event.target.closest("[data-helm-action]");
  if (helmAction) {
    const action = helmAction.dataset.helmAction;
    if (action === "import-yaml") {
      await importHelmYaml();
      return;
    }
    if (["lint", "template", "package"].includes(action)) {
      await runHelmLocalCommand(action);
      return;
    }
    const files = helmChartFiles();
    const fileName = state.opsTools.helm.selectedFile;
    const content = files[fileName] || "";
    if (action === "copy") {
      navigator.clipboard.writeText(content);
    } else if (action === "download") {
      downloadText(fileName.replace(/[\\/]/g, "_"), content);
    }
    return;
  }

  const letter = event.target.closest("[data-linux-letter]");
  if (letter) {
    jumpLinuxCommandLetter(letter.dataset.linuxLetter || "全部");
    renderOpsTools();
    return;
  }

  const linuxType = event.target.closest("[data-linux-type]");
  if (linuxType) {
    const type = linuxType.dataset.linuxType || "全部";
    if (type === "全部") {
      state.opsTools.linux.types = [];
    } else {
      const current = new Set(state.opsTools.linux.types || []);
      if (current.has(type)) current.delete(type);
      else current.add(type);
      state.opsTools.linux.types = Array.from(current);
    }
    state.opsTools.linux.letter = "全部";
    state.opsTools.linux.page = 1;
    renderOpsTools();
    return;
  }

  const page = event.target.closest("[data-linux-page]");
  if (page && !page.disabled) {
    state.opsTools.linux.page = Number(page.dataset.linuxPage) || 1;
    renderOpsTools();
    return;
  }
});
els.opstoolsApp?.addEventListener("change", (event) => {
  const envSelect = event.target?.closest("[data-helm-env-select]");
  if (envSelect) {
    state.opsTools.helm.activeEnv = envSelect.value || "dev";
    renderOpsTools();
    return;
  }
  const envField = event.target?.closest("[data-helm-env-field]");
  if (envField) {
    updateHelmEnvProfileFromField(envField);
    updateHelmOutputDom();
    return;
  }
  const helmField = event.target?.closest("[data-helm-field]");
  if (helmField) {
    const fieldName = helmField.dataset.helmField;
    updateHelmStateFromField(helmField);
    const rerenderFields = new Set(["templateMode", "multiEnvEnabled", "serviceEnabled", "ingressEnabled", "configMapEnabled", "secretEnabled", "hpaEnabled"]);
    if (rerenderFields.has(fieldName)) {
      renderOpsTools();
      return;
    }
    updateHelmOutputDom();
    return;
  }
  if (!event.target?.matches("[data-linux-page-size]")) return;
  state.opsTools.linux.pageSize = Number(event.target.value) || 10;
  state.opsTools.linux.page = 1;
  state.opsTools.linux.letter = "全部";
  renderOpsTools();
});
els.opstoolsApp?.addEventListener("compositionstart", (event) => {
  if (event.target?.id === "opsToolsSearch") {
    state.opsTools.composing = true;
  }
});
els.opstoolsApp?.addEventListener("compositionend", (event) => {
  if (event.target?.id !== "opsToolsSearch") return;
  state.opsTools.composing = false;
  if ((state.opsTools.active || "dashboard") === "linux") {
    state.opsTools.linux.search = event.target.value;
    state.opsTools.linux.page = 1;
    state.opsTools.linux.letter = "全部";
  } else {
    state.opsTools.search = event.target.value;
  }
  renderOpsToolsWithSearchFocus(event.target.selectionStart, event.target.selectionEnd);
});
els.opstoolsApp?.addEventListener("input", (event) => {
  const envField = event.target?.closest("[data-helm-env-field]");
  if (envField) {
    updateHelmEnvProfileFromField(envField);
    updateHelmOutputDom();
    return;
  }
  const helmField = event.target?.closest("[data-helm-field]");
  if (helmField) {
    updateHelmStateFromField(helmField);
    updateHelmOutputDom();
    return;
  }
  if (event.target?.id !== "opsToolsSearch") return;
  if (event.isComposing || state.opsTools.composing) return;
  if ((state.opsTools.active || "dashboard") === "linux") {
    state.opsTools.linux.search = event.target.value;
    state.opsTools.linux.page = 1;
    state.opsTools.linux.letter = "全部";
  } else {
    state.opsTools.search = event.target.value;
  }
  renderOpsToolsWithSearchFocus(event.target.selectionStart, event.target.selectionEnd);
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
  state.license = license || { activated: false, keyMasked: "", activatedAt: "", expiresAt: "", permanent: false, daysRemaining: null, expired: false };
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

// --- Server Monitoring ---
let serverMonitorTimer = null;

function initServerMonitor() {
  if (serverMonitorTimer) clearInterval(serverMonitorTimer);
  refreshServerMonitor();
  serverMonitorTimer = setInterval(refreshServerMonitor, 5000);
}

async function refreshServerMonitor() {
  const container = document.getElementById("monitorServerContent");
  if (!container) return;
  try {
    const [sysRes, svcRes] = await Promise.all([
      fetch("/api/monitoring/system", { credentials: "same-origin" }).then((r) => r.json()),
      fetch("/api/monitoring/services", { credentials: "same-origin" }).then((r) => r.json())
    ]);
    container.innerHTML = renderServerMonitorContent(sysRes, svcRes);
  } catch (err) {
    container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-secondary);">监控数据加载失败: ${escapeHtml(err.message)}</div>`;
  }
}

function renderServerMonitorContent(sysRes, svcRes) {
  if (!sysRes.ok) return `<div style="text-align:center;padding:40px;color:var(--text-secondary);">监控数据不可用</div>`;
  const sys = sysRes.system || {};
  const cpu = sysRes.cpu || {};
  const mem = sysRes.memory || {};
  const disk = sysRes.disk || [];
  const procs = sysRes.processes || [];
  const services = (svcRes.services || []);
  const uptimeH = Math.floor(sys.uptime / 3600);
  const uptimeM = Math.floor((sys.uptime % 3600) / 60);
  const cpuUsage = cpu.usage || 0;
  const memUsage = mem.usagePercent || 0;
  const cpuColor = cpuUsage > 80 ? "#ef4444" : cpuUsage > 60 ? "#f59e0b" : "#22c55e";
  const memColor = memUsage > 80 ? "#ef4444" : memUsage > 60 ? "#f59e0b" : "#22c55e";
  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:24px;">
      ${monitorCard("主机名", sys.hostname || "-")}
      ${monitorCard("系统", `${sys.platform || ""} ${sys.release || ""} ${sys.arch || ""}`)}
      ${monitorCard("运行时间", `${uptimeH}小时 ${uptimeM}分钟`)}
      ${monitorCard("负载", (cpu.loadAvg || []).map((v) => v.toFixed(2)).join(" / ") || "-")}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:24px;">
      ${resourceBar("CPU", cpuUsage, cpuColor, `${cpuUsage}% (${cpu.cores || 0}核)`, cpu.model || "")}
      ${resourceBar("内存", memUsage, memColor, `${formatBytes(mem.used || 0)} / ${formatBytes(mem.total || 0)}`, memUsage > 0 ? `${memUsage}%` : "")}
    </div>
    <div style="margin-bottom:24px;">
      <h3 style="font-size:15px;margin:0 0 12px;">磁盘</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
        ${disk.map((d) => resourceBar(d.mount || d.filesystem, parseFloat(d.usePercent) || 0, parseFloat(d.usePercent) > 80 ? "#ef4444" : parseFloat(d.usePercent) > 60 ? "#f59e0b" : "#22c55e", `${d.used}B / ${d.size}B`, d.usePercent)).join("")}
      </div>
    </div>
    <div style="margin-bottom:24px;">
      <h3 style="font-size:15px;margin:0 0 12px;">服务状态</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
        ${services.map((s) => `<div style="padding:12px 16px;border-radius:8px;background:var(--card);display:flex;align-items:center;gap:8px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.status === "active" ? "#22c55e" : s.status === "failed" ? "#ef4444" : "#888"};"></span><span>${escapeHtml(s.name)}</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary);">${escapeHtml(s.status)}</span></div>`).join("")}
      </div>
    </div>
    ${procs.length ? `<div><h3 style="font-size:15px;margin:0 0 12px;">Top 进程</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="border-bottom:1px solid var(--border);"><th style="text-align:left;padding:8px;">PID</th><th style="text-align:left;padding:8px;">用户</th><th style="text-align:right;padding:8px;">CPU%</th><th style="text-align:right;padding:8px;">MEM%</th><th style="text-align:left;padding:8px;">命令</th></tr></thead><tbody>${procs.slice(0, 15).map((p) => `<tr style="border-bottom:1px solid var(--border);"><td style="padding:6px 8px;">${p.pid}</td><td style="padding:6px 8px;">${escapeHtml(p.user)}</td><td style="padding:6px 8px;text-align:right;">${p.cpu}</td><td style="padding:6px 8px;text-align:right;">${p.mem}</td><td style="padding:6px 8px;max-width:400px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(p.command)}">${escapeHtml(p.command)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
    <div style="margin-top:16px;font-size:12px;color:var(--text-secondary);">每 5 秒自动刷新</div>
  `;
}

function monitorCard(label, value) {
  return `<div style="padding:16px;border-radius:8px;background:var(--card);"><div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px;">${escapeHtml(label)}</div><div style="font-size:15px;font-weight:600;">${escapeHtml(value)}</div></div>`;
}

function resourceBar(label, percent, color, detail, extra) {
  const pct = Math.min(100, Math.max(0, percent));
  return `<div style="padding:16px;border-radius:8px;background:var(--card);"><div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="font-size:13px;font-weight:600;">${escapeHtml(label)}</span><span style="font-size:12px;color:var(--text-secondary);">${escapeHtml(extra || "")}</span></div><div style="height:8px;border-radius:4px;background:var(--border);overflow:hidden;"><div style="height:100%;border-radius:4px;background:${color};width:${pct}%;transition:width 0.3s;"></div></div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${escapeHtml(detail)}</div></div>`;
}

async function bootstrap() {
  const current = await api.getSettings();
  state.license = current.license || (await api.getLicense());
  applyLanguage(current.language || "zh");
  applyTheme(current.theme || "system");
  state.appInfo = await api.getAppInfo();
  document.documentElement.dataset.platform = state.appInfo?.platform?.platform || "unknown";
  state.license = state.appInfo.license || state.license;
  renderAbout();
  renderLicense();
  applyLicenseGate();
  restoreLayout();
  setupSplitters();
  setupSandboxLogAutoRefresh();
  await initPackager();
  clearConfigDecryptResult();
  renderTestTools();
  renderOpsTools();
  renderHomeWeather();
  loadHomeWeather();
  if (isDesktopAutomationAvailable()) await loadWindows();
  else {
    state.windows = [];
    activeTargetFromSelect();
    renderWarnings([desktopAutomationUnavailableMessage()]);
  }
  await refreshGeneratedCode();
  if (isWindowsPlatform()) await refreshSandboxLog();
  else renderSandboxLog({ ok: false, path: "", defaultPath: "", text: "", error: t("linuxSandboxUnavailable") });
  renderPlaywrightSnippet();
  if (window.__AUTOWIN_WEB_EDITION__) {
    document.querySelectorAll(".nav-monitor-server").forEach((el) => { el.style.display = ""; });
  }
  if (isPackagerGuiMode()) {
    state.license = { ...(state.license || {}), activated: true };
    switchView("packager");
    applyLicenseGate();
  }
}

bootstrap();
