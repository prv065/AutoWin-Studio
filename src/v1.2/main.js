const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("node:path");

const ROOT = path.join(__dirname, "..", "..");

const { registerNetToolsHandlers } = require(path.join(ROOT, "src", "main", "nettools"));

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    },
    icon: path.join(ROOT, "app-icon.ico"),
    show: false
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.loadFile(path.join(ROOT, "src", "renderer", "index.html"));

  return mainWindow;
}

app.whenReady().then(() => {
  createWindow();

  registerNetToolsHandlers({ ipcMain, shell, getMainWindow: () => mainWindow });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});