const { AutoWinPackager } = require("./AutoWinPackager");
const readline = require("node:readline");
const { execSync } = require("node:child_process");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function getBranches() {
  try {
    const output = execSync("git branch --list", { cwd: ROOT, encoding: "utf8" });
    return output
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => line.replace(/^\*?\s+/, "").trim());
  } catch {
    return ["main"];
  }
}

function getCurrentBranch() {
  try {
    const output = execSync("git branch --show-current", { cwd: ROOT, encoding: "utf8" });
    return output.trim() || "main";
  } catch {
    return "main";
  }
}

function hasUncommittedChanges() {
  try {
    const output = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" });
    return output.trim().length > 0;
  } catch {
    return false;
  }
}

function getDefaultPlatform() {
  if (process.platform === "linux") return "linux";
  return "win";
}

function ask(question, defaultValue, validator) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });
    
    const defaultText = defaultValue !== undefined && defaultValue !== "" 
      ? ` (default: ${defaultValue})` 
      : "";
    
    rl.question(`${question}${defaultText}: `, (answer) => {
      rl.close();
      const value = answer.trim() || defaultValue;
      if (validator) {
        const result = validator(value);
        if (result !== true) {
          console.log(`  ${result}`);
          resolve(ask(question, defaultValue, validator));
          return;
        }
      }
      resolve(value);
    });
  });
}

function askBool(question, defaultValue) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });
    
    const defaultText = defaultValue ? " (default: Y)" : " (default: N)";
    
    rl.question(`${question}${defaultText} [Y/n]: `, (answer) => {
      rl.close();
      const trimmed = answer.trim().toLowerCase();
      if (trimmed === "" || trimmed === "y" || trimmed === "yes") {
        resolve(true);
      } else if (trimmed === "n" || trimmed === "no") {
        resolve(false);
      } else {
        console.log("  Please enter Y or N");
        resolve(askBool(question, defaultValue));
      }
    });
  });
}

function askSelect(question, options, defaultValue) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true
    });
    
    console.log(`\n${question}:`);
    options.forEach((opt, index) => {
      const isDefault = opt.value === defaultValue;
      console.log(`  ${index + 1}. ${opt.label}${isDefault ? " (default)" : ""}`);
    });
    
    rl.question(`Select [1-${options.length}]: `, (answer) => {
      rl.close();
      const idx = parseInt(answer.trim());
      if (idx >= 1 && idx <= options.length) {
        resolve(options[idx - 1].value);
      } else if (answer.trim() === "") {
        resolve(defaultValue);
      } else {
        console.log("  Invalid selection");
        resolve(askSelect(question, options, defaultValue));
      }
    });
  });
}

async function main() {
  console.log("=".repeat(60));
  console.log("    AutoWin Studio Interactive Packager");
  console.log("=".repeat(60));
  console.log();

  const branches = getBranches();
  const currentBranch = getCurrentBranch();
  const hasChanges = hasUncommittedChanges();

  const options = {};

  console.log("[Basic Information]");
  options.productName = await ask("Product Name", "AutoWin Studio");
  options.appId = await ask("App ID", "com.autowin.studio");
  
  const platform = await askSelect("Target Platform", [
    { value: "win", label: "Windows (setup.exe / portable.exe)" },
    { value: "linux", label: "Linux / Ubuntu (AppImage / deb)" },
    { value: "web", label: "Web Server (tar.gz)" }
  ], getDefaultPlatform());
  options.platform = platform;
  
  options.version = await ask("Version", "1.1.1", (value) => {
    if (!/^\d+\.\d+\.\d+$/.test(value)) {
      return "Invalid version format. Use x.y.z (e.g. 1.1.1)";
    }
    return true;
  });

  if (branches.length > 1) {
    const branchOptions = branches.map(b => ({
      value: b,
      label: b === currentBranch ? `${b} (current)` : b
    }));
    options.branch = await askSelect("Source Branch", branchOptions, currentBranch);
    
    if (hasChanges && options.branch !== currentBranch) {
      console.log();
      console.log("WARNING: Uncommitted changes detected. Please commit before switching branches!");
      console.log("         Keeping current branch:", currentBranch);
      options.branch = currentBranch;
    }
  }

  console.log();
  console.log("[Output Configuration]");
  options.output = await ask("Output Directory", "release");

  if (platform === "win") {
    options.outputSetup = await askBool("Output Setup Package (setup.exe)", true);
    options.outputPortable = await askBool("Output Portable Package (portable.exe)", true);
  } else if (platform === "linux") {
    options.outputSetup = await askBool("Output AppImage", true);
    options.outputPortable = await askBool("Output Debian Package", true);
  } else {
    options.outputSetup = true;
    options.outputPortable = false;
  }

  console.log();
  console.log("[Advanced Options]");
  
  if (platform !== "web") {
    options.skipPython = await askBool("Skip Python Runtime Preparation", false);
    if (!options.skipPython) {
      options.refreshPython = await askBool("Force Refresh Python Runtime", false);
    } else {
      options.refreshPython = false;
    }
  } else {
    options.skipPython = true;
    options.refreshPython = false;
  }

  console.log();
  console.log("=".repeat(60));
  console.log("Packaging Configuration Preview:");
  console.log("=".repeat(60));
  console.log(`  Product Name:     ${options.productName}`);
  console.log(`  App ID:           ${options.appId}`);
  console.log(`  Target Platform:  ${options.platform}`);
  console.log(`  Version:          ${options.version}`);
  if (options.branch) console.log(`  Source Branch:    ${options.branch}`);
  console.log(`  Output Directory: ${options.output}`);
  console.log(`  Output Setup:     ${options.outputSetup ? "Yes" : "No"}`);
  console.log(`  Output Portable:  ${options.outputPortable ? "Yes" : "No"}`);
  if (platform !== "web") {
    console.log(`  Skip Python:      ${options.skipPython ? "Yes" : "No"}`);
    console.log(`  Refresh Python:   ${options.refreshPython ? "Yes" : "No"}`);
  }
  console.log("=".repeat(60));

  const confirm = await askBool("Confirm to start packaging", true);
  if (!confirm) {
    console.log("Packaging cancelled");
    process.exit(0);
  }

  console.log();
  console.log("🚀 Starting packaging...");
  console.log();

  const targets = [];
  if (options.outputSetup) {
    targets.push(platform === "win" ? "nsis" : platform === "linux" ? "appImage" : "web");
  }
  if (options.outputPortable) {
    targets.push(platform === "win" ? "portable" : "deb");
  }

  const packagerOptions = {
    productName: options.productName,
    appId: options.appId,
    platform: platform,
    version: options.version,
    branch: options.branch,
    output: options.output,
    targets,
    skipPython: options.skipPython,
    refreshPython: options.refreshPython
  };

  try {
    await new AutoWinPackager(packagerOptions).run();
    console.log();
    console.log("✅ Packaging completed successfully!");
  } catch (err) {
    console.error();
    console.error("❌ Packaging failed:", err.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
