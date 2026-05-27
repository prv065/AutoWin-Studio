const { execSync } = require("child_process");

let originalSettings = null;
let isInjected = false;

function execCommand(cmd, timeout = 10000) {
  try {
    return execSync(cmd, {
      encoding: "utf8",
      timeout,
      stdio: ["pipe", "pipe", "pipe"]
    }).trim();
  } catch (error) {
    throw error;
  }
}

function gsettingsGet(schema, key) {
  try {
    return execCommand(`gsettings get ${schema} ${key} 2>/dev/null`, 5000);
  } catch {
    return null;
  }
}

function gsettingsSet(schema, key, value) {
  try {
    return execCommand(`gsettings set ${schema} ${key} "${value}" 2>/dev/null`, 5000);
  } catch (error) {
    throw error;
  }
}

const PROXY_SCHEMA = "org.gnome.system.proxy";
const HTTP_SCHEMA = "org.gnome.system.proxy.http";
const HTTPS_SCHEMA = "org.gnome.system.proxy.https";
const FTP_SCHEMA = "org.gnome.system.proxy.ftp";
const SOCKS_SCHEMA = "org.gnome.system.proxy.socks";

function readAllSettings() {
  const settings = {
    mode: gsettingsGet(PROXY_SCHEMA, "mode"),
    httpHost: gsettingsGet(HTTP_SCHEMA, "host"),
    httpPort: gsettingsGet(HTTP_SCHEMA, "port"),
    httpsHost: gsettingsGet(HTTPS_SCHEMA, "host"),
    httpsPort: gsettingsGet(HTTPS_SCHEMA, "port"),
    ftpHost: gsettingsGet(FTP_SCHEMA, "host"),
    ftpPort: gsettingsGet(FTP_SCHEMA, "port"),
    socksHost: gsettingsGet(SOCKS_SCHEMA, "host"),
    socksPort: gsettingsGet(SOCKS_SCHEMA, "port"),
    ignoreHosts: gsettingsGet(PROXY_SCHEMA, "ignore-hosts"),
    autoconfigUrl: gsettingsGet(PROXY_SCHEMA, "autoconfig-url")
  };
  return settings;
}

async function injectSystemProxy(port) {
  if (isInjected) return { error: "系统代理已注入" };

  const proxyAddr = `127.0.0.1`;
  const bypass = "['localhost', '127.0.0.0/8', '::1', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16']";

  try {
    originalSettings = readAllSettings();

    gsettingsSet(PROXY_SCHEMA, "mode", "manual");

    gsettingsSet(HTTP_SCHEMA, "host", proxyAddr);
    gsettingsSet(HTTP_SCHEMA, "port", String(port));

    gsettingsSet(HTTPS_SCHEMA, "host", proxyAddr);
    gsettingsSet(HTTPS_SCHEMA, "port", String(port));

    gsettingsSet(SOCKS_SCHEMA, "host", proxyAddr);
    gsettingsSet(SOCKS_SCHEMA, "port", String(port));

    gsettingsSet(PROXY_SCHEMA, "ignore-hosts", bypass);

    try {
      gsettingsSet(PROXY_SCHEMA, "autoconfig-url", "''");
    } catch {}

    isInjected = true;
    return {
      success: true,
      message: `系统代理已自动设置为 ${proxyAddr}:${port}，GNOME应用将自动走代理`,
      previousSettings: originalSettings
    };
  } catch (err) {
    return { error: `注入失败: ${err.message}` };
  }
}

async function restoreSystemProxy() {
  if (!isInjected || !originalSettings) {
    return { message: "系统代理未被修改" };
  }

  try {
    const mode = originalSettings.mode || "'none'";
    gsettingsSet(PROXY_SCHEMA, "mode", mode.replace(/'/g, ""));

    if (originalSettings.httpHost) gsettingsSet(HTTP_SCHEMA, "host", originalSettings.httpHost);
    if (originalSettings.httpPort) gsettingsSet(HTTP_SCHEMA, "port", originalSettings.httpPort);

    if (originalSettings.httpsHost) gsettingsSet(HTTPS_SCHEMA, "host", originalSettings.httpsHost);
    if (originalSettings.httpsPort) gsettingsSet(HTTPS_SCHEMA, "port", originalSettings.httpsPort);

    if (originalSettings.socksHost) gsettingsSet(SOCKS_SCHEMA, "host", originalSettings.socksHost);
    if (originalSettings.socksPort) gsettingsSet(SOCKS_SCHEMA, "port", originalSettings.socksPort);

    if (originalSettings.ignoreHosts) gsettingsSet(PROXY_SCHEMA, "ignore-hosts", originalSettings.ignoreHosts);
    if (originalSettings.autoconfigUrl) gsettingsSet(PROXY_SCHEMA, "autoconfig-url", originalSettings.autoconfigUrl);

    const prev = originalSettings;
    originalSettings = null;
    isInjected = false;
    return {
      success: true,
      message: "系统代理已恢复原始设置",
      restoredSettings: prev
    };
  } catch (err) {
    return { error: `恢复失败: ${err.message}` };
  }
}

function getInjectionStatus() {
  return {
    isInjected,
    originalSettings: originalSettings ? { ...originalSettings } : null
  };
}

async function checkCurrentProxyStatus() {
  const settings = readAllSettings();
  return {
    current: settings,
    isInjected,
    wasModified: isInjected && !!originalSettings
  };
}

module.exports = {
  injectSystemProxy,
  restoreSystemProxy,
  getInjectionStatus,
  checkCurrentProxyStatus
};
