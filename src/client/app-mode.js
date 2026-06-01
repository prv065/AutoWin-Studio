const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

let _cachedMode = null;

function detectAppMode() {
  if (_cachedMode) return _cachedMode;
  const markerPath = path.join(getDataDir(), ".cs-mode");
  const portableMarker = path.join(getAppDir(), "PORTABLE");
  const isPortable = fs.existsSync(portableMarker);
  if (isPortable) {
    _cachedMode = { mode: "portable", isCS: false, label: "Portable" };
    return _cachedMode;
  }
  if (fs.existsSync(markerPath)) {
    _cachedMode = { mode: "installer", isCS: true, label: "Installer (C/S)" };
    return _cachedMode;
  }
  const exeDir = path.dirname(process.execPath);
  const commonInstallDirs = [
    "C:\\Program Files\\AutoWin Studio",
    "C:\\Program Files (x86)\\AutoWin Studio",
    path.join(os.homedir(), "AppData", "Local", "Programs", "AutoWin Studio")
  ];
  const isInstalled = commonInstallDirs.some(d => exeDir.toLowerCase().startsWith(d.toLowerCase()));
  if (isInstalled) {
    _cachedMode = { mode: "installer", isCS: true, label: "Installer (C/S)" };
  } else {
    _cachedMode = { mode: "portable", isCS: false, label: "Portable" };
  }
  return _cachedMode;
}

function getAppDir() {
  if (process.resourcesPath) {
    return path.dirname(path.dirname(process.resourcesPath));
  }
  return path.dirname(process.execPath);
}

function getDataDir() {
  const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  return path.join(appData, "autowin-studio");
}

function isPortableMode() {
  return detectAppMode().mode === "portable";
}

function isCSMode() {
  return detectAppMode().isCS;
}

function setCSMode(enabled) {
  const markerPath = path.join(getDataDir(), ".cs-mode");
  if (enabled) {
    fs.mkdirSync(path.dirname(markerPath), { recursive: true });
    fs.writeFileSync(markerPath, new Date().toISOString(), "utf8");
  } else {
    try { fs.unlinkSync(markerPath); } catch (_) {}
  }
  _cachedMode = null;
  return detectAppMode();
}

function getModeInfo() {
  const info = detectAppMode();
  return {
    mode: info.mode,
    isCS: info.isCS,
    label: info.label,
    appDir: getAppDir(),
    dataDir: getDataDir(),
    features: {
      licenseActivation: true,
      csLogin: info.isCS,
      policyManagement: info.isCS,
      userManager: info.isCS,
      deviceBinding: info.isCS,
      notificationReceive: info.isCS,
      remoteManagement: info.isCS,
      autoUpdate: info.isCS,
      websocketConnection: info.isCS
    }
  };
}

module.exports = { detectAppMode, isPortableMode, isCSMode, setCSMode, getModeInfo, getAppDir, getDataDir };
