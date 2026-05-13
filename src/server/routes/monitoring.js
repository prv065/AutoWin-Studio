const os = require("node:os");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");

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
  try {
    const meminfo = fs.readFileSync("/proc/meminfo", "utf8");
    const getValue = (key) => {
      const match = meminfo.match(new RegExp(`${key}:\\s+(\\d+)`));
      return match ? Number(match[1]) * 1024 : 0;
    };
    buffers = getValue("Buffers");
    cached = getValue("Cached") + getValue("SReclaimable");
  } catch {}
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

function getDiskInfo() {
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

function getTopProcesses() {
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

function createMonitoringRouter({ log }) {
  const router = require("express").Router();

  router.get("/system", async function (req, res) {
    try {
      const [cpu, disk, processes] = await Promise.all([
        getCpuUsage(),
        Promise.resolve(getDiskInfo()),
        Promise.resolve(getTopProcesses())
      ]);
      res.json({
        ok: true,
        system: getSystemInfo(),
        cpu,
        memory: getMemoryInfo(),
        disk,
        processes
      });
    } catch (err) {
      log("ERROR", "Monitoring system error: " + err.message);
      res.json({ ok: false, message: err.message });
    }
  });

  router.get("/services", function (req, res) {
    const services = ["nginx", "autowin-server", "sshd", "docker", "containerd"].map(getServiceStatus);
    res.json({ ok: true, services });
  });

  router.get("/processes", function (req, res) {
    res.json({ ok: true, processes: getTopProcesses() });
  });

  return router;
}

module.exports = { createMonitoringRouter };
