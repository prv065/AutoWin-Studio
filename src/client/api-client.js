const http = require("node:http");
const https = require("node:https");
const secureStorage = require("./secure-storage");

const TOKEN_KEY = "auth_tokens";
const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000;
const MAX_REFRESH_RETRIES = 3;
const REFRESH_RETRY_DELAY = 1000;

let _currentServer = null;
let _refreshTimer = null;

function setCurrentServer(server) {
  _currentServer = server;
}

function getCurrentServer() {
  return _currentServer;
}

function _buildUrl(path) {
  if (!_currentServer) throw new Error("No server configured");
  const protocol = _currentServer.protocol || "http";
  return `${protocol}://${_currentServer.host}:${_currentServer.port}${path}`;
}

function _request(method, urlPath, body, headers, retryCount) {
  return new Promise((resolve, reject) => {
    const url = new URL(_buildUrl(urlPath));
    const isHttps = url.protocol === "https:";
    const lib = isHttps ? https : http;
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = {
      "Content-Type": "application/json",
      ...headers
    };
    if (payload) reqHeaders["Content-Length"] = Buffer.byteLength(payload);

    const req = lib.request(
      { hostname: url.hostname, port: url.port, path: url.pathname + url.search, method, headers: reqHeaders, timeout: 15000 },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, data: parsed, headers: res.headers });
          } catch {
            resolve({ status: res.statusCode, data: { raw: data }, headers: res.headers });
          }
        });
      }
    );
    req.on("error", (err) => reject(err));
    req.on("timeout", () => { req.destroy(); reject(new Error("Request timeout")); });
    if (payload) req.write(payload);
    req.end();
  });
}

async function request(method, urlPath, body, customHeaders) {
  const tokens = getTokens();
  const headers = { ...customHeaders };
  if (tokens && tokens.accessToken) {
    headers["Authorization"] = `Bearer ${tokens.accessToken}`;
  }
  const response = await _request(method, urlPath, body, headers);

  if (response.status === 401 && tokens && tokens.refreshToken) {
    const refreshed = await refreshToken();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${refreshed.accessToken}`;
      return _request(method, urlPath, body, headers);
    }
  }
  return response;
}

function getTokens() {
  return secureStorage.getItem(TOKEN_KEY);
}

function setTokens(tokens) {
  secureStorage.setItem(TOKEN_KEY, tokens);
  _scheduleRefresh(tokens);
}

function clearTokens() {
  secureStorage.removeItem(TOKEN_KEY);
  if (_refreshTimer) {
    clearTimeout(_refreshTimer);
    _refreshTimer = null;
  }
}

async function refreshToken() {
  const tokens = getTokens();
  if (!tokens || !tokens.refreshToken) return null;

  for (let i = 0; i < MAX_REFRESH_RETRIES; i++) {
    try {
      const response = await _request("POST", "/api/auth/refresh", {
        refreshToken: tokens.refreshToken
      });
      if (response.status === 200 && response.data && response.data.code === 0) {
        const newTokens = response.data.data;
        setTokens(newTokens);
        return newTokens;
      }
      if (response.status === 401) {
        clearTokens();
        return null;
      }
    } catch {
      if (i < MAX_REFRESH_RETRIES - 1) {
        await new Promise(r => setTimeout(r, REFRESH_RETRY_DELAY));
      }
    }
  }
  return null;
}

function _scheduleRefresh(tokens) {
  if (_refreshTimer) clearTimeout(_refreshTimer);
  if (!tokens || !tokens.expiresIn) return;
  const refreshAt = (tokens.expiresIn * 1000) - TOKEN_REFRESH_THRESHOLD;
  if (refreshAt <= 0) return;
  _refreshTimer = setTimeout(() => { refreshToken(); }, refreshAt);
}

async function get(path) {
  return request("GET", path);
}

async function post(path, body) {
  return request("POST", path, body);
}

async function put(path, body) {
  return request("PUT", path, body);
}

async function del(path) {
  return request("DELETE", path);
}

async function patch(path, body) {
  return request("PATCH", path, body);
}

module.exports = {
  setCurrentServer,
  getCurrentServer,
  request,
  get,
  post,
  put,
  del,
  patch,
  getTokens,
  setTokens,
  clearTokens,
  refreshToken
};
