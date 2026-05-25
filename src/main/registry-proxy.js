const { exec } = require("child_process");
const { promisify } = require("util");
const execAsync = promisify(exec);

const REG_PATH = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings";

let originalSettings = null;
let isInjected = false;

function regQuery(name) {
  return execAsync(`reg query "${REG_PATH}" /v "${name}"`, { encoding: "utf8" })
    .then(({ stdout }) => {
      const match = stdout.match(new RegExp(name + "\\s+REG_\\S+\\s+(.+)\\s*$", "m"));
      return match ? match[1].trim() : null;
    })
    .catch(() => null);
}

function regSet(name, type, value) {
  return execAsync(`reg add "${REG_PATH}" /v "${name}" /t ${type} /d "${value}" /f`, { encoding: "utf8" });
}

function readAllSettings() {
  return Promise.all([
    regQuery("ProxyEnable"),
    regQuery("ProxyServer"),
    regQuery("ProxyOverride"),
    regQuery("AutoConfigURL")
  ]).then(([enable, server, override, pac]) => ({
    ProxyEnable: enable,
    ProxyServer: server,
    ProxyOverride: override,
    AutoConfigURL: pac
  }));
}

async function injectSystemProxy(port) {
  if (isInjected) return { error: "\u7CFB\u7EDF\u4EE3\u7406\u5DF2\u6CE8\u5165" };
  const proxyAddr = `127.0.0.1:${port}`;
  const bypass = "<local>;127.*;10.*;172.16.*;172.17.*;172.18.*;172.19.*;172.20.*;172.21.*;172.22.*;172.23.*;172.24.*;172.25.*;172.26.*;172.27.*;172.28.*;172.29.*;172.30.*;172.31.*;192.168.*";
  try {
    originalSettings = await readAllSettings();
    await Promise.all([
      regSet("ProxyEnable", "REG_DWORD", "1"),
      regSet("ProxyServer", "REG_SZ", proxyAddr),
      regSet("ProxyOverride", "REG_SZ", bypass),
      regSet("AutoConfigURL", "REG_SZ", "")
    ]);
    try {
      await execAsync(`netsh winhttp set proxy proxy-server="${proxyAddr}" bypass-list="${bypass}"`, { encoding: "utf8" });
    } catch {}
    isInjected = true;
    return {
      success: true,
      message: `\u7CFB\u7EDF\u4EE3\u7406\u5DF2\u81EA\u52A8\u8BBE\u7F6E\u4E3A ${proxyAddr}\uFF0C\u6240\u6709\u5E94\u7528\u5C06\u81EA\u52A8\u8D70\u4EE3\u7406`,
      previousSettings: originalSettings
    };
  } catch (err) {
    return { error: `\u6CE8\u5165\u5931\u8D25: ${err.message}` };
  }
}

async function restoreSystemProxy() {
  if (!isInjected || !originalSettings) {
    return { message: "\u7CFB\u7EDF\u4EE3\u7406\u672A\u88AB\u4FEE\u6539" };
  }
  try {
    await Promise.all([
      regSet("ProxyEnable", "REG_DWORD", originalSettings.ProxyEnable || "0"),
      regSet("ProxyServer", "REG_SZ", originalSettings.ProxyServer || ""),
      regSet("ProxyOverride", "REG_SZ", originalSettings.ProxyOverride || ""),
      regSet("AutoConfigURL", "REG_SZ", originalSettings.AutoConfigURL || "")
    ]);
    try {
      await execAsync("netsh winhttp reset proxy", { encoding: "utf8" });
    } catch {}
    const prev = originalSettings;
    originalSettings = null;
    isInjected = false;
    return {
      success: true,
      message: "\u7CFB\u7EDF\u4EE3\u7406\u5DF2\u6062\u590D\u539F\u59CB\u8BBE\u7F6E",
      restoredSettings: prev
    };
  } catch (err) {
    return { error: `\u6062\u590D\u5931\u8D25: ${err.message}` };
  }
}

function getInjectionStatus() {
  return {
    isInjected,
    originalSettings: originalSettings ? { ...originalSettings } : null
  };
}

async function checkCurrentProxyStatus() {
  const settings = await readAllSettings();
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
