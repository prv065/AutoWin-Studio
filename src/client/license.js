const apiClient = require("./api-client");
const secureStorage = require("./secure-storage");
const { getDeviceId } = require("./device");

const LICENSE_KEY = "cs_license_info";
const LICENSE_CHECK_INTERVAL = 30 * 60 * 1000;

let _licenseInfo = null;
let _checkTimer = null;

function getLicenseInfo() {
  if (_licenseInfo) return _licenseInfo;
  _licenseInfo = secureStorage.getItem(LICENSE_KEY);
  return _licenseInfo;
}

function setLicenseInfo(info) {
  _licenseInfo = info;
  if (info) {
    secureStorage.setItem(LICENSE_KEY, info);
  } else {
    secureStorage.removeItem(LICENSE_KEY);
  }
}

function isLicenseValid() {
  const info = getLicenseInfo();
  if (!info || !info.valid) return false;
  if (info.expiresAt) {
    const expiresTime = new Date(info.expiresAt).getTime();
    if (Date.now() > expiresTime) return false;
  }
  return true;
}

function isLicenseExpired() {
  const info = getLicenseInfo();
  if (!info || !info.expiresAt) return false;
  return Date.now() > new Date(info.expiresAt).getTime();
}

function getDaysRemaining() {
  const info = getLicenseInfo();
  if (!info || !info.expiresAt) return null;
  const remaining = Math.ceil((new Date(info.expiresAt).getTime() - Date.now()) / 86400000);
  return Math.max(0, remaining);
}

async function checkLicense() {
  try {
    const deviceId = getDeviceId();
    const response = await apiClient.get(`/api/client/license/machine-code?machineCode=${encodeURIComponent(deviceId)}`);

    if (response.status === 200 && response.data) {
      const data = response.data.data;
      if (!data) {
        setLicenseInfo({ valid: false, checkedAt: new Date().toISOString() });
        return getLicenseInfo();
      }
      const isActive = data.status === "active";
      const isExpired = data.validTo && new Date(data.validTo) < new Date();
      const info = {
        valid: isActive && !isExpired,
        licenseId: data.id || data.licenseId,
        machineCode: data.machineCode,
        maxUsers: data.maxUsers,
        maxDevices: data.maxDevices,
        modules: data.modules,
        validFrom: data.validFrom,
        expiresAt: data.validTo,
        status: data.status,
        checkedAt: new Date().toISOString()
      };
      setLicenseInfo(info);
      return info;
    }

    setLicenseInfo({ valid: false, checkedAt: new Date().toISOString() });
    return getLicenseInfo();
  } catch (err) {
    const cached = getLicenseInfo();
    if (cached && cached.valid) {
      return cached;
    }
    return { valid: false, error: err.message, checkedAt: new Date().toISOString() };
  }
}

function startPeriodicCheck() {
  stopPeriodicCheck();
  _checkTimer = setInterval(async () => {
    await checkLicense();
  }, LICENSE_CHECK_INTERVAL);
}

function stopPeriodicCheck() {
  if (_checkTimer) {
    clearInterval(_checkTimer);
    _checkTimer = null;
  }
}

function clearLicense() {
  _licenseInfo = null;
  secureStorage.removeItem(LICENSE_KEY);
  stopPeriodicCheck();
}

function getLicenseModules() {
  const info = getLicenseInfo();
  if (!info || !info.modules) return [];
  try {
    if (typeof info.modules === "string") return JSON.parse(info.modules);
    return Array.isArray(info.modules) ? info.modules : [];
  } catch {
    return [];
  }
}

function hasModule(moduleName) {
  const modules = getLicenseModules();
  return modules.length === 0 || modules.includes(moduleName) || modules.includes("*");
}

module.exports = {
  getLicenseInfo,
  setLicenseInfo,
  isLicenseValid,
  isLicenseExpired,
  getDaysRemaining,
  checkLicense,
  startPeriodicCheck,
  stopPeriodicCheck,
  clearLicense,
  getLicenseModules,
  hasModule
};
