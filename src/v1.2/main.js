const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("node:path");
const http = require("http");
const https = require("https");
const { URL } = require("url");

const ROOT = path.join(__dirname, "..", "..");

const { registerNetToolsHandlers } = require(path.join(ROOT, "src", "main", "nettools"));
const routeManager = require(path.join(__dirname, "nettools", "tools", "route-manager-linux"));
const proxyServer = require(path.join(__dirname, "nettools", "tools", "proxy-server-linux"));
const registryProxy = require(path.join(__dirname, "nettools", "tools", "registry-proxy-linux"));
const caManager = require(path.join(__dirname, "nettools", "tools", "ca-manager-linux"));

let mainWindow;

function normalizeResponseHeaders(headers) {
  const normalized = {};
  for (const [key, value] of Object.entries(headers || {})) {
    normalized[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return normalized;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    },
    icon: path.join(ROOT, "app-icon.ico"),
    show: false
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.loadFile(path.join(ROOT, "src", "renderer", "index.html"));

  proxyServer.setMainWindow(mainWindow);

  return mainWindow;
}

function registerRouteHandlers() {
  ipcMain.handle("route:getTable", async () => {
    try { return await routeManager.getRouteTable(); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:getInterfaces", async () => {
    try { return await routeManager.getNetworkInterfaces(); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:traceRoute", async (_event, targetIP) => {
    try { return await routeManager.traceRoute(targetIP); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:add", async (_event, params) => {
    try {
      return await routeManager.addRoute(params.destination, params.mask, params.gateway, params.metric, params.interfaceName);
    } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:delete", async (_event, params) => {
    try {
      return await routeManager.deleteRoute(params.destination, params.mask, params.gateway);
    } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:change", async (_event, params) => {
    try {
      return await routeManager.changeRoute(params.oldDestination, params.oldMask, params.newDestination, params.newMask, params.newGateway, params.metric);
    } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("route:checkAdmin", async () => {
    try { return await routeManager.checkAdminPrivileges(); } catch (err) { return { isAdmin: false, message: err.message }; }
  });
  ipcMain.handle("route:getLogs", async (_event, limit = 100) => {
    try { return await routeManager.getOperationLogs(limit); } catch (err) { return []; }
  });
  ipcMain.handle("route:resolveHostname", async (_event, hostname) => {
    try { return await routeManager.resolveHostname(hostname); } catch (err) { return null; }
  });
}

function registerProxyHandlers() {
  ipcMain.handle("proxy:start", async (_event, config) => {
    try { return await proxyServer.startProxy(config); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("proxy:stop", async () => {
    try {
      if (registryProxy.getInjectionStatus().isInjected) await registryProxy.restoreSystemProxy();
      return await proxyServer.stopProxy();
    } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("proxy:status", () => proxyServer.getStatus());
  ipcMain.handle("proxy:list", () => proxyServer.getFlows());
  ipcMain.handle("proxy:detail", (_event, id) => proxyServer.getFlowDetail(id));
  ipcMain.handle("proxy:inject", async (_event, port) => {
    try { return await registryProxy.injectSystemProxy(port || 9898); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("proxy:restore", async () => {
    try { return await registryProxy.restoreSystemProxy(); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("proxy:injectStatus", () => registryProxy.getInjectionStatus());
  ipcMain.handle("proxy:checkStatus", async () => {
    try { return await registryProxy.checkCurrentProxyStatus(); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("proxy:setMitm", (_event, enabled) => {
    try { return proxyServer.setMitmEnabled(enabled); } catch (err) { return { success: false, error: err.message }; }
  });

  ipcMain.handle("proxy:getSystemStatus", async () => {
    try { return await routeManager.getSystemProxyStatus(); } catch (err) { return { success: false, error: err.message }; }
  });
  ipcMain.handle("proxy:detectProcesses", async () => {
    try { return await routeManager.detectProxyProcesses(); } catch (err) { return { success: false, error: err.message }; }
  });
  ipcMain.handle("proxy:detectPorts", async () => {
    try { return await routeManager.detectListeningPorts(); } catch (err) { return { success: false, error: err.message }; }
  });
  ipcMain.handle("proxy:getProcessInfo", async (_event, pid) => {
    try { return await routeManager.getProcessInfo(pid); } catch (err) { return null; }
  });
  ipcMain.handle("proxy:getFullReport", async () => {
    try { return await routeManager.getFullProxyReport(); } catch (err) { return { success: false, error: err.message }; }
  });
}

function registerCAHandlers() {
  ipcMain.handle("ca:getInfo", () => {
    try { return caManager.getCAInfo(); } catch (err) { return { error: err.message }; }
  });
  ipcMain.handle("ca:install", () => {
    try { return caManager.installCA(); } catch (err) { return { success: false, error: err.message }; }
  });
  ipcMain.handle("ca:uninstall", () => {
    try { return caManager.uninstallCA(); } catch (err) { return { success: false, error: err.message }; }
  });
  ipcMain.handle("ca:checkInstalled", () => {
    try { return { installed: caManager.checkCAInstalled() }; } catch (err) { return { installed: false }; }
  });
  ipcMain.handle("ca:getCertPath", () => {
    try { return { path: caManager.getCACertDerPath() }; } catch (err) { return { path: null }; }
  });
}

function registerApiClientHandler() {
  ipcMain.handle("apiClient:sendRequest", async (_event, requestConfig) => {
    try {
      const { url: rawUrl, method = "GET", headers = {}, body = null, timeout = 30000 } = requestConfig;

      if (!rawUrl) {
        return { success: false, error: "URL不能为空" };
      }

      let parsedUrl;
      try {
        parsedUrl = new URL(rawUrl);
      } catch (urlError) {
        return { success: false, error: `无效的URL格式: ${urlError.message}` };
      }

      const isHttps = parsedUrl.protocol === "https:";
      const transport = isHttps ? https : http;

      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: method.toUpperCase(),
        headers: { ...headers },
        rejectUnauthorized: false,
        timeout
      };

      return new Promise((resolve) => {
        const req = transport.request(options, (res) => {
          const chunks = [];

          res.on("data", (chunk) => chunks.push(chunk));
          res.on("end", () => {
            const responseBuffer = Buffer.concat(chunks);
            const responseHeaders = normalizeResponseHeaders(res.headers);
            resolve({
              success: true,
              data: {
                status: res.statusCode,
                statusText: res.statusMessage || "",
                headers: responseHeaders,
                body: responseBuffer.toString("utf8"),
                contentType: responseHeaders["content-type"] || "",
                size: responseBuffer.length
              }
            });
          });
        });

        req.on("error", (err) => {
          resolve({ success: false, error: err.message });
        });

        req.on("timeout", () => {
          req.destroy();
          resolve({ success: false, error: "请求超时" });
        });

        if (body) {
          const bodyStr = typeof body === "object" ? JSON.stringify(body) : String(body);
          req.write(bodyStr);
        }
        req.end();
      });
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  registerNetToolsHandlers({ ipcMain, shell, getMainWindow: () => mainWindow });
  registerRouteHandlers();
  registerProxyHandlers();
  registerCAHandlers();
  registerApiClientHandler();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
