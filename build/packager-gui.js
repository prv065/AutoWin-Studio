/**
 * AutoWin Studio 打包 GUI 工具
 * 支持 Windows / Linux / Web（Linux x64 server tar.gz）三种打包模式
 * 内置环境自动检测与修复功能
 */

const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { spawn, execSync, spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const SERVER_DIR = path.join(ROOT, "server");
const DIST_DIR = path.join(ROOT, "release");
const SERVER_VERSION = "1.3.0";

function normalizePlatform(platform) {
  if (platform === "linux") return "linux";
  if (platform === "web") return "web";
  return "win";
}

function sh(cmd, opts) {
  try {
    return execSync(cmd, { encoding: "utf8", timeout: 10000, ...opts }).trim();
  } catch { return ""; }
}

function shExists(cmd) {
  try {
    const result = spawnSync(
      process.platform === "win32" ? "where" : "which",
      [cmd],
      { encoding: "utf8", timeout: 5000 }
    );
    return result.status === 0;
  } catch { return false; }
}

function getNodeVersion() {
  try {
    return sh("node --version").replace(/^v/, "");
  } catch { return null; }
}

function getNpmVersion() {
  try {
    return sh("npm --version");
  } catch { return null; }
}

function getGitVersion() {
  try {
    return sh("git --version").replace(/^git version /, "");
  } catch { return null; }
}

function checkNpmPackage(pkgName) {
  try {
    const pkgPath = path.join(ROOT, "node_modules", pkgName);
    if (!fs.existsSync(pkgPath)) return { ok: false, version: null };
    const pkgJson = path.join(pkgPath, "package.json");
    if (!fs.existsSync(pkgJson)) return { ok: false, version: null };
    const data = JSON.parse(fs.readFileSync(pkgJson, "utf8"));
    return { ok: true, version: data.version || "installed" };
  } catch { return { ok: false, version: null }; }
}

function checkWindowsPackDeps() {
  const checks = [];
  const nodeVer = getNodeVersion();
  const nodeMajor = nodeVer ? parseInt(nodeVer.split(".")[0], 10) : 0;
  checks.push({
    name: "Node.js",
    required: true,
    ok: !!nodeVer && nodeMajor >= 18,
    found: nodeVer || "未安装",
    requiredVer: ">= 18.x",
    fixable: false,
    hint: "请安装 Node.js 18+ LTS 版本"
  });
  const npmVer = getNpmVersion();
  checks.push({
    name: "npm",
    required: true,
    ok: !!npmVer,
    found: npmVer || "未安装",
    fixable: false,
    hint: "随 Node.js 安装，或访问 https://nodejs.org"
  });
  checks.push({
    name: "Git",
    required: true,
    ok: !!getGitVersion(),
    found: getGitVersion() || "未安装",
    fixable: false,
    hint: "安装 Git: https://git-scm.com/download/win"
  });

  const electronBuilder = checkNpmPackage("electron-builder");
  checks.push({
    name: "electron-builder",
    required: true,
    ok: electronBuilder.ok,
    found: electronBuilder.version || "未安装",
    fixable: true,
    installCmd: "npm install electron-builder --save-dev --no-audit --no-fund",
    hint: "可通过工具自动安装"
  });

  checks.push({
    name: "NSIS (安装包工具)",
    required: false,
    ok: shExists("makensis"),
    found: shExists("makensis") ? "已安装" : "未安装（将使用内置版本）",
    fixable: false,
    hint: "可选，缺失时使用 electron-builder 内置 NSIS"
  });

  checks.push({
    name: "Python (运行时)",
    required: false,
    ok: shExists("python") || shExists("python3") || shExists("py"),
    found: (shExists("python") && sh("python --version")) ||
          (shExists("python3") && sh("python3 --version")) ||
          (shExists("py") && sh("py --version")) ||
          "未安装",
    fixable: false,
    hint: "可选，用于桌面自动化功能"
  });

  return checks;
}

function checkLinuxDesktopPackDeps() {
  const checks = [];
  const nodeVer = getNodeVersion();
  const nodeMajor = nodeVer ? parseInt(nodeVer.split(".")[0], 10) : 0;
  checks.push({
    name: "Node.js",
    required: true,
    ok: !!nodeVer && nodeMajor >= 18,
    found: nodeVer || "未安装",
    requiredVer: ">= 18.x",
    fixable: false,
    hint: "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
  });
  const npmVer = getNpmVersion();
  checks.push({
    name: "npm",
    required: true,
    ok: !!npmVer,
    found: npmVer || "未安装",
    fixable: false,
    hint: "sudo apt-get install -y npm"
  });
  checks.push({
    name: "Git",
    required: true,
    ok: !!getGitVersion(),
    found: getGitVersion() || "未安装",
    fixable: true,
    installCmd: "sudo apt-get install -y git",
    hint: "可通过工具自动安装"
  });

  const electronBuilder = checkNpmPackage("electron-builder");
  checks.push({
    name: "electron-builder",
    required: true,
    ok: electronBuilder.ok,
    found: electronBuilder.version || "未安装",
    fixable: true,
    installCmd: "npm install electron-builder --save-dev --no-audit --no-fund",
    hint: "可通过工具自动安装"
  });

  checks.push({
    name: "dpkg-deb (.deb 打包)",
    required: false,
    ok: shExists("dpkg-deb"),
    found: shExists("dpkg-deb") ? "已安装" : "未安装",
    fixable: true,
    installCmd: "sudo apt-get install -y dpkg-dev",
    hint: "打 deb 包需要，可通过工具自动安装"
  });

  checks.push({
    name: "AppImage 工具",
    required: false,
    ok: shExists("appimagetool") || shExists("linuxdeploy") ||
        fs.existsSync("/opt/appimage/AppImageKit.AppDir/usr/bin/appimagetool"),
    found: "使用 electron-builder 内置",
    fixable: false,
    hint: "electron-builder 会自动处理"
  });

  checks.push({
    name: "desktop-file-validate",
    required: false,
    ok: shExists("desktop-file-validate"),
    found: shExists("desktop-file-validate") ? "已安装" : "未安装（非必须）",
    fixable: true,
    installCmd: "sudo apt-get install -y desktop-file-utils",
    hint: "验证 .desktop 文件用，可选"
  });

  checks.push({
    name: "Python3 (运行时)",
    required: false,
    ok: shExists("python3"),
    found: shExists("python3") ? sh("python3 --version") : "未安装",
    fixable: true,
    installCmd: "sudo apt-get install -y python3 python3-pip",
    hint: "可选，用于桌面自动化功能"
  });

  checks.push({
    name: "图形桌面环境",
    required: false,
    ok: !!(process.env.DISPLAY || process.env.WAYLAND_DISPLAY),
    found: process.env.DISPLAY || process.env.WAYLAND_DISPLAY || "未检测到",
    fixable: false,
    hint: "桌面版打包建议在图形环境下运行"
  });

  return checks;
}

function checkWebPackDeps() {
  const checks = [];
  const isWin = process.platform === "win32";
  const isLinux = process.platform === "linux";

  const nodeVer = getNodeVersion();
  const nodeMajor = nodeVer ? parseInt(nodeVer.split(".")[0], 10) : 0;
  checks.push({
    name: "Node.js",
    required: true,
    ok: !!nodeVer && nodeMajor >= 18,
    found: nodeVer || "未安装",
    requiredVer: ">= 18.x",
    fixable: false,
    hint: isWin ? "请安装 Node.js 18+ LTS" : "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
  });
  const npmVer = getNpmVersion();
  checks.push({
    name: "npm",
    required: true,
    ok: !!npmVer,
    found: npmVer || "未安装",
    fixable: false,
    hint: isWin ? "随 Node.js 安装" : "sudo apt-get install -y npm"
  });
  checks.push({
    name: "Git",
    required: true,
    ok: !!getGitVersion(),
    found: getGitVersion() || "未安装",
    fixable: true,
    installCmd: isWin ? null : "sudo apt-get install -y git",
    hint: isWin ? "https://git-scm.com/download/win" : "可通过工具自动安装"
  });

  checks.push({
    name: "tar 命令",
    required: true,
    ok: shExists("tar"),
    found: shExists("tar") ? "已安装" : "未安装",
    fixable: true,
    installCmd: isWin ? null : "sudo apt-get install -y tar",
    hint: isWin ? "Windows 10+ 自带" : "可通过工具自动安装"
  });

  const expressPkg = checkNpmPackage("express");
  checks.push({
    name: "express (依赖)",
    required: true,
    ok: expressPkg.ok,
    found: expressPkg.version || "未安装",
    fixable: true,
    installCmd: "npm install express cors cookie-parser multer --save --no-audit --no-fund",
    hint: "Web 服务端必需，可通过工具自动安装"
  });

  checks.push({
    name: "项目源码完整性",
    required: true,
    ok: fs.existsSync(path.join(ROOT, "src", "server", "server.js")) &&
       fs.existsSync(path.join(ROOT, "src", "renderer", "index.html")) &&
       fs.existsSync(path.join(ROOT, "package.json")),
    found: "检查中...",
    fixable: false,
    hint: "请确保项目代码完整（src/server, src/renderer, package.json）"
  });
  checks[checks.length - 1].found = checks[checks.length - 1].ok ? "完整" : "不完整";

  return checks;
}

function runEnvironmentCheck() {
  const osType = process.platform;
  const osLabel = osType === "win32" ? "Windows" : osType === "darwin" ? "macOS" :
                   osType === "linux" ? (process.env.DESKTOP_SESSION || process.env.XDG_CURRENT_DESKTOP || "Linux Server") : osType;
  const arch = process.arch;

  const platforms = [];

  let winCheck = null;
  let linuxCheck = null;
  let webCheck = null;

  if (osType === "win32") {
    winCheck = checkWindowsPackDeps();
    webCheck = checkWebPackDeps();
    platforms.push({
      id: "win",
      label: "Windows 安装包/便携包",
      checks: winCheck,
      canBuild: winCheck.filter(c => c.required).every(c => c.ok)
    });
    platforms.push({
      id: "web",
      label: "Web Server (tar.gz)",
      checks: webCheck,
      canBuild: webCheck.filter(c => c.required).every(c => c.ok)
    });
  } else if (osType === "linux") {
    linuxCheck = checkLinuxDesktopPackDeps();
    webCheck = checkWebPackDeps();
    platforms.push({
      id: "linux",
      label: "Ubuntu 桌面版 (AppImage/deb)",
      checks: linuxCheck,
      canBuild: linuxCheck.filter(c => c.required).every(c => c.ok)
    });
    platforms.push({
      id: "web",
      label: "Web Server (tar.gz)",
      checks: webCheck,
      canBuild: webCheck.filter(c => c.required).every(c => c.ok)
    });
  } else {
    webCheck = checkWebPackDeps();
    platforms.push({
      id: "web",
      label: "Web Server (tar.gz)",
      checks: webCheck,
      canBuild: webCheck.filter(c => c.required).every(c => c.ok)
    });
  }

  const anyCanBuild = platforms.some(p => p.canBuild);

  return {
    osType,
    osLabel,
    arch,
    nodeVersion: getNodeVersion(),
    npmVersion: getNpmVersion(),
    gitVersion: getGitVersion(),
    platforms,
    anyCanBuild,
    timestamp: new Date().toISOString()
  };
}

async function autoFixEnvironment(fixItems) {
  const results = [];
  for (const item of fixItems) {
    if (!item.installCmd) {
      results.push({ name: item.name, success: false, message: "无法自动修复，需手动安装" });
      continue;
    }

    try {
      console.log(`[AUTO-FIX] Running: ${item.installCmd}`);
      const result = execSync(item.installCmd, {
        cwd: ROOT,
        encoding: "utf8",
        stdio: "pipe",
        timeout: 120000
      });
      results.push({ name: item.name, success: true, message: "安装成功" });
    } catch (err) {
      const errMsg = err.stderr || err.message || "未知错误";
      results.push({ name: item.name, success: false, message: errMsg.slice(0, 200) });
    }
  }
  return results;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 900,
    resizable: true,
    title: "AutoWin Studio 打包工具 v3.0",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(ROOT, "app-icon.ico")
  });

  win.loadFile(path.join(__dirname, "packager-gui-v2.html"));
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

ipcMain.handle("env-check", () => {
  return runEnvironmentCheck();
});

ipcMain.handle("env-fix", async (event, fixItems) => {
  return autoFixEnvironment(fixItems);
});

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

ipcMain.handle("open-server-output-folder", async (event, payload = {}) => {
  const targetPath = payload.path || path.join(ROOT, "dist", "autowin-server");
  const resolved = path.isAbsolute(targetPath) ? targetPath : path.resolve(ROOT, targetPath);
  if (!fs.existsSync(resolved)) {
    return { success: false, error: `目录不存在: ${resolved}` };
  }
  try {
    await shell.openPath(resolved);
    return { success: true, path: resolved };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// 🆕 v2 GUI 版本管理相关IPC
const { VersionManager: VersionManagerClass } = require("./VersionManager");
const versionManagerInstance = new VersionManagerClass(ROOT);

ipcMain.handle("get-version-details", async (event, versionId) => {
  try {
    const config = versionManagerInstance.loadVersion(versionId);
    if (!config) throw new Error(`版本不存在: ${versionId}`);

    return {
      ok: true,
      version: config.version,
      codeName: config.codeName,
      status: config.status,
      releaseDate: config.releaseDate,
      featureCount: (config.features || []).length,
      features: config.features,
      newFeaturesInVersion: config.newFeaturesInVersion || null,
      description: config.description
    };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

ipcMain.handle("get-version-diff", async (event, versionA, versionB) => {
  try {
    const diff = versionManagerInstance.getVersionDiff(versionA, versionB);
    return { ok: true, ...diff };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

ipcMain.handle("list-versions", async () => {
  try {
    const versions = versionManagerInstance.listVersions();
    return { ok: true, versions };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

// 🆕 增强的环境检测（返回详细信息）
ipcMain.handle("env-check-v2", async () => {
  const envResult = runEnvironmentCheck();

  // 提取关键信息供v2 GUI使用
  const nodeVer = envResult.nodeVersion;
  const npmVer = envResult.npmVersion;

  const electronBuilderPkg = checkNpmPackage("electron-builder");

  let gitVer = null;
  let gitOk = false;
  try {
    gitVer = getGitVersion();
    gitOk = !!gitVer;
  } catch {}

  return {
    ...envResult,
    nodeVersion: nodeVer,
    nodeOk: !!nodeVer && parseInt(nodeVer.split(".")[0], 10) >= 18,
    npmVersion: npmVer,
    npmOk: !!npmVer,
    builderVersion: electronBuilderPkg.ok ? electronBuilderPkg.version : null,
    builderOk: electronBuilderPkg.ok,
    gitVersion: gitVer,
    gitOk,
    timestamp: new Date().toISOString()
  };
});

ipcMain.handle("run-packager", async (event, config) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("packager-progress", { message });
    }
  };

  const originalBranch = getCurrentBranch();
  config.platform = normalizePlatform(Array.isArray(config.platform) ? config.platform[0] : config.platform);
  config.output = String(config.output || "release").trim() || "release";

  let packagePath = "";
  let originalPackage = "";
  let touchedPackage = false;

  try {
    if (!Array.isArray(config.targets) || config.targets.length === 0) {
      return { success: false, error: "请至少选择一个输出产物" };
    }

    const envResult = runEnvironmentCheck();
    const targetPlatform = envResult.platforms.find(p => p.id === config.platform);
    if (!targetPlatform) {
      return { success: false, error: `当前环境(${envResult.osLabel})不支持打包 ${config.platform} 平台` };
    }
    const missingRequired = targetPlatform.checks.filter(c => c.required && !c.ok);
    if (missingRequired.length > 0) {
      const missingList = missingRequired.map(c => `- ${c.name}: ${c.found} (需要: ${c.requiredVer || "已安装"})`).join("\n");
      return {
        success: false,
        error: `${config.platform === "win" ? "Windows" : config.platform === "linux" ? "Linux/Ubuntu" : "Web"} 打包环境不满足要求:\n${missingList}\n\n请在环境检测页面修复后再试。`
      };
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

function checkServerEnvironment() {
  const checks = [];
  const isWin = process.platform === "win32";

  const jdkVer = sh("java -version 2>&1");
  const jdkMatch = jdkVer.match(/version "(\d+)(?:\.(\d+))?/);
  const jdkMajor = jdkMatch ? parseInt(jdkMatch[1], 10) : 0;
  const jdkOk = jdkMajor >= 17;
  checks.push({
    name: "JDK",
    required: true,
    ok: jdkOk,
    found: jdkMatch ? `JDK ${jdkMatch[1]}.${jdkMatch[2] || "0"}` : "未安装",
    requiredVer: ">= 17",
    fixable: false,
    hint: "请安装 JDK 17+ (推荐 JDK 21 LTS)"
  });

  const mvnVer = sh(isWin ? "mvn --version" : "mvn --version");
  const mvnOk = mvnVer.includes("Apache Maven");
  const mvnMatch = mvnVer.match(/Apache Maven (\d+\.\d+\.\d+)/);
  checks.push({
    name: "Maven",
    required: true,
    ok: mvnOk,
    found: mvnMatch ? `Maven ${mvnMatch[1]}` : "未安装",
    fixable: false,
    hint: "请安装 Apache Maven 3.8+"
  });

  const dockerOk = shExists("docker");
  const dockerVer = dockerOk ? sh("docker --version").replace("Docker version ", "") : null;
  checks.push({
    name: "Docker",
    required: false,
    ok: dockerOk,
    found: dockerVer || "未安装",
    fixable: false,
    hint: "可选，用于构建 Docker 镜像"
  });

  const pomExists = fs.existsSync(path.join(SERVER_DIR, "pom.xml"));
  checks.push({
    name: "服务端源码 (pom.xml)",
    required: true,
    ok: pomExists,
    found: pomExists ? "存在" : "未找到",
    fixable: false,
    hint: "请确保 server/pom.xml 存在"
  });

  const licenseSrc = path.join(SERVER_DIR, "src", "main", "java", "com", "autowin", "studio", "license");
  const licenseExists = fs.existsSync(licenseSrc) &&
    fs.readdirSync(licenseSrc).some(f => f.endsWith(".java"));
  checks.push({
    name: "License 源码",
    required: false,
    ok: licenseExists,
    found: licenseExists ? "存在" : "未找到",
    fixable: false,
    hint: "License 工具需要 Java 源码"
  });

  return {
    checks,
    canCompile: checks.filter(c => c.required && c.name !== "Docker").every(c => c.ok),
    canDocker: checks.filter(c => c.required).every(c => c.ok) && dockerOk,
    canLicense: jdkOk && licenseExists
  };
}

function runServerCommand(cmd, args, cwd, onProgress) {
  return new Promise((resolve, reject) => {
    const isWin = process.platform === "win32";
    const shellCmd = isWin ? "cmd" : cmd;
    const shellArgs = isWin ? ["/c", cmd, ...args] : args;

    const child = spawn(shellCmd, shellArgs, {
      cwd: cwd || SERVER_DIR,
      env: { ...process.env },
      shell: false,
      windowsHide: true
    });

    let output = "";
    let errorOutput = "";

    child.stdout.on("data", (data) => {
      const text = data.toString();
      output += text;
      if (text.trim()) onProgress(text.trimEnd());
    });

    child.stderr.on("data", (data) => {
      const text = data.toString();
      output += text;
      errorOutput += text;
      if (text.trim()) onProgress(`[stderr] ${text.trimEnd()}`);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve({ success: true, output });
      } else {
        const err = new Error(`命令退出码: ${code}`);
        err.output = output;
        err.errorOutput = errorOutput;
        reject(err);
      }
    });

    child.on("error", (err) => reject(err));
  });
}

async function serverCompile(onProgress) {
  onProgress("[编译] 执行 Maven 构建...");
  await runServerCommand("mvn", ["clean", "package", "-DskipTests", "-B"], SERVER_DIR, onProgress);

  const jarFile = path.join(SERVER_DIR, "target", `autowin-studio-${SERVER_VERSION}.jar`);
  if (fs.existsSync(jarFile)) {
    const stat = fs.statSync(jarFile);
    const sizeMB = (stat.size / 1024 / 1024).toFixed(1);
    onProgress(`[OK] 编译成功: autowin-studio-${SERVER_VERSION}.jar (${sizeMB} MB)`);
    return { success: true, jarFile, sizeMB };
  } else {
    throw new Error("编译完成但未找到 JAR 文件");
  }
}

async function serverPackage(onProgress) {
  const jarFile = path.join(SERVER_DIR, "target", `autowin-studio-${SERVER_VERSION}.jar`);
  if (!fs.existsSync(jarFile)) {
    throw new Error("未找到编译产物，请先编译!");
  }

  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const distName = `autowin-server-${SERVER_VERSION}-${ts}`;
  const distPath = path.join(DIST_DIR, distName);

  onProgress("[打包] 清理旧发行目录...");
  if (fs.existsSync(distPath)) fs.rmSync(distPath, { recursive: true });
  const gzPath = path.join(DIST_DIR, `${distName}.tar.gz`);
  if (fs.existsSync(gzPath)) fs.unlinkSync(gzPath);

  onProgress("[打包] 创建发行目录结构...");
  const dirs = ["bin", "config", "lib", "license-keys", "data", "logs", "deploy", "db", "db/init", "db/update"];
  dirs.forEach(d => fs.mkdirSync(path.join(distPath, d), { recursive: true }));

  onProgress("[打包] 复制应用 JAR...");
  fs.copyFileSync(jarFile, path.join(distPath, "lib", "app.jar"));

  onProgress("[打包] 复制配置文件...");
  const configDir = path.join(SERVER_DIR, "src", "main", "resources");
  ["application.yml", "application-dev.yml", "application-prod.yml"].forEach(f => {
    const src = path.join(configDir, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(distPath, "config", f));
  });

  onProgress("[打包] 复制 SQL 迁移文件...");
  const sqlDir = path.join(configDir, "db", "migration");
  if (fs.existsSync(sqlDir)) {
    fs.readdirSync(sqlDir).filter(f => f.endsWith(".sql")).forEach(f => {
      const verMatch = f.match(/^V(\d+)/);
      const verNum = verMatch ? parseInt(verMatch[1], 10) : 0;
      const subDir = verNum <= 2 ? "db/init" : "db/update";
      fs.copyFileSync(path.join(sqlDir, f), path.join(distPath, subDir, f));
    });
  }

  onProgress("[打包] 复制数据库迁移脚本...");
  const deployDir = path.join(ROOT, "deploy");
  const patchDbScript = path.join(deployDir, "patchDatabase.sh");
  if (fs.existsSync(patchDbScript)) {
    fs.copyFileSync(patchDbScript, path.join(distPath, "db", "patchDatabase.sh"));
  }

  onProgress("[打包] 复制部署文件...");
  const deployFiles = [
    ["autowin-server.service", "deploy"],
    ["install.sh", "deploy"],
    ["uninstall.sh", "deploy"]
  ];
  deployFiles.forEach(([file, subDir]) => {
    const src = path.join(deployDir, file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(distPath, subDir, file));
  });
  const nginxConf = path.join(deployDir, "nginx", "autowin.conf");
  if (fs.existsSync(nginxConf)) {
    fs.mkdirSync(path.join(distPath, "deploy", "nginx"), { recursive: true });
    fs.copyFileSync(nginxConf, path.join(distPath, "deploy", "nginx", "autowin.conf"));
  }
  ["docker-compose.yml", "Dockerfile"].forEach(f => {
    const src = path.join(SERVER_DIR, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(distPath, "deploy", f));
  });

  onProgress("[打包] 生成启动脚本...");
  const startSh = `#!/bin/bash
cd "$(dirname "$0")/.."
APP_HOME=\`pwd\`
LIB_DIR=$APP_HOME/lib
CONFIG_DIR=$APP_HOME/config
DATA_DIR=$APP_HOME/data
LOG_DIR=$APP_HOME/logs

JAVA_CMD=\${JAVA_HOME:+\$JAVA_HOME/bin/}java
if ! command -v java >/dev/null 2>&1; then
  if [ ! -x "\${JAVA_CMD}" ]; then
    echo "[ERROR] java not found. Install JDK 17+ and set JAVA_HOME."
    exit 1
  fi
fi

JAVA_OPTS="\${JAVA_OPTS:--Xms256m -Xmx512m}"
AUTOWIN_DATA_DIR="\${AUTOWIN_DATA_DIR:-$DATA_DIR}"
export AUTOWIN_DATA_DIR

exec \${JAVA_CMD:-java} $JAVA_OPTS -jar $LIB_DIR/app.jar \\
  --spring.config.location=file:$CONFIG_DIR/ \\
  --spring.profiles.active=\${SPRING_PROFILES_ACTIVE:-prod} \\
  >> $LOG_DIR/autowin-server.log 2>&1`;
  fs.writeFileSync(path.join(distPath, "bin", "start.sh"), startSh);

  const stopSh = `#!/bin/bash
PID=\`pgrep -f "autowin-studio.*app.jar"\`
if [ -z "$PID" ]; then echo "AutoWin Server is not running"; exit 0; fi
kill $PID
echo "AutoWin Server stopped (PID: $PID)"`;
  fs.writeFileSync(path.join(distPath, "bin", "stop.sh"), stopSh);

  const licenseSh = `#!/bin/bash
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_HOME="$SCRIPT_DIR/.."
java -cp "$APP_HOME/lib/app.jar" com.autowin.studio.license.LicenseTool "$@"`;
  fs.writeFileSync(path.join(distPath, "bin", "license-tool.sh"), licenseSh);

  onProgress("[打包] 转换脚本换行符为 Unix 格式...");
  function fixShellLineEndings(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        fixShellLineEndings(fullPath);
      } else if (entry.name.endsWith(".sh")) {
        let content = fs.readFileSync(fullPath, "utf8");
        content = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        fs.writeFileSync(fullPath, content, "utf8");
      }
    }
  }
  fixShellLineEndings(distPath);

  onProgress("[打包] 生成环境变量模板...");
  const envContent = `# AutoWin Studio Server v${SERVER_VERSION} Environment Config
AUTOWIN_DB_HOST=127.0.0.1
AUTOWIN_DB_PORT=3306
AUTOWIN_DB_NAME=autowin_studio
AUTOWIN_DB_USER=autowin
AUTOWIN_DB_PASSWORD=
AUTOWIN_DB_ROOT_USER=root
AUTOWIN_DB_ROOT_PASSWORD=
AUTOWIN_REDIS_HOST=127.0.0.1
AUTOWIN_REDIS_PORT=6379
AUTOWIN_RABBITMQ_HOST=127.0.0.1
AUTOWIN_RABBITMQ_PORT=5672
AUTOWIN_MINIO_ENDPOINT=http://127.0.0.1:9000
JAVA_OPTS="-Xms256m -Xmx512m"
SPRING_PROFILES_ACTIVE=prod`;
  fs.writeFileSync(path.join(distPath, "config", "env.example"), envContent);

  onProgress("[打包] 创建 tar.gz...");
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const isWin = process.platform === "win32";
  if (isWin) {
    await runServerCommand("tar", ["-czf", gzPath, "-C", DIST_DIR, distName], DIST_DIR, onProgress);
  } else {
    await runServerCommand("tar", ["-czf", `${distName}.tar.gz`, distName], DIST_DIR, onProgress);
  }

  if (fs.existsSync(gzPath)) {
    const stat = fs.statSync(gzPath);
    const sizeMB = (stat.size / 1024 / 1024).toFixed(1);
    onProgress(`[OK] 打包完成: ${gzPath} (${sizeMB} MB)`);
    onProgress("[打包] 清理中间目录...");
    if (fs.existsSync(distPath)) fs.rmSync(distPath, { recursive: true, force: true });
    return { success: true, gzPath, sizeMB, outputDir: DIST_DIR };
  } else {
    throw new Error("tar.gz 打包失败!");
  }
}

async function serverDocker(onProgress) {
  onProgress("[Docker] 构建 Docker 镜像...");
  const imageName = `autowin-server:${SERVER_VERSION}`;

  await runServerCommand("docker", ["build", "-t", imageName, "."], SERVER_DIR, onProgress);
  onProgress(`[OK] Docker 镜像构建成功: ${imageName}`);

  onProgress("[Docker] 导出镜像...");
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const dockerTar = path.join(DIST_DIR, `autowin-server-${SERVER_VERSION}-docker.tar`);
  await runServerCommand("docker", ["save", "-o", dockerTar, imageName], SERVER_DIR, onProgress);

  if (fs.existsSync(dockerTar)) {
    const stat = fs.statSync(dockerTar);
    const sizeMB = (stat.size / 1024 / 1024).toFixed(1);
    onProgress(`[OK] Docker 镜像已导出: ${dockerTar} (${sizeMB} MB)`);
    return { success: true, dockerTar, sizeMB, outputDir: DIST_DIR };
  } else {
    throw new Error("Docker 镜像导出失败!");
  }
}

function downloadFile(url, destPath, onProgress, maxRedirects = 10) {
  return new Promise((resolve, reject) => {
    const https = require("node:https");
    const http = require("node:http");
    const net = require("node:net");
    const tls = require("node:tls");
    let activeFile = fs.createWriteStream(destPath);
    let totalBytes = 0;
    let downloadedBytes = 0;
    let currentUrl = url;
    let redirects = 0;

    const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || process.env.https_proxy || process.env.http_proxy || "";

    function handleResponse(response) {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        redirects++;
        if (redirects > maxRedirects) {
          activeFile.close(); try { fs.unlinkSync(destPath); } catch(e) {}
          reject(new Error(`重定向次数过多 (${maxRedirects}): ${url}`));
          return;
        }
        let location = response.headers.location;
        if (location.startsWith("/")) {
          const base = new URL(currentUrl);
          location = `${base.protocol}//${base.host}${location}`;
        }
        currentUrl = location;
        activeFile.close(); try { fs.unlinkSync(destPath); } catch(e) {}
        activeFile = fs.createWriteStream(destPath);
        response.resume();
        doDownload(currentUrl);
        return;
      }
      if (response.statusCode !== 200) {
        activeFile.close(); try { fs.unlinkSync(destPath); } catch(e) {}
        reject(new Error(`HTTP ${response.statusCode}: ${currentUrl}`));
        return;
      }
      totalBytes = parseInt(response.headers["content-length"] || "0", 10);
      response.on("data", (chunk) => {
        downloadedBytes += chunk.length;
        if (totalBytes > 0 && onProgress) {
          const pct = Math.round((downloadedBytes / totalBytes) * 100);
          onProgress(`[下载] ${path.basename(destPath)} ${pct}% (${Math.round(downloadedBytes / 1024 / 1024)}MB/${Math.round(totalBytes / 1024 / 1024)}MB)`);
        }
      });
      response.pipe(activeFile);
      activeFile.on("finish", () => {
        activeFile.close();
        const fileSize = fs.statSync(destPath).size;
        if (totalBytes > 0 && fileSize < totalBytes * 0.95) {
          try { fs.unlinkSync(destPath); } catch(e) {}
          reject(new Error(`下载不完整: ${fileSize} < ${totalBytes} bytes: ${path.basename(destPath)}`));
          return;
        }
        resolve({ size: fileSize });
      });
    }

    function doDownload(dlUrl) {
      const isHttps = dlUrl.startsWith("https");
      const targetUrl = new URL(dlUrl);
      const headers = { "User-Agent": "AutoWin-Studio/1.3", "Host": targetUrl.host };

      if (proxyUrl && isHttps) {
        const proxy = new URL(proxyUrl);
        const conn = net.connect(parseInt(proxy.port) || 7890, proxy.hostname, () => {
          conn.write(`CONNECT ${targetUrl.host}:443 HTTP/1.1\r\nHost: ${targetUrl.host}\r\n\r\n`);
          let buf = "";
          conn.on("data", (chunk) => {
            buf += chunk.toString();
            if (buf.includes("\r\n\r\n")) {
              if (!buf.startsWith("HTTP/1.1 200") && !buf.startsWith("HTTP/1.0 200")) {
                conn.destroy(); activeFile.close(); reject(new Error(`代理连接失败: ${buf.split("\r\n")[0]}`)); return;
              }
              const tlsSock = new tls.TLSSocket(conn, { servername: targetUrl.hostname });
              const req = https.request({ hostname: targetUrl.hostname, path: targetUrl.pathname + targetUrl.search, method: "GET", headers, socket: tlsSock, agent: false }, handleResponse);
              req.on("error", (e) => { activeFile.close(); reject(e); });
              req.setTimeout(120000, () => { req.destroy(); reject(new Error("下载超时(120s): " + dlUrl)); });
              req.end();
            }
          });
          conn.on("error", (e) => { activeFile.close(); reject(e); });
        });
        conn.on("error", (e) => { activeFile.close(); reject(e); });
      } else if (proxyUrl) {
        const proxy = new URL(proxyUrl);
        const req = http.request({
          hostname: proxy.hostname, port: parseInt(proxy.port) || 7890,
          path: dlUrl, method: "GET", headers
        }, handleResponse);
        req.on("error", (e) => { activeFile.close(); reject(e); });
        req.setTimeout(120000, () => { req.destroy(); reject(new Error("下载超时(120s): " + dlUrl)); });
        req.end();
      } else {
        const proto = isHttps ? https : http;
        const req = proto.get(dlUrl, { headers }, handleResponse);
        req.on("error", (e) => { activeFile.close(); reject(e); });
        req.setTimeout(120000, () => { req.destroy(); reject(new Error("下载超时(120s): " + dlUrl)); });
      }
    }

    doDownload(currentUrl);
  });
}

async function serverEnvPackage(onProgress) {
  onProgress("[离线包] ═══ 开始准备基础环境离线包 ═══");
  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const envName = `autowin-env-${SERVER_VERSION}-${ts}`;
  const envPath = path.join(DIST_DIR, envName);
  const pkgDir = path.join(envPath, "packages");
  const CACHE_DIR = path.join(DIST_DIR, ".env-cache");

  onProgress("[离线包] 清理旧目录...");
  if (fs.existsSync(envPath)) fs.rmSync(envPath, { recursive: true });
  fs.mkdirSync(pkgDir, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  const arch = process.arch === "arm64" ? "aarch64" : "amd64";
  const downloads = [];

  onProgress("[离线包] 检查组件缓存...");
  downloads.push({ name: "JDK 17", url: `https://mirrors.cloud.tencent.com/adoptium/17/jdk/linux/${process.arch === "arm64" ? "aarch64" : "x64"}/OpenJDK17U-jdk_${process.arch === "arm64" ? "aarch64" : "x64"}_linux_hotspot_17.0.12_7.tar.gz`, filename: "jdk17.tar.gz", minSize: 150 * 1024 * 1024 });
  downloads.push({ name: "MySQL APT Config", url: "https://mirrors.cloud.tencent.com/mysql/apt/pool/mysql-apt-config/m/mysql-apt-config/mysql-apt-config_0.8.33-1_all.deb", filename: "mysql-apt-config_0.8.33-1_all.deb", minSize: 10 * 1024 });
  downloads.push({ name: "Redis 7 Server (deb)", url: `https://packages.redis.io/deb/pool/jammy/r/re/redis-server_7.0.3-1rl1~jammy1_${arch}.deb`, filename: `redis-server_7.0.3_${arch}.deb`, minSize: 50 * 1024 });
  downloads.push({ name: "Redis 7 Tools (deb)", url: `https://packages.redis.io/deb/pool/jammy/r/re/redis-tools_7.0.3-1rl1~jammy1_${arch}.deb`, filename: `redis-tools_7.0.3_${arch}.deb`, minSize: 512 * 1024 });
  downloads.push({ name: "RabbitMQ Server", url: "https://github.com/rabbitmq/rabbitmq-server/releases/download/v3.13.7/rabbitmq-server_3.13.7-1_all.deb", filename: "rabbitmq-server_3.13.7-1_all.deb", minSize: 10 * 1024 * 1024 });
  downloads.push({ name: "Erlang 26 (source)", url: "https://github.com/erlang/otp/releases/download/OTP-26.2.5.9/otp_src_26.2.5.9.tar.gz", filename: "otp_src_26.2.5.9.tar.gz", minSize: 80 * 1024 * 1024 });
  downloads.push({ name: "Build Essential (deb)", url: `http://archive.ubuntu.com/ubuntu/pool/main/b/build-essential/build-essential_${arch === 'amd64' ? '12.9ubuntu3' : '12.9ubuntu3'}_${arch}.deb`, filename: `build-essential_${arch}.deb`, minSize: 1024 });
  downloads.push({ name: "MinIO", url: `https://dl.min.io/server/minio/release/linux-${process.arch === "arm64" ? "arm64" : "amd64"}/minio`, filename: "minio", minSize: 100 * 1024 * 1024, isBinary: true, sha256: "7c5bd8512c6e966455b1d198209358b2d191c77a83ab377c4073281065fb855f" });

  let successCount = 0;
  let skipCount = 0;
  let failList = [];
  for (const item of downloads) {
    const cacheFile = path.join(CACHE_DIR, item.filename);
    const destFile = path.join(pkgDir, item.filename);
    const minSize = item.minSize || 1024;

    let useCache = false;
    if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size >= minSize) {
      if (item.isBinary) {
        const fd = fs.openSync(cacheFile, "r");
        const buf = Buffer.alloc(4);
        fs.readSync(fd, buf, 0, 4, 0);
        fs.closeSync(fd);
        if (buf[0] !== 0x7f || buf[1] !== 0x45 || buf[2] !== 0x4c || buf[3] !== 0x46) {
          onProgress(`[缓存失效] ${item.name} (非 ELF 格式, 重新下载)`);
          try { fs.unlinkSync(cacheFile); } catch(e) {}
          useCache = false;
        } else {
          useCache = true;
        }
      } else {
        useCache = true;
      }
      if (useCache && item.sha256) {
        const crypto = require("crypto");
        const hash = crypto.createHash("sha256");
        const data = fs.readFileSync(cacheFile);
        hash.update(data);
        const actual = hash.digest("hex");
        if (actual !== item.sha256) {
          onProgress(`[缓存失效] ${item.name} (SHA256 不匹配, 重新下载)`);
          try { fs.unlinkSync(cacheFile); } catch(e) {}
          useCache = false;
        }
      }
    }

    if (useCache) {
      fs.copyFileSync(cacheFile, destFile);
      skipCount++;
      onProgress(`[缓存命中] ${item.name} (${(fs.statSync(cacheFile).size / 1024 / 1024).toFixed(1)} MB)`);
      successCount++;
      continue;
    }

    try {
      onProgress(`[离线包] 下载 ${item.name}...`);
      await downloadFile(item.url, destFile, onProgress);
      const dlSize = fs.statSync(destFile).size;
      if (dlSize < minSize) {
        throw new Error(`文件过小: ${dlSize} < ${minSize} bytes (可能下载损坏)`);
      }
      if (item.isBinary) {
        const fd = fs.openSync(destFile, "r");
        const buf = Buffer.alloc(4);
        fs.readSync(fd, buf, 0, 4, 0);
        fs.closeSync(fd);
        if (buf[0] !== 0x7f || buf[1] !== 0x45 || buf[2] !== 0x4c || buf[3] !== 0x46) {
          throw new Error(`非 ELF 二进制文件 (magic: ${buf.toString("hex")}), 可能是 HTML 错误页`);
        }
      }
      if (item.sha256) {
        const crypto = require("crypto");
        const hash = crypto.createHash("sha256");
        const data = fs.readFileSync(destFile);
        hash.update(data);
        const actual = hash.digest("hex");
        if (actual !== item.sha256) {
          throw new Error(`SHA256 校验失败: ${actual} != ${item.sha256}`);
        }
        onProgress(`[OK] ${item.name} SHA256 校验通过`);
      }
      fs.copyFileSync(destFile, cacheFile);
      successCount++;
      onProgress(`[OK] ${item.name} 下载完成 (${(dlSize / 1024 / 1024).toFixed(1)} MB, 已缓存)`);
    } catch (err) {
      failList.push(`${item.name}: ${err.message}`);
      onProgress(`[WARN] ${item.name} 下载失败: ${err.message}`);
      try { fs.unlinkSync(destFile); } catch(e) {}
    }
  }

  onProgress(`[离线包] 结果: ${successCount}/${downloads.length} 成功 (${skipCount} 来自缓存)`);

  const installSh = `#!/bin/bash
# ============================================================
# AutoWin Studio v${SERVER_VERSION} 基础环境离线安装脚本
# 用途: 在无外网环境的目标服务器上安装所有基础依赖
# 组件: JDK 17 / MySQL 8.0 / Redis 7 / Erlang 26 + RabbitMQ 3.13 / MinIO
# ============================================================

set -eo pipefail

SCRIPT_DIR="\$(cd "\$(dirname "\$0")" && pwd)"
PKG_DIR="\$SCRIPT_DIR/packages"
ENV_HOME="/opt/autowin-env"
TMPDIR="\${TMPDIR:-/tmp}"

RED='\\033[0;31m'; GREEN='\\033[0;32m'; YELLOW='\\033[1;33m'; BLUE='\\033[0;34m'; CYAN='\\033[0;36m'; BOLD='\\033[1m'; NC='\\033[0m'
info()  { echo -e "\${BLUE}[INFO]\${NC} \$*" || true; }
ok()    { echo -e "\${GREEN}[OK]\${NC}   \$*" || true; }
warn()  { echo -e "\${YELLOW}[WARN]\${NC} \$*" || true; }
err()   { echo -e "\${RED}[ERR]\${NC}  \$*" >&2 || true; }
header() { echo -e "\\n\${BOLD}\${CYAN}═══ \$* ═══\${NC}\\n" || true; }

SUCCESS_COUNT=0
SKIP_COUNT=0
FAIL_LIST=()

# ====== 权限检查 ======
if [ "\$(id -u)" -ne 0 ]; then
  err "请使用 root 或 sudo 执行: sudo bash env-install.sh"
  exit 1
fi

# ====== OS 检测 ======
detect_os() {
  if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS_ID="\${ID:-unknown}"
    OS_VERSION="\${VERSION_ID:-unknown}"
  elif [ -f /etc/redhat-release ]; then
    OS_ID="rhel"
  else
    OS_ID="unknown"
  fi
}

is_debian() { [[ "\$OS_ID" =~ ^(ubuntu|debian)\$ ]]; }
is_rhel()   { [[ "\$OS_ID" =~ ^(centos|rhel|rocky|alma)\$ ]]; }

# ====== 包管理器封装 ======
pkg_install() {
  if is_debian; then
    apt-get update -qq 2>/dev/null && apt-get install -y -qq "\$@" 2>/dev/null
  elif is_rhel; then
    yum install -y -q "\$@" 2>/dev/null
  fi
}

# ====== JDK 17 ======
install_jdk() {
  header "JDK 17"
  if command -v java >/dev/null 2>&1; then
    local java_ver=\$(java -version 2>&1 | head -1 | grep -oP '\\d+' | head -1) || true
    if [ -n "\$java_ver" ] && [ "\$java_ver" -ge 17 ] 2>/dev/null; then
      ok "JDK \$(java -version 2>&1 | head -1) 已安装, 跳过"
      SKIP_COUNT=\$((SKIP_COUNT + 1))
      return 0
    fi
    warn "JDK 版本过低或未检测到 (需要 17+), 继续安装..."
  fi

  local jdk_pkg="\$PKG_DIR/jdk17.tar.gz"
  if [ ! -f "\$jdk_pkg" ]; then
    err "JDK 离线包不存在: \$jdk_pkg"
    FAIL_LIST+=("JDK 17: 离线包缺失")
    return 1
  fi

  info "解压安装 JDK 17 到 \$ENV_HOME/jdk/..."
  mkdir -p "\$ENV_HOME/jdk"
  tar -xzf "\$jdk_pkg" -C "\$ENV_HOME/jdk" --strip-components=1

  if [ -x "\$ENV_HOME/jdk/bin/java" ]; then
    update-alternatives --install /usr/bin/java java \$ENV_HOME/jdk/bin/java 1 2>/dev/null || true
    update-alternatives --install /usr/bin/javac javac \$ENV_HOME/jdk/bin/javac 1 2>/dev/null || true
    echo "JAVA_HOME=\$ENV_HOME/jdk" > /etc/profile.d/autowin-java.sh
    echo 'export PATH=\$JAVA_HOME/bin:\$PATH' >> /etc/profile.d/autowin-java.sh
    export JAVA_HOME="\$ENV_HOME/jdk"
    ok "JDK 17 安装成功: \$(\$ENV_HOME/jdk/bin/java -version 2>&1 | head -1)"
    SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
  else
    err "JDK 解压失败, 未找到有效目录"
    FAIL_LIST+=("JDK 17: 解压失败")
    return 1
  fi
}

configure_mysql_root_and_user() {
  if mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
    ok "MySQL root 密码认证已就绪"
  else
    info "配置 MySQL root 认证..."
    mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '\${MYSQL_ROOT_PASSWORD}'; FLUSH PRIVILEGES;" 2>/dev/null || true
    if mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; then
      ok "MySQL root 密码认证已就绪"
    else
      warn "MySQL root 密码认证配置失败, 请手动配置"
      return 1
    fi
  fi
  local db_exists
  db_exists=\$(mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -Nse "SELECT SCHEMA_NAME FROM information_schema.schemata WHERE SCHEMA_NAME='autowin_studio';" 2>/dev/null || true)
  if [ -z "\$db_exists" ]; then
    info "创建业务用户和数据库..."
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "CREATE DATABASE IF NOT EXISTS \\\`autowin_studio\\\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null || true
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "CREATE USER IF NOT EXISTS '\${MYSQL_APP_USER}'@'localhost' IDENTIFIED BY '\${MYSQL_APP_PASSWORD}';" 2>/dev/null || true
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "CREATE USER IF NOT EXISTS '\${MYSQL_APP_USER}'@'%' IDENTIFIED BY '\${MYSQL_APP_PASSWORD}';" 2>/dev/null || true
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "GRANT ALL PRIVILEGES ON \\\`autowin_studio\\\`.* TO '\${MYSQL_APP_USER}'@'localhost';" 2>/dev/null || true
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "GRANT ALL PRIVILEGES ON \\\`autowin_studio\\\`.* TO '\${MYSQL_APP_USER}'@'%';" 2>/dev/null || true
    mysql -u root -p"\${MYSQL_ROOT_PASSWORD}" -e "FLUSH PRIVILEGES;" 2>/dev/null || true
    ok "业务用户 \${MYSQL_APP_USER} 和数据库 autowin_studio 已就绪"
  else
    ok "数据库 autowin_studio 已存在"
  fi
}

# ====== MySQL 8.0 ======
install_mysql() {
  header "MySQL 8.0"
  local mysql_svc=\$(systemctl list-unit-files 2>/dev/null | grep -iE '^mysql|^mysqld' | awk '{print \$1}' | head -1)
  if [ -n "\$mysql_svc" ] && systemctl is-active --quiet "\$mysql_svc" 2>/dev/null; then
    ok "MySQL \$(mysql --version 2>&1 | grep -oP '\\d+\\.\\d+' | head -1 || echo '8.x') 已安装并运行 (服务: \$mysql_svc)"
    configure_mysql_root_and_user
    SKIP_COUNT=\$((SKIP_COUNT + 1))
    return 0
  fi
  if dpkg -l mysql-server 2>/dev/null | grep -q '^ii'; then
    ok "MySQL Server 已安装 (服务: \${mysql_svc:-mysql})"
    configure_mysql_root_and_user
    SKIP_COUNT=\$((SKIP_COUNT + 1))
    return 0
  fi

  if is_rhel; then
    warn "RHEL/CentOS 离线安装 MySQL 需手动处理, 跳过"
    FAIL_LIST+=("MySQL: RHEL 离线安装暂不支持")
    return 1
  fi

  local apt_cfg=\$(ls \$PKG_DIR/mysql-apt-config_*.deb 2>/dev/null | head -1) || true
  if [ -z "\$apt_cfg" ]; then
    err "MySQL APT Config 离线包不存在"
    FAIL_LIST+=("MySQL: 离线包缺失")
    return 1
  fi

  info "配置 MySQL APT 源..."
  DEBIAN_FRONTEND=noninteractive dpkg -i "\$apt_cfg" 2>/dev/null || true

  info "安装 MySQL Server (需要外网拉取包)..."
  apt-get update -qq 2>/dev/null || true
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq mysql-server 2>/dev/null || true

  if command -v mysql >/dev/null 2>&1; then
    local mysql_svc=\$(systemctl list-units --type=service --no-legend 2>/dev/null | grep -iE 'mysql|mysqld|maria' | awk '{print \$1}' | head -1)
    mysql_svc=\${mysql_svc:-mysql}
    systemctl enable "\$mysql_svc" 2>/dev/null || true
    systemctl start "\$mysql_svc" 2>/dev/null || true
    sleep 3
    configure_mysql_root_and_user
    ok "MySQL 安装成功: \$(mysql --version 2>&1 | head -1) (服务: \$mysql_svc)"
    SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
  else
    warn "MySQL 安装可能需要外网, 离线环境请手动安装"
    FAIL_LIST+=("MySQL: 安装失败 (可能需要外网)")
  fi
}

# ====== Redis 7 ======
install_redis() {
  header "Redis 7"
  if command -v redis-server >/dev/null 2>&1; then
    ok "Redis \$(redis-server --version 2>&1 | head -1 || echo 'installed') 已安装, 跳过"
    SKIP_COUNT=\$((SKIP_COUNT + 1))
    return 0
  fi

  local redis_deb=\$(ls \$PKG_DIR/redis-server_*.deb 2>/dev/null | head -1) || true
  local redis_tools_deb=\$(ls \$PKG_DIR/redis-tools_*.deb 2>/dev/null | head -1) || true

  if [ -n "\$redis_deb" ] || [ -n "\$redis_tools_deb" ]; then
    info "从 deb 包安装 Redis..."
    [ -n "\$redis_tools_deb" ] && dpkg --force-depends -i "\$redis_tools_deb" 2>/dev/null || true
    [ -n "\$redis_deb" ] && dpkg --force-depends -i "\$redis_deb" 2>\$TMPDIR/dpkg_redis.err || true
    dpkg --configure -a 2>/dev/null || true

    if command -v redis-server >/dev/null 2>&1; then
      systemctl enable redis-server 2>/dev/null || true
      ok "Redis 安装成功 (deb 包): \$(redis-server --version 2>&1 | head -1)"
      SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
      return 0
    fi

    local dpkg_err=\$(cat \$TMPDIR/dpkg_redis.err 2>/dev/null | tail -3) || true
    if [ -n "\$dpkg_err" ]; then
      warn "deb 包安装失败: \$dpkg_err"
    else
      warn "deb 包安装后 redis-server 不可用"
    fi
  fi

  warn "离线包中无 Redis deb 包或安装失败"
  info "Redis 为必需组件, 请确保离线包包含 redis-server_*.deb"
  info "或在有外网的环境下执行: apt-get install -y redis-server"
  FAIL_LIST+=("Redis: 离线包缺失或安装失败")
  return 1
}

# ====== Erlang 26 + RabbitMQ 3.13 ======
install_rabbitmq() {
  header "Erlang + RabbitMQ"
  local ERLANG_INSTALL_DIR="\${ENV_HOME}/erlang"
  local need_erlang=false
  if [ ! -x "\${ERLANG_INSTALL_DIR}/bin/erl" ]; then
    need_erlang=true
    warn "Erlang 26 未安装到 \${ERLANG_INSTALL_DIR}, 需要编译"
  fi

  if command -v rabbitmqctl >/dev/null 2>&1 && [ "\$need_erlang" = "false" ]; then
    ok "RabbitMQ 已安装, 跳过"
    SKIP_COUNT=\$((SKIP_COUNT + 1))
    return 0
  fi

  local erlang_src=\$(ls \$PKG_DIR/otp_src_*.tar.gz 2>/dev/null | head -1) || true
  local erlang_deb=\$(ls \$PKG_DIR/erlang_*.deb 2>/dev/null | head -1) || true
  local build_deb=\$(ls \$PKG_DIR/build-essential_*.deb 2>/dev/null | head -1) || true
  local rmq_deb=\$(ls \$PKG_DIR/rabbitmq-server_*.deb 2>/dev/null | head -1) || true

  if [ -z "\$rmq_deb" ]; then
    warn "RabbitMQ deb 包不存在 (可选组件, 不影响核心功能)"
    FAIL_LIST+=("Erlang+RabbitMQ: RabbitMQ deb 包缺失")
    return 1
  fi

  if [ -x "\${ERLANG_INSTALL_DIR}/bin/erl" ]; then
    ok "Erlang 26 已安装: \$(\${ERLANG_INSTALL_DIR}/bin/erl -version 2>&1 | head -1 | sed 's/Erlang (//;s/)//')"
  elif [ -n "\$erlang_src" ]; then
    if command -v erl >/dev/null 2>&1; then
      info "系统 Erlang 已安装: \$(erl -version 2>&1 | head -1 | sed 's/Erlang (//;s/)//')"
      warn "系统 Erlang 版本可能不兼容 RabbitMQ, 将编译安装 Erlang 26..."
    fi
    info "从源码编译 Erlang (使用离线包中的编译依赖)..."

    if [ -n "\$build_deb" ]; then
      info "安装编译依赖 build-essential..."
      dpkg --force-depends -i "\$build_deb" 2>/dev/null || true
    fi

    info "修复可能的依赖问题..."
    dpkg --configure -a 2>/dev/null || true

    if ! command -v make >/dev/null 2>&1; then
      warn "缺少编译工具 (make/gcc), 无法编译 Erlang"
      info "尝试自动安装编译依赖..."
      apt-get install -y --no-install-recommends build-essential gcc g++ make libc6-dev 2>/dev/null || {
        FAIL_LIST+=("Erlang: 编译工具缺失且无法安装")
        info "安装 RabbitMQ (无 Erlang)..."
        dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
        dpkg --configure -a 2>/dev/null || true
        return 1
      }
    fi

    info "make \$(make --version 2>&1 | head -1), gcc \$(gcc --version 2>&1 | head -1 | awk '{print \$3}')"

    info "检查 Erlang 编译依赖..."
    local missing_deps=""
    for dep in libssl-dev libncurses-dev; do
      if ! dpkg -l "\$dep" 2>/dev/null | grep -q '^ii'; then
        missing_deps="\$missing_deps \$dep"
      fi
    done
    if [ -n "\$missing_deps" ]; then
      info "安装缺失的编译依赖:\$missing_deps ..."
      apt-get install -y --no-install-recommends \$missing_deps 2>/dev/null || {
        warn "部分编译依赖安装失败, Erlang 编译可能报错"
        warn "如有外网, 请手动执行: apt-get install -y\$missing_deps"
      }
    fi

    local ERLANG_SRC_DIR="\${ENV_HOME}/erlang-src"
    local ERLANG_INSTALL_DIR="\${ENV_HOME}/erlang"
    mkdir -p "\$ERLANG_SRC_DIR"

    info "解压 Erlang 源码 (\$(du -h "\$erlang_src" | cut -f1))..."
    tar -xzf "\$erlang_src" -C "\$ERLANG_SRC_DIR" --strip-components=1 || {
      warn "Erlang 源码解压失败"
      FAIL_LIST+=("Erlang: 源码解压失败")
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    }

    cd "\$ERLANG_SRC_DIR" || {
      warn "无法进入源码目录"
      FAIL_LIST+=("Erlang: 源码目录异常")
      cd \$SCRIPT_DIR
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    }

    info "配置 Erlang (禁用 GUI 组件加速, 约 1-2 分钟)..."
    local configure_rc=0
    ./configure --prefix="\${ERLANG_INSTALL_DIR}" \\
      --without-wx --without-odbc --without-javac \\
      --disable-hipe --without-jinterface \\
      --without-cosEvent --without-cosTime --without-cosProperty \\
      --without-cosTransactions --without-cosNotification \\
      --without-ic --without-megaco --without-orber \\
      --without-percept --without-snmp --without-common_test \\
      >\$TMPDIR/erlang_configure.log 2>&1 || configure_rc=\$?

    if [ \$configure_rc -ne 0 ]; then
      warn "Erlang configure 失败, 查看: \$TMPDIR/erlang_configure.log"
      tail -10 \$TMPDIR/erlang_configure.log 2>/dev/null
      FAIL_LIST+=("Erlang: configure 失败")
      cd \$SCRIPT_DIR
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    fi
    ok "Erlang configure 完成"

    info "编译 Erlang (make -j\$(nproc), 约 10-20 分钟, 请耐心等待)..."
    local make_rc=0
    make -j\$(nproc) >\$TMPDIR/erlang_make.log 2>&1 || make_rc=\$?
    if [ \$make_rc -ne 0 ]; then
      warn "Erlang 编译失败, 查看: \$TMPDIR/erlang_make.log"
      tail -15 \$TMPDIR/erlang_make.log 2>/dev/null
      FAIL_LIST+=("Erlang: make 编译失败")
      cd \$SCRIPT_DIR
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    fi
    ok "Erlang 编译完成"

    info "安装 Erlang 到 \${ERLANG_INSTALL_DIR}..."
    local install_rc=0
    make install >\$TMPDIR/erlang_install.log 2>&1 || install_rc=\$?
    if [ \$install_rc -ne 0 ]; then
      warn "Erlang make install 失败, 查看: \$TMPDIR/erlang_install.log"
      tail -5 \$TMPDIR/erlang_install.log 2>/dev/null
      FAIL_LIST+=("Erlang: install 失败")
      cd \$SCRIPT_DIR
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    fi

    ln -sf \${ERLANG_INSTALL_DIR}/bin/erl /usr/local/bin/erl 2>/dev/null || true
    ln -sf \${ERLANG_INSTALL_DIR}/bin/erlc /usr/local/bin/erlc 2>/dev/null || true

    echo 'export PATH=/opt/autowin-env/erlang/bin:\$PATH' > /etc/profile.d/autowin-erlang.sh
    echo 'export ERLANG_HOME=/opt/autowin-env/erlang' >> /etc/profile.d/autowin-erlang.sh

    export PATH="\${ERLANG_INSTALL_DIR}/bin:\${PATH}"
    cd \$SCRIPT_DIR

    if \${ERLANG_INSTALL_DIR}/bin/erl -version >/dev/null 2>&1; then
      ok "Erlang 编译安装成功: \$(\${ERLANG_INSTALL_DIR}/bin/erl -version 2>&1 | head -1 | sed 's/Erlang (//;s/)//')"
      SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
    else
      warn "Erlang 安装后验证失败"
      FAIL_LIST+=("Erlang: 安装验证失败")
      dpkg -i --force-depends "\$rmq_deb" 2>/dev/null || true
      return 1
    fi
  else
    if command -v erl >/dev/null 2>&1; then
      info "系统 Erlang 已安装: \$(erl -version 2>&1 | head -1)"
    else
      warn "未找到 Erlang 安装包 (源码), RabbitMQ 可能无法启动"
      info "提示: 可在有外网时执行: apt-get install -y erlang"
    fi
  fi

  info "安装 RabbitMQ..."
  dpkg -i --force-depends "\$rmq_deb" 2>\$TMPDIR/dpkg_rmq.err || true

  apt-mark hold rabbitmq-server 2>/dev/null || true

  mkdir -p /etc/rabbitmq
  if [ ! -f /etc/rabbitmq/rabbitmq-env.conf ] || ! grep -q 'HORUS_DISABLED' /etc/rabbitmq/rabbitmq-env.conf 2>/dev/null; then
    echo 'RABBITMQ_HORUS_DISABLED=1' >> /etc/rabbitmq/rabbitmq-env.conf
  fi

  if [ -d "\${ERLANG_INSTALL_DIR:-/opt/autowin-env/erlang}/bin" ]; then
    mkdir -p /etc/systemd/system/rabbitmq-server.service.d
    cat > /etc/systemd/system/rabbitmq-server.service.d/erlang-path.conf << 'RMQEOF'
[Service]
Environment="PATH=/opt/autowin-env/erlang/bin:/usr/bin:/bin"
Environment="ERLANG_HOME=/opt/autowin-env/erlang"
Environment="RABBITMQ_HORUS_DISABLED=1"
RMQEOF
    systemctl daemon-reload
    info "已配置 RabbitMQ 使用编译的 Erlang 26 + 禁用 horus JIT"
  fi

  systemctl enable rabbitmq-server 2>/dev/null || true
  systemctl start rabbitmq-server 2>/dev/null || true

  if command -v rabbitmqctl >/dev/null 2>&1; then
    if systemctl is-active --quiet rabbitmq-server 2>/dev/null; then
      ok "RabbitMQ 安装成功 (服务运行中)"
      info "配置 RabbitMQ 用户..."
      rabbitmqctl wait /var/lib/rabbitmq/mnesia/*.pid 2>/dev/null || sleep 5
      rabbitmqctl add_user "\${RABBITMQ_USER}" "\${RABBITMQ_PASSWORD}" 2>/dev/null || true
      rabbitmqctl set_user_tags "\${RABBITMQ_USER}" administrator 2>/dev/null || true
      rabbitmqctl set_permissions -p / "\${RABBITMQ_USER}" ".*" ".*" ".*" 2>/dev/null || true
      rabbitmqctl delete_user guest 2>/dev/null || true
      ok "RabbitMQ 用户 \${RABBITMQ_USER} 已创建, guest 已禁用"
      SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
    else
      warn "RabbitMQ 已安装但服务未运行, 尝试修复..."
      sleep 3
      systemctl restart rabbitmq-server 2>/dev/null || true
      sleep 5
      if systemctl is-active --quiet rabbitmq-server 2>/dev/null; then
        ok "RabbitMQ 服务启动成功"
        SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
      else
        warn "RabbitMQ 服务启动失败 (可选组件)"
        info "排查: journalctl -xeu rabbitmq-server --no-pager | tail -30"
        info "手动启动: systemctl restart rabbitmq-server"
        FAIL_LIST+=("RabbitMQ: 服务启动失败 (已安装)")
      fi
    fi
  else
    local rmq_err=\$(cat \$TMPDIR/dpkg_rmq.err 2>/dev/null | tail -3)
    warn "RabbitMQ 安装失败 (可选组件): \$(echo \"\$rmq_err\" | tr '\\n' ' ')"
    FAIL_LIST+=("Erlang+RabbitMQ: 安装失败")
  fi
}

# ====== MinIO ======
install_minio() {
  header "MinIO"
  if command -v minio >/dev/null 2>&1; then
    ok "MinIO \$(minio --version 2>/dev/null | head -1 || echo 'installed') 已安装, 跳过"
    SKIP_COUNT=\$((SKIP_COUNT + 1))
    return 0
  fi

  local minio_bin="\$PKG_DIR/minio"
  if [ ! -f "\$minio_bin" ]; then
    err "MinIO 离线包不存在"
    FAIL_LIST+=("MinIO: 离线包缺失")
    return 1
  fi

  info "验证 MinIO 二进制文件..."
  local minio_size=\$(stat -c%s "\$minio_bin" 2>/dev/null || echo "0")
  if [ "\$minio_size" -lt 1048576 ]; then
    err "MinIO 二进制文件异常 (仅 \${minio_size} 字节, 可能下载损坏)"
    head -c 200 "\$minio_bin" 2>/dev/null | grep -qi "html\|404\|error" && err "文件内容为 HTML 错误页, 非二进制文件"
    FAIL_LIST+=("MinIO: 二进制文件损坏")
    return 1
  fi

  local minio_head=\$(head -c 4 "\$minio_bin" 2>/dev/null | xxd -p 2>/dev/null || echo "")
  if [ -n "\$minio_head" ] && [ "\$minio_head" != "7f454c46" ]; then
    if head -c 200 "\$minio_bin" 2>/dev/null | grep -qi "html\|404\|error"; then
      err "MinIO 文件为 HTML 错误页, 非二进制文件"
      FAIL_LIST+=("MinIO: 文件损坏 (HTML)")
      return 1
    fi
    warn "MinIO 非 ELF 格式 (magic: \${minio_head:-unknown}), 继续尝试..."
  fi

  info "安装 MinIO 到 \$ENV_HOME/minio/..."
  mkdir -p "\$ENV_HOME/minio/bin" "\$ENV_HOME/minio/data"
  cp -f "\$minio_bin" "\$ENV_HOME/minio/bin/minio"
  chmod +x "\$ENV_HOME/minio/bin/minio"

  if ! \$ENV_HOME/minio/bin/minio --version >/dev/null 2>&1; then
    err "MinIO 二进制文件无法执行 (架构不兼容或文件损坏)"
    FAIL_LIST+=("MinIO: 二进制无法执行")
    return 1
  fi

  ln -sf \$ENV_HOME/minio/bin/minio /usr/local/bin/minio 2>/dev/null || true

  useradd -r -s /sbin/nologin minio-user 2>/dev/null || true
  chown -R minio-user:minio-user "\$ENV_HOME/minio/data"
  chown minio-user:minio-user "\$ENV_HOME/minio/bin/minio"

  cat > /etc/systemd/system/minio.service << MSEOF
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=\${MINIO_ACCESS_KEY}"
Environment="MINIO_ROOT_PASSWORD=\${MINIO_SECRET_KEY}"
ExecStart=\${ENV_HOME}/minio/bin/minio server \${ENV_HOME}/minio/data --console-address ":9001"
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
MSEOF

  systemctl daemon-reload
  systemctl enable minio 2>/dev/null || true
  systemctl start minio 2>/dev/null || true

  sleep 3
  if systemctl is-active --quiet minio 2>/dev/null; then
    ok "MinIO 安装成功 (控制台: http://127.0.0.1:9001)"
  else
    warn "MinIO 服务启动失败, 检查日志: journalctl -u minio --no-pager -n 20"
    warn "手动测试: \$ENV_HOME/minio/bin/minio --version"
    FAIL_LIST+=("MinIO: 服务启动失败")
    return 1
  fi
  SUCCESS_COUNT=\$((SUCCESS_COUNT + 1))
}

# ====== 主流程 ======
echo -e "\${CYAN}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║   AutoWin Studio v${SERVER_VERSION} 基础环境离线安装          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "\${NC}"

detect_os
info "操作系统: \${OS_ID} \${OS_VERSION} (\$(uname -m))"

echo -e "\${BOLD}本脚本将安装以下组件 (已安装的自动跳过):\${NC}"
echo "  1/5 - JDK 17        → Java 运行环境 (必需)"
echo "  2/5 - MySQL 8.0     → 数据库 (必需, 需外网拉取包)"
echo "  3/5 - Redis 7       → 缓存服务 (必需, deb 包)"
echo "  4/5 - MinIO         → 对象存储 (可选)"
echo "  5/5 - Erlang+RabbitMQ → 消息队列 (可选, 放最后避免依赖冲突)"
echo ""

echo -e "\${BOLD}可用离线包:\${NC}"
ls "\$PKG_DIR/" 2>/dev/null | sed 's/^/  • /' || echo "  (无)"
echo ""

read -rp "是否继续安装? [Y/n]: " confirm
case "\${confirm}" in
  n|no|N|NO) err "用户取消"; exit 1 ;;
esac

echo ""
echo -e "\${CYAN}\${BOLD}── 组件密码配置 ──\${NC}"
echo -e "  回车使用默认值, 生产环境建议设置自定义密码"
echo ""

MYSQL_ROOT_PASSWORD_DEFAULT="autowin_root_2024"
read -rsp "  MySQL root 密码     [默认: \${MYSQL_ROOT_PASSWORD_DEFAULT}]: " input; echo ""
MYSQL_ROOT_PASSWORD="\${input:-\$MYSQL_ROOT_PASSWORD_DEFAULT}"

MYSQL_APP_USER_DEFAULT="autowin"
MYSQL_APP_PASSWORD_DEFAULT="autowin_pass"
read -rp "  MySQL 业务用户      [默认: \${MYSQL_APP_USER_DEFAULT}]: " input
MYSQL_APP_USER="\${input:-\$MYSQL_APP_USER_DEFAULT}"
read -rsp "  MySQL 业务密码      [默认: \${MYSQL_APP_PASSWORD_DEFAULT}]: " input; echo ""
MYSQL_APP_PASSWORD="\${input:-\$MYSQL_APP_PASSWORD_DEFAULT}"

MINIO_ACCESS_KEY_DEFAULT="minioadmin"
MINIO_SECRET_KEY_DEFAULT="minioadmin"
read -rp "  MinIO Access Key    [默认: \${MINIO_ACCESS_KEY_DEFAULT}]: " input
MINIO_ACCESS_KEY="\${input:-\$MINIO_ACCESS_KEY_DEFAULT}"
read -rsp "  MinIO Secret Key    [默认: \${MINIO_SECRET_KEY_DEFAULT}]: " input; echo ""
MINIO_SECRET_KEY="\${input:-\$MINIO_SECRET_KEY_DEFAULT}"

RABBITMQ_USER_DEFAULT="autowin"
RABBITMQ_PASSWORD_DEFAULT="autowin_mq_2024"
read -rp "  RabbitMQ 用户       [默认: \${RABBITMQ_USER_DEFAULT}]: " input
RABBITMQ_USER="\${input:-\$RABBITMQ_USER_DEFAULT}"
read -rsp "  RabbitMQ 密码       [默认: \${RABBITMQ_PASSWORD_DEFAULT}]: " input; echo ""
RABBITMQ_PASSWORD="\${input:-\$RABBITMQ_PASSWORD_DEFAULT}"

echo ""
echo -e "\${BOLD}密码配置确认:\${NC}"
echo "  MySQL root:    ******"
echo "  MySQL 业务:    \${MYSQL_APP_USER} / ******"
echo "  MinIO:         \${MINIO_ACCESS_KEY} / ******"
echo "  RabbitMQ:      \${RABBITMQ_USER} / ******"
echo ""
read -rp "确认以上配置? [Y/n]: " confirm
case "\${confirm}" in
  n|no|N|NO) err "用户取消"; exit 1 ;;
esac

install_jdk
install_mysql
install_redis
install_minio
install_rabbitmq

echo ""
echo -e "\${GREEN}\${BOLD}═══════════════════════════════════════════════════════════\${NC}"
echo -e "\${GREEN}\${BOLD}       基础环境离线安装完成\${NC}"
echo -e "\${GREEN}\${BOLD}═══════════════════════════════════════════════════════════\${NC}"
echo ""
echo "  安装结果: \${SUCCESS_COUNT:-0} 成功 / \${SKIP_COUNT:-0} 跳过 / \${#FAIL_LIST[@]} 失败"
if [ \${#FAIL_LIST[@]} -gt 0 ] 2>/dev/null; then
  echo ""
  echo -e "  \${YELLOW}失败项:\${NC}"
  for item in "\${FAIL_LIST[@]:-}"; do
    [ -n "\$item" ] && echo "    • \$item"
  done
fi

mkdir -p "\$ENV_HOME/config"
cat > "\$ENV_HOME/config/credentials.env" << CREEOF
# AutoWin Studio 基础环境凭据 (由 env-install.sh 生成)
# 此文件包含敏感信息, 请妥善保管
AUTOWIN_DB_HOST=127.0.0.1
AUTOWIN_DB_PORT=3306
AUTOWIN_DB_NAME=autowin_studio
AUTOWIN_DB_USER=\${MYSQL_APP_USER}
AUTOWIN_DB_PASSWORD=\${MYSQL_APP_PASSWORD}
AUTOWIN_DB_ROOT_USER=root
AUTOWIN_DB_ROOT_PASSWORD=\${MYSQL_ROOT_PASSWORD}
AUTOWIN_REDIS_HOST=127.0.0.1
AUTOWIN_REDIS_PORT=6379
AUTOWIN_RABBITMQ_HOST=127.0.0.1
AUTOWIN_RABBITMQ_PORT=5672
AUTOWIN_RABBITMQ_USER=\${RABBITMQ_USER}
AUTOWIN_RABBITMQ_PASSWORD=\${RABBITMQ_PASSWORD}
AUTOWIN_MINIO_ENDPOINT=http://127.0.0.1:9000
AUTOWIN_MINIO_ACCESS_KEY=\${MINIO_ACCESS_KEY}
AUTOWIN_MINIO_SECRET_KEY=\${MINIO_SECRET_KEY}
CREEOF
chmod 600 "\$ENV_HOME/config/credentials.env"
ok "凭据已保存到 \$ENV_HOME/config/credentials.env (权限 600)"
echo ""
echo "  安装目录: \$ENV_HOME/"
echo "  ├── jdk/          → JDK 17 (\$ENV_HOME/jdk/bin/java)"
echo "  ├── erlang/       → Erlang 26 (\$ENV_HOME/erlang/bin/erl)"
echo "  └── minio/"
echo "      ├── bin/minio"
echo "      └── data/"
echo ""
echo "  系统组件 (deb 包安装):"
echo "  └── Redis 7       → /usr/bin/redis-server (systemd: redis-server)"
echo "  └── RabbitMQ 3.13 → /usr/sbin/rabbitmqctl (systemd: rabbitmq-server)"
echo ""
echo "  一键管理: \$ENV_HOME/bin/env-ctl.sh {start|stop|restart|status} [组件名]"
echo ""

mkdir -p "\$ENV_HOME/bin"
cat > "\$ENV_HOME/bin/env-ctl.sh" << 'CTLEOF'
#!/bin/bash
ENV_HOME="/opt/autowin-env"

RED='\\033[0;31m'; GREEN='\\033[0;32m'; YELLOW='\\033[1;33m'; CYAN='\\033[0;36m'; NC='\\033[0m'

detect_mysql_service() {
  if systemctl is-active --quiet mysql 2>/dev/null || systemctl list-unit-files mysql.service >/dev/null 2>&1; then
    echo "mysql"
  elif systemctl is-active --quiet mysqld 2>/dev/null || systemctl list-unit-files mysqld.service >/dev/null 2>&1; then
    echo "mysqld"
  else
    systemctl list-units --type=service --no-legend 2>/dev/null | grep -iE 'mysql|mysqld' | awk '{print $1}' | head -1 || echo "mysql"
  fi
}

MYSQL_SVC=\$(detect_mysql_service)
SERVICES="redis-server \$MYSQL_SVC rabbitmq-server minio"
ALIASES="redis:redis-server mysql:\$MYSQL_SVC rabbitmq:rabbitmq-server minio:minio"

check_cmd() {
  local name="\$1"
  local cmd="\$2"
  local version_cmd="\$3"
  local found=false
  if [ -x "\$cmd" ] 2>/dev/null; then
    found=true
  elif command -v "\$cmd" >/dev/null 2>&1; then
    found=true
  fi
  if \$found; then
    local ver=""
    [ -n "\$version_cmd" ] && ver="\$(eval "\$version_cmd" 2>/dev/null | head -1)"
    echo -e "\${GREEN}[可用]\${NC} \$name  \${ver}"
  else
    echo -e "\${RED}[未安装]\${NC} \$name"
  fi
}

resolve_service() {
  local name="\$1"
  for mapping in \$ALIASES; do
    local alias="\${mapping%%:*}"
    local svc="\${mapping##*:}"
    if [ "\$name" = "\$alias" ]; then echo "\$svc"; return; fi
  done
  echo "\$name"
}

svc_status() {
  local svc="\$1"
  if systemctl is-active --quiet "\$svc" 2>/dev/null; then
    echo -e "\${GREEN}[运行中]\${NC} \$svc"
  else
    echo -e "\${RED}[已停止]\${NC} \$svc"
  fi
}

svc_start()   { systemctl start "\$1" 2>/dev/null; }
svc_stop()    { systemctl stop "\$1" 2>/dev/null; }
svc_restart() { systemctl restart "\$1" 2>/dev/null; }

do_action() {
  local action="\$1"
  local svc="\$2"
  case "\$action" in
    start)   svc_start "\$svc";; 
    stop)    svc_stop "\$svc";; 
    restart) svc_restart "\$svc";; 
    status)  svc_status "\$svc";; 
  esac
}

show_status() {
  echo -e "\${CYAN}── 服务状态 ──\${NC}"
  for svc in \$SERVICES; do
    svc_status "\$svc"
  done
  echo ""
  echo -e "\${CYAN}── 基础组件 ──\${NC}"
  check_cmd "JDK 17" "java" "java -version 2>&1"
  if [ -x "\$ENV_HOME/erlang/bin/erl" ] 2>/dev/null; then
    check_cmd "Erlang 26" "\$ENV_HOME/erlang/bin/erl" "\$ENV_HOME/erlang/bin/erl -version 2>&1"
  else
    local erl_path=""
    for p in /usr/bin/erl /usr/local/bin/erl /usr/lib/erlang/bin/erl; do
      if [ -x "\$p" ] 2>/dev/null; then erl_path="\$p"; break; fi
    done
    if [ -z "\$erl_path" ]; then erl_path=\$(command -v erl 2>/dev/null); fi
    if [ -n "\$erl_path" ]; then
      local erl_ver=\$(\$erl_path -version 2>&1 | head -1)
      echo -e "\${GREEN}[可用]\${NC} Erlang (系统)  \${erl_ver}"
    else
      echo -e "\${RED}[未安装]\${NC} Erlang"
    fi
  fi
  check_cmd "MinIO Server" "\$ENV_HOME/minio/bin/minio" "\$ENV_HOME/minio/bin/minio --version 2>&1"
}

ACTION="\$1"
TARGET="\$2"

if [ -z "\$ACTION" ]; then
  echo "用法: \$0 {start|stop|restart|status} [redis|mysql|rabbitmq|minio]"
  echo ""
  echo "  \$0 status           查看所有服务和组件状态"
  echo "  \$0 start            启动所有服务"
  echo "  \$0 stop             停止所有服务"
  echo "  \$0 restart          重启所有服务"
  echo "  \$0 start redis      仅启动 Redis"
  echo "  \$0 status rabbitmq  仅查看 RabbitMQ 状态"
  exit 1
fi

if [ "\$(id -u)" -ne 0 ]; then
  echo "请使用 sudo 执行"
  exit 1
fi

if [ "\$ACTION" = "status" ] && [ -z "\$TARGET" ]; then
  show_status
elif [ -n "\$TARGET" ]; then
  RESOLVED=\$(resolve_service "\$TARGET")
  do_action "\$ACTION" "\$RESOLVED"
else
  for svc in \$SERVICES; do
    do_action "\$ACTION" "\$svc"
  done
fi
CTLEOF
chmod +x "\$ENV_HOME/bin/env-ctl.sh"

echo "  下一步: 安装服务端应用"
echo "    cd /opt"
echo "    tar -xzf autowin-server-*.tar.gz"
echo "    cd autowin-server-*"
echo "    sudo bash deploy/install.sh --offline"
echo ""
`;
  fs.writeFileSync(path.join(envPath, "env-install.sh"), installSh);

  onProgress("[离线包] 转换脚本换行符...");
  let shContent = fs.readFileSync(path.join(envPath, "env-install.sh"), "utf8");
  shContent = shContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  fs.writeFileSync(path.join(envPath, "env-install.sh"), shContent, "utf8");

  const uninstallShPath = path.join(__dirname, "..", "deploy", "env-uninstall.sh");
  if (fs.existsSync(uninstallShPath)) {
    fs.copyFileSync(uninstallShPath, path.join(envPath, "env-uninstall.sh"));
    let uninstContent = fs.readFileSync(path.join(envPath, "env-uninstall.sh"), "utf8");
    uninstContent = uninstContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    fs.writeFileSync(path.join(envPath, "env-uninstall.sh"), uninstContent, "utf8");
    onProgress("[离线包] env-uninstall.sh 已加入");
  } else {
    onProgress("[离线包] ⚠️ deploy/env-uninstall.sh 不存在，跳过");
  }

  const readmeContent = `# AutoWin Studio v${SERVER_VERSION} 基础环境离线包

## 使用方法

### 1. 上传到目标机器
scp autowin-env-*.tar.gz root@target:/opt/

### 2. 解压并安装基础环境
cd /opt
tar -xzf autowin-env-*.tar.gz
cd autowin-env-*
sudo bash env-install.sh

### 3. 安装完成后，继续部署服务端
cd /opt
tar -xzf autowin-server-*.tar.gz
cd autowin-server-*
sudo bash deploy/install.sh --offline

### 卸载基础环境
sudo bash env-uninstall.sh --all -y

## 包含组件
| 组件 | 版本 | 文件 | 安装方式 |
|------|------|------|----------|
| JDK | 17.0.12 Temurin | packages/jdk17.tar.gz | 解压安装 |
| MySQL | 8.0 APT Config | packages/mysql-apt-config_*.deb | dpkg + apt (需外网) |
| Redis | 7.0.3 | packages/redis-server_*.deb + redis-tools_*.deb | dpkg 安装 (Redis 官方源) |
| RabbitMQ | 3.13.7 | packages/rabbitmq-server_*.deb | dpkg 安装 |
| Erlang | 26.2.5.9 | packages/otp_src_*.tar.gz | 源码编译 (预下载编译依赖) |
| MinIO | latest | packages/minio | 二进制复制 + systemd |

## 安装策略
- 已安装的组件自动跳过
- Redis/RabbitMQ/MinIO 使用预编译包, 无需源码编译
- Erlang 使用源码编译 (离线包包含编译依赖 build-essential, 禁用 GUI 组件加速)
- MySQL APT Config 仅配置源，安装 MySQL Server 需要外网拉取包
- MinIO 自动配置 systemd 服务并启动
- 所有组件安装后自动配置 systemd 开机自启

## 卸载说明
- 使用 env-uninstall.sh 可一键卸载所有基础环境组件
- 支持选择性卸载: --jdk / --mysql / --redis / --rabbitmq / --minio / --app
- 支持一键全卸: --all
- 卸载不成功时脚本会自动输出兜底方案
- 详见 SERVER_DEPLOYMENT.md 文档

## 注意事项
- 所有二进制文件均从国内镜像源下载（腾讯云、清华源、Redis 官方、GitHub）
- 组件会缓存到 release/.env-cache/ 目录，后续打包直接复用无需重新下载
- 如某组件下载失败可手动放入 .env-cache/ 后重新打包
- 离线环境请确保所有依赖的 deb 包均已在 packages/ 目录中
`;
  fs.writeFileSync(path.join(envPath, "README.txt"), readmeContent);

  onProgress("[离线包] 创建 tar.gz...");
  const gzPath = path.join(DIST_DIR, `${envName}.tar.gz`);
  const isWin = process.platform === "win32";
  if (isWin) {
    await runServerCommand("tar", ["-czf", gzPath, "-C", DIST_DIR, envName], DIST_DIR, onProgress);
  } else {
    await runServerCommand("tar", ["-czf", `${envName}.tar.gz`, envName], DIST_DIR, onProgress);
  }

  if (fs.existsSync(gzPath)) {
    const stat = fs.statSync(gzPath);
    const sizeMB = (stat.size / 1024 / 1024).toFixed(1);
    onProgress(`[OK] 离线环境包完成: ${gzPath} (${sizeMB} MB, ${successCount}/${downloads.length} 组件, ${skipCount} 缓存命中)`);
    if (fs.existsSync(envPath)) fs.rmSync(envPath, { recursive: true, force: true });
    return { success: true, gzPath, sizeMB, outputDir: DIST_DIR, successCount, skipCount, total: downloads.length };
  } else {
    throw new Error("离线环境包打包失败!");
  }
}

async function licenseGenKeys(keyDir, onProgress) {
  const licenseSrc = path.join(SERVER_DIR, "src", "main", "java", "com", "autowin", "studio", "license");
  const licenseClasses = path.join(SERVER_DIR, "target", "license-classes");
  fs.mkdirSync(licenseClasses, { recursive: true });

  onProgress("[License] 编译 License 工具...");
  const javaFiles = fs.readdirSync(licenseSrc)
    .filter(f => f.endsWith(".java"))
    .map(f => path.join(licenseSrc, f));

  try {
    await runServerCommand("javac", ["-d", licenseClasses, "-source", "17", "-target", "17", ...javaFiles], SERVER_DIR, onProgress);
  } catch (e) {
    onProgress("[License] 编译警告 (可忽略)");
  }

  const outputDir = keyDir || "license-keys";
  onProgress(`[License] 生成 RSA-2048 密钥对到 ${outputDir}...`);

  await runServerCommand("java", ["-cp", licenseClasses, "com.autowin.studio.license.LicenseTool", "gen-keys", outputDir], SERVER_DIR, onProgress);

  const keyDirPath = path.isAbsolute(outputDir) ? outputDir : path.join(SERVER_DIR, outputDir);
  const privateKey = path.join(keyDirPath, "private.key");
  const publicKey = path.join(keyDirPath, "public.key");

  if (fs.existsSync(privateKey) && fs.existsSync(publicKey)) {
    onProgress("[OK] 密钥对生成成功");
    return { success: true, keyDir: keyDirPath, privateKey, publicKey };
  } else {
    throw new Error("密钥对文件未找到，生成可能失败");
  }
}

async function licenseGenLicense(options, onProgress) {
  const licenseSrc = path.join(SERVER_DIR, "src", "main", "java", "com", "autowin", "studio", "license");
  const licenseClasses = path.join(SERVER_DIR, "target", "license-classes");
  fs.mkdirSync(licenseClasses, { recursive: true });

  onProgress("[License] 编译 License 工具...");
  const javaFiles = fs.readdirSync(licenseSrc)
    .filter(f => f.endsWith(".java"))
    .map(f => path.join(licenseSrc, f));

  try {
    await runServerCommand("javac", ["-d", licenseClasses, "-source", "17", "-target", "17", ...javaFiles], SERVER_DIR, onProgress);
  } catch (e) {
    onProgress("[License] 编译警告 (可忽略)");
  }

  const args = ["gen-license"];
  if (options.keyDir) args.push("--key-dir", options.keyDir);
  if (options.subject) args.push("--subject", options.subject);
  if (options.days) args.push("--days", String(options.days));
  if (options.permanent) args.push("--permanent");
  if (options.machineCode) args.push("--machine-code", options.machineCode);
  if (options.orgName) args.push("--org-name", options.orgName);
  if (options.maxUsers) args.push("--max-users", String(options.maxUsers));
  if (options.maxDevices) args.push("--max-devices", String(options.maxDevices));
  if (options.output) args.push("--output", options.output);

  onProgress("[License] 生成 License 文件...");

  await runServerCommand("java", ["-cp", licenseClasses, "com.autowin.studio.license.LicenseTool", ...args], SERVER_DIR, onProgress);

  const licPath = options.output || "license.lic";
  const fullLicPath = path.isAbsolute(licPath) ? licPath : path.join(SERVER_DIR, licPath);
  if (fs.existsSync(fullLicPath)) {
    onProgress("[OK] License 文件生成成功");
    return { success: true, licensePath: fullLicPath };
  } else {
    onProgress("[OK] License 生成命令已执行 (请检查输出)");
    return { success: true, licensePath: fullLicPath };
  }
}

async function licenseVerify(licFile, keyDir, onProgress) {
  const licenseSrc = path.join(SERVER_DIR, "src", "main", "java", "com", "autowin", "studio", "license");
  const licenseClasses = path.join(SERVER_DIR, "target", "license-classes");
  fs.mkdirSync(licenseClasses, { recursive: true });

  onProgress("[License] 编译 License 工具...");
  const javaFiles = fs.readdirSync(licenseSrc)
    .filter(f => f.endsWith(".java"))
    .map(f => path.join(licenseSrc, f));

  try {
    await runServerCommand("javac", ["-d", licenseClasses, "-source", "17", "-target", "17", ...javaFiles], SERVER_DIR, onProgress);
  } catch (e) {
    onProgress("[License] 编译警告 (可忽略)");
  }

  const args = ["verify", licFile, keyDir || "license-keys"];
  onProgress(`[License] 验证 ${licFile}...`);

  await runServerCommand("java", ["-cp", licenseClasses, "com.autowin.studio.license.LicenseTool", ...args], SERVER_DIR, onProgress);
  return { success: true };
}

ipcMain.handle("server-env-check", async () => {
  return checkServerEnvironment();
});

ipcMain.handle("server-compile", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await serverCompile(sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("server-package", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await serverPackage(sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("server-docker", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await serverDocker(sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("server-full-build", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    sendProgress("═══ 完整构建流程 ═══");
    const compileResult = await serverCompile(sendProgress);
    const packageResult = await serverPackage(sendProgress);
    sendProgress("═══ 构建完成! ═══");
    return { success: true, compileResult, packageResult, outputDir: packageResult.outputDir || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("server-env-package", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await serverEnvPackage(sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("license-gen-keys", async (event, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await licenseGenKeys(options?.keyDir, sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("license-gen-license", async (event, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await licenseGenLicense(options || {}, sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("license-verify", async (event, options) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("server-progress", { message });
    }
  };
  try {
    const result = await licenseVerify(options.licFile, options.keyDir, sendProgress);
    return { success: true, ...result };
  } catch (err) {
    return { success: false, error: err.message };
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
