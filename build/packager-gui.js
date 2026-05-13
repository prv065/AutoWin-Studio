/**
 * AutoWin Studio 打包 GUI 工具
 * 支持 Windows / Linux / Web（Linux x64 server tar.gz）三种打包模式
 */

const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { spawn, execSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");

function normalizePlatform(platform) {
  if (platform === "linux") return "linux";
  if (platform === "web") return "web";
  return "win";
}

function getPlatformRuntimeRequirement(platform) {
  if (platform === "linux") {
    return {
      ok: process.platform === "linux",
      message: "Linux 包请在 Linux/Ubuntu 环境执行打包。"
    };
  }
  if (platform === "web") {
    return {
      ok: process.platform === "win32" || process.platform === "linux",
      message: "Web 包可在 Windows 或 Linux/Ubuntu 上执行打包。"
    };
  }
  return {
    ok: process.platform === "win32",
    message: "Windows 包请在 Windows 环境执行打包。"
  };
}

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 750,
    resizable: true,
    title: "AutoWin Studio 打包工具",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(ROOT, "app-icon.ico")
  });

  win.loadFile(path.join(__dirname, "packager-gui.html"));
}

function getBranches() {
  try {
    const output = execSync("git branch --list", { cwd: ROOT, encoding: "utf8" });
    return output
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => line.replace(/^\*?\s+/, "").trim());
  } catch {
    return ["main"];
  }
}

function getCurrentBranch() {
  try {
    const output = execSync("git branch --show-current", { cwd: ROOT, encoding: "utf8" });
    return output.trim() || "main";
  } catch {
    return "main";
  }
}

function switchBranch(branch) {
  try {
    execSync(`git checkout ${branch}`, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: "pipe"
    });
    return true;
  } catch (err) {
    console.error("分支切换失败:", err.message);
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

function runPackagerAsync(options, onProgress) {
  return new Promise((resolve, reject) => {
    const script = options.platform === "web"
      ? path.join(__dirname, "package-web-runner.js")
      : path.join(__dirname, "package-runner.js");
    const args = [script, JSON.stringify(options)];
    const nodePath = process.env.npm_node_execpath || process.env.NODE || "node";
    let output = "";

    const env = {
      ...process.env,
      ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://npmmirror.com/mirrors/electron/",
      ELECTRON_BUILDER_BINARIES_MIRROR:
        process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://npmmirror.com/mirrors/electron-builder-binaries/"
    };

    const child = spawn(nodePath, args, {
      cwd: ROOT,
      env,
      shell: false,
      windowsHide: true
    });

    child.stdout.on("data", (data) => {
      const text = data.toString();
      output += text;
      if (text.trim()) onProgress(text.trimEnd());
    });

    child.stderr.on("data", (data) => {
      const text = data.toString();
      output += text;
      if (text.trim()) onProgress(`[stderr] ${text.trimEnd()}`);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      const detail = output.trim();
      const err = new Error(detail ? `打包进程退出码: ${code}\n\n${detail}` : `打包进程退出码: ${code}`);
      err.output = output;
      reject(err);
    });

    child.on("error", (err) => reject(err));
  });
}

async function revealOutputFolder(outputDir, outputFiles, preferSetup, onProgress) {
  if (!fs.existsSync(outputDir)) return { ok: false, error: "输出目录不存在" };

  const setupFile = preferSetup ? outputFiles.find((file) => /setup/i.test(path.basename(file))) : null;
  const targetFile = setupFile || outputFiles[0];

  try {
    if (targetFile && fs.existsSync(targetFile)) {
      shell.showItemInFolder(targetFile);
      onProgress?.(`已打开产物所在目录: ${outputDir}`);
      return { ok: true, path: outputDir };
    }

    const error = await shell.openPath(outputDir);
    if (error) {
      onProgress?.(`打开输出目录失败: ${error}`);
      return { ok: false, error };
    }
    onProgress?.(`已打开输出目录: ${outputDir}`);
    return { ok: true, path: outputDir };
  } catch (err) {
    onProgress?.(`打开输出目录失败: ${err.message}`);
    return { ok: false, error: err.message };
  }
}

function findCurrentOutputFiles(outputDir, config) {
  if (!fs.existsSync(outputDir)) return [];

  const platform = normalizePlatform(config.platform);
  const productName = String(config.productName || "").trim();
  const version = String(config.version || "").trim();
  const targetSuffixes = new Set();
  const targetExts = new Set();

  if (platform === "linux") {
    if (config.targets?.includes("AppImage")) targetExts.add(".appimage");
    if (config.targets?.includes("deb")) targetExts.add(".deb");
  } else if (platform === "web") {
    targetExts.add(".tar.gz");
  } else {
    targetExts.add(".exe");
    if (config.targets?.includes("nsis")) targetSuffixes.add("-setup.exe");
    if (config.targets?.includes("portable")) targetSuffixes.add("-portable.exe");
  }

  return fs.readdirSync(outputDir)
    .filter((file) => {
      const lower = file.toLowerCase();
      if (targetExts.size > 0 && !Array.from(targetExts).some((ext) => lower.endsWith(ext))) return false;
      if (productName && version && !file.startsWith(`${productName}-${version}-`)) return false;
      if (targetSuffixes.size > 0 && !Array.from(targetSuffixes).some((suffix) => lower.endsWith(suffix))) return false;
      return true;
    })
    .map((file) => path.join(outputDir, file))
    .sort((left, right) => fs.statSync(right).mtimeMs - fs.statSync(left).mtimeMs);
}

ipcMain.handle("get-branches", () => ({
  branches: getBranches(),
  current: getCurrentBranch(),
  hasChanges: hasUncommittedChanges()
}));

ipcMain.handle("select-output-dir", async (event, currentPath) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const defaultPath = currentPath ? path.resolve(ROOT, currentPath) : path.join(ROOT, "release");
  const result = await dialog.showOpenDialog(win, {
    title: "选择输出目录",
    defaultPath,
    properties: ["openDirectory", "createDirectory"]
  });
  return {
    canceled: result.canceled,
    path: result.filePaths?.[0] || ""
  };
});

ipcMain.handle("open-output-folder", async (event, payload = {}) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("packager-progress", { message });
    }
  };
  const outputDir = payload.outputDir ? path.resolve(ROOT, payload.outputDir) : path.join(ROOT, "release");
  const outputFiles = Array.isArray(payload.files) ? payload.files : [];
  return revealOutputFolder(outputDir, outputFiles, Boolean(payload.preferSetup), sendProgress);
});

ipcMain.handle("run-packager", async (event, config) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("packager-progress", { message });
    }
  };

  const originalBranch = getCurrentBranch();
  config.platform = normalizePlatform(config.platform);
  config.output = String(config.output || "release").trim() || "release";

  let packagePath = "";
  let originalPackage = "";
  let touchedPackage = false;

  try {
    if (!Array.isArray(config.targets) || config.targets.length === 0) {
      return { success: false, error: "请至少选择一个输出产物" };
    }

    const runtimeCheck = getPlatformRuntimeRequirement(config.platform);
    if (!runtimeCheck.ok) {
      return { success: false, error: runtimeCheck.message };
    }

    if (hasUncommittedChanges() && config.branch !== originalBranch) {
      return {
        success: false,
        error: "当前有未提交更改，请先提交或暂存后再切换分支打包"
      };
    }

    if (config.branch !== originalBranch) {
      sendProgress(`切换到分支: ${config.branch}`);
      if (!switchBranch(config.branch)) {
        return { success: false, error: `无法切换到分支 ${config.branch}` };
      }
    }

    const platformLabel = config.platform === "linux"
      ? "Linux"
      : config.platform === "web"
        ? "Web"
        : "Windows";
    sendProgress(`准备打包配置: ${config.productName} v${config.version} (${platformLabel})`);

    let iconPath = config.icon;
    if (config.platform !== "web") {
      const iconSource = config.icon
        ? (path.isAbsolute(config.icon) ? config.icon : path.resolve(ROOT, config.icon))
        : "";
      if (iconSource && path.resolve(iconSource) !== path.resolve(ROOT, "app-icon.ico") && fs.existsSync(iconSource)) {
        const customIconDest = path.join(ROOT, "build", path.basename(iconSource));
        fs.copyFileSync(iconSource, customIconDest);
        iconPath = path.join("build", path.basename(iconSource));
      }
    }

    const options = {
      productName: config.productName,
      appId: config.appId,
      version: config.version,
      icon: iconPath,
      output: config.output,
      platform: config.platform,
      targets: config.targets,
      skipPython: config.skipPython,
      refreshPython: config.refreshPython
    };

    sendProgress("开始打包...");

    if (config.platform !== "web") {
      packagePath = path.join(ROOT, "package.json");
      originalPackage = fs.readFileSync(packagePath, "utf8");
      const pkg = JSON.parse(originalPackage);
      pkg.build = pkg.build || {};
      if (config.platform === "linux") {
        pkg.build.linux = pkg.build.linux || {};
        pkg.build.linux.target = config.targets;
      } else {
        pkg.build.win = pkg.build.win || {};
        pkg.build.win.target = config.targets;
      }
      fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2), "utf8");
      touchedPackage = true;
    }

    await runPackagerAsync(options, sendProgress);
    sendProgress("打包完成");

    const outputDir = path.resolve(ROOT, config.output);
    const outputFiles = findCurrentOutputFiles(outputDir, config);

    return {
      success: true,
      log: `打包成功\n本次输出文件:\n${outputFiles.map((f) => `- ${f}`).join("\n") || "- 未找到本次版本产物，请检查输出目录"}`,
      files: outputFiles,
      outputDir,
      preferSetup: config.platform === "win" && config.targets?.includes("nsis")
    };
  } catch (err) {
    sendProgress(`打包出错: ${err.message}`);
    return {
      success: false,
      error: err.message
    };
  } finally {
    if (touchedPackage && packagePath && originalPackage) {
      try {
        fs.writeFileSync(packagePath, originalPackage, "utf8");
      } catch {}
    }

    if (config.branch !== originalBranch) {
      try {
        sendProgress(`切回原分支: ${originalBranch}`);
        switchBranch(originalBranch);
      } catch {}
    }
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  app.quit();
});
