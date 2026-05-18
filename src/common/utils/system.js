const path = require("node:path");
const os = require("node:os");

function resolveCommand(command) {
  const lookup = process.platform === "win32"
    ? require("node:child_process").spawnSync("where", [command], { encoding: "utf8", windowsHide: true })
    : require("node:child_process").spawnSync("sh", ["-lc", `command -v ${command}`], { encoding: "utf8" });
  if (lookup.status !== 0) return "";
  return lookup.stdout.split(/\r?\n/).find(Boolean) || "";
}

function resolveExecutable(cmd) {
  if (!cmd) return "";
  const resolved = resolveCommand(cmd);
  if (resolved) return resolved;
  const candidates = process.platform === "win32"
    ? [`${cmd}.exe`, `${cmd}.cmd`, `${cmd}.bat`]
    : [cmd];
  for (const candidate of candidates) {
    try {
      const fullPath = require("node:child_process").spawnSync("which" || "where", [candidate], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 3000
      });
      if (fullPath.status === 0) return fullPath.stdout.split(/\r?\n/)[0] || "";
    } catch { /* continue */ }
  }
  return "";
}

function clampNumber(value, min, max, fallback) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function safeTarget(value) {
  return String(value || "").trim().slice(0, 255);
}

function normalizeHostTarget(value) {
  const raw = safeTarget(value);
  if (!raw) return "";
  try {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
      return new URL(raw).hostname;
    }
  } catch {
    // Fall back to the conservative cleanup below.
  }
  const withoutPath = raw.split(/[/?#]/)[0];
  if (/^\[[^\]]+\](?::\d+)?$/.test(withoutPath)) return withoutPath.replace(/^\[|\](?::\d+)?$/g, "");
  if ((withoutPath.match(/:/g) || []).length === 1) return withoutPath.replace(/:\d+$/, "");
  return withoutPath;
}

function isPowerShellNoise(line) {
  const text = String(line || "").trim();
  return !text || text === "#< CLIXML" || text.startsWith("<Objs ") || text.startsWith("</Objs>");
}

function encodePowerShell(script) {
  return Buffer.from(script, "utf16le").toString("base64");
}

function decodeProcessOutput(output) {
  if (!output) return "";
  if (Buffer.isBuffer(output)) output = output.toString("utf8");
  return String(output).trim();
}

function getSystemInfo() {
  return {
    platform: process.platform,
    arch: os.arch(),
    release: os.release(),
    hostname: os.hostname(),
    cpus: os.cpus().length,
    totalMemory: Math.round(os.totalmem() / (1024 * 1024)),
    freeMemory: Math.round(os.freemem() / (1024 * 1024)),
    uptime: Math.round(os.uptime()),
    homedir: os.homedir(),
    tmpdir: os.tmpdir(),
    nodeVersion: process.version,
    pid: process.pid
  };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function retry(fn, options = {}) {
  const { retries = 3, delay = 1000, backoff = 2 } = options;
  return async function(...args) {
    let lastError;
    for (let i = 0; i < retries; i++) {
      try {
        return await fn.apply(this, args);
      } catch (error) {
        lastError = error;
        if (i < retries - 1) await sleep(delay * Math.pow(backoff, i));
      }
    }
    throw lastError;
  };
}

function generateId(prefix = "") {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

module.exports = {
  resolveCommand,
  resolveExecutable,
  clampNumber,
  safeTarget,
  normalizeHostTarget,
  isPowerShellNoise,
  encodePowerShell,
  decodeProcessOutput,
  getSystemInfo,
  sleep,
  retry,
  generateId
};