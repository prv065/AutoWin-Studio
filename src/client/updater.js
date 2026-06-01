const { app, net, shell, dialog, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const UPDATE_DIR = process.platform === "win32"
  ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "AutoWinStudio", "updates")
  : path.join(os.homedir(), ".autowin-studio", "updates");

let _state = {
  checking: false,
  downloading: false,
  downloadProgress: 0,
  updateAvailable: false,
  latestVersion: null,
  currentVersion: null,
  downloadPath: null,
  sha256: null,
  fileSize: 0,
  changelog: "",
  forceUpdate: false,
  downloaded: false,
  verified: false,
  error: null
};

let _mainWindow = null;
let _apiClient = null;

function initUpdater(mainWindow, apiClient) {
  _mainWindow = mainWindow;
  _apiClient = apiClient;
  fs.mkdirSync(UPDATE_DIR, { recursive: true });
}

function getState() {
  return { ..._state };
}

async function checkForUpdates(currentVersion) {
  if (_state.checking || _state.downloading) return _state;
  _state.checking = true;
  _state.error = null;
  _notifyUI();

  try {
    if (!_apiClient) {
      _state.checking = false;
      _state.error = "API client not initialized";
      _notifyUI();
      return _state;
    }

    const platform = process.platform === "win32" ? "windows" : process.platform === "darwin" ? "macos" : "ubuntu";
    const checkUrl = `/api/client/version-check?platform=${encodeURIComponent(platform)}&currentVersion=${encodeURIComponent(currentVersion)}`;
    const response = await _apiClient.get(checkUrl);

    const respData = response.data;
    const info = respData && respData.data ? respData.data : respData;

    if (!info || !info.version) {
      _state.updateAvailable = false;
      _state.checking = false;
      _state.latestVersion = null;
      _notifyUI();
      return _state;
    }

    const currentSemver = currentVersion;
    const latestSemver = info.version;
    const hasUpdate = _compareVersions(latestSemver, currentSemver) > 0;

    if (!hasUpdate) {
      _state.updateAvailable = false;
      _state.checking = false;
      _state.latestVersion = null;
      _notifyUI();
      return _state;
    }

    _state.updateAvailable = true;
    _state.latestVersion = latestSemver;
    _state.currentVersion = currentVersion;
    _state.sha256 = info.sha256 || info.fileHash || "";
    _state.fileSize = info.fileSize || 0;
    _state.changelog = info.changelog || info.releaseNotes || "";
    _state.forceUpdate = Boolean(info.isForce || info.forceUpdate);
    _state.downloadPath = info.fileUrl || info.downloadUrl || "";
    _state.checking = false;
    _notifyUI();

    if (_state.updateAvailable && _state.downloadPath) {
      await downloadUpdate();
    }

    return _state;
  } catch (error) {
    _state.checking = false;
    _state.error = error.message;
    _notifyUI();
    return _state;
  }
}

async function downloadUpdate() {
  if (_state.downloading || !_state.downloadPath) return _state;

  const existingFile = _findExistingDownload();
  if (existingFile && existingFile.complete) {
    _state.downloaded = true;
    _state.downloadProgress = 100;
    _state.verified = existingFile.verified;
    _notifyUI();
    if (!_state.verified) await _verifyDownload(existingFile.path);
    return _state;
  }

  _state.downloading = true;
  _state.downloadProgress = 0;
  _state.downloaded = false;
  _state.verified = false;
  _state.error = null;
  _notifyUI();

  try {
    const diskSpace = _checkDiskSpace();
    if (!diskSpace.sufficient) {
      _state.downloading = false;
      _state.error = `磁盘空间不足，需要 ${Math.ceil(_state.fileSize / 1048576)} MB`;
      _notifyUI();
      return _state;
    }

    const fileName = `autowin-studio-${_state.latestVersion}-setup.exe`;
    const filePath = path.join(UPDATE_DIR, fileName);
    const tempPath = filePath + ".downloading";

    await _downloadFile(_state.downloadPath, tempPath, (progress) => {
      _state.downloadProgress = progress;
      _notifyUI();
    });

    fs.renameSync(tempPath, filePath);
    _state.downloading = true;
    _state.downloaded = true;
    _state.downloadProgress = 100;
    _notifyUI();

    await _verifyDownload(filePath);

    return _state;
  } catch (error) {
    _state.downloading = false;
    _state.error = error.message;
    _notifyUI();
    return _state;
  }
}

function _findExistingDownload() {
  try {
    const files = fs.readdirSync(UPDATE_DIR);
    for (const file of files) {
      if (file.includes(_state.latestVersion || "") && file.endsWith(".exe") && !file.endsWith(".downloading")) {
        const filePath = path.join(UPDATE_DIR, file);
        const stats = fs.statSync(filePath);
        if (_state.fileSize > 0 && Math.abs(stats.size - _state.fileSize) < 1024) {
          return { path: filePath, complete: true, verified: false };
        }
      }
    }
  } catch (_) {}
  return null;
}

function _checkDiskSpace() {
  try {
    if (process.platform !== "win32") return { sufficient: true };
    const result = require("child_process").spawnSync("fsutil", ["volume", "diskfree", UPDATE_DIR.charAt(0) + ":"], {
      encoding: "utf8", windowsHide: true, timeout: 3000
    });
    if (result.status === 0 && result.stdout) {
      const match = result.stdout.match(/(\d+)\s*bytes/mg);
      if (match && match[1]) {
        const freeBytes = parseInt(match[1], 10);
        return { sufficient: freeBytes > _state.fileSize * 2 };
      }
    }
  } catch (_) {}
  return { sufficient: true };
}

function _downloadFile(url, destPath, onProgress) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? require("https") : require("http");
    const file = fs.createWriteStream(destPath);
    let downloadedBytes = 0;
    const totalBytes = _state.fileSize || 0;

    const request = protocol.get(url, { timeout: 30000 }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        fs.unlinkSync(destPath);
        _downloadFile(response.headers.location, destPath, onProgress).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      const contentLength = parseInt(response.headers["content-length"] || "0", 10) || totalBytes;
      response.on("data", (chunk) => {
        downloadedBytes += chunk.length;
        if (contentLength > 0) {
          onProgress(Math.round((downloadedBytes / contentLength) * 100));
        }
      });
      response.pipe(file);
      file.on("finish", () => {
        file.close();
        resolve();
      });
    });
    request.on("error", (err) => {
      file.close();
      try { fs.unlinkSync(destPath); } catch (_) {}
      reject(err);
    });
    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Download timeout"));
    });
  });
}

async function _verifyDownload(filePath) {
  if (!_state.sha256) {
    _state.verified = true;
    _state.downloading = false;
    _notifyUI();
    return;
  }

  try {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    await new Promise((resolve, reject) => {
      stream.on("data", (data) => hash.update(data));
      stream.on("end", resolve);
      stream.on("error", reject);
    });
    const digest = hash.digest("hex");
    _state.verified = digest.toLowerCase() === _state.sha256.toLowerCase();
    if (!_state.verified) {
      _state.error = "SHA256 校验失败，文件可能已损坏";
      try { fs.unlinkSync(filePath); } catch (_) {}
      _state.downloaded = false;
    }
  } catch (error) {
    _state.verified = false;
    _state.error = `校验失败: ${error.message}`;
  }

  _state.downloading = false;
  _notifyUI();
}

async function installUpdate() {
  if (!_state.downloaded || !_state.verified) return false;

  const files = fs.readdirSync(UPDATE_DIR);
  let installerPath = null;
  for (const file of files) {
    if (file.includes(_state.latestVersion || "") && (file.endsWith(".exe") || file.endsWith(".deb") || file.endsWith(".dmg"))) {
      installerPath = path.join(UPDATE_DIR, file);
      break;
    }
  }

  if (!installerPath || !fs.existsSync(installerPath)) {
    _state.error = "安装包未找到";
    _notifyUI();
    return false;
  }

  try {
    if (process.platform === "win32") {
      spawn(installerPath, ["/S", "--force-run"], {
        detached: true,
        stdio: "ignore"
      }).unref();
    } else if (process.platform === "darwin") {
      spawn("open", [installerPath], { detached: true, stdio: "ignore" }).unref();
    } else {
      spawn("pkexec", ["dpkg", "-i", installerPath], { detached: true, stdio: "ignore" }).unref();
    }

    setTimeout(() => {
      app.quit();
    }, 1000);

    return true;
  } catch (error) {
    _state.error = `安装失败: ${error.message}`;
    _notifyUI();
    return false;
  }
}

function dismissUpdate() {
  _state.updateAvailable = false;
  _notifyUI();
}

function _notifyUI() {
  if (_mainWindow && !_mainWindow.isDestroyed()) {
    _mainWindow.webContents.send("update:state-changed", getState());
  }
}

function _compareVersions(v1, v2) {
  const parts1 = (v1 || "0").split(".").map(Number);
  const parts2 = (v2 || "0").split(".").map(Number);
  for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
    const a = parts1[i] || 0;
    const b = parts2[i] || 0;
    if (a > b) return 1;
    if (a < b) return -1;
  }
  return 0;
}

module.exports = {
  initUpdater,
  getState,
  checkForUpdates,
  downloadUpdate,
  installUpdate,
  dismissUpdate,
  UPDATE_DIR
};
