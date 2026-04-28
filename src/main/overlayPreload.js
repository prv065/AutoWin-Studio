const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pickerOverlay", {
  pick: (point) => ipcRenderer.send("picker-overlay:pick", point),
  cancel: () => ipcRenderer.send("picker-overlay:cancel"),
  args: process.argv
});
