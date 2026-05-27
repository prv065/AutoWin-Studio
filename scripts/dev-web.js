const { spawn, execSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT_DIR, ".dev-data");
const SERVER_FILE = path.join(ROOT_DIR, "src", "server", "server.js");
const PORT = process.env.AUTOWIN_PORT || 8680;

function log(level, message) {
  const colors = { INFO: "\x1b[36m", WARN: "\x1b[33m", ERROR: "\x1b[31m", SUCCESS: "\x1b[32m" };
  const reset = "\x1b[0m";
  console.log(`${colors[level] || ""}[${level}]${reset} ${message}`);
}

function ensureDevDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(path.join(DATA_DIR, "logs"), { recursive: true });
    log("INFO", `Created dev data directory: ${DATA_DIR}`);
  }
  const settingsFile = path.join(DATA_DIR, "settings.json");
  if (!fs.existsSync(settingsFile)) {
    fs.writeFileSync(settingsFile, JSON.stringify({
      license: { activated: false, key: "", activatedAt: null },
      auth: { token: "", expiresAt: null }
    }, null, 2), "utf8");
    log("INFO", "Created default settings.json");
  }
}

function injectWebEditionMarker() {
  const rendererDir = path.join(ROOT_DIR, "src", "renderer");
  const indexPath = path.join(rendererDir, "index.html");
  if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, "utf8");
    if (!html.includes("__AUTOWIN_WEB_EDITION__")) {
      html = html.replace("<script", '<script>window.__AUTOWIN_WEB_EDITION__=true;</script><script');
      fs.writeFileSync(indexPath, html, "utf8");
      log("SUCCESS", "Injected __AUTOWIN_WEB_EDITION__ marker into index.html");
    }
  }
}

function restoreIndexHtml() {
  const rendererDir = path.join(ROOT_DIR, "src", "renderer");
  const indexPath = path.join(rendererDir, "index.html");
  const backupPath = indexPath + ".backup";
  if (fs.existsSync(backupPath) && fs.existsSync(indexPath)) {
    fs.copyFileSync(backupPath, indexPath);
    fs.unlinkSync(backupPath);
    log("INFO", "Restored index.html from backup");
  } else if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, "utf8");
    if (html.includes("__AUTOWIN_WEB_EDITION__")) {
      html = html.replace('<script>window.__AUTOWIN_WEB_EDITION__=true;</script>', "");
      fs.writeFileSync(indexPath, html, "utf8");
      log("INFO", "Removed __AUTOWIN_WEB_EDITION__ marker from index.html");
    }
  }
}

function openBrowser() {
  const url = `http://localhost:${PORT}`;
  try {
    const platform = os.platform();
    if (platform === "win32") {
      execSync(`start ${url}`, { stdio: "ignore" });
    } else if (platform === "darwin") {
      execSync(`open ${url}`, { stdio: "ignore" });
    } else {
      execSync(`xdg-open ${url}`, { stdio: "ignore" });
    }
    log("SUCCESS", `Opened browser at ${url}`);
  } catch (err) {
    log("WARN", `Could not open browser automatically: ${err.message}`);
    log("INFO", `Please open manually: ${url}`);
  }
}

function main() {
  console.log("\n" + "═".repeat(60));
  console.log("  🌐 AutoWin Studio Web Development Mode");
  console.log("═".repeat(60) + "\n");

  ensureDevDataDir();
  injectWebEditionMarker();

  const env = {
    ...process.env,
    NODE_ENV: "development",
    AUTOWIN_PORT: String(PORT),
    AUTOWIN_DATA_DIR: DATA_DIR,
    AUTOWIN_DEV_MODE: "true"
  };

  log("INFO", `Port: ${PORT}`);
  log("INFO", `Data directory: ${DATA_DIR}`);
  log("INFO", `Server file: ${SERVER_FILE}`);
  log("INFO", `Platform simulation: Linux/Web (Ubuntu-like)`);
  console.log("");

  const server = spawn("node", [SERVER_FILE], {
    cwd: ROOT_DIR,
    env: env,
    stdio: "inherit"
  });

  server.on("error", (err) => {
    log("ERROR", `Failed to start server: ${err.message}`);
    restoreIndexHtml();
    process.exit(1);
  });

  server.on("exit", (code) => {
    log("INFO", `Server exited with code: ${code}`);
    restoreIndexHtml();
    process.exit(code || 0);
  });

  let serverReady = false;
  const readyCheck = setInterval(() => {
    if (serverReady) {
      clearInterval(readyCheck);
      return;
    }
    try {
      const http = require("http");
      const req = http.get(`http://localhost:${PORT}/api/app/info`, { timeout: 1000 }, (res) => {
        if (res.statusCode === 401 || res.statusCode === 200) {
          serverReady = true;
          console.log("\n");
          log("SUCCESS", "Server is ready!");
          log("INFO", `Access URL: http://localhost:${PORT}`);
          console.log("");
          console.log("  Press Ctrl+C to stop the server\n");
          openBrowser();
        }
        res.resume();
      }).on("error", () => {});
      req.setTimeout(1000, () => req.destroy());
    } catch {}
  }, 500);

  setTimeout(() => {
    if (!serverReady) {
      clearInterval(readyCheck);
      console.log("\n");
      log("WARN", "Server startup timeout, but it may still be starting...");
      log("INFO", `Please check http://localhost:${PORT} manually`);
    }
  }, 15000);

  process.on("SIGINT", () => {
    log("INFO", "\nShutting down development server...");
    server.kill("SIGTERM");
    setTimeout(() => {
      server.kill("SIGKILL");
      process.exit(0);
    }, 3000);
  });

  process.on("SIGTERM", () => {
    server.kill("SIGTERM");
  });
}

main();
