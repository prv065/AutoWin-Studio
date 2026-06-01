(function () {
  "use strict";
  window.__AUTOWIN_WEB_EDITION__ = true;

  var BASE = "";

  function invoke(method, route, body) {
    var opts = { method: method, headers: { "Content-Type": "application/json" }, credentials: "same-origin" };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return fetch(BASE + route, opts)
      .then(function (res) {
        if (res.status === 401) {
          var evt = new CustomEvent("autowin:license-required");
          window.dispatchEvent(evt);
          return { ok: false, licenseRequired: true };
        }
        return res.json();
      })
      .catch(function (err) {
        return { ok: false, message: err.message };
      });
  }

  function GET(route) { return invoke("GET", route); }
  function POST(route, body) { return invoke("POST", route, body); }
  function PUT(route, body) { return invoke("PUT", route, body); }

  function monitoringSystemRoute(options) {
    return "/api/monitoring/system" + (options && options.lite ? "?lite=1" : "");
  }

  function formatUptime(seconds) {
    var uptimeSec = Math.max(0, Math.floor(Number(seconds) || 0));
    var days = Math.floor(uptimeSec / 86400);
    var hours = Math.floor((uptimeSec % 86400) / 3600);
    var mins = Math.floor((uptimeSec % 3600) / 60);
    if (days > 0) return days + "天 " + String(hours).padStart(2, "0") + "时" + String(mins).padStart(2, "0") + "分钟";
    if (hours > 0) return hours + "时" + mins + "分";
    return mins + "分";
  }

  function parseSizeGB(value) {
    var text = String(value || "").trim();
    var match = text.match(/^([\d.]+)\s*([KMGT]?B?|[KMGT])?$/i);
    if (!match) return Number.parseFloat(text) || 0;
    var number = Number.parseFloat(match[1]) || 0;
    var unit = (match[2] || "GB").toUpperCase();
    if (unit.indexOf("T") === 0) return Math.round(number * 1024 * 10) / 10;
    if (unit.indexOf("M") === 0) return Math.round(number / 1024 * 10) / 10;
    if (unit.indexOf("K") === 0) return Math.round(number / 1024 / 1024 * 10) / 10;
    if (unit === "B") return Math.round(number / 107374182.4) / 10;
    return Math.round(number * 10) / 10;
  }

  function mapMonitoringToHomeStatic(result) {
    if (!result || !result.ok) return { ip: "--", ipv6: "--", mac: "--", gateway: "--", hostname: "--", os: "--", cpuName: "--", battery: null, disks: [] };
    var sys = result.system || {};
    var cpu = result.cpu || {};
    var disks = (result.disk || []).map(function (disk) {
      var totalGB = parseSizeGB(disk.size);
      var freeGB = parseSizeGB(disk.available);
      var usedGB = Math.max(0, Math.round((totalGB - freeGB) * 10) / 10);
      var pct = disk.usePercent != null ? Number.parseFloat(disk.usePercent) : (totalGB > 0 ? Math.round((usedGB / totalGB) * 1000) / 10 : 0);
      return { drive: disk.mount || disk.filesystem || "--", totalGB: totalGB, freeGB: freeGB, usedGB: usedGB, pct: pct };
    }).filter(function (disk) { return disk.totalGB > 0; });
    return {
      ip: "--",
      ipv6: "--",
      mac: "--",
      gateway: "--",
      hostname: sys.hostname || "--",
      os: [sys.platform, sys.release, sys.arch].filter(Boolean).join(" ") || "--",
      cpuName: cpu.model || "--",
      battery: null,
      disks: disks
    };
  }

  function mapMonitoringToHomeDynamic(result) {
    if (!result || !result.ok) return { cpuUsage: 0, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: "--" };
    var sys = result.system || {};
    var cpu = result.cpu || {};
    var mem = result.memory || {};
    return {
      cpuUsage: Math.round((Number(cpu.usage) || 0) * 10) / 10,
      memoryUsage: Math.round((Number(mem.usagePercent) || 0) * 10) / 10,
      memUsedGB: Math.round(((mem.used || 0) / 1073741824) * 10) / 10,
      memTotalGB: Math.round(((mem.total || 0) / 1073741824) * 10) / 10,
      uptime: formatUptime(sys.uptime)
    };
  }

  // File upload helper
  function uploadFile(url, file) {
    var formData = new FormData();
    formData.append("file", file);
    return fetch(BASE + url, { method: "POST", body: formData, credentials: "same-origin" })
      .then(function (res) { return res.json(); })
      .catch(function (err) { return { ok: false, message: err.message }; });
  }

  // Download helper
  function downloadBlob(content, filename, type) {
    var blob = new Blob([content], { type: type || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Hidden file input helper
  function pickFile(accept) {
    return new Promise(function (resolve) {
      var input = document.createElement("input");
      input.type = "file";
      input.accept = accept || "";
      input.style.display = "none";
      document.body.appendChild(input);
      input.onchange = function () {
        var file = input.files && input.files[0];
        document.body.removeChild(input);
        resolve(file || null);
      };
      input.oncancel = function () {
        document.body.removeChild(input);
        resolve(null);
      };
      input.click();
    });
  }

  function readFileAsText(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("Failed to read file")); };
      reader.readAsText(file);
    });
  }

  // Ping SSE management
  var pingEventSource = null;
  var pingListeners = [];

  function connectPingSSE(sessionId) {
    if (pingEventSource) {
      try { pingEventSource.close(); } catch {}
    }
    var es = new EventSource(BASE + "/api/nettools/ping/events?sessionId=" + encodeURIComponent(sessionId));
    pingEventSource = es;
    es.onmessage = function (event) {
      try {
        var data = JSON.parse(event.data);
        for (var i = 0; i < pingListeners.length; i++) {
          pingListeners[i](data);
        }
      } catch {}
    };
    es.onerror = function () {
      try { es.close(); } catch {}
      pingEventSource = null;
    };
  }

  // Desktop automation stubs (unsupported in web edition)
  var UNSUPPORTED = { ok: false, platformUnsupported: true, message: "Web 版不支持此功能" };

  window.desktopAutopilot = {
    // Settings
    getSettings: function () { return GET("/api/settings"); },
    setLanguage: function (language) { return PUT("/api/settings/language", { language: language }); },
    setTheme: function (theme) { return PUT("/api/settings/theme", { theme: theme }); },

    // License
    getLicense: function () { return GET("/api/license"); },
    activateLicense: function (key) { return POST("/api/license/activate", { key: key }); },
    removeLicense: function () { return POST("/api/license/remove"); },

    // App info
    getAppInfo: function () { return GET("/api/app/info"); },

    // Logs
    readLogs: function (params) {
      const qs = params ? "?" + Object.entries(params).filter(([,v]) => v != null).map(([k,v]) => k + "=" + encodeURIComponent(v)).join("&") : "";
      return GET("/api/logs" + qs);
    },
    readAccessLogs: function (params) {
      const qs = params ? "?" + Object.entries(params).filter(([,v]) => v != null).map(([k,v]) => k + "=" + encodeURIComponent(v)).join("&") : "";
      return GET("/api/logs/access" + qs);
    },
    clearLogs: function (type) { return POST("/api/logs/clear", { type: type || "server" }); },
    exportLogs: function () {
      return GET("/api/logs").then(function (result) {
        if (result.ok) downloadBlob(result.content || "", "autowin-server.log", "text/plain");
        return result;
      });
    },
    exportAccessLogs: function () {
      return GET("/api/logs/access?lines=10000").then(function (result) {
        if (result.ok && result.entries) {
          const text = result.entries.map(function(e) { return JSON.stringify(e); }).join("\n");
          downloadBlob(text, "autowin-access.log", "application/json");
        }
        return result;
      });
    },

    // Doctor
    runDoctor: function () { return GET("/api/doctor"); },

    // Monitoring
    getMonitoringSystem: function (options) { return GET(monitoringSystemRoute(options)); },
    getMonitoringServices: function () { return GET("/api/monitoring/services"); },

    // NetTools
    startNetToolsPing: function (payload) {
      return POST("/api/nettools/ping", payload).then(function (result) {
        if (result.ok && result.sessionId) connectPingSSE(result.sessionId);
        return result;
      });
    },
    stopNetToolsPing: function (sessionId) {
      if (pingEventSource) { try { pingEventSource.close(); } catch {} pingEventSource = null; }
      return POST("/api/nettools/ping/" + encodeURIComponent(sessionId) + "/stop");
    },
    resolveNetToolsDns: function (payload) { return POST("/api/nettools/dns", payload); },
    scanNetToolsPorts: function (payload) { return POST("/api/nettools/ports", payload); },
    traceNetToolsRoute: function (payload) { return POST("/api/nettools/traceroute", payload); },
    getNetToolsNetworkStats: function () { return GET("/api/nettools/network-stats"); },
    getNetToolsSystemInfo: function () { return GET(monitoringSystemRoute({ lite: true })).then(mapMonitoringToHomeStatic); },
    getNetToolsDynamicInfo: function () { return GET(monitoringSystemRoute({ lite: true })).then(mapMonitoringToHomeDynamic); },
    runNetToolsSpeedTest: function () { return POST("/api/nettools/speedtest"); },
    runNetToolsSmartSpeedTest: function(payload) { return POST("/api/nettools/smart-speedtest", payload || {}); },
    runNetToolsDiagnosis: function() { return GET("/api/nettools/diagnosis"); },
    runNetToolsWhois: function(payload) { return POST("/api/nettools/whois", payload || {}); },
    getNetToolsIpGeo: function (payload) { return POST("/api/nettools/ipgeo", payload); },
    checkPublicPrivateIp: function (payload) { return POST("/api/nettools/public-private-ip", payload || {}); },
    getNetToolsWeather: function () { return GET("/api/nettools/weather"); },
    openNetToolsLink: function (url) { window.open(url, "_blank"); return Promise.resolve({ ok: true }); },

    // Route Manager
    routeGetTable: function () { return GET("/api/route/table").then(function(r) { return r.ok ? r.routes : { error: r.message }; }); },
    routeGetInterfaces: function () { return GET("/api/route/interfaces").then(function(r) { return r.ok ? r.interfaces : { error: r.message }; }); },
    routeTraceRoute: function (targetIP) { return POST("/api/route/trace", { target: targetIP }).then(function(r) { return r.ok ? r.hops : { error: r.message }; }); },
    routeAdd: function (params) { return POST("/api/route/add", params); },
    routeDelete: function (params) { return POST("/api/route/delete", params); },
    routeChange: function (params) { return POST("/api/route/change", params); },
    routeCheckAdmin: function () { return GET("/api/route/check-admin"); },
    routeGetLogs: function (limit) { return GET("/api/route/logs?limit=" + (limit || 100)).then(function(r) { return r.ok ? r.logs : []; }); },
    routeResolveHostname: function (hostname) { return POST("/api/route/resolve-hostname", { hostname: hostname }).then(function(r) { return r.ok ? r.ip : null; }); },

    // API Client
    apiClientSendRequest: function (requestConfig) { return POST("/api/api-client/send", requestConfig); },

    // Proxy Monitor
    proxyGetSystemStatus: function () { return GET("/api/proxy/system-status"); },
    proxyDetectProcesses: function () { return GET("/api/proxy/detect-processes"); },
    proxyDetectPorts: function () { return GET("/api/proxy/detect-ports"); },
    proxyGetProcessInfo: function (pid) { return Promise.resolve({ ok: false, platformUnsupported: true, message: "Web版不支持进程详情查询" }); },
    proxyGetFullReport: function () { return GET("/api/proxy/full-report"); },

    // Proxy capture - not supported in web edition
    proxyStart: function () { return Promise.resolve({ error: "Web版不支持本地代理抓包，请使用桌面版" }); },
    proxyStop: function () { return Promise.resolve({ ok: true }); },
    proxyStatus: function () { return Promise.resolve({ running: false, port: 0, flowCount: 0, mitm: false }); },
    proxyList: function () { return Promise.resolve([]); },
    proxyDetail: function () { return Promise.resolve(null); },
    proxyInject: function () { return Promise.resolve({ error: "Web版不支持系统代理注入" }); },
    proxyRestore: function () { return Promise.resolve({ ok: true }); },
    proxyInjectStatus: function () { return Promise.resolve({ isInjected: false }); },
    proxyCheckStatus: function () { return Promise.resolve({ isInjected: false }); },
    proxySetMitm: function () { return Promise.resolve({ success: false, error: "Web版不支持MITM" }); },

    // CA Manager - not supported in web edition
    caGetInfo: function () { return Promise.resolve({ exists: false, installed: false }); },
    caInstall: function () { return Promise.resolve({ success: false, error: "Web版不支持CA证书安装" }); },
    caUninstall: function () { return Promise.resolve({ success: false, error: "Web版不支持CA证书卸载" }); },
    caCheckInstalled: function () { return Promise.resolve({ installed: false }); },
    caGetCertPath: function () { return Promise.resolve({ path: null }); },

    // Config decrypt
    selectConfigDecryptFile: function () {
      return pickFile(".conf,.cfg,.config,.txt,.xml,.json,.ini,.properties,*/*").then(function (file) {
        if (!file) return { ok: false, canceled: true };
        return uploadFile("/api/config-decrypt/file", file);
      });
    },
    decryptConfigFile: function (fileOrPath) {
      if (fileOrPath && typeof fileOrPath === "object" && fileOrPath instanceof File) {
        return uploadFile("/api/config-decrypt/file", fileOrPath);
      }
      return POST("/api/config-decrypt/file", { path: fileOrPath });
    },
    saveConfigDecryptResult: function (payload) {
      downloadBlob(payload.text || "", "decrypted-config.txt", "text/plain;charset=utf-8");
      return Promise.resolve({ ok: true });
    },
    getPathForFile: function (file) { return file && file.name ? file.name : ""; },

    // Helm
    selectHelmYaml: function () {
      return pickFile(".yaml,.yml").then(function (file) {
        if (!file) return { ok: false, canceled: true };
        return readFileAsText(file).then(function (text) {
          return { ok: true, path: file.name, name: file.name, text: text };
        });
      });
    },
    runHelmCommand: function (payload) { return POST("/api/helm/run", payload); },

    // Browser (external only)
    openExternalBrowser: function (payload) { return POST("/api/browser/external", payload); },

    // Desktop automation - unsupported
    listWindows: function () { return Promise.resolve({ ok: false, platformUnsupported: true, windows: [] }); },
    inspectTarget: function () { return Promise.resolve({ ok: false, platformUnsupported: true, elements: [] }); },
    pickElement: function () { return Promise.resolve({ ok: false, platformUnsupported: true, element: null }); },
    runAction: function () { return Promise.resolve(UNSUPPORTED); },
    generateCode: function () { return Promise.resolve({ ok: true, code: "# Web server edition\n" }); },
    saveScript: function (payload) {
      downloadBlob(payload.code || "", (payload.name || "script") + ".py", "text/x-python");
      return Promise.resolve({ ok: true });
    },
    startRecorder: function () { return Promise.resolve(UNSUPPORTED); },
    stopRecorder: function () { return Promise.resolve({ ok: true }); },

    // Sandbox log - unsupported
    readSandboxLog: function () { return Promise.resolve({ ok: false, platformUnsupported: true, message: "Web 版不支持 Windows 沙箱日志" }); },
    selectSandboxLog: function () { return Promise.resolve({ ok: false, platformUnsupported: true, message: "Web 版不支持 Windows 沙箱日志" }); },

    // Event listeners - polling or SSE based
    onLanguageChanged: function (cb) {
      // No-op: language managed client-side in web edition
      return function () {};
    },
    onThemeChanged: function (cb) {
      return function () {};
    },
    onLicenseChanged: function (cb) {
      window.addEventListener("autowin:license-changed", function (e) { cb(e.detail); });
      return function () {};
    },
    onOpenHelp: function (cb) {
      return function () {};
    },
    onLogsUpdated: function (cb) {
      return function () {};
    },
    onOpenNetTools: function (cb) {
      return function () {};
    },
    onNetToolsPing: function (cb) {
      pingListeners.push(cb);
      return function () {
        var idx = pingListeners.indexOf(cb);
        if (idx >= 0) pingListeners.splice(idx, 1);
      };
    },
    onRecorderEvent: function (cb) { return function () {}; },
    onRecorderLog: function (cb) { return function () {}; },
    onRecorderStopped: function (cb) { return function () {}; }
  };
})();
