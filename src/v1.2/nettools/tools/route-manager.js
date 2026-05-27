const os = require("os");
const path = require("path");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const platform = os.platform();
const isWindows = platform === "win32";
const isLinux = platform === "linux";

let routeManager;

if (isLinux) {
  routeManager = require("./route-manager-linux");
} else if (isWindows) {
  routeManager = createWindowsRouteManager();
} else {
  routeManager = createUnsupportedRouteManager();
}

function createWindowsRouteManager() {
  const { execSync } = require("child_process");

  function execCommand(cmd, timeout = 10000) {
    try {
      const buffer = execSync(cmd, {
        encoding: "buffer",
        timeout,
        stdio: ["pipe", "pipe", "pipe"],
        shell: true
      });
      const encodings = ["gbk", "gb18030", "utf-8"];
      for (const enc of encodings) {
        try { return new TextDecoder(enc, { fatal: true }).decode(buffer); } catch {}
      }
      return buffer.toString("gbk");
    } catch (error) {
      throw error;
    }
  }

  async function getRouteTable() {
    try {
      const stdout = execCommand("route print -4", 10000);
      return parseWindowsRouteTable(stdout);
    } catch (error) {
      throw new Error(`获取路由表失败: ${error.message}`);
    }
  }

  function parseWindowsRouteTable(output) {
    const lines = output.split("\n");
    const routes = [];
    let inIPv4Section = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.includes("IPv4") || line.includes("Route Table")) {
        inIPv4Section = true;
        continue;
      }
      if (inIPv4Section && line === "") {
        if (i > 0 && lines[i - 1].trim() !== "" && routes.length > 0) break;
        continue;
      }
      if (!inIPv4Section || !line || line.startsWith("=")) continue;

      const parts = line.split(/\s+/).filter(p => p);
      if (parts.length >= 5 && /^\d+\.\d+\.\d+\.\d+$/.test(parts[0]) && parts[0] !== "0.0.0.0" && parts[1] !== "0.0.0.0") {
        routes.push({
          destination: parts[0] || "",
          netmask: parts[1] || "",
          gateway: parts[2] || "",
          interface: parts[3] || "",
          metric: parseInt(parts[4]) || 0,
          type: parseRouteType(parts[0], parts[1])
        });
      }

      if (parts.length >= 5 && parts[0] === "0.0.0.0" && parts[1] === "0.0.0.0") {
        routes.push({
          destination: "0.0.0.0",
          netmask: "0.0.0.0",
          gateway: parts[2] || "",
          interface: parts[3] || "",
          metric: parseInt(parts[4]) || 0,
          type: "default"
        });
      }
    }

    return routes;
  }

  function parseRouteType(destination, netmask) {
    if (destination === "0.0.0.0" && netmask === "0.0.0.0") return "default";
    if (netmask === "255.255.255.255") return "host";
    if (netmask === "255.255.255.0") return "lan";
    return "custom";
  }

  async function getNetworkInterfaces() {
    try {
      const { networkInterfaces } = require("os");
      const interfaces = networkInterfaces();
      const result = [];

      for (const [name, addrs] of Object.entries(interfaces)) {
        for (const addr of addrs) {
          if (addr.family === "IPv4" && addr.internal === false) {
            result.push({
              name: name,
              ip: addr.address,
              mac: addr.mac || "N/A",
              status: "up"
            });
          }
        }
      }

      return result;
    } catch (error) {
      throw new Error(`获取网络接口失败: ${error.message}`);
    }
  }

  async function traceRoute(targetIP) {
    try {
      const stdout = execCommand(`tracert -d -h 30 -w 2000 ${targetIP}`, 60000);
      return parseTracertOutput(stdout, targetIP);
    } catch (error) {
      throw new Error(`路径追踪失败: ${error.message}`);
    }
  }

  function parseTracertOutput(output, target) {
    const hops = [];
    const lines = output.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      const match = trimmed.match(/^\s*(\d+)\s+(.+?)\s+(\d+)\s*ms/);
      if (match) {
        hops.push({
          hop: parseInt(match[1]),
          ip: match[2],
          rtt: parseFloat(match[3]),
          hostname: ""
        });
      }
    }

    return hops;
  }

  async function checkAdminPrivileges() {
    return { isAdmin: true };
  }

  async function addRoute(destination, mask, gateway, metric, interfaceName) {
    throw new Error("Windows系统下请使用 'route add' 命令手动添加路由");
  }

  async function deleteRoute(destination, mask, gateway) {
    throw new Error("Windows系统下请使用 'route delete' 命令手动删除路由");
  }

  async function changeRoute(oldDestination, oldMask, newDestination, newMask, newGateway, metric) {
    throw new Error("Windows系统不支持直接修改路由，请先删除后添加");
  }

  async function getRouteLogs() {
    return { logs: [] };
  }

  async function getSystemProxyStatus() {
    try {
      const httpProxy = process.env.http_proxy || process.env.HTTP_PROXY;
      const httpsProxy = process.env.https_proxy || process.env.HTTPS_PROXY;
      const ftpProxy = process.env.ftp_proxy || process.env.FTP_PROXY;
      const noProxy = process.env.no_proxy || process.env.NO_PROXY;

      let systemProxy = {
        enabled: false,
        http: httpProxy || null,
        https: httpsProxy || null,
        ftp: ftpProxy || null,
        socks: null,
        pacUrl: null,
        bypassList: noProxy ? noProxy.split(",").map(s => s.trim()) : [],
        autoDetect: false
      };

      try {
        const regOutput = execCommand("reg query \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings\" /v ProxyEnable 2>nul", 5000);
        if (regOutput.includes("0x1") || regOutput.includes("REG_DWORD    0x1")) {
          systemProxy.enabled = true;
          try {
            const serverOutput = execCommand("reg query \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings\" /v ProxyServer 2>nul", 5000);
            const serverMatch = serverOutput.match(/REG_SZ\s+(.+)/);
            if (serverMatch) {
              const server = serverMatch[1].trim();
              if (server.includes("=")) {
                server.split(";").forEach(part => {
                  const [proto, addr] = part.split("=");
                  if (proto.toLowerCase().includes("http")) systemProxy.http = addr;
                  else if (proto.toLowerCase().includes("https")) systemProxy.https = addr;
                  else if (proto.toLowerCase().includes("socks")) systemProxy.socks = addr;
                  else if (proto.toLowerCase().includes("ftp")) systemProxy.ftp = addr;
                });
              } else {
                systemProxy.http = server;
                systemProxy.https = server;
              }
            }
          } catch {}
          try {
            const bypassOutput = execCommand("reg query \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings\" /v ProxyOverride 2>nul", 5000);
            const bypassMatch = bypassOutput.match(/REG_SZ\s+(.+)/);
            if (bypassMatch) {
              systemProxy.bypassList = bypassMatch[1].trim().split(";").filter(Boolean);
            }
          } catch {}
          try {
            const pacOutput = execCommand("reg query \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings\" /v AutoConfigURL 2>nul", 5000);
            const pacMatch = pacOutput.match(/REG_SZ\s+(.+)/);
            if (pacMatch) {
              systemProxy.pacUrl = pacMatch[1].trim();
              systemProxy.autoDetect = true;
            }
          } catch {}
        }
      } catch {}

      if (httpProxy || httpsProxy || ftpProxy) systemProxy.enabled = true;

      return { success: true, data: systemProxy };
    } catch (error) {
      return { success: false, error: `获取系统代理状态失败: ${error.message}` };
    }
  }

  async function detectProxyProcesses() {
    try {
      const taskOutput = execCommand("tasklist /FO CSV /NH 2>nul", 15000);
      const lines = taskOutput.split("\n").filter(l => l.trim());
      const PROXY_SOFTWARE = [
        { name: "Clash", process: ["clash", "clash-windows", "clash-win64"], type: "HTTP/SOCKS5混合代理" },
        { name: "V2Ray", process: ["v2ray", "v2ray-core"], type: "VMess/VLESS/SOCKS5" },
        { name: "Shadowsocks", process: ["shadowsocks-local", "ss-local", "shadowsocks"], type: "SOCKS5代理" },
        { name: "Proxifier", process: ["proxifier"], type: "代理客户端" },
        { name: "Charles", process: ["charles"], type: "HTTP/HTTPS代理" },
        { name: "Fiddler", process: ["fiddler"], type: "HTTP/HTTPS代理" },
        { name: "Mitmproxy", process: ["mitmproxy", "mitmdump", "mitmweb"], type: "HTTP/HTTPS代理" },
        { name: "WireGuard", process: ["wireguard"], type: "VPN隧道代理" },
        { name: "OpenVPN", process: ["openvpn"], type: "VPN代理" },
        { name: "Privoxy", process: ["privoxy"], type: "HTTP代理" },
        { name: "Tor", process: ["tor"], type: "SOCKS5/Tor代理" }
      ];
      const detectedSoftware = [];
      const suspiciousProcesses = [];
      lines.forEach(line => {
        const fields = line.match(/"[^"]*"/g);
        if (!fields || fields.length < 2) return;
        const procName = fields[0].replace(/"/g, "").toLowerCase();
        const pid = parseInt(fields[1].replace(/"/g, ""));
        PROXY_SOFTWARE.forEach(software => {
          if (software.process.some(p => {
            const baseName = procName.replace(/\.exe$/i, "");
            return baseName === p.toLowerCase() || baseName.startsWith(p.toLowerCase() + "-");
          })) {
            const existing = detectedSoftware.find(s => s.name === software.name);
            if (!existing) {
              detectedSoftware.push({
                name: software.name,
                displayName: software.name,
                type: software.type,
                processes: [{ pid, imageName: procName, memoryUsage: "", status: "running" }],
                isDetected: true
              });
            } else {
              existing.processes.push({ pid, imageName: procName, memoryUsage: "", status: "running" });
            }
          }
        });
        const baseName = procName.replace(/\.exe$/i, "");
        if (baseName.includes("proxy") || baseName.includes("vpn") || baseName.includes("tunnel") ||
            baseName === "clash" || baseName.startsWith("v2ray") || baseName.startsWith("shadow") || baseName.startsWith("mitm")) {
          const alreadyDetected = detectedSoftware.some(s => s.processes.some(p => p.pid === pid));
          if (!alreadyDetected) {
            suspiciousProcesses.push({ pid, imageName: procName, memoryUsage: "", possibleProxy: true });
          }
        }
      });
      return { success: true, data: { knownProxySoftware: detectedSoftware, suspiciousProcesses } };
    } catch (error) {
      return { success: false, error: `检测代理进程失败: ${error.message}` };
    }
  }

  async function detectListeningPorts() {
    try {
      const netstatOutput = execCommand("netstat -ano -p TCP 2>nul", 15000);
      const lines = netstatOutput.split("\n").filter(l => l.includes("LISTENING"));
      const commonProxyPorts = [8080, 8081, 8082, 8888, 8889, 8866, 8867, 1080, 10808, 10809, 10801, 7890, 7891, 7892, 7893, 9050, 9150, 33210, 2080, 3128, 8118, 8123, 55551, 55552, 51820, 10810, 20171, 24000, 1194];
      const listeningPorts = [];
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 5) return;
        const local = parts[1];
        const portMatch = local.match(/:(\d+)$/);
        if (!portMatch) return;
        const port = parseInt(portMatch[1]);
        const pid = parseInt(parts[parts.length - 1]) || 0;
        if (commonProxyPorts.includes(port) || (port >= 8000 && port <= 9000)) {
          listeningPorts.push({
            port,
            protocol: "TCP",
            address: local.replace(":" + port, ""),
            pid,
            isCommonProxyPort: commonProxyPorts.includes(port)
          });
        }
      });
      return { success: true, data: listeningPorts };
    } catch (error) {
      return { success: false, error: `检测监听端口失败: ${error.message}` };
    }
  }

  async function getFullProxyReport() {
    try {
      const [systemStatus, processesResult, portsResult] = await Promise.all([
        getSystemProxyStatus(),
        detectProxyProcesses(),
        detectListeningPorts()
      ]);
      const report = {
        timestamp: toLocalISOString(),
        summary: { hasProxy: false, proxyType: [], proxyCount: 0, riskLevel: "low" },
        systemProxy: systemStatus.success ? systemStatus.data : null,
        proxySoftware: processesResult.success ? processesResult.data.knownProxySoftware : [],
        suspiciousProcesses: processesResult.success ? processesResult.data.suspiciousProcesses : [],
        listeningPorts: portsResult.success ? portsResult.data : []
      };
      if (report.systemProxy && report.systemProxy.enabled) {
        report.summary.hasProxy = true;
        report.summary.proxyType.push("系统代理");
        if (report.systemProxy.http) report.summary.proxyType.push("HTTP");
        if (report.systemProxy.https) report.summary.proxyType.push("HTTPS");
        if (report.systemProxy.socks) report.summary.proxyType.push("SOCKS");
      }
      if (report.proxySoftware.length > 0) {
        report.summary.hasProxy = true;
        report.summary.proxyCount += report.proxySoftware.length;
      }
      if (report.listeningPorts.filter(p => p.isCommonProxyPort).length > 3) report.summary.riskLevel = "medium";
      if (report.listeningPorts.filter(p => p.isCommonProxyPort).length > 5 || report.suspiciousProcesses.length > 3) report.summary.riskLevel = "high";
      return { success: true, data: report };
    } catch (error) {
      return { success: false, error: `生成代理报告失败: ${error.message}` };
    }
  }

  return {
    getRouteTable,
    getNetworkInterfaces,
    traceRoute,
    checkAdminPrivileges,
    addRoute,
    deleteRoute,
    changeRoute,
    getRouteLogs,
    getSystemProxyStatus,
    detectProxyProcesses,
    detectListeningPorts,
    getFullProxyReport
  };
}

function createUnsupportedRouteManager() {
  const errorMsg = "当前操作系统不支持路由管理功能（仅支持 Linux 和 Windows）";

  return {
    getRouteTable: () => Promise.reject(new Error(errorMsg)),
    getNetworkInterfaces: () => Promise.reject(new Error(errorMsg)),
    traceRoute: () => Promise.reject(new Error(errorMsg)),
    checkAdminPrivileges: () => Promise.resolve({ isAdmin: false, message: errorMsg }),
    addRoute: () => Promise.reject(new Error(errorMsg)),
    deleteRoute: () => Promise.reject(new Error(errorMsg)),
    changeRoute: () => Promise.reject(new Error(errorMsg)),
    getRouteLogs: () => Promise.resolve({ logs: [] })
  };
}

module.exports = routeManager;
