const secureStorage = require("./secure-storage");
const apiClient = require("./api-client");

const POLICY_KEY = "current_policy";
const OFFLINE_POLICY_KEY = "offline_policy";
const POLICY_CACHE_TTL = 5 * 60 * 1000;

const FEATURE_REGISTRY = {
  "nettools.ping": { module: "nettools", label: "Ping 工具", navItem: "nettools" },
  "nettools.traceroute": { module: "nettools", label: "Traceroute", navItem: "nettools" },
  "nettools.dns": { module: "nettools", label: "DNS 查询", navItem: "nettools" },
  "nettools.whois": { module: "nettools", label: "WHOIS 查询", navItem: "nettools" },
  "nettools.portscan": { module: "nettools", label: "端口扫描", navItem: "nettools" },
  "nettools.speedtest": { module: "nettools", label: "速度测试", navItem: "nettools" },
  "testtools.password": { module: "testtools", label: "密码生成器", navItem: "testtools" },
  "testtools.base64": { module: "testtools", label: "Base64 编解码", navItem: "testtools" },
  "testtools.timestamp": { module: "testtools", label: "时间戳转换", navItem: "testtools" },
  "testtools.url": { module: "testtools", label: "URL 编解码", navItem: "testtools" },
  "monitor.dashboard": { module: "monitor", label: "监控仪表盘", navItem: "doctor" },
  "monitor.alert": { module: "monitor", label: "告警管理", navItem: "doctor" },
  "system.logs": { module: "system", label: "日志中心", navItem: "logs" },
  "system.routes": { module: "system", label: "路由管理", navItem: "logs" }
};

let _currentPolicy = null;
let _lastFetchTime = 0;
let _policyChangeCallbacks = [];

function getCurrentPolicy() {
  if (_currentPolicy) return _currentPolicy;
  _currentPolicy = secureStorage.getItem(POLICY_KEY);
  return _currentPolicy;
}

function setPolicy(policy) {
  const oldPolicy = _currentPolicy;
  _currentPolicy = policy;
  secureStorage.setItem(POLICY_KEY, policy);
  secureStorage.setItem(OFFLINE_POLICY_KEY, {
    ...policy,
    savedAt: new Date().toISOString(),
    isOffline: true
  });
  _lastFetchTime = Date.now();

  if (oldPolicy && policy && oldPolicy.version !== policy.version) {
    _notifyPolicyChange(policy, oldPolicy);
  }
}

function clearPolicy() {
  _currentPolicy = null;
  secureStorage.removeItem(POLICY_KEY);
}

function hasPolicy() {
  const policy = getCurrentPolicy();
  return !!(policy && policy.features && policy.features.length > 0);
}

function getOfflinePolicy() {
  return secureStorage.getItem(OFFLINE_POLICY_KEY);
}

function isOfflinePolicy() {
  const policy = getCurrentPolicy();
  return !!(policy && policy.isOffline);
}

function getEnabledFeatures() {
  const policy = getCurrentPolicy();
  if (!policy || !policy.features) return [];
  return policy.features.filter(f => f.enabled);
}

function isFeatureEnabled(featureId) {
  const policy = getCurrentPolicy();
  if (!policy || !policy.features) return false;
  const feature = policy.features.find(f => f.id === featureId);
  return feature ? feature.enabled : false;
}

function getEnabledModules() {
  const features = getEnabledFeatures();
  const modules = new Set();
  for (const f of features) {
    const reg = FEATURE_REGISTRY[f.id];
    if (reg) modules.add(reg.module);
  }
  return Array.from(modules);
}

function getEnabledNavItems() {
  const features = getEnabledFeatures();
  const navItems = new Set();
  for (const f of features) {
    const reg = FEATURE_REGISTRY[f.id];
    if (reg) navItems.add(reg.navItem);
  }
  return Array.from(navItems);
}

function getPolicySettings() {
  const policy = getCurrentPolicy();
  return policy?.settings || {
    keepAlive: true,
    heartbeatInterval: 30,
    maxOfflineMinutes: 60,
    policyRefreshInterval: 300
  };
}

function getPolicyVersion() {
  const policy = getCurrentPolicy();
  return policy?.version || 0;
}

function isPolicyCacheValid() {
  return _lastFetchTime > 0 && (Date.now() - _lastFetchTime) < POLICY_CACHE_TTL;
}

async function fetchPolicy(forceRefresh) {
  if (!forceRefresh && isPolicyCacheValid()) {
    return getCurrentPolicy();
  }

  try {
    const currentVersion = getPolicyVersion();
    const response = await apiClient.get(`/api/client/policy/current?version=${currentVersion}`);

    if (response.status === 200 && response.data) {
      const respData = response.data;
      if (respData.code === 200 || respData.code === 0) {
        const policy = respData.data;
        if (policy) {
          setPolicy(policy);
          return policy;
        }
      }
      if (respData.code === 204 || respData.message === "策略未变更") {
        _lastFetchTime = Date.now();
        return getCurrentPolicy();
      }
    }

    const offline = getOfflinePolicy();
    if (offline && offline.features) {
      _currentPolicy = offline;
      return offline;
    }

    return null;
  } catch {
    const offline = getOfflinePolicy();
    if (offline && offline.features) {
      _currentPolicy = offline;
      return offline;
    }
    return null;
  }
}

function onPolicyChange(callback) {
  _policyChangeCallbacks.push(callback);
  return () => {
    _policyChangeCallbacks = _policyChangeCallbacks.filter(cb => cb !== callback);
  };
}

function _notifyPolicyChange(newPolicy, oldPolicy) {
  for (const cb of _policyChangeCallbacks) {
    try { cb(newPolicy, oldPolicy); } catch {}
  }
}

function getFeatureDiff(oldPolicy, newPolicy) {
  const oldFeatures = (oldPolicy?.features || []).reduce((acc, f) => {
    acc[f.id] = f.enabled;
    return acc;
  }, {});
  const newFeatures = (newPolicy?.features || []).reduce((acc, f) => {
    acc[f.id] = f.enabled;
    return acc;
  }, {});

  const enabled = [];
  const disabled = [];

  for (const [id, enabled2] of Object.entries(newFeatures)) {
    if (enabled2 && !oldFeatures[id]) enabled.push(id);
    if (!enabled2 && oldFeatures[id]) disabled.push(id);
  }

  return { enabled, disabled };
}

function applyPolicyToUI(policy) {
  if (!policy || !policy.features) return;

  const enabledNavItems = getEnabledNavItems();
  const navButtons = document.querySelectorAll(".nav-item");
  navButtons.forEach(btn => {
    const view = btn.getAttribute("data-view");
    if (view === "home") return;
    if (enabledNavItems.includes(view)) {
      btn.style.display = "";
    } else {
      btn.style.display = "none";
    }
  });

  const menuButtons = document.querySelectorAll("[data-menu-action]");
  menuButtons.forEach(btn => {
    const action = btn.getAttribute("data-value");
    const menu = btn.getAttribute("data-menu-action");
    const featureId = _menuToFeatureId(menu, action);
    if (featureId && !isFeatureEnabled(featureId)) {
      btn.style.display = "none";
    } else {
      btn.style.display = "";
    }
  });
}

function _menuToFeatureId(menu, action) {
  const map = {
    "nettools-ping": "nettools.ping",
    "nettools-dns": "nettools.dns",
    "nettools-speedtest": "nettools.speedtest",
    "nettools-port-scan": "nettools.portscan",
    "testtools-password": "testtools.password",
    "testtools-json": "testtools.base64",
    "monitor-dashboard": "monitor.dashboard",
    "monitor-alert": "monitor.alert"
  };
  return map[`${menu}-${action}`] || null;
}

module.exports = {
  FEATURE_REGISTRY,
  getCurrentPolicy,
  setPolicy,
  clearPolicy,
  hasPolicy,
  getOfflinePolicy,
  isOfflinePolicy,
  getEnabledFeatures,
  isFeatureEnabled,
  getEnabledModules,
  getEnabledNavItems,
  getPolicySettings,
  getPolicyVersion,
  isPolicyCacheValid,
  fetchPolicy,
  onPolicyChange,
  getFeatureDiff,
  applyPolicyToUI
};
