const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const LOG_FILE = path.join(os.homedir(), ".autowin-studio", "route-operations.log");

function ensureLogDir() {
  const dir = path.dirname(LOG_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function execCommand(cmd, timeout = 10000) {
  try {
    const buffer = execSync(cmd, {
      encoding: "buffer",
      timeout,
      stdio: ["pipe", "pipe", "pipe"]
    });
    return buffer.toString("utf8");
  } catch (error) {
    throw error;
  }
}

function logOperation(operation, details) {
  try {
    ensureLogDir();
    const timestamp = toLocalISOString();
    const logEntry = {
      timestamp,
      operation,
      user: process.env.USER || process.env.LOGNAME || "unknown",
      ...details
    };
    const logLine = JSON.stringify(logEntry) + "\n";
    fs.appendFileSync(LOG_FILE, logLine, "utf-8");
  } catch (err) {
    console.error("Failed to write route operation log:", err.message);
  }
}

async function checkAdminPrivileges() {
  try {
    if (process.getuid && process.getuid() === 0) {
      return { isAdmin: true };
    }
    const output = execCommand("id -u", 5000).trim();
    if (output === "0") {
      return { isAdmin: true };
    }
    return {
      isAdmin: false,
      message: "需要root权限。请使用 sudo 运行应用程序。"
    };
  } catch (error) {
    return {
      isAdmin: false,
      message: "需要root权限。请使用 sudo 运行应用程序。"
    };
  }
}

async function getRouteTable() {
  try {
    const stdout = execCommand("ip -4 route show", 10000);
    return parseRouteTable(stdout);
  } catch (error) {
    throw new Error(`获取路由表失败: ${error.message}`);
  }
}

function parseRouteTable(output) {
  const lines = output.split("\n").filter(l => l.trim());
  const routes = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const parts = trimmed.split(/\s+/);
    if (parts.length < 2) continue;

    let destination = "";
    let netmask = "";
    let gateway = "";
    let iface = "";
    let metric = 0;
    let type = "custom";

    if (parts[0] === "default") {
      destination = "0.0.0.0";
      netmask = "0.0.0.0";
      type = "default";
    } else if (parts[0].includes("/")) {
      const [ip, cidr] = parts[0].split("/");
      destination = ip;
      netmask = cidrToNetmask(parseInt(cidr));
      type = parseRouteType(ip, netmask);
    } else {
      destination = parts[0];
      netmask = "255.255.255.255";
      type = "host";
    }

    for (let i = 1; i < parts.length; i++) {
      if (parts[i] === "via" && i + 1 < parts.length) {
        gateway = parts[i + 1];
        i++;
      } else if (parts[i] === "dev" && i + 1 < parts.length) {
        iface = parts[i + 1];
        i++;
      } else if (parts[i] === "metric" && i + 1 < parts.length) {
        metric = parseInt(parts[i + 1]) || 0;
        i++;
      }
    }

    if (!gateway) {
      gateway = "在链路上";
    }

    routes.push({
      destination,
      netmask,
      gateway,
      interface: iface,
      metric,
      type
    });
  }

  return routes;
}

function cidrToNetmask(cidr) {
  if (cidr === 0) return "0.0.0.0";
  const mask = [];
  for (let i = 0; i < 4; i++) {
    const bits = Math.min(cidr - i * 8, 8);
    mask.push(bits > 0 ? 256 - Math.pow(2, 8 - bits) : 0);
  }
  return mask.join(".");
}

function parseRouteType(destination, netmask) {
  if (destination === "0.0.0.0" && netmask === "0.0.0.0") return "default";
  if (netmask === "255.255.255.255") return "host";
  if (netmask === "255.255.255.0") return "subnet24";
  if (netmask === "255.255.0.0") return "subnet16";
  if (netmask === "255.0.0.0") return "subnet8";
  return "custom";
}

async function getNetworkInterfaces() {
  try {
    const addrOutput = execCommand("ip -o addr show", 10000);
    let linkOutput = "";
    try {
      linkOutput = execCommand("ip -o link show", 10000);
    } catch {}
    return parseInterfaces(addrOutput, linkOutput);
  } catch (error) {
    throw new Error(`获取网络接口信息失败: ${error.message}`);
  }
}

function parseInterfaces(addrOutput, linkOutput = "") {
  const ifaceMap = new Map();

  function normalizeName(rawName) {
    return String(rawName || "").replace(/@.+$/, "").trim();
  }

  function ensureInterface(name) {
    const normalized = normalizeName(name);
    if (!normalized || normalized === "lo" || normalized.startsWith("lo:")) return null;
    if (!ifaceMap.has(normalized)) {
      ifaceMap.set(normalized, {
        name: normalized,
        description: normalized,
        ipv4: [],
        subnetMasks: [],
        gateways: [],
        dnsServers: [],
        mac: "",
        dhcpEnabled: false
      });
    }
    return ifaceMap.get(normalized);
  }

  for (const line of String(linkOutput || "").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const ifaceMatch = trimmed.match(/^\d+:\s+([^:]+):\s+<([^>]*)>/);
    if (!ifaceMatch) continue;

    const currentIface = ensureInterface(ifaceMatch[1]);
    if (!currentIface) continue;

    const linkMatch = trimmed.match(/\blink\/(\S+)\s+([0-9a-fA-F:]+)/);
    if (linkMatch && linkMatch[1] === "ether" && linkMatch[2]) {
      currentIface.mac = linkMatch[2];
    }
  }

  for (const line of String(addrOutput || "").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const inetMatch = trimmed.match(/^\d+:\s+(\S+)\s+inet\s+(\d+\.\d+\.\d+\.\d+)\/(\d+)/);
    if (!inetMatch) continue;

    const currentIface = ensureInterface(inetMatch[1]);
    if (!currentIface) continue;

    if (!currentIface.ipv4.includes(inetMatch[2])) {
      currentIface.ipv4.push(inetMatch[2]);
    }

    const netmask = cidrToNetmask(parseInt(inetMatch[3]));
    if (!currentIface.subnetMasks.includes(netmask)) {
      currentIface.subnetMasks.push(netmask);
    }

    if (/\bdynamic\b/.test(trimmed)) {
      currentIface.dhcpEnabled = true;
    }
  }

  const interfaces = Array.from(ifaceMap.values());

  try {
    const routeOutput = execCommand("ip -4 route show default", 5000);
    const defaultRoutes = routeOutput.split("\n").filter(l => l.trim());
    for (const route of defaultRoutes) {
      const parts = route.split(/\s+/);
      let gw = "";
      let dev = "";
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === "via" && i + 1 < parts.length) gw = parts[i + 1];
        if (parts[i] === "dev" && i + 1 < parts.length) dev = parts[i + 1];
      }
      if (gw) {
        const target = interfaces.find(iface => iface.name === dev);
        if (target && !target.gateways.includes(gw)) {
          target.gateways.push(gw);
        }
      }
    }
  } catch {}

  try {
    const resolvConf = fs.readFileSync("/etc/resolv.conf", "utf8");
    const dnsMatches = resolvConf.match(/^nameserver\s+(\d+\.\d+\.\d+\.\d+)/gm);
    if (dnsMatches) {
      const dnsServers = dnsMatches.map(m => m.replace(/^nameserver\s+/, ""));
      for (const iface of interfaces) {
        if (iface.ipv4.length > 0) {
          iface.dnsServers = [...dnsServers];
        }
      }
    }
  } catch {}

  return interfaces.filter(iface => iface.ipv4.length > 0 || iface.mac || iface.gateways.length > 0);
}

async function traceRoute(targetIP) {
  try {
    const tracerouteCmd = execCommand("which traceroute 2>/dev/null || which tracepath 2>/dev/null", 3000).trim();
    if (!tracerouteCmd) {
      throw new Error("未找到 traceroute 或 tracepath 命令，请安装: sudo apt install traceroute");
    }
    const cmd = tracerouteCmd.includes("tracepath")
      ? `${tracerouteCmd} -n -m 30 ${targetIP}`
      : `${tracerouteCmd} -n -m 30 -w 3 ${targetIP}`;
    const stdout = execCommand(cmd, 60000);
    return parseTracerouteOutput(stdout);
  } catch (error) {
    throw new Error(`路由追踪失败: ${error.message}`);
  }
}

function parseTracerouteOutput(output) {
  const hops = [];
  const lines = output.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const hopMatch = trimmed.match(/^\s*(\d+)\s+(.+)$/);
    if (!hopMatch) continue;

    const hopNum = parseInt(hopMatch[1]);
    const rest = hopMatch[2];

    if (rest.includes("*") || rest.includes("no reply") || rest.includes("Network is unreachable")) {
      hops.push({ hop: hopNum, ip: "*", hostname: "*", latency: null, status: "timeout" });
      continue;
    }

    const ipMatch = rest.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
    const latencyMatch = rest.match(/(\d+(?:\.\d+)?)\s*ms/);

    hops.push({
      hop: hopNum,
      ip: ipMatch ? ipMatch[1] : "*",
      hostname: ipMatch ? ipMatch[1] : "*",
      latency: latencyMatch ? parseFloat(latencyMatch[1]) : null,
      status: "success"
    });
  }

  return hops;
}

async function addRoute(destination, mask, gateway, metric = 1, interfaceName = "") {
  const adminCheck = await checkAdminPrivileges();
  if (!adminCheck.isAdmin) {
    return { error: adminCheck.message };
  }

  validateRouteParams({ destination, mask, gateway, metric });

  try {
    const cidr = netmaskToCidr(mask);
    let cmd = `ip route add ${destination}/${cidr}`;
    if (gateway && gateway !== "在链路上") {
      cmd += ` via ${gateway}`;
    }
    if (interfaceName) {
      cmd += ` dev ${interfaceName}`;
    }
    if (metric && metric > 0) {
      cmd += ` metric ${metric}`;
    }

    execCommand(cmd, 10000);

    logOperation("ADD_ROUTE", { destination, mask, gateway, metric, interfaceName, success: true });

    return {
      success: true,
      message: `成功添加路由: ${destination} via ${gateway}`
    };
  } catch (error) {
    logOperation("ADD_ROUTE", { destination, mask, gateway, metric, interfaceName, success: false, error: error.message });
    return { error: `添加路由失败: ${error.message}` };
  }
}

async function deleteRoute(destination, mask, gateway) {
  const adminCheck = await checkAdminPrivileges();
  if (!adminCheck.isAdmin) {
    return { error: adminCheck.message };
  }

  try {
    const cidr = netmaskToCidr(mask);
    let cmd = `ip route del ${destination}/${cidr}`;
    if (gateway && gateway !== "在链路上") {
      cmd += ` via ${gateway}`;
    }

    execCommand(cmd, 10000);

    logOperation("DELETE_ROUTE", { destination, mask, gateway, success: true });

    return {
      success: true,
      message: `成功删除路由: ${destination}`
    };
  } catch (error) {
    logOperation("DELETE_ROUTE", { destination, mask, gateway, success: false, error: error.message });
    return { error: `删除路由失败: ${error.message}` };
  }
}

async function changeRoute(oldDestination, oldMask, newDestination, newMask, newGateway, metric = 1) {
  const adminCheck = await checkAdminPrivileges();
  if (!adminCheck.isAdmin) {
    return { error: adminCheck.message };
  }

  validateRouteParams({ destination: newDestination, mask: newMask, gateway: newGateway, metric });

  try {
    const deleteResult = await deleteRoute(oldDestination, oldMask);
    if (deleteResult && deleteResult.error) {
      throw new Error(deleteResult.error);
    }

    const addResult = await addRoute(newDestination, newMask, newGateway, metric);
    if (addResult && addResult.error) {
      throw new Error(addResult.error);
    }

    logOperation("CHANGE_ROUTE", {
      from: { destination: oldDestination, mask: oldMask },
      to: { destination: newDestination, mask: newMask, gateway: newGateway, metric },
      success: true
    });

    return {
      success: true,
      message: `成功修改路由: ${oldDestination} → ${newDestination}`
    };
  } catch (error) {
    logOperation("CHANGE_ROUTE", {
      from: { destination: oldDestination, mask: oldMask },
      to: { destination: newDestination, mask: newMask, gateway: newGateway, metric },
      success: false,
      error: error.message
    });
    return { error: `修改路由失败: ${error.message}` };
  }
}

function netmaskToCidr(netmask) {
  const parts = netmask.split(".").map(Number);
  let cidr = 0;
  for (const part of parts) {
    cidr += (part.toString(2).match(/1/g) || []).length;
  }
  return cidr;
}

function validateRouteParams(params) {
  const { destination, mask, gateway, metric } = params;
  const errors = [];

  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Pattern.test(destination)) {
    errors.push(`无效的目标地址: ${destination}`);
  }

  if (!ipv4Pattern.test(mask)) {
    errors.push(`无效的子网掩码: ${mask}`);
  }

  if (gateway && gateway !== "在链路上" && !ipv4Pattern.test(gateway)) {
    errors.push(`无效的网关地址: ${gateway}`);
  }

  if (metric !== undefined && (isNaN(metric) || metric < 0 || metric > 9999)) {
    errors.push(`无效的跃点数: ${metric}（应为0-9999之间的整数）`);
  }

  if (errors.length > 0) {
    throw new Error(errors.join("; "));
  }
}

async function getOperationLogs(limit = 100) {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return [];
    }

    const content = fs.readFileSync(LOG_FILE, "utf-8");
    const lines = content.trim().split("\n").filter(l => l.trim());
    const logs = lines.slice(-limit).reverse().map(line => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    }).filter(Boolean);

    return logs;
  } catch (error) {
    console.error("读取操作日志失败:", error.message);
    return [];
  }
}

async function resolveHostname(hostname) {
  try {
    const stdout = execCommand(`host -t A ${hostname} 2>/dev/null || dig +short ${hostname} A 2>/dev/null`, 5000);
    const ipMatch = stdout.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
    return ipMatch ? ipMatch[1] : null;
  } catch (error) {
    return null;
  }
}

const PROXY_SOFTWARE_LIST = [
  { name: "Clash", process: ["clash"], ports: [7890, 7891, 7892, 7893], type: "HTTP/SOCKS5混合代理" },
  { name: "V2Ray", process: ["v2ray", "v2ray-core"], ports: [10808, 10809, 10801], type: "VMess/VLESS/SOCKS5" },
  { name: "Shadowsocks", process: ["ss-local", "shadowsocks-local", "ssserver"], ports: [1080, 10808], type: "SOCKS5代理" },
  { name: "Privoxy", process: ["privoxy"], ports: [8118], type: "HTTP代理" },
  { name: "Dante", process: ["danted", "sockd"], ports: [1080], type: "SOCKS5代理" },
  { name: "Squid", process: ["squid"], ports: [3128, 8080], type: "HTTP/HTTPS代理" },
  { name: "Tinyproxy", process: ["tinyproxy"], ports: [8888], type: "HTTP代理" },
  { name: "Tor", process: ["tor"], ports: [9050, 9150], type: "SOCKS5/Tor代理" },
  { name: "WireGuard", process: ["wg-quick", "wireguard"], ports: [51820], type: "VPN隧道代理" },
  { name: "OpenVPN", process: ["openvpn"], ports: [1194], type: "VPN代理" },
  { name: "Charles", process: ["charles"], ports: [8888], type: "HTTP/HTTPS代理" },
  { name: "Mitmproxy", process: ["mitmproxy", "mitmdump", "mitmweb"], ports: [8080], type: "HTTP/HTTPS代理" }
];

async function getSystemProxyStatus() {
  try {
    let systemProxy = {
      enabled: false,
      http: null,
      https: null,
      ftp: null,
      socks: null,
      pacUrl: null,
      bypassList: [],
      autoDetect: false
    };

    try {
      const httpProxy = process.env.http_proxy || process.env.HTTP_PROXY;
      const httpsProxy = process.env.https_proxy || process.env.HTTPS_PROXY;
      const ftpProxy = process.env.ftp_proxy || process.env.FTP_PROXY;
      const noProxy = process.env.no_proxy || process.env.NO_PROXY;

      if (httpProxy) {
        systemProxy.enabled = true;
        systemProxy.http = httpProxy;
      }
      if (httpsProxy) {
        systemProxy.enabled = true;
        systemProxy.https = httpsProxy;
      }
      if (ftpProxy) {
        systemProxy.enabled = true;
        systemProxy.ftp = ftpProxy;
      }
      if (noProxy) {
        systemProxy.bypassList = noProxy.split(",").map(s => s.trim());
      }
    } catch {}

    try {
      const gsettingsOutput = execCommand("gsettings get org.gnome.system.proxy mode 2>/dev/null", 5000).trim();
      if (gsettingsOutput.includes("manual")) {
        systemProxy.enabled = true;

        try {
          const httpHost = execCommand("gsettings get org.gnome.system.proxy.http host 2>/dev/null", 3000).trim().replace(/'/g, "");
          const httpPort = execCommand("gsettings get org.gnome.system.proxy.http port 2>/dev/null", 3000).trim();
          if (httpHost && httpHost !== "" && httpPort && httpPort !== "0") {
            systemProxy.http = `${httpHost}:${httpPort}`;
          }
        } catch {}

        try {
          const httpsHost = execCommand("gsettings get org.gnome.system.proxy.https host 2>/dev/null", 3000).trim().replace(/'/g, "");
          const httpsPort = execCommand("gsettings get org.gnome.system.proxy.https port 2>/dev/null", 3000).trim();
          if (httpsHost && httpsHost !== "" && httpsPort && httpsPort !== "0") {
            systemProxy.https = `${httpsHost}:${httpsPort}`;
          }
        } catch {}

        try {
          const socksHost = execCommand("gsettings get org.gnome.system.proxy.socks host 2>/dev/null", 3000).trim().replace(/'/g, "");
          const socksPort = execCommand("gsettings get org.gnome.system.proxy.socks port 2>/dev/null", 3000).trim();
          if (socksHost && socksHost !== "" && socksPort && socksPort !== "0") {
            systemProxy.socks = `${socksHost}:${socksPort}`;
          }
        } catch {}

        try {
          const ignoreHosts = execCommand("gsettings get org.gnome.system.proxy ignore-hosts 2>/dev/null", 3000).trim();
          if (ignoreHosts) {
            const hosts = ignoreHosts.replace(/[\[\]']/g, "").split(",").map(s => s.trim()).filter(Boolean);
            systemProxy.bypassList = hosts;
          }
        } catch {}
      } else if (gsettingsOutput.includes("auto")) {
        systemProxy.autoDetect = true;
        try {
          const pacUrl = execCommand("gsettings get org.gnome.system.proxy.autoconfig-url 2>/dev/null", 3000).trim().replace(/'/g, "");
          if (pacUrl) systemProxy.pacUrl = pacUrl;
        } catch {}
      }
    } catch {}

    return { success: true, data: systemProxy };
  } catch (error) {
    return { success: false, error: `获取系统代理状态失败: ${error.message}` };
  }
}

async function detectProxyProcesses() {
  try {
    const psOutput = execCommand("ps -eo pid,comm,args 2>/dev/null", 10000);
    const lines = psOutput.split("\n").map(line => line.trim()).filter(line => line);

    const detectedSoftware = [];

    lines.forEach(line => {
      const parts = line.split(/\s+/);
      if (parts.length < 3) return;

      const pid = parseInt(parts[0]);
      const comm = parts[1].toLowerCase();
      const fullCmd = parts.slice(2).join(" ").toLowerCase();

      PROXY_SOFTWARE_LIST.forEach(software => {
        const isMatch = software.process.some(p => p.toLowerCase() === comm || fullCmd.includes(p.toLowerCase()));

        if (isMatch) {
          const existing = detectedSoftware.find(s => s.name === software.name);
          if (!existing) {
            detectedSoftware.push({
              name: software.name,
              displayName: software.name,
              type: software.type,
              expectedPorts: software.ports,
              processes: [{
                pid: pid,
                imageName: comm,
                memoryUsage: "",
                status: "running"
              }],
              isDetected: true
            });
          } else {
            existing.processes.push({
              pid: pid,
              imageName: comm,
              memoryUsage: "",
              status: "running"
            });
          }
        }
      });
    });

    const suspiciousProcesses = [];
    lines.forEach(line => {
      const parts = line.split(/\s+/);
      if (parts.length < 3) return;

      const pid = parseInt(parts[0]);
      const comm = parts[1].toLowerCase();
      const fullCmd = parts.slice(2).join(" ").toLowerCase();

      if (comm.includes("proxy") || comm.includes("vpn") ||
          comm.includes("tunnel") || comm.includes("clash") ||
          comm.includes("v2ray") || comm.includes("shadow") ||
          comm.includes("mitm")) {
        const alreadyDetected = detectedSoftware.some(s =>
          s.processes.some(p => p.pid === pid)
        );
        if (!alreadyDetected) {
          suspiciousProcesses.push({
            pid: pid,
            imageName: comm,
            memoryUsage: "",
            possibleProxy: true
          });
        }
      }
    });

    return {
      success: true,
      data: {
        knownProxySoftware: detectedSoftware,
        suspiciousProcesses: suspiciousProcesses
      }
    };
  } catch (error) {
    return { success: false, error: `检测代理进程失败: ${error.message}` };
  }
}

async function detectListeningPorts() {
  try {
    const ssOutput = execCommand("ss -tulnp 2>/dev/null || netstat -tulnp 2>/dev/null", 10000);
    const listeningPorts = [];
    const lines = ssOutput.split("\n").map(line => line.trim()).filter(line => line);

    const commonProxyPorts = [
      8080, 8081, 8082, 8888, 8889, 8866, 8867,
      1080, 10808, 10809, 10801, 7890, 7891, 7892, 7893,
      9050, 9150, 33210, 2080, 3128, 8118, 8123,
      55551, 55552, 51820, 10810, 20171, 24000, 1194
    ];

    lines.forEach(line => {
      if (!line.includes("LISTEN")) return;

      const parts = line.split(/\s+/);
      if (parts.length < 5) return;

      const localIdx = parts.findIndex((p, i) => i >= 3 && p.includes(":"));
      if (localIdx < 0) return;

      const localAddress = parts[localIdx];
      const portMatch = localAddress.match(/:(\d+)$/);
      if (!portMatch) return;

      const port = parseInt(portMatch[1]);
      let pid = 0;

      const pidMatch = line.match(/pid=(\d+)/i) || line.match(/(\d+)\/\S+$/);
      if (pidMatch) {
        pid = parseInt(pidMatch[1]);
      }

      if (commonProxyPorts.includes(port) || (port >= 8000 && port <= 9000)) {
        listeningPorts.push({
          port: port,
          protocol: "TCP",
          address: localAddress.replace(":" + port, ""),
          pid: pid,
          isCommonProxyPort: commonProxyPorts.includes(port)
        });
      }
    });

    const uniquePorts = [];
    const seenKeys = new Set();
    listeningPorts.forEach(p => {
      const key = `${p.port}-${p.pid}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        uniquePorts.push(p);
      }
    });

    return { success: true, data: uniquePorts };
  } catch (error) {
    return { success: false, error: `检测监听端口失败: ${error.message}` };
  }
}

async function getProcessInfo(pid) {
  try {
    const output = execCommand(`ps -p ${pid} -o pid,comm,%mem 2>/dev/null`, 5000);
    const lines = output.split("\n").filter(l => l.trim());
    if (lines.length >= 2) {
      const parts = lines[1].trim().split(/\s+/);
      return {
        pid: parseInt(parts[0]),
        imageName: parts[1] || "",
        memoryUsage: parts[2] ? `${parts[2]}%` : "",
        sessionName: ""
      };
    }
    return null;
  } catch (error) {
    return null;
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
      summary: {
        hasProxy: false,
        proxyType: [],
        proxyCount: 0,
        riskLevel: "low"
      },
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
      if (report.systemProxy.pacUrl) report.summary.proxyType.push("PAC自动配置");
    }

    if (report.proxySoftware.length > 0) {
      report.summary.hasProxy = true;
      report.summary.proxyCount += report.proxySoftware.length;
      report.proxySoftware.forEach(software => {
        if (!report.summary.proxyType.includes(software.type)) {
          report.summary.proxyType.push(software.type);
        }
      });
    }

    if (report.listeningPorts.filter(p => p.isCommonProxyPort).length > 3) {
      report.summary.riskLevel = "medium";
    }

    if (report.listeningPorts.filter(p => p.isCommonProxyPort).length > 5 ||
        report.suspiciousProcesses.length > 3) {
      report.summary.riskLevel = "high";
    }

    return { success: true, data: report };
  } catch (error) {
    return { success: false, error: `生成代理报告失败: ${error.message}` };
  }
}

module.exports = {
  checkAdminPrivileges,
  getRouteTable,
  getNetworkInterfaces,
  traceRoute,
  addRoute,
  deleteRoute,
  changeRoute,
  getOperationLogs,
  resolveHostname,
  LOG_FILE,
  getSystemProxyStatus,
  detectProxyProcesses,
  detectListeningPorts,
  getProcessInfo,
  getFullProxyReport
};
