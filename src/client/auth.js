const { encryptPassword, generateNonce, getTimestamp } = require("./crypto");
const { getDeviceId, getDeviceName, getPlatform, getOSVersion, getAppVersion } = require("./device");
const apiClient = require("./api-client");
const serverConfig = require("./server-config");
const secureStorage = require("./secure-storage");

const USER_INFO_KEY = "user_info";
const REMEMBER_KEY = "remember_login";
const AUTO_LOGIN_KEY = "auto_login";

let _currentUser = null;
let _authState = "offline";

function getAuthState() {
  return _authState;
}

function getCurrentUser() {
  if (_currentUser) return _currentUser;
  _currentUser = secureStorage.getItem(USER_INFO_KEY);
  return _currentUser;
}

function isAuthenticated() {
  const tokens = apiClient.getTokens();
  return !!(tokens && tokens.accessToken);
}

async function getCryptoConfig() {
  const response = await apiClient.request("GET", "/api/auth/encryption-config");
  if (response.status === 200 && response.data && response.data.code === 0) {
    return response.data.data;
  }
  throw new Error(response.data?.message || "Failed to get crypto config");
}

async function login(username, password, serverId, rememberPassword, autoLogin) {
  _authState = "authenticating";

  const server = serverConfig.getServer(serverId);
  if (!server) {
    _authState = "offline";
    return { success: false, error: "SERVER_NOT_FOUND", message: "服务器配置不存在" };
  }

  apiClient.setCurrentServer(server);
  serverConfig.setLastServerId(serverId);
  serverConfig.setLastUsername(username);

  try {
    const cryptoConfig = await getCryptoConfig();
    const ciphertext = encryptPassword(password, cryptoConfig.aesKey, cryptoConfig.iv || cryptoConfig.ivBase);
    const nonce = generateNonce();
    const timestamp = getTimestamp();

    const loginPayload = {
      username,
      password: ciphertext,
      tenantId: server.tenantId || "1",
      keyId: cryptoConfig.keyId,
      timestamp,
      nonce,
      deviceId: getDeviceId(),
      deviceName: getDeviceName(),
      platform: getPlatform(),
      osInfo: getOSVersion(),
      clientVersion: getAppVersion ? getAppVersion() : "1.3.0"
    };

    const response = await apiClient.request("POST", "/api/auth/client-login", loginPayload);

    if (response.status === 200 && response.data && response.data.code === 0) {
      const { accessToken, refreshToken, tokenExpiresIn, expiresIn, userInfo, permissions, policy } = response.data.data;

      apiClient.setTokens({ accessToken, refreshToken, expiresIn: tokenExpiresIn || expiresIn });
      secureStorage.setItem(USER_INFO_KEY, userInfo);
      _currentUser = userInfo;
      _authState = "online";

      if (rememberPassword) {
        secureStorage.setItem(REMEMBER_KEY, {
          serverId,
          username,
          password,
          autoLogin: !!autoLogin
        });
      } else {
        secureStorage.removeItem(REMEMBER_KEY);
      }

      return {
        success: true,
        data: { accessToken, refreshToken, expiresIn, userInfo, permissions, policy }
      };
    }

    _authState = "offline";
    const errorCode = response.data?.code;
    const errorMsg = response.data?.message || "登录失败";

    const errorMap = {
      AUTH_001: { error: "INVALID_CREDENTIALS", message: "用户名或密码错误" },
      AUTH_002: { error: "ACCOUNT_LOCKED", message: "账户已被锁定，请稍后重试" },
      AUTH_004: { error: "ACCOUNT_DISABLED", message: "账户已被禁用，请联系管理员" },
      AUTH_005: { error: "MAX_DEVICES", message: "已达到最大登录设备数" },
      AUTH_006: { error: "MUST_CHANGE_PASSWORD", message: "需要修改密码" },
      AUTH_009: { error: "ORG_DISABLED", message: "所属组织已被禁用" }
    };

    const mapped = errorMap[errorCode] || { error: "LOGIN_FAILED", message: errorMsg };
    return { success: false, ...mapped, code: errorCode };
  } catch (err) {
    _authState = "offline";
    if (err.message.includes("timeout") || err.message.includes("ECONNREFUSED")) {
      return { success: false, error: "NETWORK_ERROR", message: "无法连接服务器，请检查网络设置" };
    }
    return { success: false, error: "NETWORK_ERROR", message: err.message };
  }
}

async function logout() {
  try {
    await apiClient.request("POST", "/api/auth/client-logout");
  } catch {
  }
  apiClient.clearTokens();
  secureStorage.removeItem(USER_INFO_KEY);
  _currentUser = null;
  _authState = "offline";
  secureStorage.removeItem(REMEMBER_KEY);
}

function getRememberedLogin() {
  return secureStorage.getItem(REMEMBER_KEY);
}

function shouldAutoLogin() {
  const remembered = getRememberedLogin();
  return !!(remembered && remembered.autoLogin && remembered.password);
}

async function tryAutoLogin() {
  const remembered = getRememberedLogin();
  if (!remembered || !remembered.autoLogin || !remembered.password) return false;
  return await login(remembered.username, remembered.password, remembered.serverId, true, true);
}

module.exports = {
  getAuthState,
  getCurrentUser,
  isAuthenticated,
  login,
  logout,
  getRememberedLogin,
  shouldAutoLogin,
  tryAutoLogin,
  getCryptoConfig
};
