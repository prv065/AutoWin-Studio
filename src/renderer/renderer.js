const api = window.desktopAutopilot;
const DEFAULT_APP_ICON_URL = "../../app-icon.ico";

const i18n = {
  zh: {
    appName: "奥问",
    appSubtitle: "桌面自动化与诊断工具箱",
    navHome: "首页",
    navTestTools: "TestTools",
    navNetTools: "NetTools",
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
    aboutIntro: "奥问是一体化桌面自动化与诊断工具箱，把自动化测试、网络诊断、运维排障、日志分析和 Linux 命令速查收在一个轻快入口里。",
    version: "版本",
    userData: "用户数据",
    coreFeatures: "核心能力",
    aboutFeatureDesktop: "TestTools 覆盖窗口识别、元素拾取、录制编排、代码生成、浏览器调试和 Agent 辅助。",
    aboutFeatureSandbox: "NetTools 提供 Ping、DNS、端口扫描、Traceroute、测速、网络监控、WHOIS 和网络参考。",
    aboutFeatureBrowser: "OpstTools 聚合沙箱日志分析、配置文件解密、AI 日志分析、Linux 命令库和 Helm Chart 生成器。",
    aboutFeatureAgent: "统一的左侧导航、顶部菜单、主题跟随、首页天气和工具箱搜索让常用工作流更集中。",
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
    loading: "加载中...",
    menuEdit: "编辑",
    menuView: "视图",
    menuLanguage: "语言",
    menuTheme: "主题",
    menuHelp: "帮助",
    undo: "撤销",
    redo: "重做",
    cut: "剪切",
    paste: "粘贴",
    selectAll: "全选",
    resetZoom: "实际大小",
    zoomIn: "放大",
    zoomOut: "缩小",
    fullscreen: "全屏",
    chinese: "简体中文",
    openTestTools: "打开 TestTools",
    menuWorkspace: "工作台",
    menuPicked: "拾取元素",
    agentAssistant: "Agent 助手",
    jsonToolkit: "JSON 工具箱",
    sqlFormatter: "SQL 格式化",
    passwordGenerator: "密码生成器",
    codeCrypto: "代码加解密",
    openNetTools: "打开 NetTools",
    pingTool: "Ping 工具",
    dnsLookup: "DNS 查询",
    speedTest: "测网速",
    networkMonitor: "网络监控",
    portScan: "端口扫描",
    openOpsTools: "打开 OpstTools",
    linuxCommandLib: "Linux 命令库",
    helmChartGenerator: "Helm Chart 生成器",
    quickGuide: "快速指南",
    featureGuide: "功能指南",
    viewLogs: "查看日志",
    about: "关于",
    windowControls: "窗口控制",
    minimize: "最小化",
    maximizeRestore: "最大化/还原",
    collapseSidebar: "收起侧边栏",
    expandSidebar: "展开侧边栏",
    serverMonitorTitle: "服务器监控",
    serverMonitorDesc: "实时监控服务器性能、服务状态和系统资源",
    passwordSelectType: "请至少选择一种字符类型。",
    homeHeroDesc: "一个轻快的桌面小助手，把自动化测试、网络诊断、运维排障和 Linux 命令速查收在一起。",
    homeEnterWorkspace: "进入工作台",
    homeOpen: "打开",
    homeOpenNetTools: "打开 NetTools",
    homeWeather: "实时天气",
    homeWeatherLocating: "定位中",
    homeWeatherFetching: "正在获取当前位置天气",
    homeWeatherUnavailable: "未获取",
    homeWeatherRefreshHint: "点击刷新获取实时天气",
    weatherUnavailable: "天气不可用",
    weatherFailed: "获取失败",
    weatherServiceUnavailable: "天气服务暂不可用",
    humidity: "湿度",
    windSpeed: "风速",
    homeTest: "测试",
    homeRecordInspect: "录制 / 检查",
    homeNetwork: "网络",
    homeOps: "运维",
    homeTestToolsDesc: "工作台、元素拾取、浏览器调试和 Agent 助手统一收进测试工具箱。",
    homeNetToolsDesc: "Ping、DNS、Traceroute、端口扫描、测速、RFC 文档和网络监控都在这里。",
    homeOpsToolsDesc: "沙箱日志分析、配置文件解密和 Linux 常见命令库集中在运维工具箱。",
    homeRuntimeStatus: "运行状态",
    homeRuntimeDesc: "检查 Python 运行时和桌面自动化依赖，减少打包和执行前的不确定性。",
    homeCheck: "检查",
    serverLog: "服务日志",
    accessLog: "访问日志",
    logFilterPlaceholder: "过滤关键字...",
    ipAddress: "IP地址",
    allMethods: "全部方法",
    statusCode: "状态码",
    filterButton: "过滤",
    linesShown: (total, shown) => `${total} 行 (显示 ${shown} 行)`,
    accessRecordsEmpty: "无访问记录",
    accessRecordsZero: "0 条记录",
    accessLogHeader: "时间                      | IP地址         | 方法 | 路径                          | 状态 | 耗时   | User-Agent",
    accessRecordsShown: (total, shown) => `${total} 条访问记录 (显示 ${shown} 条)`,
    appIcon: "应用图标",
    appIconDefault: "默认使用: app-icon.ico",
    appIconCustom: (name) => `自定义: ${name}`,
    appIconHint: "选择自定义图标后，安装包图标、运行时标题栏图标和关于页图标都会使用该文件。Windows 建议使用 .ico。",
    packagerTitle: "可视化打包平台",
    packagerDesc: "构建 Electron 桌面安装包或 Web 服务器部署包",
    packagerTabElectron: "Electron 桌面包",
    packagerTabWeb: "Web 服务器包",
    packagerBasicInfo: "基本信息",
    packagerProductName: "产品名称",
    packagerProductNameHint: "最终生成产物文件名会包含此名称",
    packagerAppId: "应用 ID",
    packagerPlatform: "目标平台",
    packagerPlatformHint: "Windows 输出安装包/便携包；Linux 输出 AppImage/deb。",
    packagerVersion: "版本号",
    packagerBranch: "源分支",
    packagerBranchHint: "打包时会切换到此分支",
    packagerOutputConfig: "输出配置",
    packagerOutputDir: "输出目录",
    packagerOutputDirHint: "支持相对路径或绝对路径",
    packagerTargets: "输出产物",
    packagerAdvanced: "高级选项",
    packagerSkipPython: "跳过 Python 运行时准备",
    packagerRefreshPython: "强制刷新 Python 运行时",
    packagerWebConfig: "Web 服务器包配置",
    packagerWebNote: "Web 服务器包会将 src/server、src/renderer、src/shared、deploy 等目录打包为 Linux x64 部署用的 tar.gz 文件。",
    packagerStartBuild: "开始打包",
    packagerCancelBuild: "取消打包",
    packagerBuildLog: "构建日志",
    packagerArtifacts: "构建产物",
    packagerBuildFailed: "构建失败",
    packagerBuildComplete: "构建完成",
    packagerUnsupported: "当前运行环境不支持可视化打包，请使用 Web 服务器版。",
    packagerSelectTarget: "请至少选择一个输出产物",
    packagerStarting: "正在启动构建...",
    packagerStartFailed: "启动构建失败",
    packagerBuilding: "构建中...",
    packagerCancelRequested: "已请求取消构建",
    packagerCancelFailed: "取消构建失败",
    packagerCanceled: "已取消",
    packagerOpenUnsupported: "当前运行环境不支持打开打包产物。",
    setupArtifact: "安装包 (setup.exe)",
    portableArtifact: "便携包 (portable.exe)",
    debArtifact: "Deb 包 (.deb)",
    openArtifact: "打开",
    monitorLoadFailed: (message) => `监控数据加载失败: ${message}`,
    autoRefreshEveryFiveSeconds: "每 5 秒自动刷新",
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
    appName: "奥问",
    appSubtitle: "Desktop Automation and Diagnostics Toolkit",
    navHome: "Home",
    navTestTools: "TestTools",
    navNetTools: "NetTools",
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
    browserEngineNote: "Electron can embed Chromium. IE/Firefox cannot be embedded here, so 奥问 launches the installed browser for compatibility checks.",
    aboutIntro: "奥问 is an integrated desktop automation and diagnostics toolkit for automated testing, network diagnostics, operations troubleshooting, log analysis, and Linux command lookup.",
    version: "Version",
    userData: "User Data",
    coreFeatures: "Core Features",
    aboutFeatureDesktop: "TestTools covers window discovery, element picking, recording, code generation, browser debugging, and agent assistance.",
    aboutFeatureSandbox: "NetTools provides Ping, DNS, port scanning, Traceroute, speed tests, network monitoring, WHOIS, and network references.",
    aboutFeatureBrowser: "OpstTools brings together sandbox log analysis, config decryption, AI log analysis, the Linux command library, and Helm Chart generation.",
    aboutFeatureAgent: "Unified side navigation, top menu, theme support, Home weather, and toolbox search keep common workflows close.",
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
    loading: "Loading...",
    menuEdit: "Edit",
    menuView: "View",
    menuLanguage: "Language",
    menuTheme: "Theme",
    menuHelp: "Help",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    paste: "Paste",
    selectAll: "Select All",
    resetZoom: "Actual Size",
    zoomIn: "Zoom In",
    zoomOut: "Zoom Out",
    fullscreen: "Full Screen",
    chinese: "Simplified Chinese",
    openTestTools: "Open TestTools",
    menuWorkspace: "Workspace",
    menuPicked: "Pick Element",
    agentAssistant: "Agent Assistant",
    jsonToolkit: "JSON Toolkit",
    sqlFormatter: "SQL Formatter",
    passwordGenerator: "Password Generator",
    codeCrypto: "Code Crypto",
    openNetTools: "Open NetTools",
    pingTool: "Ping Tool",
    dnsLookup: "DNS Lookup",
    speedTest: "Speed Test",
    networkMonitor: "Network Monitor",
    portScan: "Port Scan",
    openOpsTools: "Open OpstTools",
    linuxCommandLib: "Linux Commands",
    helmChartGenerator: "Helm Chart Generator",
    quickGuide: "Quick Guide",
    featureGuide: "Feature Guide",
    viewLogs: "View Logs",
    about: "About",
    windowControls: "Window Controls",
    minimize: "Minimize",
    maximizeRestore: "Maximize / Restore",
    collapseSidebar: "Collapse Sidebar",
    expandSidebar: "Expand Sidebar",
    serverMonitorTitle: "Server Monitor",
    serverMonitorDesc: "Monitor server performance, service status, and system resources in real time",
    passwordSelectType: "Select at least one character type.",
    homeHeroDesc: "A lightweight desktop assistant that brings automated testing, network diagnostics, operations troubleshooting, and Linux command lookup together.",
    homeEnterWorkspace: "Enter Workspace",
    homeOpen: "Open",
    homeOpenNetTools: "Open NetTools",
    homeWeather: "Live Weather",
    homeWeatherLocating: "Locating",
    homeWeatherFetching: "Fetching local weather",
    homeWeatherUnavailable: "Unavailable",
    homeWeatherRefreshHint: "Click refresh to get live weather",
    weatherUnavailable: "Weather unavailable",
    weatherFailed: "Fetch failed",
    weatherServiceUnavailable: "Weather service unavailable",
    humidity: "Humidity",
    windSpeed: "Wind",
    homeTest: "Testing",
    homeRecordInspect: "Record / Inspect",
    homeNetwork: "Network",
    homeOps: "Ops",
    homeTestToolsDesc: "Workspace, element picking, browser debugging, and Agent Assistant live together in the testing toolbox.",
    homeNetToolsDesc: "Ping, DNS, Traceroute, port scanning, speed tests, RFC docs, and network monitoring are all here.",
    homeOpsToolsDesc: "Sandbox log analysis, config decryption, and common Linux commands are grouped in the operations toolbox.",
    homeRuntimeStatus: "Runtime Status",
    homeRuntimeDesc: "Check Python runtime and desktop automation dependencies before packaging or execution.",
    homeCheck: "Check",
    serverLog: "Server Log",
    accessLog: "Access Log",
    logFilterPlaceholder: "Filter keywords...",
    ipAddress: "IP Address",
    allMethods: "All Methods",
    statusCode: "Status",
    filterButton: "Filter",
    linesShown: (total, shown) => `${total} lines (${shown} shown)`,
    accessRecordsEmpty: "No access records",
    accessRecordsZero: "0 records",
    accessLogHeader: "Time                      | IP Address     | Method | Path                          | Status | Cost   | User-Agent",
    accessRecordsShown: (total, shown) => `${total} access records (${shown} shown)`,
    appIcon: "App Icon",
    appIconDefault: "Default: app-icon.ico",
    appIconCustom: (name) => `Custom: ${name}`,
    appIconHint: "After selecting a custom icon, installer icons, runtime title-bar icon, and About icon will all use it. .ico is recommended on Windows.",
    packagerBuildFailed: "Build failed",
    packagerBuildComplete: "Build complete",
    packagerUnsupported: "The current runtime does not support visual packaging. Use the web server edition.",
    packagerSelectTarget: "Select at least one artifact target",
    packagerStarting: "Starting build...",
    packagerStartFailed: "Failed to start build",
    packagerBuilding: "Building...",
    packagerCancelRequested: "Cancel requested",
    packagerCancelFailed: "Failed to cancel build",
    packagerCanceled: "Canceled",
    packagerOpenUnsupported: "The current runtime cannot open build artifacts.",
    setupArtifact: "Setup (setup.exe)",
    portableArtifact: "Portable (portable.exe)",
    debArtifact: "Deb package (.deb)",
    openArtifact: "Open",
    monitorLoadFailed: (message) => `Failed to load monitoring data: ${message}`,
    autoRefreshEveryFiveSeconds: "Auto refreshes every 5 seconds",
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
  sidebarCollapsed: false,
  appInfo: null,
  appMode: { mode: "portable", isCS: false, label: "Portable", features: {} },
  updateState: { checking: false, downloading: false, downloadProgress: 0, updateAvailable: false, latestVersion: null, downloaded: false, verified: false, forceUpdate: false, changelog: "", error: null },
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
  homeDashboard: { staticInfo: null, dynamicInfo: null, staticLoaded: false, staticLoading: false, dynamicLoading: false, dynamicTimer: null, clockTimer: null, adapters: [] },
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
    },
    regexToolkit: {
      pattern: "",
      text: "",
      flags: "g",
      error: "",
      matches: [],
      statusMsg: "当前标志: g(全局匹配)"
    },
    timestampConverter: {
      tsInput: "1779582801830",
      tsUnit: "ms",
      tsOutput: "",
      dtInput: "",
      dtOutput: ""
    },
    apiClient: {
      method: "GET",
      url: "",
      activeTab: "params",
      params: [],
      headers: [{ key: "Accept", value: "*/*", enabled: true }],
      bodyType: "none",
      bodyRaw: "",
      formData: [],
      authType: "none",
      authToken: "",
      authUser: "",
      authPass: "",
      cookies: [],
      preScript: "",
      postScript: "",
      settings: { timeout: 30000, followRedirects: true, sslVerify: true },
      validateResponse: false,
      response: null,
      sending: false,
      history: []
    },
    requestMonitor: {
      running: false,
      port: 9898,
      flows: [],
      selectedFlowId: null,
      detailTab: "request",
      filterProtocol: "all",
      filterStatus: "all",
      filterProcess: "all",
      searchQuery: "",
      exportFormat: "har",
      autoCapture: false,
      mitm: true,
      caInstalled: false,
    },
    routeManager: {
      activeTab: "table",
      routes: [],
      interfaces: [],
      selectedRoute: null,
      traceResult: [],
      traceTarget: "",
      isTracing: false,
      isAdmin: null,
      adminCheckTime: 0,
      logs: [],
      filters: {
        destination: "",
        gateway: "",
        interface: "",
        type: "all"
      },
      editingRoute: null,
      showAddForm: false,
      sortField: "metric",
      sortOrder: "asc",
      isLoading: false,
      proxyMonitor: {
        systemProxy: null,
        proxySoftware: [],
        suspiciousProcesses: [],
        listeningPorts: [],
        fullReport: null,
        isLoading: false,
        lastScanTime: null
      }
    }
  },
  opsTools: {
    active: "dashboard",
    search: "",
    aiLogAnalyzer: {
      selectedFile: null,
      fileName: '',
      userProblem: '',
      isAnalyzing: false,
      progress: 0,
      progressText: '',
      result: null,
      environment: null,
      history: []
    },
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
    iconPreviewUrl: "",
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
  globalSidebar: document.querySelector("#globalSidebar"),
  sidebarToggle: document.querySelector("#sidebarToggle"),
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
  appFavicon: document.querySelector("#appFavicon"),
  appTitleIcon: document.querySelector("#appTitleIcon"),
  aboutAppIcon: document.querySelector("#aboutAppIcon"),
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
  nettoolsApp: document.querySelector("#nettoolsApp"),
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
  pkgIconFile: document.querySelector("#pkgIconFile"),
  pkgIconPreviewImg: document.querySelector("#pkgIconPreviewImg"),
  pkgIconPreviewText: document.querySelector("#pkgIconPreviewText"),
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
  helm: `<path d="M5 7h14l-2 12H7L5 7Z"></path><path d="M8 7V5h8v2"></path><path d="M9 11h6M10 15h4"></path>`,
  proxyMonitor: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18" opacity=".4"/><circle cx="12" cy="12" r="3"/><path d="m10 8 1.5-3M14 8l-1.5-3" stroke="currentColor"/>`,
  apiClient: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/><path d="M6 11V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6" opacity=".35"/>`,
  routeManager: `<circle cx="6" cy="19" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 6.5a8.5 8.5 0 0 1-4.1 7.2L9 14l-2 3m9-11.5A8.5 8.5 0 0 0 15 10.5L13 14l2 3"/>`,
  "chevron-left": `<path d="m15 18-6-6 6-6"></path>`,
  "chevron-right": `<path d="m9 18 6-6-6-6"></path>`,
  clock: `<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 15"></polyline>`,
  regex: `<path d="M4 12h16M8 8v8M16 8v8M7 7l10 10M17 7 7 17"></path>`
};

const testTools = [
  { id: "workspace", title: "工作台", view: "workspace", icon: "workspace", tag: "自动化", group: "桌面自动化", desc: "检查目标窗口、编排动作步骤并生成 Python 自动化脚本。" },
  { id: "picked", title: "拾取元素", view: "picked", icon: "picked", tag: "元素识别", group: "桌面自动化", desc: "像开发者工具一样拾取控件信息，不污染录制步骤。" },
  { id: "browser", title: "浏览器调试", view: "browser", icon: "browser", tag: "兼容验证", group: "桌面自动化", desc: "内嵌 Chromium 调试页面，也可外部启动 IE/Chrome/Firefox。" },
  { id: "agent", title: "Agent 助手", view: "agent", icon: "agent", tag: "提示词", group: "桌面自动化", desc: "导出面向 Claude Code 等 agent 的脚本上下文和提示词。" },
  { id: "json", title: "JSON 工具箱", icon: "json", tag: "数据处理", group: "数据处理", desc: "格式化、压缩、转义、树形查看、JSON 比对，以及 XML/CSV/Go/C# 转换。" },
  { id: "sql", title: "SQL 格式化", icon: "sql", tag: "SQL", group: "数据处理", desc: "美化、压缩 SQL 语句，并支持关键字大写。" },
  { id: "regexToolkit", title: "正则表达式测试", icon: "regex", tag: "文本处理", group: "文本处理", desc: "实时正则匹配测试，高亮显示匹配结果，内置常用正则模板。" },
  { id: "timestampConverter", title: "时间戳转换", icon: "clock", tag: "时间处理", group: "文本处理", desc: "Unix时间戳与日期时间双向转换，支持秒级和毫秒级格式识别。" },
  { id: "password", title: "密码生成器", icon: "password", tag: "安全", group: "安全工具", desc: "按长度、字符集和数量生成安全随机密码。" },
  { id: "crypto", title: "代码加解密", icon: "crypto", tag: "编码加密", group: "安全工具", desc: "支持 Base64、URL、Hex、XOR、AES-CBC、AES-GCM 和 SHA-256。" },
  { id: "requestMonitor", title: "请求监控", icon: "requestMonitor", tag: "网络抓包", group: "网络工具", desc: "捕获并分析所有经过代理的HTTP/HTTPS网络请求，支持MITM解密。" },
  { id: "apiClient", title: "API 请求", icon: "apiClient", tag: "接口调试", group: "网络工具", desc: "类似 Postman 的 API 请求发送工具，支持 RESTful 接口调试与响应查看。" },
  { id: "routeManager", title: "路由管理", icon: "routeManager", tag: "网络路由", group: "网络工具", desc: "查询、编辑和管理系统路由表，支持路径追踪和可视化展示。" }
];

const opsTools = [
  { id: "sandboxLogs", title: "沙箱日志分析", view: "sandboxLogs", icon: "sandboxLogs", tag: "日志诊断", desc: "解析 Windows 沙箱关键流程节点，快速定位启动、策略和退出问题。" },
  { id: "configDecrypt", title: "配置文件解密", view: "configDecrypt", icon: "configDecrypt", tag: "配置排障", desc: "解密 local.conf、SpaceData、sdp 等客户端配置与缓存文件。" },
  { id: "aiLogAnalyzer", title: "AI日志分析", view: "aiLogAnalyzer", icon: "aiLogAnalyzer", tag: "智能分析", desc: "通过 Claude Code 对日志文件进行智能化分析，自动识别错误模式和提供解决方案。" },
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

const looseStaticTranslations = {
  "网络工程师工具箱": "Network Engineer Toolkit",
  "服务正常运行": "Services running",
  "系统状态": "System Status",
  "搜索工具...": "Search tools...",
  "网络工程师工具箱 · 智能测速 · 健康诊断": "Network Engineer Toolkit · Smart Speed Test · Health Diagnosis",
  "下载 MB/s": "Download MB/s",
  "上传 MB/s": "Upload MB/s",
  "开始智能测速": "Start Smart Speed Test",
  "重新测速": "Retest",
  "公网IP": "Public IP",
  "运营商": "ISP",
  "延迟": "Latency",
  "一键检测下载/上传速度、延迟、抖动": "One-click download/upload, latency, and jitter check",
  "全部工具": "All Tools",
  "快速入口": "Quick Links",
  "启动 →": "Launch ->",
  "基础工具": "Basic Tools",
  "诊断工具": "Diagnostic Tools",
  "配置工具": "Config Tools",
  "监控工具": "Monitoring Tools",
  "快速参考": "Quick Reference",
  "诊断调试": "Diagnostics",
  "核心功能": "Core",
  "查询工具": "Lookup",
  "计算工具": "Calculator",
  "知识库": "Knowledge Base",
  "参考手册": "Reference",
  "测试工具": "Testing",
  "网络参考": "Network Reference",
  "IP子网计算器": "IP Subnet Calculator",
  "公/私网IP判断": "Public/Private IP Check",
  "子网划分工具": "Subnet Planner",
  "MAC查询": "MAC Lookup",
  "Ping工具": "Ping Tool",
  "DNS查询": "DNS Lookup",
  "端口扫描": "Port Scan",
  "配置生成器": "Config Generator",
  "智能测速": "Smart Speed Test",
  "网络健康诊断": "Network Health Diagnosis",
  "WHOIS域名查询": "WHOIS Domain Lookup",
  "IP归属地查询": "IP Geolocation",
  "IP计算器": "IP Calculator",
  "IP知识库": "IP Knowledge Base",
  "常用端口列表": "Common Ports",
  "HTTP状态码": "HTTP Status Codes",
  "正则表达式测试": "Regex Tester",
  "DNS大全": "DNS Directory",
  "计算IP地址、子网掩码、广播地址等网络参数": "Calculate IP address, subnet mask, broadcast address, and other network parameters",
  "判断IP属于公网还是私网，展示RFC 1918私网范围与特殊地址": "Check whether an IP is public or private and show RFC 1918 and special ranges",
  "快速划分子网，生成子网分配表": "Split subnets quickly and generate an allocation table",
  "查询MAC地址厂商信息和OUI数据库": "Look up MAC vendor and OUI information",
  "测试网络连通性和延迟，实时流式输出": "Test connectivity and latency with real-time streaming output",
  "可视化追踪数据包路由路径": "Visualize packet route paths",
  "查询A、AAAA、CNAME、MX等8种记录类型": "Query A, AAAA, CNAME, MX, and other record types",
  "扫描开放端口和运行中的服务": "Scan open ports and running services",
  "生成路由器、交换机常用配置模板": "Generate common router and switch configuration templates",
  "实时监控网络状态和流量": "Monitor network status and traffic in real time",
  "SVG仪表盘动画，多节点选择，下载/上传/延迟/抖动/ISP检测": "SVG gauge animation, multi-node selection, download/upload/latency/jitter/ISP checks",
  "8站连通性批量检测，智能评分圆环，问题定位报告": "Batch connectivity checks, smart score ring, and troubleshooting report",
  "域名注册信息查询，隐私保护检测，状态码告警": "Query domain registration, privacy protection, and status warnings",
  "查询IP地址的地理位置、运营商、时区等详细信息": "Query IP geolocation, ISP, timezone, and details",
  "换算IP整数、二进制、反向解析和地址类型": "Convert IP integer, binary, reverse lookup, and address type",
  "IP地址体系、子网划分方法、RFC标准文档三大知识库": "IP addressing, subnetting, and RFC reference knowledge bases",
  "36个常用网络端口速查": "Quick reference for 36 common network ports",
  "HTTP响应状态码完整参考手册": "Complete HTTP response status reference",
  "实时匹配测试，内置常用模板": "Real-time matching with built-in templates",
  "全国DNS服务器地址速查表，支持点击复制和平台设置教程": "DNS server directory with copy and platform setup guides",
  "命令速查": "Command Lookup",
  "K8s 交付": "K8s Delivery",
  "Linux 常见命令": "Common Linux Commands",
  "AI日志分析": "AI Log Analysis",
  "智能分析": "Intelligent Analysis",
  "日志诊断": "Log Diagnostics",
  "配置排障": "Config Troubleshooting",
  "按首字母浏览 Linux 常用命令，查看参数、示例和 yum/apt 安装方式。": "Browse common Linux commands by initial letter with options, examples, and yum/apt install commands.",
  "通过表单生成 Chart.yaml、values.yaml 和常用 Kubernetes 模板。": "Generate Chart.yaml, values.yaml, and common Kubernetes templates from a form.",
  "解析 Windows 沙箱关键流程节点，快速定位启动、策略和退出问题。": "Parse key Windows sandbox flow nodes and quickly locate startup, policy, and exit issues.",
  "解密 local.conf、SpaceData、sdp 等客户端配置与缓存文件。": "Decrypt client config and cache files such as local.conf, SpaceData, and sdp.",
  "通过 Claude Code 对日志文件进行智能化分析，自动识别错误模式和提供解决方案。": "Use Claude Code to analyze log files, identify error patterns, and suggest solutions.",
  "打开": "Open",
  "全部": "All",
  "上一页": "Previous",
  "下一页": "Next",
  "没有匹配的命令。": "No matching commands.",
  "命令列表": "Command List",
  "命令类型": "Command Type",
  "可单选或多选": "Single or multi-select",
  "筛选后按首字母排序，右侧字母用于快速跳转": "Filtered results are sorted by initial letter; use the rail on the right for quick jumps",
  "参数、示例与安装": "Options, Examples, and Install",
  "软件包": "Package",
  "常用参数": "Common Options",
  "示例": "Examples"
};

const looseAdditionalTranslations = {
  "打开 →": "Open ->",
  "自动化测试工具箱": "Automation Testing Toolkit",
  "自动化测试工具箱 · 智能测速 · 健康诊断": "Automation Testing Toolkit · Smart Speed Test · Health Diagnosis",
  "桌面自动化": "Desktop Automation",
  "自动化": "Automation",
  "元素识别": "Element Recognition",
  "兼容验证": "Compatibility",
  "提示词": "Prompt",
  "数据处理": "Data Processing",
  "文本处理": "Text Processing",
  "时间处理": "Time Processing",
  "安全工具": "Security Tools",
  "安全": "Security",
  "编码加密": "Encoding / Crypto",
  "网络工具": "Network Tools",
  "网络抓包": "Traffic Capture",
  "接口调试": "API Debugging",
  "网络路由": "Network Routing",
  "其他": "Other",
  "测试套件": "Test Suite",
  "自动化 / JSON / SQL / 安全": "Automation / JSON / SQL / Security",
  "浏览器 / Agent / JSON / SQL": "Browser / Agent / JSON / SQL",
  "搜索测试工具...": "Search testing tools...",
  "当前工具为本地前端处理，数据不会离开应用": "This tool runs locally in the frontend; data stays in the app",
  "桌面自动化、数据处理、SQL、安全工具集中到一个入口。": "Desktop automation, data processing, SQL, and security tools in one place.",
  "工具数量": "Tool Count",
  "纯前端工具": "Frontend-only Tools",
  "目标窗口": "Target Window",
  "Linux 暂缓": "Linux deferred",
  "没有匹配的测试工具。": "No matching testing tools.",
  "快捷入口": "Quick Links",
  "检查目标窗口、编排动作步骤并生成 Python 自动化脚本。": "Inspect target windows, arrange action steps, and generate Python automation scripts.",
  "像开发者工具一样拾取控件信息，不污染录制步骤。": "Pick control details like DevTools without adding actions to the recording.",
  "内嵌 Chromium 调试页面，也可外部启动 IE/Chrome/Firefox。": "Debug pages in embedded Chromium, or launch IE/Chrome/Firefox externally.",
  "导出面向 Claude Code 等 agent 的脚本上下文和提示词。": "Export script context and prompts for agents such as Claude Code.",
  "格式化、压缩、转义、树形查看、JSON 比对，以及 XML/CSV/Go/C# 转换。": "Format, minify, escape, browse trees, compare JSON, and convert XML/CSV/Go/C#.",
  "美化、压缩 SQL 语句，并支持关键字大写。": "Format and minify SQL with optional keyword uppercasing.",
  "实时正则匹配测试，高亮显示匹配结果，内置常用正则模板。": "Test regular expressions in real time with highlights and built-in templates.",
  "Unix时间戳与日期时间双向转换，支持秒级和毫秒级格式识别。": "Convert Unix timestamps and date-time values with second/millisecond detection.",
  "按长度、字符集和数量生成安全随机密码。": "Generate secure random passwords by length, character set, and count.",
  "捕获并分析所有经过代理的HTTP/HTTPS网络请求，支持MITM解密。": "Capture and analyze HTTP/HTTPS traffic through the proxy with MITM decryption.",
  "类似 Postman 的 API 请求发送工具，支持 RESTful 接口调试与响应查看。": "Postman-like API request sender for REST debugging and response inspection.",
  "查询、编辑和管理 Windows 系统路由表，支持路径追踪和可视化展示。": "Query, edit, and manage the Windows routing table with route tracing and visualization.",
  "格式化 / 压缩": "Format / Minify",
  "可视化树": "Visual Tree",
  "JSON 比对": "JSON Diff",
  "JSON 转换": "JSON Convert",
  "格式化、压缩、转义、树形查看、差异比对和结构转换都在同一个页面完成。": "Format, minify, escape, browse trees, diff, and convert structures on one page.",
  "JSON 输入": "JSON Input",
  "处理结果": "Result",
  "点击左侧操作按钮生成结果。": "Use the action buttons on the left to generate a result.",
  "美化": "Format",
  "压缩": "Minify",
  "转义": "Escape",
  "反转义": "Unescape",
  "刷新树形视图": "Refresh Tree View",
  "左侧 JSON": "Left JSON",
  "右侧 JSON": "Right JSON",
  "开始比对": "Compare",
  "两段 JSON 内容一致。": "The two JSON documents are identical.",
  "转换类型": "Conversion Type",
  "转换": "Convert",
  "复制结果": "Copy Result",
  "输入": "Input",
  "转换结果": "Conversion Result",
  "选择转换类型后点击转换。": "Choose a conversion type, then click Convert.",
  "关键字大写": "Uppercase Keywords",
  "美化 SQL": "Format SQL",
  "压缩 SQL": "Minify SQL",
  "SQL 输入": "SQL Input",
  "输出": "Output",
  "点击美化或压缩生成 SQL。": "Click Format or Minify to generate SQL.",
  "使用浏览器安全随机数生成密码，支持自定义长度、数量和字符规则。": "Generate passwords using browser secure randomness with custom length, count, and rules.",
  "长度": "Length",
  "数量": "Count",
  "小写字母": "Lowercase",
  "大写字母": "Uppercase",
  "数字": "Numbers",
  "特殊符号": "Symbols",
  "排除相似字符": "Exclude Similar Characters",
  "生成密码": "Generate Passwords",
  "复制全部": "Copy All",
  "点击“生成密码”创建结果。": "Click Generate Passwords to create results.",
  "常见编码、摘要和对称加密工具，AES 支持向量输入。": "Common encoding, digest, and symmetric encryption tools. AES supports IV input.",
  "规则": "Rule",
  "操作": "Operation",
  "加密 / 编码": "Encrypt / Encode",
  "解密 / 解码": "Decrypt / Decode",
  "IV / 向量": "IV / Vector",
  "生成摘要": "Generate Digest",
  "执行": "Run",
  "错误": "Error",
  "点击执行生成结果。": "Click Run to generate a result.",
  "正则表达式": "Regular Expression",
  "输入正则表达式...": "Enter a regular expression...",
  "测试文本": "Test Text",
  "输入或粘贴要匹配的文本...": "Enter or paste text to match...",
  "等待输入测试文本...": "Waiting for test text...",
  "常用正则模板": "Common Regex Templates",
  "使用模板": "Use Template",
  "时间戳转换": "Timestamp Converter",
  "时间戳 → 日期": "Timestamp -> Date",
  "日期 → 时间戳": "Date -> Timestamp",
  "输入 Unix 时间戳...": "Enter a Unix timestamp...",
  "选择或输入日期时间...": "Select or enter date-time...",
  "输入时间戳后点击转换": "Enter a timestamp, then click Convert",
  "选择日期后点击转换": "Choose a date, then click Convert",
  "当前时间戳(秒):": "Current Timestamp (s):",
  "当前时间戳(毫秒):": "Current Timestamp (ms):",
  "无效的时间戳": "Invalid timestamp",
  "超出有效范围": "Out of valid range",
  "原始": "Raw",
  "无法解析的日期格式，请使用 YYYY-MM-DD HH:mm:ss 格式": "Unable to parse date. Use YYYY-MM-DD HH:mm:ss.",
  "值不同": "Value changed",
  "右侧新增": "Added on right",
  "右侧缺失": "Missing on right",
  "前置操作": "Pre-request",
  "后置操作": "Post-response",
  "设置": "Settings",
  "API 请求": "API Request",
  "构造并发送 HTTP 请求，查看完整响应数据。": "Build and send HTTP requests, then inspect the full response.",
  "HTTP 方法": "HTTP Method",
  "输入请求 URL，例如 https://api.example.com/getUsers": "Enter request URL, e.g. https://api.example.com/getUsers",
  "发送中...": "Sending...",
  "发送": "Send",
  "保存": "Save",
  "参数名": "Parameter Name",
  "参数值": "Parameter Value",
  "说明": "Description",
  "删除": "Delete",
  "+ 添加参数": "+ Add Parameter",
  "请求体内容...": "Request body...",
  "+ 添加字段": "+ Add Field",
  "Header 名称": "Header Name",
  "Header 值": "Header Value",
  "+ 添加 Header": "+ Add Header",
  "Cookie 名称": "Cookie Name",
  "Cookie 值": "Cookie Value",
  "+ 添加 Cookie": "+ Add Cookie",
  "输入 Bearer Token": "Enter Bearer Token",
  "用户名": "Username",
  "密码": "Password",
  "在发送请求前执行的 JavaScript 脚本。可用于动态修改请求参数、Headers 等。": "JavaScript executed before sending the request. Use it to modify parameters, headers, and more.",
  "在收到响应后执行的 JavaScript 测试脚本。可使用 pm.response 访问响应数据。": "JavaScript test script executed after the response. Use pm.response to access response data.",
  "请求超时 (ms)": "Request Timeout (ms)",
  "跟随重定向": "Follow Redirects",
  "验证 SSL 证书": "Verify SSL Certificate",
  "返回响应": "Response",
  "校验响应": "Validate Response",
  "点击\"发送\"获取响应": "Click \"Send\" to get a response",
  "点击\"发送\"按钮获取返回结果": "Click \"Send\" to get the response",
  "响应头": "Response Headers",
  "响应体为空": "Response body is empty",
  "在线": "Online",
  "离线": "Offline",
  "请求代理": "Request Proxy",
  "未启用": "Disabled",
  "清空历史": "Clear History",
  "回收站": "Recycle Bin",
  "监控中": "Monitoring",
  "端口": "Port",
  "启动": "Start",
  "开始": "Start",
  "抓包": "Capture",
  "安装证书": "Install Certificate",
  "证书已安装": "Certificate Installed",
  "系统代理已设置为": "System proxy is set to",
  "所有HTTP/HTTPS流量正在被捕获。": "All HTTP/HTTPS traffic is being captured.",
  "HTTPS解密已启用。": "HTTPS decryption is enabled.",
  "开启HTTPS开关以解密TLS流量。": "Turn on HTTPS to decrypt TLS traffic.",
  "点击": "Click",
  "开关自动设置系统代理，或手动配置代理为": "to set the system proxy automatically, or manually set the proxy to",
  "错误": "Error",
  "全部进程": "All Processes",
  "按URL或方法过滤...": "Filter by URL or method...",
  "条显示": "shown",
  "条总计": "total",
  "导出": "Export",
  "选择请求查看详情": "Select a request to view details",
  "等待请求中...": "Waiting for requests...",
  "启动监控以捕获流量": "Start monitoring to capture traffic",
  "方法": "Method",
  "状态": "Status",
  "大小": "Size",
  "耗时": "Time",
  "请求": "Request",
  "响应": "Response",
  "详细": "Details",
  "请求行": "Request Line",
  "请求头": "Request Headers",
  "无请求头": "No request headers",
  "请求体": "Request Body",
  "无请求体": "No request body",
  "状态行": "Status Line",
  "无响应头": "No response headers",
  "响应体": "Response Body",
  "无响应体": "No response body",
  "进程名称": "Process Name",
  "请求时间": "Request Time",
  "本地地址": "Local Address",
  "目标地址": "Remote Address",
  "协议": "Protocol",
  "状态码": "Status Code",
  "连接中": "Connecting",
  "等待中": "Waiting",
  "总耗时": "Total Time",
  "传输大小": "Transfer Size",
  "内容类型": "Content Type",
  "DNS查询": "DNS Lookup",
  "TCP连接": "TCP Connection",
  "TLS握手": "TLS Handshake",
  "服务器处理 (TTFB)": "Server Processing (TTFB)",
  "内容传输": "Content Transfer",
  "总计": "Total",
  "网络路由管理": "Network Route Management",
  "查询、编辑和管理系统路由表": "Query, edit, and manage the system routing table",
  "路由表": "Route Table",
  "网卡信息": "Network Interfaces",
  "路径追踪": "Route Trace",
  "路由编辑": "Route Editor",
  "代理监测": "Proxy Monitor",
  "操作日志": "Operation Logs",
  "正在加载路由表...": "Loading route table...",
  "暂无路由数据": "No route data",
  "刷新路由表": "Refresh Route Table",
  "搜索目标地址...": "Search destination...",
  "搜索网关...": "Search gateway...",
  "全部类型": "All Types",
  "默认路由": "Default Route",
  "主机路由": "Host Route",
  "子网路由": "Subnet Route",
  "本地回环": "Local Loopback",
  "目标网络 ↕": "Destination ↕",
  "子网掩码 ↕": "Subnet Mask ↕",
  "网关 ↕": "Gateway ↕",
  "接口": "Interface",
  "跃点数 ↕": "Metric ↕",
  "类型": "Type",
  "详情": "Details",
  "查看详情": "View Details",
  "正在加载网卡信息...": "Loading network interfaces...",
  "暂无网卡信息": "No network interface info",
  "刷新网卡信息": "Refresh Network Interfaces",
  "MAC地址:": "MAC Address:",
  "IPv4地址:": "IPv4 Address:",
  "子网掩码:": "Subnet Mask:",
  "默认网关:": "Default Gateway:",
  "DNS服务器:": "DNS Server:",
  "已启用": "Enabled",
  "已禁用": "Disabled",
  "目标IP或域名:": "Target IP or Domain:",
  "开始追踪": "Start Trace",
  "追踪中...": "Tracing...",
  "清空结果": "Clear Results",
  "请求超时": "Request Timeout",
  "权限状态:": "Permission Status:",
  "未检测": "Not checked",
  "已获取管理员权限": "Administrator permission granted",
  "无管理员权限": "No administrator permission",
  "检查权限": "Check Permission",
  "路由编辑操作需要管理员权限。请以管理员身份运行应用程序。": "Route editing requires administrator permission. Run the app as administrator.",
  "编辑现有路由": "Edit Existing Route",
  "添加新路由": "Add New Route",
  "目标网络 *:": "Destination *:",
  "网关地址 *:": "Gateway *:",
  "跃点数:": "Metric:",
  "添加路由": "Add Route",
  "请先加载路由表": "Load the route table first",
  "选择要编辑的路由": "Select a route to edit",
  "新目标网络:": "New Destination:",
  "新子网掩码:": "New Subnet Mask:",
  "新网关:": "New Gateway:",
  "新跃点数:": "New Metric:",
  "保存修改": "Save Changes",
  "删除此路由": "Delete This Route",
  "本地代理监测": "Local Proxy Monitor",
  "全面检测系统代理设置、第三方代理软件运行状态及网络端口监听情况": "Check system proxy settings, third-party proxy software, and listening network ports.",
  "扫描中...": "Scanning...",
  "全面扫描": "Full Scan",
  "系统代理": "System Proxy",
  "进程检测": "Process Scan",
  "上次扫描": "Last Scan",
  "系统级代理配置": "System Proxy Configuration",
  "点击\"系统代理\"按钮检测系统代理配置": "Click \"System Proxy\" to check system proxy configuration",
  "第三方代理软件": "Third-party Proxy Software",
  "未检测到已知代理软件": "No known proxy software detected",
  "支持": "Supports",
  "可疑进程": "Suspicious Processes",
  "未发现可疑代理进程": "No suspicious proxy processes found",
  "代理端口监听": "Proxy Port Listeners",
  "未检测到常见代理端口监听": "No common proxy listening ports detected",
  "监控端口": "Monitored ports",
  "正在分析系统代理状态...": "Analyzing system proxy status...",
  "代理状态:": "Proxy Status:",
  "已开启": "Enabled",
  "未开启": "Disabled",
  "代理类型:": "Proxy Type:",
  "检测数量:": "Detected Count:",
  "风险等级:": "Risk Level:",
  "低": "Low",
  "中": "Medium",
  "高": "High",
  "HTTP代理:": "HTTP Proxy:",
  "HTTPS代理:": "HTTPS Proxy:",
  "FTP代理:": "FTP Proxy:",
  "SOCKS代理:": "SOCKS Proxy:",
  "PAC地址:": "PAC URL:",
  "例外列表:": "Bypass List:",
  "自动检测:": "Auto Detect:",
  "系统代理当前未启用": "System proxy is currently disabled",
  "如需使用代理，请在系统设置中手动配置或通过第三方软件自动设置": "To use a proxy, configure it in system settings or through third-party software.",
  "预期端口:": "Expected Ports:",
  "无固定端口": "No fixed port",
  "相关进程:": "Related Processes:",
  "运行中": "Running",
  "进程名": "Process Name",
  "内存占用": "Memory",
  "常见代理端口": "Common Proxy Ports",
  "其他可能端口": "Other Possible Ports",
  "监听地址": "Listen Address",
  "代理端口": "Proxy Port",
  "暂无操作日志": "No operation logs",
  "执行路由编辑操作后，日志将显示在这里": "Logs will appear here after route edits.",
  "时间": "Time",
  "操作类型": "Operation Type",
  "用户": "User",
  "成功": "Success",
  "失败": "Failed",
  "路由详情": "Route Details",
  "目标网络:": "Destination:",
  "网关:": "Gateway:",
  "路由类型:": "Route Type:",
  "追踪到此网关": "Trace to This Gateway",
  "编辑此路由": "Edit This Route",
  "运维排障工具箱": "Operations Troubleshooting Toolkit",
  "运维套件": "Ops Suite",
  "搜索 Linux 命令、参数或示例...": "Search Linux commands, options, or examples...",
  "修改表单后实时生成 Helm Chart...": "Edit the form to generate Helm Chart in real time...",
  "搜索运维工具...": "Search operations tools...",
  "把排障、解密和 Linux 命令速查放在同一个运维入口。": "Troubleshooting, decryption, and Linux command lookup in one operations entry.",
  "内置模块": "Built-in Modules",
  "支持包管理": "Package Managers",
  "常用工具": "Common Tools",
  "没有匹配的运维工具。": "No matching operations tools.",
  "返回首页": "Back Home",
  "模型:": "Model:",
  "日志分析技能:": "Log Analysis Skill:",
  "已安装": "Installed",
  "未安装": "Not Installed",
  "已配置": "Configured",
  "未配置": "Not Configured",
  "使用指引": "Guide",
  "历史记录": "History",
  "上传日志": "Upload Log",
  "移除文件": "Remove File",
  "点击或拖拽日志文件到此处": "Click or drag a log file here",
  "支持 .log .txt .zip .json 格式": "Supports .log .txt .zip .json",
  "问题现象": "Problem",
  "请描述遇到的问题，例如：客户端无法连接，提示隧道建立失败": "Describe the issue, e.g. the client cannot connect and reports tunnel setup failure.",
  "分析中...": "Analyzing...",
  "开始分析": "Start Analysis",
  "停止分析": "Stop Analysis",
  "正在准备...": "Preparing...",
  "分析结果": "Analysis Result",
  "分析结果将在这里显示...": "Analysis results will appear here...",
  "问题概述": "Summary",
  "错误类型": "Error Types",
  "关键错误详情": "Critical Error Details",
  "未知错误": "Unknown Error",
  "信息:": "Info:",
  "解决方案:": "Solution:",
  "根本原因": "Root Cause",
  "建议": "Recommendations",
  "受影响组件": "Affected Components",
  "后续步骤": "Next Steps",
  "Helm Chart 生成器": "Helm Chart Generator",
  "支持导入 YAML、生成多环境 values，并调用本机 helm 做 lint/template/package。": "Import YAML, generate multi-environment values, and run local helm lint/template/package.",
  "基础信息": "Basic Info",
  "Chart 名称": "Chart Name",
  "命名空间": "Namespace",
  "Chart 版本": "Chart Version",
  "App 版本": "App Version",
  "描述": "Description",
  "镜像与工作负载": "Image and Workload",
  "镜像地址": "Image Repository",
  "镜像 Tag": "Image Tag",
  "拉取策略": "Pull Policy",
  "镜像凭据": "Image Pull Secrets",
  "多个用英文逗号分隔": "Separate multiple values with commas",
  "副本数": "Replicas",
  "容器端口": "Container Port",
  "生成 Service": "Generate Service",
  "生成 Ingress": "Generate Ingress",
  "Service 类型": "Service Type",
  "Service 端口": "Service Port",
  "Ingress 域名": "Ingress Host",
  "Ingress 路径": "Ingress Path",
  "配置、安全与弹性": "Config, Security, and Resilience",
  "生成 ConfigMap": "Generate ConfigMap",
  "生成 Secret": "Generate Secret",
  "资源限制": "Resource Limits",
  "健康检查": "Health Checks",
  "环境变量 / ConfigMap": "Environment / ConfigMap",
  "KEY=value，每行一个": "KEY=value, one per line",
  "Secret 数据": "Secret Data",
  "探针路径": "Probe Path",
  "HPA 最小副本": "HPA Min Replicas",
  "HPA 最大副本": "HPA Max Replicas",
  "HPA CPU 目标%": "HPA CPU Target %",
  "Chart 文件": "Chart Files",
  "个文件，纯前端实时生成": "files, generated in the frontend",
  "复制当前文件": "Copy Current File",
  "下载当前文件": "Download Current File",
  "环境配置": "Environment Config",
  "环境命名空间": "Environment Namespace",
  "环境镜像 Tag": "Environment Image Tag",
  "环境副本数": "Environment Replicas",
  "环境域名": "Environment Domain",
  "多环境 values 已关闭，helm lint/template 将只使用默认 values.yaml。": "Multi-environment values are disabled. helm lint/template will use the default values.yaml only.",
  "第二期能力": "Phase 2 Features",
  "导入已有 YAML": "Import Existing YAML",
  "模板变量化程度": "Template Variable Level",
  "低：直接 YAML，少量变量": "Low: direct YAML with few variables",
  "中：标准 Helm values": "Medium: standard Helm values",
  "高：标准模板 + PDB": "High: standard templates + PDB",
  "生成 values-dev/test/prod.yaml": "Generate values-dev/test/prod.yaml",
  "运行中": "Running",
  "通过": "Passed",
  "Helm 校验": "Helm Validation",
  "错误定位": "Error Hints",
  "产物": "Artifacts",
  "YAML 导入": "YAML Import",
  "已按常见字段提取镜像、副本、端口、Ingress 和环境变量，可继续微调后生成 Chart。": "Extracted image, replicas, ports, Ingress, and environment variables from common fields. You can fine-tune and generate the Chart.",
  "正在调用本机 helm...": "Calling local helm...",
  "支持类型筛选、搜索、右侧首字母跳转、分页和命令详情。": "Supports type filters, search, right-side initial navigation, pagination, and command details.",
  "文件操作": "File Operations",
  "系统管理": "System Management",
  "开发工具": "Developer Tools",
  "包管理": "Package Management",
  "数据库": "Database",
  "日志文本": "Logs / Text",
  "权限安全": "Permissions / Security",
  "已停止": "Stopped",
  "不支持的文件格式！请上传 .log/.txt/.zip/.json/.xml/.csv 文件": "Unsupported file format. Upload a .log/.txt/.zip/.json/.xml/.csv file.",
  "无法获取文件路径，请使用\"点击选择文件\"方式上传": "Unable to get the file path. Use \"click to select file\" to upload.",
  "无法自动定位文件，请使用\"点击选择文件\"方式手动选择": "Unable to locate the file automatically. Use \"click to select file\" manually.",
  "文件选择功能不可用": "File selection is unavailable.",
  "选择文件失败": "Failed to select file",
  "请先选择日志文件": "Select a log file first.",
  "分析失败": "Analysis failed",
  "分析完成": "Analysis complete",
  "正在初始化...": "Initializing...",
  "暂无历史记录": "No history records.",
  "代理功能需要桌面版应用": "Proxy features require the desktop app.",
  "仅Windows桌面版支持本地代理抓包": "Local proxy capture is only supported on Windows desktop edition.",
  "版不支持本地代理抓包": " edition does not support local proxy capture.",
  "版不支持本地代理抓包和系统代理注入": " edition does not support local proxy capture and system proxy injection.",
  "版不支持本地代理抓包功能": " edition does not support local proxy capture feature.",
  "仅Windows桌面版支持启动本地代理服务器、抓取HTTP/HTTPS流量、注入系统代理": "Only Windows desktop edition supports starting local proxy server, capturing HTTP/HTTPS traffic, and injecting system proxy.",
  "不支持": "not supported",
  "启动代理失败": "Failed to start proxy",
  "注入系统代理失败": "Failed to inject system proxy",
  "HTTPS解密需要先安装CA证书。\n请点击「安装证书」按钮将CA根证书安装到系统信任列表。": "Install the CA certificate before enabling HTTPS decryption.\nClick \"Install Certificate\" to add the CA root certificate to the system trust store.",
  "设置MITM失败": "Failed to set MITM",
  "CA证书安装需要桌面版应用": "CA certificate installation requires the desktop app.",
  "是否将 AutoWin Studio 代理CA根证书安装到系统信任列表？\n\n这是解密HTTPS流量所必需的。\n可能需要管理员权限。": "Install the AutoWin Studio proxy CA root certificate into the system trust store?\n\nThis is required to decrypt HTTPS traffic.\nAdministrator permission may be required.",
  "CA证书安装成功！": "CA certificate installed successfully.",
  "安装失败": "Installation failed",
  "安装错误": "Installation error",
  "API请求功能不可用": "API request feature is unavailable.",
  "请求失败": "Request failed",
  "JSON → CSV 需要对象或对象数组。": "JSON -> CSV requires an object or an array of objects.",
  "Hex 长度必须为偶数。": "Hex length must be even.",
  "XOR 需要输入 Key。": "XOR requires a key.",
  "JSON 解析失败": "JSON parse failed",
  "左侧 JSON 解析失败": "Left JSON parse failed",
  "右侧 JSON 解析失败": "Right JSON parse failed",
  "邮箱地址": "Email Address",
  "手机号（中国）": "Mobile Number (China)",
  "IP 地址（IPv4）": "IP Address (IPv4)",
  "身份证号": "Chinese ID Number",
  "日期（YYYY-MM-DD）": "Date (YYYY-MM-DD)",
  "中文字符": "Chinese Characters",
  "等待开始 Ping...": "Waiting to start Ping...",
  "点击计算生成子网分配表。": "Click Calculate to generate the subnet allocation table.",
  "输入域名并选择记录类型后开始查询。": "Enter a domain and choose a record type to query.",
  "默认扫描内置36个常用端口，也支持自定义端口范围。": "By default, scans the built-in 36 common ports. Custom ranges are also supported.",
  "输入目标主机后开始追踪路由路径。": "Enter a target host to trace the route path.",
  "测速中...": "Speed testing...",
  "待测速": "Ready to test",
  "开始测速": "Start Speed Test",
  "完成": "Complete",
  "完成于": "Completed at",
  "选择节点开始测速": "Choose a node to start the speed test",
  "连接节点中...": "Connecting to node...",
  "下载测试中...": "Testing download...",
  "上传测试中...": "Testing upload...",
  "请输入合法IPv4地址。": "Enter a valid IPv4 address.",
  "CIDR前缀必须在0-32之间。": "CIDR prefix must be between 0 and 32.",
  "子网位数过大，CIDR不能超过/32。": "Subnet bits are too large. CIDR cannot exceed /32.",
  "一次最多生成512个子网。": "At most 512 subnets can be generated at once.",
  "请输入12位十六进制MAC地址。": "Enter a 12-digit hexadecimal MAC address.",
  "Ping启动失败": "Failed to start Ping",
  "Ping执行失败": "Ping failed",
  "DNS查询失败": "DNS query failed",
  "正在连接测速节点...": "Connecting to speed test node...",
  "测速失败": "Speed test failed",
  "请输入IP地址": "Enter an IP address.",
  "判断失败": "Check failed",
  "查询失败": "Query failed",
  "智能测速引擎不可用，请使用基础测速工具": "Smart speed test engine is unavailable. Use the basic speed test tool.",
  "请输入域名": "Enter a domain.",
  "API不可用": "API unavailable",
  "全面扫描失败": "Full scan failed",
  "检测系统代理失败": "System proxy check failed",
  "检测代理进程失败": "Proxy process scan failed",
  "检测端口监听失败": "Port listener scan failed",
  "加载路由表失败": "Failed to load route table",
  "加载网卡信息失败": "Failed to load network interfaces",
  "请输入目标IP地址或域名": "Enter a target IP address or domain.",
  "路径追踪失败": "Route trace failed",
  "检查管理员权限失败": "Failed to check administrator permission",
  "请填写所有必填字段（目标网络、子网掩码、网关）": "Fill in all required fields: destination, subnet mask, and gateway.",
  "请填写所有必填字段": "Fill in all required fields.",
  "添加路由失败": "Failed to add route",
  "路由添加成功": "Route added successfully",
  "修改路由失败": "Failed to modify route",
  "路由修改成功": "Route modified successfully",
  "请先选择要删除的路由": "Select a route to delete first.",
  "删除路由失败": "Failed to delete route",
  "路由删除成功": "Route deleted successfully",
  "加载操作日志失败": "Failed to load operation logs",
  "无法解析域名": "Unable to resolve domain",
  "选择文件失败": "Failed to select file",
  "历史分析记录": "Analysis History",
  "条": "items",
  "代码已复制到剪贴板": "code copied to clipboard"
};

const looseSegmentTranslations = [
  ["自动化测试工具箱", "Automation Testing Toolkit"],
  ["网络工程师工具箱", "Network Engineer Toolkit"],
  ["运维排障工具箱", "Operations Troubleshooting Toolkit"],
  ["桌面自动化", "Desktop Automation"],
  ["数据处理", "Data Processing"],
  ["文本处理", "Text Processing"],
  ["安全工具", "Security Tools"],
  ["网络工具", "Network Tools"],
  ["网络路由", "Network Routing"],
  ["接口调试", "API Debugging"],
  ["网络抓包", "Traffic Capture"],
  ["元素识别", "Element Recognition"],
  ["兼容验证", "Compatibility"],
  ["时间处理", "Time Processing"],
  ["编码加密", "Encoding / Crypto"],
  ["运行环境", "Runtime"],
  ["配置文件", "Config File"],
  ["沙箱日志", "Sandbox Logs"],
  ["日志分析", "Log Analysis"],
  ["路径追踪", "Route Trace"],
  ["系统代理", "System Proxy"],
  ["代理软件", "Proxy Software"],
  ["可疑进程", "Suspicious Processes"],
  ["端口监听", "Port Listeners"],
  ["路由详情", "Route Details"],
  ["路由", "Route"],
  ["操作日志", "Operation Logs"],
  ["管理员权限", "Administrator Permission"],
  ["子网掩码", "Subnet Mask"],
  ["目标网络", "Destination"],
  ["默认网关", "Default Gateway"],
  ["网络接口", "Network Interface"],
  ["命令列表", "Command List"],
  ["命令类型", "Command Type"],
  ["常用参数", "Common Options"],
  ["常用工具", "Common Tools"],
  ["快捷入口", "Quick Links"],
  ["全部工具", "All Tools"],
  ["全部类型", "All Types"],
  ["全部进程", "All Processes"],
  ["返回首页", "Back Home"],
  ["检查权限", "Check Permission"],
  ["开始分析", "Start Analysis"],
  ["停止分析", "Stop Analysis"],
  ["开始追踪", "Start Trace"],
  ["清空结果", "Clear Results"],
  ["刷新日志", "Refresh Logs"],
  ["刷新路由表", "Refresh Route Table"],
  ["刷新网卡信息", "Refresh Interfaces"],
  ["全面扫描", "Full Scan"],
  ["进程检测", "Process Scan"],
  ["端口扫描", "Port Scan"],
  ["完成于", "Completed at"],
  ["待测速", "Ready to test"],
  ["开始测速", "Start Speed Test"],
  ["测速中", "Speed testing"],
  ["选择节点开始测速", "Choose a node to start the speed test"],
  ["系统状态", "System Status"],
  ["服务正常运行", "Services Running"],
  ["搜索工具", "Search Tools"],
  ["搜索测试工具", "Search Testing Tools"],
  ["搜索运维工具", "Search Ops Tools"],
  ["没有匹配", "No matching"],
  ["正在加载", "Loading"],
  ["正在分析", "Analyzing"],
  ["正在追踪", "Tracing"],
  ["正在准备", "Preparing"],
  ["扫描中", "Scanning"],
  ["查询中", "Querying"],
  ["分析中", "Analyzing"],
  ["运行中", "Running"],
  ["已停止", "Stopped"],
  ["已开启", "Enabled"],
  ["未开启", "Disabled"],
  ["已启用", "Enabled"],
  ["未启用", "Disabled"],
  ["已安装", "Installed"],
  ["未安装", "Not Installed"],
  ["已配置", "Configured"],
  ["未配置", "Not Configured"],
  ["未设置", "Not Set"],
  ["未检测", "Not Checked"],
  ["未发现", "Not Found"],
  ["未选择", "Not Selected"],
  ["未命中", "Not Hit"],
  ["未知错误", "Unknown Error"],
  ["未知", "Unknown"],
  ["失败", "Failed"],
  ["成功", "Success"],
  ["通过", "Passed"],
  ["错误", "Error"],
  ["警告", "Warning"],
  ["信息", "Info"],
  ["详情", "Details"],
  ["操作", "Actions"],
  ["状态", "Status"],
  ["类型", "Type"],
  ["名称", "Name"],
  ["地址", "Address"],
  ["端口", "Port"],
  ["网关", "Gateway"],
  ["接口", "Interface"],
  ["跃点", "Metric"],
  ["用户", "User"],
  ["时间", "Time"],
  ["方法", "Method"],
  ["协议", "Protocol"],
  ["大小", "Size"],
  ["耗时", "Time"],
  ["总计", "Total"],
  ["总主机数", "Total Hosts"],
  ["可用主机数", "Usable Hosts"],
  ["网络地址", "Network Address"],
  ["广播地址", "Broadcast Address"],
  ["可用范围", "Usable Range"],
  ["主机数", "Hosts"],
  ["公网IP", "Public IP"],
  ["运营商", "ISP"],
  ["延迟", "Latency"],
  ["下载", "Download"],
  ["上传", "Upload"],
  ["复制", "Copy"],
  ["保存", "Save"],
  ["删除", "Delete"],
  ["取消", "Cancel"],
  ["清空", "Clear"],
  ["刷新", "Refresh"],
  ["打开", "Open"],
  ["启动", "Start"],
  ["开始", "Start"],
  ["选择", "Select"],
  ["切换到", "Switch to"],
  ["填入", "Enter"],
  ["运行", "Run"],
  ["重启服务", "restart the service"],
  ["刷新DNS缓存", "flush the DNS cache"],
  ["按钮", "button"],
  ["标签页", "tab"],
  ["备用", "alternate"],
  ["首选", "preferred"],
  ["保存", "Save"],
  ["退出", "Exit"],
  ["验证", "Verify"],
  ["停止", "Stop"],
  ["查询", "Query"],
  ["计算", "Calculate"],
  ["生成", "Generate"],
  ["转换", "Convert"],
  ["输入", "Input"],
  ["输出", "Output"],
  ["结果", "Result"],
  ["说明", "Description"],
  ["设置", "Settings"],
  ["首页", "Home"],
  ["全部", "All"],
  ["其他", "Other"],
  ["个", ""],
  ["条", "items"]
].sort((left, right) => right[0].length - left[0].length);

let looseReverseTranslations = null;
let looseLocalizationObserver = null;
let looseLocalizationActive = false;

function buildLooseTranslationMap() {
  const map = new Map([...Object.entries(looseStaticTranslations), ...Object.entries(looseAdditionalTranslations)]);
  Object.keys(i18n.zh).forEach((key) => {
    const zh = i18n.zh[key];
    const en = i18n.en[key];
    if (typeof zh === "string" && typeof en === "string" && zh !== en) map.set(zh, en);
  });
  return map;
}

function looseTranslationMap() {
  const map = buildLooseTranslationMap();
  if (state.language === "en") return map;
  if (!looseReverseTranslations || looseReverseTranslations.size !== map.size) {
    looseReverseTranslations = new Map(Array.from(map.entries()).map(([zh, en]) => [en, zh]));
  }
  return looseReverseTranslations;
}

function translateLooseText(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return text;
  const leading = String(text).match(/^\s*/)?.[0] || "";
  const trailing = String(text).match(/\s*$/)?.[0] || "";
  const map = looseTranslationMap();
  let translated = map.get(trimmed);
  if (!translated && state.language === "en") {
    translated = trimmed
      .replace(/^共 (\d+) 个工具$/, "$1 tools")
      .replace(/^(\d+) 个工具$/, "$1 tools")
      .replace(/^共 (\d+) 条 \/ 总计 (\d+) 条$/, "$1 of $2 rows")
      .replace(/^共 (\d+) 个网络接口$/, "$1 network interfaces")
      .replace(/^共 (\d+) 条操作记录$/, "$1 operation records")
      .replace(/^命令列表 (\d+) 条$/, "Command List $1 items")
      .replace(/^(\d+) 个子网$/, "$1 subnets")
      .replace(/^(\d+) 条记录$/, "$1 records")
      .replace(/^(\d+) 条显示$/, "$1 shown")
      .replace(/^(\d+) 条总计$/, "$1 total")
      .replace(/^匹配数量：(\d+)$/, "Matches: $1")
      .replace(/^路由路径 \((\d+) 跳\)$/, "Route path ($1 hops)")
      .replace(/^常见代理端口 \((\d+)\)$/, "Common proxy ports ($1)")
      .replace(/^其他可能端口 \((\d+)\)$/, "Other possible ports ($1)")
      .replace(/^检测到 (\d+) 个可能与代理相关的可疑进程$/, "$1 suspicious proxy-related processes detected")
      .replace(/^历史记录 \((\d+)\)$/, "History ($1)")
      .replace(/^回收站 \((\d+)\)$/, "Recycle Bin ($1)")
      .replace(/^已导入：(.+)$/, "Imported: $1")
      .replace(/^确定要删除路由 (.+) → (.+) 吗？$/, "Delete route $1 -> $2?")
      .replace(/^产物：(.+)$/, "Artifacts: $1");
  }
  if (!translated && state.language === "en") {
    translated = translateTextBySegments(trimmed);
  }
  return translated && translated !== trimmed ? `${leading}${translated}${trailing}` : text;
}

function translateTextBySegments(text) {
  if (!/[\u4e00-\u9fff]/.test(text)) return "";
  let translated = text;
  for (const [zh, en] of looseSegmentTranslations) {
    translated = translated.split(zh).join(en);
  }
  translated = translated
    .replace(/（/g, " (")
    .replace(/）/g, ")")
    .replace(/：/g, ": ")
    .replace(/，/g, ", ")
    .replace(/。/g, ".")
    .replace(/；/g, "; ")
    .replace(/、/g, ", ")
    .replace(/→/g, "->")
    .replace(/\s+/g, " ")
    .trim();
  return translated !== text ? translated : "";
}

function uiText(text) {
  return translateLooseText(text);
}

function uiError(prefix, detail = "") {
  const message = detail ? uiText(detail) : "";
  return message ? `${uiText(prefix)}: ${message}` : uiText(prefix);
}

function uiLocale() {
  return state.language === "en" ? "en-US" : "zh-CN";
}

function shouldSkipLooseLocalization(node) {
  const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  if (!element) return true;
  return Boolean(element.closest("script,style,textarea,pre,code,#logOutput,#codeOutput,#sandboxRawLog,#configDecryptOutput,.nt-terminal,.helm-preview"));
}

function localizeRenderedContent(root = document.body) {
  if (!root || looseLocalizationActive) return;
  looseLocalizationActive = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      if (shouldSkipLooseLocalization(node)) return;
      const translated = translateLooseText(node.nodeValue);
      if (translated !== node.nodeValue) node.nodeValue = translated;
    });
    const attrNodes = root.querySelectorAll?.("[placeholder], [title], [aria-label]") || [];
    attrNodes.forEach((node) => {
      ["placeholder", "title", "aria-label"].forEach((attrName) => {
        if (!node.hasAttribute(attrName)) return;
        const value = node.getAttribute(attrName);
        const translated = translateLooseText(value);
        if (translated !== value) node.setAttribute(attrName, translated);
      });
    });
  } finally {
    looseLocalizationActive = false;
  }
}

function installLooseLocalizationObserver() {
  if (looseLocalizationObserver || !document.body) return;
  looseLocalizationObserver = new MutationObserver((mutations) => {
    if (state.language !== "en" || looseLocalizationActive) return;
    const roots = new Set();
    mutations.forEach((mutation) => {
      if (mutation.type === "childList") {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) roots.add(node);
          else if (node.parentElement) roots.add(node.parentElement);
        });
      } else if (mutation.type === "characterData" && mutation.target.parentElement) {
        roots.add(mutation.target.parentElement);
      } else if (mutation.type === "attributes" && mutation.target.nodeType === Node.ELEMENT_NODE) {
        roots.add(mutation.target);
      }
    });
    if (!roots.size) return;
    requestAnimationFrame(() => roots.forEach((root) => localizeRenderedContent(root)));
  });
  looseLocalizationObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["placeholder", "title", "aria-label"]
  });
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
  if (window.__AUTOWIN_WEB_EDITION__) return false;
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
    const text = t(node.dataset.i18n);
    const label = node.querySelector?.(".nav-label");
    if (label) {
      label.textContent = text;
      node.title = text;
      node.setAttribute("aria-label", text);
      return;
    }
    node.textContent = text;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
  });

  window.dispatchEvent(new CustomEvent("autowin:language-change", { detail: { language: state.language } }));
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
  if (document.querySelector("#nettoolsView")?.classList.contains("active")) localizeRenderedContent(els.nettoolsApp);
  if (document.querySelector("#doctorView")?.classList.contains("active")) refreshMonitor();
  if (document.querySelector("#monitorServerView")?.classList.contains("active")) refreshServerMonitor();
  if (document.querySelector("#packagerView")?.classList.contains("active")) renderPackagerUi();
  renderHomeWeather();
  applyLicenseGate();
  localizeRenderedContent(document.body);
}

function applyTheme(theme) {
  state.theme = ["light", "dark", "system"].includes(theme) ? theme : "system";
  document.documentElement.dataset.theme = state.theme;
}

function closeAppMenus() {
  document.querySelectorAll(".app-menu-popover.open").forEach((panel) => panel.classList.remove("open"));
  document.querySelectorAll(".app-menu-title.active").forEach((button) => button.classList.remove("active"));
}

function applySidebarCollapsed() {
  const sb = els.globalSidebar;
  const btn = els.sidebarToggle;
  if (!sb || !btn) return;
  const c = state.sidebarCollapsed;
  sb.classList.toggle("collapsed", c);
  btn.title = c ? t("expandSidebar") : t("collapseSidebar");
  btn.setAttribute("aria-label", btn.title);
  btn.setAttribute("aria-expanded", String(!c));
  btn.innerHTML = c
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"></path></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"></path></svg>`;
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
  state.opsTools.active = ["linux", "helm", "aiLogAnalyzer"].includes(value) ? value : "dashboard";
  switchView("opstools");
  
  if (value === "aiLogAnalyzer") {
    checkAiLogAnalyzerEnvironment();
  }
}

async function checkAiLogAnalyzerEnvironment() {
  try {
    const result = await api.logAnalyzerCheckEnvironment();
    if (result.success) {
      state.opsTools.aiLogAnalyzer.environment = result.data;
      renderOpsTools();
    }
  } catch (error) {
    console.error('检查环境失败:', error);
  }
}

async function handleAiLogAnalyzerAction(action, event) {
  const ai = state.opsTools.aiLogAnalyzer;

  switch (action) {
    case 'backHome':
      openOpsToolsFromMenu('dashboard');
      break;

    case 'selectFile':
      selectLogFile();
      break;

    case 'removeFile':
      ai.selectedFile = null;
      ai.fileName = '';
      renderOpsTools();
      break;

    case 'startAnalysis':
      await startLogAnalysis();
      break;

    case 'stopAnalysis':
      await stopLogAnalysis();
      break;

    case 'showGuide':
      showAiLogAnalyzerGuide();
      break;

    case 'showHistory':
      showAiLogAnalyzerHistory();
      break;
  }
}

function selectLogFile() {
  if (!api.logAnalyzerSelectFile) {
    alert(uiText('文件选择功能不可用'));
    return;
  }
  
  api.logAnalyzerSelectFile().then(result => {
    if (result.success && result.data && !result.canceled) {
      state.opsTools.aiLogAnalyzer.selectedFile = result.data.path;
      state.opsTools.aiLogAnalyzer.fileName = result.data.name;
      renderOpsTools();
    }
  }).catch(error => {
    console.error('选择文件失败:', error);
    alert(uiError('选择文件失败', error.message));
  });
}

function setupDragAndDrop() {
  const dropZone = document.querySelector('.ala-drop-zone');
  if (!dropZone) return;

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add('drag-over');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove('drag-over');
    }, false);
  });

  dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleDroppedFile(files[0]);
    }
  }, false);
}

function handleDroppedFile(file) {
  const validExtensions = ['.log', '.txt', '.zip', '.json', '.xml', '.csv'];
  const fileName = file.name.toLowerCase();
  const isValidFile = validExtensions.some(ext => fileName.endsWith(ext));
  
  if (!isValidFile) {
    alert(uiText('不支持的文件格式！请上传 .log/.txt/.zip/.json/.xml/.csv 文件'));
    return;
  }

  if (file.path) {
    // Electron环境可以直接获取路径
    state.opsTools.aiLogAnalyzer.selectedFile = file.path;
    state.opsTools.aiLogAnalyzer.fileName = file.name;
    renderOpsTools();
  } else if (api.logAnalyzerGetFilePath) {
    // 无法直接获取路径，尝试通过主进程查找
    api.logAnalyzerGetFilePath(file.name).then(result => {
      if (result.success && result.data) {
        state.opsTools.aiLogAnalyzer.selectedFile = result.data.path;
        state.opsTools.aiLogAnalyzer.fileName = result.data.name;
        renderOpsTools();
      } else {
        alert(uiText(result.message || '无法获取文件路径，请使用"点击选择文件"方式上传'));
      }
    }).catch(error => {
      console.error('获取文件路径失败:', error);
      alert(uiText('无法自动定位文件，请使用"点击选择文件"方式手动选择'));
    });
  } else {
    alert(uiText('无法获取文件路径，请使用"点击选择文件"方式上传'));
  }
}

async function startLogAnalysis() {
  const ai = state.opsTools.aiLogAnalyzer;
  
  if (!ai.selectedFile) {
    alert(uiText('请先选择日志文件'));
    return;
  }

  ai.isAnalyzing = true;
  ai.progress = 0;
  ai.progressText = uiText('正在初始化...');
  ai.result = null;
  renderOpsTools();

  try {
    let progressInterval = setInterval(() => {
      if (ai.isAnalyzing && ai.progress < 90) {
        ai.progress += Math.random() * 5;
        renderOpsTools();
      }
    }, 500);

    const result = await api.logAnalyzerStartAnalysis(ai.selectedFile, ai.userProblem);
    
    clearInterval(progressInterval);
    
    if (result.success) {
      ai.result = result.data;
      ai.progress = 100;
      ai.progressText = uiText('分析完成');
      
      if (!ai.history.find(h => h.id === result.data.id)) {
        ai.history.unshift(result.data);
        if (ai.history.length > 20) ai.history.pop();
      }
    } else {
      throw new Error(uiText(result.error || '分析失败'));
    }
  } catch (error) {
    console.error('日志分析错误:', error);
    alert(uiError('分析失败', error.message));
    ai.result = {
      error: error.message,
      timestamp: new Date().toISOString()
    };
  } finally {
    ai.isAnalyzing = false;
    renderOpsTools();
  }
}

async function stopLogAnalysis() {
  try {
    await api.logAnalyzerStopAnalysis();
    state.opsTools.aiLogAnalyzer.isAnalyzing = false;
    state.opsTools.aiLogAnalyzer.progress = 0;
    state.opsTools.aiLogAnalyzer.progressText = uiText('已停止');
    renderOpsTools();
  } catch (error) {
    console.error('停止分析失败:', error);
  }
}

function showAiLogAnalyzerGuide() {
  const guide = state.language === "en" ? `
# AI Log Analysis - Guide

## What It Does
AI Log Analysis calls the locally installed Claude Code CLI to inspect log files, identify error patterns, and suggest likely fixes.

## Requirements
1. Claude Code CLI installed, for example: npm install -g @anthropic-ai/claude-code
2. Anthropic API key configured through ANTHROPIC_API_KEY or Claude Code config.
3. Node.js 18 or later.

## Workflow
1. Upload or drag in a .log/.txt/.zip/.json file.
2. Optionally describe the problem.
3. Click Start Analysis and wait for the report.
4. Review summary, root cause, critical errors, and recommendations.
  ` : `
# AI日志分析 - 使用指引

## 📋 功能说明
AI日志分析功能通过调用本地安装的Claude Code，对日志文件进行智能化分析，自动识别错误模式、异常信息和潜在问题。

## 🔧 环境要求
1. **Claude Code**: 需要安装Anthropic的Claude Code CLI工具
   - 安装命令: \`npm install -g @anthropic-ai/claude-code\`
   - 或访问: https://claude.ai/download

2. **API密钥**: 需要配置Anthropic API密钥
   - 环境变量: ANTHROPIC_API_KEY
   - 或在Claude Code配置中设置

3. **Node.js**: 版本 >= 18.0

## 📝 使用步骤
1. **上传日志**: 点击或拖拽日志文件到上传区域（支持.log/.txt/.zip等格式）
2. **描述问题**（可选）: 在"问题现象"文本框中描述遇到的具体问题
3. **开始分析**: 点击"🚀 开始分析"按钮，等待AI分析完成
4. **查看结果**: 在右侧面板查看详细的分析报告

## 🎯 支持的功能
- 自动识别错误类型和严重程度
- 提取关键时间线和事件序列
- 分析根本原因
- 给出具体的解决方案和建议
- 标识受影响的系统组件

## ⚠️ 注意事项
- 日志文件大小建议不超过50MB
- 分析过程可能需要10-30秒，取决于日志大小
- 确保网络连接正常（需要调用Claude API）
- 敏感信息会被发送到Claude API进行处理

## ❓ 常见问题
**Q: Claude Code未安装怎么办？**
A: 按照环境要求中的步骤安装Claude Code。

**Q: 分析超时怎么办？**
A: 检查网络连接，或尝试减小日志文件大小。

**Q: 结果不准确怎么办？**
A: 尽量提供详细的问题描述，并确保日志内容完整。
  `;

  alert(guide);
}

function showAiLogAnalyzerHistory() {
  const ai = state.opsTools.aiLogAnalyzer;
  
  if (ai.history.length === 0) {
    alert(uiText('暂无历史记录'));
    return;
  }

  const historyList = ai.history.map((item, idx) => 
    `${idx + 1}. [${new Date(item.timestamp).toLocaleString()}] ${item.fileName}`
  ).join('\n');

  alert(`${uiText('历史分析记录')} (${ai.history.length} ${uiText('条')}):\n\n${historyList}`);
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
    els.homeWeatherTitle.textContent = t("homeWeatherLocating");
    els.homeWeatherMeta.textContent = t("homeWeatherFetching");
    return;
  }
  if (!weather) {
    els.homeWeatherTitle.textContent = t("homeWeatherUnavailable");
    els.homeWeatherMeta.textContent = t("homeWeatherRefreshHint");
    return;
  }
  const temp = Number(weather.temperature);
  const title = weather.ok && Number.isFinite(temp) ? `${weather.city} ${Math.round(temp)}°C` : weather.city || t("weatherUnavailable");
  const detail = weather.ok
    ? `${weather.summary || t("homeWeather")} · ${t("humidity")} ${weather.humidity ?? "-"}% · ${t("windSpeed")} ${weather.windSpeed ?? "-"} km/h`
    : weather.message || weather.summary || t("weatherServiceUnavailable");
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
    state.homeWeather.data = { ok: false, city: t("weatherUnavailable"), summary: t("weatherFailed"), message: error.message };
  } finally {
    state.homeWeather.loading = false;
    renderHomeWeather();
  }
}

function createHomeStaticFallback(overrides = {}) {
  return {
    ip: "--",
    ipv6: "--",
    mac: "--",
    gateway: "--",
    hostname: "--",
    os: "--",
    cpuName: "--",
    battery: null,
    disks: [],
    allIps: [],
    allIpv6s: [],
    ...overrides
  };
}

function ensureHomeDashboardBaseline() {
  if (!state.homeDashboard.staticInfo) {
    state.homeDashboard.staticInfo = createHomeStaticFallback();
  }
}

function formatHomeUptime(seconds) {
  const uptimeSec = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(uptimeSec / 86400);
  const hours = Math.floor((uptimeSec % 86400) / 3600);
  const mins = Math.floor((uptimeSec % 3600) / 60);
  if (days > 0) return `${days}天 ${String(hours).padStart(2, "0")}时${String(mins).padStart(2, "0")}分钟`;
  if (hours > 0) return `${hours}时${mins}分`;
  return `${mins}分`;
}

function parseHomeSizeGB(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value / 107374182.4) / 10;
  const text = String(value || "").trim();
  if (!text) return 0;
  const match = text.match(/^([\d.]+)\s*([KMGT]?B?|[KMGT])?$/i);
  if (!match) return Number.parseFloat(text) || 0;
  const number = Number.parseFloat(match[1]) || 0;
  const unit = (match[2] || "GB").toUpperCase();
  if (unit.startsWith("T")) return Math.round(number * 1024 * 10) / 10;
  if (unit.startsWith("M")) return Math.round(number / 1024 * 10) / 10;
  if (unit.startsWith("K")) return Math.round(number / 1024 / 1024 * 10) / 10;
  if (unit === "B") return Math.round(number / 107374182.4) / 10;
  return Math.round(number * 10) / 10;
}

function normalizeHomeDiskInfo(disk) {
  const totalGB = disk.totalGB != null ? Number(disk.totalGB) : parseHomeSizeGB(disk.size ?? disk.total);
  const freeGB = disk.freeGB != null ? Number(disk.freeGB) : parseHomeSizeGB(disk.available ?? disk.free);
  const usedGB = disk.usedGB != null ? Number(disk.usedGB) : Math.max(0, Math.round((totalGB - freeGB) * 10) / 10);
  const pct = disk.pct != null ? Number(disk.pct) : (disk.usePercent != null ? Number.parseFloat(disk.usePercent) : (totalGB > 0 ? Math.round((usedGB / totalGB) * 1000) / 10 : 0));
  return {
    drive: disk.drive || disk.mount || disk.filesystem || "--",
    totalGB,
    freeGB,
    usedGB,
    pct: Number.isFinite(pct) ? pct : 0
  };
}

function applyHomeMonitoringSnapshot(result) {
  if (!result || !result.ok) return false;
  const sys = result.system || {};
  const cpu = result.cpu || {};
  const memory = result.memory || {};
  const existing = state.homeDashboard.staticInfo || createHomeStaticFallback();
  const monitorDisks = Array.isArray(result.disk) ? result.disk.map(normalizeHomeDiskInfo).filter((disk) => disk.totalGB > 0) : [];
  const bestDisks = (existing.disks && existing.disks.length >= (monitorDisks.length || 0)) ? existing.disks : monitorDisks;
  state.homeDashboard.staticInfo = createHomeStaticFallback({
    ...existing,
    hostname: existing.hostname && existing.hostname !== "--" ? existing.hostname : (sys.hostname || "--"),
    os: existing.os && existing.os !== "--" ? existing.os : [sys.platform, sys.release, sys.arch].filter(Boolean).join(" ") || "--",
    cpuName: existing.cpuName && existing.cpuName !== "--" ? existing.cpuName : (cpu.model || "--"),
    disks: bestDisks
  });
  const memUsedGB = Math.round(((memory.used || 0) / 1073741824) * 10) / 10;
  const memTotalGB = Math.round(((memory.total || 0) / 1073741824) * 10) / 10;
  state.homeDashboard.dynamicInfo = {
    cpuUsage: Math.round((Number(cpu.usage) || 0) * 10) / 10,
    memoryUsage: Math.round((Number(memory.usagePercent) || 0) * 10) / 10,
    memUsedGB,
    memTotalGB,
    uptime: formatHomeUptime(sys.uptime)
  };
  renderHomeDashboard();
  return true;
}

function renderHomeDashboard() {
  const container = document.querySelector("#homeDashboard");
  if (!container) return;
  try {
    const si = state.homeDashboard.staticInfo || createHomeStaticFallback();
    const di = state.homeDashboard.dynamicInfo || { cpuUsage: 0, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: "--" };
  const cpuUsage = di?.cpuUsage ?? 0;
  const memUsage = di?.memoryUsage ?? 0;
  const now = new Date();
  const lastUpdate = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`;
  const batteryPct = si?.battery != null ? Math.round((si.battery.level || 0) * 100) : null;

  function _healthClass(value, warn, danger) {
    if (value === 0 || isNaN(value)) return "";
    return value >= danger ? "health-danger" : value >= warn ? "health-warn" : "health-ok";
  }
  function _batteryHealth(pct) {
    if (pct == null) return "";
    return pct <= 20 ? "health-danger" : pct <= 50 ? "health-warn" : "health-ok";
  }
  function _diskHealth(pct) {
    if (pct >= 90) return "health-danger";
    if (pct >= 75) return "health-warn";
    return "health-ok";
  }
  function _esc(t) { const d = document.createElement("div"); d.textContent = String(t); return d.innerHTML; }

  const adapters = state.homeDashboard.adapters || [];
  const hasAdapters = Array.isArray(adapters) && adapters.length > 0;

  let networkHtml = "";
  if (hasAdapters) {
    networkHtml = adapters.map(a => {
      const statusIcon = a.status === "connected" ? "🟢" : "🔴";
      const statusText = a.status === "connected" ? "已连接" : "已断开";
      const ip4List = (a.ipv4 || []).map(ip => `<div class="v12-info-value">${_esc(ip)}</div>`).join("") || '<span class="v12-info-value">--</span>';
      const ip6List = (a.ipv6 || []).filter(ip => !ip.startsWith("fe80")).map(ip => `<div class="v12-info-value v12-ipv6">${_esc(ip)}</div>`).join("") || '<span class="v12-info-value v12-ipv6">--</span>';
      return `
        <div class="v12-adapter-card">
          <div class="v12-adapter-header"><span class="v12-adapter-name">${_esc(a.name || "--")}</span><span class="v12-adapter-status ${a.status}">${statusIcon} ${statusText}</span></div>
          ${a.ipv4.length > 0 ? `<div class="v12-info-row"><span class="v12-info-label">🌐 IPv4</span>${ip4List}</div>` : ""}
          ${a.ipv6.filter(ip => !ip.startsWith("fe80")).length > 0 ? `<div class="v12-info-row"><span class="v12-info-label">🔗 IPv6</span>${ip6List}</div>` : ""}
          ${a.mac ? `<div class="v12-info-row"><span class="v12-info-label">🔶 MAC</span><span class="v12-info-value">${_esc(a.mac)}</span></div>` : ""}
          ${a.gateway ? `<div class="v12-info-row"><span class="v12-info-label">📡 网关</span><span class="v12-info-value v12-gw">${_esc(a.gateway)}</span></div>` : ""}
        </div>`;
    }).join("");
    networkHtml += `<div class="v12-info-row"><span class="v12-info-label">🌍 外网连接</span><span class="v12-info-value v12-connected"><span class="v12-status-dot"></span>已连接</span></div>`;
  } else {
    const allIps = (si?.allIps && si.allIps.length > 0) ? si.allIps : (si?.ip && si.ip !== "--" ? [si.ip] : []);
    const allIpv6s = (si?.allIpv6s && si.allIpv6s.length > 0) ? si.allIpv6s : (si?.ipv6 && si.ipv6 !== "--" ? [si.ipv6] : []);
    const ipv4Display = allIps.length > 0 ? allIps.map(ip => `<div class="v12-info-value">${_esc(ip)}</div>`).join("") : '<span class="v12-info-value">--</span>';
    const ipv6Display = allIpv6s.length > 0 ? allIpv6s.map(ip => `<div class="v12-info-value v12-ipv6">${_esc(ip)}</div>`).join("") : '<span class="v12-info-value v12-ipv6">--</span>';
    networkHtml = `
      <div class="v12-info-row"><span class="v12-info-label">🌐 IPv4 地址</span>${ipv4Display}</div>
      <div class="v12-info-row"><span class="v12-info-label">🔗 IPv6 地址</span>${ipv6Display}</div>
      <div class="v12-info-row"><span class="v12-info-label">🔶 MAC 地址</span><span class="v12-info-value">${_esc(si?.mac || "--")}</span></div>
      <div class="v12-info-row"><span class="v12-info-label">📡 网关地址</span><span class="v12-info-value">${_esc(si?.gateway || "--")}</span></div>
      <div class="v12-info-row"><span class="v12-info-label">🌍 外网连接</span><span class="v12-info-value v12-connected"><span class="v12-status-dot"></span>已连接</span></div>`;
  }

  container.innerHTML = `
    <div class="v12-health-grid">
      <section class="v12-health-panel">
        <div class="v12-panel-header"><span class="v12-panel-icon">🌐</span><h3>网络信息</h3></div>
        <div class="v12-panel-body">${networkHtml}</div>
      </section>
      <section class="v12-health-panel">
        <div class="v12-panel-header"><span class="v12-panel-icon">💻</span><h3>系统信息</h3></div>
        <div class="v12-panel-body">
          <div class="v12-info-row"><span class="v12-info-label">💻 操作系统</span><span class="v12-info-value">${_esc(si?.os || "--")}</span></div>
          <div class="v12-info-row"><span class="v12-info-label">🖥️ 计算机名</span><span class="v12-info-value">${_esc(si?.hostname || "--")}</span></div>
          <div class="v12-info-row"><span class="v12-info-label">⚡ 处理器</span><span class="v12-info-value v12-cpu-name">${_esc(si?.cpuName || "--")}<br><small>CPU @ ${(si?.cpuName?.match(/[\d.]+GHz/)?.[0] || "--")}</small></span></div>
          <div class="v12-info-row"><span class="v12-info-label">🔋 电池电量</span><span class="v12-info-value">
            ${batteryPct != null ? `<div class="v12-battery-wrap"><div class="v12-battery-bar" style="--pct:${batteryPct}"><div class="v12-battery-fill ${_batteryHealth(batteryPct)}"></div></div><strong class="${_batteryHealth(batteryPct)}">${batteryPct}%</strong></div>` : "<span>--</span>"}
          </span></div>
          <div class="v12-info-row"><span class="v12-info-label">🕐 最后更新</span><span id="homeDashDate" class="v12-info-value v12-muted">${lastUpdate}</span></div>
        </div>
      </section>
      <section class="v12-health-panel">
        <div class="v12-panel-header"><span class="v12-panel-icon">⚡</span><h3>性能监控</h3></div>
        <div class="v12-panel-body">
          <div class="v12-info-row"><span class="v12-info-label">⚡ CPU 占用</span><span class="v12-info-value"><span id="homeDashCpu" class="${_healthClass(cpuUsage, 50, 80)}">${cpuUsage > 0 ? cpuUsage + "%" : "--"}</span></span></div>
          <div class="v12-info-row v12-mem-row"><span class="v12-info-label">💜 内存占用</span><span class="v12-info-value"><span id="homeDashMem" class="${_healthClass(memUsage, 60, 85)}">${memUsage > 0 ? memUsage + "%" : "--"}</span>${di?.memUsedGB && di?.memTotalGB ? `<span class="v12-mem-detail">已用 ${di.memUsedGB}G / 总计 ${di.memTotalGB}G</span>` : ""}<div class="v12-progress-bar"><div class="v12-progress-fill ${_healthClass(memUsage, 60, 85)}" style="width:${Math.min(100, memUsage)}%"></div></div></span></div>
          <div class="v12-info-row"><span class="v12-info-label">⏱ 运行时间</span><span id="homeDashUptime" class="v12-info-value">${_esc(di?.uptime || "--")}</span></div>
        </div>
      </section>
      <section class="v12-health-panel">
        <div class="v12-panel-header"><span class="v12-panel-icon">💾</span><h3>磁盘占用</h3></div>
        <div class="v12-panel-body">
          ${(si?.disks || []).length > 0 ? si.disks.map(d => `
            <div class="v12-info-row v12-disk-row"><span class="v12-info-label">${_esc(d.drive)}/</span><span class="v12-info-value"><span>已用 ${_esc(d.usedGB)}G / 总计 ${_esc(d.totalGB)}G</span><span class="v12-pct ${_diskHealth(d.pct)}">${Math.round(d.pct)}%</span><div class="v12-progress-bar"><div class="v12-progress-fill ${_diskHealth(d.pct)}" style="width:${Math.min(100, d.pct)}%"></div></div></span></div>
          `).join("") : '<div class="v12-info-row"><span class="v12-info-label">--</span><span class="v12-info-value">无磁盘数据</span></div>'}
        </div>
      </section>
    </div>
  `;
  } catch (e) {
    container.innerHTML = '<div class="v12-health-grid"><section class="v12-health-panel"><div class="v12-panel-body" style="padding:20px;text-align:center;color:var(--muted)">系统信息加载中...</div></section></div>';
  }
}

async function loadHomeDashboardInstant() {
  let dataFetched = false;
  if (api.getNetToolsSystemInfoInstant) {
    try {
      const instant = await Promise.race([
        api.getNetToolsSystemInfoInstant(),
        new Promise((resolve) => setTimeout(() => resolve(null), 3000))
      ]);
      if (instant && (instant.hostname || instant.cpuName || instant.ip)) {
        state.homeDashboard.staticInfo = createHomeStaticFallback({
          ip: instant.ip || "--",
          ipv6: instant.ipv6 || "--",
          mac: instant.mac || "--",
          gateway: instant.gateway || "--",
          hostname: instant.hostname || "--",
          os: instant.os || "--",
          cpuName: instant.cpuName || "--",
          battery: instant.battery != null ? instant.battery : null,
          disks: Array.isArray(instant.disks) ? instant.disks : [],
          allIps: Array.isArray(instant.allIps) ? instant.allIps : (instant.ip ? [instant.ip] : []),
          allIpv6s: Array.isArray(instant.allIpv6s) ? instant.allIpv6s : (instant.ipv6 ? [instant.ipv6] : [])
        });
        state.homeDashboard.adapters = Array.isArray(instant.adapters) && instant.adapters.length > 0 ? instant.adapters : [];
        state.homeDashboard.dynamicInfo = {
          cpuUsage: 0,
          memoryUsage: instant.memoryUsage || 0,
          memUsedGB: instant.memUsedGB || 0,
          memTotalGB: instant.memTotalGB || 0,
          uptime: formatHomeUptime(instant.uptime || 0)
        };
        state.homeDashboard.staticLoaded = false;
        renderHomeDashboard();
        dataFetched = true;
      }
    } catch (ipcErr) { console.warn("[home] systemInfoInstant IPC failed:", ipcErr); }
  }
  if (!dataFetched && api.getNetToolsSystemInfo) {
    try {
      const result = await Promise.race([
        api.getNetToolsSystemInfo(),
        new Promise((resolve) => setTimeout(() => resolve(null), 5000))
      ]);
      if (result && (result.hostname || result.cpuName || result.ip)) {
        state.homeDashboard.staticInfo = createHomeStaticFallback({
          ip: result.ip || "--",
          ipv6: result.ipv6 || "--",
          mac: result.mac || "--",
          gateway: result.gateway || "--",
          hostname: result.hostname || "--",
          os: result.os || "--",
          cpuName: result.cpuName || "--",
          battery: result.battery != null ? result.battery : null,
          disks: Array.isArray(result.disks) ? result.disks : [],
          allIps: Array.isArray(result.allIps) ? result.allIps : (result.ip ? [result.ip] : []),
          allIpv6s: Array.isArray(result.allIpv6s) ? result.allIpv6s : (result.ipv6 ? [result.ipv6] : [])
        });
        state.homeDashboard.staticLoaded = true;
        renderHomeDashboard();
        dataFetched = true;
      }
    } catch (ipcErr) { console.warn("[home] systemInfo IPC failed:", ipcErr); }
  }
  if (!dataFetched) {
    ensureHomeDashboardBaseline();
    renderHomeDashboard();
  }
}

async function loadHomeDashboardAdapters() {
  if (!api.getNetToolsNetworkAdapters) return;
  try {
    const adapters = await Promise.race([
      api.getNetToolsNetworkAdapters(),
      new Promise((resolve) => setTimeout(() => resolve(null), 5000))
    ]);
    if (Array.isArray(adapters) && adapters.length > 0) {
      state.homeDashboard.adapters = adapters;
      renderHomeDashboard();
    }
  } catch (_) {}
}

async function loadHomeDashboardStatic() {
  if (state.homeDashboard.staticLoaded || state.homeDashboard.staticLoading || !api.getNetToolsSystemInfo) return;
  state.homeDashboard.staticLoading = true;
  ensureHomeDashboardBaseline();
  const request = api.getNetToolsSystemInfo();
  const timedOut = Symbol("homeStaticTimeout");
  let keepLoadingInBackground = false;

  const applyResult = (result) => {
    if (result) {
      state.homeDashboard.staticInfo = createHomeStaticFallback({
        ...state.homeDashboard.staticInfo,
        ...result,
        disks: Array.isArray(result.disks) ? result.disks : (state.homeDashboard.staticInfo?.disks || [])
      });
    }
    state.homeDashboard.staticLoaded = true;
    renderHomeDashboard();
  };

  try {
    const result = await Promise.race([
      request,
      new Promise((resolve) => setTimeout(() => resolve(timedOut), 2500))
    ]);
    if (result === timedOut) {
      keepLoadingInBackground = true;
      request
        .then(applyResult)
        .catch(() => applyResult(null))
        .finally(() => { state.homeDashboard.staticLoading = false; });
      return;
    }
    applyResult(result);
  } catch (e) {
    applyResult(null);
  } finally {
    if (!keepLoadingInBackground && state.homeDashboard.staticLoading) state.homeDashboard.staticLoading = false;
  }
}

async function loadHomeDashboardDynamic() {
  if (state.homeDashboard.dynamicLoading) return;
  if (!api.getMonitoringSystem && !api.getNetToolsDynamicInfo) return;
  state.homeDashboard.dynamicLoading = true;
  try {
    if (api.getMonitoringSystem) {
      const monitorResult = await Promise.race([
        api.getMonitoringSystem({ lite: true }),
        new Promise((resolve) => setTimeout(() => resolve(null), 4000))
      ]);
      if (applyHomeMonitoringSnapshot(monitorResult)) return;
    }
    if (api.getNetToolsDynamicInfo) {
      const result = await Promise.race([
        api.getNetToolsDynamicInfo(),
        new Promise((resolve) => setTimeout(() => resolve(null), 3000))
      ]);
      if (result) {
        state.homeDashboard.dynamicInfo = result;
        updateHomeDashboardDynamicDom();
        if (!state.homeDashboard.staticLoaded) renderHomeDashboard();
      }
    }
  } catch (e) { /* ignore */ }
  finally {
    state.homeDashboard.dynamicLoading = false;
  }
}

function updateHomeDashboardDynamicDom() {
  const info = state.homeDashboard.dynamicInfo;
  if (!info) return;
  const cpuEl = document.querySelector("#homeDashCpu");
  const memEl = document.querySelector("#homeDashMem");
  const uptimeEl = document.querySelector("#homeDashUptime");
  function _hc(v, w, d) { if (v === 0 || isNaN(v)) return ""; return v >= d ? "health-danger" : v >= w ? "health-warn" : "health-ok"; }
  if (cpuEl) { cpuEl.textContent = (info.cpuUsage ?? "--") + "%"; cpuEl.className = _hc(Number(info.cpuUsage), 50, 80); }
  if (memEl) { memEl.textContent = (info.memoryUsage ?? "--") + "%"; memEl.className = _hc(Number(info.memoryUsage), 60, 85); }
  if (uptimeEl) uptimeEl.textContent = info.uptime || "--";
}

function updateHomeDashboardClock() {
  const dateEl = document.querySelector("#homeDashDate");
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
}

function startHomeDashboardTimers() {
  if (state.homeDashboard.dynamicTimer) clearInterval(state.homeDashboard.dynamicTimer);
  if (state.homeDashboard.clockTimer) clearInterval(state.homeDashboard.clockTimer);
  if (!state.homeDashboard.dynamicTimer) {
    state.homeDashboard.dynamicTimer = setInterval(loadHomeDashboardDynamic, 5000);
  }
  if (!state.homeDashboard.clockTimer) {
    state.homeDashboard.clockTimer = setInterval(updateHomeDashboardClock, 1000);
  }
}

function stopHomeDashboardTimers() {
  if (state.homeDashboard.dynamicTimer) { clearInterval(state.homeDashboard.dynamicTimer); state.homeDashboard.dynamicTimer = null; }
  if (state.homeDashboard.clockTimer) { clearInterval(state.homeDashboard.clockTimer); state.homeDashboard.clockTimer = null; }
}

let _ttRafId = null;
let _otRafId = null;

function renderTestTools() {
  if (!els.testtoolsApp) return;
  if (_ttRafId) cancelAnimationFrame(_ttRafId);
  _ttRafId = requestAnimationFrame(() => {
    _ttRafId = null;
    _renderTestToolsImpl();
  });
}

function _renderTestToolsImpl() {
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
    if (!isWindowsPlatform() && tool.id === "requestMonitor") {
      return {
        ...tool,
        tag: isLinuxPlatform() ? "Ubuntu不支持" : "Web版不支持",
        desc: isLinuxPlatform() ? "Ubuntu版不支持本地代理抓包和MITM解密" : "Web版不支持本地代理抓包和MITM解密",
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
        <button class="suite-nav-btn ${dashboardActive ? "active" : ""}" data-test-tool="dashboard"><span class="suite-nav-icon">${suiteIcon("dashboard")}</span> 首页</button>
        ${(() => {
          const ttGroups = {};
          for (const tool of tools) {
            const g = tool.group || "其他";
            (ttGroups[g] = ttGroups[g] || []).push(tool);
          }
          const ttGroupOrder = ["数据处理", "文本处理", "安全工具", "网络工具", "桌面自动化", "其他"];
          const sortedGroups = Object.keys(ttGroups).sort((a, b) => ttGroupOrder.indexOf(a) - ttGroupOrder.indexOf(b));
          return sortedGroups.map((groupName) => `
            <div class="suite-nav-title">${escapeHtml(groupName)}</div>
            ${ttGroups[groupName].map((tool) => `<button class="suite-nav-btn ${active === tool.id ? "active" : ""} ${tool.disabled ? "disabled" : ""}" ${testToolButtonAttr(tool)}><span class="suite-nav-icon">${suiteIcon(tool.icon)}</span> ${escapeHtml(tool.title)}</button>`).join("")}
          `).join("");
        })()}
      </nav>
      <div class="suite-status"><div class="suite-status-dot">TT</div><div><strong>测试套件</strong><span>${isLinuxPlatform() ? "浏览器 / Agent / JSON / SQL" : "自动化 / JSON / SQL / 安全"}</span></div></div>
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

let _rmFocusPos = null;
function renderTestToolsWithRmFocus(cursorPos, textLen) {
  _rmFocusPos = { cursor: cursorPos || 0, len: textLen || 0 };
  renderTestTools();
  requestAnimationFrame(() => {
    const input = document.getElementById("rmSearchInput");
    if (input && _rmFocusPos) {
      input.focus();
      input.setSelectionRange(_rmFocusPos.cursor, _rmFocusPos.len);
      _rmFocusPos = null;
    }
  });
}

function renderTestToolsDashboard(tools, visibleTools) {
  const groups = {};
  for (const tool of tools) {
    const g = tool.group || "其他";
    (groups[g] = groups[g] || []).push(tool);
  }
  const groupOrder = ["数据处理", "文本处理", "安全工具", "网络工具", "桌面自动化", "其他"];
  const sortedGroups = Object.keys(groups).sort((a, b) => groupOrder.indexOf(a) - groupOrder.indexOf(b));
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
        ${sortedGroups.map((groupName) => {
          const groupTools = groups[groupName].filter((t) => visibleTools.includes(t));
          if (!groupTools.length) return "";
          return `
            <div class="suite-section-title">
              <h3>${escapeHtml(groupName)}</h3>
              <span>${groupTools.length} 个工具</span>
            </div>
            <div class="suite-grid">
              ${groupTools.map((tool) => renderSuiteToolCard(tool, testToolButtonAttr(tool))).join("")}
            </div>`;
        }).join("") || `<div class="suite-empty">没有匹配的测试工具。</div>`}
      </section>
      <aside class="suite-side-stack">
        <section class="suite-panel">
          <h3>快捷入口</h3>
          ${sortedGroups.map((groupName) => {
            const groupTools = groups[groupName];
            if (!groupTools.length) return "";
            return `
              <span class="suite-nav-group-label">${escapeHtml(groupName)}</span>
              <ul class="suite-quick-list">
                ${groupTools.map((tool) => `<li><button ${testToolButtonAttr(tool)}>${suiteIcon(tool.icon)} ${escapeHtml(tool.title)}</button></li>`).join("")}
              </ul>`;
          }).join("")}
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
  if (active === "regexToolkit") return renderRegexToolkit();
  if (active === "timestampConverter") return renderTimestampConverter();
  if (active === "apiClient") return renderApiClient();
  if (active === "requestMonitor") return renderRequestMonitor();
  if (active === "routeManager") return renderRouteManager();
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
        <pre class="tool-output">${escapeHtml(json.output || uiText("点击左侧操作按钮生成结果。"))}</pre>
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
    : `<div class="suite-empty">${uiText("JSON 解析失败")}：${escapeHtml(result.error)}</div>`;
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
      ${!left.ok ? `<div class="suite-empty">${uiText("左侧 JSON 解析失败")}：${escapeHtml(left.error)}</div>` : ""}
      ${!right.ok ? `<div class="suite-empty">${uiText("右侧 JSON 解析失败")}：${escapeHtml(right.error)}</div>` : ""}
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
        <pre class="tool-output">${escapeHtml(state.testTools.json.output || uiText("选择转换类型后点击转换。"))}</pre>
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
          <pre class="tool-output">${escapeHtml(sql.output || uiText("点击美化或压缩生成 SQL。"))}</pre>
        </div>
      </div>
    </section>
  `;
}

function renderPasswordGenerator() {
  const pwd = state.testTools.password;
  const strength = calculatePasswordStrength(pwd);
  const strongCount = pwd.output.filter((p) => calculateSinglePasswordStrength(p).score >= 5).length;
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("password")}</div>
      <div><h2>密码生成器</h2><p>使用浏览器安全随机数生成密码，支持自定义长度、数量和字符规则。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="pwd-card">
        <div class="pwd-param-row">
          <label class="pwd-field"><span>密码长度</span><input type="number" min="4" max="128" data-password-field="length" value="${Number(pwd.length) || 16}" /></label>
          <label class="pwd-field"><span>生成数量</span><input type="number" min="1" max="200" data-password-field="count" value="${Number(pwd.count) || 5}" /></label>
        </div>
        <div class="pwd-tag-row">
          <label class="pwd-tag ${pwd.lower ? "active" : ""}"><input type="checkbox" data-password-field="lower" ${pwd.lower ? "checked" : ""}><span>小写 a-z</span></label>
          <label class="pwd-tag ${pwd.upper ? "active" : ""}"><input type="checkbox" data-password-field="upper" ${pwd.upper ? "checked" : ""}><span>大写 A-Z</span></label>
          <label class="pwd-tag ${pwd.numbers ? "active" : ""}"><input type="checkbox" data-password-field="numbers" ${pwd.numbers ? "checked" : ""}><span>数字 0-9</span></label>
          <label class="pwd-tag ${pwd.symbols ? "active" : ""}"><input type="checkbox" data-password-field="symbols" ${pwd.symbols ? "checked" : ""}><span>符号 !@#</span></label>
          <label class="pwd-tag ${pwd.excludeSimilar ? "active" : ""}"><input type="checkbox" data-password-field="excludeSimilar" ${pwd.excludeSimilar ? "checked" : ""}><span>排除相似</span></label>
        </div>
      </div>
      <div class="pwd-strength-bar">
        <div class="pwd-strength-track"><div class="pwd-strength-fill" style="width:${strength.pct}%;background:${strength.color}"></div></div>
        <span class="pwd-strength-label" style="color:${strength.color}">${strength.label}</span>
      </div>
      <div class="tool-action-row">
        <button class="primary" data-password-action="generate">生成密码</button>
        <button class="secondary compact" data-password-action="add-one">追加 1 个</button>
        <button class="secondary compact" data-password-action="copy">复制全部</button>
        <button class="secondary compact" data-password-action="export-txt">导出 TXT</button>
      </div>
      <div class="pwd-list-scroll">
        ${pwd.output.length ? pwd.output.map((item, idx) => `
          <div class="pwd-item" data-password-copy="${idx}" title="点击复制">
            <code>${escapeHtml(item)}</code>
            <span class="pwd-item-strength" style="color:${calculateSinglePasswordStrength(item).color}">${calculateSinglePasswordStrength(item).short}</span>
            <svg class="pwd-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </div>
        `).join("") : ""}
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
          <pre class="tool-output">${escapeHtml(cryptoState.error || cryptoState.output || uiText("点击执行生成结果。"))}</pre>
        </div>
      </div>
    </section>
  `;
}

const regexTemplates = [
  ["邮箱地址", String.raw`^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$`, "test@example.com"],
  ["手机号（中国）", String.raw`^1[3-9]\d{9}$`, "13800138000"],
  ["IP 地址（IPv4）", String.raw`\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b`, "192.168.1.1 and 10.0.0.8"],
  ["URL", String.raw`https?:\/\/[\w.-]+(?:\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?`, "https://www.example.com/docs"],
  ["身份证号", String.raw`^\d{17}[\dXx]$`, "11010519491231002X"],
  ["日期（YYYY-MM-DD）", String.raw`\b\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])\b`, "2026-05-11"],
  ["中文字符", String.raw`[\u4e00-\u9fa5]+`, "网络工具箱 NetTools"],
  ["数字", String.raw`-?\d+(?:\.\d+)?`, "latency 10.5ms loss 0"]
].map(([name, pattern, sample]) => ({ name, pattern, sample }));

function regexToolkitOutput() {
  const rt = state.testTools.regexToolkit;
  if (!rt.text) return `<span class="tool-output-muted">${escapeHtml(uiText("等待输入测试文本..."))}</span>`;
  if (rt.error || !rt.pattern) return escapeHtml(rt.text);
  try {
    const flags = rt.flags.includes("g") ? rt.flags : `${rt.flags}g`;
    const re = new RegExp(rt.pattern, unique(flags.split("")).join(""));
    const pieces = [];
    let lastIndex = 0;
    let match;
    let guard = 0;
    while ((match = re.exec(rt.text)) && guard < 1000) {
      guard += 1;
      pieces.push(escapeHtml(rt.text.slice(lastIndex, match.index)));
      pieces.push(`<mark class="regex-match">${escapeHtml(match[0])}</mark>`);
      lastIndex = match.index + match[0].length;
      if (match[0].length === 0) re.lastIndex += 1;
    }
    pieces.push(escapeHtml(rt.text.slice(lastIndex)));
    return pieces.join("");
  } catch {
    return escapeHtml(rt.text);
  }
}

function evaluateRegexToolkit() {
  const rt = state.testTools.regexToolkit;
  rt.error = "";
  rt.matches = [];
  if (!rt.pattern) { rt.statusMsg = buildFlagStatus(rt.flags); return; }
  try {
    const collectFlags = rt.flags.includes("g") ? rt.flags : `${rt.flags}g`;
    const re = new RegExp(rt.pattern, unique(collectFlags.split("")).join(""));
    rt.matches = [...rt.text.matchAll(re)];
    rt.statusMsg = buildFlagStatus(rt.flags);
  } catch (e) { rt.error = e.message; }
}

function buildFlagStatus(flags) {
  if (!flags) return "";
  const flagMap = { g: "全局匹配", i: "忽略大小写", m: "多行模式", s: "DotAll", u: "Unicode" };
  const active = flags.split("").filter(f => flagMap[f]);
  if (!active.length) return "";
  return "当前标志: " + active.map(f => f + "(" + flagMap[f] + ")").join(" + ");
}

function renderRegexToolkit() {
  const rt = state.testTools.regexToolkit;
  const output = regexToolkitOutput();
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("regex")}</div>
      <div><h2>正则表达式测试</h2><p>实时匹配测试，支持全局/忽略大小写等标志，内置常用模板。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="tool-form-grid">
        <div class="tool-field" style="grid-column:1/-1">
          <span>正则表达式</span>
          <div class="regex-expression-row">
            <span class="regex-slash">/</span>
            <input id="ttRegexPattern" class="tool-input" value="${escapeAttr(rt.pattern)}" placeholder="输入正则表达式..." data-regex-field="pattern" />
            <input id="ttRegexFlags" class="tool-input regex-flag-input" value="${escapeAttr(rt.flags)}" maxlength="5" data-regex-field="flags" />
          </div>
        </div>
      </div>
      <div class="suite-chip-row">
        ${["g", "i", "m", "s", "u"].map((flag) => `<button type="button" class="suite-chip ${rt.flags.includes(flag) ? "active" : ""}" data-regex-flag="${flag}">${flag}</button>`).join("")}
      </div>
      <div id="ttRegexFlagStatus" class="regex-flag-status">${rt.statusMsg ? `<span>${escapeHtml(rt.statusMsg)}</span>` : (rt.pattern ? "" : "<span>点击上方按钮选择匹配模式</span>")}</div>
      <div class="tool-field"><label>测试文本</label><textarea id="ttRegexText" class="tool-textarea tall" placeholder="输入或粘贴要匹配的文本..." spellcheck="false" data-regex-field="text">${escapeHtml(rt.text)}</textarea></div>
      <div id="ttRegexMsg" class="${rt.error ? "tool-error-msg" : "tool-info-msg"}">${rt.error ? escapeHtml(rt.error) : (rt.pattern ? uiText(`匹配数量：${rt.matches.length}`) : (rt.flags ? `已选择标志: /${escapeAttr(rt.flags)}/ — 输入正则表达式开始测试` : "输入正则表达式和测试文本开始匹配"))}</div>
      <div class="tool-output-card"><pre class="tool-output regex-output" id="ttRegexOutput">${output}</pre></div>
      <aside class="tool-side-stack">
        <section class="tool-card">
          <h3>常用正则模板</h3>
          ${regexTemplates.map((tpl, i) => `<article class="template-card"><h4>${escapeHtml(uiText(tpl.name))}</h4><code class="template-code">${escapeHtml(tpl.pattern)}</code><button type="button" class="secondary compact" data-regex-template="${i}">${uiText("使用模板")}</button></article>`).join("")}
        </section>
      </aside>
    </section>
  `;
}

function renderTimestampConverter() {
  const ts = state.testTools.timestampConverter;
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("clock")}</div>
      <div><h2>时间戳转换</h2><p>Unix 时间戳与日期时间双向转换，支持秒级和毫秒级格式自动识别。</p></div>
    </div>
    <section class="suite-panel suite-stack">
      <div class="ts-section">
        <h3 class="ts-label">时间戳 → 日期</h3>
        <div class="ts-row">
          <input id="tsTsInput" class="tool-input" value="${escapeAttr(ts.tsInput)}" placeholder="输入 Unix 时间戳..." data-ts-field="tsInput" />
          <select id="tsUnitSelect" class="ts-unit-select" data-ts-field="tsUnit">
            <option value="s" ${ts.tsUnit === "s" ? "selected" : ""}>秒(s)</option>
            <option value="ms" ${ts.tsUnit === "ms" ? "selected" : ""}>毫秒(ms)</option>
          </select>
          <button class="primary ts-btn" data-ts-action="tsToDate">转换</button>
          <button class="secondary compact ts-btn" data-ts-action="copyTsOut">复制</button>
        </div>
        <div class="tool-output-card"><pre class="tool-output" id="tsTsOutput">${escapeHtml(ts.tsOutput || uiText("输入时间戳后点击转换"))}</pre></div>
      </div>
      <div class="ts-divider"></div>
      <div class="ts-section">
        <h3 class="ts-label">日期 → 时间戳</h3>
        <div class="ts-row">
          <input id="tsDtInput" class="tool-input" value="${escapeAttr(ts.dtInput)}" placeholder="选择或输入日期时间..." data-ts-field="dtInput" />
          <select id="tsDtUnitSelect" class="ts-unit-select" data-ts-field="dtUnit">
            <option value="s" selected>秒(s)</option>
            <option value="ms">毫秒(ms)</option>
          </select>
          <button class="primary ts-btn" data-ts-action="dateToTs">转换</button>
          <button class="secondary compact ts-btn" data-ts-action="copyDtOut">复制</button>
        </div>
        <div class="tool-output-card"><pre class="tool-output" id="tsDtOutput">${escapeHtml(ts.dtOutput || uiText("选择日期后点击转换"))}</pre></div>
      </div>
      <div class="ts-now-row">
        <button class="secondary" data-ts-action="nowS">当前时间戳(秒): <strong id="tsNowS">--</strong></button>
        <button class="secondary" data-ts-action="nowMs">当前时间戳(毫秒): <strong id="tsNowMs">--</strong></button>
      </div>
    </section>
  `;
}

function convertTimestampToDateTime(input, unit) {
  input = (input || "").trim();
  if (!input) return "";
  let num = parseInt(input.replace(/[^\d]/g, ""), 10);
  if (isNaN(num)) return uiText("无效的时间戳");
  const isMs = unit === "ms" || num > 1e12;
  const ms = isMs ? num : num * 1000;
  const d = new Date(ms);
  if (isNaN(d.getTime())) return uiText("超出有效范围");
  return d.toLocaleString(uiLocale(), { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) + `\nUTC: ${d.toISOString().replace("T", " ").slice(0, 19)}\n${uiText("原始")}: ${ms}`;
}

function convertDateTimeToTimestamp(input, unit) {
  input = (input || "").trim();
  if (!input) return "";
  const d = new Date(input);
  if (isNaN(d.getTime())) return uiText("无法解析的日期格式，请使用 YYYY-MM-DD HH:mm:ss 格式");
  return unit === "ms" ? String(d.getTime()) : String(Math.floor(d.getTime() / 1000));
}

function renderApiClient() {
  const ac = state.testTools.apiClient;
  const methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"];
  const tabs = [
    ["params", "Params"],
    ["body", "Body"],
    ["headers", "Headers"],
    ["cookies", "Cookies"],
    ["auth", "Auth"],
    ["preScript", "前置操作"],
    ["postScript", "后置操作"],
    ["settings", "设置"]
  ];
  const bodyTypes = [
    ["none", "None"],
    ["json", "JSON"],
    ["form", "Form Data"],
    ["urlencoded", "x-www-form-urlencoded"],
    ["raw", "Raw (Text)"]
  ];
  const authTypes = [
    ["none", "No Auth"],
    ["bearer", "Bearer Token"],
    ["basic", "Basic Auth"]
  ];
  return `
    <div class="suite-heading">
      <div class="suite-tool-icon">${suiteIcon("apiClient")}</div>
      <div><h2>API 请求</h2><p>构造并发送 HTTP 请求，查看完整响应数据。</p></div>
    </div>
    <section class="suite-panel api-client">
      <div class="ac-url-bar">
        <select class="ac-method" data-ac="method" aria-label="HTTP \u65B9\u6CD5">
          ${methods.map((m) => `<option value="${m}" ${ac.method === m ? "selected" : ""}>${m}</option>`).join("")}
        </select>
        <div class="ac-url-wrap">
          <input class="ac-url-input" data-ac="url" type="text" placeholder="\u8F93\u5165\u8BF7\u6C42 URL\uFF0C\u4F8B\u5982 https://api.example.com/getUsers" value="${escapeHtml(ac.url)}" spellcheck="false" />
        </div>
        <button class="ac-send-btn ${ac.sending ? "sending" : ""}" data-ac-action="send" ${ac.sending ? "disabled" : ""}>
          ${ac.sending ? "\u53D1\u9001\u4E2D..." : "\u53D1\u9001"}
        </button>
        <button class="suite-chip ac-save-btn" data-ac-action="save">\u4FDD\u5B58</button>
      </div>
      <div class="ac-tabs">
        ${tabs.map(([id, label]) => `<button class="suite-chip ${ac.activeTab === id ? "active" : ""}" data-ac-tab="${id}">${label}</button>`).join("")}
      </div>
      <div class="ac-tab-content">
        ${ac.activeTab === "params" ? `
          <div class="ac-kv-table">
            <div class="ac-kv-header"><span>参数名</span><span>参数值</span><span>说明</span><span></span></div>
            ${ac.params.map((p, i) => `
              <div class="ac-kv-row">
                <input type="text" placeholder="参数名" value="${escapeHtml(p.key)}" data-ac-param-key="${i}" />
                <input type="text" placeholder="参数值" value="${escapeHtml(p.value)}" data-ac-param-value="${i}" />
                <input type="text" placeholder="说明" value="${escapeHtml(p.desc || "")}" data-ac-param-desc="${i}" style="flex:0.8" />
                <button class="ac-kv-del" data-ac-param-del="${i}" title="删除">✕</button>
              </div>
            `).join("")}
            <button class="ac-kv-add" data-ac-action="addParam">+ 添加参数</button>
          </div>
        ` : ""}
        ${ac.activeTab === "body" ? `
          <div class="ac-body-type-bar">
            ${bodyTypes.map(([id, label]) => `<label class="ac-body-type-label"><input type="radio" name="acBodyType" value="${id}" ${ac.bodyType === id ? "checked" : ""} data-ac-body-type />${label}</label>`).join("")}
          </div>
          ${(ac.bodyType === "json" || ac.bodyType === "raw") ? `
            <textarea class="ac-body-editor" data-ac="bodyRaw" placeholder='${ac.bodyType === "json" ? "{\n  \"key\": \"value\"\n}" : "请求体内容..."}' spellcheck="false">${escapeHtml(ac.bodyRaw)}</textarea>
          ` : ""}
          ${ac.bodyType === "form" || ac.bodyType === "urlencoded" ? `
            <div class="ac-kv-table">
              <div class="ac-kv-header"><span>Key</span><span>Value</span><span>Type</span><span></span></div>
              ${ac.formData.map((f, i) => `
                <div class="ac-kv-row">
                  <input type="text" placeholder="Key" value="${escapeHtml(f.key)}" data-ac-form-key="${i}" />
                  <input type="text" placeholder="Value" value="${escapeHtml(f.value)}" data-ac-form-value="${i}" />
                  <select data-ac-form-type="${i}"><option value="text"${f.type !== "file" ? " selected" : ""}>Text</option><option value="file"${f.type === "file" ? " selected" : ""}>File</option></select>
                  <button class="ac-kv-del" data-ac-form-del="${i}" title="删除">✕</button>
                </div>
              `).join("")}
              <button class="ac-kv-add" data-ac-action="addForm">+ 添加字段</button>
            </div>
          ` : ""}
        ` : ""}
        ${ac.activeTab === "headers" ? `
          <div class="ac-kv-table">
            <div class="ac-kv-header"><span>Header Name</span><span>Value</span><span></span></div>
            ${ac.headers.map((h, i) => `
              <div class="ac-kv-row ${h.enabled === false ? "disabled-row" : ""}">
                <input type="text" placeholder="Header 名称" value="${escapeHtml(h.key)}" data-ac-hdr-key="${i}" />
                <input type="text" placeholder="Header 值" value="${escapeHtml(h.value)}" data-ac-hdr-value="${i}" />
                <label class="ac-toggle"><input type="checkbox" ${h.enabled !== false ? "checked" : ""} data-ac-hdr-enable="${i}" /><span></span></label>
                <button class="ac-kv-del" data-ac-hdr-del="${i}" title="删除">✕</button>
              </div>
            `).join("")}
            <button class="ac-kv-add" data-ac-action="addHdr">+ 添加 Header</button>
          </div>
        ` : ""}
        ${ac.activeTab === "cookies" ? `
          <div class="ac-kv-table">
            <div class="ac-kv-header"><span>Name</span><span>Value</span><span>Domain</span><span>Path</span><span></span></div>
            ${ac.cookies.map((c, i) => `
              <div class="ac-kv-row">
                <input type="text" placeholder="Cookie 名称" value="${escapeHtml(c.name)}" data-ac-cookie-name="${i}" />
                <input type="text" placeholder="Cookie 值" value="${escapeHtml(c.value)}" data-ac-cookie-value="${i}" />
                <input type="text" placeholder="Domain" value="${escapeHtml(c.domain || "")}" data-ac-cookie-domain="${i}" style="flex:0.7" />
                <input type="text" placeholder="/" value="${escapeHtml(c.path || "/")}" data-ac-cookie-path="${i}" style="flex:0.5" />
                <button class="ac-kv-del" data-ac-cookie-del="${i}" title="删除">✕</button>
              </div>
            `).join("")}
            <button class="ac-kv-add" data-ac-action="addCookie">+ 添加 Cookie</button>
          </div>
        ` : ""}
        ${ac.activeTab === "auth" ? `
          <div class="ac-auth-section">
            <div class="ac-auth-types">
              ${authTypes.map(([id, label]) => `<label class="ac-auth-type-label"><input type="radio" name="acAuthType" value="${id}" ${ac.authType === id ? "checked" : ""} data-ac-auth-type />${label}</label>`).join("")}
            </div>
            ${ac.authType === "bearer" ? `
              <label class="ac-field"><span>Token</span><input type="text" data-ac="authToken" value="${escapeHtml(ac.authToken)}" placeholder="输入 Bearer Token" /></label>
            ` : ""}
            ${ac.authType === "basic" ? `
              <div class="ac-basic-auth">
                <label class="ac-field"><span>用户名</span><input type="text" data-ac="authUser" value="${escapeHtml(ac.authUser)}" placeholder="Username" /></label>
                <label class="ac-field"><span>密码</span><input type="password" data-ac="authPass" value="${escapeHtml(ac.authPass)}" placeholder="Password" /></label>
              </div>
            ` : ""}
          </div>
        ` : ""}
        ${ac.activeTab === "preScript" ? `
          <div class="ac-script-section">
            <p class="ac-script-desc">在发送请求前执行的 JavaScript 脚本。可用于动态修改请求参数、Headers 等。</p>
            <textarea class="ac-script-editor" data-ac="preScript" placeholder="// 示例：设置动态时间戳\nconst now = Date.now();\nconsole.log('Pre-request script executed at', now);" spellcheck="false">${escapeHtml(ac.preScript)}</textarea>
          </div>
        ` : ""}
        ${ac.activeTab === "postScript" ? `
          <div class="ac-script-section">
            <p class="ac-script-desc">在收到响应后执行的 JavaScript 测试脚本。可使用 pm.response 访问响应数据。</p>
            <textarea class="ac-script-editor" data-ac="postScript" placeholder="// 示例：断言状态码\nif (pm.response.status !== 200) {\n  throw new Error('Expected status 200, got ' + pm.response.status);\n}\nconsole.log('Response body:', pm.response.body);" spellcheck="false">${escapeHtml(ac.postScript)}</textarea>
          </div>
        ` : ""}
        ${ac.activeTab === "settings" ? `
          <div class="ac-settings-section">
            <div class="ac-setting-row">
              <label class="ac-setting-label"><span>请求超时 (ms)</span><input type="number" data-ac-setting="timeout" value="${ac.settings.timeout}" min="1000" max="300000" step="1000" /></label>
            </div>
            <div class="ac-setting-row">
              <label class="ac-setting-label toggle-label"><span>跟随重定向</span><input type="checkbox" data-ac-setting="followRedirects" ${ac.settings.followRedirects ? "checked" : ""} /></label>
            </div>
            <div class="ac-setting-row">
              <label class="ac-setting-label toggle-label"><span>验证 SSL 证书</span><input type="checkbox" data-ac-setting="sslVerify" ${ac.settings.sslVerify ? "checked" : ""} /></label>
            </div>
          </div>
        ` : ""}
      </div>
      <div class="ac-response-section">
        <div class="ac-resp-header">
          <h3>返回响应</h3>
          <div class="ac-resp-controls">
            <label class="ac-validate-toggle"><input type="checkbox" data-ac="validateResponse" ${ac.validateResponse ? "checked" : ""} /><span>校验响应</span></label>
          </div>
          <div class="ac-resp-meta">
            ${ac.response ? `
              <span class="ac-status-badge status-${Math.floor(ac.response.status / 100)}xx">${ac.response.status} ${escapeHtml(ac.response.statusText || "")}</span>
              <span>${ac.response.time != null ? ac.response.time + " ms" : ""}</span>
              <span>${ac.response.size != null ? formatBytes(ac.response.size) : ""}</span>
            ` : '<span class="ac-placeholder">点击"发送"获取响应</span>'}
          </div>
        </div>
        <div class="ac-resp-body">
          ${ac.response ? renderAcResponseBody(ac.response) : '<div class="ac-empty-resp"><svg viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor" opacity=".25"/></svg><p>点击"发送"按钮获取返回结果</p></div>'}
        </div>
        ${ac.response && ac.response.headers ? `
          <details class="ac-resp-headers-details">
            <summary>响应头 (${Object.keys(ac.response.headers).length})</summary>
            <div class="ac-kv-table ac-readonly">
              ${Object.entries(ac.response.headers).map(([k, v]) => `<div class="ac-kv-row"><strong>${escapeHtml(k)}</strong><code>${escapeHtml(String(v))}</code></div>`).join("")}
            </div>
          </details>
        ` : ""}
      </div>
      <div class="ac-bottom-toolbar">
        <div class="ac-toolbar-left">
          <span class="ac-online-indicator ${navigator.onLine ? "online" : "offline"}"></span>
          <span>${navigator.onLine ? "在线" : "离线"}</span>
        </div>
        <div class="ac-toolbar-center">
          <span class="ac-toolbar-item">🌐 请求代理: ${state.testTools.requestMonitor.running ? `127.0.0.1:${state.testTools.requestMonitor.port}` : "未启用"}</span>
        </div>
        <div class="ac-toolbar-right">
          <button class="suite-chip sm" data-ac-action="clearHistory" title="清空历史">🗑 回收站 (${ac.history.length})</button>
        </div>
      </div>
    </section>
  `;
}

function renderAcResponseBody(resp) {
  const ct = (resp.contentType || "").toLowerCase();
  const body = resp.body || "";
  
  console.log('渲染响应体:', {
    contentType: ct,
    bodyLength: body.length,
    bodyPreview: body.substring(0, 100)
  });
  
  if (!body || body.length === 0) {
    return '<div class="ac-empty-resp"><p>响应体为空</p></div>';
  }
  
  if (ct.includes("json")) {
    try {
      const parsed = JSON.parse(body);
      return `<pre class="ac-json-body">${syntaxHighlightJson(parsed)}</pre>`;
    } catch { return `<pre class="ac-text-body">${escapeHtml(body)}</pre>`; }
  }
  if (ct.includes("html")) {
    // 对于HTML响应，优先显示原始内容，避免iframe安全问题
    if (body.length < 50000) {
      return `<pre class="ac-text-body">${escapeHtml(body)}</pre>`;
    }
    return `<iframe class="ac-html-preview" sandbox="allow-same-origin" srcdoc="${escapeHtml(body)}"></iframe>`;
  }
  if (ct.startsWith("image/")) return `<img class="ac-img-preview" src="data:${ct};base64,${resp.bodyBase64 || ""}" alt="response image" />`;
  return `<pre class="ac-text-body">${escapeHtml(body)}</pre>`;
}

function syntaxHighlightJson(obj, indent = 0) {
  if (obj === null) return '<span class="j-null">null</span>';
  if (typeof obj === "boolean") return `<span class="j-bool">${obj}</span>`;
  if (typeof obj === "number") return `<span class="j-num">${obj}</span>`;
  if (typeof obj === "string") return `<span class="j-str">"${escapeHtml(obj.replace(/"/g, '\\"'))}"</span>`;
  if (Array.isArray(obj)) {
    if (!obj.length) return "[]";
    const pad = "  ".repeat(indent);
    return `[<br/>${pad}  ${obj.map((item) => syntaxHighlightJson(item, indent + 1)).join(`,<br/>${pad}  `)}<br/>${pad}]`;
  }
  if (typeof obj === "object") {
    const keys = Object.keys(obj);
    if (!keys.length) return "{}";
    const pad = "  ".repeat(indent);
    return `{<br/>${pad}  ${keys.map((k) => `<span class="j-key">"${escapeHtml(k)}"</span>: ${syntaxHighlightJson(obj[k], indent + 1)}`).join(`,<br/>${pad}  `)}<br/>${pad}}`;
  }
  return String(obj);
}

function rmFormatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + " " + units[i];
}

function rmFormatTime(ms) {
  if (ms == null) return "-";
  if (ms < 1000) return ms + "ms";
  if (ms < 60000) return (ms / 1000).toFixed(1) + "s";
  return Math.floor(ms / 60000) + "m" + Math.floor((ms % 60000) / 1000) + "s";
}

function rmTruncateUrl(url, maxLen) {
  maxLen = maxLen || 70;
  if (!url) return "";
  if (url.length <= maxLen) return url;
  return url.substring(0, maxLen - 3) + "...";
}

function rmTryHighlight(text) {
  try {
    const obj = JSON.parse(text);
    return syntaxHighlightJson(obj);
  } catch { return escapeHtml(text); }
}

function renderRequestMonitor() {
  const rm = state.testTools.requestMonitor;
  const processList = rmGetProcessList();
  return `
    <div class="rm-page">
      <div class="rm-topbar">
        <div class="rm-topbar-left">
          <span class="rm-indicator ${rm.running ? "on" : "off"}">
            <span class="rm-indicator-dot"></span>
            ${rm.running ? "监控中" : "已停止"}
          </span>
          ${rm.running ? `<span class="rm-port-badge">:${rm.port}</span>` : ""}
        </div>
        <div class="rm-topbar-center">
          ${!rm.running ? `
            <label class="rm-port-group">
              <span>端口</span>
              <input type="number" class="rm-port-input" data-rm="port" value="${rm.port}" min="1024" max="65535" ${isWindowsPlatform() ? '' : 'disabled'} />
            </label>
            ${isWindowsPlatform() ? `
              <button class="rm-btn rm-btn-primary" data-rm-action="start">启动</button>
            ` : `
              <button class="rm-btn rm-btn-primary" disabled title="${uiText('仅Windows桌面版支持本地代理抓包')}">启动</button>
              <span class="rm-hint-badge">⚠️ ${isLinuxPlatform() ? uiText('Ubuntu') : 'Web'}${uiText('版不支持本地代理抓包')}</span>
            `}
          ` : `
            <button class="rm-btn rm-btn-danger" data-rm-action="stop">停止</button>
            <button class="rm-btn" data-rm-action="clear">清空</button>
          `}
        </div>
        <div class="rm-topbar-right">
          ${rm.running ? `
            <label class="rm-switch ${rm.autoCapture ? "active" : ""} ${!isWindowsPlatform() ? "disabled" : ""}">
              <input type="checkbox" data-rm-autoCapture ${rm.autoCapture ? "checked" : ""} ${!isWindowsPlatform() ? 'disabled' : ''} />
              <span class="rm-switch-slider"></span>
              <span class="rm-switch-text">${isWindowsPlatform() ? '抓包' : `抓包 (${isLinuxPlatform() ? 'Ubuntu' : 'Web'}${uiText('不支持')})`}</span>
            </label>
            <label class="rm-switch ${rm.mitm ? "active" : ""}">
              <input type="checkbox" data-rm-mitm ${rm.mitm ? "checked" : ""} />
              <span class="rm-switch-slider"></span>
              <span class="rm-switch-text">HTTPS</span>
            </label>
            ${rm.mitm && !rm.caInstalled ? `<button class="rm-btn rm-btn-warn" data-rm-action="installCA">${isWindowsPlatform() ? uiText('安装证书') : `${uiText('安装证书')} (⚠️)`}</button>` : ""}
            ${rm.mitm && rm.caInstalled ? `<span class="rm-ca-badge">${uiText('证书已安装')}</span>` : ""}
          ` : ""}
        </div>
      </div>

      ${rm.running ? `
      <div class="rm-notice ${rm.autoCapture ? "success" : "info"}">
        ${isWindowsPlatform() ? (rm.autoCapture ? `
          系统代理已设置为 <strong>127.0.0.1:${rm.port}</strong>，所有HTTP/HTTPS流量正在被捕获。
          ${rm.mitm ? "HTTPS解密已启用。" : "开启HTTPS开关以解密TLS流量。"}
        ` : `
          点击<strong>抓包</strong>开关自动设置系统代理，或手动配置代理为 <code>127.0.0.1:${rm.port}</code>。
        `) : `
          <span style="color: var(--warning);">⚠️ ${isLinuxPlatform() ? uiText('Ubuntu') : 'Web'}${uiText('版不支持本地代理抓包和系统代理注入')}</span>
        `}
      </div>
      ` : !isWindowsPlatform() ? `
      <div class="rm-notice warning">
        <span>⚠️ ${isLinuxPlatform() ? uiText('Ubuntu') : 'Web'}${uiText('版不支持本地代理抓包功能')}</span><br/>
        <small>${uiText('仅Windows桌面版支持启动本地代理服务器、抓取HTTP/HTTPS流量、注入系统代理')}</small>
      </div>
      ` : ""}

      <div class="rm-body">
        <div class="rm-list-panel">
          <div class="rm-filter-bar">
            <div class="rm-filter-chips">
              <button class="rm-chip ${rm.filterProtocol === "all" ? "active" : ""}" data-rm-proto="all">全部</button>
              <button class="rm-chip ${rm.filterProtocol === "http" ? "active" : ""}" data-rm-proto="http">HTTP</button>
              <button class="rm-chip ${rm.filterProtocol === "https" ? "active" : ""}" data-rm-proto="https">HTTPS</button>
              <button class="rm-chip ${rm.filterProtocol === "ws" ? "active" : ""}" data-rm-proto="ws">WS</button>
            </div>
            <div class="rm-filter-chips">
              <button class="rm-chip ${rm.filterStatus === "all" ? "active" : ""}" data-rm-status="all">全部</button>
              <button class="rm-chip ${rm.filterStatus === "2xx" ? "active" : ""}" data-rm-status="2xx">2xx</button>
              <button class="rm-chip ${rm.filterStatus === "4xx" ? "active" : ""}" data-rm-status="4xx">4xx</button>
              <button class="rm-chip ${rm.filterStatus === "5xx" ? "active" : ""}" data-rm-status="5xx">5xx</button>
              <button class="rm-chip ${rm.filterStatus === "err" ? "active" : ""}" data-rm-status="err">错误</button>
            </div>
            <select class="rm-process-sel" data-rm="filterProcess">
              <option value="all" ${rm.filterProcess === "all" ? "selected" : ""}>全部进程</option>
              ${processList.map((p) => `<option value="${escapeHtml(p)}" ${rm.filterProcess === p ? "selected" : ""}>${escapeHtml(p)}</option>`).join("")}
            </select>
            <div class="rm-search-group">
              <input class="rm-search" id="rmSearchInput" data-rm="searchQuery" type="text" placeholder="按URL或方法过滤..." value="${escapeHtml(rm.searchQuery)}" />
              ${rm.searchQuery ? `<button class="rm-search-clear" data-rm-action="clearSearch">&times;</button>` : ""}
            </div>
          </div>
          <div class="rm-list-scroll" id="rmListScroll">
            ${rmRenderFlowList()}
          </div>
          <div class="rm-list-footer">
            <span>${rmGetFilteredFlows().length} 条显示</span>
            <span>${rm.flows.length} 条总计</span>
            <select class="rm-export-sel" data-rm="exportFormat">
              <option value="har" ${rm.exportFormat === "har" ? "selected" : ""}>HAR</option>
              <option value="json" ${rm.exportFormat === "json" ? "selected" : ""}>JSON</option>
              <option value="csv" ${rm.exportFormat === "csv" ? "selected" : ""}>CSV</option>
            </select>
            <button class="rm-btn rm-btn-sm" data-rm-action="export">导出</button>
            ${rm.selectedFlowId != null ? `
              <span class="rm-footer-sep"></span>
              <button class="rm-btn rm-btn-sm rm-btn-code" data-rm-gen="curl" data-rm-id="${rm.selectedFlowId}">cURL</button>
              <button class="rm-btn rm-btn-sm rm-btn-code" data-rm-gen="python" data-rm-id="${rm.selectedFlowId}">Python</button>
              <button class="rm-btn rm-btn-sm rm-btn-code" data-rm-gen="js" data-rm-id="${rm.selectedFlowId}">JS</button>
            ` : ""}
          </div>
        </div>
        <div class="rm-detail-panel">
          ${rm.selectedFlowId != null ? rmRenderDetail(rm.selectedFlowId) : `
            <div class="rm-detail-empty">
              <div class="rm-detail-empty-icon">📋</div>
              <p>选择请求查看详情</p>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

function rmGetProcessList() {
  const rm = state.testTools.requestMonitor;
  const processes = new Set();
  rm.flows.forEach((f) => {
    if (f.processName) processes.add(f.processName);
  });
  return Array.from(processes).sort();
}

function rmGetFilteredFlows() {
  const rm = state.testTools.requestMonitor;
  let flows = rm.flows;
  if (rm.filterProtocol !== "all") flows = flows.filter((f) => f.protocol === rm.filterProtocol);
  if (rm.filterStatus !== "all") {
    if (rm.filterStatus === "2xx") flows = flows.filter((f) => f.status >= 200 && f.status < 300);
    else if (rm.filterStatus === "4xx") flows = flows.filter((f) => f.status >= 400 && f.status < 500);
    else if (rm.filterStatus === "5xx") flows = flows.filter((f) => f.status >= 500 && f.status < 600);
    else if (rm.filterStatus === "err") flows = flows.filter((f) => !f.status || f.status === 0);
  }
  if (rm.filterProcess !== "all") flows = flows.filter((f) => f.processName === rm.filterProcess);
  if (rm.searchQuery) {
    const q = rm.searchQuery.toLowerCase();
    flows = flows.filter((f) => (f.url || "").toLowerCase().includes(q) || (f.method || "").toLowerCase().includes(q));
  }
  return flows;
}

function rmRenderFlowList() {
  const rm = state.testTools.requestMonitor;
  const flows = rmGetFilteredFlows();
  if (!flows.length) {
    return `<div class="rm-list-empty">${rm.running ? "等待请求中..." : "启动监控以捕获流量"}</div>`;
  }
  return `
    <div class="rm-flow-list">
      <div class="rm-flow-head">
        <span class="rm-fh-method">方法</span>
        <span class="rm-fh-status">状态</span>
        <span class="rm-fh-url">URL</span>
        <span class="rm-fh-size">大小</span>
        <span class="rm-fh-time">耗时</span>
      </div>
      ${flows.map((f) => `
        <div class="rm-flow-row ${rm.selectedFlowId === f.id ? "selected" : ""}" data-rm-select="${f.id}">
          <div class="rm-fr-method">
            <span class="rm-tag rm-tag-${(f.method || "GET").toLowerCase()}">${f.method || "GET"}</span>
            ${f.mitm ? '<span class="rm-tag rm-tag-mitm-sm">TLS</span>' : ""}
          </div>
          <div class="rm-fr-status">
            ${f.status ? `<span class="rm-status rm-status-${String(f.status)[0]}xx">${f.status}</span>` : '<span class="rm-status rm-status-pending">...</span>'}
          </div>
          <div class="rm-fr-url" title="${escapeHtml(f.url || "")}">
            ${f.protocol === "https" ? '<span class="rm-proto-icon-sm">🔒</span>' : '<span class="rm-proto-icon-sm">🌐</span>'}
            <span class="rm-fr-url-text">${escapeHtml(rmTruncateUrl(f.url, 60))}</span>
          </div>
          <div class="rm-fr-size">${f.size ? rmFormatBytes(f.size) : "-"}</div>
          <div class="rm-fr-time">
            <span class="rm-time rm-time-${f.time > 3000 ? "slow" : f.time > 1000 ? "med" : "fast"}">${rmFormatTime(f.time)}</span>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function rmRenderDetail(flowId) {
  const rm = state.testTools.requestMonitor;
  const f = rm.flows.find((x) => x.id === flowId);
  if (!f) return "";
  const tab = rm.detailTab || "request";
  return `
    <div class="rm-detail">
      <div class="rm-detail-header">
        <span class="rm-detail-method rm-tag rm-tag-${(f.method || "GET").toLowerCase()}">${f.method || "GET"}</span>
        <span class="rm-detail-status rm-status rm-status-${f.status ? String(f.status)[0] + "xx" : "pending"}">${f.status || "..."}</span>
        <span class="rm-detail-url" title="${escapeHtml(f.url || "")}">${escapeHtml(rmTruncateUrl(f.url, 50))}</span>
        <button class="rm-detail-close" data-rm-action="closeDetail">&times;</button>
      </div>
      <div class="rm-detail-tabs">
        <button class="rm-dtab ${tab === "request" ? "active" : ""}" data-rm-dtab="request">请求</button>
        <button class="rm-dtab ${tab === "response" ? "active" : ""}" data-rm-dtab="response">响应</button>
        <button class="rm-dtab ${tab === "timeline" ? "active" : ""}" data-rm-dtab="timeline">耗时</button>
        <button class="rm-dtab ${tab === "detail" ? "active" : ""}" data-rm-dtab="detail">详细</button>
      </div>
      <div class="rm-detail-body">
        ${tab === "request" ? rmRenderRequestTab(f) : ""}
        ${tab === "response" ? rmRenderResponseTab(f) : ""}
        ${tab === "timeline" ? rmRenderTimelineTab(f) : ""}
        ${tab === "detail" ? rmRenderInfoTab(f) : ""}
      </div>
    </div>
  `;
}

function rmRenderRequestTab(f) {
  let html = "";
  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">请求行</h6>`;
  html += `<pre class="rm-code rm-req-line">${escapeHtml(f.method || "GET")} ${escapeHtml(f.url || "/")} ${f.protocol === "https" ? "HTTP/1.1 (TLS)" : "HTTP/1.1"}</pre></div>`;

  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">请求头</h6>`;
  if (f.requestHeaders && Object.keys(f.requestHeaders).length) {
    html += `<div class="rm-kv-list">`;
    html += Object.entries(f.requestHeaders).map(([k, v]) => `
      <div class="rm-kv-row"><span class="rm-kv-key">${escapeHtml(k)}</span><span class="rm-kv-val">${escapeHtml(String(v))}</span></div>`).join("");
    html += `</div>`;
  } else { html += '<div class="rm-kv-empty">无请求头</div>'; }
  html += `</div>`;

  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">请求体${f.requestBody ? ` (${rmFormatBytes(new TextEncoder().encode(f.requestBody).length)})` : ""}</h6>`;
  if (f.requestBody) { html += `<pre class="rm-code">${rmTryHighlight(f.requestBody)}</pre>`; }
  else { html += '<div class="rm-kv-empty">无请求体</div>'; }
  html += `</div>`;

  return html;
}

function rmRenderResponseTab(f) {
  let html = "";
  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">状态行</h6>`;
  html += `<pre class="rm-code rm-resp-line">${f.protocol === "https" ? "HTTP/1.1" : "HTTP/1.1"} ${f.status || 0} ${escapeHtml(f.statusText || "")}</pre></div>`;

  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">响应头</h6>`;
  if (f.responseHeaders && Object.keys(f.responseHeaders).length) {
    html += `<div class="rm-kv-list">`;
    html += Object.entries(f.responseHeaders).map(([k, v]) => `
      <div class="rm-kv-row"><span class="rm-kv-key">${escapeHtml(k)}</span><span class="rm-kv-val">${escapeHtml(String(v))}</span></div>`).join("");
    html += `</div>`;
  } else { html += '<div class="rm-kv-empty">无响应头</div>'; }
  html += `</div>`;

  html += `<div class="rm-sec-block"><h6 class="rm-sec-title">响应体${f.responseBody ? ` (${rmFormatBytes(new TextEncoder().encode(f.responseBody).length)})` : ""}</h6>`;
  if (f.responseBody) { html += `<pre class="rm-code">${rmTryHighlight(f.responseBody)}</pre>`; }
  else { html += '<div class="rm-kv-empty">无响应体</div>'; }
  html += `</div>`;

  return html;
}

function rmRenderInfoTab(f) {
  const ts = f.timestamp ? new Date(f.timestamp) : null;
  return `
    <div class="rm-info-grid">
      <div class="rm-info-item"><span class="rm-info-label">进程名称</span><span class="rm-info-val">${f.processName ? escapeHtml(f.processName) : '<em class="rm-info-na">未知</em>'}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">请求时间</span><span class="rm-info-val">${ts ? ts.toLocaleString(uiLocale(), { hour12: false }) : '<em class="rm-info-na">-</em>'}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">本地地址</span><span class="rm-info-val mono">${f.localAddress || "127.0.0.1"}:${f.localPort || "-"}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">目标地址</span><span class="rm-info-val mono">${f.remoteHost || "-"}:${f.remotePort || "-"}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">协议</span><span class="rm-info-val">${(f.protocol || "http").toUpperCase()}${f.mitm ? ' <span class="rm-tag rm-tag-mitm-sm">MITM</span>' : ''}${f.isTunnel ? ' <span class="rm-tag rm-tag-tun-sm">隧道</span>' : ''}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">方法</span><span class="rm-info-val">${f.method || "-"}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">状态码</span><span class="rm-info-val">${f.status || (f.isTunnel && !f.tunnelClosed ? "连接中" : f.status === 0 ? "等待中" : "-")}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">总耗时</span><span class="rm-info-val">${rmFormatTime(f.time || 0)}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">传输大小</span><span class="rm-info-val">${f.size ? rmFormatBytes(f.size) : "-"}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">内容类型</span><span class="rm-info-val">${f.responseContentType || f.responseHeaders?.["content-type"] || '<em class="rm-info-na">-</em>'}</span></div>
      <div class="rm-info-item"><span class="rm-info-label">Flow ID</span><span class="rm-info-val mono">#${f.id}</span></div>
    </div>
  `;
}

function rmRenderTimelineTab(f) {
  const t = f.time || 0;
  return `
    <div class="rm-timeline">
      <div class="rm-tl-row"><span>DNS查询</span><span>-</span></div>
      <div class="rm-tl-row"><span>TCP连接</span><span>-</span></div>
      ${f.protocol === "https" ? `<div class="rm-tl-row"><span>TLS握手</span><span>${t ? Math.round(t * 0.3) + "ms" : "-"}</span></div>` : ""}
      <div class="rm-tl-row"><span>服务器处理 (TTFB)</span><span>${t ? Math.round(t * 0.6) + "ms" : "-"}</span></div>
      <div class="rm-tl-row"><span>内容传输</span><span>${t ? Math.round(t * 0.1) + "ms" : "-"}</span></div>
      <div class="rm-tl-row rm-tl-total"><span>总计</span><span>${rmFormatTime(t)}</span></div>
    </div>
  `;
}

function renderRouteManager() {
  const rm = state.testTools.routeManager;
  const tabs = [
    { id: "table", title: "路由表", icon: "📋" },
    { id: "interfaces", title: "网卡信息", icon: "🌐" },
    { id: "edit", title: "路由编辑", icon: "✏️" },
    { id: "proxyMonitor", title: "代理监测", icon: "🛡️" },
    { id: "logs", title: "操作日志", icon: "📝" }
  ];

  return `
    <div class="rm-container">
      <div class="rm-header">
        <h1 class="suite-title">
          ${suiteIcon("routeManager")}
          网络路由管理
        </h1>
        <p class="suite-desc">查询、编辑和管理系统路由表</p>
      </div>

      <div class="rm-tabs">
        ${tabs.map(tab => `
          <button 
            class="rm-tab ${rm.activeTab === tab.id ? 'active' : ''}" 
            data-rm-tab="${tab.id}"
          >
            <span>${tab.icon}</span>
            <span>${tab.title}</span>
          </button>
        `).join('')}
      </div>

      <div class="rm-content">
        ${rm.activeTab === 'table' ? renderRouteTable() : ''}
        ${rm.activeTab === 'interfaces' ? renderInterfacesList() : ''}
        ${rm.activeTab === 'edit' ? renderRouteEditor() : ''}
        ${rm.activeTab === 'proxyMonitor' ? renderRouteProxyMonitor() : ''}
        ${rm.activeTab === 'logs' ? renderOperationLogs() : ''}
      </div>

      ${rm.selectedRoute ? renderRouteDetail(rm.selectedRoute) : ''}
    </div>
  `;
}

function renderRouteTable() {
  const rm = state.testTools.routeManager;
  
  if (rm.isLoading) {
    return '<div class="rm-loading">正在加载路由表...</div>';
  }

  if (!rm.routes || rm.routes.length === 0) {
    return `
      <div class="rm-empty">
        <p>暂无路由数据</p>
        <button class="suite-chip primary" data-route-action="refreshRoutes">刷新路由表</button>
      </div>
    `;
  }

  const filteredRoutes = filterAndSortRoutes();
  
  return `
    <div class="rm-toolbar">
      <button class="suite-chip primary" data-route-action="refreshRoutes">🔄 刷新</button>
      <span class="rm-count">共 ${filteredRoutes.length} 条 / 总计 ${rm.routes.length} 条</span>
      
      <div class="rm-filters">
        <input 
          type="text" 
          class="rm-filter-input" 
          placeholder="搜索目标地址..." 
          value="${escapeHtml(rm.filters.destination)}"
          data-rm-filter="destination"
        />
        <input 
          type="text" 
          class="rm-filter-input" 
          placeholder="搜索网关..." 
          value="${escapeHtml(rm.filters.gateway)}"
          data-rm-filter="gateway"
        />
        <select class="rm-select" data-rm-filter="type">
          <option value="all" ${rm.filters.type === 'all' ? 'selected' : ''}>全部类型</option>
          <option value="default" ${rm.filters.type === 'default' ? 'selected' : ''}>默认路由</option>
          <option value="host" ${rm.filters.type === 'host' ? 'selected' : ''}>主机路由</option>
          <option value="subnet24" ${rm.filters.type === 'subnet24' ? 'selected' : ''}>/24子网</option>
          <option value="subnet16" ${rm.filters.type === 'subnet16' ? 'selected' : ''}>/16子网</option>
        </select>
      </div>
    </div>

    <div class="rm-table-wrapper">
      <table class="rm-table">
        <thead>
          <tr>
            <th data-rm-sort="destination">目标网络 ↕</th>
            <th data-rm-sort="netmask">子网掩码 ↕</th>
            <th data-rm-sort="gateway">网关 ↕</th>
            <th>接口</th>
            <th data-rm-sort="metric">跃点数 ↕</th>
            <th>类型</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${filteredRoutes.map((route, idx) => `
            <tr 
              class="rm-route-row ${rm.selectedRoute?.destination === route.destination && rm.selectedRoute?.gateway === route.gateway ? 'selected' : ''}"
              data-rm-select="${idx}"
            >
              <td><code>${route.destination}</code></td>
              <td><code>${route.netmask}</code></td>
              <td><strong>${route.gateway}</strong></td>
              <td>${route.interface || '-'}</td>
              <td>${route.metric}</td>
              <td>
                <span class="rm-badge ${getRouteTypeBadgeClass(route.type)}">${getRouteTypeLabel(route.type)}</span>
              </td>
              <td>
                <button 
                  class="suite-chip sm" 
                  data-route-action="viewDetail"
                  data-rm-idx="${idx}"
                  title="查看详情"
                >详情</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="rm-summary">
      <div class="rm-stat">
        <span class="label">默认路由</span>
        <span class="value">${rm.routes.filter(r => r.type === 'default').length}</span>
      </div>
      <div class="rm-stat">
        <span class="label">主机路由</span>
        <span class="value">${rm.routes.filter(r => r.type === 'host').length}</span>
      </div>
      <div class="rm-stat">
        <span class="label">子网路由</span>
        <span class="value">${rm.routes.filter(r => r.type.includes('subnet')).length}</span>
      </div>
      <div class="rm-stat">
        <span class="label">本地回环</span>
        <span class="value">${rm.routes.filter(r => r.destination.startsWith('127.')).length}</span>
      </div>
    </div>
  `;
}

function renderInterfacesList() {
  const rm = state.testTools.routeManager;
  
  if (rm.isLoading) {
    return '<div class="rm-loading">正在加载网卡信息...</div>';
  }

  if (!rm.interfaces || rm.interfaces.length === 0) {
    return `
      <div class="rm-empty">
        <p>暂无网卡信息</p>
        <button class="suite-chip primary" data-route-action="refreshInterfaces">刷新网卡信息</button>
      </div>
    `;
  }

  return `
    <div class="rm-toolbar">
      <button class="suite-chip primary" data-route-action="refreshInterfaces">🔄 刷新</button>
      <span class="rm-count">共 ${rm.interfaces.length} 个网络接口</span>
    </div>

    <div class="rm-interfaces-grid">
      ${rm.interfaces.map(iface => `
        <div class="rm-interface-card">
          <h3 class="iface-name">${escapeHtml(iface.name)}</h3>
          <p class="iface-desc">${escapeHtml(iface.description || '')}</p>
          
          <div class="iface-info">
            <div class="info-row">
              <span class="info-label">MAC地址:</span>
              <span class="info-value"><code>${iface.mac || 'N/A'}</code></span>
            </div>
            
            ${iface.ipv4 && iface.ipv4.length > 0 ? `
              <div class="info-row">
                <span class="info-label">IPv4地址:</span>
                <div class="info-value">
                  ${iface.ipv4.map(ip => `<code>${ip}</code>`).join(', ')}
                </div>
              </div>
            ` : ''}
            
            ${iface.subnetMasks && iface.subnetMasks.length > 0 ? `
              <div class="info-row">
                <span class="info-label">子网掩码:</span>
                <div class="info-value">
                  ${iface.subnetMasks.map(mask => `<code>${mask}</code>`).join(', ')}
                </div>
              </div>
            ` : ''}
            
            ${iface.gateways && iface.gateways.length > 0 ? `
              <div class="info-row">
                <span class="info-label">默认网关:</span>
                <div class="info-value">
                  ${iface.gateways.map(gw => `<strong>${gw}</strong>`).join(', ')}
                </div>
              </div>
            ` : ''}
            
            ${iface.dnsServers && iface.dnsServers.length > 0 ? `
              <div class="info-row">
                <span class="info-label">DNS服务器:</span>
                <div class="info-value">
                  ${iface.dnsServers.map(dns => `<code>${dns}</code>`).join(', ')}
                </div>
              </div>
            ` : ''}
            
            <div class="info-row">
              <span class="info-label">DHCP:</span>
              <span class="info-value">
                <span class="rm-badge ${iface.dhcpEnabled ? 'success' : 'warning'}">
                  ${iface.dhcpEnabled ? '已启用' : '已禁用'}
                </span>
              </span>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderTraceRoute() {
  const rm = state.testTools.routeManager;
  
  return `
    <div class="rm-trace-container">
      <div class="rm-trace-form">
        <div class="form-group">
          <label>目标IP或域名:</label>
          <input 
            type="text" 
            class="rm-input" 
            placeholder="例如: 8.8.8.8 或 www.google.com"
            value="${escapeHtml(rm.traceTarget)}"
            data-rm-field="traceTarget"
          />
        </div>
        
        <div class="form-actions">
          <button 
            class="suite-chip primary ${rm.isTracing ? 'disabled' : ''}"
            data-route-action="startTrace"
            ${rm.isTracing ? 'disabled' : ''}
          >
            ${rm.isTracing ? '⏳ 追踪中...' : '🔍 开始追踪'}
          </button>
          <button class="suite-chip" data-route-action="clearTrace">清空结果</button>
        </div>
      </div>

      ${rm.isTracing ? `
        <div class="rm-trace-progress">
          <div class="progress-bar"></div>
          <p>正在追踪到 ${rm.traceTarget} 的路由路径...</p>
        </div>
      ` : ''}

      ${rm.traceResult && rm.traceResult.length > 0 ? `
        <div class="rm-trace-result">
          <h3>路由路径 (${rm.traceResult.length} 跳)</h3>
          <div class="trace-path">
            ${rm.traceResult.map((hop, idx) => `
              <div class="hop-item ${hop.status}">
                <div class="hop-number">${hop.hop}</div>
                <div class="hop-info">
                  <div class="hop-ip"><code>${hop.ip}</code></div>
                  <div class="hop-hostname">${escapeHtml(hop.hostname)}</div>
                  ${hop.latency ? `<div class="hop-latency">${hop.latency}ms</div>` : ''}
                  ${hop.status === 'timeout' ? '<div class="hop-timeout">请求超时</div>' : ''}
                </div>
                ${idx < rm.traceResult.length - 1 ? '<div class="hop-arrow">↓</div>' : ''}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderRouteEditor() {
  const rm = state.testTools.routeManager;
  
  const adminStatus = rm.isAdmin === null ? 
    '<span class="admin-unknown">未检测</span>' :
    rm.isAdmin ?
    '<span class="admin-success">✓ 已获取管理员权限</span>' :
    '<span class="admin-error">✗ 无管理员权限</span>';

  return `
    <div class="rm-editor-container">
      <div class="rm-admin-status">
        <span class="status-label">权限状态:</span>
        ${adminStatus}
        <button class="suite-chip sm" data-route-action="checkAdmin">检查权限</button>
      </div>

      ${!rm.isAdmin ? `
        <div class="rm-admin-warning">
          ⚠️ 路由编辑操作需要管理员权限。请以管理员身份运行应用程序。
        </div>
      ` : ''}

      <div class="rm-editor-tabs">
        <button 
          class="rm-editor-tab ${!rm.showAddForm ? 'active' : ''}"
          data-route-action="showEditPanel"
        >
          编辑现有路由
        </button>
        <button 
          class="rm-editor-tab ${rm.showAddForm ? 'active' : ''}"
          data-route-action="showAddForm"
        >
          ➕ 添加新路由
        </button>
      </div>

      ${rm.showAddForm ? renderAddRouteForm() : renderEditRoutePanel()}
    </div>
  `;
}

function renderAddRouteForm() {
  return `
    <div class="rm-form-panel">
      <h3>添加新路由</h3>
      <form data-rm-form="addRoute">
        <div class="form-group">
          <label for="addDestination">目标网络 *:</label>
          <input 
            type="text" 
            id="addDestination"
            class="rm-input" 
            placeholder="例如: 192.168.1.0"
            required
          />
        </div>

        <div class="form-group">
          <label for="addMask">子网掩码 *:</label>
          <input 
            type="text" 
            id="addMask"
            class="rm-input" 
            placeholder="例如: 255.255.255.0"
            required
          />
        </div>

        <div class="form-group">
          <label for="addGateway">网关地址 *:</label>
          <input 
            type="text" 
            id="addGateway"
            class="rm-input" 
            placeholder="例如: 192.168.1.1"
            required
          />
        </div>

        <div class="form-group">
          <label for="addMetric">跃点数:</label>
          <input 
            type="number" 
            id="addMetric"
            class="rm-input" 
            placeholder="1-9999"
            min="1"
            max="9999"
            value="10"
          />
        </div>

        <div class="form-actions">
          <button type="submit" class="suite-chip primary">添加路由</button>
          <button type="button" class="suite-chip" data-route-action="cancelAdd">取消</button>
        </div>
      </form>
    </div>
  `;
}

function renderEditRoutePanel() {
  const rm = state.testTools.routeManager;
  
  if (!rm.routes || rm.routes.length === 0) {
    return '<div class="rm-empty">请先加载路由表</div>';
  }

  return `
    <div class="rm-edit-panel">
      <h3>选择要编辑的路由</h3>
      <div class="rm-select-list">
        ${rm.routes.slice(0, 20).map((route, idx) => `
          <div 
            class="rm-select-item ${rm.editingRoute?.destination === route.destination ? 'selected' : ''}"
            data-rm-edit-select="${idx}"
          >
            <div class="item-main">
              <code>${route.destination}/${cidrFromMask(route.netmask)}</code>
              → <strong>${route.gateway}</strong>
            </div>
            <div class="item-meta">
              接口: ${route.interface || '-'} | 跃点: ${route.metric}
            </div>
          </div>
        `).join('')}
      </div>

      ${rm.editingRoute ? renderEditRouteForm(rm.editingRoute) : ''}
    </div>
  `;
}

function renderEditRouteForm(route) {
  return `
    <div class="rm-form-panel editing">
      <h4>编辑路由: ${route.destination}</h4>
      <form data-rm-form="editRoute">
        <input type="hidden" name="oldDestination" value="${route.destination}" />
        <input type="hidden" name="oldMask" value="${route.netmask}" />

        <div class="form-group">
          <label>新目标网络:</label>
          <input 
            type="text" 
            name="newDestination"
            class="rm-input" 
            value="${route.destination}"
          />
        </div>

        <div class="form-group">
          <label>新子网掩码:</label>
          <input 
            type="text" 
            name="newMask"
            class="rm-input" 
            value="${route.netmask}"
          />
        </div>

        <div class="form-group">
          <label>新网关:</label>
          <input 
            type="text" 
            name="newGateway"
            class="rm-input" 
            value="${route.gateway}"
          />
        </div>

        <div class="form-group">
          <label>新跃点数:</label>
          <input 
            type="number" 
            name="metric"
            class="rm-input" 
            value="${route.metric}"
            min="1"
            max="9999"
          />
        </div>

        <div class="form-actions">
          <button type="submit" class="suite-chip primary">保存修改</button>
          <button type="button" class="suite-chip warn" data-route-action="deleteSelected">删除此路由</button>
          <button type="button" class="suite-chip" data-route-action="cancelEdit">取消</button>
        </div>
      </form>
    </div>
  `;
}

function renderRouteProxyMonitor() {
  const rm = state.testTools.routeManager;
  const pm = rm.proxyMonitor;
  
  return `
    <div class="pm-container">
      <div class="pm-header">
        <h2 class="pm-title">🛡️ 本地代理监测</h2>
        <p class="pm-desc">全面检测系统代理设置、第三方代理软件运行状态及网络端口监听情况</p>
        
        <div class="rm-toolbar">
          <button class="suite-chip primary" data-rm-pm-action="fullScan" ${pm.isLoading ? 'disabled' : ''}>
            ${pm.isLoading ? '⏳ 扫描中...' : '🔍 全面扫描'}
          </button>
          <button class="suite-chip" data-rm-pm-action="scanSystemProxy">
            📡 系统代理
          </button>
          <button class="suite-chip" data-rm-pm-action="scanProcesses">
            🔄 进程检测
          </button>
          <button class="suite-chip" data-rm-pm-action="scanPorts">
            🔌 端口扫描
          </button>
          ${pm.lastScanTime ? `<span class="pm-last-scan">上次扫描: ${formatTimestamp(pm.lastScanTime)}</span>` : ''}
        </div>
      </div>

      ${pm.fullReport ? renderProxySummary(pm.fullReport) : ''}

      <div class="rm-sections">
        <div class="rm-section">
          <h3 class="rm-section-title">📊 系统级代理配置</h3>
          ${pm.systemProxy ? renderSystemProxyStatus(pm.systemProxy) : `
            <div class="rm-empty">
              <p>点击"系统代理"按钮检测系统代理配置</p>
            </div>
          `}
        </div>

        <div class="rm-section">
          <h3 class="rm-section-title">🚀 第三方代理软件</h3>
          ${pm.proxySoftware.length > 0 ? renderProxySoftwareList(pm.proxySoftware) : `
            <div class="rm-empty">
              <p>未检测到已知代理软件</p>
              <p class="hint">支持: Charles、Fiddler、Burp Suite、Shadowsocks、V2RayN、Clash等</p>
            </div>
          `}
        </div>

        <div class="rm-section">
          <h3 class="rm-section-title">⚠️ 可疑进程</h3>
          ${pm.suspiciousProcesses.length > 0 ? renderSuspiciousProcesses(pm.suspiciousProcesses) : `
            <div class="rm-empty">
              <p>未发现可疑代理进程</p>
            </div>
          `}
        </div>

        <div class="rm-section">
          <h3 class="rm-section-title">🌐 代理端口监听</h3>
          ${pm.listeningPorts.length > 0 ? renderListeningPorts(pm.listeningPorts) : `
            <div class="rm-empty">
              <p>未检测到常见代理端口监听</p>
              <p class="hint">监控端口: 8080, 8888, 1080, 7890, 10808等</p>
            </div>
          `}
        </div>
      </div>

      ${pm.isLoading ? '<div class="pm-loading-overlay"><div class="pm-spinner"></div><p>正在分析系统代理状态...</p></div>' : ''}
    </div>
  `;
}

function renderProxySummary(report) {
  if (!report || !report.summary) return '';
  
  const { summary } = report;
  const riskColors = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  };
  
  return `
    <div class="pm-summary ${riskColors[summary.riskLevel]}">
      <div class="pm-summary-item">
        <span class="label">代理状态:</span>
        <span class="value">${summary.hasProxy ? '✅ 已开启' : '❌ 未开启'}</span>
      </div>
      <div class="pm-summary-item">
        <span class="label">代理类型:</span>
        <span class="value">${summary.proxyType.length > 0 ? summary.proxyType.join(', ') : '-'}</span>
      </div>
      <div class="pm-summary-item">
        <span class="label">检测数量:</span>
        <span class="value">${summary.proxyCount} 个</span>
      </div>
      <div class="pm-summary-item">
        <span class="label">风险等级:</span>
        <span class="value pm-risk-${summary.riskLevel}">
          ${summary.riskLevel === 'low' ? '🟢 低' : summary.riskLevel === 'medium' ? '🟡 中' : '🔴 高'}
        </span>
      </div>
    </div>
  `;
}

function renderSystemProxyStatus(proxy) {
  if (!proxy) return '';
  
  return `
    <div class="pm-proxy-status ${proxy.enabled ? 'enabled' : 'disabled'}">
      <div class="status-header">
        <span class="status-indicator ${proxy.enabled ? 'on' : 'off'}"></span>
        <strong>系统代理: ${proxy.enabled ? '已启用' : '未启用'}</strong>
      </div>
      
      ${proxy.enabled ? `
        <div class="proxy-details">
          <div class="proxy-detail-row">
            <label>HTTP代理:</label>
            <value>${proxy.http || '<span class="not-set">未设置</span>'}</value>
          </div>
          <div class="proxy-detail-row">
            <label>HTTPS代理:</label>
            <value>${proxy.https || '<span class="not-set">未设置</span>'}</value>
          </div>
          <div class="proxy-detail-row">
            <label>FTP代理:</label>
            <value>${proxy.ftp || '<span class="not-set">未设置</span>'}</value>
          </div>
          <div class="proxy-detail-row">
            <label>SOCKS代理:</label>
            <value>${proxy.socks || '<span class="not-set">未设置</span>'}</value>
          </div>
          ${proxy.pacUrl ? `
            <div class="proxy-detail-row">
              <label>PAC地址:</label>
              <value><code>${escapeHtml(proxy.pacUrl)}</code></value>
            </div>
          ` : ''}
          ${proxy.bypassList && proxy.bypassList.length > 0 ? `
            <div class="proxy-detail-row">
              <label>例外列表:</label>
              <value>${proxy.bypassList.slice(0, 5).join(', ')}${proxy.bypassList.length > 5 ? `... (+${proxy.bypassList.length - 5})` : ''}</value>
            </div>
          ` : ''}
          <div class="proxy-detail-row">
            <label>自动检测:</label>
            <value>${proxy.autoDetect ? '✅ 已启用' : '❌ 未启用'}</value>
          </div>
        </div>
      ` : `
        <div class="proxy-disabled-hint">
          <p>系统代理当前未启用</p>
          <p class="hint">如需使用代理，请在系统设置中手动配置或通过第三方软件自动设置</p>
        </div>
      `}
    </div>
  `;
}

function renderProxySoftwareList(softwareList) {
  return `
    <div class="pm-software-list">
      ${softwareList.map(software => `
        <div class="pm-software-card detected">
          <div class="software-header">
            <span class="software-icon">🚀</span>
            <div class="software-info">
              <h4>${escapeHtml(software.displayName)}</h4>
              <span class="software-type">${escapeHtml(software.type)}</span>
            </div>
            <span class="software-status running">● 运行中</span>
          </div>
          
          <div class="software-details">
            <div class="detail-row">
              <label>预期端口:</label>
              <value>${software.expectedPorts && software.expectedPorts.length > 0 
                ? software.expectedPorts.map(p => `<code>${p}</code>`).join(', ') 
                : '<span class="not-set">无固定端口</span>'
              }</value>
            </div>
            
            <div class="processes-list">
              <label>相关进程:</label>
              ${software.processes.map(proc => `
                <div class="process-item" data-pm-process="${proc.pid}">
                  <span class="process-name">${escapeHtml(proc.imageName)}</span>
                  <span class="process-pid">PID: ${proc.pid}</span>
                  <span class="process-memory">${proc.memoryUsage}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderSuspiciousProcesses(processes) {
  return `
    <div class="pm-suspicious-list">
      <div class="suspicious-warning">
        ⚠️ 检测到 ${processes.length} 个可能与代理相关的可疑进程
      </div>
      
      <table class="pm-table">
        <thead>
          <tr>
            <th>进程名</th>
            <th>PID</th>
            <th>内存占用</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${processes.map(proc => `
            <tr>
              <td><code>${escapeHtml(proc.imageName)}</code></td>
              <td>${proc.pid}</td>
              <td>${proc.memoryUsage}</td>
              <td>
                <button class="suite-chip small" data-rm-pm-info="${proc.pid}">
                  ℹ️ 详情
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderListeningPorts(ports) {
  const commonPorts = ports.filter(p => p.isCommonProxyPort);
  const otherPorts = ports.filter(p => !p.isCommonProxyPort);
  
  return `
    <div class="pm-ports-list">
      ${commonPorts.length > 0 ? `
        <div class="ports-group common">
          <h4>常见代理端口 (${commonPorts.length})</h4>
          <table class="pm-table">
            <thead>
              <tr>
                <th>端口</th>
                <th>协议</th>
                <th>监听地址</th>
                <th>PID</th>
                <th>类型</th>
              </tr>
            </thead>
            <tbody>
              ${commonPorts.map(port => `
                <tr class="port-common">
                  <td><code class="port-number">${port.port}</code></td>
                  <td>${port.protocol}</td>
                  <td><code>${port.address || '*'}</code></td>
                  <td>${port.pid}</td>
                  <td><span class="pm-badge info">代理端口</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
      
      ${otherPorts.length > 0 ? `
        <div class="ports-group other">
          <h4>其他可能端口 (${otherPorts.length})</h4>
          <table class="pm-table">
            <thead>
              <tr>
                <th>端口</th>
                <th>协议</th>
                <th>监听地址</th>
                <th>PID</th>
              </tr>
            </thead>
            <tbody>
              ${otherPorts.slice(0, 10).map(port => `
                <tr>
                  <td><code>${port.port}</code></td>
                  <td>${port.protocol}</td>
                  <td><code>${port.address || '*'}</code></td>
                  <td>${port.pid}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    </div>
  `;
}

function renderOperationLogs() {
  const rm = state.testTools.routeManager;
  
  return `
    <div class="rm-logs-container">
      <div class="rm-toolbar">
        <button class="suite-chip primary" data-route-action="refreshLogs">🔄 刷新日志</button>
        <span class="rm-count">共 ${rm.logs.length} 条操作记录</span>
      </div>

      ${rm.logs.length === 0 ? `
        <div class="rm-empty">
          <p>暂无操作日志</p>
          <p class="hint">执行路由编辑操作后，日志将显示在这里</p>
        </div>
      ` : `
        <div class="rm-logs-table-wrapper">
          <table class="rm-table">
            <thead>
              <tr>
                <th>时间</th>
                <th>操作类型</th>
                <th>用户</th>
                <th>详情</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              ${rm.logs.slice(0, 50).map(log => `
                <tr>
                  <td><small>${formatTimestamp(log.timestamp)}</small></td>
                  <td>
                    <span class="rm-badge ${log.operation.includes('ADD') ? 'success' : log.operation.includes('DELETE') ? 'danger' : 'info'}">
                      ${log.operation}
                    </span>
                  </td>
                  <td>${escapeHtml(log.user)}</td>
                  <td class="log-detail">
                    <pre>${formatLogDetails(log)}</pre>
                  </td>
                  <td>
                    <span class="rm-badge ${log.success ? 'success' : 'error'}">
                      ${log.success ? '成功' : '失败'}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function renderRouteDetail(route) {
  return `
    <div class="rm-detail-overlay" data-rm-action="closeDetail">
      <div class="rm-detail-modal" onclick="event.stopPropagation()">
        <div class="detail-header">
          <h3>路由详情</h3>
          <button class="close-btn" data-rm-action="closeDetail">×</button>
        </div>
        
        <div class="detail-content">
          <div class="detail-row">
            <label>目标网络:</label>
            <value><code>${route.destination}</code></value>
          </div>
          <div class="detail-row">
            <label>子网掩码:</label>
            <value><code>${route.netmask}</code> (${cidrFromMask(route.netmask)})</value>
          </div>
          <div class="detail-row">
            <label>网关:</label>
            <value><strong>${route.gateway}</strong></value>
          </div>
          <div class="detail-row">
            <label>接口:</label>
            <value>${route.interface || '自动'}</value>
          </div>
          <div class="detail-row">
            <label>跃点数:</label>
            <value>${route.metric}</value>
          </div>
          <div class="detail-row">
            <label>路由类型:</label>
            <value>${getRouteTypeLabel(route.type)}</value>
          </div>
        </div>

        <div class="detail-actions">
          <button class="suite-chip sm" data-route-action="editThisRoute">编辑此路由</button>
        </div>
      </div>
    </div>
  `;
}

function truncateUrl(url, maxLen = 50) {
  if (url.length <= maxLen) return url;
  return url.slice(0, maxLen) + "...";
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
    throw new Error(uiText("JSON → CSV 需要对象或对象数组。"));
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

function calculatePasswordStrength(pwd) {
  let score = 0;
  const length = Number(pwd.length) || 16;
  if (length >= 8) score++;
  if (length >= 12) score++;
  if (length >= 16) score++;
  if (length >= 24) score++;
  if (pwd.lower) score++;
  if (pwd.upper) score++;
  if (pwd.numbers) score++;
  if (pwd.symbols) score++;
  if (pwd.excludeSimilar) score++;
  return scoreToStrength(score);
}

function calculateSinglePasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (password.length >= 24) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return scoreToStrength(score);
}

function scoreToStrength(score) {
  if (score <= 2) return { score, pct: 15, color: "#ef4444", label: "\u6781\u5F31 \u2014 \u4E0D\u63A8\u8350\u4F7F\u7528", short: "\u5F31" };
  if (score <= 4) return { score, pct: 35, color: "#f59e0b", label: "\u8F83\u5F31 \u2014 \u5EFA\u8BAE\u589E\u52A0\u590D\u6742\u5EA6", short: "\u8F83\u5F31" };
  if (score <= 6) return { score, pct: 60, color: "#eab308", label: "\u4E2D\u7B49 \u2014 \u53EF\u63A5\u53D7", short: "\u4E2D" };
  if (score <= 7) return { score, pct: 80, color: "#22c55e", label: "\u5F3A \u2014 \u63A8\u8350\u4F7F\u7528", short: "\u5F3A" };
  return { score, pct: 100, color: "#15803d", label: "\u6781\u5F3A \u2014 \u6700\u4F73\u5B89\u5168", short: "\u6781\u5F3A" };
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
    pwd.output = [t("passwordSelectType")];
    renderTestTools();
    return;
  }
  const length = Math.min(128, Math.max(4, Number(pwd.length) || 16));
  const count = Math.min(200, Math.max(1, Number(pwd.count) || 5));
  pwd.output = Array.from({ length: count }, () => randomPassword(length, pools, all));
  renderTestTools();
}

function addOnePassword() {
  const pwd = state.testTools.password;
  const similar = new Set("Il1O0o");
  const pools = [
    pwd.lower ? "abcdefghijklmnopqrstuvwxyz" : "",
    pwd.upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
    pwd.numbers ? "0123456789" : "",
    pwd.symbols ? "!@#$%^&*()-_=+[]{};:,.?/|" : ""
  ].map((pool) => pwd.excludeSimilar ? [...pool].filter((char) => !similar.has(char)).join("") : pool).filter(Boolean);
  const all = pools.join("");
  if (!all) return;
  const length = Math.min(128, Math.max(4, Number(pwd.length) || 16));
  pwd.output.push(randomPassword(length, pools, all));
  renderTestTools();
}

function exportPasswordsTxt() {
  const pwd = state.testTools.password;
  if (!pwd.output.length) return;
  const text = pwd.output.join("\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `passwords_${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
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
  if (cleaned.length % 2 !== 0) throw new Error(uiText("Hex 长度必须为偶数。"));
  return Uint8Array.from(cleaned.match(/.{2}/g) || [], (part) => parseInt(part, 16));
}

function xorTransform(input, key, operation) {
  const keyBytes = textToBytes(key || "");
  if (!keyBytes.length) throw new Error(uiText("XOR 需要输入 Key。"));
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

async function handleAcAction(action) {
  const ac = state.testTools.apiClient;
  if (action === "send") { await sendApiRequest(); return; }
  if (action === "save") { saveApiRequest(); return; }
  if (action === "addParam") { ac.params.push({ key: "", value: "", desc: "" }); renderTestTools(); return; }
  if (action === "addHdr") { ac.headers.push({ key: "", value: "", enabled: true }); renderTestTools(); return; }
  if (action === "addForm") { ac.formData.push({ key: "", value: "", type: "text" }); renderTestTools(); return; }
  if (action === "addCookie") { ac.cookies.push({ name: "", value: "", domain: "", path: "/" }); renderTestTools(); return; }
  if (action === "clearHistory") { ac.history = []; renderTestTools(); return; }
  const delParam = event?.target?.closest("[data-ac-param-del]");
  if (delParam) { ac.params.splice(Number(delParam.dataset.acParamDel), 1); renderTestTools(); return; }
  const delHdr = event?.target?.closest("[data-ac-hdr-del]");
  if (delHdr) { ac.headers.splice(Number(delHdr.dataset.acHdrDel), 1); renderTestTools(); return; }
  const delForm = event?.target?.closest("[data-ac-form-del]");
  if (delForm) { ac.formData.splice(Number(delForm.dataset.acFormDel), 1); renderTestTools(); return; }
  const delCookie = event?.target?.closest("[data-ac-cookie-del]");
  if (delCookie) { ac.cookies.splice(Number(delCookie.dataset.acCookieDel), 1); renderTestTools(); return; }
}

async function sendApiRequest() {
  const ac = state.testTools.apiClient;
  let url = (ac.url || "").trim();
  if (!url) return;
  const params = ac.params.filter((p) => p.key && p.enabled !== false);
  if (params.length && !url.includes("?")) url += "?" + params.map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value || "")}`).join("&");
  let headers = {};
  ac.headers.filter((h) => h.key && h.enabled !== false).forEach((h) => { headers[h.key] = h.value; });
  if (ac.authType === "bearer" && ac.authToken) headers["Authorization"] = `Bearer ${ac.authToken}`;
  if (ac.authType === "basic") headers["Authorization"] = `Basic ${btoa(ac.authUser + ":" + ac.authPass)}`;
  let body = null;
  if (ac.bodyType === "json") { body = ac.bodyRaw || ""; headers["Content-Type"] = "application/json"; }
  else if (ac.bodyType === "form") body = buildFormData(ac.formData);
  else if (ac.bodyType === "urlencoded") { body = ac.formData.filter((f) => f.key).map((f) => `${encodeURIComponent(f.key)}=${encodeURIComponent(f.value || "")}`).join("&"); headers["Content-Type"] = "application/x-www-form-urlencoded"; }
  else if (ac.bodyType === "raw") body = ac.bodyRaw;
  ac.sending = true;
  ac.response = null;
  renderTestTools();
  const startTime = performance.now();
  
  try {
    // 使用主进程发送请求（绕过CORS限制）
    if (!api.apiClientSendRequest) {
      throw new Error(uiText('API请求功能不可用'));
    }

    const result = await api.apiClientSendRequest({
      url: url,
      method: ac.method,
      headers: headers,
      body: body,
      timeout: 30000
    });

    const elapsed = Math.round(performance.now() - startTime);

    if (result.success && result.data) {
      ac.response = { 
        status: result.data.status, 
        statusText: result.data.statusText, 
        headers: result.data.headers, 
        body: result.data.body, 
        contentType: result.data.contentType || "", 
        time: elapsed, 
        size: result.data.size 
      };
    } else {
      throw new Error(uiText(result.error || '请求失败'));
    }
    
  } catch (err) {
    const elapsed = Math.round(performance.now() - startTime);
    ac.response = { status: 0, statusText: err.message || uiText("请求失败"), headers: {}, body: err.stack || String(err), contentType: "text/plain", time: elapsed, size: 0 };
  } finally {
    ac.sending = false;
    renderTestTools();
  }
}

function buildFormData(formData) {
  const fd = new URLSearchParams();
  formData.filter((f) => f.key).forEach((f) => fd.append(f.key, f.value || ""));
  return fd.toString();
}

function saveApiRequest() {
  const ac = state.testTools.apiClient;
  const entry = { method: ac.method, url: ac.url, params: [...ac.params], headers: [...ac.headers], bodyType: ac.bodyType, bodyRaw: ac.bodyRaw, savedAt: new Date().toISOString() };
  ac.history.push(entry);
  if (ac.history.length > 50) ac.history.shift();
}

async function handleRmAction(action) {
  const rm = state.testTools.requestMonitor;
  if (action === "start") { await startRequestMonitor(); return; }
  if (action === "stop") { await stopRequestMonitor(); return; }
  if (action === "clear") { rm.flows = []; rm.selectedFlowId = null; renderTestTools(); return; }
  if (action === "export") { rmExportFlows(); return; }
  if (action === "clearSearch") { rm.searchQuery = ""; renderTestTools(); return; }
  if (action === "closeDetail") { rm.selectedFlowId = null; renderTestTools(); return; }
  if (action === "installCA") { await rmInstallCA(); return; }
  if (action === "autoInject") { await rmToggleAutoCapture(); return; }
  if (action === "toggleMitm") { await rmToggleMitm(); return; }
}

async function startRequestMonitor() {
  const rm = state.testTools.requestMonitor;
  try {
    if (!api.proxyStart) { alert(uiText("代理功能需要桌面版应用")); return; }
    let useMitm = rm.mitm;
    if (useMitm) {
      const caInfo = await rmCheckCA();
      rm.caInstalled = caInfo.installed;
      if (!rm.caInstalled) {
        useMitm = false;
      }
    }
    const result = await api.proxyStart({ port: rm.port, mitm: useMitm });
    if (handleLicenseRequired(result)) return;
    rm.running = true;
    if (result.mitm !== undefined) rm.mitm = result.mitm;
    if (rm.mitm) {
      const caInfo = await rmCheckCA();
      rm.caInstalled = caInfo.installed;
    }
    if (api.proxyInject) {
      const injectResult = await api.proxyInject(rm.port);
      if (!injectResult.error) {
        rm.autoCapture = true;
      }
    }
    renderTestTools();
  } catch (err) {
    alert(uiError("启动代理失败", err.message || err));
  }
}

async function stopRequestMonitor() {
  try {
    const rm = state.testTools.requestMonitor;
    if (api.proxyStop) await api.proxyStop();
    rm.autoCapture = false;
    rm.running = false;
    rm.mitm = false;
    renderTestTools();
  } catch (err) {
    console.error("停止监控失败:", err);
  }
}

async function rmToggleAutoCapture() {
  const rm = state.testTools.requestMonitor;
  if (!rm.running) return;
  if (rm.autoCapture) {
    if (api.proxyRestore) {
      await api.proxyRestore();
      rm.autoCapture = false;
    }
  } else {
    if (api.proxyInject) {
      const result = await api.proxyInject(rm.port);
      if (result.error) {
        alert(uiError("注入系统代理失败", result.error));
        return;
      }
      rm.autoCapture = true;
    }
  }
  renderTestTools();
}

async function rmToggleMitm() {
  const rm = state.testTools.requestMonitor;
  if (!rm.running) return;
  const newMitm = !rm.mitm;
  if (newMitm) {
    const caInfo = await rmCheckCA();
    rm.caInstalled = caInfo.installed;
    if (!rm.caInstalled) {
      alert(uiText("HTTPS解密需要先安装CA证书。\n请点击「安装证书」按钮将CA根证书安装到系统信任列表。"));
      return;
    }
  }
  if (api.proxySetMitm) {
    const result = await api.proxySetMitm(newMitm);
    if (result.success) {
      rm.mitm = result.mitm;
      if (rm.mitm) {
        const caInfo = await rmCheckCA();
        rm.caInstalled = caInfo.installed;
      }
    } else {
      alert(uiError("设置MITM失败", result.error || "未知错误"));
    }
  }
  renderTestTools();
}

async function rmInstallCA() {
  if (!api.caInstall) { alert(uiText("CA证书安装需要桌面版应用")); return; }
  const confirmed = confirm(
    uiText("是否将 AutoWin Studio 代理CA根证书安装到系统信任列表？\n\n这是解密HTTPS流量所必需的。\n可能需要管理员权限。")
  );
  if (!confirmed) return;
  try {
    const result = await api.caInstall();
    if (result.success) {
      state.testTools.requestMonitor.caInstalled = true;
      alert(uiText("CA证书安装成功！"));
    } else {
      alert(uiError("安装失败", result.message || "未知错误"));
    }
  } catch (err) {
    alert(uiError("安装错误", err.message || err));
  }
  renderTestTools();
}

async function rmCheckCA() {
  try {
    if (api.caCheckInstalled) return await api.caCheckInstalled();
  } catch {}
  return { installed: false };
}

function rmExportFlows() {
  const rm = state.testTools.requestMonitor;
  const fmt = rm.exportFormat || "har";
  let content = "", filename = "", mimeType = "application/json";
  if (fmt === "har") {
    const entries = rm.flows.map((f) => ({
      startedDateTime: f.timestamp || new Date().toISOString(),
      request: { method: f.method || "GET", url: f.url, httpVersion: "HTTP/1.1", headers: Object.entries(f.requestHeaders || {}).map(([k, v]) => ({ name: k, value: v })), postData: f.requestBody ? { mimeType: "application/json", text: f.requestBody } : undefined },
      response: { status: f.status || 0, statusText: f.statusText || "", httpVersion: "HTTP/1.1", headers: Object.entries(f.responseHeaders || {}).map(([k, v]) => ({ name: k, value: v })), content: { mimeType: f.responseContentType || "application/octet-stream", size: f.size || 0, text: f.responseBody || "" } }, time: f.time || 0,
    }));
    content = JSON.stringify({ log: { version: "1.2", creator: { name: "AutoWin Studio", version: "1.0" }, entries } }, null, 2);
    filename = `capture-${Date.now()}.har`;
  } else if (fmt === "json") {
    content = JSON.stringify(rm.flows, null, 2);
    filename = `capture-${Date.now()}.json`;
  } else if (fmt === "csv") {
    const header = ["ID", "Method", "URL", "Protocol", "Status", "Size", "Time(ms)"].join(",");
    const rows = rm.flows.map((f) => [f.id, f.method || "GET", `"${(f.url || "").replace(/"/g, '""')}"`, f.protocol || "", f.status || 0, f.size || 0, f.time || 0].join(","));
    content = [header, ...rows].join("\r\n");
    filename = `capture-${Date.now()}.csv`;
    mimeType = "text/csv";
  }
  if (!content) return;
  const blob = new Blob([content], { type: mimeType });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function rmGenerateCode(flowId, lang) {
  const f = state.testTools.requestMonitor.flows.find((x) => x.id === flowId);
  if (!f) return;
  let code = "";
  if (lang === "curl") {
    const hdrs = Object.entries(f.requestHeaders || {}).map(([k, v]) => `-H '${k}: ${v}'`).join(" ");
    code = `curl -X ${(f.method || "GET").toUpperCase()} '${f.url}' ${hdrs}${f.requestBody ? ` -d '${f.requestBody}'` : ""}`;
  } else if (lang === "python") {
    code = `import requests\n\nresponse = requests.${(f.method || "get").toLowerCase()}("${f.url}")\nprint(response.status_code)\nprint(response.json())`;
  } else if (lang === "js") {
    code = `fetch('${f.url}', { method: '${f.method || "GET"}' }).then(r => r.json()).then(console.log);`;
  }
  if (code) navigator.clipboard.writeText(code).then(() => alert(`${lang.toUpperCase()} ${uiText("代码已复制到剪贴板")}`));
}

function renderOpsTools() {
  if (!els.opstoolsApp) return;
  if (_otRafId) cancelAnimationFrame(_otRafId);
  _otRafId = requestAnimationFrame(() => {
    _otRafId = null;
    _renderOpsToolsImpl();
  });
}

function _renderOpsToolsImpl() {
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
        <button class="suite-nav-btn ${active === "dashboard" ? "active" : ""}" data-ops-tool="dashboard"><span class="suite-nav-icon">${suiteIcon("dashboard")}</span> 首页</button>
        ${tools.map((tool) => `<button class="suite-nav-btn ${active === tool.id ? "active" : ""} ${tool.disabled ? "disabled" : ""}" ${tool.disabled ? "disabled" : `data-ops-tool="${tool.id}"`}><span class="suite-nav-icon">${suiteIcon(tool.icon)}</span> ${escapeHtml(tool.title)}</button>`).join("")}
      </nav>
      <div class="suite-status"><div class="suite-status-dot">OT</div><div><strong>运维套件</strong><span>日志 / 解密 / Linux / Helm</span></div></div>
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
        ${active === "linux" ? renderLinuxCommands() : active === "helm" ? renderHelmGenerator() : active === "aiLogAnalyzer" ? renderAiLogAnalyzer() : renderOpsDashboard(title, tools)}
      </div>
    </main>
  `;
  
  // 初始化AI日志分析的拖拽上传功能
  if (active === "aiLogAnalyzer") {
    setTimeout(() => setupDragAndDrop(), 50);
  }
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

function renderAiLogAnalyzer() {
  const ai = state.opsTools.aiLogAnalyzer;
  
  return `
    <div class="ai-log-analyzer">
      <header class="ala-header">
        <h1 class="ala-title">🤖 AI日志分析</h1>
        <button class="suite-chip sm" data-ala-action="backHome">⬅ 返回首页</button>
      </header>

      <section class="ala-status-bar">
        <div class="ala-env-info">
          <span class="ala-env-item">
            <strong>💻 Claude Code:</strong>
            ${ai.environment?.claudeCode?.installed 
              ? `<span class="status-success">${ai.environment.claudeCode.version || '已安装'}</span>` 
              : `<span class="status-error">未安装</span>`}
          </span>
          <span class="ala-env-item">
            <strong>模型:</strong>
            ${ai.environment?.config?.valid 
              ? `<span class="status-success">${ai.environment.config.model || '已配置'}</span>`
              : `<span class="status-warning">未配置</span>`}
          </span>
          <span class="ala-env-item">
            <strong>日志分析技能:</strong>
            <span class="${ai.environment?.claudeCode?.installed ? 'status-success' : 'status-error'}">
              ${ai.environment?.claudeCode?.installed ? '就绪' : '未安装'}
            </span>
          </span>
        </div>
        <div class="ala-actions-top">
          <button class="suite-chip sm" data-ala-action="showGuide" title="使用指引">📖 使用指引</button>
          <button class="suite-chip sm" data-ala-action="showHistory" title="历史记录" ${ai.history.length === 0 ? 'disabled' : ''}>📋 历史记录 (${ai.history.length})</button>
        </div>
      </section>

      <div class="ala-main-content">
        <div class="ala-left-panel">
          <section class="ala-upload-section">
            <h3>📁 上传日志</h3>
            <div class="ala-drop-zone ${ai.selectedFile ? 'has-file' : ''}" data-ala-action="selectFile">
              ${ai.selectedFile 
                ? `<div class="ala-file-info">
                    <span class="ala-file-icon">📄</span>
                    <span class="ala-file-name">${escapeHtml(ai.fileName)}</span>
                    <button class="ala-remove-file" data-ala-action="removeFile" title="移除文件">✕</button>
                   </div>`
                : `<div class="ala-drop-hint">
                    <span class="ala-drop-icon">↑</span>
                    <p>点击或拖拽日志文件到此处</p>
                    <small>支持 .log .txt .zip .json 格式</small>
                   </div>`
              }
            </div>
          </section>

          <section class="ala-problem-section">
            <h3>❓ 问题现象</h3>
            <textarea 
              class="ala-problem-input" 
              data-ala-field="userProblem"
              placeholder="请描述遇到的问题，例如：客户端无法连接，提示隧道建立失败"
              rows="6"
            >${escapeHtml(ai.userProblem)}</textarea>
          </section>

          <div class="ala-control-buttons">
            <button 
              class="suite-chip primary ala-start-btn ${ai.isAnalyzing ? 'analyzing' : ''}" 
              data-ala-action="startAnalysis"
              ${ai.isAnalyzing || !ai.selectedFile ? 'disabled' : ''}
            >
              ${ai.isAnalyzing ? '⏳ 分析中...' : '🚀 开始分析'}
            </button>
            <button 
              class="suite-chip warn ala-stop-btn" 
              data-ala-action="stopAnalysis"
              ${!ai.isAnalyzing ? 'disabled' : ''}
            >
              ⏹ 停止分析
            </button>
          </div>

          ${ai.isAnalyzing ? `
          <div class="ala-progress-section">
            <div class="ala-progress-bar">
              <div class="ala-progress-fill" style="width: ${ai.progress}%"></div>
            </div>
            <p class="ala-progress-text">${ai.progressText || '正在准备...'}</p>
          </div>
          ` : ''}
        </div>

        <div class="ala-right-panel">
          <section class="ala-result-section">
            <h3>📊 分析结果</h3>
            <div class="ala-result-content">
              ${ai.result ? renderAnalysisResult(ai.result) : '<p class="ala-placeholder">分析结果将在这里显示...</p>'}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

function renderAnalysisResult(result) {
  if (!result.analysis) {
    return `<pre class="ala-raw-result">${escapeHtml(JSON.stringify(result, null, 2))}</pre>`;
  }

  const analysis = result.analysis;
  
  return `
    <div class="ala-analysis-report">
      ${analysis.summary ? `
      <div class="ala-summary-card">
        <h4>📋 问题概述</h4>
        <p>${escapeHtml(analysis.summary)}</p>
      </div>
      ` : ''}

      ${analysis.errorTypes && analysis.errorTypes.length > 0 ? `
      <div class="ala-error-types">
        <h4>🔍 错误类型</h4>
        <div class="ala-tags">
          ${analysis.errorTypes.map(type => `<span class="ala-tag error">${escapeHtml(type)}</span>`).join('')}
        </div>
      </div>
      ` : ''}

      ${analysis.criticalErrors && analysis.criticalErrors.length > 0 ? `
      <div class="ala-critical-errors">
        <h4>🚨 关键错误详情</h4>
        ${analysis.criticalErrors.map((error, idx) => `
          <div class="ala-error-card severity-${error.severity || 'medium'}">
            <div class="ala-error-header">
              <strong>#${idx + 1} ${escapeHtml(error.type || '未知错误')}</strong>
              <span class="ala-severity-badge ${error.severity}">${error.severity || 'medium'}</span>
            </div>
            <div class="ala-error-body">
              ${error.time ? `<p><strong>时间:</strong> ${escapeHtml(error.time)}</p>` : ''}
              <p><strong>信息:</strong> ${escapeHtml(error.message)}</p>
              ${error.solution ? `
              <div class="ala-solution">
                <strong>💡 解决方案:</strong>
                <pre>${escapeHtml(error.solution)}</pre>
              </div>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${analysis.rootCause ? `
      <div class="ala-root-cause">
        <h4>🔬 根本原因</h4>
        <p>${escapeHtml(analysis.rootCause)}</p>
      </div>
      ` : ''}

      ${analysis.recommendations && analysis.recommendations.length > 0 ? `
      <div class="ala-recommendations">
        <h4>✅ 建议</h4>
        <ul>
          ${analysis.recommendations.map(rec => `<li>${escapeHtml(rec)}</li>`).join('')}
        </ul>
      </div>
      ` : ''}

      ${analysis.affectedComponents && analysis.affectedComponents.length > 0 ? `
      <div class="ala-affected-components">
        <h4>🎯 受影响组件</h4>
        <div class="ala-tags">
          ${analysis.affectedComponents.map(comp => `<span class="ala-tag warning">${escapeHtml(comp)}</span>`).join('')}
        </div>
      </div>
      ` : ''}

      ${analysis.nextSteps ? `
      <div class="ala-next-steps">
        <h4>➡️ 后续步骤</h4>
        <p>${escapeHtml(analysis.nextSteps)}</p>
      </div>
      ` : ''}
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
  if (action === "edit" || action === "view") {
    await api.runMenuCommand(value);
    return;
  }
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
  const csMode = state.appMode.isCS;
  const licenseSection = document.getElementById("licenseSection");
  if (licenseSection) licenseSection.style.display = csMode ? "none" : "";
  if (csMode) return;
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
  if (state.appMode.isCS) {
    document.body.classList.remove("license-locked");
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("license-nav-locked");
      item.style.opacity = "";
      item.style.cursor = "";
    });
    document.querySelectorAll("[data-home-view], [data-home-nettools]").forEach((item) => {
      item.classList.remove("license-nav-locked");
      item.style.opacity = "";
      item.style.cursor = "";
    });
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
    const label = item.querySelector(".nav-label")?.textContent || "";
    item.classList.toggle("license-nav-locked", locked);
    item.style.opacity = locked ? "0.5" : "";
    item.style.cursor = locked ? "not-allowed" : "";
    item.title = locked ? t("activationRequired") : label;
    item.setAttribute("aria-label", label);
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

function currentAppIconUrl() {
  return state.appInfo?.iconUrl || DEFAULT_APP_ICON_URL;
}

function applyAppIcon() {
  const iconUrl = currentAppIconUrl();
  [els.appTitleIcon, els.aboutAppIcon].filter(Boolean).forEach((image) => {
    image.src = iconUrl;
  });
  if (els.appFavicon) els.appFavicon.href = iconUrl;
  if (els.pkgIconPreviewImg && !els.pkgIconFile?.files?.length) {
    els.pkgIconPreviewImg.src = iconUrl;
  }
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
        <button class="secondary compact" data-packager-download="${escapeAttr(fullPath)}">${escapeHtml(t("openArtifact"))}</button>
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

function selectedPackagerIconPath() {
  const file = els.pkgIconFile?.files?.[0];
  if (!file) return "app-icon.ico";
  if (typeof api?.getPathForFile === "function") return api.getPathForFile(file) || "";
  return file.path || "";
}

function renderPackagerIconPreview() {
  const file = els.pkgIconFile?.files?.[0] || null;
  if (state.packager.iconPreviewUrl) {
    URL.revokeObjectURL(state.packager.iconPreviewUrl);
    state.packager.iconPreviewUrl = "";
  }
  if (file) {
    state.packager.iconPreviewUrl = URL.createObjectURL(file);
    if (els.pkgIconPreviewImg) els.pkgIconPreviewImg.src = state.packager.iconPreviewUrl;
    if (els.pkgIconPreviewText) els.pkgIconPreviewText.textContent = t("appIconCustom", file.name);
    return;
  }
  if (els.pkgIconPreviewImg) els.pkgIconPreviewImg.src = currentAppIconUrl();
  if (els.pkgIconPreviewText) els.pkgIconPreviewText.textContent = t("appIconDefault");
}

function buildElectronPackagerPayload() {
  return {
    productName: (els.pkgProductName?.value || "AutoWin Studio").trim() || "AutoWin Studio",
    appId: (els.pkgAppId?.value || "com.autowin.studio").trim() || "com.autowin.studio",
    platform: (els.pkgPlatform?.value || "win").trim() || "win",
    version: (els.pkgVersion?.value || "1.1.1").trim() || "1.1.1",
    branch: (els.pkgBranch?.value || "").trim(),
    icon: selectedPackagerIconPath() || "app-icon.ico",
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
      appendPackagerLog(event.message || t("packagerBuildFailed"));
      if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = event.message || t("packagerBuildFailed");
      setPackagerBuilding(false);
      stopPackagerElapsed();
      cleanupBuildLogSubscription();
      return;
    }
    if (event.type === "complete") {
      if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = t("packagerBuildComplete");
      appendPackagerLog(t("packagerBuildComplete"));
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
    const message = t("packagerUnsupported");
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = message;
    appendPackagerLog(message);
    return;
  }
  const payload = isWeb ? buildWebPackagerPayload() : buildElectronPackagerPayload();
  if (!isWeb && (!payload.targets || payload.targets.length === 0)) {
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = t("packagerSelectTarget");
    return;
  }

  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = t("packagerStarting");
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
    appendPackagerLog(result?.message || t("packagerStartFailed"));
    if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = result?.message || t("packagerStartFailed");
    setPackagerBuilding(false);
    stopPackagerElapsed();
    cleanupBuildLogSubscription();
    return;
  }
  state.packager.buildId = result.buildId || "";
  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = t("packagerBuilding");
}

async function cancelPackagerBuild() {
  if (!state.packager.building || !state.packager.buildId || !api.cancelBuild) return;
  const result = await api.cancelBuild(state.packager.buildId);
  appendPackagerLog(result?.ok ? t("packagerCancelRequested") : (result?.message || t("packagerCancelFailed")));
  if (els.pkgBuildStatus) els.pkgBuildStatus.textContent = result?.ok ? t("packagerCanceled") : (result?.message || t("packagerCancelFailed"));
  setPackagerBuilding(false);
  stopPackagerElapsed();
  cleanupBuildLogSubscription();
}

function downloadPackagerArtifact(fileName) {
  if (typeof api.openPackagerArtifact === "function") {
    api.openPackagerArtifact(fileName);
    return;
  }
  appendPackagerLog(t("packagerOpenUnsupported"));
}

function updatePackagerTargetsByPlatform() {
  if (!els.pkgPlatform || !els.pkgTargetSetup || !els.pkgTargetPortable) return;
  const isLinux = els.pkgPlatform.value === "linux";
  const setupLabel = document.getElementById("pkgTargetSetupLabel");
  const portableLabel = document.getElementById("pkgTargetPortableLabel");
  if (setupLabel) setupLabel.textContent = isLinux ? "AppImage (.AppImage)" : t("setupArtifact");
  if (portableLabel) portableLabel.textContent = isLinux ? t("debArtifact") : t("portableArtifact");
}

async function initPackager() {
  if (!els.packagerTabElectron) return;
  renderPackagerUi();
  await Promise.all([loadPackagerDefaults(), loadPackagerBranches()]);
  renderPackagerIconPreview();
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
  try {
    setStatus("scanning", "readingWindows");
    const result = await api.listWindows();
    if (handleLicenseRequired(result)) return;
    state.windows = result.windows || [];
    els.targetSelect.innerHTML = state.windows
      .map((item, index) => `<option value="${index}">${escapeHtml(item.title)} · ${item.pid}</option>`)
      .join("");
    activeTargetFromSelect();
    const warnings = result.warnings || [];
    if (!state.windows.length) {
      warnings.unshift(t("noWindows") || "未扫描到窗口，请确认已安装 Python 依赖（pywinauto）");
    }
    renderWarnings(warnings);
    setStatus("ready", "windowCount", false, [state.windows.length]);
  } catch (err) {
    state.windows = [];
    els.targetSelect.innerHTML = "";
    activeTargetFromSelect();
    renderWarnings([String(err.message || err || t("listWindowsFailed") || "窗口扫描失败")]);
    setStatus("ready", "listWindowsFailed", false);
  }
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
  if (!state.target) {
    renderWarnings([t("noTarget") || "请先选择目标窗口"]);
    setStatus("ready", "ready", false);
    return;
  }
  try {
    setStatus("inspecting", "inspecting");
    const result = await api.inspectTarget({ ...state.target, depth: 4 });
    if (handleLicenseRequired(result)) return;
    state.elements = result.elements || [];
    renderWarnings(result.warnings || []);
    renderTree();
    setStatus("ready", "elementCount", false, [flattenElements(state.elements).length]);
  } catch (err) {
    renderWarnings([String(err.message || err || t("inspectFailed") || "检测失败")]);
    setStatus("ready", "inspectFailed", false);
  }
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
  try {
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
  } catch (err) {
    state.picking = false;
    els.pickElement.disabled = false;
    renderWarnings([String(err.message || err || t("pickFailed") || "拾取失败")]);
    setStatus("ready", "pickFailed", false);
  }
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
  applyAppIcon();
  if (!state.appInfo || !els.aboutVersion) return;
  els.aboutVersion.textContent = state.appInfo.version || "-";
  els.aboutAppId.textContent = state.appInfo.appId || "-";
  const modeEl = document.getElementById("aboutAppMode");
  if (modeEl) {
    const mode = state.appMode;
    modeEl.textContent = mode.isCS ? `C/S \u67B6\u6784 (${mode.label})` : `\u4FBF\u643A\u6A21\u5F0F (${mode.label})`;
  }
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
    container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-secondary);">${escapeHtml(t("monitorLoadFailed", err.message))}</div>`;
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
    <div class="monitor-card-grid">
      ${mCard(t("hostname"), sys.hostname || "-")}
      ${mCard(t("system"), `${sys.platform || ""} ${sys.release || ""} ${sys.arch || ""}`)}
      ${mCard(t("uptime"), `${uptimeH}${t("hours")} ${uptimeM}${t("minutes")}`)}
      ${mCard(t("load"), (cpu.loadAvg || []).map(v => v.toFixed(2)).join(" / ") || "-")}
    </div>
    <div class="monitor-resource-grid">
      ${resBar(t("cpuLabel"), cpuUsage, cpuColor, `${cpuUsage.toFixed(1)}% (${cpu.cores || 0}${t("cores")})`, cpu.model || "")}
      ${resBar(t("memoryLabel"), memUsage, memColor, `${formatBytes(mem.used || 0)} / ${formatBytes(mem.total || 0)}`, memUsage > 0 ? `${memUsage.toFixed(1)}%` : "")}
    </div>
    ${disk.length ? `<div class="monitor-section"><h3>${t("diskLabel")}</h3><div class="monitor-resource-grid">${disk.map(d => resBar(d.mount || d.filesystem, parseFloat(d.usePercent) || 0, parseFloat(d.usePercent) > 80 ? "#ef4444" : parseFloat(d.usePercent) > 60 ? "#f59e0b" : "#22c55e", `${d.used || "-"} / ${d.size || "-"}`, d.usePercent ? `${d.usePercent}%` : "-")).join("")}</div></div>` : ""}
    <div class="monitor-section">
      <h3>${t("serviceStatus")}</h3>
      <div class="monitor-service-grid">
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
  return `<div class="monitor-service-card"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};"></span><span>${escapeHtml(s.name)}</span><span>${escapeHtml(label)}${s.note ? `: ${escapeHtml(s.note)}` : ""}</span></div>`;
}).join("")}
      </div>
    </div>
    ${procs.length ? `<div class="monitor-section"><h3>${t("topProcesses")}</h3><div class="monitor-table-wrap"><table class="monitor-table"><thead><tr><th>${t("pid")}</th><th>${procs[0].user !== undefined ? t("user") : ""}</th><th>${t("cpuPercent")}</th><th>${t("memPercent")}</th><th>${t("command")}</th></tr></thead><tbody>${procs.slice(0, 15).map(p => `<tr><td>${p.pid}</td>${p.user !== undefined ? `<td>${escapeHtml(p.user)}</td>` : ""}<td>${p.cpu}</td><td>${p.memMB ? p.memMB + " MB" : p.mem}</td><td title="${escapeHtml(p.command)}">${escapeHtml(p.command)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
    <div class="monitor-footnote">${t("realtimeData")}</div>
  `;
}

function mCard(label, value) {
  return `<div class="monitor-card monitor-info-card"><div>${escapeHtml(label)}</div><strong>${escapeHtml(String(value))}</strong></div>`;
}

function resBar(label, percent, color, detail, extra) {
  const pct = Math.min(100, Math.max(0, percent));
  return `<div class="monitor-card"><div class="monitor-bar-head"><span>${escapeHtml(label)}</span><span>${escapeHtml(extra || "")}</span></div><div class="monitor-bar-track"><div style="background:${color};width:${pct}%;"></div></div><p>${escapeHtml(detail)}</p></div>`;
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
  els.logPath.textContent = t("linesShown", logs.totalLines || 0, logs.returnedLines || 0);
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
    els.logOutput.value = t("accessRecordsEmpty");
    els.logPath.textContent = t("accessRecordsZero");
    return;
  }

  const header = t("accessLogHeader");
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
  els.logPath.textContent = t("accessRecordsShown", result.total, rows.length);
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
    apiClient: "testtools",
    requestMonitor: "testtools",
    routeManager: "testtools",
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
  if (state.appMode.isCS) return;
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

function csShowToast(message, type = "error", duration = 4000) {
  const existing = document.querySelector(".cs-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = `cs-toast cs-toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(40px)";
    toast.style.transition = "all 0.3s ease-in";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function csHandleNetworkStatus() {
  const updateStatus = () => {
    if (!navigator.onLine) {
      csShowToast("\u7F51\u7EDC\u8FDE\u63A5\u5DF2\u65AD\u5F00\uFF0C\u90E8\u5206\u529F\u80FD\u53EF\u80FD\u4E0D\u53EF\u7528", "warning", 6000);
    } else {
      csShowToast("\u7F51\u7EDC\u5DF2\u6062\u590D", "success", 3000);
    }
  };
  window.addEventListener("online", () => updateStatus());
  window.addEventListener("offline", () => updateStatus());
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
els.pkgIconFile?.addEventListener("change", renderPackagerIconPreview);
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
    const toolId = toolButton.dataset.testTool || "dashboard";
    if (!isWindowsPlatform() && toolId === "requestMonitor") {
      showToast(isLinuxPlatform() ? "Ubuntu版不支持请求监控功能" : "Web版不支持请求监控功能", "warning");
      return;
    }
    state.testTools.active = toolId;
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
    if (action === "add-one") addOnePassword();
    if (action === "copy") navigator.clipboard.writeText(state.testTools.password.output.join("\n"));
    if (action === "export-txt") exportPasswordsTxt();
    return;
  }
  const passwordCopyItem = event.target.closest("[data-password-copy]");
  if (passwordCopyItem) {
    const idx = Number(passwordCopyItem.dataset.passwordCopy);
    const pwd = state.testTools.password.output[idx];
    if (pwd) navigator.clipboard.writeText(pwd);
    return;
  }
  const updateAction = event.target.closest("[data-update-action]");
  if (updateAction) {
    const action = updateAction.dataset.updateAction;
    if (action === "install") await api.csUpdateInstall();
    if (action === "download") await api.csUpdateDownload();
    if (action === "dismiss") { await api.csUpdateDismiss(); renderUpdateBanner(); }
    return;
  }
  const cryptoAction = event.target.closest("[data-crypto-action]");
  if (cryptoAction) {
    const action = cryptoAction.dataset.cryptoAction;
    if (action === "run") await runCryptoTool();
    if (action === "copy") navigator.clipboard.writeText(state.testTools.crypto.output || "");
    return;
  }
  const regexField = event.target.closest("[data-regex-field]");
  if (regexField) {
    const field = regexField.dataset.regexField;
    state.testTools.regexToolkit[field] = regexField.value;
    evaluateRegexToolkit();
    renderTestTools();
    requestAnimationFrame(() => {
      const input = document.getElementById("ttRegexPattern");
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    });
    return;
  }
  const regexFlagBtn = event.target.closest("[data-regex-flag]");
  if (regexFlagBtn) {
    state.testTools.regexToolkit.pattern = document.getElementById("ttRegexPattern")?.value || "";
    state.testTools.regexToolkit.text = document.getElementById("ttRegexText")?.value || "";
    const flag = regexFlagBtn.dataset.regexFlag;
    let flags = state.testTools.regexToolkit.flags;
    flags = flags.includes(flag) ? flags.replace(flag, "") : `${flags}${flag}`;
    state.testTools.regexToolkit.flags = unique(flags.split("")).join("");
    evaluateRegexToolkit();
    renderTestTools();
    return;
  }
  const regexTemplate = event.target.closest("[data-regex-template]");
  if (regexTemplate) {
    const tpl = regexTemplates[Number(regexTemplate.dataset.regexTemplate)];
    state.testTools.regexToolkit.pattern = tpl.pattern;
    state.testTools.regexToolkit.text = tpl.sample;
    if (!state.testTools.regexToolkit.flags.includes("g")) state.testTools.regexToolkit.flags += "g";
    evaluateRegexToolkit();
    renderTestTools();
    return;
  }
  const tsAction = event.target.closest("[data-ts-action]");
  if (tsAction) {
    const action = tsAction.dataset.tsAction;
    if (action === "tsToDate") {
      state.testTools.timestampConverter.tsInput = document.getElementById("tsTsInput")?.value || "";
      state.testTools.timestampConverter.tsUnit = document.getElementById("tsUnitSelect")?.value || "ms";
      state.testTools.timestampConverter.tsOutput = convertTimestampToDateTime(state.testTools.timestampConverter.tsInput, state.testTools.timestampConverter.tsUnit);
      renderTestTools();
    } else if (action === "dateToTs") {
      state.testTools.timestampConverter.dtInput = document.getElementById("tsDtInput")?.value || "";
      const dtUnit = document.getElementById("tsDtUnitSelect")?.value || "s";
      state.testTools.timestampConverter.dtOutput = convertDateTimeToTimestamp(state.testTools.timestampConverter.dtInput, dtUnit);
      renderTestTools();
    } else if (action === "copyTsOut") navigator.clipboard.writeText(state.testTools.timestampConverter.tsOutput);
    else if (action === "copyDtOut") navigator.clipboard.writeText(state.testTools.timestampConverter.dtOutput);
    else if (action === "nowS") {
      document.getElementById("tsNowS").textContent = String(Math.floor(Date.now() / 1000));
      navigator.clipboard.writeText(String(Math.floor(Date.now() / 1000)));
    } else if (action === "nowMs") {
      document.getElementById("tsNowMs").textContent = String(Date.now());
      navigator.clipboard.writeText(String(Date.now()));
    }
    return;
  }
  const tsField = event.target.closest("[data-ts-field]");
  if (tsField) {
    state.testTools.timestampConverter[tsField.dataset.tsField] = tsField.value;
    return;
  }
  const acAction = event.target.closest("[data-ac-action]");
  if (acAction) {
    handleAcAction(acAction.dataset.acAction);
    return;
  }
  const acTab = event.target.closest("[data-ac-tab]");
  if (acTab) {
    state.testTools.apiClient.activeTab = acTab.dataset.acTab || "params";
    renderTestTools();
    return;
  }
  
  // 处理API客户端的删除按钮（参数、表单、Header、Cookie）
  const delParam = event.target.closest("[data-ac-param-del]");
  if (delParam) {
    const idx = Number(delParam.dataset.acParamDel);
    if (!isNaN(idx) && idx >= 0) {
      state.testTools.apiClient.params.splice(idx, 1);
      renderTestTools();
    }
    return;
  }
  const delForm = event.target.closest("[data-ac-form-del]");
  if (delForm) {
    const idx = Number(delForm.dataset.acFormDel);
    if (!isNaN(idx) && idx >= 0) {
      state.testTools.apiClient.formData.splice(idx, 1);
      renderTestTools();
    }
    return;
  }
  const delHdr = event.target.closest("[data-ac-hdr-del]");
  if (delHdr) {
    const idx = Number(delHdr.dataset.acHdrDel);
    if (!isNaN(idx) && idx >= 0) {
      state.testTools.apiClient.headers.splice(idx, 1);
      renderTestTools();
    }
    return;
  }
  const delCookie = event.target.closest("[data-ac-cookie-del]");
  if (delCookie) {
    const idx = Number(delCookie.dataset.acCookieDel);
    if (!isNaN(idx) && idx >= 0) {
      state.testTools.apiClient.cookies.splice(idx, 1);
      renderTestTools();
    }
    return;
  }

  const rmAction = event.target.closest("[data-rm-action]");
  if (rmAction) {
    handleRmAction(rmAction.dataset.rmAction);
    return;
  }
  const rmAutoInject = event.target?.closest("[data-rm-autoCapture]");
  if (rmAutoInject) {
    handleRmAction("autoInject");
    return;
  }
  const rmMitm = event.target?.closest("[data-rm-mitm]");
  if (rmMitm) {
    handleRmAction("toggleMitm");
    return;
  }
  const rmProto = event.target.closest("[data-rm-proto]");
  if (rmProto) {
    state.testTools.requestMonitor.filterProtocol = rmProto.dataset.rmProto || "all";
    renderTestTools();
    return;
  }
  const rmStatusFilter = event.target.closest("[data-rm-status]");
  if (rmStatusFilter) {
    state.testTools.requestMonitor.filterStatus = rmStatusFilter.dataset.rmStatus || "all";
    renderTestTools();
    return;
  }
  const pmSelect = event.target.closest("[data-rm-select]");
  if (pmSelect) {
    state.testTools.requestMonitor.selectedFlowId = Number(pmSelect.dataset.rmSelect);
    renderTestTools();
    return;
  }
  const rmDtab = event.target.closest("[data-rm-dtab]");
  if (rmDtab) {
    state.testTools.requestMonitor.detailTab = rmDtab.dataset.rmDtab;
    renderTestTools();
    return;
  }
  const rmGen = event.target.closest("[data-rm-gen]");
  if (rmGen) {
    rmGenerateCode(Number(rmGen.dataset.rmId), rmGen.dataset.rmGen);
    return;
  }

  const rmTab = event.target.closest("[data-rm-tab]");
  if (rmTab) {
    state.testTools.routeManager.activeTab = rmTab.dataset.rmTab || "table";
    renderTestTools();
    return;
  }
  const rmRouteAction = event.target.closest("[data-route-action]");
  if (rmRouteAction) {
    handleRouteManagerAction(rmRouteAction.dataset.routeAction, event);
    return;
  }

  const rmPmAction = event.target.closest("[data-rm-pm-action]");
  if (rmPmAction) {
    handleProxyMonitorAction(rmPmAction.dataset.rmPmAction, event);
    return;
  }
  const rmPmInfo = event.target.closest("[data-rm-pm-info]");
  if (rmPmInfo) {
    handleProxyMonitorAction("viewProcessInfo", event, rmPmInfo.dataset.rmPmInfo);
    return;
  }
  const rmSort = event.target.closest("[data-rm-sort]");
  if (rmSort) {
    const field = rmSort.dataset.rmSort;
    const rm = state.testTools.routeManager;
    
    if (rm.sortField === field) {
      rm.sortOrder = rm.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      rm.sortField = field;
      rm.sortOrder = 'asc';
    }
    
    renderTestTools();
    return;
  }
  const rmFilter = event.target?.closest("[data-rm-filter]");
  if (rmFilter) {
    const filterType = rmFilter.dataset.rmFilter;
    state.testTools.routeManager.filters[filterType] = event.target.value;
    renderTestTools();
    return;
  }
  const rmField = event.target?.closest("[data-rm-field]");
  if (rmField) {
    const fieldType = rmField.dataset.rmField;
    state.testTools.routeManager[fieldType] = event.target.value;
    return;
  }
  const rmSelect = event.target.closest("[data-rm-select]");
  if (rmSelect && state.testTools.routeManager.routes) {
    const idx = Number(rmSelect.dataset.rmEditSelect);
    if (idx != null && state.testTools.routeManager.routes[idx]) {
      state.testTools.routeManager.editingRoute = state.testTools.routeManager.routes[idx];
      renderTestTools();
    }
    return;
  }
  const rmRowSelect = event.target.closest("[data-rm-select]");
  if (rmRowSelect && !event.target.closest("[data-rm-edit-select]")) {
    const idx = Number(rmRowSelect.dataset.rmSelect);
    if (idx != null && state.testTools.routeManager.routes[idx]) {
      state.testTools.routeManager.selectedRoute = state.testTools.routeManager.routes[idx];
      renderTestTools();
    }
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
    renderTestTools();
    return;
  }
  const cryptoField = event.target?.closest("[data-crypto-field]");
  if (cryptoField) {
    state.testTools.crypto[cryptoField.dataset.cryptoField] = cryptoField.value;
    return;
  }
  const acField = event.target?.closest("[data-ac]");
  if (acField) {
    state.testTools.apiClient[acField.dataset.ac] = acField.value;
    return;
  }
  const acParamKey = event.target?.closest("[data-ac-param-key]");
  if (acParamKey) {
    const i = Number(acParamKey.dataset.acParamKey);
    if (state.testTools.apiClient.params[i]) state.testTools.apiClient.params[i].key = acParamKey.value;
    return;
  }
  const acParamValue = event.target?.closest("[data-ac-param-value]");
  if (acParamValue) {
    const i = Number(acParamValue.dataset.acParamValue);
    if (state.testTools.apiClient.params[i]) state.testTools.apiClient.params[i].value = acParamValue.value;
    return;
  }
  const acCookieName = event.target?.closest("[data-ac-cookie-name]");
  if (acCookieName) {
    const i = Number(acCookieName.dataset.acCookieName);
    if (state.testTools.apiClient.cookies[i]) state.testTools.apiClient.cookies[i].name = acCookieName.value;
    return;
  }
  const acCookieValue = event.target?.closest("[data-ac-cookie-value]");
  if (acCookieValue) {
    const i = Number(acCookieValue.dataset.acCookieValue);
    if (state.testTools.apiClient.cookies[i]) state.testTools.apiClient.cookies[i].value = acCookieValue.value;
    return;
  }
  const acCookieDomain = event.target?.closest("[data-ac-cookie-domain]");
  if (acCookieDomain) {
    const i = Number(acCookieDomain.dataset.acCookieDomain);
    if (state.testTools.apiClient.cookies[i]) state.testTools.apiClient.cookies[i].domain = acCookieDomain.value;
    return;
  }
  const acCookiePath = event.target?.closest("[data-ac-cookie-path]");
  if (acCookiePath) {
    const i = Number(acCookiePath.dataset.acCookiePath);
    if (state.testTools.apiClient.cookies[i]) state.testTools.apiClient.cookies[i].path = acCookiePath.value;
    return;
  }
  const acSettingField = event.target?.closest("[data-ac-setting]");
  if (acSettingField) {
    const field = acSettingField.dataset.acSetting;
    if (acSettingField.type === "checkbox") {
      state.testTools.apiClient.settings[field] = acSettingField.checked;
    } else {
      state.testTools.apiClient.settings[field] = acSettingField.type === "number" ? Number(acSettingField.value) : acSettingField.value;
    }
    return;
  }
  const rmField = event.target?.closest("[data-rm]");
  if (rmField) {
    const field = rmField.dataset.rm;
    if (field === "port" || field === "exportFormat" || field === "filterProcess") {
      state.testTools.requestMonitor[field] = rmField.type === "number" ? Number(rmField.value) : rmField.value;
      if (field === "filterProcess") renderTestTools();
    } else if (field === "searchQuery") {
      state.testTools.requestMonitor.searchQuery = rmField.value;
      renderTestToolsWithRmFocus(rmField.selectionStart, rmField.value.length);
    }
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
    renderTestTools();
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
    return;
  }
  const acMethod = event.target?.closest("[data-ac='method']");
  if (acMethod) { state.testTools.apiClient.method = acMethod.value; return; }
  const acBodyType = event.target?.closest("[data-ac-body-type]");
  if (acBodyType) { state.testTools.apiClient.bodyType = acBodyType.value; renderTestTools(); return; }
  const acAuthType = event.target?.closest("[data-ac-auth-type]");
  if (acAuthType) { state.testTools.apiClient.authType = acAuthType.value; renderTestTools(); return; }
});
els.testtoolsApp?.addEventListener("compositionend", (event) => {
  if (event.target?.id !== "testToolsSearch") return;
  state.testTools.search = event.target.value;
  renderTestToolsWithSearchFocus(event.target.selectionStart, event.target.selectionEnd);
});
els.testtoolsApp?.addEventListener("submit", async (event) => {
  const rmForm = event.target?.closest("[data-rm-form]");
  if (rmForm) {
    event.preventDefault();
    await handleRouteFormSubmit(rmForm.dataset.rmForm, new FormData(rmForm));
    return;
  }
});
els.opstoolsApp?.addEventListener("click", async (event) => {
  const opsTool = event.target.closest("[data-ops-tool]");
  if (opsTool) {
    const value = opsTool.dataset.opsTool || "dashboard";
    if (value === "sandboxLogs" || value === "configDecrypt") {
      switchView(value);
      return;
    }
    state.opsTools.active = ["linux", "helm", "aiLogAnalyzer"].includes(value) ? value : "dashboard";
    switchView("opstools");
    
    if (value === "aiLogAnalyzer") {
      checkAiLogAnalyzerEnvironment();
    }
    return;
  }

  const alaAction = event.target.closest("[data-ala-action]");
  if (alaAction) {
    handleAiLogAnalyzerAction(alaAction.dataset.alaAction, event);
    return;
  }

  const alaField = event.target.closest("[data-ala-field]");
  if (alaField) {
    const fieldName = alaField.dataset.alaField;
    if (fieldName === 'userProblem') {
      state.opsTools.aiLogAnalyzer.userProblem = alaField.value;
    }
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
  const windowControl = event.target.closest("[data-window-control]");
  if (windowControl) {
    closeAppMenus();
    await api.runMenuCommand(windowControl.dataset.windowControl);
    return;
  }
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
  const tg = event.target.closest("#sidebarToggle");
  if (tg) {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    applySidebarCollapsed();
    return;
  }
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
if (api.onProxyCapture) {
  api.onProxyCapture((flow) => {
    const rm = state.testTools.requestMonitor;
    rm.flows.push(flow);
    if (rm.flows.length > 5000) rm.flows.shift();
    if (!rm.running) return;
    const input = document.getElementById("rmSearchInput");
    const scrollEl = document.getElementById("rmListScroll");
    const wasFocused = input === document.activeElement;
    const selStart = wasFocused ? (input.selectionStart || 0) : 0;
    const valLen = input ? input.value.length : 0;
    const scrollTop = scrollEl ? scrollEl.scrollTop : 0;
    const scrollH = scrollEl ? scrollEl.scrollHeight : 0;
    const isAtBottom = scrollEl && (scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 2);
    renderTestTools();
    requestAnimationFrame(() => {
      const newScroll = document.getElementById("rmListScroll");
      if (newScroll && !isAtBottom) {
        newScroll.scrollTop = Math.min(scrollTop, newScroll.scrollHeight - newScroll.clientHeight);
      }
      if (wasFocused) {
        const el = document.getElementById("rmSearchInput");
        if (el) { el.focus(); el.setSelectionRange(selStart, valLen); }
      }
    });
  });
}

function filterAndSortRoutes() {
  const rm = state.testTools.routeManager;
  let routes = [...(rm.routes || [])];

  if (rm.filters.destination) {
    const q = rm.filters.destination.toLowerCase();
    routes = routes.filter(r => r.destination.toLowerCase().includes(q));
  }

  if (rm.filters.gateway) {
    const q = rm.filters.gateway.toLowerCase();
    routes = routes.filter(r => r.gateway.toLowerCase().includes(q));
  }

  if (rm.filters.type && rm.filters.type !== 'all') {
    routes = routes.filter(r => r.type === rm.filters.type);
  }

  if (rm.sortField) {
    routes.sort((a, b) => {
      let aVal = a[rm.sortField];
      let bVal = b[rm.sortField];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return rm.sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return rm.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }

  return routes;
}

function getRouteTypeLabel(type) {
  const labels = {
    default: '默认路由',
    host: '主机路由',
    subnet24: '/24 子网',
    subnet16: '/16 子网',
    subnet8: '/8 子网',
    custom: '自定义'
  };
  return labels[type] || type || '未知';
}

function getRouteTypeBadgeClass(type) {
  const classes = {
    default: 'info',
    host: 'warning',
    subnet24: 'success',
    subnet16: 'success',
    subnet8: 'success',
    custom: 'default'
  };
  return classes[type] || 'default';
}

function cidrFromMask(mask) {
  if (!mask) return '';
  const parts = mask.split('.').map(Number);
  if (parts.length !== 4) return mask;

  let cidr = 0;
  for (const part of parts) {
    if (part === 255) { cidr += 8; }
    else if (part === 254) { cidr += 7; break; }
    else if (part === 252) { cidr += 6; break; }
    else if (part === 248) { cidr += 5; break; }
    else if (part === 240) { cidr += 4; break; }
    else if (part === 224) { cidr += 3; break; }
    else if (part === 192) { cidr += 2; break; }
    else if (part === 128) { cidr += 1; break; }
    else if (part === 0) { break; }
    else { return mask; }
  }

  return `/${cidr}`;
}

function formatTimestamp(timestamp) {
  if (!timestamp) return '';
  try {
    const date = new Date(timestamp);
    return date.toLocaleString(uiLocale(), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return timestamp;
  }
}

function formatLogDetails(log) {
  const details = {};
  
  if (log.destination) details.destination = log.destination;
  if (log.mask) details.mask = log.mask;
  if (log.gateway) details.gateway = log.gateway;
  if (log.metric) details.metric = log.metric;
  if (log.interfaceName) details.interface = log.interfaceName;
  if (log.from) details.from = log.from;
  if (log.to) details.to = log.to;
  if (log.error) details.error = log.error;

  return JSON.stringify(details, null, 2);
}

async function handleRouteManagerAction(action, event) {
  const rm = state.testTools.routeManager;

  switch (action) {
    case 'refreshRoutes':
      await loadRouteTable();
      break;

    case 'refreshInterfaces':
      await loadInterfaces();
      break;

    case 'checkAdmin':
      await checkAdminStatus();
      break;

    case 'showAddForm':
      rm.showAddForm = true;
      rm.editingRoute = null;
      renderTestTools();
      break;

    case 'showEditPanel':
      rm.showAddForm = false;
      renderTestTools();
      break;

    case 'viewDetail':
      const idx = Number(event.target?.dataset?.rmIdx);
      if (idx != null && rm.routes[idx]) {
        rm.selectedRoute = rm.routes[idx];
        renderTestTools();
      }
      break;

    case 'closeDetail':
      rm.selectedRoute = null;
      renderTestTools();
      break;

    case 'editThisRoute':
      if (rm.selectedRoute) {
        rm.editingRoute = rm.selectedRoute;
        rm.activeTab = 'edit';
        rm.showAddForm = false;
        renderTestTools();
      }
      break;

    case 'cancelAdd':
      rm.showAddForm = false;
      renderTestTools();
      break;

    case 'cancelEdit':
      rm.editingRoute = null;
      renderTestTools();
      break;

    case 'refreshLogs':
      await loadOperationLogs();
      break;

    case 'deleteSelected':
      if (rm.editingRoute) {
        await deleteSelectedRoute();
      }
      break;

    default:
      console.warn('Unknown route manager action:', action);
  }
}

async function handleProxyMonitorAction(action, event) {
  const pm = state.testTools.routeManager.proxyMonitor;

  switch (action) {
    case 'fullScan':
      await performFullProxyScan();
      break;

    case 'scanSystemProxy':
      await scanSystemProxyStatus();
      break;

    case 'scanProcesses':
      await scanProxyProcesses();
      break;

    case 'scanPorts':
      await scanProxyPorts();
      break;

    default:
      console.warn('Unknown proxy monitor action:', action);
  }
}

async function performFullProxyScan() {
  const pm = state.testTools.routeManager.proxyMonitor;
  pm.isLoading = true;
  renderTestTools();

  try {
    if (!api.proxyGetFullReport) throw new Error(uiText('API不可用'));

    const result = await api.proxyGetFullReport();

    if (result.error || !result.success) {
      alert(uiError('全面扫描失败', result.error || '未知错误'));
    } else {
      pm.fullReport = result.data;
      pm.systemProxy = result.data.systemProxy;
      pm.proxySoftware = result.data.proxySoftware || [];
      pm.suspiciousProcesses = result.data.suspiciousProcesses || [];
      pm.listeningPorts = result.data.listeningPorts || [];
      pm.lastScanTime = new Date().toISOString();
    }
  } catch (error) {
    console.error('全面扫描失败:', error);
    alert(uiError('全面扫描失败', error.message));
  } finally {
    pm.isLoading = false;
    renderTestTools();
  }
}

async function scanSystemProxyStatus() {
  const pm = state.testTools.routeManager.proxyMonitor;
  
  try {
    if (!api.proxyGetSystemStatus) throw new Error(uiText('API不可用'));

    const result = await api.proxyGetSystemStatus();

    if (result.error || !result.success) {
      alert(uiError('检测系统代理失败', result.error || '未知错误'));
    } else {
      pm.systemProxy = result.data;
      pm.lastScanTime = new Date().toISOString();
      renderTestTools();
    }
  } catch (error) {
    console.error('检测系统代理失败:', error);
    alert(uiError('检测系统代理失败', error.message));
  }
}

async function scanProxyProcesses() {
  const pm = state.testTools.routeManager.proxyMonitor;
  
  try {
    if (!api.proxyDetectProcesses) throw new Error(uiText('API不可用'));

    const result = await api.proxyDetectProcesses();

    if (result.error || !result.success) {
      alert(uiError('检测代理进程失败', result.error || '未知错误'));
    } else {
      pm.proxySoftware = result.data.knownProxySoftware || [];
      pm.suspiciousProcesses = result.data.suspiciousProcesses || [];
      pm.lastScanTime = new Date().toISOString();
      renderTestTools();
    }
  } catch (error) {
    console.error('检测代理进程失败:', error);
    alert(uiError('检测代理进程失败', error.message));
  }
}

async function scanProxyPorts() {
  const pm = state.testTools.routeManager.proxyMonitor;
  
  try {
    if (!api.proxyDetectPorts) throw new Error(uiText('API不可用'));

    const result = await api.proxyDetectPorts();

    if (result.error || !result.success) {
      alert(uiError('检测端口监听失败', result.error || '未知错误'));
    } else {
      pm.listeningPorts = Array.isArray(result.data) ? result.data : [];
      pm.lastScanTime = new Date().toISOString();
      renderTestTools();
    }
  } catch (error) {
    console.error('检测端口监听失败:', error);
    alert(uiError('检测端口监听失败', error.message));
  }
}

async function loadRouteTable() {
  const rm = state.testTools.routeManager;
  rm.isLoading = true;
  renderTestTools();

  try {
    if (!api.routeGetTable) throw new Error(uiText('API不可用'));
    
    const result = await api.routeGetTable();
    
    if (result.error) {
      alert(uiError('加载路由表失败', result.error));
      rm.routes = [];
    } else {
      rm.routes = Array.isArray(result) ? result : (Array.isArray(result.routes) ? result.routes : []);
    }
  } catch (error) {
    console.error('加载路由表失败:', error);
    alert(uiError('加载路由表失败', error.message));
    rm.routes = [];
  } finally {
    rm.isLoading = false;
    renderTestTools();
  }
}

async function loadInterfaces() {
  const rm = state.testTools.routeManager;
  rm.isLoading = true;
  renderTestTools();

  try {
    if (!api.routeGetInterfaces) throw new Error(uiText('API不可用'));
    
    const result = await api.routeGetInterfaces();
    
    if (result.error) {
      alert(uiError('加载网卡信息失败', result.error));
      rm.interfaces = [];
    } else {
      rm.interfaces = Array.isArray(result) ? result : (Array.isArray(result.interfaces) ? result.interfaces : []);
    }
  } catch (error) {
    console.error('加载网卡信息失败:', error);
    alert(uiError('加载网卡信息失败', error.message));
    rm.interfaces = [];
  } finally {
    rm.isLoading = false;
    renderTestTools();
  }
}

async function startTraceRoute() {
  const rm = state.testTools.routeManager;
  
  if (!rm.traceTarget.trim()) {
    alert(uiText('请输入目标IP地址或域名'));
    return;
  }

  rm.isTracing = true;
  rm.traceResult = [];
  renderTestTools();

  try {
    if (!api.routeTraceRoute) throw new Error(uiText('API不可用'));
    
    let targetIP = rm.traceTarget.trim();
    
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(targetIP)) {
      if (api.routeResolveHostname) {
        targetIP = await api.routeResolveHostname(targetIP);
        if (!targetIP) {
          throw new Error(uiError('无法解析域名', rm.traceTarget));
        }
      }
    }

    const result = await api.routeTraceRoute(targetIP);
    
    if (result.error) {
      alert(uiError('路径追踪失败', result.error));
      rm.traceResult = [];
    } else {
      rm.traceResult = Array.isArray(result) ? result : [];
    }
  } catch (error) {
    console.error('路径追踪失败:', error);
    alert(uiError('路径追踪失败', error.message));
    rm.traceResult = [];
  } finally {
    rm.isTracing = false;
    renderTestTools();
  }
}

async function checkAdminStatus() {
  const rm = state.testTools.routeManager;
  
  try {
    if (!api.routeCheckAdmin) throw new Error(uiText('API不可用'));
    
    const result = await api.routeCheckAdmin();
    rm.isAdmin = result.isAdmin || false;
    rm.adminCheckTime = Date.now();
    
    if (!rm.isAdmin && result.message) {
      alert(uiText(result.message));
    }
  } catch (error) {
    console.error('检查管理员权限失败:', error);
    rm.isAdmin = false;
  }
  
  renderTestTools();
}

async function handleRouteFormSubmit(formType, formData) {
  const rm = state.testTools.routeManager;

  if (formType === 'addRoute') {
    const params = {
      destination: formData.get('destination') || document.getElementById('addDestination')?.value,
      mask: formData.get('mask') || document.getElementById('addMask')?.value,
      gateway: formData.get('gateway') || document.getElementById('addGateway')?.value,
      metric: parseInt(formData.get('metric') || document.getElementById('addMetric')?.value) || 10
    };

    if (!params.destination || !params.mask || !params.gateway) {
      alert(uiText('请填写所有必填字段（目标网络、子网掩码、网关）'));
      return;
    }

    try {
      if (!api.routeAdd) throw new Error(uiText('API不可用'));
      
      const result = await api.routeAdd(params);
      
      if (result.error) {
        alert(uiError('添加路由失败', result.error));
      } else {
        alert(uiText(result.message || '路由添加成功'));
        rm.showAddForm = false;
        await loadRouteTable();
        await loadOperationLogs();
      }
    } catch (error) {
      console.error('添加路由失败:', error);
      alert(uiError('添加路由失败', error.message));
    }
  }

  if (formType === 'editRoute') {
    const params = {
      oldDestination: formData.get('oldDestination'),
      oldMask: formData.get('oldMask'),
      newDestination: formData.get('newDestination'),
      newMask: formData.get('newMask'),
      newGateway: formData.get('newGateway'),
      metric: parseInt(formData.get('metric')) || 10
    };

    if (!params.newDestination || !params.newMask || !params.newGateway) {
      alert(uiText('请填写所有必填字段'));
      return;
    }

    try {
      if (!api.routeChange) throw new Error(uiText('API不可用'));
      
      const result = await api.routeChange(params);
      
      if (result.error) {
        alert(uiError('修改路由失败', result.error));
      } else {
        alert(uiText(result.message || '路由修改成功'));
        rm.editingRoute = null;
        await loadRouteTable();
        await loadOperationLogs();
      }
    } catch (error) {
      console.error('修改路由失败:', error);
      alert(uiError('修改路由失败', error.message));
    }
  }
}

async function deleteSelectedRoute() {
  const rm = state.testTools.routeManager;
  
  if (!rm.editingRoute) {
    alert(uiText('请先选择要删除的路由'));
    return;
  }

  const confirmed = confirm(uiText(`确定要删除路由 ${rm.editingRoute.destination} → ${rm.editingRoute.gateway} 吗？`));
  
  if (!confirmed) return;

  try {
    if (!api.routeDelete) throw new Error(uiText('API不可用'));
    
    const params = {
      destination: rm.editingRoute.destination,
      mask: rm.editingRoute.netmask,
      gateway: rm.editingRoute.gateway
    };

    const result = await api.routeDelete(params);
    
    if (result.error) {
      alert(uiError('删除路由失败', result.error));
    } else {
      alert(uiText(result.message || '路由删除成功'));
      rm.editingRoute = null;
      await loadRouteTable();
      await loadOperationLogs();
    }
  } catch (error) {
    console.error('删除路由失败:', error);
    alert(uiError('删除路由失败', error.message));
  }
}

async function loadOperationLogs() {
  const rm = state.testTools.routeManager;
  
  try {
    if (!api.routeGetLogs) throw new Error(uiText('API不可用'));
    
    const logs = await api.routeGetLogs(100);
    rm.logs = Array.isArray(logs) ? logs : [];
  } catch (error) {
    console.error('加载操作日志失败:', error);
    rm.logs = [];
  }
  
  renderTestTools();
}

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
    container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-secondary);">${escapeHtml(t("monitorLoadFailed", err.message))}</div>`;
  }
}

function renderServerMonitorContent(sysRes, svcRes) {
  if (!sysRes.ok) return `<div style="text-align:center;padding:40px;color:var(--text-secondary);">${escapeHtml(t("dataUnavailable"))}</div>`;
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
      ${monitorCard(t("hostname"), sys.hostname || "-")}
      ${monitorCard(t("system"), `${sys.platform || ""} ${sys.release || ""} ${sys.arch || ""}`)}
      ${monitorCard(t("uptime"), `${uptimeH}${t("hours")} ${uptimeM}${t("minutes")}`)}
      ${monitorCard(t("load"), (cpu.loadAvg || []).map((v) => v.toFixed(2)).join(" / ") || "-")}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:24px;">
      ${resourceBar(t("cpuLabel"), cpuUsage, cpuColor, `${cpuUsage}% (${cpu.cores || 0}${t("cores")})`, cpu.model || "")}
      ${resourceBar(t("memoryLabel"), memUsage, memColor, `${formatBytes(mem.used || 0)} / ${formatBytes(mem.total || 0)}`, memUsage > 0 ? `${memUsage}%` : "")}
    </div>
    <div style="margin-bottom:24px;">
      <h3 style="font-size:15px;margin:0 0 12px;">${escapeHtml(t("diskLabel"))}</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
        ${disk.map((d) => resourceBar(d.mount || d.filesystem, parseFloat(d.usePercent) || 0, parseFloat(d.usePercent) > 80 ? "#ef4444" : parseFloat(d.usePercent) > 60 ? "#f59e0b" : "#22c55e", `${d.used}B / ${d.size}B`, d.usePercent)).join("")}
      </div>
    </div>
    <div style="margin-bottom:24px;">
      <h3 style="font-size:15px;margin:0 0 12px;">${escapeHtml(t("serviceStatus"))}</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
        ${services.map((s) => `<div style="padding:12px 16px;border-radius:8px;background:var(--card);display:flex;align-items:center;gap:8px;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.status === "active" ? "#22c55e" : s.status === "failed" ? "#ef4444" : "#888"};"></span><span>${escapeHtml(s.name)}</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary);">${escapeHtml(s.status)}</span></div>`).join("")}
      </div>
    </div>
    ${procs.length ? `<div><h3 style="font-size:15px;margin:0 0 12px;">${escapeHtml(t("topProcesses"))}</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="border-bottom:1px solid var(--border);"><th style="text-align:left;padding:8px;">${escapeHtml(t("pid"))}</th><th style="text-align:left;padding:8px;">${escapeHtml(t("user"))}</th><th style="text-align:right;padding:8px;">${escapeHtml(t("cpuPercent"))}</th><th style="text-align:right;padding:8px;">${escapeHtml(t("memPercent"))}</th><th style="text-align:left;padding:8px;">${escapeHtml(t("command"))}</th></tr></thead><tbody>${procs.slice(0, 15).map((p) => `<tr style="border-bottom:1px solid var(--border);"><td style="padding:6px 8px;">${p.pid}</td><td style="padding:6px 8px;">${escapeHtml(p.user)}</td><td style="padding:6px 8px;text-align:right;">${p.cpu}</td><td style="padding:6px 8px;text-align:right;">${p.mem}</td><td style="padding:6px 8px;max-width:400px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(p.command)}">${escapeHtml(p.command)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}
    <div style="margin-top:16px;font-size:12px;color:var(--text-secondary);">${escapeHtml(t("autoRefreshEveryFiveSeconds"))}</div>
  `;
}

function monitorCard(label, value) {
  return `<div style="padding:16px;border-radius:8px;background:var(--card);"><div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px;">${escapeHtml(label)}</div><div style="font-size:15px;font-weight:600;">${escapeHtml(value)}</div></div>`;
}

function resourceBar(label, percent, color, detail, extra) {
  const pct = Math.min(100, Math.max(0, percent));
  return `<div style="padding:16px;border-radius:8px;background:var(--card);"><div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="font-size:13px;font-weight:600;">${escapeHtml(label)}</span><span style="font-size:12px;color:var(--text-secondary);">${escapeHtml(extra || "")}</span></div><div style="height:8px;border-radius:4px;background:var(--border);overflow:hidden;"><div style="height:100%;border-radius:4px;background:${color};width:${pct}%;transition:width 0.3s;"></div></div><div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${escapeHtml(detail)}</div></div>`;
}

// --- C/S Architecture: Login / Policy / WebSocket ---
let _csInitialized = false;
let _csEditingServerId = null;

async function csInit() {
  if (_csInitialized) return;
  _csInitialized = true;

  const loginForm = document.getElementById("loginForm");
  const loginServerManage = document.getElementById("loginServerManage");
  const closeServerConfig = document.getElementById("closeServerConfig");
  const saveServerBtn = document.getElementById("saveServerBtn");
  const testServerBtn = document.getElementById("testServerBtn");
  const cancelServerBtn = document.getElementById("cancelServerBtn");
  const noPolicyLogout = document.getElementById("noPolicyLogout");

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    csDoLogin();
  });

  const forgotLink = document.getElementById("loginForgotPassword");
  if (forgotLink) {
    forgotLink.addEventListener("click", async () => {
      try {
        const lastId = await api.csServersGetLastId();
        if (lastId) {
          const server = await api.csServersGet(lastId);
          if (server && server.host) {
            const protocol = server.protocol || "https";
            const port = server.port || 8681;
            const url = `${protocol}://${server.host}:${port}/admin/reset-password`;
            await api.openExternalBrowser(url);
            return;
          }
        }
      } catch {}
      await api.openExternalBrowser("https://autowin.studio/reset-password");
    });
  }

  loginServerManage.addEventListener("click", () => csOpenServerConfig());
  closeServerConfig.addEventListener("click", () => csCloseServerConfig());
  saveServerBtn.addEventListener("click", () => csSaveServer());
  testServerBtn.addEventListener("click", () => csTestServer());
  cancelServerBtn.addEventListener("click", () => csCancelServerEdit());
  noPolicyLogout.addEventListener("click", async () => {
    await api.csAuthLogout();
    csShowLogin();
  });

  api.onCsPolicyUpdated((policy) => {
    csApplyPolicyToUI(policy);
  });

  api.onCsForceLogout((payload) => {
    alert(payload.reason || "您已被管理员强制下线");
    csShowLogin();
  });

  api.onCsDeviceKicked((payload) => {
    alert(payload.reason || "您的设备已在其他地方登录");
    csShowLogin();
  });

  api.onCsWsStatusChanged((status) => {
    const el = document.getElementById("loginWsStatus");
    if (el) {
      if (status.connected) el.textContent = "● 已连接";
      else if (status.reconnecting) el.textContent = "○ 重连中...";
      else el.textContent = "○ 未连接";
    }
    const banner = document.getElementById("csOfflineBanner");
    if (banner) {
      if (!status.connected && state.appMode.isCS) {
        banner.style.display = "flex";
      } else {
        banner.style.display = "none";
      }
    }
  });

  const offlineDismiss = document.getElementById("csOfflineDismiss");
  if (offlineDismiss) {
    offlineDismiss.addEventListener("click", () => {
      const banner = document.getElementById("csOfflineBanner");
      if (banner) banner.style.display = "none";
    });
  }

  api.onCsNotification((payload) => {
    csHandleIncomingNotification(payload);
  });

  api.onCsNotificationReceived((notification) => {
    csHandleIncomingNotification(notification);
  });

  document.getElementById("csNotificationBtn").addEventListener("click", () => csToggleNotificationPanel());
  document.getElementById("csNotifMarkAllRead").addEventListener("click", async () => {
    await api.csNotificationMarkAllRead();
    csRefreshNotificationList();
  });
  document.getElementById("csNotifClearAll").addEventListener("click", async () => {
    await api.csNotificationClearAll();
    csRefreshNotificationList();
  });
  document.getElementById("csNotifClose").addEventListener("click", () => {
    document.getElementById("csNotificationPanel").style.display = "none";
  });
}

async function csCheckAuthAndBoot() {
  if (!state.appMode.isCS) {
    csShowMainApp();
    return;
  }

  await csInit();

  const [isAuthenticated, shouldAuto] = await Promise.all([
    api.csAuthIsAuthenticated(),
    api.csAuthShouldAutoLogin()
  ]);

  if (isAuthenticated) {
    const hasPolicy = await api.csPolicyHasPolicy();
    if (hasPolicy) {
      csShowMainApp();
      const policy = await api.csPolicyGetCurrent();
      csApplyPolicyToUI(policy);
    } else {
      csShowNoPolicy();
    }
    return;
  }

  if (shouldAuto) {
    const result = await api.csAuthTryAutoLogin();
    if (result.success) {
      const hasPolicy = await api.csPolicyHasPolicy();
      if (hasPolicy) {
        csShowMainApp();
        const policy = await api.csPolicyGetCurrent();
        csApplyPolicyToUI(policy);
      } else {
        csShowNoPolicy();
      }
      return;
    }
  }

  csShowLogin();
}

function csShowLogin() {
  document.getElementById("loginView").style.display = "";
  document.getElementById("appMenuBar").style.display = "none";
  document.querySelector(".app-shell").style.display = "none";
  document.getElementById("noPolicyView").style.display = "none";
  csLoadServers();
  csLoadRemembered();
}

function csShowMainApp() {
  document.getElementById("loginView").style.display = "none";
  document.getElementById("appMenuBar").style.display = "";
  document.querySelector(".app-shell").style.display = "";
  document.getElementById("noPolicyView").style.display = "none";
  csShowCSStatusBar();
}

function csShowNoPolicy() {
  document.getElementById("loginView").style.display = "none";
  document.getElementById("appMenuBar").style.display = "none";
  document.querySelector(".app-shell").style.display = "none";
  document.getElementById("noPolicyView").style.display = "";
}

async function csLoadServers() {
  const servers = await api.csServersList();
  const select = document.getElementById("loginServer");
  select.innerHTML = "";
  if (!servers || servers.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "请先配置服务器";
    select.appendChild(opt);
    return;
  }
  const lastId = await api.csServersGetLastId();
  for (const s of servers) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.host}:${s.port})`;
    if (s.id === lastId) opt.selected = true;
    select.appendChild(opt);
  }
}

async function csLoadRemembered() {
  const remembered = await api.csAuthGetRemembered();
  if (remembered) {
    document.getElementById("loginUsername").value = remembered.username || "";
    document.getElementById("loginPassword").value = remembered.password || "";
    document.getElementById("loginRemember").checked = true;
    document.getElementById("loginAutoLogin").checked = !!remembered.autoLogin;
    if (remembered.serverId) {
      document.getElementById("loginServer").value = remembered.serverId;
    }
  } else {
    const lastUsername = await api.csServersGetLastUsername();
    if (lastUsername) {
      document.getElementById("loginUsername").value = lastUsername;
    }
  }
}

async function csDoLogin() {
  const serverId = document.getElementById("loginServer").value;
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;
  const remember = document.getElementById("loginRemember").checked;
  const autoLogin = document.getElementById("loginAutoLogin").checked;
  const errorEl = document.getElementById("loginError");
  const submitBtn = document.getElementById("loginSubmit");

  const validation = csValidateLoginForm(serverId, username, password);
  if (!validation.valid) {
    errorEl.textContent = validation.errors[0].error;
    errorEl.style.display = "";
    csHighlightField(validation.errors[0].field);
    return;
  }

  errorEl.style.display = "none";
  submitBtn.disabled = true;
  submitBtn.textContent = "\u767B\u5F55\u4E2D...";

  try {
    const result = await api.csAuthLogin(username, password, serverId, remember, autoLogin);
    if (result.success) {
      const hasPolicy = await api.csPolicyHasPolicy();
      if (hasPolicy) {
        csShowMainApp();
        const policy = await api.csPolicyGetCurrent();
        csApplyPolicyToUI(policy);
        if (!state.appInfo) {
          state.appInfo = await api.getAppInfo();
        }
      } else {
        csShowNoPolicy();
      }
    } else {
      const errMsg = csMapErrorMessage(result);
      errorEl.textContent = errMsg;
      errorEl.style.display = "";
    }
  } catch (err) {
    const errMsg = csMapNetworkError(err);
    errorEl.textContent = errMsg;
    errorEl.style.display = "";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "\u767B \u5F55";
  }
}

function csValidateLoginForm(serverId, username, password) {
  const errors = [];
  if (!serverId) errors.push({ field: "loginServer", error: "\u8BF7\u9009\u62E9\u670D\u52A1\u5668" });
  if (!username) errors.push({ field: "loginUsername", error: "\u8BF7\u8F93\u5165\u7528\u6237\u540D" });
  else if (username.length < 2) errors.push({ field: "loginUsername", error: "\u7528\u6237\u540D\u81F3\u5C11\u9700\u8981 2 \u4E2A\u5B57\u7B26" });
  if (!password) errors.push({ field: "loginPassword", error: "\u8BF7\u8F93\u5165\u5BC6\u7801" });
  else if (password.length < 6) errors.push({ field: "loginPassword", error: "\u5BC6\u7801\u81F3\u5C11\u9700\u8981 6 \u4E2A\u5B57\u7B26" });
  return { valid: errors.length === 0, errors };
}

function csHighlightField(fieldId) {
  const el = document.getElementById(fieldId);
  if (!el) return;
  el.classList.add("cs-field-error");
  el.focus();
  setTimeout(() => el.classList.remove("cs-field-error"), 3000);
}

function csMapErrorMessage(result) {
  const code = result.code || result.errorCode;
  const ERROR_MAP = {
    AUTH_001: "\u7528\u6237\u540D\u6216\u5BC6\u7801\u9519\u8BEF",
    AUTH_002: "\u8D26\u6237\u5DF2\u88AB\u9501\u5B9A\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458",
    AUTH_003: "\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55",
    AUTH_004: "\u60A8\u6CA1\u6709\u6743\u9650\u8BBF\u95EE",
    AUTH_005: "\u8BBE\u5907\u672A\u6388\u6743\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458",
    VAL_001: "\u63D0\u4EA4\u7684\u6570\u636E\u4E0D\u7B26\u5408\u8981\u6C42"
  };
  if (code && ERROR_MAP[code]) return ERROR_MAP[code];
  return result.message || "\u767B\u5F55\u5931\u8D25";
}

function csMapNetworkError(err) {
  const msg = (err.message || "").toLowerCase();
  if (msg.includes("econnrefused") || msg.includes("network error") || msg.includes("fetch failed")) return "\u65E0\u6CD5\u8FDE\u63A5\u5230\u670D\u52A1\u5668\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC";
  if (msg.includes("timeout") || msg.includes("etimedout")) return "\u8BF7\u6C42\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
  if (msg.includes("dns") || msg.includes("enotfound")) return "DNS \u89E3\u6790\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8BBE\u7F6E";
  return "\u7F51\u7EDC\u9519\u8BEF: " + (err.message || "\u8FDE\u63A5\u5931\u8D25");
}

function csApplyPolicyToUI(policy) {
  if (!state.appMode.isCS) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const view = btn.getAttribute("data-view");
      const csOnlyViews = ["users"];
      if (csOnlyViews.includes(view)) {
        btn.style.display = "none";
      } else {
        btn.style.display = "";
      }
    });
    return;
  }
  if (!policy || !policy.features) return;
  const enabledNavItems = [];
  for (const f of policy.features) {
    if (f.enabled && f.navItem && !enabledNavItems.includes(f.navItem)) {
      enabledNavItems.push(f.navItem);
    }
  }
  document.querySelectorAll(".nav-item").forEach((btn) => {
    const view = btn.getAttribute("data-view");
    if (view === "home") return;
    if (enabledNavItems.includes(view)) {
      btn.style.display = "";
    } else {
      btn.style.display = "none";
    }
  });
}

async function csOpenServerConfig() {
  document.getElementById("serverConfigModal").style.display = "";
  await csRenderServerList();
  csResetServerForm();
}

function csCloseServerConfig() {
  document.getElementById("serverConfigModal").style.display = "none";
}

async function csRenderServerList() {
  const servers = await api.csServersList();
  const container = document.getElementById("serverList");
  if (!servers || servers.length === 0) {
    container.innerHTML = '<p style="color:var(--text-secondary);padding:12px;">暂无服务器配置，请添加。</p>';
    return;
  }
  container.innerHTML = servers.map((s) => `
    <div class="server-item" data-server-id="${s.id}">
      <div class="server-item-info">
        <strong>${escapeHtml(s.name)}</strong>
        <span>${escapeHtml(s.host)}:${s.port}</span>
      </div>
      <div class="server-item-actions">
        <button class="secondary compact" data-edit-server="${s.id}">编辑</button>
        <button class="secondary compact danger-action" data-delete-server="${s.id}">删除</button>
      </div>
    </div>
  `).join("");

  container.querySelectorAll("[data-edit-server]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-edit-server");
      const server = await api.csServersGet(id);
      if (server) csEditServer(server);
    });
  });

  container.querySelectorAll("[data-delete-server]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-delete-server");
      if (confirm("确定删除此服务器配置？")) {
        await api.csServersDelete(id);
        await csRenderServerList();
        await csLoadServers();
      }
    });
  });
}

function csResetServerForm() {
  _csEditingServerId = null;
  document.getElementById("serverFormTitle").textContent = "添加服务器";
  document.getElementById("serverName").value = "";
  document.getElementById("serverHost").value = "";
  document.getElementById("serverPort").value = "8680";
  document.getElementById("serverTenantId").value = "default";
  document.getElementById("serverTestResult").style.display = "none";
}

function csEditServer(server) {
  _csEditingServerId = server.id;
  document.getElementById("serverFormTitle").textContent = "编辑服务器";
  document.getElementById("serverName").value = server.name || "";
  document.getElementById("serverHost").value = server.host || "";
  document.getElementById("serverPort").value = server.port || 8680;
  document.getElementById("serverTenantId").value = server.tenantId || "default";
  document.getElementById("serverTestResult").style.display = "none";
}

async function csSaveServer() {
  const name = document.getElementById("serverName").value.trim();
  const host = document.getElementById("serverHost").value.trim();
  const port = parseInt(document.getElementById("serverPort").value, 10) || 8680;
  const tenantId = document.getElementById("serverTenantId").value.trim() || "default";

  if (!name || !host) {
    const el = document.getElementById("serverTestResult");
    el.textContent = "名称和地址不能为空";
    el.style.display = "";
    return;
  }

  if (_csEditingServerId) {
    await api.csServersUpdate(_csEditingServerId, { name, host, port, tenantId });
  } else {
    await api.csServersAdd({ name, host, port, tenantId });
  }

  csResetServerForm();
  await csRenderServerList();
  await csLoadServers();
}

async function csTestServer() {
  const host = document.getElementById("serverHost").value.trim();
  const port = parseInt(document.getElementById("serverPort").value, 10) || 8680;
  const el = document.getElementById("serverTestResult");

  if (!host) {
    el.textContent = "请输入服务器地址";
    el.style.display = "";
    return;
  }

  el.textContent = "测试中...";
  el.style.display = "";

  const result = await api.csServersTestConnection(host, port);
  if (result.status === "ok") {
    el.textContent = `连接成功，延迟 ${result.latency}ms`;
    el.style.color = "#22c55e";
  } else if (result.status === "timeout") {
    el.textContent = "连接超时";
    el.style.color = "#ef4444";
  } else {
    el.textContent = `连接失败: ${result.error || "未知错误"}`;
    el.style.color = "#ef4444";
  }
  el.style.display = "";
}

function csCancelServerEdit() {
  csResetServerForm();
}

async function bootstrap() {
  installLooseLocalizationObserver();
  const [current, appInfo, license] = await Promise.all([
    api.getSettings(),
    api.getAppInfo(),
    api.getLicense().catch(() => null)
  ]);
  state.license = current.license || license;
  applyLanguage(current.language || "zh");
  applyTheme(current.theme || "system");
  state.appInfo = appInfo;
  document.documentElement.dataset.platform = state.appInfo?.platform?.platform || "unknown";
  state.license = state.appInfo.license || state.license;
  renderAbout();
  renderLicense();
  applyLicenseGate();
  restoreLayout();
  setupSplitters();
  setupSandboxLogAutoRefresh();

  const modeResult = await Promise.allSettled([loadAppMode()]);
  if (modeResult[0].status === "fulfilled") {
    state.appMode = modeResult[0].value;
  } else {
    state.appMode = { mode: "portable", isCS: false, label: "Portable", features: {} };
  }

  const isPackagerMode = isPackagerGuiMode();
  if (isPackagerMode) {
    state.license = { ...(state.license || {}), activated: true };
  }

  const deferredTasks = [];
  if (!isPackagerMode) {
    deferredTasks.push(
      initPackager(),
      isDesktopAutomationAvailable() ? loadWindows() : Promise.resolve(),
      refreshGeneratedCode(),
      isWindowsPlatform() ? refreshSandboxLog() : Promise.resolve()
    );
  }

  clearConfigDecryptResult();

  const activeView = isPackagerMode ? "packager" : "home";
  if (activeView === "home") {
    renderHomeWeather();
    loadHomeWeather();
    if (!state.homeDashboard.staticInfo) state.homeDashboard.staticInfo = createHomeStaticFallback();
    if (!state.homeDashboard.dynamicInfo) state.homeDashboard.dynamicInfo = { cpuUsage: 0, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: "--" };
    renderHomeDashboard();
    loadHomeDashboardInstant().then(() => {
      loadHomeDashboardStatic();
      loadHomeDashboardDynamic();
      loadHomeDashboardAdapters();
    });
  }

  initUpdateListener();
  csHandleNetworkStatus();

  await csCheckAuthAndBoot();

  if (activeView === "home") {
    requestAnimationFrame(() => startHomeDashboardTimers());
  }

  if (!isPackagerMode) {
    const [packagerResult, windowsResult, codeResult, sandboxResult] = await Promise.allSettled(deferredTasks);
    if (windowsResult.status === "fulfilled") {
      activeTargetFromSelect();
    } else {
      state.windows = [];
      activeTargetFromSelect();
      renderWarnings([desktopAutomationUnavailableMessage()]);
    }
    if (sandboxResult.status === "rejected") {
      renderSandboxLog({ ok: false, path: "", defaultPath: "", text: "", error: t("linuxSandboxUnavailable") });
    }
    renderPlaywrightSnippet();
  }

  if (isPackagerMode) {
    switchView("packager");
    applyLicenseGate();
  }

  if (window.__AUTOWIN_WEB_EDITION__) {
    document.querySelectorAll(".nav-monitor-server").forEach((el) => { el.style.display = ""; });
  }

  if (state.appMode.isCS) setTimeout(() => checkForUpdates(), 5000);
}

async function loadAppMode() {
  try {
    state.appMode = await api.csAppModeGetInfo();
  } catch (_) {
    state.appMode = { mode: "portable", isCS: false, label: "Portable", features: {} };
  }
}

function initUpdateListener() {
  if (!state.appMode.isCS) return;
  try {
    api.onUpdateStateChanged((updateState) => {
      state.updateState = updateState;
      renderUpdateBanner();
    });
  } catch (_) {}
}

async function checkForUpdates() {
  if (!state.appMode.isCS) return;
  try {
    state.updateState = await api.csUpdateCheck();
    renderUpdateBanner();
  } catch (_) {}
}

function renderUpdateBanner() {
  const us = state.updateState;
  const banner = document.getElementById("updateBanner");
  if (!banner) return;
  if (!us.updateAvailable) {
    banner.style.display = "none";
    return;
  }
  banner.style.display = "";
  const body = banner.querySelector(".update-banner-body") || banner;
  const lines = [];
  if (us.downloading) {
    lines.push(`\u6B63\u5728\u4E0B\u8F7D\u66F4\u65B0 v${us.latestVersion}... ${us.downloadProgress}%`);
  } else if (us.downloaded && us.verified) {
    lines.push(`v${us.latestVersion} \u5DF2\u5C31\u7EEA\uFF0C\u91CD\u542F\u540E\u5B89\u88C5`);
  } else if (us.error) {
    lines.push(`\u66F4\u65B0\u5931\u8D25: ${us.error}`);
  } else {
    lines.push(`\u65B0\u7248\u672C v${us.latestVersion} \u53EF\u7528`);
  }
  body.innerHTML = lines.map(l => `<span>${escapeHtml(l)}</span>`).join("");

  const actions = banner.querySelector(".update-banner-actions");
  if (actions) {
    if (us.downloaded && us.verified) {
      actions.innerHTML = `<button class="primary compact" data-update-action="install">\u7ACB\u5373\u66F4\u65B0</button><button class="secondary compact" data-update-action="dismiss">\u7A0D\u540E</button>`;
    } else if (!us.downloading && !us.downloaded) {
      actions.innerHTML = `<button class="secondary compact" data-update-action="download">\u4E0B\u8F7D\u66F4\u65B0</button><button class="secondary compact" data-update-action="dismiss">\u5FFD\u7565</button>`;
    } else {
      actions.innerHTML = "";
    }
  }
}

function csHandleIncomingNotification(payload) {
  csRefreshNotificationBadge();
  if (payload.level === "urgent") {
    csShowUrgentNotification(payload);
  }
  const panel = document.getElementById("csNotificationPanel");
  if (panel.style.display !== "none") {
    csRefreshNotificationList();
  }
}

function csShowUrgentNotification(payload) {
  const toast = document.createElement("div");
  toast.className = "cs-toast cs-toast-error";
  toast.style.cssText = "position:fixed;top:50px;right:20px;z-index:10001;max-width:360px;";
  toast.innerHTML = `<strong>${escapeHtml(payload.title || "紧急通知")}</strong><br>${escapeHtml(payload.message || payload.content || "")}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 8000);
}

async function csToggleNotificationPanel() {
  const panel = document.getElementById("csNotificationPanel");
  if (panel.style.display === "none") {
    panel.style.display = "";
    await csRefreshNotificationList();
  } else {
    panel.style.display = "none";
  }
}

async function csRefreshNotificationList() {
  const notifications = await api.csNotificationList();
  const container = document.getElementById("csNotificationList");
  if (!notifications || notifications.length === 0) {
    container.innerHTML = '<p class="cs-notification-empty">暂无通知</p>';
    return;
  }
  container.innerHTML = notifications.map((n) => {
    const levelClass = n.level || "normal";
    const unreadClass = n.read ? "" : " unread";
    const timeStr = n.createdAt ? new Date(n.createdAt).toLocaleString() : "";
    return `<div class="cs-notification-item${unreadClass} ${levelClass}" data-notif-id="${n.id}">
      <div class="notif-title">${escapeHtml(n.title || "通知")}<span class="notif-level ${levelClass}">${levelClass}</span></div>
      <div class="notif-message">${escapeHtml(n.message || n.content || "")}</div>
      <div class="notif-time">${timeStr}</div>
    </div>`;
  }).join("");

  container.querySelectorAll(".cs-notification-item").forEach((el) => {
    el.addEventListener("click", async () => {
      const id = el.getAttribute("data-notif-id");
      await api.csNotificationMarkRead(id);
      el.classList.remove("unread");
      csRefreshNotificationBadge();
    });
  });
}

async function csRefreshNotificationBadge() {
  try {
    const count = await api.csNotificationUnreadCount();
    const badge = document.getElementById("csNotificationBadge");
    if (count > 0) {
      badge.textContent = count > 99 ? "99+" : count;
      badge.style.display = "";
    } else {
      badge.style.display = "none";
    }
  } catch {}
}

async function csUpdateLicenseStatus() {
  if (!state.appMode.isCS) return;
  try {
    const info = await api.csLicenseGetInfo();
    const dot = document.getElementById("csLicenseDot");
    const text = document.getElementById("csLicenseStatusText");
    if (!info || !info.valid) {
      dot.className = "cs-license-dot expired";
      text.textContent = "未授权";
      return;
    }
    const days = await api.csLicenseGetDaysRemaining();
    if (days !== null && days !== undefined && days <= 30) {
      dot.className = "cs-license-dot warning";
      text.textContent = `剩余${days}天`;
    } else {
      dot.className = "cs-license-dot valid";
      text.textContent = "已授权";
    }
  } catch {
    const dot = document.getElementById("csLicenseDot");
    const text = document.getElementById("csLicenseStatusText");
    dot.className = "cs-license-dot";
    text.textContent = "--";
  }
}

function csShowCSStatusBar() {
  const bar = document.getElementById("csStatusBar");
  if (state.appMode.isCS) {
    bar.style.display = "";
    csRefreshNotificationBadge();
    csUpdateLicenseStatus();
  } else {
    bar.style.display = "none";
  }
}

bootstrap();
