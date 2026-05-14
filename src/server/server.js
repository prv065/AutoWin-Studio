const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");

const app = express();
const PORT = Number(process.env.AUTOWIN_PORT) || 8680;
const DATA_DIR = process.env.AUTOWIN_DATA_DIR || path.join(__dirname, "..", "..", "data");
const RENDERER_DIR = path.resolve(__dirname, "..", "renderer");

app.use(cors());
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function log(level, message) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${level}] ${message}\n`;
  const logFile = path.join(DATA_DIR, "server.log");
  try {
    fs.appendFileSync(logFile, line, "utf8");
  } catch {}
  if (level === "ERROR") console.error(line.trim());
  else console.log(line.trim());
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
  return path.join(DATA_DIR, "server.log");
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
app.use("/api", createApiRouter({ dataDir: DATA_DIR, loadSettings, saveSettings, logsPath, log, loadVersionInfo }));
app.use("/api/monitoring", createMonitoringRouter({ log }));

// Start server
ensureDataDir();
app.listen(PORT, "0.0.0.0", () => {
  log("INFO", `AutoWin Studio Server started on http://0.0.0.0:${PORT}`);
  log("INFO", `Data directory: ${DATA_DIR}`);
  log("INFO", `Renderer directory: ${RENDERER_DIR}`);
  log("INFO", `Platform: ${os.type()} ${os.release()} ${os.arch()}`);
});
