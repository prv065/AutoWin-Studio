/**
 * AutoWin Studio 打包 GUI 工具
 * 提供图形化界面配置打包参数
 */

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { spawn, execSync } = require("node:child_process");
const { AutoWinPackager } = require("./AutoWinPackager");

const ROOT = path.join(__dirname, "..");

// 创建窗口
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

// 获取所有本地分支
function getBranches() {
  try {
    const output = execSync("git branch --list", {
      cwd: ROOT,
      encoding: "utf8"
    });
    return output
      .split("\n")
      .filter(line => line.trim())
      .map(line => line.replace(/^\*?\s+/, "").trim());
  } catch {
    return ["main"];
  }
}

// 获取当前分支
function getCurrentBranch() {
  try {
    const output = execSync("git branch --show-current", {
      cwd: ROOT,
      encoding: "utf8"
    });
    return output.trim() || "main";
  } catch {
    return "main";
  }
}

// 切换分支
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

// 检查是否有未提交更改
function hasUncommittedChanges() {
  try {
    const output = execSync("git status --porcelain", {
      cwd: ROOT,
      encoding: "utf8"
    });
    return output.trim().length > 0;
  } catch {
    return false;
  }
}

// IPC: 获取分支列表
ipcMain.handle("get-branches", () => {
  return {
    branches: getBranches(),
    current: getCurrentBranch(),
    hasChanges: hasUncommittedChanges()
  };
});

// IPC: 执行打包
ipcMain.handle("run-packager", async (event, config) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const sendProgress = (message) => {
    if (win && !win.isDestroyed()) {
      win.webContents.send("packager-progress", { message });
    }
  };

  const originalBranch = getCurrentBranch();

  try {
    // 检查未提交更改
    if (hasUncommittedChanges() && config.branch !== originalBranch) {
      return {
        success: false,
        error: "当前有未提交的更改，请先提交或暂存后再切换分支打包"
      };
    }

    // 切换分支
    if (config.branch !== originalBranch) {
      sendProgress(`切换到分支: ${config.branch}`);
      if (!switchBranch(config.branch)) {
        return {
          success: false,
          error: `无法切换到分支 ${config.branch}`
        };
      }
    }

    sendProgress(`准备打包配置: ${config.productName} v${config.version}`);

    // 复制图标文件（如果是自定义图标）
    let iconPath = config.icon;
    if (config.icon && !config.icon.endsWith("app-icon.ico")) {
      const customIconDest = path.join(ROOT, "build", path.basename(config.icon));
      if (fs.existsSync(config.icon)) {
        fs.copyFileSync(config.icon, customIconDest);
        iconPath = path.basename(config.icon);
      }
    }

    // 构建打包选项
    const options = {
      productName: config.productName,
      appId: config.appId,
      version: config.version,
      icon: iconPath,
      output: config.output,
      skipPython: config.skipPython,
      refreshPython: config.refreshPython
    };

    sendProgress("开始打包...");

    // 临时修改 package.json 的 target 配置
    const packagePath = path.join(ROOT, "package.json");
    const originalPackage = fs.readFileSync(packagePath, "utf8");
    const pkg = JSON.parse(originalPackage);

    // 根据选择的产物设置 target
    if (config.targets && config.targets.length > 0) {
      pkg.build = pkg.build || {};
      pkg.build.win = pkg.build.win || {};
      pkg.build.win.target = config.targets;
    }

    fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2), "utf8");

    let packagerError = null;
    try {
      const packager = new AutoWinPackager(options);
      packager.run();
      sendProgress("打包完成!");
    } catch (err) {
      packagerError = err;
      sendProgress(`打包出错: ${err.message}`);
    }

    // 恢复 package.json
    fs.writeFileSync(packagePath, originalPackage, "utf8");

    // 切回原分支
    if (config.branch !== originalBranch) {
      sendProgress(`切换回原分支: ${originalBranch}`);
      switchBranch(originalBranch);
    }

    if (packagerError) {
      return {
        success: false,
        error: packagerError.message
      };
    }

    // 查找输出文件
    const outputDir = path.join(ROOT, config.output);
    const outputFiles = [];
    if (fs.existsSync(outputDir)) {
      const files = fs.readdirSync(outputDir);
      for (const file of files) {
        if (file.endsWith(".exe")) {
          outputFiles.push(path.join(outputDir, file));
        }
      }
    }

    return {
      success: true,
      log: `打包成功!\n输出文件:\n${outputFiles.map(f => `- ${f}`).join("\n")}`,
      files: outputFiles
    };

  } catch (err) {
    // 确保切回原分支
    if (config.branch !== originalBranch) {
      try {
        switchBranch(originalBranch);
      } catch {}
    }
    return {
      success: false,
      error: err.message
    };
  }
});

// 启动应用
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