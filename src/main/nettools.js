const crypto = require("node:crypto");
const dns = require("node:dns").promises;
const http = require("node:http");
const https = require("node:https");
const net = require("node:net");
const os = require("node:os");
const fs = require("node:fs");
const { spawn, spawnSync } = require("node:child_process");
const path = require("node:path");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

let whoisEngine = null;
try { const { WHOISEngine } = require(path.join(__dirname, "..", "v1.2", "nettools", "tools", "whois")); whoisEngine = new WHOISEngine(); } catch (_) {}

const COMMON_PORTS = [
  20, 21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 123, 135, 137, 138, 139, 143, 161,
  162, 389, 443, 445, 465, 514, 587, 636, 993, 995, 1433, 1521, 3306, 3389, 5432,
  5900, 6379, 8080
];

const DNS_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "PTR"];

const SPEEDTEST_DOWNLOAD_URLS = [
  "https://www.speedtest.cn/js/app.js?id=b8f3418ba08a4b65ce4a",
  "https://www.speedtest.cn/js/vendor.js?id=647f2f9621f73f1ecb7a",
  "https://www.speedtest.cn/js/chunk/66.js?id=14b142ac62f9ba76efd9"
];

const SPEEDTEST_UPLOAD_URLS = [
  "https://speed.cloudflare.com/__up",
  "https://httpbin.org/status/204",
  "https://postman-echo.com/post",
  "https://httpbin.org/post"
];

const pingProcesses = new Map();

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

function send(getMainWindow, channel, payload) {
  getMainWindow()?.webContents.send(channel, payload);
}

function isPowerShellNoise(line) {
  const text = String(line || "").trim();
  return !text || text === "#< CLIXML" || text.startsWith("<Objs ") || text.startsWith("</Objs>");
}

function encodePowerShell(script) {
  return Buffer.from(script, "utf16le").toString("base64");
}

function resolveCommand(command) {
  const lookup = process.platform === "win32"
    ? spawnSync("where", [command], { encoding: "utf8", windowsHide: true })
    : spawnSync("sh", ["-lc", `command -v ${command}`], { encoding: "utf8" });
  if (lookup.status !== 0) return "";
  return lookup.stdout.split(/\r?\n/).find(Boolean) || "";
}

function startPing(_event, payload = {}, getMainWindow) {
  const target = normalizeHostTarget(payload.target);
  const isContinuous = payload.count === 0;
  const count = isContinuous ? 999999 : clampNumber(payload.count, 1, 100, 4);
  if (!target) return { ok: false, message: "Target is required." };
  if (process.platform !== "win32") return startPingCli(target, count, getMainWindow);

  const sessionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const script = `
$utf8 = New-Object System.Text.UTF8Encoding $false
[Console]::InputEncoding = $utf8
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8
$ProgressPreference = "SilentlyContinue"
$InformationPreference = "SilentlyContinue"
$Target = [Environment]::GetEnvironmentVariable("NETTOOLS_PING_TARGET")
$Count = [int]([Environment]::GetEnvironmentVariable("NETTOOLS_PING_COUNT"))
$sent = 0
$received = 0
$times = @()
for ($i = 1; $i -le $Count; $i++) {
  $sent += 1
  try {
    $reply = Test-Connection -ComputerName $Target -Count 1 -ErrorAction Stop
    if ($reply -is [array]) { $reply = $reply[0] }
    $status = $reply.StatusCode
    if ($null -ne $status -and [int]$status -ne 0) {
      throw "ICMP status $status"
    }
    $address = $reply.ProtocolAddress
    if (-not $address) { $address = $reply.Address }
    if (-not $address -and $reply.IPV4Address) { $address = $reply.IPV4Address.IPAddressToString }
    $latency = $reply.ResponseTime
    if ($null -eq $latency) { $latency = $reply.Latency }
    if ($null -eq $latency) { $latency = 0 }
    $latency = [int]$latency
    $received += 1
    $times += $latency
    $obj = @{
      type = "reply"
      seq = $i
      address = [string]$address
      timeMs = $latency
      ttl = $reply.ResponseTimeToLive
      line = ("来自 {0} 的回复: 字节=32 时间={1}ms TTL={2}" -f $address, $latency, $reply.ResponseTimeToLive)
    }
  } catch {
    $obj = @{
      type = "timeout"
      seq = $i
      line = ("请求超时: {0}" -f $_.Exception.Message)
    }
  }
  $loss = 0
  if ($sent -gt 0) { $loss = [math]::Round((($sent - $received) * 100.0) / $sent, 2) }
  $min = $null
  $max = $null
  $avg = $null
  if ($times.Count -gt 0) {
    $min = ($times | Measure-Object -Minimum).Minimum
    $max = ($times | Measure-Object -Maximum).Maximum
    $avg = [math]::Round(($times | Measure-Object -Average).Average, 2)
  }
  $obj["stats"] = @{ sent = $sent; received = $received; lost = ($sent - $received); lossRate = $loss; min = $min; max = $max; avg = $avg }
  $obj | ConvertTo-Json -Compress -Depth 5
  if ($i -lt $Count) { Start-Sleep -Milliseconds 700 }
}
`;

  const child = spawn(
    "powershell.exe",
    ["-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encodePowerShell(script)],
    {
      windowsHide: true,
      env: {
        ...process.env,
        NETTOOLS_PING_TARGET: target,
        NETTOOLS_PING_COUNT: String(count)
      }
    }
  );
  pingProcesses.set(sessionId, child);
  send(getMainWindow, "nettools:ping:event", { sessionId, type: "started", target, count });

  let stdout = "";
  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString("utf8");
    const lines = stdout.split(/\r?\n/);
    stdout = lines.pop() || "";
    for (const line of lines.map((item) => item.trim()).filter(Boolean)) {
      if (isPowerShellNoise(line)) continue;
      try {
        send(getMainWindow, "nettools:ping:event", { sessionId, ...JSON.parse(line) });
      } catch {
        send(getMainWindow, "nettools:ping:event", { sessionId, type: "line", line });
      }
    }
  });

  child.stderr.on("data", (chunk) => {
    const line = chunk.toString("utf8").trim();
    if (line && !isPowerShellNoise(line)) send(getMainWindow, "nettools:ping:event", { sessionId, type: "line", line });
  });

  child.on("error", (error) => {
    pingProcesses.delete(sessionId);
    send(getMainWindow, "nettools:ping:event", { sessionId, type: "error", message: error.message });
  });

  child.on("close", (code) => {
    pingProcesses.delete(sessionId);
    send(getMainWindow, "nettools:ping:event", { sessionId, type: "done", code });
  });

  return { ok: true, sessionId, target, count };
}

function startPingCli(target, count, getMainWindow) {
  const pingCommand = resolveCommand("ping");
  if (!pingCommand) return { ok: false, message: "未找到 ping 命令，请安装 iputils-ping。" };
  const sessionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const args = ["-c", String(count), "-i", "0.7", target];
  const child = spawn(pingCommand, args, {
    env: { ...process.env, LANG: "C", LC_ALL: "C" }
  });
  pingProcesses.set(sessionId, child);
  send(getMainWindow, "nettools:ping:event", { sessionId, type: "started", target, count });

  let stdout = "";
  let sent = 0;
  let received = 0;
  const times = [];
  const sendStats = (payload) => {
    const loss = sent > 0 ? Math.round(((sent - received) * 10000) / sent) / 100 : 0;
    const min = times.length ? Math.min(...times) : null;
    const max = times.length ? Math.max(...times) : null;
    const avg = times.length ? Math.round((times.reduce((sum, value) => sum + value, 0) / times.length) * 100) / 100 : null;
    send(getMainWindow, "nettools:ping:event", {
      sessionId,
      ...payload,
      stats: { sent, received, lost: Math.max(0, sent - received), lossRate: loss, min, max, avg }
    });
  };

  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString("utf8");
    const lines = stdout.split(/\r?\n/);
    stdout = lines.pop() || "";
    for (const line of lines.map((item) => item.trim()).filter(Boolean)) {
      const seq = Number((line.match(/icmp_seq=(\d+)/i) || [])[1] || 0);
      const time = Number((line.match(/time[=<]([\d.]+)\s*ms/i) || [])[1] || NaN);
      const ttl = Number((line.match(/ttl=(\d+)/i) || [])[1] || NaN);
      const address = (line.match(/from\s+([^\s:]+)/i) || [])[1] || target;
      if (seq && Number.isFinite(time)) {
        sent = Math.max(sent, seq);
        received += 1;
        times.push(time);
        sendStats({
          type: "reply",
          seq,
          address,
          timeMs: time,
          ttl: Number.isFinite(ttl) ? ttl : "",
          line: `来自 ${address} 的回复: 时间=${time}ms${Number.isFinite(ttl) ? ` TTL=${ttl}` : ""}`
        });
      } else if (/timeout|unreachable|unknown host|name or service not known/i.test(line)) {
        sent += 1;
        sendStats({ type: "timeout", seq: sent, line });
      } else {
        send(getMainWindow, "nettools:ping:event", { sessionId, type: "line", line });
      }
    }
  });

  child.stderr.on("data", (chunk) => {
    const line = chunk.toString("utf8").trim();
    if (line) send(getMainWindow, "nettools:ping:event", { sessionId, type: "line", line });
  });

  child.on("error", (error) => {
    pingProcesses.delete(sessionId);
    send(getMainWindow, "nettools:ping:event", { sessionId, type: "error", message: error.message });
  });

  child.on("close", (code) => {
    sent = Math.max(sent, count);
    pingProcesses.delete(sessionId);
    sendStats({ type: "done", code });
  });

  return { ok: true, sessionId, target, count };
}

function stopPing(_event, sessionId) {
  const child = pingProcesses.get(sessionId);
  if (!child) return { ok: true, alreadyStopped: true };
  child.kill();
  pingProcesses.delete(sessionId);
  return { ok: true };
}

function dnsRecordToRows(type, records, resolverServer = "") {
  if (!Array.isArray(records)) records = records ? [records] : [];
  return records.map((record, index) => {
    if (typeof record === "string") {
      return { id: index + 1, type, name: type, value: record, ttl: "", resolver: resolverServer };
    }
    if (Array.isArray(record)) {
      return { id: index + 1, type, name: type, value: record.join(" "), ttl: "", resolver: resolverServer };
    }
    return {
      id: index + 1,
      type,
      name: record.exchange || record.nsname || record.host || record.name || type,
      value: Object.entries(record)
        .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(" ") : value}`)
        .join(", "),
      ttl: record.ttl || "",
      resolver: resolverServer
    };
  });
}

async function resolveDnsRecords(resolver, type, domain) {
  if (type === "A") return resolver.resolve4(domain);
  if (type === "AAAA") return resolver.resolve6(domain);
  if (type === "CNAME") return resolver.resolveCname(domain);
  if (type === "MX") return resolver.resolveMx(domain);
  if (type === "TXT") return resolver.resolveTxt(domain);
  if (type === "NS") return resolver.resolveNs(domain);
  if (type === "SOA") return resolver.resolveSoa(domain);
  if (type === "PTR") return resolver.resolvePtr(domain);
  throw new Error(`Unsupported DNS type: ${type}`);
}

async function resolveDns(_event, payload = {}) {
  const domain = safeTarget(payload.domain);
  const type = String(payload.type || "A").toUpperCase();
  const requestedServer = safeTarget(payload.server || payload.dnsServer || payload.resolverServer);
  if (!domain) return { ok: false, rows: [], message: "Domain is required." };
  const resolverServers = dns.getServers();
  const configuredResolvers = requestedServer ? [requestedServer] : resolverServers.length ? resolverServers : ["系统默认DNS"];
  try {
    if (!DNS_TYPES.includes(type)) return { ok: false, rows: [], message: `Unsupported DNS type: ${type}`, resolverServers: configuredResolvers };
    if (requestedServer) {
      const resolver = new dns.Resolver();
      resolver.setServers([requestedServer]);
      const records = await resolveDnsRecords(resolver, type, domain);
      return {
        ok: true,
        domain,
        type,
        resolverServer: requestedServer,
        resolverServers: configuredResolvers,
        rows: dnsRecordToRows(type, records, requestedServer),
        message: `域名 ${domain} 由指定 DNS ${requestedServer} 解析`
      };
    }
    const attempts = resolverServers.length
      ? resolverServers.map(async (server) => {
          const resolver = new dns.Resolver();
          resolver.setServers([server]);
          try {
            const records = await resolveDnsRecords(resolver, type, domain);
            return { records, server };
          } catch (error) {
            if (["ENODATA", "ENOTFOUND", "ENODOMAIN"].includes(error.code)) return { records: [], server };
            throw error;
          }
        })
      : [
          (async () => {
            const records = await resolveDnsRecords(dns, type, domain);
            return { records, server: "系统默认DNS" };
          })()
        ];
    const resolved = await Promise.any(attempts);
    return {
      ok: true,
      domain,
      type,
      resolverServer: resolved.server,
      resolverServers: configuredResolvers,
      rows: dnsRecordToRows(type, resolved.records, resolved.server),
      message: `域名 ${domain} 由 DNS ${resolved.server} 解析`
    };
  } catch (error) {
    if (["ENODATA", "ENOTFOUND", "ENODOMAIN"].includes(error.code)) {
      return { ok: true, domain, type, rows: [], resolverServers: configuredResolvers, message: `未找到记录，已查询 DNS：${configuredResolvers.join(", ")}` };
    }
    if (error instanceof AggregateError) {
      return { ok: false, domain, type, rows: [], resolverServers: configuredResolvers, message: `DNS查询失败，已尝试：${configuredResolvers.join(", ")}` };
    }
    return { ok: false, domain, type, rows: [], resolverServers: configuredResolvers, message: error.message };
  }
}

function scanSinglePort(host, port, timeoutMs) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const startedAt = Date.now();
    let settled = false;
    const finish = (status, error = "") => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ port, protocol: "TCP", status, latency: Date.now() - startedAt, error });
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish("open"));
    socket.once("timeout", () => finish("filtered", "timeout"));
    socket.once("error", (error) => {
      finish(error.code === "ECONNREFUSED" ? "closed" : "filtered", error.code || error.message);
    });
    socket.connect(port, host);
  });
}

async function scanPorts(_event, payload = {}) {
  const host = safeTarget(payload.host);
  const timeoutMs = clampNumber(payload.timeoutMs, 200, 5000, 900);
  const requestedPorts = Array.isArray(payload.ports) ? payload.ports : COMMON_PORTS;
  const ports = [...new Set(requestedPorts.map((port) => clampNumber(port, 1, 65535, 0)).filter(Boolean))].slice(0, 1024);
  if (!host) return { ok: false, results: [], summary: {}, message: "Host is required." };
  if (!ports.length) return { ok: false, results: [], summary: {}, message: "No ports to scan." };

  const results = [];
  let cursor = 0;
  const concurrency = Math.min(80, ports.length);
  async function worker() {
    while (cursor < ports.length) {
      const port = ports[cursor];
      cursor += 1;
      results.push(await scanSinglePort(host, port, timeoutMs));
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  results.sort((a, b) => a.port - b.port);
  const summary = {
    open: results.filter((item) => item.status === "open").length,
    closed: results.filter((item) => item.status === "closed").length,
    filtered: results.filter((item) => item.status === "filtered").length,
    total: results.length
  };
  return { ok: true, host, results, summary };
}

function parseTraceroute(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .map((line) => {
      const hopMatch = line.match(/^\s*(\d+)\s+(.+)$/);
      if (!hopMatch) return null;
      const hop = Number.parseInt(hopMatch[1], 10);
      const body = hopMatch[2];
      const rtts = [...body.matchAll(/<\s*(\d+)\s*(?:ms|毫秒)|\b(\d+)\s*(?:ms|毫秒)/gi)].map((m) => Number.parseInt(m[1] || m[2])).filter((n) => !isNaN(n));
      const ips = [...body.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)].map((match) => match[0]);
      const ip = ips[ips.length - 1] || "";
      const timeout = body.includes("*") && !ip;
      let hostText = body.replace(/\s+/g, " ").trim();
      if (ip && hostText.includes(ip)) { hostText = hostText.substring(0, hostText.indexOf(ip)).trim() || ip; }
      return {
        hop,
        ip: ip || "*",
        host: timeout ? "Request timed out" : (ip || hostText),
        rtt: rtts.length ? Math.round(rtts.reduce((sum, value) => sum + value, 0) / rtts.length) : null,
        samples: rtts,
        status: timeout ? "timeout" : "ok",
        raw: line
      };
    })
    .filter(Boolean);
}

async function traceRoute(_event, payload = {}) {
  const target = normalizeHostTarget(payload.target);
  const maxHops = clampNumber(payload.maxHops, 1, 64, 30);
  if (!target) return { ok: false, hops: [], raw: "", message: "Target is required." };

  const isWindows = process.platform === "win32";
  const tracerouteCommand = isWindows ? "tracert" : resolveCommand("traceroute");
  const tracepathCommand = isWindows || tracerouteCommand ? "" : resolveCommand("tracepath");
  const command = isWindows ? "tracert" : tracerouteCommand || tracepathCommand;
  const args = isWindows
    ? ["-d", "-h", String(maxHops), target]
    : tracerouteCommand
      ? ["-n", "-m", String(maxHops), target]
      : ["-n", "-m", String(maxHops), target];
  if (!command) {
    return {
      ok: false,
      target,
      hops: [],
      raw: "",
      message: "未找到 traceroute 或 tracepath，请安装 traceroute。Ubuntu 可执行：sudo apt install traceroute"
    };
  }

  return new Promise((resolve) => {
    const child = spawn(command, args, { windowsHide: true, env: isWindows ? {} : { ...process.env, LANG: "C", LC_ALL: "C" } });
    const chunks = [];
    let errorOutput = "";
    const timer = setTimeout(() => child.kill(), 65000);
    child.stdout.on("data", (chunk) => { chunks.push(chunk); });
    child.stderr.on("data", (chunk) => { errorOutput += chunk.toString("utf8"); });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ ok: false, target, hops: [], raw: "", message: error.message });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const rawBuf = Buffer.concat(chunks);
      const encodings = isWindows ? ["gbk", "gb18030", "utf-8"] : ["utf-8"];
      let output = "";
      for (const enc of encodings) {
        try { output = new TextDecoder(enc, { fatal: true }).decode(rawBuf); break; } catch {}
      }
      if (!output) output = rawBuf.toString(isWindows ? "gbk" : "utf8");
      const hops = parseTraceroute(output);
      resolve({
        ok: code === 0 || hops.length > 0,
        target,
        hops,
        raw: output || errorOutput,
        message: hops.length ? "" : errorOutput || "Traceroute did not return route data."
      });
    });
  });
}

function getInterfaceAddressMap() {
  const map = new Map();
  for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
    const visible = (addresses || [])
      .filter((item) => !item.internal)
      .map((item) => item.address);
    map.set(name, visible.join(", "));
  }
  return map;
}

function pingDevice(ip) {
  if (!ip) return { online: false, latency: null };
  const isWindows = process.platform === "win32";
  const command = isWindows ? "ping.exe" : resolveCommand("ping");
  if (!command) return { online: false, latency: null };
  const args = isWindows ? ["-n", "1", "-w", "800", ip] : ["-c", "1", "-W", "1", ip];
  const result = spawnSync(command, args, {
    encoding: isWindows ? "gbk" : "utf8",
    windowsHide: true,
    timeout: 1600,
    env: isWindows ? {} : { ...process.env, LANG: "C", LC_ALL: "C" }
  });
  const output = `${result.stdout || ""}\n${result.stderr || ""}`;
  const match = output.match(/(?:=|<)\s*(\d+(?:\.\d+)?)\s*ms/i);
  return {
    online: result.status === 0,
    latency: match ? Number.parseFloat(match[1]) : result.status === 0 ? 1 : null
  };
}

function getWindowsNetworkDevices() {
  if (process.platform !== "win32") return [];
  const command = [
    "$items = Get-NetIPConfiguration | ForEach-Object {",
    "[PSCustomObject]@{",
    "InterfaceAlias=$_.InterfaceAlias;",
    "IPv4Address=(@($_.IPv4Address | ForEach-Object { $_.IPAddress }) -join ', ');",
    "Gateways=(@($_.IPv4DefaultGateway | ForEach-Object { $_.NextHop }) -join ',');",
    "DnsServers=(@($_.DNSServer.ServerAddresses | Where-Object { $_ -match '^\\d+\\.' }) -join ',')",
    "}",
    "};",
    "$items | ConvertTo-Json -Compress -Depth 4"
  ].join(" ");
  const result = spawnSync("powershell.exe", ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", command], {
    encoding: "utf8",
    windowsHide: true,
    timeout: 6000
  });
  
  if (result.status !== 0 || !result.stdout.trim()) {
    return getWindowsNetworkDevicesFallback();
  }

  try {
    const parsed = JSON.parse(result.stdout);
    const configs = Array.isArray(parsed) ? parsed : [parsed];

    const devices = [];
    const localIp = configs.map((item) => item.IPv4Address).find(Boolean) || "";
    devices.push({
      name: os.hostname(),
      type: "本机",
      ip: localIp,
      interfaceName: "",
      online: true,
      latency: 0
    });

    const seen = new Set();
    for (const item of configs) {
      const interfaceName = item.InterfaceAlias || "";
      const addTarget = (ip, type) => {
        const value = String(ip || "").trim();
        if (!value || seen.has(`${type}:${value}`) || devices.length >= 9) return;
        seen.add(`${type}:${value}`);
        const probe = pingDevice(value);
        devices.push({
          name: type === "默认网关" ? `${interfaceName || "网络"} 网关` : `${type} ${value}`,
          type,
          ip: value,
          interfaceName,
          ...probe
        });
      };
      String(item.Gateways || "")
        .split(",")
        .forEach((ip) => addTarget(ip, "默认网关"));
      String(item.DnsServers || "")
        .split(",")
        .forEach((ip) => addTarget(ip, "DNS服务器"));
    }
    return devices;
  } catch {
    return getWindowsNetworkDevicesFallback();
  }
}

function getWindowsNetworkDevicesFallback() {
  const devices = [];
  const localIp = getPrimaryLanIp();
  devices.push({
    name: os.hostname(),
    type: "本机",
    ip: localIp,
    interfaceName: "",
    online: true,
    latency: 0
  });
  
  const gateways = [];
  try {
    const result = spawnSync("ipconfig", ["/all"], {
      encoding: "utf8",
      windowsHide: true,
      timeout: 5000
    });
    const output = result.stdout || "";
    const gatewayRegex = /Default Gateway[\s.]*:[\s]*([\d.]+)/gi;
    let match;
    while ((match = gatewayRegex.exec(output)) !== null) {
      const gw = match[1].trim();
      if (gw && !gateways.includes(gw)) {
        gateways.push(gw);
      }
    }
  } catch {}
  
  const seen = new Set(['本机:' + localIp]);
  for (const gw of gateways.slice(0, 3)) {
    if (seen.has('默认网关:' + gw)) continue;
    seen.add('默认网关:' + gw);
    devices.push({
      name: `网关 ${gw}`,
      type: "默认网关",
      ip: gw,
      interfaceName: "",
      online: true,
      latency: null
    });
  }
  
  return devices;
}

function getLinuxNetworkDevices(adapters = []) {
  if (process.platform !== "linux") return [];
  const devices = [];
  const localIp = adapters.flatMap((adapter) => String(adapter.addresses || "").split(/,\s*/)).find((ip) => /^\d+\./.test(ip)) || "";
  devices.push({
    name: os.hostname(),
    type: "本机",
    ip: localIp,
    interfaceName: "",
    online: true,
    latency: 0
  });

  const seen = new Set();
  const addTarget = (ip, type, interfaceName = "") => {
    const value = String(ip || "").trim();
    if (!value || seen.has(`${type}:${value}`) || devices.length >= 9) return;
    seen.add(`${type}:${value}`);
    const probe = pingDevice(value);
    devices.push({
      name: type === "默认网关" ? `${interfaceName || "网络"} 网关` : `${type} ${value}`,
      type,
      ip: value,
      interfaceName,
      ...probe
    });
  };

  try {
    const route = spawnSync("ip", ["route", "show", "default"], { encoding: "utf8", timeout: 2000 });
    for (const line of String(route.stdout || "").split(/\r?\n/)) {
      const gateway = (line.match(/\bvia\s+(\S+)/) || [])[1];
      const iface = (line.match(/\bdev\s+(\S+)/) || [])[1] || "";
      addTarget(gateway, "默认网关", iface);
    }
  } catch {
    // Default gateway is nice to have.
  }

  try {
    const resolv = fs.readFileSync("/etc/resolv.conf", "utf8");
    for (const match of resolv.matchAll(/^\s*nameserver\s+(\S+)/gm)) {
      addTarget(match[1], "DNS服务器");
    }
  } catch {
    // DNS server list is optional.
  }

  return devices;
}

function getLinuxNetworkStats(addressMap) {
  if (process.platform !== "linux" || !fs.existsSync("/proc/net/dev")) return null;
  const rows = fs.readFileSync("/proc/net/dev", "utf8")
    .split(/\r?\n/)
    .slice(2)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [rawName, rawValues = ""] = line.split(":");
      const name = rawName.trim();
      const values = rawValues.trim().split(/\s+/).map((value) => Number(value) || 0);
      return {
        name,
        addresses: addressMap.get(name) || "",
        receivedBytes: values[0] || 0,
        receivedPackets: values[1] || 0,
        sentBytes: values[8] || 0,
        sentPackets: values[9] || 0,
        online: Boolean(addressMap.get(name)) && name !== "lo"
      };
    });
  const adapters = rows.filter((item) => item.name !== "lo" || item.receivedBytes + item.sentBytes > 0);
  return { ok: true, sampledAt: Date.now(), adapters, devices: getLinuxNetworkDevices(adapters) };
}

function getAdapterStats() {
  const addressMap = getInterfaceAddressMap();
  if (process.platform === "win32") {
    const command = [
      "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;",
      "Get-NetAdapterStatistics |",
      "Select-Object Name,ReceivedBytes,SentBytes,ReceivedUnicastPackets,SentUnicastPackets |",
      "ConvertTo-Json -Compress -Depth 2"
    ].join(" ");
    const result = spawnSync("powershell.exe", ["-NoProfile", "-Command", command], {
      encoding: "utf8", windowsHide: true, timeout: 5000
    });
    if (result.status === 0 && result.stdout.trim()) {
      try {
        const parsed = JSON.parse(result.stdout);
        return (Array.isArray(parsed) ? parsed : [parsed]).map((item) => ({
          name: item.Name,
          addresses: addressMap.get(item.Name) || "",
          receivedBytes: Number(item.ReceivedBytes || 0),
          sentBytes: Number(item.SentBytes || 0),
          receivedPackets: Number(item.ReceivedUnicastPackets || 0),
          sentPackets: Number(item.SentUnicastPackets || 0),
          online: Number(item.ReceivedBytes || 0) + Number(item.SentBytes || 0) > 0
        }));
      } catch { return []; }
    }
    return [];
  }
  return Object.entries(os.networkInterfaces()).map(([name, addresses]) => ({
    name,
    addresses: (addresses || []).map((item) => item.address).join(", "),
    receivedBytes: 0, sentBytes: 0, receivedPackets: 0, sentPackets: 0,
    online: (addresses || []).some((item) => !item.internal)
  }));
}

function getNetworkStats() {
  const addressMap = getInterfaceAddressMap();
  if (process.platform === "win32") {
    const command = [
      "[Console]::OutputEncoding=[System.Text.Encoding]::UTF8;",
      "Get-NetAdapterStatistics |",
      "Select-Object Name,ReceivedBytes,SentBytes,ReceivedUnicastPackets,SentUnicastPackets |",
      "ConvertTo-Json -Compress -Depth 2"
    ].join(" ");
    const result = spawnSync("powershell.exe", ["-NoProfile", "-Command", command], {
      encoding: "utf8",
      windowsHide: true,
      timeout: 6000
    });
    if (result.status === 0 && result.stdout.trim()) {
      const parsed = JSON.parse(result.stdout);
      const adapters = (Array.isArray(parsed) ? parsed : [parsed]).map((item) => ({
        name: item.Name,
        addresses: addressMap.get(item.Name) || "",
        receivedBytes: Number(item.ReceivedBytes || 0),
        sentBytes: Number(item.SentBytes || 0),
        receivedPackets: Number(item.ReceivedUnicastPackets || 0),
        sentPackets: Number(item.SentUnicastPackets || 0),
        online: Number(item.ReceivedBytes || 0) + Number(item.SentBytes || 0) > 0
      }));
      return { ok: true, sampledAt: Date.now(), adapters, devices: getWindowsNetworkDevices() };
    }
  }

  const linuxStats = getLinuxNetworkStats(addressMap);
  if (linuxStats) return linuxStats;

  const adapters = Object.entries(os.networkInterfaces()).map(([name, addresses]) => ({
    name,
    addresses: (addresses || []).map((item) => item.address).join(", "),
    receivedBytes: 0,
    sentBytes: 0,
    receivedPackets: 0,
    sentPackets: 0,
    online: (addresses || []).some((item) => !item.internal)
  }));
  return {
    ok: true,
    sampledAt: Date.now(),
    adapters,
    devices: [
      {
        name: os.hostname(),
        type: "本机",
        ip: adapters.flatMap((adapter) => adapter.addresses.split(/,\s*/)).find(Boolean) || "",
        interfaceName: "",
        online: true,
        latency: 0
      }
    ],
    fallback: true
  };
}

function httpsJson(url, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      {
        timeout: timeoutMs,
        headers: {
          "User-Agent": "AutoWin-Studio-NetTools/1.0"
        }
      },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`HTTP ${response.statusCode}`));
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(error);
          }
        });
      }
    );
    request.on("timeout", () => {
      request.destroy(new Error("Request timed out."));
    });
    request.on("error", reject);
  });
}

function httpRequestBytes(url, options = {}) {
  const {
    method = "GET",
    headers = {},
    body = null,
    timeoutMs = 12000,
    redirects = 2
  } = options;
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    let settled = false;
    const parsed = new URL(url);
    const client = parsed.protocol === "http:" ? http : https;
    const request = client.request(
      parsed,
      {
        method,
        headers: {
          "User-Agent": "AutoWin-Studio-NetTools/1.0",
          ...headers
        },
        timeout: timeoutMs
      },
      (response) => {
        const statusCode = response.statusCode || 0;
        const location = response.headers.location;
        if ([301, 302, 303, 307, 308].includes(statusCode) && location && redirects > 0) {
          response.resume();
          resolve(httpRequestBytes(new URL(location, parsed).toString(), { ...options, redirects: redirects - 1 }));
          return;
        }
        if (statusCode < 200 || statusCode >= 300) {
          response.resume();
          reject(new Error(`HTTP ${statusCode}`));
          return;
        }
        let receivedBytes = 0;
        response.on("data", (chunk) => {
          receivedBytes += chunk.length;
        });
        response.on("end", () => {
          if (settled) return;
          settled = true;
          resolve({
            statusCode,
            receivedBytes,
            sentBytes: body ? body.length : 0,
            durationMs: Math.max(1, Date.now() - startedAt)
          });
        });
      }
    );
    request.on("timeout", () => {
      request.destroy(new Error("Request timed out."));
    });
    request.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });
    if (body) request.write(body);
    request.end();
  });
}

function speedFromBytes(bytes, durationMs) {
  const seconds = Math.max(0.001, Number(durationMs || 1) / 1000);
  const bytesPerSecond = Number(bytes || 0) / seconds;
  return {
    bytes: Number(bytes || 0),
    durationMs: Math.max(1, Number(durationMs || 1)),
    bytesPerSecond,
    MBps: bytesPerSecond / 1024 / 1024,
    mbps: (bytesPerSecond * 8) / 1024 / 1024
  };
}

function getPrimaryLanIp() {
  for (const addresses of Object.values(os.networkInterfaces())) {
    const hit = (addresses || []).find((item) => item.family === "IPv4" && !item.internal);
    if (hit) return hit.address;
  }
  return "";
}

function isValidIpv4(value) {
  const parts = String(value || "").trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d+$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function normalizeOffset(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    const total = Math.trunc(value);
    const sign = total >= 0 ? "+" : "-";
    const abs = Math.abs(total);
    const hours = String(Math.trunc(abs / 3600)).padStart(2, "0");
    const minutes = String(Math.trunc((abs % 3600) / 60)).padStart(2, "0");
    return `${sign}${hours}:${minutes}`;
  }
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^[+-]\d{2}:\d{2}$/.test(text)) return text;
  if (/^[+-]\d{4}$/.test(text)) return `${text.slice(0, 3)}:${text.slice(3)}`;
  return text;
}

function normalizeIpGeoResponse(source, data = {}, inputIp = "") {
  const locText = String(data.loc || "").trim();
  const [locLat = "", locLon = ""] = locText.split(",");
  const timezone = data.timezone?.id || data.timezone || data.time_zone || "";
  const utcOffset = normalizeOffset(data.timezone?.utc || data.utc_offset || data.timezone_offset || data.offset || "");
  const latitude = toFiniteNumber(data.latitude ?? data.lat ?? data.location?.latitude ?? locLat);
  const longitude = toFiniteNumber(data.longitude ?? data.lon ?? data.location?.longitude ?? locLon);
  const country = data.country_name || data.country || data.countryName || "";
  const region = data.region || data.region_name || data.regionName || data.province || "";
  const city = data.city || data.district || "";
  const ip = String(data.ip || data.query || data.ip_address || inputIp || "").trim();
  const countryCode = String(data.country_code || data.countryCode || data.country_iso_code || "").trim().toUpperCase();
  const isp = String(data.connection?.isp || data.isp || data.network?.isp || data.asn?.name || "").trim();
  const org = String(data.connection?.org || data.org || data.organization || data.asn_organization || data.asn?.org || "").trim();
  return {
    ok: true,
    source,
    input: inputIp || "",
    ip,
    country,
    countryCode,
    region,
    city,
    timezone,
    utcOffset,
    isp,
    org,
    latitude,
    longitude,
    location: [country, region, city].filter(Boolean).join(" / ")
  };
}

async function queryIpGeoFromIpapi(inputIp = "") {
  const suffix = inputIp ? `${inputIp}/` : "";
  const data = await httpsJson(`https://ipapi.co/${suffix}json/`, 9000);
  if (data?.error || data?.reason) throw new Error(data.reason || "ipapi 查询失败");
  return normalizeIpGeoResponse("ipapi.co", data, inputIp);
}

async function queryIpGeoFromIpwho(inputIp = "") {
  const url = `https://ipwho.is/${encodeURIComponent(inputIp || "")}`;
  const data = await httpsJson(url, 9000);
  if (data?.success === false) throw new Error(data.message || "ipwho 查询失败");
  return normalizeIpGeoResponse("ipwho.is", data, inputIp);
}

async function queryIpGeoFromIpinfo(inputIp = "") {
  const suffix = inputIp ? `${encodeURIComponent(inputIp)}/` : "";
  const data = await httpsJson(`https://ipinfo.io/${suffix}json`, 9000);
  if (data?.error?.message) throw new Error(data.error.message);
  return normalizeIpGeoResponse("ipinfo.io", data, inputIp);
}

async function queryIpGeo(_event, payload = {}) {
  const input = String(payload.ip || "").trim();
  if (input && !isValidIpv4(input)) {
    return { ok: false, input, message: "请输入合法的 IPv4 地址。" };
  }
  const providers = [queryIpGeoFromIpapi, queryIpGeoFromIpwho, queryIpGeoFromIpinfo];
  for (const provider of providers) {
    try {
      const result = await provider(input);
      if (result.ip) {
        return {
          ...result,
          message: input ? `查询 ${result.ip} 成功` : `自动检测公网 IP 成功：${result.ip}`
        };
      }
    } catch {
      // Try the next provider.
    }
  }
  return {
    ok: false,
    input,
    ip: input || "",
    message: "IP 归属地查询失败，请稍后重试。"
  };
}

function checkPublicPrivateIp(payload = {}) {
  const ip = String(payload.ip || "").trim();
  if (!ip) return { ok: false, message: "请输入IP地址" };
  if (!isValidIpv4(ip)) return { ok: false, ip, message: "请输入合法的 IPv4 地址" };
  const octets = ip.split(".").map(Number);
  const intVal = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const privateRanges = [
    { cidr: "10.0.0.0/8", start: 0x0A000000, end: 0x0AFFFFFF, prefix: 8, category: "A类私网", desc: "常用于大型企业内网" },
    { cidr: "172.16.0.0/12", start: 0xAC100000, end: 0xAC1FFFFF, prefix: 12, category: "B类私网", desc: "常用于中型企业内网" },
    { cidr: "192.168.0.0/16", start: 0xC0A80000, end: 0xC0A8FFFF, prefix: 16, category: "C类私网", desc: "常用于家庭/小型网络" }
  ];
  let isPrivate = false;
  let matchedRange = null;
  for (const r of privateRanges) {
    if (intVal >= r.start && intVal <= r.end) { isPrivate = true; matchedRange = r; break; }
  }
  const specialRanges = [
    { name: "回环地址", cidr: "127.0.0.0/8", start: 0x7F000000, end: 0x7FFFFFFF },
    { name: "链路本地", cidr: "169.254.0.0/16", start: 0xA9FE0000, end: 0xA9FEFFFF },
    { name: "CGNAT地址", cidr: "100.64.0.0/10", start: 0x64400000, end: 0x647FFFFF },
    { name: "组播地址", cidr: "224.0.0.0/4", start: 0xE0000000, end: 0xEFFFFFFF },
    { name: "保留地址", cidr: "240.0.0.0/4", start: 0xF0000000, end: 0xFFFFFFFF }
  ];
  let specialType = null;
  for (const sr of specialRanges) {
    if (intVal >= sr.start && intVal <= sr.end) { specialType = sr.name; break; }
  }
  const networkAddress = matchedRange
    ? [(intVal & (0xFFFFFFFF << (32 - matchedRange.prefix))) >>> 24, (intVal & (0xFFFFFFFF << (32 - matchedRange.prefix))) >> 16 & 255, (intVal & (0xFFFFFFFF << (32 - matchedRange.prefix))) >> 8 & 255, (intVal & (0xFFFFFFFF << (32 - matchedRange.prefix))) & 255].join(".")
    : [octets[0], 0, 0, 0].join(".");
  return {
    ok: true,
    ip,
    isPrivate,
    type: isPrivate ? "private" : "public",
    typeLabel: isPrivate ? "私网地址" : "公网地址",
    categoryLabel: matchedRange ? matchedRange.category : (specialType || (octets[0] >= 224 ? octets[0] >= 240 ? "保留地址" : "组播/多播地址" : "公网地址")),
    categoryDesc: matchedRange ? matchedRange.desc : "",
    networkAddress,
    prefixLength: matchedRange ? matchedRange.prefix : (octets[0] >= 224 ? 4 : 8),
    specialType,
    octets
  };
}

async function getSpeedTestIpInfo() {
  const sources = [
    ["https://nodes-api.speedtest.cn/ip", "speedtest.cn"],
    ["https://api-v3.speedtest.cn/ip", "speedtest.cn"],
    ["https://ipapi.co/json/", "ipapi.co"]
  ];
  for (const [url, source] of sources) {
    try {
      const response = await httpsJson(url, 8000);
      const data = response.data || response;
      return {
        ok: true,
        source,
        ip: data.ip || data.query || "",
        operator: data.operator || data.isp || data.org || "",
        isp: data.isp || data.operator || data.org || "",
        location: [data.country || data.country_name, data.province || data.region, data.city].filter(Boolean).join(" ")
      };
    } catch {
      // Try the next endpoint.
    }
  }
  return {
    ok: false,
    source: "local",
    ip: "",
    operator: "",
    isp: "",
    location: ""
  };
}

async function measureDownloadSpeed() {
  const startedAt = Date.now();
  const runs = SPEEDTEST_DOWNLOAD_URLS.map((url, index) => {
    const separator = url.includes("?") ? "&" : "?";
    return httpRequestBytes(`${url}${separator}nt=${Date.now()}-${index}`, { timeoutMs: 18000 });
  });
  const results = await Promise.allSettled(runs);
  const successful = results
    .filter((item) => item.status === "fulfilled")
    .map((item) => item.value);
  const bytes = successful.reduce((sum, item) => sum + item.receivedBytes, 0);
  if (!bytes) {
    const reason = results.find((item) => item.status === "rejected")?.reason;
    throw new Error(reason?.message || "Download test failed.");
  }
  return speedFromBytes(bytes, Date.now() - startedAt);
}

async function measureUploadSpeed() {
  const payload = crypto.randomBytes(2 * 1024 * 1024);
  let lastError = null;
  for (const url of SPEEDTEST_UPLOAD_URLS) {
    try {
      const result = await httpRequestBytes(url, {
        method: "POST",
        timeoutMs: 20000,
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": String(payload.length)
        },
        body: payload
      });
      return speedFromBytes(result.sentBytes, result.durationMs);
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(lastError?.message || "Upload test failed.");
}

async function runSpeedTest() {
  const startedAt = Date.now();
  const lanIp = getPrimaryLanIp();
  const ipInfo = await getSpeedTestIpInfo();
  const [downloadResult, uploadResult] = await Promise.allSettled([
    measureDownloadSpeed(),
    measureUploadSpeed()
  ]);
  const download = downloadResult.status === "fulfilled" ? downloadResult.value : null;
  const upload = uploadResult.status === "fulfilled" ? uploadResult.value : null;
  const messages = [];
  if (downloadResult.status === "rejected") messages.push(`下载测速失败: ${downloadResult.reason.message}`);
  if (uploadResult.status === "rejected") messages.push(`上传测速失败: ${uploadResult.reason.message}`);

  return {
    ok: Boolean(download || upload),
    localIp: ipInfo.ip || lanIp || "-",
    lanIp,
    isp: ipInfo.operator || ipInfo.isp || "-",
    location: ipInfo.location || "",
    bandwidthMBps: download?.MBps || 0,
    bandwidthMbps: download?.mbps || 0,
    downloadMBps: download?.MBps || 0,
    downloadMbps: download?.mbps || 0,
    uploadMBps: upload?.MBps || 0,
    uploadMbps: upload?.mbps || 0,
    downloadedBytes: download?.bytes || 0,
    uploadedBytes: upload?.bytes || 0,
    durationMs: Date.now() - startedAt,
    sampledAt: toLocalISOString(),
    source: `IP: ${ipInfo.source}; 下载: speedtest.cn CDN; 上传: HTTPS upload endpoint`,
    message: messages.join("；")
  };
}

async function measureLatency(host = "www.baidu.com", samples = 3) {
  const times = [];
  for (let i = 0; i < samples; i++) {
    const start = Date.now();
    try { await dns.resolve4(host); times.push(Date.now() - start); } catch { times.push(-1); }
  }
  const valid = times.filter(t => t >= 0);
  return valid.length ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length) : null;
}

async function measureJitter(host = "www.baidu.com", samples = 5) {
  const times = [];
  for (let i = 0; i < samples; i++) {
    const start = Date.now();
    try { await dns.resolve4(host); times.push(Date.now() - start); } catch { times.push(-1); }
  }
  if (times.length < 2) return null;
  const diffs = [];
  for (let i = 1; i < times.length; i++) {
    if (times[i] >= 0 && times[i - 1] >= 0) diffs.push(Math.abs(times[i] - times[i - 1]));
  }
  return diffs.length ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length * 10) / 10 : null;
}

function pingTarget(host, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    const start = Date.now();
    if (isIP) {
      const socket = net.createConnection({ host, port: 80, timeout: timeoutMs }, () => {
        resolve({ latency: Date.now() - start, loss: 0 });
        socket.destroy();
      });
      socket.on("error", () => { resolve({ latency: null, loss: 100 }); });
      socket.on("timeout", () => { socket.destroy(); resolve({ latency: null, loss: 100 }); });
    } else {
      dns.resolve4(host).then(() => {
        const t1 = Date.now();
        const socket = net.createConnection({ host, port: 443, timeout: Math.max(timeoutMs - (t1 - start), 2000) }, () => {
          resolve({ latency: Date.now() - start, loss: 0 });
          socket.destroy();
        });
        socket.on("error", () => resolve({ latency: null, loss: 100 }));
        socket.on("timeout", () => { socket.destroy(); resolve({ latency: null, loss: 100 }); });
      }).catch(() => resolve({ latency: null, loss: 100 }));
    }
  });
}

function weatherText(code) {
  const map = {
    0: "晴",
    1: "晴间多云",
    2: "局部多云",
    3: "阴",
    45: "雾",
    48: "雾凇",
    51: "小毛毛雨",
    53: "毛毛雨",
    55: "大毛毛雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    80: "阵雨",
    81: "强阵雨",
    82: "暴雨",
    95: "雷暴"
  };
  return map[code] || "实时天气";
}

async function getWeather() {
  try {
    const location = await httpsJson("https://ipapi.co/json/");
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error("Location unavailable.");
    const forecast = await httpsJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
    );
    const current = forecast.current || {};
    return {
      ok: true,
      city: location.city || location.region || "当前位置",
      country: location.country_name || "",
      latitude,
      longitude,
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      summary: weatherText(current.weather_code),
      updatedAt: current.time || toLocalISOString()
    };
  } catch (error) {
    return {
      ok: false,
      city: "自动定位",
      summary: "天气不可用",
      temperature: "",
      message: error.message
    };
  }
}

function registerNetToolsHandlers({ ipcMain, shell, getMainWindow }) {
  ipcMain.handle("nettools:ping:start", (event, payload) => startPing(event, payload, getMainWindow));
  ipcMain.handle("nettools:ping:stop", stopPing);
  ipcMain.handle("nettools:dns", resolveDns);
  ipcMain.handle("nettools:ports", scanPorts);
  ipcMain.handle("nettools:traceroute", traceRoute);
  let _deviceCache = null;
  let _deviceCacheTime = 0;
  const DEVICE_CACHE_TTL = 60000;

  ipcMain.handle("nettools:networkStats", async () => {
    try {
      const now = Date.now();
      const adapters = getAdapterStats();
      if (!_deviceCache || (now - _deviceCacheTime) > DEVICE_CACHE_TTL) {
        _deviceCache = getWindowsNetworkDevices();
        _deviceCacheTime = now;
      }
      return { ok: true, sampledAt: Date.now(), adapters, devices: _deviceCache };
    } catch (error) {
      return { ok: false, sampledAt: Date.now(), adapters: [], message: error.message };
    }
  });

  let _staticSystemInfo = null;
  let _staticLoading = false;
  let _staticLoadPromise = null;
  let _instantCache = null;

  function _getAllDisksSync() {
    if (process.platform !== "win32") {
      try {
        const stat = fs.statfsSync("/");
        const totalBytes = Number(stat.blocks || 0) * Number(stat.bsize || 0);
        const freeBytes = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
        if (totalBytes > 0) {
          const totalGB = Math.round(totalBytes / 1073741824 * 10) / 10;
          const freeGB = Math.round(freeBytes / 1073741824 * 10) / 10;
          return [{ drive: "/", totalGB, freeGB, usedGB: Math.max(0, Math.round((totalGB - freeGB) * 10) / 10), pct: totalGB > 0 ? Math.round(((totalGB - freeGB) / totalGB) * 1000) / 10 : 0 }];
        }
      } catch {}
      return [];
    }
    const disks = [];
    for (let code = 65; code <= 90; code++) {
      const letter = String.fromCharCode(code);
      const root = letter + ":\\";
      try {
        const stat = fs.statfsSync(root);
        const totalBytes = Number(stat.blocks || 0) * Number(stat.bsize || 0);
        const freeBytes = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
        if (totalBytes <= 0) continue;
        const totalGB = Math.round(totalBytes / 1073741824 * 10) / 10;
        const freeGB = Math.round(freeBytes / 1073741824 * 10) / 10;
        const usedGB = Math.max(0, Math.round((totalGB - freeGB) * 10) / 10);
        const pct = totalGB > 0 ? Math.round((usedGB / totalGB) * 1000) / 10 : 0;
        disks.push({ drive: letter + ":", totalGB, freeGB, usedGB, pct });
      } catch {}
    }
    return disks;
  }

  function _parseIpconfigAdapters(raw) {
    if (!raw) return [];
    const adapters = [];
    const blocks = raw.split(/\r?\n\r?\n/);
    for (const block of blocks) {
      const lines = block.split(/\r?\n/);
      const headerLine = lines[0] || "";
      const nameMatch = headerLine.match(/(?:适配器|Adapter)\s+(.+)/);
      if (!nameMatch) continue;
      const name = nameMatch[1].trim().replace(/:$/, "");
      const adapter = { name, status: "connected", ipv4: [], ipv6: [], mac: "", gateway: "", subnet: "" };
      let hasMediaDisconnected = false;
      for (const line of lines.slice(1)) {
        const trimmed = line.trim();
        if (/媒体已断开|Media disconnected|断开连接/i.test(trimmed)) { adapter.status = "disconnected"; hasMediaDisconnected = true; }
        const gwMatch = trimmed.match(/(?:Default Gateway|默认网关)[\s.:]+([\d.]*)/i);
        if (gwMatch && gwMatch[1] && gwMatch[1] !== "0.0.0.0") adapter.gateway = gwMatch[1];
        const ip4Match = trimmed.match(/(?:IPv4 地址|IPv4 Address|IP Address)[\s.:]+([\d.]+)/i);
        if (ip4Match && !adapter.ipv4.includes(ip4Match[1])) adapter.ipv4.push(ip4Match[1]);
        const ip6Match = trimmed.match(/(?:IPv6 地址|IPv6 Address|IPv6 Link-local|本地链接 IPv6 地址)[\s.:]+([a-fA-F0-9:%]+)/i);
        if (ip6Match && !adapter.ipv6.includes(ip6Match[1])) adapter.ipv6.push(ip6Match[1]);
        const macMatch = trimmed.match(/(?:物理地址|Physical Address|MAC)[\s.:]+([a-fA-F0-9:-]+)/i);
        if (macMatch) adapter.mac = macMatch[1];
        const subMatch = trimmed.match(/(?:子网掩码|Subnet Mask)[\s.:]+([\d.]+)/i);
        if (subMatch) adapter.subnet = subMatch[1];
      }
      if (!hasMediaDisconnected && (adapter.ipv4.length > 0 || adapter.ipv6.length > 0)) adapters.push(adapter);
    }
    return adapters;
  }

  function _buildInstantCache() {
    try {
      const interfaces = os.networkInterfaces();
      const allIps = [];
      const allIpv6s = [];
      let mac = "";
      const adapters = [];
      for (const [name, addresses] of Object.entries(interfaces)) {
        const adapter = { name, ipv4: [], ipv6: [], mac: "", status: "connected" };
        let hasNonInternal = false;
        for (const item of (addresses || [])) {
          if (!item.internal) hasNonInternal = true;
          if (item.internal) continue;
          if (item.family === "IPv4" && item.address) {
            adapter.ipv4.push(item.address);
            if (!allIps.includes(item.address)) allIps.push(item.address);
          }
          if (item.family === "IPv6" && item.address) {
            adapter.ipv6.push(item.address);
            if (!item.address.startsWith("fe80") && !allIpv6s.includes(item.address)) allIpv6s.push(item.address);
          }
          if (!adapter.mac && item.mac && item.mac !== "00:00:00:00:00:00") adapter.mac = item.mac;
          if (!mac && item.mac && item.mac !== "00:00:00:00:00:00") mac = item.mac;
        }
        if (!hasNonInternal) adapter.status = "disconnected";
        if (adapter.ipv4.length > 0 || adapter.ipv6.length > 0) adapters.push(adapter);
      }
      const ip = allIps[0] || "";
      const ipv6 = allIpv6s[0] || "";
      let gateway = "";
      try {
        const { execSync } = require("child_process");
        const routeRaw = execSync("route print -4", { encoding: "utf8", windowsHide: true, timeout: 3000 });
        const gwMap = {};
        const lines = routeRaw.split(/\r?\n/);
        for (const l of lines) {
          if (/0\.0\.0\.0\s+0\.0\.0\.0/.test(l)) {
            const parts = l.trim().split(/\s+/);
            const gw = parts[2] || "";
            const ifaceIp = parts[3] || parts[4] || "";
            if (gw && /\d+\.\d+\.\d+\.\d+/.test(gw) && gw !== "0.0.0.0" && ifaceIp) {
              gwMap[ifaceIp] = gw;
              if (!gateway) gateway = gw;
            }
          }
        }
        for (const a of adapters) {
          for (const ip4 of (a.ipv4 || [])) {
            if (gwMap[ip4]) { a.gateway = gwMap[ip4]; break; }
          }
        }
      } catch (_) {}
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const memUsedGB = Math.round((totalMem - freeMem) / 1073741824 * 10) / 10;
      const memTotalGB = Math.round(totalMem / 1073741824 * 10) / 10;
      const memoryUsage = Math.round(((totalMem - freeMem) / totalMem) * 1000) / 10;
      let battery = null;
      try { const { getBatteryInfo } = require("electron"); battery = getBatteryInfo?.() || null; } catch (_) {}
      _instantCache = {
        ip, ipv6, mac,
        allIps, allIpv6s, gateway,
        adapters,
        hostname: os.hostname() || "--",
        os: `${os.type()} ${os.release()}`,
        cpuName: os.cpus()[0]?.model || "Unknown",
        battery,
        memoryUsage,
        memUsedGB,
        memTotalGB,
        uptime: os.uptime(),
        disks: _getAllDisksSync()
      };
    } catch (_) {
      _instantCache = { ip: "--", ipv6: "--", mac: "--", allIps: [], allIpv6s: [], gateway: "--", adapters: [], hostname: "--", os: "--", cpuName: "--", battery: null, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: 0, disks: [] };
    }
  }

  _buildInstantCache();

  ipcMain.handle("nettools:systemInfoInstant", () => {
    if (!_instantCache) _buildInstantCache();
    return _instantCache;
  });

  function _execFileAsync(cmd, args, timeoutMs) {
    return new Promise((resolve) => {
      const child = spawn(cmd, args, { windowsHide: true });
      let stdout = "";
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; try { child.kill(); } catch (_) {} resolve(null); }
      }, timeoutMs);
      child.stdout.on("data", (d) => { stdout += d.toString(); });
      child.stderr.on("data", () => {});
      child.on("error", () => { if (!settled) { settled = true; clearTimeout(timer); resolve(null); } });
      child.on("close", (code) => { if (!settled) { settled = true; clearTimeout(timer); resolve(code === 0 ? stdout : null); } });
    });
  }

  function getHomeDiskInfoFast() {
    const roots = new Set();
    const addRoot = (value) => {
      const match = String(value || "").match(/^[A-Za-z]:/);
      if (match) roots.add(`${match[0].toUpperCase()}\\`);
    };

    if (process.platform === "win32") {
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
        const totalBytes = Number(stat.blocks || 0) * Number(stat.bsize || 0);
        const freeBytes = Number(stat.bavail || stat.bfree || 0) * Number(stat.bsize || 0);
        if (totalBytes <= 0) continue;
        const totalGB = Math.round((totalBytes / 1073741824) * 10) / 10;
        const freeGB = Math.round((freeBytes / 1073741824) * 10) / 10;
        const usedGB = Math.max(0, Math.round((totalGB - freeGB) * 10) / 10);
        const pct = totalGB > 0 ? Math.round((usedGB / totalGB) * 1000) / 10 : 0;
        disks.push({ drive: process.platform === "win32" ? root.slice(0, 2) : root, totalGB, freeGB, usedGB, pct });
      } catch {
        // Skip inaccessible drives; static home data must stay non-blocking.
      }
    }
    return disks;
  }

  async function _loadStaticSystemInfo() {
    const interfaces = os.networkInterfaces();
    const allIps = [];
    const allIpv6s = [];
    let mac = "";
    for (const [name, addresses] of Object.entries(interfaces)) {
      for (const item of (addresses || [])) {
        if (item.internal) continue;
        if (item.family === "IPv4" && item.address && !allIps.includes(item.address)) {
          allIps.push(item.address);
        }
        if (item.family === "IPv6" && item.address && !item.address.startsWith("fe80") && !allIpv6s.includes(item.address)) {
          allIpv6s.push(item.address);
        }
        if (!mac && item.mac && item.mac !== "00:00:00:00:00:00") mac = item.mac;
      }
    }
    const ip = allIps[0] || "";
    const ipv6 = allIpv6s[0] || "";

    const osName = `${os.type()} ${os.release()}`;
    const cpuName = os.cpus()[0]?.model || "Unknown";
    const hostname = os.hostname() || "Unknown";
    let battery = null;
    try { const { getBatteryInfo } = require("electron"); battery = getBatteryInfo?.() || null; } catch (_) {}

    let gateway = "";
    let disks = [];

    const gwTask = process.platform === "win32"
      ? _execFileAsync("route", ["print", "-4"], 5000).then((raw) => {
          if (!raw) return "";
          const gateways = [];
          const lines = raw.split(/\r?\n/);
          for (const l of lines) {
            if (/0\.0\.0\.0\s+0\.0\.0\.0/.test(l)) {
              const parts = l.trim().split(/\s+/);
              const gw = parts[2] || parts[3] || "";
              if (gw && /\d+\.\d+\.\d+\.\d+/.test(gw) && gw !== "0.0.0.0" && !gateways.includes(gw)) gateways.push(gw);
            }
          }
          return gateways.join(", ");
        })
      : _execFileAsync("ip", ["route", "show", "default"], 3000).then((raw) => {
          if (!raw) return "";
          const gateways = [];
          const lines = raw.trim().split("\n");
          for (const line of lines) {
            const m = line.match(/via\s+(\S+)/);
            if (m && m[1] && !gateways.includes(m[1])) gateways.push(m[1]);
          }
          return gateways.join(", ");
        });

    const diskTask = Promise.resolve(_getAllDisksSync());

    const timeout = new Promise((resolve) => setTimeout(() => resolve({ gateway: "", disks: [] }), 5000));
    const race = Promise.all([gwTask, diskTask]);

    const [gwResult, diskResult] = await Promise.race([race, timeout]).then(([gw, dk]) => {
      return [gw || "", Array.isArray(dk) ? dk : []];
    });

    gateway = gwResult;
    disks = diskResult;
    return { ip, ipv6, mac, allIps, allIpv6s, gateway, hostname, os: osName, cpuName, battery, disks };
  }

  ipcMain.handle("nettools:networkAdapters", async () => {
    try {
      const interfaces = os.networkInterfaces();
      const adapters = [];
      for (const [name, addresses] of Object.entries(interfaces)) {
        const adapter = { name, status: "connected", ipv4: [], ipv6: [], mac: "", gateway: "", subnet: "" };
        let hasNonInternal = false;
        for (const item of (addresses || [])) {
          if (!item.internal) hasNonInternal = true;
          if (item.internal) continue;
          if (item.family === "IPv4" && item.address) adapter.ipv4.push(item.address);
          if (item.family === "IPv6" && item.address) adapter.ipv6.push(item.address);
          if (!adapter.mac && item.mac && item.mac !== "00:00:00:00:00:00") adapter.mac = item.mac;
        }
        if (!hasNonInternal) adapter.status = "disconnected";
        if (adapter.ipv4.length > 0 || adapter.ipv6.length > 0) adapters.push(adapter);
      }
      if (process.platform === "win32") {
        try {
          const routeRaw = await _execFileAsync("route", ["print", "-4"], 3000);
          if (routeRaw) {
            const gwMap = {};
            const lines = routeRaw.split(/\r?\n/);
            for (const l of lines) {
              if (/0\.0\.0\.0\s+0\.0\.0\.0/.test(l)) {
                const parts = l.trim().split(/\s+/);
                const gw = parts[2] || "";
                const ifaceIp = parts[3] || parts[4] || "";
                if (gw && /\d+\.\d+\.\d+\.\d+/.test(gw) && gw !== "0.0.0.0" && ifaceIp) gwMap[ifaceIp] = gw;
              }
            }
            for (const a of adapters) {
              for (const ip4 of (a.ipv4 || [])) {
                if (gwMap[ip4]) { a.gateway = gwMap[ip4]; break; }
              }
            }
          }
        } catch (_) {}
      } else {
        try {
          const gwRaw = await _execFileAsync("ip", ["route", "show", "default"], 3000);
          if (gwRaw) {
            const gwMatch = gwRaw.match(/via\s+(\S+)/);
            if (gwMatch && adapters[0]) adapters[0].gateway = gwMatch[1];
          }
        } catch (_) {}
      }
      return adapters;
    } catch (_) { return []; }
  });

  ipcMain.handle("nettools:systemInfo", async () => {
    try {
      if (_staticSystemInfo) return _staticSystemInfo;
      if (_staticLoadPromise) return _staticSystemInfo || null;
      _staticLoadPromise = _loadStaticSystemInfo();
      try {
        _staticSystemInfo = await _staticLoadPromise;
      } finally {
        _staticLoadPromise = null;
      }
      return _staticSystemInfo;
    } catch (error) {
      _staticLoadPromise = null;
      return { ip: "--", ipv6: "--", mac: "--", gateway: "--", hostname: os.hostname() || "--", os: os.type(), cpuName: "Unknown", battery: null, disks: [] };
    }
  });

  ipcMain.handle("nettools:dynamicInfo", async () => {
    try {
      let cpuUsage = 0;
      let memoryUsage = 0;
      let memUsedGB = 0, memTotalGB = 0;
      let uptime = "";
      if (process.platform === "win32") {
        const cpus1 = os.cpus();
        const idle1 = cpus1.reduce((s, c) => s + c.times.idle, 0);
        const total1 = cpus1.reduce((s, c) => s + Object.values(c.times).reduce((a, b) => a + b, 0), 0);
        await new Promise(r => setTimeout(r, 100));
        const cpus2 = os.cpus();
        const idle2 = cpus2.reduce((s, c) => s + c.times.idle, 0);
        const total2 = cpus2.reduce((s, c) => s + Object.values(c.times).reduce((a, b) => a + b, 0), 0);
        const idleDiff = idle2 - idle1;
        const totalDiff = total2 - total1;
        cpuUsage = totalDiff > 0 ? Math.round(((totalDiff - idleDiff) / totalDiff) * 1000) / 10 : 0;
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        memUsedGB = Math.round((totalMem - freeMem) / 1073741824 * 10) / 10;
        memTotalGB = Math.round(totalMem / 1073741824 * 10) / 10;
        memoryUsage = Math.round(((totalMem - freeMem) / totalMem) * 1000) / 10;
      } else {
        const load = os.loadavg()[0] || 0;
        const cpus = os.cpus().length || 1;
        cpuUsage = Math.min(100, Math.round((load / cpus) * 100 * 10) / 10);
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        memUsedGB = Math.round((totalMem - freeMem) / 1073741824 * 10) / 10;
        memTotalGB = Math.round(totalMem / 1073741824 * 10) / 10;
        memoryUsage = Math.round(((totalMem - freeMem) / totalMem) * 1000) / 10;
      }
      const uptimeSec = Math.floor(os.uptime());
      const days = Math.floor(uptimeSec / 86400);
      const hours = Math.floor((uptimeSec % 86400) / 3600);
      const mins = Math.floor((uptimeSec % 3600) / 60);
      uptime = days > 0 ? `${days}天 ${String(hours).padStart(2,"0")}时${String(mins).padStart(2,"0")}分钟` : hours > 0 ? `${hours}时${mins}分` : `${mins}分`;
      return { cpuUsage, memoryUsage, memUsedGB, memTotalGB, uptime };
    } catch (error) {
      return { cpuUsage: 0, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: "--" };
    }
  });

  ipcMain.handle("nettools:gateway", async () => {
    try {
      let gateway = "";
      if (process.platform === "win32") {
        const gwResult = spawnSync("powershell.exe", ["-NoProfile", "-Command",
          "(Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Select-Object -First 1).NextHop"
        ], { encoding: "utf8", windowsHide: true, timeout: 3000 });
        if (gwResult.status === 0 && gwResult.stdout.trim()) gateway = gwResult.stdout.trim();
      } else {
        const gwResult = spawnSync("ip", ["route", "show", "default"], { encoding: "utf8", timeout: 3000 });
        const gwMatch = (gwResult.stdout || "").match(/via\s+(\S+)/);
        if (gwMatch) gateway = gwMatch[1];
      }
      return { gateway: gateway || null };
    } catch (error) {
      return { gateway: null };
    }
  });
  ipcMain.handle("nettools:speedtest", async () => {
    try {
      return runSpeedTest();
    } catch (error) {
      return { ok: false, localIp: "-", isp: "-", bandwidthMBps: 0, downloadMBps: 0, uploadMBps: 0, message: error.message };
    }
  });
  ipcMain.handle("nettools:smart-speedtest", async (_event, payload = {}) => {
    try {
      const base = await runSpeedTest();
      const latencyMs = await measureLatency();
      const jitterMs = await measureJitter();
      return { ...base, latencyMs, jitterMs, phase: "done", node: payload.node || "auto" };
    } catch (error) {
      return { ok: false, downloadMBps: 0, uploadMBps: 0, message: error.message };
    }
  });
  ipcMain.handle("nettools:diagnosis", async () => {
    try {
      const targets = [
        { name: "百度", host: "www.baidu.com" },
        { name: "腾讯", host: "www.qq.com" },
        { name: "阿里云", host: "www.aliyun.com" },
        { name: "GitHub", host: "github.com" },
        { name: "Google DNS", host: "8.8.8.8" },
        { name: "Cloudflare", host: "1.1.1.1" },
        { name: "Bing", host: "www.bing.com" },
        { name: "淘宝", host: "www.taobao.com" }
      ];
      const rawResults = await Promise.all(targets.map(t => pingTarget(t.host)));
      const mapped = rawResults.map((r, i) => ({
        ...targets[i],
        ok: r.latency != null && r.loss === 0,
        latencyMs: r.latency,
        lossPercent: r.loss || 0
      }));
      const passed = mapped.filter(r => r.ok).length;
      const score = Math.round((passed / mapped.length) * 100);
      const issues = [];
      if (passed < mapped.length) issues.push(`${mapped.length - passed}个目标站点不可达，网络连接可能存在问题`);
      const validLatencies = mapped.filter(r => r.latencyMs != null);
      if (validLatencies.length > 0) {
        const avgLatency = validLatencies.reduce((s, r) => s + r.latencyMs, 0) / validLatencies.length;
        if (avgLatency > 200) issues.push(`平均延迟偏高 (${avgLatency.toFixed(0)}ms)，可能存在网络拥堵`);
      }
      return { ok: true, score, results: mapped, issues, sampledAt: toLocalISOString() };
    } catch (error) {
      return { ok: false, score: 0, message: error.message };
    }
  });
  ipcMain.handle("nettools:whois", async (_event, payload = {}) => {
    if (!whoisEngine) return { ok: false, message: "WHOIS引擎未加载" };
    try {
      const domain = String(payload.domain || "").trim().replace(/^https?:\/\//, "").split("/")[0];
      if (!domain) return { ok: false, message: "请输入域名" };
      const result = await whoisEngine.query(domain);
      return { ok: true, ...result };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  });
  ipcMain.handle("nettools:ipgeo", queryIpGeo);
  ipcMain.handle("nettools:public-private-ip", (_event, payload = {}) => checkPublicPrivateIp(payload));
  ipcMain.handle("nettools:weather", async () => getWeather());
  ipcMain.handle("nettools:openLink", async (_event, url) => {
    const value = String(url || "");
    if (!/^https?:\/\//i.test(value)) return { ok: false, message: "Only HTTP(S) links are allowed." };
    await shell.openExternal(value);
    return { ok: true };
  });
}

module.exports = {
  COMMON_PORTS,
  registerNetToolsHandlers
};
