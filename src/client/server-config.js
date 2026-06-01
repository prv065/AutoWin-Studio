const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const secureStorage = require("./secure-storage");

const CONFIG_KEY = "server_config";

function _loadConfig() {
  const data = secureStorage.getItem(CONFIG_KEY);
  if (data && typeof data === "object") return data;
  return { servers: [], lastServerId: null, lastUsername: "" };
}

function _saveConfig(config) {
  secureStorage.setItem(CONFIG_KEY, config);
}

function getServers() {
  return _loadConfig().servers;
}

function getServer(id) {
  const config = _loadConfig();
  return config.servers.find(s => s.id === id) || null;
}

function addServer(server) {
  const config = _loadConfig();
  const id = crypto.randomUUID();
  const newServer = {
    id,
    name: server.name,
    host: server.host,
    port: server.port || 8680,
    tenantId: server.tenantId || "default",
    lastUsed: null,
    connectionTest: null
  };
  config.servers.push(newServer);
  _saveConfig(config);
  return newServer;
}

function updateServer(id, updates) {
  const config = _loadConfig();
  const idx = config.servers.findIndex(s => s.id === id);
  if (idx === -1) return null;
  Object.assign(config.servers[idx], updates, { id });
  _saveConfig(config);
  return config.servers[idx];
}

function deleteServer(id) {
  const config = _loadConfig();
  config.servers = config.servers.filter(s => s.id !== id);
  if (config.lastServerId === id) config.lastServerId = null;
  _saveConfig(config);
  return true;
}

function getLastServerId() {
  return _loadConfig().lastServerId;
}

function setLastServerId(id) {
  const config = _loadConfig();
  config.lastServerId = id;
  _saveConfig(config);
}

function getLastUsername() {
  return _loadConfig().lastUsername;
}

function setLastUsername(username) {
  const config = _loadConfig();
  config.lastUsername = username;
  _saveConfig(config);
}

async function testConnection(host, port) {
  const http = require("node:http");
  return new Promise((resolve) => {
    const start = Date.now();
    const req = http.request(
      { hostname: host, port: port, path: "/actuator/health", method: "GET", timeout: 5000 },
      (res) => {
        let body = "";
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => {
          const latency = Date.now() - start;
          try {
            const data = JSON.parse(body);
            resolve({ status: "ok", latency, data });
          } catch {
            resolve({ status: "ok", latency, raw: body });
          }
        });
      }
    );
    req.on("error", (err) => {
      resolve({ status: "error", error: err.message });
    });
    req.on("timeout", () => {
      req.destroy();
      resolve({ status: "timeout", error: "Connection timeout" });
    });
    req.end();
  });
}

module.exports = {
  getServers,
  getServer,
  addServer,
  updateServer,
  deleteServer,
  getLastServerId,
  setLastServerId,
  getLastUsername,
  setLastUsername,
  testConnection
};
