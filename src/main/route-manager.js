const { exec } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const path = require("path");

const execAsync = promisify(exec);
const LOG_FILE = path.join(process.env.APPDATA || process.env.HOME, "autowin-studio", "route-operations.log");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function ensureLogDir() {
  const dir = path.dirname(LOG_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function execCommand(cmd, timeout = 10000) {
  try {
    const { execSync } = require('child_process');
    const buffer = execSync(cmd, { 
      encoding: 'buffer', 
      timeout,
      windowsHide: true
    });
    
    const isWin = process.platform === 'win32';
    const encodings = isWin ? ['gbk', 'gb18030', 'utf-8'] : ['utf-8'];
    for (const enc of encodings) {
      try { return new TextDecoder(enc, { fatal: true }).decode(buffer); } catch {}
    }
    return buffer.toString(isWin ? 'gbk' : 'utf8');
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
      user: process.env.USERNAME || process.env.USER || "unknown",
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
    await execCommand('net session', 5000);
    return { isAdmin: true };
  } catch (error) {
    return { 
      isAdmin: false, 
      message: "需要管理员权限。请以管理员身份运行应用程序，或右键点击应用选择'以管理员身份运行'。" 
    };
  }
}

async function getRouteTable() {
  try {
    const stdout = await execCommand('route print -4', 10000);
    return parseRouteTable(stdout);
  } catch (error) {
    throw new Error(`获取路由表失败: ${error.message}`);
  }
}

function parseRouteTable(output) {
  const lines = output.split('\n');
  const routes = [];
  let inIPv4Section = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.includes('IPv4 Route Table') || line.includes('===========================================================================')) {
      inIPv4Section = true;
      continue;
    }
    
    if (!inIPv4Section || !line || line.startsWith('=') || line.startsWith('-')) {
      continue;
    }
    
    if (line.includes('Active Routes:') || line.includes('Persistent Routes:') || line.includes('Route Table') || line.includes('Network Destination') || line.includes('网络目标')) {
      continue;
    }

    const parts = line.split(/\s+/).filter(p => p.trim());
    if (parts.length >= 5 && isValidIP(parts[0])) {
      let gateway = parts[2];
      
      if (gateway === '在链路上' || gateway === 'On-link' || gateway.toLowerCase() === 'on-link' || !isValidIP(gateway)) {
        gateway = '在链路上';
      }
      
      routes.push({
        destination: parts[0],
        netmask: parts[1],
        gateway: gateway,
        interface: parts[3] || '',
        metric: parseInt(parts[4]) || 0,
        type: parseRouteType(parts[0], parts[1])
      });
    }
  }
  
  return routes;
}

function isValidIP(ip) {
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
  return ipv4Pattern.test(ip) || ipv6Pattern.test(ip);
}

function parseRouteType(destination, netmask) {
  if (destination === '0.0.0.0' && netmask === '0.0.0.0') return 'default';
  if (netmask === '255.255.255.255') return 'host';
  if (netmask === '255.255.255.0') return 'subnet24';
  if (netmask === '255.255.0.0') return 'subnet16';
  if (netmask === '255.0.0.0') return 'subnet8';
  return 'custom';
}

async function getNetworkInterfaces() {
  try {
    const stdout = await execCommand('ipconfig /all', 10000);
    return parseInterfaces(stdout);
  } catch (error) {
    throw new Error(`获取网络接口信息失败: ${error.message}`);
  }
}

function parseInterfaces(output) {
  const interfaces = [];
  
  output = output.replace(/\r/g, '');
  
  const adapterPattern = /^(?:未知|以太网|无线局域网)\s*适配器\s*(.+?):\s*$/gm;
  let match;
  
  while ((match = adapterPattern.exec(output)) !== null) {
    const ifaceName = match[1].trim();
    
    if (!ifaceName || ifaceName.startsWith('.') || ifaceName.includes('..')) {
      continue;
    }
    
    const blockStart = match.index;
    
    const nextMatch = /^(?:未知|以太网|无线局域网)\s*适配器\s*.+?:\s*$/gm;
    nextMatch.lastIndex = match.index + match[0].length;
    const nextAdapter = nextMatch.exec(output);
    
    const blockEnd = nextAdapter ? nextAdapter.index : output.length;
    const block = output.substring(blockStart, blockEnd);
    
    const iface = { name: ifaceName };
    const lines = block.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (/^(Description|描述)/i.test(trimmed)) {
        const descMatch = trimmed.match(/:\s*(.+)$/);
        if (descMatch) iface.description = descMatch[1].trim();
      } else if (/^(Physical Address|物理地址)/i.test(trimmed)) {
        const macMatch = trimmed.match(/:\s*([\w\-:]+)/);
        if (macMatch) iface.mac = macMatch[1].trim();
      } else if (/^(DHCP Enabled|DHCP 已启用)/i.test(trimmed)) {
        iface.dhcpEnabled = /是|Yes|True/i.test(trimmed);
      } else if (/^(IPv4 Address|IPv4 地址)/i.test(trimmed)) {
        if (!iface.ipv4) iface.ipv4 = [];
        const ipMatch = trimmed.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
        if (ipMatch && !iface.ipv4.includes(ipMatch[1])) iface.ipv4.push(ipMatch[1]);
      } else if (/^(Subnet Mask|子网掩码)/i.test(trimmed)) {
        if (!iface.subnetMasks) iface.subnetMasks = [];
        const maskMatch = trimmed.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
        if (maskMatch && !iface.subnetMasks.includes(maskMatch[1])) iface.subnetMasks.push(maskMatch[1]);
      } else if (/^(Default Gateway|默认网关)/i.test(trimmed)) {
        if (!iface.gateways) iface.gateways = [];
        const gwMatches = trimmed.match(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/g);
        if (gwMatches) {
          gwMatches.forEach(gw => {
            if (!iface.gateways.includes(gw)) iface.gateways.push(gw);
          });
        }
      } else if (/(DNS Servers|DNS 服务器)/i.test(trimmed)) {
        if (!iface.dnsServers) iface.dnsServers = [];
        const dnsMatches = trimmed.match(/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/g);
        if (dnsMatches) {
          dnsMatches.forEach(dns => {
            if (!iface.dnsServers.includes(dns)) iface.dnsServers.push(dns);
          });
        }
      }
    }
    
    interfaces.push(iface);
  }
  
  return interfaces;
}

async function traceRoute(targetIP) {
  try {
    const stdout = await execCommand(`tracert -d -h 30 -w 3000 ${targetIP}`, 60000);
    return parseTracerouteOutput(stdout);
  } catch (error) {
    throw new Error(`路由追踪失败: ${error.message}`);
  }
}

function parseTracerouteOutput(output) {
  const hops = [];
  const lines = output.split('\n');
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.includes('Tracing route') || trimmed.includes('maximum') || trimmed.includes('over')) {
      continue;
    }
    
    const hopMatch = trimmed.match(/^\s*(\d+)\s+(.+)$/);
    if (hopMatch) {
      const hopNum = parseInt(hopMatch[1]);
      const rest = hopMatch[2];
      
      if (rest.includes('*') || rest.includes('Request timed out')) {
        hops.push({ hop: hopNum, ip: '*', hostname: '*', latency: null, status: 'timeout' });
      } else {
        const ipMatch = rest.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/);
        const latencyMatch = rest.match(/(\d+)\s*ms/);
        
        hops.push({
          hop: hopNum,
          ip: ipMatch ? ipMatch[1] : '*',
          hostname: rest.split('[')[0].trim(),
          latency: latencyMatch ? parseInt(latencyMatch[1]) : null,
          status: 'success'
        });
      }
    }
  }
  
  return hops;
}

async function addRoute(destination, mask, gateway, metric = 1, interfaceName = '') {
  const adminCheck = await checkAdminPrivileges();
  if (!adminCheck.isAdmin) {
    return { error: adminCheck.message };
  }
  
  validateRouteParams({ destination, mask, gateway, metric });
  
  try {
    let cmd = `route ADD ${destination} MASK ${mask} ${gateway} METRIC ${metric}`;
    if (interfaceName) {
      cmd += ` IF ${interfaceName}`;
    }
    
    await execCommand(cmd, 10000);
    
    logOperation('ADD_ROUTE', { destination, mask, gateway, metric, interfaceName, success: true });
    
    return { 
      success: true, 
      message: `成功添加路由: ${destination} via ${gateway}` 
    };
  } catch (error) {
    logOperation('ADD_ROUTE', { destination, mask, gateway, metric, interfaceName, success: false, error: error.message });
    return { error: `添加路由失败: ${error.message}` };
  }
}

async function deleteRoute(destination, mask, gateway) {
  const adminCheck = await checkAdminPrivileges();
  if (!adminCheck.isAdmin) {
    return { error: adminCheck.message };
  }
  
  try {
    const cmd = `route DELETE ${destination} MASK ${mask}`;
    await execCommand(cmd, 10000);
    
    logOperation('DELETE_ROUTE', { destination, mask, gateway, success: true });
    
    return { 
      success: true, 
      message: `成功删除路由: ${destination}` 
    };
  } catch (error) {
    logOperation('DELETE_ROUTE', { destination, mask, gateway, success: false, error: error.message });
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
    await deleteRoute(oldDestination, oldMask);
    await addRoute(newDestination, newMask, newGateway, metric);
    
    logOperation('CHANGE_ROUTE', { 
      from: { destination: oldDestination, mask: oldMask },
      to: { destination: newDestination, mask: newMask, gateway: newGateway, metric },
      success: true 
    });
    
    return { 
      success: true, 
      message: `成功修改路由: ${oldDestination} → ${newDestination}` 
    };
  } catch (error) {
    logOperation('CHANGE_ROUTE', { 
      from: { destination: oldDestination, mask: oldMask },
      to: { destination: newDestination, mask: newMask, gateway: newGateway, metric },
      success: false, 
      error: error.message 
    });
    return { error: `修改路由失败: ${error.message}` };
  }
}

function validateRouteParams(params) {
  const { destination, mask, gateway, metric } = params;
  const errors = [];
  
  if (!isValidIP(destination)) {
    errors.push(`无效的目标地址: ${destination}`);
  }
  
  if (!isValidIP(mask)) {
    errors.push(`无效的子网掩码: ${mask}`);
  }
  
  if (!isValidIP(gateway)) {
    errors.push(`无效的网关地址: ${gateway}`);
  }
  
  if (metric !== undefined && (isNaN(metric) || metric < 1 || metric > 9999)) {
    errors.push(`无效的跃点数: ${metric}（应为1-9999之间的整数）`);
  }
  
  if (errors.length > 0) {
    throw new Error(errors.join('; '));
  }
}

async function getOperationLogs(limit = 100) {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return [];
    }
    
    const content = fs.readFileSync(LOG_FILE, 'utf-8');
    const lines = content.trim().split('\n').filter(l => l.trim());
    const logs = lines.slice(-limit).reverse().map(line => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    }).filter(Boolean);
    
    return logs;
  } catch (error) {
    console.error('读取操作日志失败:', error.message);
    return [];
  }
}

async function resolveHostname(hostname) {
  try {
    const stdout = await execCommand(`nslookup ${hostname}`, 5000);
    const match = stdout.match(/Address:\s*([\d.]+)\s*$/m);
    return match ? match[1] : null;
  } catch (error) {
    return null;
  }
}

const PROXY_SOFTWARE_LIST = [
  { name: "Charles", process: ["charles.exe"], ports: [8888], type: "HTTP/HTTPS代理" },
  { name: "Fiddler", process: ["fiddler.exe", "fiddler everywhere.exe"], ports: [8888, 8866], type: "HTTP代理" },
  { name: "Burp Suite", process: ["burpsuite.exe", "burpsuite_pro.exe", "burpsuite_community.exe"], ports: [8080], type: "HTTP/HTTPS代理" },
  { name: "Shadowsocks", process: ["shadowsocks.exe", "shadowsocks-local.exe"], ports: [1080, 10808, 10809], type: "SOCKS5代理" },
  { name: "ShadowsocksR", process: ["ssr-win.exe", "shadowsocksr.exe"], ports: [1080], type: "SOCKS5代理" },
  { name: "V2RayN", process: ["v2rayn.exe", "v2rayn-x64.exe"], ports: [10808, 10809, 10801], type: "VMess/VLESS/SOCKS5" },
  { name: "Clash for Windows", process: ["clash for windows.exe", "cfw.exe"], ports: [7890, 7891, 7892], type: "HTTP/SOCKS5混合代理" },
  { name: "Clash Verge", process: ["clash-verge.exe", "clash-verge.exe"], ports: [7890, 7893], type: "HTTP/SOCKS5混合代理" },
  { name: "Proxifier", process: ["proxifier.exe", "proxifier64.exe"], ports: [], type: "全局代理工具" },
  { name: "Proxycap", process: ["proxycap.exe"], ports: [], type: "全局代理工具" },
  { name: "SwitchyOmega (Chrome)", process: ["chrome.exe"], ports: [], type: "浏览器插件代理" },
  { name: "Proxy SwitchyOmega", process: ["chrome.exe"], ports: [], type: "浏览器插件代理" },
  { name: "Lantern", process: ["lantern.exe"], ports: [55551, 55552], type: "HTTP/HTTPS代理" },
  { name: "Psiphon", process: ["psiphon3.exe", "psiphon-tunnel-core.exe"], ports: [], type: "VPN代理" },
  { name: "Tor Browser", process: ["tor.exe", "firefox.exe"], ports: [9050, 9150], type: "SOCKS5/Tor代理" },
  { name: "WireGuard", process: ["wireguard.exe"], ports: [51820], type: "VPN隧道代理" }
];

async function getSystemProxyStatus() {
  try {
    const regPath = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";
    
    const proxyEnableOutput = await execCommand(`reg query "${regPath}" /v ProxyEnable`, 5000);
    const proxyEnableMatch = proxyEnableOutput.match(/ProxyEnable\s+REG_DWORD\s+(0x\w+)/);
    const proxyEnabled = proxyEnableMatch && parseInt(proxyEnableMatch[1]) === 1;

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

    if (proxyEnabled) {
      systemProxy.enabled = true;
      
      try {
        const serverOutput = await execCommand(`reg query "${regPath}" /v ProxyServer`, 5000);
        const serverMatch = serverOutput.match(/ProxyServer\s+REG_SZ\s+(.+)/);
        if (serverMatch) {
          const proxyServer = serverMatch[1].trim();
          if (proxyServer.includes(';')) {
            const parts = proxyServer.split(';');
            parts.forEach(part => {
              if (part.startsWith('http=')) systemProxy.http = part.substring(5);
              else if (part.startsWith('https=')) systemProxy.https = part.substring(6);
              else if (part.startsWith('ftp=')) systemProxy.ftp = part.substring(4);
              else if (part.startsWith('socks=')) systemProxy.socks = part.substring(6);
            });
          } else {
            systemProxy.http = proxyServer;
            systemProxy.https = proxyServer;
          }
        }
      } catch (e) {}

      try {
        const overrideOutput = await execCommand(`reg query "${regPath}" /v ProxyOverride`, 5000);
        const overrideMatch = overrideOutput.match(/ProxyOverride\s+REG_SZ\s*(.+)/);
        if (overrideMatch) {
          systemProxy.bypassList = overrideMatch[1].split(';').filter(s => s.trim());
        }
      } catch (e) {}

      try {
        const pacOutput = await execCommand(`reg query "${regPath}" /v AutoConfigURL`, 5000);
        const pacMatch = pacOutput.match(/AutoConfigURL\s+REG_SZ\s+(.+)/);
        if (pacMatch) {
          systemProxy.pacUrl = pacMatch[1].trim();
        }
      } catch (e) {}
    }

    try {
      const autoDetectOutput = await execCommand(`reg query "${regPath}" /v AutoDetect`, 5000);
      const autoDetectMatch = autoDetectOutput.match(/AutoDetect\s+REG_DWORD\s+(0x\w+)/);
      systemProxy.autoDetect = autoDetectMatch && parseInt(autoDetectMatch[1]) === 1;
    } catch (e) {}

    return { success: true, data: systemProxy };
  } catch (error) {
    return { success: false, error: `获取系统代理状态失败: ${error.message}` };
  }
}

async function detectProxyProcesses() {
  try {
    const tasklistOutput = await execCommand('tasklist /FO CSV /NH', 10000);
    const processes = [];
    const lines = tasklistOutput.split('\n').map(line => line.trim()).filter(line => line);
    
    const detectedSoftware = [];

    lines.forEach(line => {
      const match = line.match(/"([^"]+)","(\d+)","([^"]+)","([^"]+)"/);
      if (match) {
        const imageName = match[1].toLowerCase().replace('.exe', '');
        const pid = parseInt(match[2]);
        const memUsage = match[3];
        
        PROXY_SOFTWARE_LIST.forEach(software => {
          const isMatch = software.process.some(p => 
            p.toLowerCase().replace('.exe', '') === imageName
          );
          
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
                  imageName: match[1],
                  memoryUsage: memUsage,
                  status: 'running'
                }],
                isDetected: true
              });
            } else {
              existing.processes.push({
                pid: pid,
                imageName: match[1],
                memoryUsage: memUsage,
                status: 'running'
              });
            }
          }
        });
        
        if (imageName.includes('proxy') || imageName.includes('vpn') || 
            imageName.includes('tunnel') || imageName.includes('clash') ||
            imageName.includes('v2ray') || imageName.includes('shadow') ||
            imageName.includes('charles') || imageName.includes('fiddler') ||
            imageName.includes('burp') || imageName.includes('wireguard')) {
          if (!detectedSoftware.find(s => s.processes.some(p => p.pid === pid))) {
            processes.push({
              pid: pid,
              imageName: match[1],
              memoryUsage: memUsage,
              possibleProxy: true
            });
          }
        }
      }
    });

    return { 
      success: true, 
      data: {
        knownProxySoftware: detectedSoftware,
        suspiciousProcesses: processes
      }
    };
  } catch (error) {
    return { success: false, error: `检测代理进程失败: ${error.message}` };
  }
}

async function detectListeningPorts() {
  try {
    const netstatOutput = await execCommand('netstat -ano -p tcp', 10000);
    const listeningPorts = [];
    const lines = netstatOutput.split('\n').map(line => line.trim()).filter(line => line);

    lines.forEach(line => {
      if (line.includes('LISTENING') || line.includes('LISTEN')) {
        const parts = line.split(/\s+/);
        if (parts.length >= 5) {
          const localAddress = parts[1];
          const portMatch = localAddress.match(/:(\d+)$/);
          if (portMatch) {
            const port = parseInt(portMatch[1]);
            const pid = parseInt(parts[parts.length - 1]);
            
            const commonProxyPorts = [
              8080, 8081, 8082, 8888, 8889, 8866, 8867,
              1080, 10808, 10809, 10801, 7890, 7891, 7892, 7893,
              9050, 9150, 33210, 2080, 3128, 8118, 8123,
              55551, 55552, 51820, 10810, 20171, 24000
            ];
            
            if (commonProxyPorts.includes(port) || (port >= 8000 && port <= 9000)) {
              listeningPorts.push({
                port: port,
                protocol: 'TCP',
                address: localAddress.replace(':' + port, ''),
                pid: pid,
                isCommonProxyPort: commonProxyPorts.includes(port)
              });
            }
          }
        }
      }
    });

    const uniquePorts = [];
    const seenPids = new Set();
    
    listeningPorts.forEach(p => {
      const key = `${p.port}-${p.pid}`;
      if (!seenPids.has(key)) {
        seenPids.add(key);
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
    const output = await execCommand(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, 5000);
    const match = output.match(/"([^"]+)","(\d+)","([^"]+)","([^"]+)"/);
    if (match) {
      return {
        pid: parseInt(match[2]),
        imageName: match[1],
        memoryUsage: match[3],
        sessionName: match[4]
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
        riskLevel: 'low'
      },
      systemProxy: systemStatus.success ? systemStatus.data : null,
      proxySoftware: processesResult.success ? processesResult.data.knownProxySoftware : [],
      suspiciousProcesses: processesResult.success ? processesResult.data.suspiciousProcesses : [],
      listeningPorts: portsResult.success ? portsResult.data : []
    };

    if (report.systemProxy && report.systemProxy.enabled) {
      report.summary.hasProxy = true;
      report.summary.proxyType.push('系统代理');
      
      if (report.systemProxy.http) report.summary.proxyType.push('HTTP');
      if (report.systemProxy.https) report.summary.proxyType.push('HTTPS');
      if (report.systemProxy.socks) report.summary.proxyType.push('SOCKS');
      if (report.systemProxy.pacUrl) report.summary.proxyType.push('PAC自动配置');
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
      report.summary.riskLevel = 'medium';
    }
    
    if (report.listeningPorts.filter(p => p.isCommonProxyPort).length > 5 ||
        report.suspiciousProcesses.length > 3) {
      report.summary.riskLevel = 'high';
    }

    return { success: true, data: report };
  } catch (error) {
    return { success: false, error: `生成代理报告失败: ${error.message}` };
  }
}

function parseProxyType(typeString) {
  const types = {
    'HTTP': 'http',
    'HTTPS': 'https',
    'FTP': 'ftp',
    'SOCKS': 'socks',
    'SOCKS4': 'socks4',
    'SOCKS5': 'socks5',
    'PAC': 'pac',
    'VMess': 'vmess',
    'VLESS': 'vless',
    'Trojan': 'trojan',
    'SS': 'shadowsocks',
    'SSR': 'shadowsocksr'
  };

  const foundTypes = [];
  Object.keys(types).forEach(key => {
    if (typeString.toUpperCase().includes(key.toUpperCase())) {
      foundTypes.push(types[key]);
    }
  });

  return foundTypes.length > 0 ? foundTypes : ['unknown'];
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
  getFullProxyReport,
  parseProxyType
};
