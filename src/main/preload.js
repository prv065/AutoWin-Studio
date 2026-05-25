const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("desktopAutopilot", {
  listWindows: () => ipcRenderer.invoke("windows:list"),
  inspectTarget: (target) => ipcRenderer.invoke("target:inspect", target),
  pickElement: (target) => ipcRenderer.invoke("target:pickElement", target),
  runAction: (action) => ipcRenderer.invoke("action:run", action),
  generateCode: (payload) => ipcRenderer.invoke("code:generate", payload),
  runDoctor: () => ipcRenderer.invoke("doctor:run"),
  getMonitoringSystem: () => ipcRenderer.invoke("monitoring:system"),
  getMonitoringServices: () => ipcRenderer.invoke("monitoring:services"),
  readLogs: () => ipcRenderer.invoke("logs:read"),
  clearLogs: () => ipcRenderer.invoke("logs:clear"),
  exportLogs: () => ipcRenderer.invoke("logs:export"),
  readSandboxLog: (path) => ipcRenderer.invoke("sandboxLog:read", path),
  selectSandboxLog: () => ipcRenderer.invoke("sandboxLog:select"),
  selectConfigDecryptFile: () => ipcRenderer.invoke("configDecrypt:select"),
  decryptConfigFile: (path) => ipcRenderer.invoke("configDecrypt:decrypt", path),
  saveConfigDecryptResult: (payload) => ipcRenderer.invoke("configDecrypt:save", payload),
  selectHelmYaml: () => ipcRenderer.invoke("helm:selectYaml"),
  runHelmCommand: (payload) => ipcRenderer.invoke("helm:run", payload),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  saveScript: (payload) => ipcRenderer.invoke("project:saveScript", payload),
  getAppInfo: () => ipcRenderer.invoke("app:info"),
  openExternalBrowser: (payload) => ipcRenderer.invoke("browser:openExternal", payload),
  startNetToolsPing: (payload) => ipcRenderer.invoke("nettools:ping:start", payload),
  stopNetToolsPing: (sessionId) => ipcRenderer.invoke("nettools:ping:stop", sessionId),
  resolveNetToolsDns: (payload) => ipcRenderer.invoke("nettools:dns", payload),
  scanNetToolsPorts: (payload) => ipcRenderer.invoke("nettools:ports", payload),
  traceNetToolsRoute: (payload) => ipcRenderer.invoke("nettools:traceroute", payload),
  getNetToolsNetworkStats: () => ipcRenderer.invoke("nettools:networkStats"),
  runNetToolsSpeedTest: () => ipcRenderer.invoke("nettools:speedtest"),
  runNetToolsSmartSpeedTest: (payload) => ipcRenderer.invoke("nettools:smart-speedtest", payload),
  runNetToolsDiagnosis: (payload) => ipcRenderer.invoke("nettools:diagnosis", payload),
  runNetToolsWhois: (payload) => ipcRenderer.invoke("nettools:whois", payload),
  getNetToolsIpGeo: (payload) => ipcRenderer.invoke("nettools:ipgeo", payload),
  checkPublicPrivateIp: (payload) => ipcRenderer.invoke("nettools:public-private-ip", payload),
  getNetToolsWeather: () => ipcRenderer.invoke("nettools:weather"),
  openNetToolsLink: (url) => ipcRenderer.invoke("nettools:openLink", url),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setLanguage: (language) => ipcRenderer.invoke("language:set", language),
  setTheme: (theme) => ipcRenderer.invoke("settings:setTheme", theme),
  runMenuCommand: (command) => ipcRenderer.invoke("app-menu:command", command),
  getLicense: () => ipcRenderer.invoke("license:get"),
  activateLicense: (key) => ipcRenderer.invoke("license:activate", key),
  removeLicense: () => ipcRenderer.invoke("license:remove"),
  startRecorder: (target) => ipcRenderer.invoke("recorder:start", target),
  stopRecorder: () => ipcRenderer.invoke("recorder:stop"),
  getPackagerDefaults: () => ipcRenderer.invoke("packager:defaults"),
  getPackagerBranches: () => ipcRenderer.invoke("packager:branches"),
  getPackagerStatus: () => ipcRenderer.invoke("packager:status"),
  startElectronBuild: (config) => ipcRenderer.invoke("packager:build-electron", config),
  startWebBuild: (config) => ipcRenderer.invoke("packager:build-web", config),
  cancelBuild: (buildId) => ipcRenderer.invoke("packager:cancel", buildId),
  openPackagerArtifact: (fullPath) => ipcRenderer.invoke("packager:open-artifact", fullPath),
  onLanguageChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("language:changed", listener);
    return () => ipcRenderer.removeListener("language:changed", listener);
  },
  onThemeChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("theme:changed", listener);
    return () => ipcRenderer.removeListener("theme:changed", listener);
  },
  onLicenseChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("license:changed", listener);
    return () => ipcRenderer.removeListener("license:changed", listener);
  },
  onOpenHelp: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("help:open", listener);
    return () => ipcRenderer.removeListener("help:open", listener);
  },
  onLogsUpdated: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("logs:updated", listener);
    return () => ipcRenderer.removeListener("logs:updated", listener);
  },
  onOpenNetTools: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("nettools:open", listener);
    return () => ipcRenderer.removeListener("nettools:open", listener);
  },
  onNetToolsPing: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("nettools:ping:event", listener);
    return () => ipcRenderer.removeListener("nettools:ping:event", listener);
  },
  onRecorderEvent: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("recorder:event", listener);
    return () => ipcRenderer.removeListener("recorder:event", listener);
  },
  onRecorderLog: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("recorder:log", listener);
    return () => ipcRenderer.removeListener("recorder:log", listener);
  },
  onRecorderStopped: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("recorder:stopped", listener);
    return () => ipcRenderer.removeListener("recorder:stopped", listener);
  },
  onBuildLog: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("packager:build-event", listener);
    return () => ipcRenderer.removeListener("packager:build-event", listener);
  },
  proxyStart: (config) => ipcRenderer.invoke("proxy:start", config),
  proxyStop: () => ipcRenderer.invoke("proxy:stop"),
  proxyStatus: () => ipcRenderer.invoke("proxy:status"),
  proxyList: () => ipcRenderer.invoke("proxy:list"),
  proxyDetail: (id) => ipcRenderer.invoke("proxy:detail", id),
  proxyInject: (port) => ipcRenderer.invoke("proxy:inject", port),
  proxyRestore: () => ipcRenderer.invoke("proxy:restore"),
  proxyInjectStatus: () => ipcRenderer.invoke("proxy:injectStatus"),
  proxyCheckStatus: () => ipcRenderer.invoke("proxy:checkStatus"),
  proxySetMitm: (enabled) => ipcRenderer.invoke("proxy:setMitm", enabled),
  caGetInfo: () => ipcRenderer.invoke("ca:getInfo"),
  caInstall: () => ipcRenderer.invoke("ca:install"),
  caUninstall: () => ipcRenderer.invoke("ca:uninstall"),
  caCheckInstalled: () => ipcRenderer.invoke("ca:checkInstalled"),
  caGetCertPath: () => ipcRenderer.invoke("ca:getCertPath"),
  routeGetTable: () => ipcRenderer.invoke("route:getTable"),
  routeGetInterfaces: () => ipcRenderer.invoke("route:getInterfaces"),
  routeTraceRoute: (targetIP) => ipcRenderer.invoke("route:traceRoute", targetIP),
  routeAdd: (params) => ipcRenderer.invoke("route:add", params),
  routeDelete: (params) => ipcRenderer.invoke("route:delete", params),
  routeChange: (params) => ipcRenderer.invoke("route:change", params),
  routeCheckAdmin: () => ipcRenderer.invoke("route:checkAdmin"),
  routeGetLogs: (limit) => ipcRenderer.invoke("route:getLogs", limit),
  routeResolveHostname: (hostname) => ipcRenderer.invoke("route:resolveHostname", hostname),
  proxyGetSystemStatus: () => ipcRenderer.invoke("proxy:getSystemStatus"),
  proxyDetectProcesses: () => ipcRenderer.invoke("proxy:detectProcesses"),
  proxyDetectPorts: () => ipcRenderer.invoke("proxy:detectPorts"),
  proxyGetProcessInfo: (pid) => ipcRenderer.invoke("proxy:getProcessInfo", pid),
  proxyGetFullReport: () => ipcRenderer.invoke("proxy:getFullReport"),
  logAnalyzerCheckEnvironment: () => ipcRenderer.invoke("logAnalyzer:checkEnvironment"),
  logAnalyzerStartAnalysis: (filePath, userProblem) => ipcRenderer.invoke("logAnalyzer:startAnalysis", filePath, userProblem),
  logAnalyzerStopAnalysis: () => ipcRenderer.invoke("logAnalyzer:stopAnalysis"),
  logAnalyzerGetStatus: () => ipcRenderer.invoke("logAnalyzer:getStatus"),
  logAnalyzerGetHistory: () => ipcRenderer.invoke("logAnalyzer:getHistory"),
  logAnalyzerSelectFile: () => ipcRenderer.invoke("logAnalyzer:selectFile"),
  logAnalyzerGetFilePath: (fileName) => ipcRenderer.invoke("logAnalyzer:getFilePath", fileName),
  apiClientSendRequest: (requestConfig) => ipcRenderer.invoke("apiClient:sendRequest", requestConfig),
  onProxyCapture: (callback) => {
    const listener = (_event, flow) => callback(flow);
    ipcRenderer.on("proxy:capture", listener);
    return () => ipcRenderer.removeListener("proxy:capture", listener);
  }
});
