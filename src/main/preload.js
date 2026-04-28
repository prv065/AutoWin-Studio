const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopAutopilot", {
  listWindows: () => ipcRenderer.invoke("windows:list"),
  inspectTarget: (target) => ipcRenderer.invoke("target:inspect", target),
  pickElement: (target) => ipcRenderer.invoke("target:pickElement", target),
  runAction: (action) => ipcRenderer.invoke("action:run", action),
  generateCode: (payload) => ipcRenderer.invoke("code:generate", payload),
  runDoctor: () => ipcRenderer.invoke("doctor:run"),
  readLogs: () => ipcRenderer.invoke("logs:read"),
  clearLogs: () => ipcRenderer.invoke("logs:clear"),
  exportLogs: () => ipcRenderer.invoke("logs:export"),
  readSandboxLog: (path) => ipcRenderer.invoke("sandboxLog:read", path),
  selectSandboxLog: () => ipcRenderer.invoke("sandboxLog:select"),
  saveScript: (payload) => ipcRenderer.invoke("project:saveScript", payload),
  getAppInfo: () => ipcRenderer.invoke("app:info"),
  openExternalBrowser: (payload) => ipcRenderer.invoke("browser:openExternal", payload),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setLanguage: (language) => ipcRenderer.invoke("language:set", language),
  setTheme: (theme) => ipcRenderer.invoke("settings:setTheme", theme),
  getLicense: () => ipcRenderer.invoke("license:get"),
  activateLicense: (key) => ipcRenderer.invoke("license:activate", key),
  startRecorder: (target) => ipcRenderer.invoke("recorder:start", target),
  stopRecorder: () => ipcRenderer.invoke("recorder:stop"),
  onLanguageChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("language:changed", listener);
    return () => ipcRenderer.removeListener("language:changed", listener);
  },
  onThemeChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("theme:changed", listener);
    return () => ipcRenderer.removeListener("theme:changed", listener);
  },
  onLicenseChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("license:changed", listener);
    return () => ipcRenderer.removeListener("license:changed", listener);
  },
  onOpenHelp: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("help:open", listener);
    return () => ipcRenderer.removeListener("help:open", listener);
  },
  onLogsUpdated: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("logs:updated", listener);
    return () => ipcRenderer.removeListener("logs:updated", listener);
  },
  onRecorderEvent: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("recorder:event", listener);
    return () => ipcRenderer.removeListener("recorder:event", listener);
  },
  onRecorderLog: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("recorder:log", listener);
    return () => ipcRenderer.removeListener("recorder:log", listener);
  },
  onRecorderStopped: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("recorder:stopped", listener);
    return () => ipcRenderer.removeListener("recorder:stopped", listener);
  }
});
