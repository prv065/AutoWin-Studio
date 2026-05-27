const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawnSync } = require("node:child_process");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const { verifyLicenseKey, maskLicenseKey, normalizeLicenseKey } = require("../../shared/license");
const { decryptFile } = require("../../shared/configDecryptor");
const { runHelmCommand, resolveExecutable, decodeProcessOutput } = require("../../shared/helmRunner");

function getRouteManager() {
  return require("../../v1.2/nettools/tools/route-manager");
}

function sendRouteResult(res, result, extra = {}) {
  if (result && result.error) {
    res.json({ ok: false, message: result.error, ...result, ...extra });
    return;
  }
  res.json({ ok: true, ...extra, ...(result && typeof result === "object" && !Array.isArray(result) ? result : {}) });
}

function normalizeResponseHeaders(headers) {
  const normalized = {};
  for (const [key, value] of Object.entries(headers || {})) {
    normalized[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return normalized;
}

// Ping SSE management
const pingSSEClients = new Map();

function createApiRouter({ dataDir, loadSettings, saveSettings, logsPath, accessLogPath, log, loadVersionInfo }) {
  const router = require("express").Router();

  // --- Settings ---
  router.get("/settings", function (req, res) {
    res.json(loadSettings());
  });

  router.put("/settings/theme", function (req, res) {
    const settings = loadSettings();
    settings.theme = ["light", "dark", "system"].includes(req.body.theme) ? req.body.theme : "system";
    saveSettings(settings);
    res.json({ ok: true, theme: settings.theme });
  });

  router.put("/settings/language", function (req, res) {
    const settings = loadSettings();
    settings.language = req.body.language === "en" ? "en" : "zh";
    saveSettings(settings);
    res.json({ ok: true, language: settings.language });
  });

  // --- App Info ---
  router.get("/app/info", function (req, res) {
    const settings = loadSettings();
    const license = settings.license || {};
    const key = normalizeLicenseKey(license.key || "");
    const verification = verifyLicenseKey(key);
    const activated = Boolean(license.activated && verification.ok);
    const verInfo = loadVersionInfo();
    res.json({
      name: "AutoWin Studio",
      version: verInfo.version || getPackageVersion(),
      buildTime: verInfo.buildTime || "",
      appId: "com.autowin.studio",
      platform: {
        platform: os.platform(),
        arch: os.arch(),
        release: os.release(),
        isLinux: os.platform() === "linux",
        isWindows: os.platform() === "win32",
        hostname: os.hostname()
      },
      license: {
        activated,
        keyMasked: activated ? maskLicenseKey(key) : "",
        plan: activated ? verification.plan || "" : "",
        permanent: activated && Boolean(verification.permanent || verification.expires === "PERM")
      }
    });
  });

  // --- Logs ---
  router.get("/logs", function (req, res) {
    try {
      const type = req.query.type || "server";
      const lines = parseInt(req.query.lines || "200", 10);
      const filter = (req.query.filter || "").toLowerCase();

      let logFile, logContent;
      if (type === "access") {
        logFile = accessLogPath();
      } else {
        logFile = logsPath();
      }

      try {
        logContent = fs.readFileSync(logFile, "utf8");
      } catch {
        return res.json({ ok: true, content: "", type, lines: 0 });
      }

      let allLines = logContent.split("\n").filter(Boolean);
      if (filter) {
        allLines = allLines.filter(l => l.toLowerCase().includes(filter));
      }
      const tailLines = allLines.slice(-Math.max(lines, 1));

      res.json({
        ok: true,
        content: tailLines.join("\n"),
        type,
        totalLines: allLines.length,
        returnedLines: tailLines.length,
        filter: filter || null
      });
    } catch (err) {
      res.json({ ok: false, error: err.message, content: "" });
    }
  });

  router.get("/logs/access", function (req, res) {
    try {
      const lines = parseInt(req.query.lines || "100", 10);
      const ipFilter = (req.query.ip || "").toLowerCase();
      const methodFilter = (req.query.method || "").toUpperCase();
      const statusFilter = req.query.status;

      let logContent = "";
      try { logContent = fs.readFileSync(accessLogPath(), "utf8"); } catch {
        return res.json({ ok: true, entries: [], total: 0 });
      }

      let entries = logContent.split("\n")
        .filter(Boolean)
        .map(line => {
          try { return JSON.parse(line); } catch { return null; }
        })
        .filter(Boolean);

      if (ipFilter) entries = entries.filter(e => e.ip && e.ip.includes(ipFilter));
      if (methodFilter) entries = entries.filter(e => e.method === methodFilter);
      if (statusFilter) {
        const code = parseInt(statusFilter, 10);
        if (!isNaN(code)) entries = entries.filter(e => e.statusCode === code);
      }

      const total = entries.length;
      const paged = entries.slice(-Math.max(lines, 1)).reverse();

      res.json({ ok: true, entries: paged, total });
    } catch (err) {
      res.json({ ok: false, error: err.message, entries: [] });
    }
  });

  router.post("/logs/clear", function (req, res) {
    const type = req.body.type || "server";
    try {
      if (type === "access") {
        fs.writeFileSync(accessLogPath(), "", "utf8");
      } else {
        fs.writeFileSync(logsPath(), "", "utf8");
      }
    } catch {}
    res.json({ ok: true });
  });

  // --- Doctor ---
  router.get("/doctor", function (req, res) {
    const checks = [];
    // Node.js
    checks.push({ name: "Node.js", status: "ok", detail: process.version });
    // Python3
    const pythonCmd = resolveExecutable("python3") || resolveExecutable("python");
    if (pythonCmd) {
      const pyResult = spawnSync(pythonCmd, ["--version"], { encoding: "utf8", timeout: 3000 });
      checks.push({ name: "Python", status: "ok", detail: (pyResult.stdout || "").trim() });
    } else {
      checks.push({ name: "Python", status: "warn", detail: "未安装" });
    }
    // Helm
    const helmCmd = resolveExecutable("helm");
    if (helmCmd) {
      const helmResult = spawnSync(helmCmd, ["version", "--short"], { encoding: "utf8", timeout: 3000 });
      checks.push({ name: "Helm", status: "ok", detail: (helmResult.stdout || "").trim() });
    } else {
      checks.push({ name: "Helm", status: "warn", detail: "未安装" });
    }
    // Ping
    const pingCmd = resolveExecutable("ping");
    checks.push({ name: "Ping", status: pingCmd ? "ok" : "warn", detail: pingCmd || "未安装" });
    // Traceroute
    const traceCmd = resolveExecutable("traceroute") || resolveExecutable("tracepath") || (process.platform === "win32" ? resolveExecutable("tracert") : "");
    checks.push({ name: "Traceroute", status: traceCmd ? "ok" : "warn", detail: traceCmd || "未安装" });
    // Nginx
    const nginxCmd = resolveExecutable("nginx");
    if (nginxCmd) {
      const nginxResult = spawnSync(nginxCmd, ["-v"], { encoding: "buffer", timeout: 3000 });
      checks.push({ name: "Nginx", status: "ok", detail: decodeProcessOutput(nginxResult.stderr || nginxResult.stdout).trim() });
    } else {
      checks.push({ name: "Nginx", status: "warn", detail: "未安装" });
    }
    res.json({ ok: true, checks });
  });

  // --- NetTools: Ping ---
  router.post("/nettools/ping", function (req, res) {
    const payload = req.body || {};
    // Create a mock getMainWindow that sends events to SSE clients
    const sessionId = require("node:crypto").randomUUID();
    const getMainWindow = () => ({
      webContents: {
        send: (channel, eventPayload) => {
          if (channel === "nettools:ping:event") {
            const clients = pingSSEClients.get(sessionId) || [];
            for (const client of clients) {
              client.write(`data: ${JSON.stringify(eventPayload)}\n\n`);
            }
            if (eventPayload.type === "done" || eventPayload.type === "error") {
              pingSSEClients.delete(sessionId);
            }
          }
        }
      }
    });
    res.json({ ok: true, sessionId, target: payload.target, count: payload.count || 4 });
    startPingAsync(sessionId, payload, getMainWindow, log);
  });

  router.post("/nettools/ping/:sessionId/stop", function (req, res) {
    pingSSEClients.delete(req.params.sessionId);
    res.json({ ok: true });
  });

  router.get("/nettools/ping/events", function (req, res) {
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive"
    });
    res.write(":\n\n"); // heartbeat

    const sessionId = req.query.sessionId;
    if (!sessionId) { res.end(); return; }

    if (!pingSSEClients.has(sessionId)) {
      pingSSEClients.set(sessionId, []);
    }
    pingSSEClients.get(sessionId).push(res);

    req.on("close", () => {
      const clients = pingSSEClients.get(sessionId);
      if (clients) {
        const idx = clients.indexOf(res);
        if (idx >= 0) clients.splice(idx, 1);
        if (clients.length === 0) pingSSEClients.delete(sessionId);
      }
    });
  });

  // --- NetTools: Other ---
  router.post("/nettools/dns", async function (req, res) {
    try {
      const result = await resolveDnsDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/ports", async function (req, res) {
    try {
      const result = await scanPortsDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/traceroute", async function (req, res) {
    try {
      const result = await traceRouteDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.get("/nettools/network-stats", function (req, res) {
    try {
      const result = getNetworkStatsDirect();
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/speedtest", async function (req, res) {
    try {
      const result = await runSpeedTestDirect();
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/smart-speedtest", async function (req, res) {
    try {
      const result = await runSmartSpeedTestDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, downloadMBps: 0, uploadMBps: 0, message: err.message });
    }
  });

  router.get("/nettools/diagnosis", async function (req, res) {
    try {
      const result = await runDiagnosisDirect();
      res.json(result);
    } catch (err) {
      res.json({ ok: false, score: 0, message: err.message });
    }
  });

  router.post("/nettools/whois", async function (req, res) {
    try {
      const result = await runWhoisDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/ipgeo", async function (req, res) {
    try {
      const result = await queryIpGeoDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/nettools/public-private-ip", function (req, res) {
    try {
      const result = checkPublicPrivateIpDirect(req.body || {});
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.get("/nettools/weather", async function (req, res) {
    try {
      const result = await getWeatherDirect();
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  // --- Config Decrypt ---
  router.post("/config-decrypt/file", upload.single("file"), function (req, res) {
    try {
      if (req.file) {
        const content = req.file.buffer.toString("utf8");
        const result = decryptFile(content);
        res.json({ ok: true, ...result, fileName: req.file.originalname });
      } else {
        res.json({ ok: false, message: "请上传文件" });
      }
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  // --- Helm ---
  router.post("/helm/run", function (req, res) {
    try {
      const result = runHelmCommand(req.body || {}, os.tmpdir());
      res.json(result);
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  // --- Browser External ---
  router.post("/browser/external", function (req, res) {
    const { url: targetUrl, engine } = req.body || {};
    if (!targetUrl) return res.json({ ok: false, message: "URL is required" });

    let command;
    if (engine === "firefox") {
      command = resolveExecutable("firefox") || resolveExecutable("firefox-esr");
    } else if (engine === "chrome") {
      command = resolveExecutable("google-chrome") || resolveExecutable("google-chrome-stable") || resolveExecutable("chromium") || resolveExecutable("chromium-browser");
    }
    if (command) {
      try {
        const { spawn } = require("node:child_process");
        spawn(command, [targetUrl], { detached: true, stdio: "ignore" }).unref();
        return res.json({ ok: true });
      } catch (err) {
        return res.json({ ok: false, message: err.message });
      }
    }
    // No browser found
    res.json({ ok: false, message: "未找到对应浏览器，请确认已安装。" });
  });

  // --- Route Manager (跨平台) ---
  router.get("/route/table", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const result = await routeManager.getRouteTable();
      res.json({ ok: true, routes: result });
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.get("/route/interfaces", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const result = await routeManager.getNetworkInterfaces();
      res.json({ ok: true, interfaces: result });
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/route/trace", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const { target } = req.body || {};
      const result = await routeManager.traceRoute(target);
      res.json({ ok: true, hops: Array.isArray(result) ? result : result?.hops || [] });
    } catch (err) {
      res.json({ ok: false, message: err.message });
    }
  });

  router.post("/route/resolve-hostname", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const hostname = String((req.body || {}).hostname || (req.body || {}).target || "").trim();
      if (!hostname) return res.json({ ok: false, message: "hostname不能为空", ip: null });

      let ip = null;
      if (routeManager.resolveHostname) {
        ip = await routeManager.resolveHostname(hostname);
      }
      if (!ip) {
        const dns = require("node:dns").promises;
        const result = await dns.lookup(hostname, { family: 4 });
        ip = result?.address || null;
      }

      res.json({ ok: Boolean(ip), ip, hostname, message: ip ? "" : "无法解析域名" });
    } catch (err) {
      res.json({ ok: false, ip: null, message: err.message });
    }
  });

  router.post("/route/add", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const params = req.body || {};
      const result = await routeManager.addRoute(params.destination, params.mask, params.gateway, params.metric, params.interfaceName);
      sendRouteResult(res, result);
    } catch (err) {
      res.json({ ok: false, error: err.message, message: err.message });
    }
  });

  router.post("/route/delete", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const params = req.body || {};
      const result = await routeManager.deleteRoute(params.destination, params.mask, params.gateway);
      sendRouteResult(res, result);
    } catch (err) {
      res.json({ ok: false, error: err.message, message: err.message });
    }
  });

  router.post("/route/change", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const params = req.body || {};
      const result = await routeManager.changeRoute(
        params.oldDestination,
        params.oldMask,
        params.newDestination,
        params.newMask,
        params.newGateway,
        params.metric
      );
      sendRouteResult(res, result);
    } catch (err) {
      res.json({ ok: false, error: err.message, message: err.message });
    }
  });

  router.get("/route/check-admin", async function (req, res) {
    try {
      if (process.platform === "win32") {
        const netOutput = require("node:child_process").execSync("net session 2>&1", { encoding: "buffer" });
        const netStr = new TextDecoder("gbk", { fatal: false }).decode(netOutput);
        return res.json({ ok: true, isAdmin: netStr.includes("successfully") || netStr.includes("成功") });
      }

      const routeManager = getRouteManager();
      const result = await routeManager.checkAdminPrivileges();
      res.json({ ok: true, ...result });
    } catch (err) {
      res.json({ ok: true, isAdmin: false, message: err.message });
    }
  });

  router.get("/route/logs", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      const limit = parseInt(req.query.limit || "100", 10);
      const readLogs = routeManager.getOperationLogs || routeManager.getRouteLogs;
      const logs = readLogs ? await readLogs(Math.max(1, Math.min(limit || 100, 1000))) : [];
      res.json({ ok: true, logs: Array.isArray(logs) ? logs : logs?.logs || [] });
    } catch (err) {
      res.json({ ok: false, message: err.message, logs: [] });
    }
  });

  // --- Proxy Monitor ---
  router.get("/proxy/system-status", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      if (!routeManager.getSystemProxyStatus) return res.json({ success: false, error: "当前平台不支持系统代理检测" });
      const result = await routeManager.getSystemProxyStatus();
      res.json(result);
    } catch (err) {
      res.json({ success: false, error: err.message });
    }
  });

  router.get("/proxy/detect-processes", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      if (!routeManager.detectProxyProcesses) return res.json({ success: false, error: "当前平台不支持代理进程检测" });
      const result = await routeManager.detectProxyProcesses();
      res.json(result);
    } catch (err) {
      res.json({ success: false, error: err.message });
    }
  });

  router.get("/proxy/detect-ports", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      if (!routeManager.detectListeningPorts) return res.json({ success: false, error: "当前平台不支持端口监听检测" });
      const result = await routeManager.detectListeningPorts();
      res.json(result);
    } catch (err) {
      res.json({ success: false, error: err.message });
    }
  });

  router.get("/proxy/full-report", async function (req, res) {
    try {
      const routeManager = getRouteManager();
      if (!routeManager.getFullProxyReport) return res.json({ success: false, error: "当前平台不支持代理全面检测" });
      const result = await routeManager.getFullProxyReport();
      res.json(result);
    } catch (err) {
      res.json({ success: false, error: err.message });
    }
  });

  router.post("/api-client/send", async function (req, res) {
    try {
      const { url: rawUrl, method = "GET", headers = {}, body = null, timeout = 30000 } = req.body || {};
      if (!rawUrl) { res.json({ success: false, error: "URL不能为空" }); return; }
      const http = require("node:http");
      const https = require("node:https");
      const { URL } = require("node:url");
      let parsedUrl;
      try { parsedUrl = new URL(rawUrl); } catch (e) { res.json({ success: false, error: "无效的URL格式: " + e.message }); return; }
      const isHttps = parsedUrl.protocol === "https:";
      const transport = isHttps ? https : http;
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: method.toUpperCase(),
        headers: { ...headers, "User-Agent": "AutoWin-Studio-API-Client/1.0", Accept: "*/*" },
        timeout,
        rejectUnauthorized: false,
        agent: isHttps ? new https.Agent({ keepAlive: true }) : new http.Agent({ keepAlive: true })
      };
      if (body && ["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
        if (typeof body === "string") {
          options.headers["Content-Length"] = Buffer.byteLength(body);
        } else {
          const bodyStr = JSON.stringify(body);
          options.headers["Content-Type"] = options.headers["Content-Type"] || "application/json";
          options.headers["Content-Length"] = Buffer.byteLength(bodyStr);
        }
      }
      const result = await new Promise((resolve, reject) => {
        const req_ = transport.request(options, (res_) => {
          const chunks = [];
          res_.on("data", (chunk) => chunks.push(chunk));
          res_.on("end", () => {
            const responseBuffer = Buffer.concat(chunks);
            const responseBody = responseBuffer.toString("utf8");
            const responseHeaders = normalizeResponseHeaders(res_.headers);
            resolve({
              success: true,
              data: {
                status: res_.statusCode,
                statusText: res_.statusMessage || "",
                headers: responseHeaders,
                body: responseBody,
                contentType: responseHeaders["content-type"] || "",
                size: responseBuffer.length
              },
              time: 0
            });
          });
        });
        req_.on("error", reject);
        req_.on("timeout", function () { this.destroy(); reject(new Error("请求超时")); });
        if (body) {
          if (typeof body === "string") { req_.write(body); }
          else { req_.write(JSON.stringify(body)); }
        }
        req_.end();
      });
      res.json(result);
    } catch (err) {
      res.json({ success: false, error: err.message });
    }
  });

  return router;
}

// Direct calls to nettools.js functions
// Since nettools.js wraps functions inside registerNetToolsHandlers, we need to call them directly
// by importing the module's internal functions. We'll re-create thin wrappers.

function getPackageVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "..", "package.json"), "utf8"));
    return pkg.version || "1.2.1";
  } catch {
    return "1.2.1";
  }
}

// Ping async handler
function startPingAsync(sessionId, payload, getMainWindow, log) {
  const dns = require("node:dns").promises;
  const http = require("node:http");
  const https = require("node:https");
  const net = require("node:net");
  const { spawn } = require("node:child_process");

  function send(channel, eventPayload) {
    const clients = pingSSEClients.get(sessionId) || [];
    for (const client of clients) {
      client.write(`data: ${JSON.stringify(eventPayload)}\n\n`);
    }
    if (eventPayload.type === "done" || eventPayload.type === "error") {
      setTimeout(() => pingSSEClients.delete(sessionId), 5000);
    }
  }

  const target = String(payload.target || "").trim().split(/[/?#]/)[0].replace(/:\d+$/, "");
  const count = Math.min(100, Math.max(1, Number(payload.count) || 4));
  if (!target) { send("ping:event", { sessionId, type: "error", message: "Target is required." }); return; }

  send("ping:event", { sessionId, type: "started", target, count });

  const pingCommand = resolveExecutable("ping");
  if (!pingCommand) {
    send("ping:event", { sessionId, type: "error", message: "未找到 ping 命令。" });
    return;
  }

  const isWin = process.platform === "win32";
  let child;
  if (isWin) {
    child = spawn(pingCommand, ["-n", String(count), "-w", "2000", target], { env: { ...process.env } });
  } else {
    child = spawn(pingCommand, ["-c", String(count), "-i", "0.7", target], { env: { ...process.env, LANG: "C", LC_ALL: "C" } });
  }
  let stdout = "";
  let sent = 0, received = 0;
  const times = [];

  const sendStats = (eventPayload) => {
    const loss = sent > 0 ? Math.round(((sent - received) * 10000) / sent) / 100 : 0;
    const min = times.length ? Math.min(...times) : null;
    const max = times.length ? Math.max(...times) : null;
    const avg = times.length ? Math.round((times.reduce((s, v) => s + v, 0) / times.length) * 100) / 100 : null;
    send("ping:event", { sessionId, ...eventPayload, stats: { sent, received, lost: Math.max(0, sent - received), lossRate: loss, min, max, avg } });
  };

  const chunks = [];
  child.stdout.on("data", (chunk) => { chunks.push(chunk); });
  child.stderr.on("data", (chunk) => {
    const line = chunk.toString("utf8").trim();
    if (line) send("ping:event", { sessionId, type: "line", line });
  });

  let lineBuffer = "";
  const flushLines = () => {
    const rawBuf = Buffer.concat(chunks);
    const encodings = isWin ? ["gbk", "gb18030", "utf-8"] : ["utf-8"];
    let decoded = "";
    for (const enc of encodings) {
      try { decoded = new TextDecoder(enc, { fatal: true }).decode(rawBuf); break; } catch {}
    }
    if (!decoded) decoded = rawBuf.toString("utf8");
    const allLines = (lineBuffer + decoded).split(/\r?\n/);
    lineBuffer = allLines.pop() || "";
    return allLines;
  };

  const parseInterval = setInterval(() => {
    if (!chunks.length) return;
    const lines = flushLines();
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (isWin) {
        const timeMatch = line.match(/(?:时间|time)[=<]([\d.]+)\s*ms/i);
        const time = timeMatch ? Number(timeMatch[1]) : NaN;
        const ttl = Number((line.match(/TTL=(\d+)/i) || [])[1] || NaN);
        const seqMatch = line.match(/^\s*来自\s+\S+\s+的回复.*?[:\s]+(\d+)/);
        if (Number.isFinite(time)) {
          sent += 1;
          received += 1;
          times.push(time);
          const address = (line.match(/来自\s+([^\s:]+)/) || [])[1] || (line.match(/Reply from\s+([^\s:]+)/i) || [])[1] || target;
          sendStats({ type: "reply", seq: sent, address, timeMs: time, ttl: Number.isFinite(ttl) ? ttl : "", line: `来自 ${address} 的回复: 时间=${time}ms${Number.isFinite(ttl) ? ` TTL=${ttl}` : ""}` });
        } else if (/请求超时|Request timed out|无法访问|Destination host unreachable/i.test(line)) {
          sent += 1;
          sendStats({ type: "timeout", seq: sent, line });
        } else {
          send("ping:event", { sessionId, type: "line", line });
        }
      } else {
        const seq = Number((line.match(/icmp_seq=(\d+)/i) || [])[1] || 0);
        const time = Number((line.match(/time[=<]([\d.]+)\s*ms/i) || [])[1] || NaN);
        const ttl = Number((line.match(/ttl=(\d+)/i) || [])[1] || NaN);
        const address = (line.match(/from\s+([^\s:]+)/i) || [])[1] || target;
        if (seq && Number.isFinite(time)) {
          sent = Math.max(sent, seq);
          received += 1;
          times.push(time);
          sendStats({ type: "reply", seq, address, timeMs: time, ttl: Number.isFinite(ttl) ? ttl : "", line: `来自 ${address} 的回复: 时间=${time}ms${Number.isFinite(ttl) ? ` TTL=${ttl}` : ""}` });
        } else if (/timeout|unreachable|unknown host/i.test(line)) {
          sent += 1;
          sendStats({ type: "timeout", seq: sent, line });
        } else {
          send("ping:event", { sessionId, type: "line", line });
        }
      }
    }
  }, 200);

  child.on("error", (error) => {
    clearInterval(parseInterval);
    pingSSEClients.delete(sessionId);
    send("ping:event", { sessionId, type: "error", message: error.message });
  });

  child.on("close", (code) => {
    clearInterval(parseInterval);
    if (chunks.length) {
      const lines = flushLines();
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        send("ping:event", { sessionId, type: "line", line });
      }
    }
    if (isWin) {
      sent = Math.max(sent, count);
    } else {
      sent = Math.max(sent, count);
    }
    pingSSEClients.delete(sessionId);
    sendStats({ type: "done", code });
  });
}

const dnsModule = require("node:dns").promises;

async function resolveDnsDirect(payload) {
  return resolveDnsImpl(payload);
}

async function scanPortsDirect(payload) {
  return scanPortsImpl(payload);
}

async function traceRouteDirect(payload) {
  return traceRouteImpl(payload);
}

function getNetworkStatsDirect() {
  return getNetworkStatsImpl();
}

async function runSpeedTestDirect() {
  return runSpeedTestImpl();
}

async function queryIpGeoDirect(payload) {
  return queryIpGeoImpl(payload);
}

async function getWeatherDirect() {
  return getWeatherImpl();
}

function checkPublicPrivateIpDirect(payload = {}) {
  const ip = String(payload.ip || "").trim();
  if (!ip) return { ok: false, message: "请输入IP地址" };
  const parts = ip.split(".");
  if (parts.length !== 4 || !parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255)) {
    return { ok: false, ip, message: "请输入合法的 IPv4 地址" };
  }
  const octets = parts.map(Number);
  const intVal = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const privateRanges = [
    { cidr: "10.0.0.0/8", start: 0x0A000000, end: 0x0AFFFFFF, prefix: 8, category: "A类私网", desc: "常用于大型企业内网" },
    { cidr: "172.16.0.0/12", start: 0xAC100000, end: 0xAC1FFFFF, prefix: 12, category: "B类私网", desc: "常用于中型企业内网" },
    { cidr: "192.168.0.0/16", start: 0xC0A80000, end: 0xC0A8FFFF, prefix: 16, category: "C类私网", desc: "常用于家庭/小型网络" }
  ];
  let isPrivate = false;
  let matchedRange = null;
  for (const r of privateRanges) {
    if (intVal >= r.start && intVal <= r.end) { isPrivate = true; matchedRange = r; break; }
  }
  const specialRanges = [
    { name: "回环地址", start: 0x7F000000, end: 0x7FFFFFFF },
    { name: "链路本地", start: 0xA9FE0000, end: 0xA9FEFFFF },
    { name: "CGNAT地址", start: 0x64400000, end: 0x647FFFFF },
    { name: "组播地址", start: 0xE0000000, end: 0xEFFFFFFF },
    { name: "保留地址", start: 0xF0000000, end: 0xFFFFFFFF }
  ];
  let specialType = null;
  for (const sr of specialRanges) {
    if (intVal >= sr.start && intVal <= sr.end) { specialType = sr.name; break; }
  }
  const mask = matchedRange ? (0xFFFFFFFF << (32 - matchedRange.prefix)) >>> 0 : 0xFF000000;
  const netInt = (intVal & mask) >>> 0;
  const networkAddress = [(netInt >> 24) & 255, (netInt >> 16) & 255, (netInt >> 8) & 255, netInt & 255].join(".");
  return {
    ok: true,
    ip,
    isPrivate,
    type: isPrivate ? "private" : "public",
    typeLabel: isPrivate ? "私网地址" : "公网地址",
    categoryLabel: matchedRange ? matchedRange.category : (specialType || (octets[0] >= 224 ? octets[0] >= 240 ? "保留地址" : "组播/多播地址" : "公网地址")),
    categoryDesc: matchedRange ? matchedRange.desc : "",
    networkAddress,
    prefixLength: matchedRange ? matchedRange.prefix : (octets[0] >= 224 ? 4 : 8),
    specialType,
    octets
  };
}

// --- Inline implementations reusing nettools.js patterns ---

async function resolveDnsImpl(payload) {
  const domain = String(payload.domain || "").trim();
  const type = String(payload.type || "A").toUpperCase();
  const requestedServer = String(payload.server || payload.dnsServer || "").trim();
  if (!domain) return { ok: false, rows: [], message: "Domain is required." };
  try {
    const resolver = new (require("node:dns").promises.Resolver)();
    const resolverServers = require("node:dns").getServers();
    const configuredResolvers = requestedServer ? [requestedServer] : resolverServers.length ? resolverServers : ["系统默认DNS"];
    if (requestedServer) resolver.setServers([requestedServer]);
    const typeMap = { A: "resolve4", AAAA: "resolve6", CNAME: "resolveCname", MX: "resolveMx", TXT: "resolveTxt", NS: "resolveNs", SOA: "resolveSoa", PTR: "resolvePtr" };
    const method = typeMap[type];
    if (!method) return { ok: false, rows: [], message: `Unsupported type: ${type}` };
    const records = await resolver[method](domain);
    const rows = (Array.isArray(records) ? records : records ? [records] : []).map((record, i) => {
      if (typeof record === "string") return { id: i + 1, type, name: type, value: record, ttl: "", resolver: requestedServer };
      return {
        id: i + 1, type,
        name: record.exchange || record.nsname || record.host || record.name || type,
        value: Object.entries(record).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`).join(", "),
        ttl: record.ttl || "", resolver: requestedServer
      };
    });
    return { ok: true, domain, type, resolverServer: requestedServer || resolverServers[0] || "", resolverServers: configuredResolvers, rows, message: `域名 ${domain} 解析成功` };
  } catch (err) {
    return { ok: false, domain, type, rows: [], message: err.message };
  }
}

async function scanPortsImpl(payload) {
  const host = String(payload.host || "").trim();
  if (!host) return { ok: false, results: [], summary: {}, message: "Host is required." };
  const net = require("node:net");
  const COMMON_PORTS = [20,21,22,23,25,53,67,68,69,80,110,123,135,137,138,139,143,161,162,389,443,445,465,514,587,636,993,995,1433,1521,3306,3389,5432,5900,6379,8080];
  const requestedPorts = Array.isArray(payload.ports) ? payload.ports : COMMON_PORTS;
  const ports = [...new Set(requestedPorts.map(p => Math.min(65535, Math.max(1, Number(p) || 0))).filter(Boolean))].slice(0, 1024);
  if (!ports.length) return { ok: false, results: [], summary: {}, message: "No ports." };
  const timeoutMs = Math.min(5000, Math.max(200, payload.timeoutMs || 900));
  const results = [];
  let cursor = 0;
  const concurrency = Math.min(80, ports.length);
  async function worker() {
    while (cursor < ports.length) {
      const port = ports[cursor++];
      results.push(await new Promise((resolve) => {
        const socket = new net.Socket();
        const startedAt = Date.now();
        let settled = false;
        const finish = (status, error = "") => { if (settled) return; settled = true; socket.destroy(); resolve({ port, protocol: "TCP", status, latency: Date.now() - startedAt, error }); };
        socket.setTimeout(timeoutMs);
        socket.once("connect", () => finish("open"));
        socket.once("timeout", () => finish("filtered", "timeout"));
        socket.once("error", (err) => finish(err.code === "ECONNREFUSED" ? "closed" : "filtered", err.code || err.message));
        socket.connect(port, host);
      }));
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  results.sort((a, b) => a.port - b.port);
  const summary = { open: results.filter(r => r.status === "open").length, closed: results.filter(r => r.status === "closed").length, filtered: results.filter(r => r.status === "filtered").length, total: results.length };
  return { ok: true, host, results, summary };
}

async function traceRouteImpl(payload) {
  const target = String(payload.target || "").trim().split(/[/?#]/)[0].replace(/:\d+$/, "");
  const maxHops = Math.min(64, Math.max(1, payload.maxHops || 30));
  if (!target) return { ok: false, hops: [], raw: "", message: "Target is required." };
  const { spawn } = require("node:child_process");
  const isWin = process.platform === "win32";

  if (isWin) {
    const tracertCmd = resolveExecutable("tracert");
    if (!tracertCmd) return { ok: false, hops: [], raw: "", message: "未找到 tracert 命令。" };
    return new Promise((resolve) => {
      const child = spawn(tracertCmd, ["-d", "-h", String(maxHops), "-w", "2000", target], isWin ? {} : { env: { ...process.env, LANG: "C", LC_ALL: "C" } });
      const chunks = [];
      const timer = setTimeout(() => child.kill(), 65000);
      child.stdout.on("data", (chunk) => { chunks.push(chunk); });
      child.stderr.on("data", (chunk) => { chunks.push(chunk); });
      child.on("error", (err) => { clearTimeout(timer); resolve({ ok: false, target, hops: [], raw: "", message: err.message }); });
      child.on("close", (code) => {
        clearTimeout(timer);
        const rawBuf = Buffer.concat(chunks);
        const encodings = isWin ? ["gbk", "gb18030", "utf-8"] : ["utf-8", "gb18030", "gbk"];
        let output = "";
        for (const enc of encodings) {
          try { output = new TextDecoder(enc, { fatal: true }).decode(rawBuf); break; } catch {}
        }
        if (!output) output = rawBuf.toString(isWin ? "gbk" : "utf8");
        const hops = output.split(/\r?\n/).map(l => l.trimEnd()).filter(Boolean).map(line => {
          const match = line.match(/^\s*(\d+)\s+/);
          if (!match) return null;
          const hop = Number(match[1]);
          const body = line.replace(/^\s*\d+\s+/, "");
          const rtts = [...body.matchAll(/<\s*(\d+)\s*(?:ms|毫秒)|\b(\d+)\s*(?:ms|毫秒)/gi)].map(m => Number.parseInt(m[1] || m[2])).filter(n => !isNaN(n));
          const ips = [...body.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)].map(m => m[0]);
          const ip = ips[ips.length - 1] || "";
          const timeout = body.includes("*") && !ip;
          let hostText = body.replace(/\s+/g, " ").trim();
          if (ip && hostText.includes(ip)) { hostText = hostText.substring(0, hostText.indexOf(ip)).trim() || ip; }
          return { hop, ip: ip || "*", host: timeout ? "Request timed out" : (ip || hostText), rtt: rtts.length ? Math.round(rtts.reduce((s, v) => s + v, 0) / rtts.length) : null, status: timeout ? "timeout" : "ok", raw: line };
        }).filter(Boolean);
        resolve({ ok: code === 0 || hops.length > 0, target, hops, raw: output, message: hops.length ? "" : "Traceroute did not return route data." });
      });
    });
  }

  const tracerouteCmd = resolveExecutable("traceroute") || resolveExecutable("tracepath");
  if (!tracerouteCmd) return { ok: false, hops: [], raw: "", message: "未找到 traceroute 或 tracepath。" };
  return new Promise((resolve) => {
    const args = tracerouteCmd.includes("tracepath") ? ["-n", "-m", String(maxHops), target] : ["-n", "-m", String(maxHops), target];
    const child = spawn(tracerouteCmd, args, { env: { ...process.env, LANG: "C", LC_ALL: "C" } });
    let output = "";
    const timer = setTimeout(() => child.kill(), 65000);
    child.stdout.on("data", (chunk) => { output += chunk.toString("utf8"); });
    child.stderr.on("data", (chunk) => { output += chunk.toString("utf8"); });
    child.on("error", (err) => { clearTimeout(timer); resolve({ ok: false, target, hops: [], raw: output, message: err.message }); });
    child.on("close", (code) => {
      clearTimeout(timer);
      const hops = output.split(/\r?\n/).map(l => l.trimEnd()).filter(Boolean).map(line => {
        const match = line.match(/^\s*(\d+)\s+(.+)$/);
        if (!match) return null;
        const hop = Number(match[1]);
        const body = match[2];
        const rtts = [...body.matchAll(/<?\s*(\d+(?:\.\d+)?)\s*ms/gi)].map(m => Number.parseFloat(m[1]));
        const ips = [...body.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)].map(m => m[0]);
        const ip = ips[ips.length - 1] || "";
        const timeout = body.includes("*") && !ip;
        return { hop, ip: ip || "*", host: ip || (timeout ? "Request timed out" : body.replace(/\s+/g, " ").trim()), rtt: rtts.length ? Math.round(rtts.reduce((s, v) => s + v, 0) / rtts.length) : null, status: timeout ? "timeout" : "ok", raw: line };
      }).filter(Boolean);
      resolve({ ok: code === 0 || hops.length > 0, target, hops, raw: output, message: hops.length ? "" : "Traceroute did not return route data." });
    });
  });
}

function getNetworkStatsImpl() {
  const osMod = require("node:os");
  const addressMap = new Map();
  for (const [name, addresses] of Object.entries(osMod.networkInterfaces())) {
    const visible = (addresses || []).filter(item => !item.internal).map(item => item.address);
    addressMap.set(name, visible.join(", "));
  }
  // Try Linux /proc/net/dev
  try {
    if (osMod.platform() === "linux" && fs.existsSync("/proc/net/dev")) {
      const rows = fs.readFileSync("/proc/net/dev", "utf8").split(/\r?\n/).slice(2).map(l => l.trim()).filter(Boolean).map(line => {
        const [rawName, rawValues = ""] = line.split(":");
        const name = rawName.trim();
        const values = rawValues.trim().split(/\s+/).map(v => Number(v) || 0);
        return { name, addresses: addressMap.get(name) || "", receivedBytes: values[0] || 0, receivedPackets: values[1] || 0, sentBytes: values[8] || 0, sentPackets: values[9] || 0, online: Boolean(addressMap.get(name)) && name !== "lo" };
      });
      const adapters = rows.filter(item => item.name !== "lo" || item.receivedBytes + item.sentBytes > 0);
      return { ok: true, sampledAt: Date.now(), adapters, devices: [] };
    }
  } catch {}
  // Try Windows: use wmic or Get-NetAdapterStatistics
  if (osMod.platform() === "win32") {
    try {
      const psResult = spawnSync("powershell", [
        "-NoProfile", "-NonInteractive", "-Command",
        "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; Get-NetAdapter | Where-Object {$_.Status -eq \"Up\"} | ForEach-Object { $s = Get-NetAdapterStatistics -Name $_.Name; [PSCustomObject]@{Name=$_.Name;ReceivedBytes=$s.ReceivedBytes;SentBytes=$s.SentBytes;ReceivedPackets=$s.ReceivedUnicastPackets+$s.ReceivedNonUnicastPackets;SentPackets=$s.SentUnicastPackets+$s.SentNonUnicastPackets} } | ConvertTo-Json -Compress"
      ], { encoding: "utf8", timeout: 8000 });
      if (psResult.stdout && psResult.stdout.trim()) {
        let parsed = JSON.parse(psResult.stdout.trim());
        if (!Array.isArray(parsed)) parsed = [parsed];
        const adapters = parsed.map(item => ({
          name: item.Name || "",
          addresses: addressMap.get(item.Name) || "",
          receivedBytes: item.ReceivedBytes || 0,
          receivedPackets: item.ReceivedPackets || 0,
          sentBytes: item.SentBytes || 0,
          sentPackets: item.SentPackets || 0,
          online: true
        }));
        return { ok: true, sampledAt: Date.now(), adapters, devices: [] };
      }
    } catch {}
  }
  // Fallback
  const adapters = Object.entries(osMod.networkInterfaces()).map(([name, addresses]) => ({
    name, addresses: (addresses || []).map(item => item.address).join(", "), receivedBytes: 0, sentBytes: 0, online: (addresses || []).some(item => !item.internal)
  }));
  return { ok: true, sampledAt: Date.now(), adapters, devices: [], fallback: true };
}

async function runSpeedTestImpl() {
  const crypto = require("node:crypto");
  const httpMod = require("node:http");
  const httpsMod = require("node:https");

  function httpRequestBytes(url, options = {}) {
    const { method = "GET", headers = {}, body = null, timeoutMs = 12000 } = options;
    return new Promise((resolve, reject) => {
      const startedAt = Date.now();
      const parsed = new URL(url);
      const client = parsed.protocol === "http:" ? httpMod : httpsMod;
      const request = client.request(parsed, { method, headers: { "User-Agent": "AutoWin-Studio-Server/1.0", ...headers }, timeout: timeoutMs }, (response) => {
        if (response.statusCode < 200 || response.statusCode >= 300) { response.resume(); reject(new Error(`HTTP ${response.statusCode}`)); return; }
        let receivedBytes = 0;
        response.on("data", (chunk) => { receivedBytes += chunk.length; });
        response.on("end", () => { resolve({ statusCode: response.statusCode, receivedBytes, sentBytes: body ? body.length : 0, durationMs: Math.max(1, Date.now() - startedAt) }); });
      });
      request.on("timeout", () => { request.destroy(new Error("Timeout")); });
      request.on("error", reject);
      if (body) request.write(body);
      request.end();
    });
  }

  const DOWNLOAD_URLS = [
    "https://speed.cloudflare.com/__down?bytes=25000000",
    "https://speed.cloudflare.com/__down?bytes=10000000",
    "https://proof.ovh.net/files/1Mb.dat",
    "https://proof.ovh.net/files/10Mb.dat"
  ];
  const UPLOAD_URLS = [
    "https://speed.cloudflare.com/__up"
  ];

  const startedAt = Date.now();
  let localIp = "";
  try { const ifaces = os.networkInterfaces(); for (const addrs of Object.values(ifaces)) { const hit = (addrs || []).find(i => i.family === "IPv4" && !i.internal); if (hit) { localIp = hit.address; break; } } } catch {}

  let downloadBytes = 0;
  let downloadDurationMs = 0;
  for (const url of DOWNLOAD_URLS) {
    try {
      const r = await httpRequestBytes(`${url}${url.includes("?") ? "&" : "?"}nt=${Date.now()}`, { timeoutMs: 15000 });
      if (r.receivedBytes > 0) {
        downloadBytes += r.receivedBytes;
        downloadDurationMs += r.durationMs;
      }
    } catch {}
  }
  const downloadMBps = downloadDurationMs > 0 ? (downloadBytes / (downloadDurationMs / 1000)) / 1024 / 1024 : 0;

  const uploadPayload = crypto.randomBytes(2 * 1024 * 1024);
  let uploadMBps = 0;
  let uploadBytes = 0;
  let uploadDurationMs = 0;
  for (const url of UPLOAD_URLS) {
    try {
      const r = await httpRequestBytes(url, { method: "POST", body: uploadPayload, timeoutMs: 20000, headers: { "Content-Type": "application/octet-stream", "Content-Length": String(uploadPayload.length) } });
      if (r.sentBytes > 0) {
        uploadBytes = r.sentBytes;
        uploadDurationMs = r.durationMs;
        uploadMBps = uploadDurationMs > 0 ? (uploadBytes / (uploadDurationMs / 1000)) / 1024 / 1024 : 0;
        break;
      }
    } catch {}
  }
  if (uploadMBps === 0 && uploadDurationMs > 0) {
    uploadMBps = (uploadPayload.length / (uploadDurationMs / 1000)) / 1024 / 1024;
  }

  let publicIpInfo = { ip: "", isp: "", location: "" };
  try {
    const ipProviders = [
      async () => { const r = await new Promise((resolve, reject) => { httpsMod.get("https://ipapi.co/json/", { timeout: 5000 }, (res) => { let b = ""; res.on("data", c => b += c); res.on("end", () => { try { const d = JSON.parse(b); resolve({ ip: d.ip || "", isp: d.org || "", location: [d.city, d.region, d.country_name].filter(Boolean).join(", ") }); } catch(e) { reject(e); } }); }).on("error", reject); }); return r; },
      async () => { const r = await new Promise((resolve, reject) => { httpsMod.get("https://ipwho.is/", { timeout: 5000 }, (res) => { let b = ""; res.on("data", c => b += c); res.on("end", () => { try { const d = JSON.parse(b); resolve({ ip: d.ip || "", isp: d.connection?.isp || "", location: [d.city, d.region, d.country].filter(Boolean).join(", ") }); } catch(e) { reject(e); } }); }).on("error", reject); }); return r; },
      async () => { const r = await new Promise((resolve, reject) => { httpsMod.get("https://api.ipify.org?format=json", { timeout: 5000 }, (res) => { let b = ""; res.on("data", c => b += c); res.on("end", () => { try { const d = JSON.parse(b); resolve({ ip: d.ip || "", isp: "", location: "" }); } catch(e) { reject(e); } }); }).on("error", reject); }); return r; }
    ];
    for (const provider of ipProviders) {
      try { publicIpInfo = await provider(); if (publicIpInfo.ip) break; } catch {}
    }
  } catch {}

  return {
    ok: downloadBytes > 0 || uploadMBps > 0,
    localIp: localIp || "-",
    lanIp: localIp,
    publicIp: publicIpInfo.ip || "-",
    isp: publicIpInfo.isp || "-",
    location: publicIpInfo.location || "",
    bandwidthMBps: Math.round(downloadMBps * 100) / 100,
    bandwidthMbps: Math.round(downloadMBps * 8 * 100) / 100,
    downloadMBps: Math.round(downloadMBps * 100) / 100,
    downloadMbps: Math.round(downloadMBps * 8 * 100) / 100,
    uploadMBps: Math.round(uploadMBps * 100) / 100,
    uploadMbps: Math.round(uploadMBps * 8 * 100) / 100,
    durationMs: Date.now() - startedAt,
    sampledAt: toLocalISOString(),
    source: "Server-side speed test"
  };
}

async function queryIpGeoImpl(payload) {
  const input = String(payload.ip || "").trim();
  function isValidIpv4(v) { const p = String(v || "").trim().split("."); return p.length === 4 && p.every(s => /^\d+$/.test(s) && Number(s) >= 0 && Number(s) <= 255); }
  if (input && !isValidIpv4(input)) return { ok: false, input, message: "请输入合法的 IPv4 地址。" };

  function httpsJson(url) {
    const https = require("node:https");
    return new Promise((resolve, reject) => {
      https.get(url, { timeout: 9000, headers: { "User-Agent": "AutoWin-Studio-Server/1.0" } }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
      }).on("timeout", function () { this.destroy(new Error("Timeout")); }).on("error", reject);
    });
  }

  const providers = [
    async () => { const d = await httpsJson(`https://ipapi.co/${input ? input + "/" : ""}json/`); if (d?.error) throw new Error(d.reason); return normalizeGeo("ipapi.co", d, input); },
    async () => { const d = await httpsJson(`https://ipwho.is/${encodeURIComponent(input)}`); if (d?.success === false) throw new Error(d.message); return normalizeGeo("ipwho.is", d, input); },
    async () => { const d = await httpsJson(`https://ipinfo.io/${input ? encodeURIComponent(input) + "/" : ""}json`); if (d?.error?.message) throw new Error(d.error.message); return normalizeGeo("ipinfo.io", d, input); }
  ];
  for (const provider of providers) {
    try { const r = await provider(); if (r.ip) return { ...r, message: input ? `查询 ${r.ip} 成功` : `自动检测公网 IP 成功：${r.ip}` }; } catch {}
  }
  return { ok: false, input, ip: input || "", message: "IP 归属地查询失败，请稍后重试。" };
}

function normalizeGeo(source, data, inputIp) {
  const locText = String(data.loc || "").trim();
  const [locLat, locLon] = locText.split(",");
  const timezone = data.timezone?.id || data.timezone || data.time_zone || "";
  const lat = Number(data.latitude ?? data.lat ?? locLat) || null;
  const lon = Number(data.longitude ?? data.lon ?? locLon) || null;
  return {
    ok: true, source, input: inputIp || "",
    ip: String(data.ip || data.query || inputIp || "").trim(),
    country: data.country_name || data.country || "",
    countryCode: String(data.country_code || data.countryCode || "").toUpperCase(),
    region: data.region || data.region_name || "",
    city: data.city || "",
    timezone,
    isp: String(data.connection?.isp || data.isp || "").trim(),
    org: String(data.connection?.org || data.org || "").trim(),
    latitude: lat, longitude: lon,
    location: [data.country_name || data.country, data.region || data.region_name, data.city].filter(Boolean).join(" / ")
  };
}

async function getWeatherImpl() {
  const https = require("node:https");
  function httpsJson(url) {
    return new Promise((resolve, reject) => {
      https.get(url, { timeout: 8000, headers: { "User-Agent": "AutoWin-Studio-Server/1.0" } }, (res) => {
        let body = ""; res.setEncoding("utf8"); res.on("data", c => { body += c; });
        res.on("end", () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
      }).on("timeout", function () { this.destroy(new Error("Timeout")); }).on("error", reject);
    });
  }
  try {
    const location = await httpsJson("https://ipapi.co/json/");
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error("Location unavailable.");
    const forecast = await httpsJson(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`);
    const current = forecast.current || {};
    const weatherMap = { 0: "晴", 1: "晴间多云", 2: "局部多云", 3: "阴", 45: "雾", 51: "小毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨", 71: "小雪", 73: "中雪", 75: "大雪", 80: "阵雨", 95: "雷暴" };
    return { ok: true, city: location.city || "当前位置", country: location.country_name || "", latitude, longitude, temperature: current.temperature_2m, humidity: current.relative_humidity_2m, windSpeed: current.wind_speed_10m, weatherCode: current.weather_code, summary: weatherMap[current.weather_code] || "实时天气", updatedAt: current.time || toLocalISOString() };
  } catch (err) {
    return { ok: false, city: "自动定位", summary: "天气不可用", temperature: "", message: err.message };
  }
}

  async function runSmartSpeedTestDirect(payload) {
    const base = await runSpeedTestImpl();
    let latencyMs = null, jitterMs = null;
    try {
      const dns = require("node:dns").promises;
      const host = "www.baidu.com";
      const times = [];
      for (let i = 0; i < 3; i++) { const s = Date.now(); await dns.resolve4(host); times.push(Date.now() - s); }
      const valid = times.filter(t => t >= 0);
      latencyMs = valid.length ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length) : null;
      if (times.length >= 2) {
        const diffs = []; for (let i = 1; i < times.length; i++) { if (times[i] >= 0 && times[i-1] >= 0) diffs.push(Math.abs(times[i] - times[i-1])); }
        jitterMs = diffs.length ? Math.round(diffs.reduce((a,b) => a+b, 0) / diffs.length * 10) / 10 : null;
      }
    } catch {}
    return { ...base, latencyMs, jitterMs, phase: "done", node: (payload && payload.node) || "auto" };
  }

  async function runDiagnosisDirect() {
    const net = require("node:net");
    const dnsPromises = require("node:dns").promises;
    const httpMod = require("node:http");
    const targets = [
      { name: "百度", host: "www.baidu.com" },
      { name: "腾讯", host: "www.qq.com" },
      { name: "阿里云", host: "www.aliyun.com" },
      { name: "GitHub", host: "github.com" },
      { name: "Google DNS", host: "8.8.8.8" },
      { name: "Cloudflare", host: "1.1.1.1" },
      { name: "Bing", host: "www.bing.com" },
      { name: "淘宝", host: "www.taobao.com" }
    ];
    function probeTarget(host, timeoutMs) {
      return new Promise(function(resolve) {
        var isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
        var start = Date.now();
        if (isIP) {
          var s = net.createConnection({ host: host, port: 80, timeout: timeoutMs || 5000 }, function() { resolve({ latency: Date.now() - start, loss: 0 }); s.destroy(); });
          s.on("error", function() { resolve({ latency: null, loss: 100 }); });
          s.on("timeout", function() { s.destroy(); resolve({ latency: null, loss: 100 }); });
        } else {
          dnsPromises.resolve4(host).then(function() {
            var s2 = net.createConnection({ host: host, port: 443, timeout: Math.max((timeoutMs || 5000) - (Date.now() - start), 2000) }, function() { resolve({ latency: Date.now() - start, loss: 0 }); s2.destroy(); });
            s2.on("error", function() { resolve({ latency: null, loss: 100 }); });
            s2.on("timeout", function() { s2.destroy(); resolve({ latency: null, loss: 100 }); });
          }).catch(function() { resolve({ latency: null, loss: 100 }); });
        }
      });
    }
    try {
      var rawResults = await Promise.all(targets.map(function(t) { return probeTarget(t.host); }));
      var mapped = rawResults.map(function(r, i) {
        return Object.assign({}, targets[i], { ok: r.latency != null && r.loss === 0, latencyMs: r.latency, lossPercent: r.loss || 0 });
      });
      var passed = mapped.filter(function(r) { return r.ok; }).length;
      var score = Math.round((passed / mapped.length) * 100);
      var issues = [];
      if (passed < mapped.length) issues.push(mapped.length - passed + "个目标站点不可达，网络连接可能存在问题");
      var validLatencies = mapped.filter(function(r) { return r.latencyMs != null; });
      if (validLatencies.length > 0) {
        var avgLatency = validLatencies.reduce(function(s, r) { return s + r.latencyMs; }, 0) / validLatencies.length;
        if (avgLatency > 200) issues.push("平均延迟偏高 (" + avgLatency.toFixed(0) + "ms)，可能存在网络拥堵");
      }
      return { ok: true, score: score, results: mapped, issues: issues, sampledAt: toLocalISOString() };
    } catch (err) {
      return { ok: false, score: 0, message: err.message };
    }
  }

  async function runWhoisDirect(payload) {
    var domain = String(payload.domain || "").trim().replace(/^https?:\/\//, "").split("/")[0];
    if (!domain) return { ok: false, message: "请输入域名" };
    try {
      var https = require("node:https");
      var result = await new Promise(function(resolve, reject) {
        var url = "https://whois.freeaiapi.com/?d=" + encodeURIComponent(domain);
        https.get(url, { timeout: 12000 }, function(res) {
          if (res.statusCode < 200 || res.statusCode >= 300) { res.resume(); reject(new Error("HTTP " + res.statusCode)); return; }
          var body = "";
          res.on("data", function(c) { body += c; });
          res.on("end", function() { try { resolve(JSON.parse(body)); } catch(e) { reject(e); } });
        }).on("error", reject).on("timeout", function() { this.destroy(); reject(new Error("WHOIS查询超时")); });
      });
      if (result.code === 200 && result.data) {
        var d = result.data;
        return {
          ok: true, domainName: d.domain || domain,
          registrar: d.registrar || d.registrant_organization || "",
          registrantOrg: d.registrant_organization || "",
          creationDate: d.creation_date || d.created || "",
          expirationDate: d.expiration_date || d.expired || "",
          updatedDate: d.updated_date || d.changed || "",
          nameServers: d.name_servers || d.ns || [],
          statusCodes: d.status || [],
          registrarWhoisServer: d.whois_server || d.registrar_whois || "",
          privacyProtected: Boolean(d.privacy_protected || d.redacted_for_privacy),
          daysUntilExpiry: d.expiration_date ? Math.max(0, Math.ceil((new Date(d.expiration_date) - Date.now()) / 86400000)) : null
        };
      }
      return { ok: false, message: (result.msg || result.message || "查询失败") };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

module.exports = { createApiRouter };
