const os = require("node:os");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");

const isWin = process.platform === "win32";

function readProcStat() {
  try {
    const content = fs.readFileSync("/proc/stat", "utf8");
    const line = content.split("\n")[0];
    const parts = line.trim().split(/\s+/);
    const values = parts.slice(1).map(Number);
    const idle = values[3] + (values[4] || 0);
    const total = values.reduce((sum, v) => sum + v, 0);
    return { idle, total };
  } catch {
    return null;
  }
}

async function getCpuUsage() {
  if (isWin) {
    try {
      const cpus = os.cpus();
      const startMeasure = cpus.map((cpu) => Object.values(cpu.times).reduce((a, b) => a + b, 0));
      const startIdle = cpus.map((cpu) => cpu.times.idle);
      await new Promise((resolve) => setTimeout(resolve, 100));
      const endCpus = os.cpus();
      const endMeasure = endCpus.map((cpu) => Object.values(cpu.times).reduce((a, b) => a + b, 0));
      const endIdle = endCpus.map((cpu) => cpu.times.idle);
      let totalUsage = 0;
      for (let i = 0; i < cpus.length; i += 1) {
        const idleDiff = endIdle[i] - startIdle[i];
        const totalDiff = endMeasure[i] - startMeasure[i];
        if (totalDiff > 0) {
          totalUsage += ((totalDiff - idleDiff) / totalDiff) * 100;
        }
      }
      return {
        usage: cpus.length > 0 ? Math.round((totalUsage / cpus.length) * 100) / 100 : 0,
        cores: cpus.length,
        model: cpus[0]?.model || "",
        loadAvg: [0, 0, 0]
      };
    } catch {}
    return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: [0, 0, 0] };
  }
  const stat1 = readProcStat();
  if (!stat1) return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: os.loadavg() };
  await new Promise((resolve) => setTimeout(resolve, 200));
  const stat2 = readProcStat();
  if (!stat2) return { usage: 0, cores: os.cpus().length, model: os.cpus()[0]?.model || "", loadAvg: os.loadavg() };

  const totalDiff = stat2.total - stat1.total;
  const idleDiff = stat2.idle - stat1.idle;
  const usage = totalDiff > 0 ? Math.round(((totalDiff - idleDiff) / totalDiff) * 10000) / 100 : 0;

  return {
    usage,
    cores: os.cpus().length,
    model: os.cpus()[0]?.model || "",
    loadAvg: os.loadavg().map((v) => Math.round(v * 100) / 100)
  };
}

function getMemoryInfo() {
  const total = os.totalmem();
  const free = os.freemem();
  let buffers = 0;
  let cached = 0;
  if (!isWin) {
    try {
      const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
      const getValue = (key) => {
        const match = meminfo.match(new RegExp(`${key}:\\s+(\\d+)`));
        return match ? Number(match[1]) * 1024 : 0;
      };
      buffers = getValue("Buffers");
      cached = getValue("Cached") + getValue("SReclaimable");
    } catch {}
  }
  const used = total - free - buffers - cached;
  return {
    total,
    used: used > 0 ? used : total - free,
    free,
    buffers,
    cached,
    usagePercent: total > 0 ? Math.round((used > 0 ? used : total - free) / total * 10000) / 100 : 0
  };
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function getFastDiskInfo() {
  const roots = new Set();
  const addRoot = (value) => {
    const match = String(value || "").match(/^[A-Za-z]:/);
    if (match) roots.add(`${match[0].toUpperCase()}\\`);
  };

  if (isWin) {
    addRoot(process.env.SystemDrive);
    addRoot(process.env.HOMEDRIVE);
    addRoot(process.env.SystemRoot);
    addRoot(process.cwd());
  } else {
    roots.add("/");
  }

  const disks = [];
  for (const root of roots) {
    try {
      const stat = fs.statfsSync(root);
      const total = Number(stat.blocks || 0) * Number(stat.bsize || 0);
      const free = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
      if (total <= 0) continue;
      const used = Math.max(0, total - free);
      disks.push({
        filesystem: isWin ? "Local Disk" : root,
        size: formatBytes(total),
        used: formatBytes(used),
        available: formatBytes(free),
        usePercent: Math.round((used / total) * 1000) / 10,
        mount: isWin ? root.slice(0, 2) : root
      });
    } catch {
      // Skip inaccessible drives; monitoring must return quickly.
    }
  }
  return disks;
}

function getDiskInfo() {
  if (isWin) {
    return getFastDiskInfo();
  }
  try {
    const result = spawnSync("df", ["-h", "-x", "tmpfs", "-x", "devtmpfs", "-x", "squashfs"], {
      encoding: "utf8",
      timeout: 3000
    });
    if (result.status !== 0 || !result.stdout) return [];
    const lines = result.stdout.trim().split("\n").slice(1);
    return lines.map((line) => {
      const parts = line.trim().split(/\s+/);
      return {
        filesystem: parts[0] || "",
        size: parts[1] || "",
        used: parts[2] || "",
        available: parts[3] || "",
        usePercent: parts[4] || "",
        mount: parts[5] || "/"
      };
    }).filter((item) => item.mount);
  } catch {
    return [];
  }
}

function getServiceStatus(serviceName) {
  if (isWin) {
    return { name: serviceName, status: "unknown" };
  }
  try {
    const result = spawnSync("systemctl", ["is-active", serviceName], {
      encoding: "utf8",
      timeout: 3000
    });
    const status = (result.stdout || "").trim();
    return { name: serviceName, status: ["active", "inactive", "failed"].includes(status) ? status : "unknown" };
  } catch {
    return { name: serviceName, status: "unknown" };
  }
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && line[i + 1] === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

function getTopProcesses() {
  if (isWin) {
    try {
      const result = spawnSync("tasklist", ["/FO", "CSV", "/NH"], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 2500
      });
      if (result.status !== 0 || !result.stdout) return [];
      return result.stdout.split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map(parseCsvLine)
        .map((parts) => {
          const memKB = Number(String(parts[4] || "").replace(/[^\d]/g, "")) || 0;
          return {
            user: "",
            pid: Number(parts[1]) || 0,
            cpu: 0,
            mem: Math.round((memKB / 1024) * 100) / 100,
            vsz: "",
            rss: memKB ? formatBytes(memKB * 1024) : "",
            command: parts[0] || ""
          };
        })
        .filter((item) => item.pid)
        .sort((a, b) => b.mem - a.mem)
        .slice(0, 20);
    } catch {}
    return [];
  }
  try {
    const result = spawnSync("ps", ["aux", "--sort=-%mem"], {
      encoding: "utf8",
      timeout: 3000
    });
    if (!result.stdout) return [];
    const lines = result.stdout.trim().split("\n").slice(1, 21);
    return lines.map((line) => {
      const parts = line.trim().split(/\s+/);
      return {
        user: parts[0] || "",
        pid: Number(parts[1]) || 0,
        cpu: Number(parts[2]) || 0,
        mem: Number(parts[3]) || 0,
        vsz: parts[4] || "",
        rss: parts[5] || "",
        command: parts.slice(10).join(" ").slice(0, 120) || ""
      };
    });
  } catch {
    return [];
  }
}

function getSystemInfo() {
  return {
    hostname: os.hostname(),
    platform: os.type(),
    release: os.release(),
    arch: os.arch(),
    uptime: os.uptime()
  };
}

let systemCache = { full: null, fullTs: 0, lite: null, liteTs: 0, fullPromise: null, litePromise: null };
let servicesCache = { value: null, ts: 0 };
const MONITORING_CACHE_TTL = 5000;

async function buildMonitoringSystem(lite) {
  const [cpu, disk, processes] = await Promise.all([
    getCpuUsage(),
    Promise.resolve(getDiskInfo()),
    lite ? Promise.resolve([]) : Promise.resolve(getTopProcesses())
  ]);
  return {
    ok: true,
    lite: Boolean(lite),
    system: getSystemInfo(),
    cpu,
    memory: getMemoryInfo(),
    disk,
    processes
  };
}

async function getMonitoringSystem(lite) {
  const valueKey = lite ? "lite" : "full";
  const tsKey = lite ? "liteTs" : "fullTs";
  const promiseKey = lite ? "litePromise" : "fullPromise";
  const now = Date.now();
  if (systemCache[valueKey] && (now - systemCache[tsKey]) < MONITORING_CACHE_TTL) {
    return systemCache[valueKey];
  }
  if (!systemCache[promiseKey]) {
    systemCache[promiseKey] = buildMonitoringSystem(lite)
      .then((result) => {
        systemCache[valueKey] = result;
        systemCache[tsKey] = Date.now();
        return result;
      })
      .finally(() => { systemCache[promiseKey] = null; });
  }
  return systemCache[promiseKey];
}

function getPrimaryLanIp() {
  try {
    const interfaces = os.networkInterfaces();
    for (const addresses of Object.values(interfaces)) {
      const hit = (addresses || []).find((iface) => !iface.internal && iface.family === "IPv4");
      if (hit) return hit.address;
    }
  } catch {}
  return "";
}

function getWindowsLocalServices() {
  let runningNames = new Set();
  try {
    const result = spawnSync("tasklist", ["/FO", "CSV", "/NH"], {
      encoding: "utf8",
      windowsHide: true,
      timeout: 2500
    });
    runningNames = new Set((result.stdout || "")
      .split(/\r?\n/)
      .map((line) => parseCsvLine(line)[0])
      .filter(Boolean)
      .map((name) => name.toLowerCase()));
  } catch {}

  const services = [
    { name: "Python", processName: "python.exe" },
    { name: "Node.js", processName: "node.exe" },
    { name: "Electron", processName: "autowin studio.exe" },
    { name: "Chrome", processName: "chrome.exe" }
  ].map((item) => ({
    name: item.name,
    status: runningNames.has(item.processName) ? "active" : "inactive"
  }));

  const localIp = getPrimaryLanIp();
  services.push({ name: "网络连接", status: localIp ? "active" : "inactive", note: localIp || "未检测到网络" });
  return services;
}

function getMonitoringServices() {
  const now = Date.now();
  if (servicesCache.value && (now - servicesCache.ts) < MONITORING_CACHE_TTL) {
    return servicesCache.value;
  }
  const services = isWin
    ? getWindowsLocalServices()
    : ["nginx", "autowin-server", "sshd", "docker", "containerd"].map(getServiceStatus);
  const result = { ok: true, services };
  servicesCache = { value: result, ts: now };
  return result;
}

function createMonitoringRouter({ log }) {
  const router = require("express").Router();

  router.get("/system", async function (req, res) {
    try {
      res.set("Cache-Control", "private, max-age=2");
      res.json(await getMonitoringSystem(req.query.lite === "1" || req.query.lite === "true"));
    } catch (err) {
      log("ERROR", "Monitoring system error: " + err.message);
      res.json({ ok: false, message: err.message });
    }
  });

  router.get("/services", function (req, res) {
    res.set("Cache-Control", "private, max-age=2");
    res.json(getMonitoringServices());
  });

  router.get("/processes", function (req, res) {
    res.json({ ok: true, processes: getTopProcesses() });
  });

  return router;
}

module.exports = { createMonitoringRouter };
