const WebSocket = require("ws");
const apiClient = require("./api-client");
const policyEngine = require("./policy-engine");
const { getCpuUsage, getMemoryUsed, getDiskUsed, getDeviceInfo } = require("./device");

const RECONNECT_BASE_DELAY = 1000;
const RECONNECT_MAX_DELAY = 30000;
const DEFAULT_HEARTBEAT_INTERVAL = 30000;
const DEFAULT_POLICY_REFRESH_INTERVAL = 300000;
const HTTP_HEARTBEAT_FALLBACK_INTERVAL = 60000;

let _ws = null;
let _heartbeatTimer = null;
let _reconnectTimer = null;
let _reconnectAttempts = 0;
let _isConnected = false;
let _isManualClose = false;
let _eventCallbacks = {};
let _policyRefreshTimer = null;
let _httpHeartbeatTimer = null;
let _lastHeartbeatAck = 0;

function on(event, callback) {
  if (!_eventCallbacks[event]) _eventCallbacks[event] = [];
  _eventCallbacks[event].push(callback);
}

function off(event, callback) {
  if (!_eventCallbacks[event]) return;
  _eventCallbacks[event] = _eventCallbacks[event].filter(cb => cb !== callback);
}

function _emit(event, data) {
  if (!_eventCallbacks[event]) return;
  for (const cb of _eventCallbacks[event]) {
    try { cb(data); } catch (e) { console.error(`WebSocket event handler error: ${e.message}`); }
  }
}

function _buildWsUrl() {
  const server = apiClient.getCurrentServer();
  if (!server) return null;
  const protocol = server.protocol === "https" ? "wss" : "ws";
  const tokens = apiClient.getTokens();
  const baseUrl = `${protocol}://${server.host}:${server.port}/ws`;
  if (tokens && tokens.accessToken) {
    return `${baseUrl}?token=${encodeURIComponent(tokens.accessToken)}`;
  }
  return baseUrl;
}

function connect() {
  if (_ws && (_ws.readyState === WebSocket.CONNECTING || _ws.readyState === WebSocket.OPEN)) {
    return;
  }

  _isManualClose = false;
  const url = _buildWsUrl();
  if (!url) return;

  const tokens = apiClient.getTokens();
  if (!tokens || !tokens.accessToken) return;

  try {
    _ws = new WebSocket(url, {
      headers: { Authorization: `Bearer ${tokens.accessToken}` },
      handshakeTimeout: 10000
    });
  } catch (e) {
    _emit("error", { type: "connect_failed", error: e.message });
    _scheduleReconnect();
    return;
  }

  _ws.on("open", () => {
    _isConnected = true;
    _reconnectAttempts = 0;
    _emit("connected", {});
    _startHeartbeat();
    _startPolicyRefresh();
  });

  _ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      _handleMessage(msg);
    } catch (e) {
      console.error(`WebSocket message parse error: ${e.message}`);
    }
  });

  _ws.on("close", (code, reason) => {
    _isConnected = false;
    _stopHeartbeat();
    _stopPolicyRefresh();
    _emit("disconnected", { code, reason: reason.toString() });

    if (!_isManualClose) {
      _scheduleReconnect();
    }
  });

  _ws.on("error", (err) => {
    _emit("error", { type: "ws_error", error: err.message });
  });
}

function disconnect() {
  _isManualClose = true;
  _stopHeartbeat();
  _stopHttpHeartbeatFallback();
  _stopPolicyRefresh();
  _clearReconnect();

  if (_ws) {
    try { _ws.close(1000, "Client disconnect"); } catch {}
    _ws = null;
  }
  _isConnected = false;
}

function isConnected() {
  return _isConnected;
}

function _handleMessage(msg) {
  const payload = msg.data !== undefined ? msg.data : msg.payload;
  switch (msg.type) {
    case "system.connected":
      _emit("connected", payload);
      break;
    case "system.error":
      _emit("error", payload);
      break;
    case "system.pong":
      _emit("pong", payload);
      break;
    case "system.force_logout":
      _emit("force.logout", payload || {});
      break;
    case "policy.update":
      policyEngine.setPolicy(payload);
      _emit("policy.update", payload);
      break;
    case "policy.force_refresh":
      policyEngine.fetchPolicy(true);
      _emit("policy.force_refresh", payload);
      break;
    case "notification":
      _emit("notification", payload);
      break;
    case "notification.new":
      _emit("notification", payload);
      break;
    case "notification.read":
      _emit("notification.read", payload);
      break;
    case "device.kick":
      _emit("device.kick", payload || {});
      break;
    case "device.status_change":
      _emit("device.status_change", payload);
      break;
    case "alert.trigger":
      _emit("notification", {
        ...payload,
        level: payload?.severity === "critical" ? "urgent" : "important",
        title: payload?.ruleName || "告警通知",
        message: payload?.message || ""
      });
      break;
    case "alert.recover":
      _emit("alert.recover", payload);
      break;
    case "heartbeat.pong":
      _lastHeartbeatAck = Date.now();
      _emit("heartbeat.ack", payload);
      break;
    case "heartbeat.ack":
      _lastHeartbeatAck = Date.now();
      _emit("heartbeat.ack", payload);
      break;
    default:
      _emit(msg.type, payload);
      break;
  }
}

function _startHeartbeat() {
  _stopHeartbeat();
  const settings = policyEngine.getPolicySettings();
  const interval = settings.heartbeatInterval * 1000 || DEFAULT_HEARTBEAT_INTERVAL;

  _heartbeatTimer = setInterval(async () => {
    if (!_ws || _ws.readyState !== WebSocket.OPEN) {
      _startHttpHeartbeatFallback();
      return;
    }

    try {
      const deviceInfo = getDeviceInfo();
      const payload = {
        type: "heartbeat.ping",
        data: {
          cpuUsage: getCpuUsage(),
          memoryUsed: getMemoryUsed(),
          diskUsed: getDiskUsed(),
          deviceId: deviceInfo.deviceId,
          deviceName: deviceInfo.deviceName,
          platform: deviceInfo.platform,
          osVersion: deviceInfo.osVersion,
          cpuModel: deviceInfo.cpuModel,
          cpuCores: deviceInfo.cpuCores,
          totalMemory: deviceInfo.totalMemory,
          arch: deviceInfo.arch
        },
        timestamp: Date.now()
      };
      _ws.send(JSON.stringify(payload));
    } catch {
      _startHttpHeartbeatFallback();
    }
  }, interval);
}

function _startHttpHeartbeatFallback() {
  if (_httpHeartbeatTimer) return;

  _httpHeartbeatTimer = setInterval(async () => {
    if (_ws && _ws.readyState === WebSocket.OPEN) {
      _stopHttpHeartbeatFallback();
      return;
    }

    try {
      const deviceInfo = getDeviceInfo();
      await apiClient.post("/api/client/heartbeat", {
        deviceId: deviceInfo.deviceId,
        deviceName: deviceInfo.deviceName,
        platform: deviceInfo.platform,
        appVersion: deviceInfo.appVersion,
        osVersion: deviceInfo.osVersion,
        cpuUsage: getCpuUsage(),
        memoryTotal: deviceInfo.totalMemory,
        memoryUsed: getMemoryUsed(),
        diskUsed: getDiskUsed(),
        cpuCores: deviceInfo.cpuCores,
        arch: deviceInfo.arch,
        timestamp: Date.now()
      });
    } catch {}
  }, HTTP_HEARTBEAT_FALLBACK_INTERVAL);
}

function _stopHttpHeartbeatFallback() {
  if (_httpHeartbeatTimer) {
    clearInterval(_httpHeartbeatTimer);
    _httpHeartbeatTimer = null;
  }
}

function _stopHeartbeat() {
  if (_heartbeatTimer) {
    clearInterval(_heartbeatTimer);
    _heartbeatTimer = null;
  }
}

function _startPolicyRefresh() {
  _stopPolicyRefresh();
  const settings = policyEngine.getPolicySettings();
  const interval = settings.policyRefreshInterval * 1000 || DEFAULT_POLICY_REFRESH_INTERVAL;

  _policyRefreshTimer = setInterval(async () => {
    try {
      await policyEngine.fetchPolicy();
      _emit("policy.refreshed", policyEngine.getCurrentPolicy());
    } catch {}
  }, interval);
}

function _stopPolicyRefresh() {
  if (_policyRefreshTimer) {
    clearInterval(_policyRefreshTimer);
    _policyRefreshTimer = null;
  }
}

function _scheduleReconnect() {
  _clearReconnect();
  const delay = Math.min(
    RECONNECT_BASE_DELAY * Math.pow(2, _reconnectAttempts),
    RECONNECT_MAX_DELAY
  );
  _reconnectAttempts++;
  _emit("reconnecting", { attempt: _reconnectAttempts, delay });

  _reconnectTimer = setTimeout(() => {
    connect();
  }, delay);
}

function _clearReconnect() {
  if (_reconnectTimer) {
    clearTimeout(_reconnectTimer);
    _reconnectTimer = null;
  }
}

function send(data) {
  if (!_ws || _ws.readyState !== WebSocket.OPEN) return false;
  try {
    _ws.send(typeof data === "string" ? data : JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  connect,
  disconnect,
  isConnected,
  send,
  on,
  off
};
