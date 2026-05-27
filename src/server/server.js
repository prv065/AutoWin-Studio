const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const app = express();
const PORT = Number(process.env.AUTOWIN_PORT) || 8680;
const DATA_DIR = process.env.AUTOWIN_DATA_DIR || path.join(__dirname, "..", "..", "data");
const RENDERER_DIR = path.resolve(__dirname, "..", "renderer");

app.use(cors());
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(accessLogMiddleware);

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(path.join(DATA_DIR, "logs"), { recursive: true });
}

const ACCESS_LOG_PATH = path.join(DATA_DIR, "logs", "access.log");
const MAX_ACCESS_LOG_SIZE = 50 * 1024 * 1024;

function rotateLogIfNeeded(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size > MAX_ACCESS_LOG_SIZE) {
      const ts = toLocalISOString().replace(/[:.]/g, "-");
      const backupPath = filePath.replace(/\.log$/, `.${ts}.log`);
      fs.renameSync(filePath, backupPath);
      const files = fs.readdirSync(path.dirname(filePath))
        .filter(f => f.startsWith(path.basename(filePath, ".log") + ".") && f.endsWith(".log"))
        .sort()
        .reverse();
      for (let i = 5; i < files.length; i++) {
        try { fs.unlinkSync(path.join(path.dirname(filePath), files[i])); } catch {}
      }
    }
  } catch {}
}

function log(level, message) {
  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${String(now.getMilliseconds()).padStart(3, "0")}`;
  const line = `[${timestamp}] [${level}] ${message}\n`;
  const logFile = path.join(DATA_DIR, "logs", "server.log");
  try {
    fs.appendFileSync(logFile, line, "utf8");
  } catch {}
  if (level === "ERROR") console.error(line.trim());
  else console.log(line.trim());
}

function sanitizeForLog(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const sensitiveKeys = ["password", "passwd", "secret", "token", "key", "authorization", "cookie"];
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (sensitiveKeys.some(sk => k.toLowerCase().includes(sk))) {
      result[k] = "***REDACTED***";
    } else if (typeof v === "object" && v !== null) {
      result[k] = sanitizeForLog(v);
    } else {
      result[k] = v;
    }
  }
  return result;
}

function getClientIp(req) {
  return req.headers["x-forwarded-for"]
    ? req.headers["x-forwarded-for"].split(",")[0].trim()
    : req.headers["x-real-ip"]
      ? req.headers["x-real-ip"].trim()
      : req.socket.remoteAddress || "unknown";
}

function logAccess(req, res, startTime) {
  try {
    const duration = Date.now() - startTime;
    const ip = getClientIp(req);
    const method = req.method;
    const url = req.originalUrl || req.url;
    const statusCode = res.statusCode;
    const userAgent = req.headers["user-agent"] || "-";
    const referer = req.headers["referer"] || "-";
    const queryStr = Object.keys(req.query || {}).length > 0
      ? JSON.stringify(sanitizeForLog(req.query))
      : "-";
    let bodySummary = "-";
    if (req.body && ["POST", "PUT", "PATCH"].includes(method)) {
      const sanitized = sanitizeForLog(req.body);
      const bodyStr = JSON.stringify(sanitized);
      bodySummary = bodyStr.length > 500 ? bodyStr.slice(0, 500) + "...[truncated]" : bodyStr;
    }

    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const localTs = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const logLine = JSON.stringify({
      ts: localTs,
      ip,
      method,
      path: url.split("?")[0],
      query: queryStr,
      statusCode,
      durationMs: duration,
      userAgent,
      referer,
      body: bodySummary
    }) + "\n";

    rotateLogIfNeeded(ACCESS_LOG_PATH);
    fs.appendFileSync(ACCESS_LOG_PATH, logLine, "utf8");

    if (statusCode >= 400) {
      log("WARN", `${method} ${url} ${ip} -> ${statusCode} (${duration}ms)`);
    }
  } catch {}
}

function accessLogMiddleware(req, res, next) {
  const start = Date.now();
  const originalEnd = res.end.bind(res);
  res.end = function (...args) {
    logAccess(req, res, start);
    return originalEnd.apply(this, args);
  };
  next();
}

function settingsPath() {
  return path.join(DATA_DIR, "settings.json");
}

function loadSettings() {
  try {
    return JSON.parse(fs.readFileSync(settingsPath(), "utf8"));
  } catch {
    return { language: "zh", theme: "system", license: {} };
  }
}

function loadVersionInfo() {
  const candidates = [
    path.join(__dirname, "..", "..", "version.txt"),
    path.join(__dirname, "..", "..", "..", "version.txt"),
    path.resolve("/opt/autowin-server/version.txt"),
  ];
  for (const fp of candidates) {
    try {
      if (fs.existsSync(fp)) {
        const content = fs.readFileSync(fp, "utf8").trim();
        const info = {};
        for (const line of content.split("\n")) {
          const idx = line.indexOf("=");
          if (idx > 0) info[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
        return info;
      }
    } catch {}
  }
  return {};
}

function saveSettings(settings) {
  ensureDataDir();
  fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), "utf8");
}

function logsPath() {
  return path.join(DATA_DIR, "logs", "server.log");
}

function accessLogPath() {
  return path.join(DATA_DIR, "logs", "access.log");
}

function patchIndexHtml(html) {
  let body = String(html || "");
  if (!body.includes('src="/web-bridge.js"')) {
    body = body.replace(
      "</head>",
      '<link rel="icon" href="/favicon.ico" />\n<script src="/web-bridge.js"></script>\n</head>'
    );
  }
  body = body.replace(/<title>.*?<\/title>/, "<title>AutoWin Studio</title>");
  body = body.replace(/<webview[^>]*>[\s\S]*?<\/webview>/gi, '<div id="webviewFallback" style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-secondary);font-size:14px;">Web 版不支持内嵌浏览器，请使用外部浏览器按钮</div>');
  body = body.replace(/<option[^>]*value="ie"[^>]*>.*?<\/option>/gi, "");
  return body;
}
function htmlMiddleware(req, res, next) {
  const originalSend = res.send.bind(res);
  res.send = function (body) {
    if (typeof body === "string" && body.includes("<!DOCTYPE") && (req.path === "/index.html" || req.path === "/")) {
      body = patchIndexHtml(body);
      res.set("Content-Type", "text/html; charset=utf-8");
    }
    return originalSend(body);
  };
  next();
}

// Static files with HTML injection
app.use(htmlMiddleware);
app.use(express.static(RENDERER_DIR, { index: false }));
app.use("/web-bridge.js", express.static(path.join(__dirname, "web-bridge.js")));

// Serve favicon from logo-redesign directory
const faviconPaths = [
  path.resolve(__dirname, "..", "..", "logo-redesign", "app-icon-box-only-light-hollow-v2-32.png"),
  path.resolve(__dirname, "..", "..", "logo-redesign", "app-icon-box-only-light-hollow-v2-48.png"),
  path.resolve(__dirname, "..", "..", "app-icon.ico"),
];
for (const fp of faviconPaths) {
  if (fs.existsSync(fp)) {
    app.use("/favicon.ico", express.static(fp));
    break;
  }
}

// Serve patched index.html for root and index path
app.get(["/", "/index.html"], (req, res) => {
  try {
    const indexFile = path.join(RENDERER_DIR, "index.html");
    const html = fs.readFileSync(indexFile, "utf8");
    res.type("html").send(patchIndexHtml(html));
  } catch (error) {
    log("ERROR", `Failed to serve index.html: ${error.message}`);
    res.status(500).send("Internal Server Error");
  }
});

// API routes
const { createApiRouter } = require("./routes/api");
const { createAuthMiddleware, createAuthRouter } = require("./routes/auth");
const { createMonitoringRouter } = require("./routes/monitoring");

const authMiddleware = createAuthMiddleware({ dataDir: DATA_DIR, loadSettings, saveSettings, log });
app.use("/api/license", createAuthRouter({ dataDir: DATA_DIR, loadSettings, saveSettings, log }));
app.use("/api", authMiddleware);
app.use("/api", createApiRouter({ dataDir: DATA_DIR, loadSettings, saveSettings, logsPath, accessLogPath, log, loadVersionInfo }));
app.use("/api/monitoring", createMonitoringRouter({ log }));

// Start server
ensureDataDir();
app.listen(PORT, "0.0.0.0", () => {
  log("INFO", `AutoWin Studio Server started on http://0.0.0.0:${PORT}`);
  log("INFO", `Data directory: ${DATA_DIR}`);
  log("INFO", `Renderer directory: ${RENDERER_DIR}`);
  log("INFO", `Platform: ${os.type()} ${os.release()} ${os.arch()}`);
});
