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
  saveScript: (payload) => ipcRenderer.invoke("project:saveScript", payload),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setLanguage: (language) => ipcRenderer.invoke("language:set", language),
  startRecorder: (target) => ipcRenderer.invoke("recorder:start", target),
  stopRecorder: () => ipcRenderer.invoke("recorder:stop"),
  onLanguageChanged: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("language:changed", listener);
    return () => ipcRenderer.removeListener("language:changed", listener);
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
