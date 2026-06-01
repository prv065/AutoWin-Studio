const os = require("node:os");
const crypto = require("node:crypto");
const { execSync } = require("node:child_process");
const { generateDeviceFingerprint } = require("./crypto");

let _cachedFingerprint = null;
let _cachedDeviceInfo = null;

function getDeviceId() {
  if (_cachedFingerprint) return _cachedFingerprint;
  _cachedFingerprint = generateDeviceFingerprint();
  return _cachedFingerprint;
}

function getDeviceName() {
  return os.hostname();
}

function getPlatform() {
  return process.platform === "win32" ? "windows" : process.platform === "linux" ? "ubuntu" : "macos";
}

function getOSVersion() {
  try {
    if (process.platform === "win32") {
      const output = execSync("ver", { encoding: "utf8", timeout: 3000 });
      const match = output.match(/[\d.]+/);
      return match ? `Windows ${match[0]}` : `Windows ${os.release()}`;
    }
    return `${os.type()} ${os.release()}`;
  } catch {
    return os.release();
  }
}

function getAppVersion() {
  try {
    const { app } = require("electron");
    return app.getVersion();
  } catch {
    return "1.3.0";
  }
}

function getDeviceInfo() {
  if (_cachedDeviceInfo) return _cachedDeviceInfo;
  _cachedDeviceInfo = {
    deviceId: getDeviceId(),
    deviceName: getDeviceName(),
    platform: getPlatform(),
    osVersion: getOSVersion(),
    cpuModel: os.cpus()[0]?.model || "Unknown",
    cpuCores: os.cpus().length,
    totalMemory: os.totalmem(),
    arch: os.arch()
  };
  return _cachedDeviceInfo;
}

function getCpuUsage() {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;
  for (const cpu of cpus) {
    for (const type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  }
  const total = totalTick - totalIdle;
  return totalTick > 0 ? Math.round((total / totalTick) * 100) : 0;
}

function getMemoryUsed() {
  const total = os.totalmem();
  const free = os.freemem();
  return total - free;
}

function getDiskUsed() {
  try {
    if (process.platform === "win32") {
      const output = execSync("wmic logicaldisk get size,freespace /format:list", {
        encoding: "utf8",
        timeout: 5000
      });
      let totalSize = 0;
      let freeSpace = 0;
      const lines = output.split("\n");
      for (const line of lines) {
        if (line.startsWith("Size=")) totalSize += parseInt(line.split("=")[1]) || 0;
        if (line.startsWith("FreeSpace=")) freeSpace += parseInt(line.split("=")[1]) || 0;
      }
      return totalSize - freeSpace;
    }
    return 0;
  } catch {
    return 0;
  }
}

module.exports = {
  getDeviceId,
  getDeviceName,
  getPlatform,
  getOSVersion,
  getAppVersion,
  getDeviceInfo,
  getCpuUsage,
  getMemoryUsed,
  getDiskUsed
};
