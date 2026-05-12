const path = require("node:path");
const { spawn } = require("node:child_process");

const electronPath = require("electron");
const appPath = path.join(__dirname, "packager-gui-app");
const env = { ...process.env };

delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronPath, [appPath], {
  cwd: path.join(__dirname, ".."),
  env,
  stdio: "inherit",
  windowsHide: false
});

child.on("close", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code || 0);
});

child.on("error", (err) => {
  console.error(err.message);
  process.exit(1);
});
