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
      try { pingEventSource.close(); } catch () {}
    }
    var es = new EventSource(BASE + "/api/nettools/ping/events?sessionId=" + encodeURIComponent(sessionId));
    pingEventSource = es;
    es.onmessage = function (event) {
      try {
        var data = JSON.parse(event.data);
        for (var i = 0; i < pingListeners.length; i++) {
          pingListeners[i](data);
        }
      } catch () {}
    };
    es.onerror = function () {
      try { es.close(); } catch () {}
      pingEventSource = null;
    };
  }

  // Build SSE management
  var buildEventSource = null;
  var buildLogListeners = [];

  function connectBuildSSE(buildId) {
    if (buildEventSource) { try { buildEventSource.close(); } catch () {} }
    var es = new EventSource(BASE + "/api/packager/build/" + encodeURIComponent(buildId) + "/events");
    buildEventSource = es;
    es.onmessage = function (event) {
      try {
        var data = JSON.parse(event.data);
        for (var i = 0; i < buildLogListeners.length; i++) {
          buildLogListeners[i](data);
        }
      } catch () {}
    };
    es.onerror = function () {
      try { es.close(); } catch () {}
      buildEventSource = null;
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
    readLogs: function () { return GET("/api/logs"); },
    clearLogs: function () { return POST("/api/logs/clear"); },
    exportLogs: function () {
      return GET("/api/logs").then(function (result) {
        if (result.ok) downloadBlob(result.content || "", "autowin-server.log", "text/plain");
        return result;
      });
    },

    // Doctor
    runDoctor: function () { return GET("/api/doctor"); },

    // Monitoring
    getMonitoringSystem: function () { return GET("/api/monitoring/system"); },
    getMonitoringServices: function () { return GET("/api/monitoring/services"); },

    // NetTools
    startNetToolsPing: function (payload) {
      return POST("/api/nettools/ping", payload).then(function (result) {
        if (result.ok && result.sessionId) connectPingSSE(result.sessionId);
        return result;
      });
    },
    stopNetToolsPing: function (sessionId) {
      if (pingEventSource) { try { pingEventSource.close(); } catch () {} pingEventSource = null; }
      return POST("/api/nettools/ping/" + encodeURIComponent(sessionId) + "/stop");
    },
    resolveNetToolsDns: function (payload) { return POST("/api/nettools/dns", payload); },
    scanNetToolsPorts: function (payload) { return POST("/api/nettools/ports", payload); },
    traceNetToolsRoute: function (payload) { return POST("/api/nettools/traceroute", payload); },
    getNetToolsNetworkStats: function () { return GET("/api/nettools/network-stats"); },
    runNetToolsSpeedTest: function () { return POST("/api/nettools/speedtest"); },
    getNetToolsIpGeo: function (payload) { return POST("/api/nettools/ipgeo", payload); },
    getNetToolsWeather: function () { return GET("/api/nettools/weather"); },
    openNetToolsLink: function (url) { window.open(url, "_blank"); return Promise.resolve({ ok: true }); },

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

    // Packager
    getPackagerDefaults: function () { return GET("/api/packager/defaults"); },
    getPackagerBranches: function () { return GET("/api/packager/branches"); },
    getPackagerStatus: function () { return GET("/api/packager/status"); },
    startElectronBuild: function (config) {
      return POST("/api/packager/build/electron", config).then(function (result) {
        if (result.ok && result.buildId) connectBuildSSE(result.buildId);
        return result;
      });
    },
    startWebBuild: function (config) {
      return POST("/api/packager/build/web", config).then(function (result) {
        if (result.ok && result.buildId) connectBuildSSE(result.buildId);
        return result;
      });
    },
    cancelBuild: function (buildId) {
      if (buildEventSource) { try { buildEventSource.close(); } catch () {} buildEventSource = null; }
      return POST("/api/packager/build/" + encodeURIComponent(buildId) + "/cancel");
    },
    disconnectBuildSSE: function () {
      if (buildEventSource) { try { buildEventSource.close(); } catch () {} buildEventSource = null; }
    },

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
    onRecorderStopped: function (cb) { return function () {}; },
    onBuildLog: function (cb) {
      buildLogListeners.push(cb);
      return function () {
        var idx = buildLogListeners.indexOf(cb);
        if (idx >= 0) buildLogListeners.splice(idx, 1);
      };
    }
  };
})();
