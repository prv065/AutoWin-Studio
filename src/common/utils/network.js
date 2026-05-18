const dns = require("node:dns").promises;
const http = require("node:http");
const https = require("node:https");
const net = require("node:net");

const COMMON_PORTS = [
  20, 21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 123, 135, 137, 138, 139, 143, 161,
  162, 389, 443, 445, 465, 514, 587, 636, 993, 995, 1433, 1521, 3306, 3389, 5432,
  5900, 6379, 8080
];

const DNS_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "PTR"];

async function dnsLookup(domain, options = {}) {
  const { type = "A", server } = options;
  try {
    const resolver = new dns.Resolver();
    if (server) resolver.setServers([server.split(":")[0]]);

    const typeMap = {
      A: "resolve4",
      AAAA: "resolve6",
      CNAME: "resolveCname",
      MX: "resolveMx",
      TXT: "resolveTxt",
      NS: "resolveNs",
      SOA: "resolveSoa",
      PTR: "resolvePtr"
    };

    const method = typeMap[type];
    if (!method) throw new Error(`Unsupported DNS type: ${type}`);

    const records = await resolver[method](domain);
    return { ok: true, records: Array.isArray(records) ? records : [records], type };
  } catch (error) {
    return { ok: false, error: error.message, records: [], type };
  }
}

async function httpRequest(url, options = {}) {
  const {
    method = "GET",
    timeout = 5000,
    headers = {},
    followRedirects = true,
    maxRedirects = 5
  } = options;

  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;
    const req = client.request(url, { method, timeout, headers }, (res) => {
      if (followRedirects && [301, 302, 303, 307, 308].includes(res.statusCode) && maxRedirects > 0) {
        const location = res.headers.location;
        if (location) {
          return httpRequest(location, { ...options, maxRedirects: maxRedirects - 1 })
            .then(resolve)
            .catch(reject);
        }
      }

      const chunks = [];
      res.on("data", chunk => chunks.push(chunk));
      res.on("end", () => {
        const body = Buffer.concat(chunks).toString("utf8");
        resolve({
          ok: res.statusCode >= 200 && res.statusCode < 300,
          statusCode: res.statusCode,
          headers: res.headers,
          body,
          url
        });
      });
    });

    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error(`Request timed out after ${timeout}ms`));
    });

    if (options.body) req.write(options.body);
    req.end();
  });
}

async function checkConnectivity(host, port, timeout = 3000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const started = Date.now();
    let settled = false;

    const finish = (status, latency, error = null) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ host, port, status, latency: latency || Date.now() - started, error });
    };

    socket.setTimeout(timeout);
    socket.once("connect", () => finish("open"));
    socket.once("timeout", () => finish("timeout", null, "Connection timed out"));
    socket.once("error", (err) => finish(err.code === "ECONNREFUSED" ? "closed" : "error", null, err.code));
    socket.connect(port, host);
  });
}

async function scanPorts(host, ports = COMMON_PORTS, options = {}) {
  const { concurrency = 80, timeout = 900 } = options;
  const uniquePorts = [...new Set(ports.map(p => Math.min(65535, Math.max(1, Number(p) || 0))).filter(Boolean))].slice(0, 1024);

  if (!uniquePorts.length) return { results: [], summary: {} };

  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < uniquePorts.length) {
      const port = uniquePorts[cursor++];
      results.push(await checkConnectivity(host, port, timeout));
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, uniquePorts.length) }, () => worker()));
  results.sort((a, b) => a.port - b.port);

  const open = results.filter(r => r.status === "open");
  const closed = results.filter(r => r.status === "closed");
  const filtered = results.filter(r => r.status !== "open" && r.status !== "closed");

  return {
    results,
    summary: {
      total: results.length,
      open: open.length,
      closed: closed.length,
      filtered: filtered.length,
      scannedHost: host
    }
  };
}

function validateIPv4(ip) {
  if (typeof ip !== "string") return false;
  const parts = ip.split(".");
  if (parts.length !== 4) return false;
  return parts.every(part => {
    const num = Number.parseInt(part, 10);
    return !Number isNaN(num) && num >= 0 && num <= 255 && part === String(num);
  });
}

function validateDomain(domain) {
  if (typeof domain !== "string") return false;
  const pattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return pattern.test(domain) && domain.length <= 253;
}

function validatePort(port) {
  const num = Number.parseInt(port, 10);
  return !Number isNaN(num) && num >= 1 && num <= 65535;
}

function ipToLong(ip) {
  if (!validateIPv4(ip)) return 0;
  return ip.split(".").reduce((acc, octet) => (acc << 8) + Number.parseInt(octet, 10), 0) >>> 0;
}

function longToIp(long) {
  return [
    (long >>> 24) & 255,
    (long >>> 16) & 255,
    (long >>> 8) & 255,
    long & 255
  ].join(".");
}

function calculateSubnetInfo(ip, prefixLength) {
  if (!validateIPv4(ip) || prefixLength < 0 || prefixLength > 32) return null;

  const ipLong = ipToLong(ip);
  const mask = prefixLength === 0 ? 0 : (~0 << (32 - prefixLength)) >>> 0;
  const network = (ipLong & mask) >>> 0;
  const broadcast = (network | ~mask) >>> 0;
  const firstHost = network + 1;
  const lastHost = broadcast - 1;
  const totalHosts = prefixLength <= 30 ? Math.pow(2, 32 - prefixLength) - 2 : 0;

  return {
    ip,
    prefixLength,
    subnetMask: longToIp(mask),
    networkAddress: longToIp(network),
    broadcastAddress: longToIp(broadcast),
    firstHostAddress: longToIp(firstHost),
    lastHostAddress: longToIp(lastHost),
    totalHosts: Math.max(0, totalHosts),
    wildcardMask: longToIp(~mask >>> 0)
  };
}

module.exports = {
  COMMON_PORTS,
  DNS_TYPES,
  dnsLookup,
  httpRequest,
  checkConnectivity,
  scanPorts,
  validateIPv4,
  validateDomain,
  validatePort,
  ipToLong,
  longToIp,
  calculateSubnetInfo
};