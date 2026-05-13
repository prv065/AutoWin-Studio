/**
 * Web 端可视化打包平台路由
 * 提供 Electron 桌面包和 Web 服务器包的远程构建、SSE 日志流和产物下载
 */

const express = require("express");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const crypto = require("node:crypto");
const { execSync, spawn } = require("node:child_process");

function createPackagerRouter({ dataDir, loadSettings, loadVersionInfo, log, rootDir }) {
  const router = express.Router();

  const ROOT = rootDir || path.resolve(__dirname, "..", "..", "..");

  let activeBuild = null;
  const buildLogClients = new Map();
  const buildResults = new Map();

  function sendBuildEvent(buildId, payload) {
    const clients = buildLogClients.get(buildId) || [];
    for (const client of clients) {
      try { client.write(`data: ${JSON.stringify(payload)}\n\n`); } catch {}
    }
  }

  function normalizeOutputDir(rawOutput, fallback = "release") {
    const raw = String(rawOutput || "").trim();
    return path.resolve(ROOT, raw || fallback);
  }

  function isPathWithin(base, target) {
    const baseResolved = path.resolve(base);
    const targetResolved = path.resolve(target);
    const rel = path.relative(baseResolved, targetResolved);
    return rel && !rel.startsWith("..") && !path.isAbsolute(rel);
  }

  function getBranches() {
    try {
      const output = execSync("git branch --list", { cwd: ROOT, encoding: "utf8" });
      return output.split("\n").filter(line => line.trim()).map(line => line.replace(/^\*?\s+/, "").trim());
    } catch {
      return ["main"];
    }
  }

  function getCurrentBranch() {
    try {
      return execSync("git branch --show-current", { cwd: ROOT, encoding: "utf8" }).trim() || "main";
    } catch {
      return "main";
    }
  }

  function switchBranch(branch) {
    try {
      execSync(`git checkout ${branch}`, { cwd: ROOT, encoding: "utf8", stdio: "pipe" });
      return true;
    } catch {
      return false;
    }
  }

  function hasUncommittedChanges() {
    try {
      const output = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" });
      return output.trim().length > 0;
    } catch {
      return false;
    }
  }

  function findOutputFiles(outputDir, config) {
    if (!fs.existsSync(outputDir)) return [];
    const productName = String(config.productName || "").trim();
    const version = String(config.version || "").trim();
    const platform = config.platform || "win";
    const targets = config.targets || [];

    const targetExts = new Set();
    const targetSuffixes = new Set();
    if (platform === "linux") {
      if (targets.includes("AppImage")) targetExts.add(".appimage");
      if (targets.includes("deb")) targetExts.add(".deb");
    } else {
      targetExts.add(".exe");
      if (targets.includes("nsis")) targetSuffixes.add("-setup.exe");
      if (targets.includes("portable")) targetSuffixes.add("-portable.exe");
    }

    return fs.readdirSync(outputDir)
      .filter(file => {
        const lower = file.toLowerCase();
        if (targetExts.size && !Array.from(targetExts).some(ext => lower.endsWith(ext))) return false;
        if (productName && version && !file.startsWith(`${productName}-${version}-`)) return false;
        if (targetSuffixes.size && !Array.from(targetSuffixes).some(suffix => lower.endsWith(suffix))) return false;
        return true;
      })
      .map(file => path.join(outputDir, file))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  }

  function findWebOutputFiles(outputDir, config) {
    if (!fs.existsSync(outputDir)) return [];
    const productName = String(config.productName || "").trim().toLowerCase();
    const version = String(config.version || "").trim();

    return fs.readdirSync(outputDir)
      .filter((f) => {
        if (!f.endsWith(".tar.gz")) return false;
        if (productName && version) {
          const lower = f.toLowerCase();
          const prefix = `${productName}-${version}-linux-x64`;
          return lower.startsWith(prefix.toLowerCase());
        }
        return true;
      })
      .map((f) => path.join(outputDir, f))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  }

  router.get("/branches", (req, res) => {
    res.json({
      branches: getBranches(),
      current: getCurrentBranch(),
      hasChanges: hasUncommittedChanges()
    });
  });

  router.get("/defaults", (req, res) => {
    const versionInfo = loadVersionInfo();
    let pkgVersion = "1.1.1";
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
      pkgVersion = pkg.version || pkgVersion;
    } catch {}

    res.json({
      productName: "AutoWin Studio",
      appId: "com.autowin.studio",
      version: versionInfo.version || pkgVersion,
      platform: os.platform() === "linux" ? "linux" : "win",
      output: "release"
    });
  });

  router.get("/status", (req, res) => {
    if (!activeBuild) {
      return res.json({ idle: true });
    }
    res.json({
      idle: false,
      id: activeBuild.id,
      type: activeBuild.type,
      config: activeBuild.config,
      startTime: activeBuild.startTime,
      elapsedMs: Date.now() - activeBuild.startTime
    });
  });

  router.get("/build/:buildId/events", (req, res) => {
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive"
    });
    res.write(": keepalive\n\n");

    const buildId = req.params.buildId;
    if (!buildId) { res.end(); return; }

    if (!buildLogClients.has(buildId)) {
      buildLogClients.set(buildId, []);
    }
    buildLogClients.get(buildId).push(res);

    const heartbeat = setInterval(() => {
      try { res.write(": keepalive\n\n"); } catch {}
    }, 15000);

    const cached = buildResults.get(buildId);
    if (cached) {
      res.write(`data: ${JSON.stringify(cached)}\n\n`);
    }

    req.on("close", () => {
      clearInterval(heartbeat);
      const clients = buildLogClients.get(buildId);
      if (clients) {
        const idx = clients.indexOf(res);
        if (idx >= 0) clients.splice(idx, 1);
        if (clients.length === 0) buildLogClients.delete(buildId);
      }
    });
  });

  router.post("/build/electron", (req, res) => {
    if (activeBuild) {
      return res.json({ ok: false, message: "当前有正在进行的构建任务", activeBuild: { id: activeBuild.id, type: activeBuild.type } });
    }

    const config = req.body;
    if (!Array.isArray(config.targets) || config.targets.length === 0) {
      return res.json({ ok: false, message: "请至少选择一个输出产物" });
    }

    const originalBranch = getCurrentBranch();

    if (config.branch && config.branch !== originalBranch) {
      if (hasUncommittedChanges()) {
        return res.json({ ok: false, message: "当前有未提交的更改，请先提交或暂存后再切换分支打包" });
      }
      if (!switchBranch(config.branch)) {
        return res.json({ ok: false, message: `无法切换到分支 ${config.branch}` });
      }
    }

    const buildId = crypto.randomUUID();
    activeBuild = {
      id: buildId,
      type: "electron",
      config,
      startTime: Date.now(),
      child: null,
      originalBranch,
      branchedSwitched: config.branch && config.branch !== originalBranch
    };

    const options = {
      productName: config.productName || "AutoWin Studio",
      appId: config.appId || "com.autowin.studio",
      version: config.version || "1.1.1",
      platform: config.platform || "win",
      targets: config.targets,
      icon: config.icon || "app-icon.ico",
      output: config.output || "release",
      skipPython: Boolean(config.skipPython),
      refreshPython: Boolean(config.refreshPython)
    };

    log("INFO", `[Packager] Electron build started: ${buildId}, config: ${JSON.stringify(options)}`);

    const nodePath = process.env.NODE || "node";
    const runnerPath = path.join(ROOT, "build", "package-runner.js");
    const env = {
      ...process.env,
      ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://npmmirror.com/mirrors/electron/",
      ELECTRON_BUILDER_BINARIES_MIRROR: process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://npmmirror.com/mirrors/electron-builder-binaries/"
    };

    const child = spawn(nodePath, [runnerPath, JSON.stringify(options)], {
      cwd: ROOT,
      env,
      shell: process.platform === "win32",
      windowsHide: true
    });

    activeBuild.child = child;

    child.stdout.on("data", (chunk) => {
      const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
      for (const line of lines) sendBuildEvent(buildId, { type: "log", text: line });
    });

    child.stderr.on("data", (chunk) => {
      const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
      for (const line of lines) sendBuildEvent(buildId, { type: "log", text: `[stderr] ${line}`, stderr: true });
    });

    child.on("close", (code) => {
      const outputDir = normalizeOutputDir(options.output || "release");
      let files = [];

      if (code === 0) {
        files = findOutputFiles(outputDir, options);
        const result = { type: "complete", ok: true, buildId, outputDir, files };
        sendBuildEvent(buildId, result);
        buildResults.set(buildId, result);
        log("INFO", `[Packager] Electron build completed: ${buildId}, files: ${files.join(", ")}`);
      } else {
        const result = { type: "error", message: `构建进程退出码: ${code}` };
        sendBuildEvent(buildId, result);
        buildResults.set(buildId, result);
        log("ERROR", `[Packager] Electron build failed: ${buildId}, exit code: ${code}`);
      }

      if (activeBuild && activeBuild.branchedSwitched) {
        switchBranch(originalBranch);
      }

      activeBuild = null;
      setTimeout(() => {
        buildResults.delete(buildId);
        const clients = buildLogClients.get(buildId);
        if (clients) {
          for (const c of clients) { try { c.end(); } catch {} }
          buildLogClients.delete(buildId);
        }
      }, 30000);
    });

    child.on("error", (err) => {
      const result = { type: "error", message: `启动构建进程失败: ${err.message}` };
      sendBuildEvent(buildId, result);
      buildResults.set(buildId, result);
      if (activeBuild && activeBuild.branchedSwitched) {
        switchBranch(originalBranch);
      }
      activeBuild = null;
    });

    res.json({ ok: true, buildId });
  });

  router.post("/build/web", (req, res) => {
    if (activeBuild) {
      return res.json({ ok: false, message: "当前有正在进行的构建任务", activeBuild: { id: activeBuild.id, type: activeBuild.type } });
    }

    const config = req.body || {};
    const buildId = crypto.randomUUID();

    activeBuild = {
      id: buildId,
      type: "web",
      config,
      startTime: Date.now(),
      child: null,
      originalBranch: null,
      branchedSwitched: false
    };

    const options = {
      version: config.version || "1.1.1",
      productName: config.productName || "autowin-studio-server",
      output: config.output || "release"
    };

    log("INFO", `[Packager] Web build started: ${buildId}, config: ${JSON.stringify(options)}`);

    const nodePath = process.env.NODE || "node";
    const runnerPath = path.join(ROOT, "build", "package-web-runner.js");

    const child = spawn(nodePath, [runnerPath, JSON.stringify(options)], {
      cwd: ROOT,
      env: { ...process.env },
      shell: process.platform === "win32",
      windowsHide: true
    });

    activeBuild.child = child;

    child.stdout.on("data", (chunk) => {
      const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
      for (const line of lines) sendBuildEvent(buildId, { type: "log", text: line });
    });

    child.stderr.on("data", (chunk) => {
      const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
      for (const line of lines) sendBuildEvent(buildId, { type: "log", text: `[stderr] ${line}`, stderr: true });
    });

    child.on("close", (code) => {
      const outputDir = normalizeOutputDir(options.output || "release");
      let files = [];

      if (code === 0) {
        files = findWebOutputFiles(outputDir, options);
        const result = { type: "complete", ok: true, buildId, outputDir, files };
        sendBuildEvent(buildId, result);
        buildResults.set(buildId, result);
        log("INFO", `[Packager] Web build completed: ${buildId}, files: ${files.join(", ")}`);
      } else {
        const result = { type: "error", message: `Web 打包进程退出码: ${code}` };
        sendBuildEvent(buildId, result);
        buildResults.set(buildId, result);
        log("ERROR", `[Packager] Web build failed: ${buildId}, exit code: ${code}`);
      }

      activeBuild = null;
      setTimeout(() => {
        buildResults.delete(buildId);
        const clients = buildLogClients.get(buildId);
        if (clients) {
          for (const c of clients) { try { c.end(); } catch {} }
          buildLogClients.delete(buildId);
        }
      }, 30000);
    });

    child.on("error", (err) => {
      const result = { type: "error", message: `启动 Web 打包进程失败: ${err.message}` };
      sendBuildEvent(buildId, result);
      buildResults.set(buildId, result);
      activeBuild = null;
    });

    res.json({ ok: true, buildId });
  });

  router.post("/build/:buildId/cancel", (req, res) => {
    const buildId = req.params.buildId;
    if (!activeBuild || activeBuild.id !== buildId) {
      return res.json({ ok: false, message: "无匹配的构建任务" });
    }

    try {
      activeBuild.child.kill("SIGTERM");
    } catch {}

    if (activeBuild.branchedSwitched && activeBuild.originalBranch) {
      switchBranch(activeBuild.originalBranch);
    }

    sendBuildEvent(buildId, { type: "error", message: "构建已被用户取消" });
    log("INFO", `[Packager] Build cancelled: ${buildId}`);
    activeBuild = null;

    res.json({ ok: true });
  });

  router.get("/artifacts/:filename", (req, res) => {
    const requestedOutput = req.query.output;
    const outputDir = normalizeOutputDir(requestedOutput || "release");
    const filename = req.params.filename;
    const filePath = path.resolve(outputDir, filename);

    if (!isPathWithin(outputDir, filePath)) {
      return res.status(403).json({ ok: false, message: "非法路径" });
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return res.status(404).json({ ok: false, message: "文件不存在" });
    }
    res.download(filePath);
  });

  return router;
}

module.exports = { createPackagerRouter };
