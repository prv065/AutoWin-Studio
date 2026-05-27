const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopAutopilot", {
  send: (channel, data) => ipcRenderer.send(channel, data),
  on: (channel, callback) => ipcRenderer.on(channel, (event, ...args) => callback(...args)),
  invoke: (channel, data) => ipcRenderer.invoke(channel, data),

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

  apiClientSendRequest: (requestConfig) => ipcRenderer.invoke("apiClient:sendRequest", requestConfig),

  onProxyCapture: (callback) => {
    const listener = (_event, flow) => callback(flow);
    ipcRenderer.on("proxy:capture", listener);
    return () => ipcRenderer.removeListener("proxy:capture", listener);
  },
  onNetToolsPing: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("nettools:ping:event", listener);
    return () => ipcRenderer.removeListener("nettools:ping:event", listener);
  },
  onOpenNetTools: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("nettools:open", listener);
    return () => ipcRenderer.removeListener("nettools:open", listener);
  }
});
