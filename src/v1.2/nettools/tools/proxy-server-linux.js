const { execSync } = require("child_process");
const http = require("http");
const https = require("https");
const net = require("net");
const tls = require("tls");
const { URL } = require("url");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const isLinux = process.platform === "linux";

let caManager;
try {
  if (isLinux) {
    caManager = require("./ca-manager-linux");
  } else {
    caManager = require("./ca-manager");
  }
} catch {
  caManager = null;
}

let server = null;
let flowIdCounter = 0;
const flows = [];
const MAX_FLOWS = 5000;
let mainWindowRef = null;
let mitmEnabled = false;
let mitmServer = null;

const _portProcessCache = new Map();
const _processNameCache = new Map();
const _CACHE_TTL = 30000;

function setMainWindow(win) {
  mainWindowRef = win;
}

function startProxy(config) {
  if (server) return { error: "代理已在运行中" };
  const port = config?.port || 9898;
  mitmEnabled = config?.mitm || false;

  return new Promise((resolve, reject) => {
    if (mitmEnabled && caManager) {
      try {
        caManager.generateCA();
        console.log("[代理] MITM模式已启用，CA证书就绪");
      } catch (err) {
        console.error("[代理] CA证书初始化失败:", err.message);
        mitmEnabled = false;
      }
    }

    server = http.createServer(handleRequest);
    server.on("connect", handleConnect);
    server.on("error", (err) => {
      server = null;
      reject(err);
    });
    server.listen(port, "127.0.0.1", () => {
      resolve({ port, message: `代理已启动在 127.0.0.1:${port}`, mitm: mitmEnabled });
    });
  });
}

function stopProxy() {
  return new Promise((resolve) => {
    if (mitmServer) {
      try { mitmServer.close(); } catch {}
      mitmServer = null;
    }
    if (server) {
      server.close(() => { server = null; resolve({ message: "代理已停止" }); });
      try { server.emit("close"); } catch {}
    } else {
      resolve({ message: "代理未运行" });
    }
  });
}

function getStatus() {
  return { running: !!server, port: server?.address()?.port || 0, flowCount: flows.length, mitm: mitmEnabled };
}

function getFlows() { return flows.slice(); }

function getFlowDetail(id) { return flows.find((f) => f.id === id) || null; }

function clearFlows() { flows.length = 0; flowIdCounter = 0; }

function setMitmEnabled(enabled) {
  mitmEnabled = enabled;
  if (enabled && caManager) {
    try {
      caManager.generateCA();
      console.log("[代理] MITM模式已启用");
    } catch (err) {
      console.error("[代理] 启用MITM失败:", err.message);
      mitmEnabled = false;
      return { success: false, error: err.message };
    }
  } else {
    console.log("[代理] MITM模式已禁用");
  }
  return { success: true, mitm: mitmEnabled };
}

function getProcessNameByPort(remotePort, targetHost) {
  if (!remotePort) return null;
  const cacheKey = String(remotePort);
  const cached = _portProcessCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < _CACHE_TTL) return cached.name;

  try {
    if (isLinux) {
      return getProcessNameByPortLinux(remotePort, targetHost, cacheKey);
    } else {
      return getProcessNameByPortWindows(remotePort, targetHost, cacheKey);
    }
  } catch {}

  _portProcessCache.set(cacheKey, { name: null, ts: Date.now() });
  return null;
}

function getProcessNameByPortLinux(remotePort, targetHost, cacheKey) {
  try {
    const output = execSync(`ss -tnp 2>/dev/null | grep ':${remotePort}'`, {
      encoding: "utf-8",
      timeout: 2000
    });
    const pidMatch = output.match(/pid=(\d+)/);
    if (pidMatch) {
      const pid = pidMatch[1];
      let name = _processNameCache.get(pid);
      if (!name || Date.now() - name.ts > _CACHE_TTL) {
        try {
          const procOut = execSync(`ps -p ${pid} -o comm= 2>/dev/null`, {
            encoding: "utf-8",
            timeout: 1000
          }).trim();
          let procName = procOut || `PID:${pid}`;
          if (/^(node|electron)$/i.test(procName)) {
            procName = targetHost ? guessProcessByDomain(targetHost) : null;
          }
          name = { name: procName, ts: Date.now() };
          _processNameCache.set(pid, name);
        } catch {
          name = { name: null, ts: Date.now() };
        }
      }
      const result = { name: name.name, ts: Date.now() };
      _portProcessCache.set(cacheKey, result);
      return result.name;
    }
  } catch {}

  _portProcessCache.set(cacheKey, { name: null, ts: Date.now() });
  return null;
}

function getProcessNameByPortWindows(remotePort, targetHost, cacheKey) {
  try {
    const output = execSync(`netstat -ano | findstr /R ":${remotePort}\\s"`, { encoding: "buffer", timeout: 2000 });
    const outputStr = new TextDecoder("gbk", { fatal: false }).decode(output);
    const lines = outputStr.split("\n").filter((l) => l.includes("ESTABLISHED"));
    let bestPid = null;
    for (const line of lines) {
      const pidMatch = line.match(/\s(\d+)\s*$/);
      if (pidMatch) { bestPid = pidMatch[1]; break; }
    }
    if (bestPid) {
      let name = _processNameCache.get(bestPid);
      if (!name || Date.now() - name.ts > _CACHE_TTL) {
        try {
          const procOut = execSync(`tasklist /FI "PID eq ${bestPid}" /FO CSV /NH`, { encoding: "buffer", timeout: 1000 });
          const procOutStr = new TextDecoder("gbk", { fatal: false }).decode(procOut);
          const procMatch = procOutStr.match(/"([^"]+\.exe)"/i);
          let procName = procMatch ? procMatch[1] : `PID:${bestPid}`;
          if (/^(node|electron)\.exe$/i.test(procName)) {
            procName = targetHost ? guessProcessByDomain(targetHost) : null;
          }
          name = { name: procName, ts: Date.now() };
          _processNameCache.set(bestPid, name);
        } catch { name = { name: null, ts: Date.now() }; }
      }
      const result = { name: name.name, ts: Date.now() };
      _portProcessCache.set(cacheKey, result);
      return result.name;
    }
  } catch {}

  _portProcessCache.set(cacheKey, { name: null, ts: Date.now() });
  return null;
}

function guessProcessByDomain(host) {
  if (!host) return null;
  const domain = host.toLowerCase();
  if (domain.includes("google") || domain.includes("youtube") || domain.includes("gmail")) return "chrome";
  if (domain.includes("microsoft") || domain.includes("bing") || domain.includes("office")) return "edge";
  if (domain.includes("baidu")) return "baidu-browser";
  if (domain.includes("taobao") || domain.includes("alipay") || domain.includes("aliyun")) return "taobao";
  if (domain.includes("qq.com") || domain.includes("wechat") || domain.includes("tencent")) return "wechat-qq";
  if (domain.includes("jd.com") || domain.includes("360buy")) return "jd";
  if (domain.includes("douyin") || domain.includes("tiktok") || domain.includes("bytedance")) return "douyin";
  if (domain.includes("bilibili") || domain.includes("bili")) return "bilibili";
  if (domain.includes("zhihu")) return "zhihu";
  if (domain.includes("csdn")) return "csdn";
  if (domain.includes("github")) return "github-desktop";
  if (domain.includes("dingtalk")) return "dingtalk";
  return null;
}

function addFlow(flow, clientSocket) {
  flow.id = ++flowIdCounter;
  flow.timestamp = toLocalISOString();
  if (clientSocket && !flow.processName) {
    flow.processName = getProcessNameByPort(clientSocket.remotePort, flow.remoteHost) || undefined;
  }
  flows.push(flow);
  if (flows.length > MAX_FLOWS) flows.shift();
  if (mainWindowRef && !mainWindowRef.isDestroyed()) {
    mainWindowRef.webContents.send("proxy:capture", flow);
  }
}

function handleRequest(clientReq, clientRes) {
  const startTime = Date.now();
  const reqHeaders = { ...clientReq.headers };
  delete reqHeaders["proxy-connection"];
  delete reqHeaders["proxy-authorization"];

  let bodyChunks = [];
  clientReq.on("data", (chunk) => bodyChunks.push(chunk));
  clientReq.on("end", () => {
    const requestBody = Buffer.concat(bodyChunks);
    let targetUrl;
    try {
      targetUrl = new URL(clientReq.url);
    } catch {
      targetUrl = new URL(clientReq.url, "http://localhost");
    }
    const isHttps = targetUrl.protocol === "https:";
    const targetPort = targetUrl.port || (isHttps ? 443 : 80);
    const options = {
      hostname: targetUrl.hostname,
      port: targetPort,
      path: targetUrl.pathname + targetUrl.search,
      method: clientReq.method,
      headers: { ...reqHeaders },
      agent: false,
      rejectUnauthorized: false,
    };
    const reqModule = isHttps ? https : http;
    const proxyReq = reqModule.request(options, (proxyRes) => {
      const respHeaders = { ...proxyRes.headers };
      let respBodyChunks = [];
      proxyRes.on("data", (chunk) => {
        respBodyChunks.push(chunk);
        try { clientRes.write(chunk); } catch {}
      });
      proxyRes.on("end", () => {
        const responseBody = Buffer.concat(respBodyChunks);
        const elapsed = Date.now() - startTime;
        addFlow({
          method: clientReq.method,
          url: clientReq.url,
          fullUrl: (isHttps ? "https" : "http") + "://" + targetUrl.host + targetUrl.pathname + targetUrl.search,
          protocol: isHttps ? "https" : "http",
          status: proxyRes.statusCode,
          statusText: proxyRes.statusMessage || "",
          requestHeaders: reqHeaders,
          requestBody: requestBody.toString("utf-8") || undefined,
          responseHeaders: respHeaders,
          responseBody: responseBody.toString("utf-8") || undefined,
          responseContentType: respHeaders["content-type"] || "",
          size: responseBody.length,
          time: elapsed,
          localAddress: clientReq.socket.localAddress || "127.0.0.1",
          localPort: clientReq.socket.localPort || 0,
          remoteHost: targetUrl.hostname,
          remotePort: targetPort,
          mitm: false,
        }, clientReq.socket);
        try { clientRes.end(); } catch {}
      });
      try {
        clientRes.writeHead(proxyRes.statusCode, respHeaders);
      } catch {}
    });
    proxyReq.on("error", (err) => {
      const elapsed = Date.now() - startTime;
      addFlow({
        method: clientReq.method,
        url: clientReq.url,
        fullUrl: clientReq.url,
        protocol: isHttps ? "https" : "http",
        status: 0,
        statusText: err.message || "Connection failed",
        requestHeaders: reqHeaders,
        requestBody: requestBody.toString("utf-8") || undefined,
        responseHeaders: {},
        responseBody: err.stack || String(err),
        responseContentType: "text/plain",
        time: elapsed,
        size: 0,
        mitm: false,
      }, clientReq.socket);
      try { clientRes.writeHead(502, { "Content-Type": "text/plain" }); clientRes.end("Bad Gateway: " + err.message); } catch {}
    });
    if (bodyChunks.length > 0) {
      try { proxyReq.write(requestBody); } catch {}
    }
    try { proxyReq.end(); } catch {}
  });
}

function handleConnect(req, clientSocket, head) {
  const connectStartTime = Date.now();
  const parts = req.url.split(":");
  const hostname = parts[0];
  const port = parseInt(parts[1]) || 443;

  console.log(`[代理] CONNECT请求: ${hostname}:${port} (MITM: ${mitmEnabled})`);

  if (mitmEnabled && caManager) {
    handleConnectMITM(req, clientSocket, head, hostname, port, connectStartTime);
  } else {
    handleConnectTunnel(req, clientSocket, head, hostname, port, connectStartTime);
  }
}

function handleConnectTunnel(req, clientSocket, head, hostname, port, connectStartTime) {
  const targetSocket = net.connect({ host: hostname, port: port }, () => {
    clientSocket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
    if (head && head.length > 0) targetSocket.write(head);
    targetSocket.pipe(clientSocket);
    clientSocket.pipe(targetSocket);

    let tunnelBytesIn = 0;
    let tunnelBytesOut = 0;
    targetSocket.on("data", (chunk) => { tunnelBytesOut += chunk.length; });
    clientSocket.on("data", (chunk) => { tunnelBytesIn += chunk.length; });

    const tunnelFlow = {
      method: "CONNECT",
      url: req.url,
      fullUrl: `https://${hostname}:${port}`,
      protocol: "https",
      status: 200,
      statusText: "Tunnel Established",
      requestHeaders: { host: req.url },
      responseHeaders: {},
      responseBody: "",
      responseContentType: "",
      time: Date.now() - connectStartTime,
      size: 0,
      isTunnel: true,
      tunnelClosed: false,
      mitm: false,
      localAddress: clientSocket.localAddress || "127.0.0.1",
      localPort: clientSocket.socket?.localPort || 0,
      remoteHost: hostname,
      remotePort: port,
    };
    addFlow(tunnelFlow, clientSocket);

    const updateInterval = setInterval(() => {
      if (!tunnelFlow.tunnelClosed) {
        tunnelFlow.size = tunnelBytesIn + tunnelBytesOut;
        tunnelFlow.time = Date.now() - connectStartTime;
      } else {
        clearInterval(updateInterval);
      }
    }, 500);

    targetSocket.on("close", () => {
      tunnelFlow.tunnelClosed = true;
      tunnelFlow.status = 200;
      tunnelFlow.statusText = "Tunnel Closed";
      tunnelFlow.size = tunnelBytesIn + tunnelBytesOut;
      tunnelFlow.time = Date.now() - connectStartTime;
      clearInterval(updateInterval);
      try { clientSocket.end(); } catch {}
    });
  });

  targetSocket.on("error", (err) => {
    const elapsed = Date.now() - connectStartTime;
    const existingFlow = flows.find((f) => f.isTunnel && f.url === req.url && !f.tunnelClosed);
    if (existingFlow) {
      existingFlow.status = 502;
      existingFlow.statusText = err.message || "Connection Failed";
      existingFlow.tunnelClosed = true;
      existingFlow.time = elapsed;
    } else {
      addFlow({
        method: "CONNECT",
        url: req.url,
        fullUrl: `https://${hostname}:${port}`,
        protocol: "https",
        status: 502,
        statusText: err.message || "Connection Failed",
        requestHeaders: { host: req.url },
        responseHeaders: {},
        responseBody: err.stack || String(err),
        responseContentType: "text/plain",
        time: elapsed,
        size: 0,
        isTunnel: true,
        tunnelClosed: true,
        mitm: false,
        localAddress: clientSocket.localAddress || "127.0.0.1",
        localPort: clientSocket.localPort || 0,
        remoteHost: hostname,
        remotePort: port,
      }, clientSocket);
    }
    try { clientSocket.end(); } catch {}
    try { targetSocket.destroy(); } catch {}
  });

  const connectTimeout = setTimeout(() => {
    const timeoutFlow = flows.find((f) => f.isTunnel && f.url === req.url && !f.tunnelClosed);
    if (timeoutFlow) {
      timeoutFlow.status = 504;
      timeoutFlow.statusText = "Gateway Timeout";
      timeoutFlow.tunnelClosed = true;
      timeoutFlow.time = Date.now() - connectStartTime;
    }
    try { clientSocket.end(); } catch {}
    try { targetSocket.destroy(); } catch {}
  }, 15000);

  targetSocket.once("connect", () => clearTimeout(connectTimeout));
  targetSocket.once("error", () => clearTimeout(connectTimeout));

  clientSocket.on("error", () => {
    try { targetSocket.destroy(); } catch {}
    clearTimeout(connectTimeout);
  });
  clientSocket.on("close", () => {
    try { targetSocket.end(); } catch {}
    clearTimeout(connectTimeout);
  });
}

function handleConnectMITM(req, clientSocket, head, hostname, port, connectStartTime) {
  try {
    const domainCert = caManager.generateCertForHost(hostname);

    const mitmOptions = {
      key: domainCert.key ? (typeof domainCert.key === "string" ? domainCert.key : forge.pki.privateKeyToPem(domainCert.key)) : null,
      cert: domainCert.cert ? (typeof domainCert.cert === "string" ? domainCert.cert : forge.pki.certificateToPem(domainCert.cert)) : null,
    };

    if (!mitmOptions.key || !mitmOptions.cert) {
      handleConnectTunnel(req, clientSocket, head, hostname, port, connectStartTime);
      return;
    }

    const connectFlow = {
      method: "CONNECT",
      url: req.url,
      fullUrl: `https://${hostname}:${port}`,
      protocol: "https",
      status: 0,
      statusText: "MITM Connecting",
      requestHeaders: { host: req.url },
      responseHeaders: {},
      responseBody: "",
      responseContentType: "",
      time: 0,
      size: 0,
      isTunnel: true,
      tunnelClosed: false,
      mitm: true,
      localAddress: clientSocket.localAddress || "127.0.0.1",
      localPort: clientSocket.localPort || 0,
      remoteHost: hostname,
      remotePort: port,
    };
    addFlow(connectFlow, clientSocket);

    const tempServer = new https.Server(mitmOptions, (mitmReq, mitmRes) => {
      handleMITMRequest(mitmReq, mitmRes, hostname, port, connectStartTime);
    });

    tempServer.on("error", (err) => {
      connectFlow.status = 502;
      connectFlow.statusText = "MITM Server Error: " + err.message;
      connectFlow.time = Date.now() - connectStartTime;
      connectFlow.tunnelClosed = true;
      try { clientSocket.end(); } catch {}
      try { tempServer.close(); } catch {}
    });

    tempServer.listen(0, "127.0.0.1", () => {
      const mitmPort = tempServer.address().port;
      clientSocket.write("HTTP/1.1 200 Connection Established\r\n\r\n");

      const mitmSocket = net.connect({ host: "127.0.0.1", port: mitmPort }, () => {
        if (head && head.length > 0) mitmSocket.write(head);
        mitmSocket.pipe(clientSocket);
        clientSocket.pipe(mitmSocket);
        connectFlow.status = 200;
        connectFlow.statusText = "MITM Tunnel Established";
        connectFlow.time = Date.now() - connectStartTime;
      });

      mitmSocket.on("error", (err) => {
        connectFlow.status = 502;
        connectFlow.statusText = "MITM Connect Failed: " + err.message;
        connectFlow.time = Date.now() - connectStartTime;
        connectFlow.tunnelClosed = true;
        try { clientSocket.destroy(); } catch {}
        try { tempServer.close(); } catch {}
      });

      clientSocket.on("error", () => {
        connectFlow.tunnelClosed = true;
        try { mitmSocket.destroy(); } catch {}
        try { tempServer.close(); } catch {}
      });

      clientSocket.on("close", () => {
        connectFlow.tunnelClosed = true;
        if (!connectFlow.status) {
          connectFlow.status = 200;
          connectFlow.statusText = "Tunnel Closed";
        }
        connectFlow.time = Date.now() - connectStartTime;
        try { mitmSocket.end(); } catch {}
        try { tempServer.close(); } catch {}
      });

      tempServer.on("close", () => {
        try { mitmSocket.destroy(); } catch {}
      });
    });
  } catch (err) {
    console.error(`[代理-MITM] MITM处理失败 ${hostname}:${port}:`, err.message);
    handleConnectTunnel(req, clientSocket, head, hostname, port, connectStartTime);
  }
}

function handleMITMRequest(mitmReq, mitmRes, hostname, port, connectStartTime) {
  const startTime = Date.now();
  const reqHeaders = { ...mitmReq.headers };
  delete reqHeaders["proxy-connection"];
  delete reqHeaders["proxy-authorization"];

  let bodyChunks = [];
  mitmReq.on("data", (chunk) => bodyChunks.push(chunk));
  mitmReq.on("end", () => {
    const requestBody = Buffer.concat(bodyChunks);
    const targetPath = mitmReq.url.startsWith("http")
      ? mitmReq.url
      : `https://${hostname}:${port}${mitmReq.url}`;

    const options = {
      hostname: hostname,
      port: port,
      path: mitmReq.url,
      method: mitmReq.method,
      headers: { ...reqHeaders, host: hostname },
      agent: false,
      rejectUnauthorized: false,
    };

    const proxyReq = https.request(options, (proxyRes) => {
      const respHeaders = { ...proxyRes.headers };
      let respBodyChunks = [];
      proxyRes.on("data", (chunk) => {
        respBodyChunks.push(chunk);
        try { mitmRes.write(chunk); } catch {}
      });
      proxyRes.on("end", () => {
        const responseBody = Buffer.concat(respBodyChunks);
        const elapsed = Date.now() - startTime;
        addFlow({
          method: mitmReq.method,
          url: targetPath,
          fullUrl: targetPath,
          protocol: "https",
          status: proxyRes.statusCode,
          statusText: proxyRes.statusMessage || "",
          requestHeaders: reqHeaders,
          requestBody: requestBody.toString("utf-8") || undefined,
          responseHeaders: respHeaders,
          responseBody: responseBody.toString("utf-8") || undefined,
          responseContentType: respHeaders["content-type"] || "",
          size: responseBody.length,
          time: elapsed,
          localAddress: mitmReq.socket.localAddress || "127.0.0.1",
          localPort: mitmReq.socket.localPort || 0,
          remoteHost: hostname,
          remotePort: port,
          mitm: true,
        }, mitmReq.socket);
        try { mitmRes.end(); } catch {}
      });
      try { mitmRes.writeHead(proxyRes.statusCode, respHeaders); } catch {}
    });

    proxyReq.on("error", (err) => {
      const elapsed = Date.now() - startTime;
      addFlow({
        method: mitmReq.method,
        url: targetPath,
        fullUrl: targetPath,
        protocol: "https",
        status: 0,
        statusText: err.message || "Connection failed",
        requestHeaders: reqHeaders,
        requestBody: requestBody.toString("utf-8") || undefined,
        responseHeaders: {},
        responseBody: err.stack || String(err),
        responseContentType: "text/plain",
        time: elapsed,
        size: 0,
        mitm: true,
      }, mitmReq.socket);
      try {
        mitmRes.writeHead(502, { "Content-Type": "text/plain" });
        mitmRes.end("Bad Gateway: " + err.message);
      } catch {}
    });

    if (bodyChunks.length > 0) {
      try { proxyReq.write(requestBody); } catch {}
    }
    try { proxyReq.end(); } catch {}
  });
}

module.exports = {
  startProxy,
  stopProxy,
  getStatus,
  getFlows,
  getFlowDetail,
  clearFlows,
  setMainWindow,
  setMitmEnabled,
};
