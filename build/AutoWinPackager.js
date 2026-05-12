const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync, execFileSync } = require("node:child_process");

class AutoWinPackager {
  constructor(options = {}) {
    this.root = options.root || path.join(__dirname, "..");
    this.packagePath = path.join(this.root, "package.json");
    this.requirementsPath = path.join(this.root, "requirements.txt");
    this.vendorPython = options.vendorPython || path.join(this.root, "vendor", "python");
    this.productName = options.productName || process.env.AUTOWIN_PRODUCT_NAME || "AutoWin Studio";
    this.appId = options.appId || process.env.AUTOWIN_APP_ID || "com.autowin.studio";
    this.version = options.version || process.env.AUTOWIN_VERSION || null;
    this.icon = options.icon || process.env.AUTOWIN_ICON || "app-icon.ico";
    this.output = options.output || process.env.AUTOWIN_OUTPUT || "release";
    this.platform = options.platform || process.env.AUTOWIN_PLATFORM || (process.platform === "linux" ? "linux" : "win");
    this.targets = this.normalizeTargets(options.targets || process.env.AUTOWIN_TARGETS);
    this.dir = Boolean(options.dir);
    this.skipPython = Boolean(options.skipPython || process.env.AUTOWIN_SKIP_PYTHON || this.platform === "linux");
    this.prepareOnly = Boolean(options.prepareOnly);
    this.refreshPython = Boolean(options.refreshPython || process.env.AUTOWIN_REFRESH_PYTHON);
  }

  run() {
    this.ensureIcon();
    if (!this.skipPython) this.prepareEmbeddedPython();
    if (this.prepareOnly) return;
    this.withPackageConfig(() => this.runBuilder());
  }

  ensureIcon() {
    const iconPath = path.resolve(this.root, this.icon);
    if (!fs.existsSync(iconPath) && this.platform !== "linux") {
      fs.mkdirSync(path.dirname(iconPath), { recursive: true });
      const script = path.join(__dirname, "generate_icon.py");
      const result = spawnSync("python", [script, "--out", iconPath], {
        cwd: this.root,
        stdio: "inherit"
      });
      if (result.status !== 0) {
        throw new Error(`Failed to generate icon at ${iconPath}`);
      }
    }
    if (fs.existsSync(iconPath)) this.syncBuildIcon();
  }

  syncBuildIcon() {
    const source = path.resolve(this.root, this.icon);
    const buildIcon = path.join(this.root, "build", path.basename(this.icon));
    fs.mkdirSync(path.dirname(buildIcon), { recursive: true });
    if (path.resolve(source).toLowerCase() !== path.resolve(buildIcon).toLowerCase()) {
      fs.copyFileSync(source, buildIcon);
    }
  }

  prepareEmbeddedPython() {
    const info = this.getPythonInfo();
    const marker = this.runtimeMarker(info);
    const markerPath = path.join(this.vendorPython, ".autowin-runtime.json");
    if (!this.refreshPython && fs.existsSync(markerPath)) {
      try {
        const current = JSON.parse(fs.readFileSync(markerPath, "utf8"));
        if (current.marker === marker && fs.existsSync(path.join(this.vendorPython, "python.exe"))) {
          console.log("Embedded Python runtime is up to date.");
          return;
        }
      } catch {
        // Rebuild malformed runtime metadata.
      }
    }

    console.log(`Preparing embedded Python runtime from ${info.basePrefix}`);
    fs.rmSync(this.vendorPython, { recursive: true, force: true });
    fs.mkdirSync(this.vendorPython, { recursive: true });
    this.copyPythonRuntime(info.basePrefix, this.vendorPython);
    fs.writeFileSync(
      markerPath,
      JSON.stringify(
        {
          marker,
          source: info.basePrefix,
          executable: info.executable,
          version: info.version
        },
        null,
        2
      ),
      "utf8"
    );
  }

  getPythonInfo() {
    const code = [
      "import json, sys",
      "print(json.dumps({'executable': sys.executable, 'basePrefix': sys.base_prefix, 'version': sys.version}))"
    ].join("; ");
    const output = execFileSync("python", ["-c", code], {
      cwd: this.root,
      encoding: "utf8"
    });
    return JSON.parse(output);
  }

  runtimeMarker(info) {
    const hash = crypto.createHash("sha256");
    hash.update(info.basePrefix);
    hash.update(info.version);
    if (fs.existsSync(this.requirementsPath)) {
      hash.update(fs.readFileSync(this.requirementsPath));
    }
    return hash.digest("hex");
  }

  copyPythonRuntime(source, target) {
    const rootItems = [
      "DLLs",
      "Lib",
      "LICENSE.txt",
      "python.exe",
      "python3.dll",
      "python312.dll",
      "pythonw.exe",
      "vcruntime140.dll",
      "vcruntime140_1.dll"
    ];
    for (const item of rootItems) {
      const src = path.join(source, item);
      if (fs.existsSync(src)) {
        this.copyTree(src, path.join(target, item), {
          skipSitePackages: item === "Lib"
        });
      }
    }
    this.copyRequiredSitePackages(path.join(source, "Lib", "site-packages"), path.join(target, "Lib", "site-packages"));
  }

  copyRequiredSitePackages(source, target) {
    fs.mkdirSync(target, { recursive: true });
    const required = [
      "comtypes",
      "comtypes-1.4.16.dist-info",
      "pynput",
      "pynput-1.8.1.dist-info",
      "PIL",
      "pillow-*.dist-info",
      "pyperclip",
      "pyperclip-1.11.0.dist-info",
      "Pythonwin",
      "pywin32-311.dist-info",
      "pywin32_system32",
      "pywinauto",
      "pywinauto-0.6.9.dist-info",
      "six-1.17.0.dist-info",
      "uiautomation",
      "uiautomation-2.0.29.dist-info",
      "win32",
      "win32com",
      "win32comext",
      "pythoncom.py",
      "pywin32.pth",
      "pywin32.version.txt",
      "six.py"
    ];
    for (const item of required) {
      const matches = item.includes("*") ? this.globNames(source, item) : [item];
      if (matches.length) {
        for (const name of matches) {
          this.copyTree(path.join(source, name), path.join(target, name));
        }
      } else {
        console.warn(`Optional Python package artifact not found: ${item}`);
      }
    }
  }

  globNames(root, pattern) {
    if (!fs.existsSync(root)) return [];
    const regex = new RegExp(`^${pattern.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`, "i");
    return fs.readdirSync(root).filter((name) => regex.test(name));
  }

  copyTree(source, target, options = {}) {
    const skipNames = new Set([
      "__pycache__",
      "test",
      "tests",
      "idlelib",
      "ensurepip",
      "Doc",
      "docs",
      ".git"
    ]);
    const skipExt = new Set([".pyc", ".pyo", ".pdb"]);
    const walk = (src, dst) => {
      const stats = fs.statSync(src);
      const name = path.basename(src);
      if (skipNames.has(name)) return;
      if (options.skipSitePackages && name === "site-packages") return;
      if (stats.isDirectory()) {
        fs.mkdirSync(dst, { recursive: true });
        for (const entry of fs.readdirSync(src)) {
          walk(path.join(src, entry), path.join(dst, entry));
        }
        return;
      }
      if (skipExt.has(path.extname(name).toLowerCase())) return;
      fs.copyFileSync(src, dst);
    };
    walk(source, target);
  }

  withPackageConfig(callback) {
    const original = fs.readFileSync(this.packagePath, "utf8");
    const pkg = JSON.parse(original);
    pkg.name = this.toPackageName(this.productName);
    pkg.productName = this.productName;
    if (this.version) pkg.version = this.version;
    pkg.build = pkg.build || {};
    pkg.build.appId = this.appId;
    pkg.build.productName = this.productName;
    pkg.build.directories = { ...(pkg.build.directories || {}), output: this.output, buildResources: "build" };
    pkg.build.files = [...new Set([...(pkg.build.files || []), this.icon])];
    pkg.build.extraResources = [...(pkg.build.extraResources || []).filter((item) => item?.to !== "icon.ico"), { from: this.icon, to: "icon.ico" }];
    const winTargets = this.platform === "win" && this.targets.length ? this.targets : pkg.build.win?.target;
    pkg.build.win = { ...(pkg.build.win || {}), icon: this.iconForBuilder(), signAndEditExecutable: false };
    if (winTargets?.length) pkg.build.win.target = winTargets;
    pkg.build.nsis = {
      ...(pkg.build.nsis || {}),
      artifactName: "${productName}-${version}-${arch}-setup.${ext}"
    };
    pkg.build.portable = {
      ...(pkg.build.portable || {}),
      artifactName: "${productName}-${version}-${arch}-portable.${ext}"
    };
    if (this.platform === "linux") {
      const linuxIcon = this.linuxIconPath();
      const linuxTargets = this.targets.length ? this.targets : ["AppImage", "deb"];
      pkg.build.files = [...new Set([...(pkg.build.files || []).filter((item) => !String(item).startsWith("vendor/")), linuxIcon])];
      pkg.build.extraResources = [
        ...(pkg.build.extraResources || []).filter((item) => item?.to !== "icon.png"),
        { from: linuxIcon, to: "icon.png" }
      ];
      pkg.build.linux = {
        ...(pkg.build.linux || {}),
        target: linuxTargets,
        category: "Utility",
        icon: linuxIcon,
        artifactName: "${productName}-${version}-${arch}.${ext}"
      };
    }
    fs.writeFileSync(this.packagePath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
    try {
      callback();
    } finally {
      fs.writeFileSync(this.packagePath, original, "utf8");
    }
  }

  runBuilder() {
    const args = ["electron-builder"];
    if (this.platform === "linux") args.push("--linux");
    else if (this.platform === "win") args.push("--win");
    if (this.dir) args.push("--dir");
    const env = {
      ...process.env,
      ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://npmmirror.com/mirrors/electron/",
      ELECTRON_BUILDER_BINARIES_MIRROR:
        process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://npmmirror.com/mirrors/electron-builder-binaries/"
    };
    const result = spawnSync("npx", args, {
      cwd: this.root,
      env,
      stdio: "inherit",
      shell: process.platform === "win32"
    });
    if (result.status !== 0) {
      throw new Error(`electron-builder failed with code ${result.status}`);
    }
  }

  toPackageName(value) {
    const name = String(value)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return name || "autowin-studio";
  }

  iconForBuilder() {
    return path.basename(this.icon);
  }

  linuxIconPath() {
    const configuredIcon = path.resolve(this.root, this.icon);
    if (path.extname(this.icon).toLowerCase() === ".png" && fs.existsSync(configuredIcon)) {
      return this.icon;
    }
    const candidates = [
      "logo-redesign/app-icon-box-only-light-hollow-v2-512.png",
      "logo-redesign/app-icon-box-only-light-hollow-v2-256.png"
    ];
    return candidates.find((candidate) => fs.existsSync(path.join(this.root, candidate))) || this.icon;
  }

  normalizeTargets(value) {
    if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
    if (typeof value === "string") return value.split(",").map((item) => item.trim()).filter(Boolean);
    return [];
  }
}

module.exports = { AutoWinPackager };
