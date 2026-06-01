const ERROR_CODES = {
  AUTH_001: { code: "AUTH_001", message: "\u7528\u6237\u540D\u6216\u5BC6\u7801\u9519\u8BEF", zh: "\u7528\u6237\u540D\u6216\u5BC6\u7801\u9519\u8BEF", en: "Invalid username or password" },
  AUTH_002: { code: "AUTH_002", message: "\u8D26\u6237\u5DF2\u88AB\u9501\u5B9A", zh: "\u8D26\u6237\u5DF2\u88AB\u9501\u5B9A\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458", en: "Account is locked, contact admin" },
  AUTH_003: { code: "AUTH_003", message: "Token \u5DF2\u8FC7\u671F", zh: "\u767B\u5F55\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55", en: "Session expired, please login again" },
  AUTH_004: { code: "AUTH_004", message: "\u65E0\u6743\u8BBF\u95EE", zh: "\u60A8\u6CA1\u6709\u6743\u9650\u6267\u884C\u6B64\u64CD\u4F5C", en: "Access denied" },
  AUTH_005: { code: "AUTH_005", message: "\u8BBE\u5907\u672A\u6388\u6743", zh: "\u8BBE\u5907\u672A\u6388\u6743\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458", en: "Device not authorized" },

  NET_001: { code: "NET_001", message: "\u7F51\u7EDC\u8FDE\u63A5\u5931\u8D25", zh: "\u65E0\u6CD5\u8FDE\u63A5\u5230\u670D\u52A1\u5668\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC", en: "Cannot connect to server" },
  NET_002: { code: "NET_002", message: "\u8BF7\u6C42\u8D85\u65F6", zh: "\u8BF7\u6C42\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", en: "Request timeout" },
  NET_003: { code: "NET_003", message: "\u7F51\u7EDC\u5DF2\u65AD\u5F00", zh: "\u7F51\u7EDC\u8FDE\u63A5\u5DF2\u65AD\u5F00", en: "Network disconnected" },
  NET_004: { code: "NET_004", message: "DNS \u89E3\u6790\u5931\u8D25", zh: "DNS \u89E3\u6790\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8BBE\u7F6E", en: "DNS resolution failed" },

  SRV_001: { code: "SRV_001", message: "\u670D\u52A1\u5668\u5185\u90E8\u9519\u8BEF", zh: "\u670D\u52A1\u5668\u5185\u90E8\u9519\u8BEF\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", en: "Internal server error" },
  SRV_002: { code: "SRV_002", message: "\u670D\u52A1\u4E0D\u53EF\u7528", zh: "\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", en: "Service unavailable" },
  SRV_003: { code: "SRV_003", message: "\u670D\u52A1\u5668\u7EF4\u62A4\u4E2D", zh: "\u670D\u52A1\u5668\u6B63\u5728\u7EF4\u62A4\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5", en: "Server under maintenance" },

  VAL_001: { code: "VAL_001", message: "\u53C2\u6570\u9A8C\u8BC1\u5931\u8D25", zh: "\u63D0\u4EA4\u7684\u6570\u636E\u4E0D\u7B26\u5408\u8981\u6C42", en: "Validation failed" },
  VAL_002: { code: "VAL_002", message: "\u5FC5\u586B\u5B57\u6BB5\u4E0D\u80FD\u4E3A\u7A7A", zh: "\u5FC5\u586B\u5B57\u6BB5\u4E0D\u80FD\u4E3A\u7A7A", en: "Required field cannot be empty" },
  VAL_003: { code: "VAL_003", message: "\u683C\u5F0F\u4E0D\u6B63\u786E", zh: "\u8F93\u5165\u683C\u5F0F\u4E0D\u6B63\u786E", en: "Invalid format" },

  WS_001: { code: "WS_001", message: "WebSocket \u8FDE\u63A5\u5931\u8D25", zh: "\u65E0\u6CD5\u5EFA\u7ACB WebSocket \u8FDE\u63A5", en: "WebSocket connection failed" },
  WS_002: { code: "WS_002", message: "WebSocket \u8FDE\u63A5\u5DF2\u65AD\u5F00", zh: "WebSocket \u8FDE\u63A5\u5DF2\u65AD\u5F00\uFF0C\u6B63\u5728\u91CD\u8FDE", en: "WebSocket disconnected, reconnecting" },

  POL_001: { code: "POL_001", message: "\u7B56\u7565\u5DF2\u66F4\u65B0", zh: "\u7B56\u7565\u5DF2\u66F4\u65B0\uFF0C\u529F\u80FD\u53EF\u80FD\u5DF2\u53D8\u5316", en: "Policy updated" },
  POL_002: { code: "POL_002", message: "\u529F\u80FD\u5DF2\u88AB\u7981\u7528", zh: "\u6B64\u529F\u80FD\u5DF2\u88AB\u7BA1\u7406\u5458\u7981\u7528", en: "Feature disabled by admin" },

  UNKNOWN: { code: "UNKNOWN", message: "\u672A\u77E5\u9519\u8BEF", zh: "\u53D1\u751F\u672A\u77E5\u9519\u8BEF", en: "Unknown error" }
};

function mapError(error) {
  if (!error) return ERROR_CODES.UNKNOWN;

  if (error.code && ERROR_CODES[error.code]) {
    return ERROR_CODES[error.code];
  }

  const status = error.status || error.statusCode || error.response?.status;
  if (status === 401) return ERROR_CODES.AUTH_003;
  if (status === 403) return ERROR_CODES.AUTH_004;
  if (status === 423) return ERROR_CODES.AUTH_002;
  if (status === 400) return ERROR_CODES.VAL_001;
  if (status === 422) return ERROR_CODES.VAL_001;
  if (status === 500) return ERROR_CODES.SRV_001;
  if (status === 503) return ERROR_CODES.SRV_002;

  const msg = (error.message || "").toLowerCase();
  if (msg.includes("econnrefused") || msg.includes("network error") || msg.includes("fetch failed")) return ERROR_CODES.NET_001;
  if (msg.includes("timeout") || msg.includes("etimedout")) return ERROR_CODES.NET_002;
  if (msg.includes("enetunreach") || msg.includes("network")) return ERROR_CODES.NET_003;
  if (msg.includes("dns") || msg.includes("enotfound") || msg.includes("getaddrinfo")) return ERROR_CODES.NET_004;
  if (msg.includes("websocket")) return ERROR_CODES.WS_001;

  return { ...ERROR_CODES.UNKNOWN, message: error.message || ERROR_CODES.UNKNOWN.message };
}

function getErrorMessage(error, lang = "zh") {
  const mapped = mapError(error);
  return mapped[lang] || mapped.message || mapped.zh || mapped.en;
}

const VALIDATORS = {
  required(value, fieldName) {
    if (value === null || value === undefined || String(value).trim() === "") {
      return { valid: false, error: `${fieldName}\u4E0D\u80FD\u4E3A\u7A7A` };
    }
    return { valid: true };
  },

  minLength(value, min, fieldName) {
    if (String(value).length < min) {
      return { valid: false, error: `${fieldName}\u81F3\u5C11\u9700\u8981 ${min} \u4E2A\u5B57\u7B26` };
    }
    return { valid: true };
  },

  maxLength(value, max, fieldName) {
    if (String(value).length > max) {
      return { valid: false, error: `${fieldName}\u4E0D\u80FD\u8D85\u8FC7 ${max} \u4E2A\u5B57\u7B26` };
    }
    return { valid: true };
  },

  pattern(value, regex, fieldName) {
    if (!regex.test(String(value))) {
      return { valid: false, error: `${fieldName}\u683C\u5F0F\u4E0D\u6B63\u786E` };
    }
    return { valid: true };
  },

  range(value, min, max, fieldName) {
    const num = Number(value);
    if (Number.isNaN(num) || num < min || num > max) {
      return { valid: false, error: `${fieldName}\u5FC5\u987B\u5728 ${min} \u5230 ${max} \u4E4B\u95F4` };
    }
    return { valid: true };
  },

  ip(value) {
    const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6 = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
    if (!ipv4.test(value) && !ipv6.test(value) && !/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/.test(value)) {
      return { valid: false, error: "\u8BF7\u8F93\u5165\u6709\u6548\u7684 IP \u5730\u5740\u6216\u57DF\u540D" };
    }
    return { valid: true };
  },

  port(value) {
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 65535) {
      return { valid: false, error: "\u7AEF\u53E3\u53F7\u5FC5\u987B\u5728 1-65535 \u4E4B\u95F4" };
    }
    return { valid: true };
  },

  username(value) {
    if (!value || String(value).trim().length < 2) {
      return { valid: false, error: "\u7528\u6237\u540D\u81F3\u5C11\u9700\u8981 2 \u4E2A\u5B57\u7B26" };
    }
    if (String(value).length > 50) {
      return { valid: false, error: "\u7528\u6237\u540D\u4E0D\u80FD\u8D85\u8FC7 50 \u4E2A\u5B57\u7B26" };
    }
    return { valid: true };
  },

  password(value) {
    if (!value || String(value).length < 6) {
      return { valid: false, error: "\u5BC6\u7801\u81F3\u5C11\u9700\u8981 6 \u4E2A\u5B57\u7B26" };
    }
    return { valid: true };
  },

  serverHost(value) {
    if (!value || String(value).trim() === "") {
      return { valid: false, error: "\u670D\u52A1\u5668\u5730\u5740\u4E0D\u80FD\u4E3A\u7A7A" };
    }
    return { valid: true };
  },

  serverPort(value) {
    return VALIDATORS.port(value);
  }
};

function validateForm(fields) {
  const errors = [];
  for (const [fieldName, rules] of Object.entries(fields)) {
    for (const rule of rules) {
      const result = rule();
      if (!result.valid) {
        errors.push({ field: fieldName, error: result.error });
        break;
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

module.exports = { ERROR_CODES, mapError, getErrorMessage, VALIDATORS, validateForm };
