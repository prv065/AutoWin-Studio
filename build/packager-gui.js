﻿/**
 * AutoWin Studio 打包 GUI 工具
 * 支持 Windows / Linux / Web（Linux x64 server tar.gz）三种打包模式
 * 内置环境自动检测与修复功能
 */

const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { spawn, execSync, spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");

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
  config.platform = normalizePlatform(config.platform);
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
