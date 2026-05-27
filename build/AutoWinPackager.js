const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync, execFileSync } = require("node:child_process");
const { VersionManager } = require("./VersionManager");

const DEFAULT_LINUX_HOMEPAGE = "https://autowin.studio";
const DEFAULT_LINUX_MAINTAINER = "AutoWin Studio <support@autowin.studio>";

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
    this.targets = Array.isArray(options.targets) && options.targets.length ? options.targets : null;
    this.dir = Boolean(options.dir);
    this.skipPython = Boolean(options.skipPython || process.env.AUTOWIN_SKIP_PYTHON);
    this.prepareOnly = Boolean(options.prepareOnly);
    this.refreshPython = Boolean(options.refreshPython || process.env.AUTOWIN_REFRESH_PYTHON);

    // 🆕 双版本支持
    this.targetVersion = options.targetVersion || process.env.AUTOWIN_TARGET_VERSION || null;
    this.versionManager = new VersionManager(this.root);
  }

  normalizedIconPath() {
    const absoluteIcon = path.resolve(this.root, this.icon);
    return path.relative(this.root, absoluteIcon).split(path.sep).join("/");
  }

  isInsideRoot(filePath) {
    const relative = path.relative(this.root, filePath);
    return relative === "" || (relative && !relative.startsWith("..") && !path.isAbsolute(relative));
  }

  stageExternalIcon() {
    const source = path.resolve(this.root, this.icon);
    if (!fs.existsSync(source)) {
      if (path.isAbsolute(this.icon)) throw new Error(`Icon file not found: ${source}`);
      return;
    }

    if (this.isInsideRoot(source)) {
      const relative = path.relative(this.root, source);
      this.icon = relative ? relative.split(path.sep).join("/") : "app-icon.ico";
      return;
    }

    const ext = path.extname(source).toLowerCase();
    if (![".ico", ".png"].includes(ext)) {
      throw new Error("Icon file must be .ico or .png");
    }
    const stats = fs.statSync(source);
    const hash = crypto
      .createHash("sha1")
      .update(`${path.resolve(source).toLowerCase()}:${stats.size}:${stats.mtimeMs}`)
      .digest("hex")
      .slice(0, 10);
    const safeName = path.basename(source).replace(/[^a-zA-Z0-9._-]/g, "_") || `icon${ext}`;
    const relativeDest = path.join("build", "custom-icons", `${hash}-${safeName}`);
    const dest = path.resolve(this.root, relativeDest);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(source, dest);
    this.icon = relativeDest.split(path.sep).join("/");
  }

  run() {
    console.log(`[AutoWinPackager] Starting packaging process...`);
    console.log(`[AutoWinPackager] Target version: ${this.targetVersion || 'default (latest)'}`);

    // 如果指定了目标版本，使用版本管理系统
    if (this.targetVersion && this.targetVersion !== "default") {
      return this.runWithVersion();
    }

    // 原有逻辑（向后兼容）
    this.ensureIcon();
    if (!this.skipPython) this.prepareEmbeddedPython();
    if (this.prepareOnly) return;
    this.withPackageConfig(() => this.runBuilder());
  }

  // 🆕 基于版本的打包流程
  async runWithVersion() {
    try {
      const versionConfig = this.versionManager.loadVersion(this.targetVersion);
      if (!versionConfig) {
        throw new Error(`Version not found: ${this.targetVersion}`);
      }

      console.log(`[AutoWinPackager] Loaded version: ${versionConfig.version} (${versionConfig.codeName})`);

      // 验证版本完整性
      const validation = this.versionManager.validateVersion(versionConfig);
      if (!validation.valid) {
        throw new Error(`Version validation failed:\n${validation.errors.join("\n")}`);
      }

      if (validation.warnings.length > 0) {
        console.warn("[AutoWinPackager] Warnings:", validation.warnings.join("\n"));
      }

      // 应用版本配置
      this.applyVersionConfig(versionConfig);

      // 执行打包
      this.ensureIcon();
      if (!this.skipPython) this.prepareEmbeddedPython();
      if (this.prepareOnly) return;

      this.withPackageConfig(() => {
        // 覆盖package.json为版本特定配置
        const versionOverride = this.versionManager.generatePackageOverride(
          versionConfig,
          JSON.parse(fs.readFileSync(this.packagePath, "utf8"))
        );

        fs.writeFileSync(this.packagePath, `${JSON.stringify(versionOverride, null, 2)}\n`, "utf8");
        try {
          this.runBuilder();
        } finally {
          // 恢复原始package.json（如果需要）
        }
      });

      console.log(`[AutoWinPackager] ✅ Version ${versionConfig.version} packaged successfully!`);
    } catch (error) {
      console.error(`[AutoWinPackager] ❌ Failed to package version ${this.targetVersion}:`, error.message);
      throw error;
    }
  }

  // 🆕 应用版本特定配置
  applyVersionConfig(versionConfig) {
    if (versionConfig.buildConfig) {
      const bc = versionConfig.buildConfig;

      if (bc.productName && !this.productName) {
        this.productName = bc.productName;
      }

      if (bc.appId && !this.appId) {
        this.appId = bc.appId;
      }

      if (bc.outputSubdir && this.output === "release") {
        this.output = `release/${bc.outputSubdir}`;
      }

      if (versionConfig.version && !this.version) {
        this.version = versionConfig.version;
      }
    }
  }

  ensureIcon() {
    this.stageExternalIcon();
    const iconPath = path.resolve(this.root, this.icon);
    if (!fs.existsSync(iconPath)) {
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
    this.syncBuildIcon();
  }

  syncBuildIcon() {
    const source = path.resolve(this.root, this.icon);
    const buildIcon = path.join(this.root, "build", path.basename(source));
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
          const src = path.join(source, name);
          if (fs.existsSync(src)) {
            this.copyTree(src, path.join(target, name));
          } else {
            console.warn(`Optional Python package artifact not found: ${item}`);
          }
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
    const iconPath = this.normalizedIconPath();
    const builderIcon = this.iconForBuilder();
    pkg.build.files = [...new Set([...(pkg.build.files || []), iconPath, builderIcon])];
    pkg.build.extraResources = [...(pkg.build.extraResources || []).filter((item) => item?.to !== "icon.ico" && item?.to !== "icon.png"), { from: iconPath, to: "icon.ico" }];
    if (this.platform === "linux" && builderIcon !== iconPath) {
      pkg.build.extraResources.push({ from: builderIcon, to: "icon.png" });
    }
    pkg.build.win = {
      ...(pkg.build.win || {}),
      icon: this.iconForBuilder(),
      signAndEditExecutable: false,
      target: this.platform === "win" && this.targets ? this.targets : (pkg.build.win?.target || ["nsis", "portable"])
    };
    pkg.build.linux = {
      ...(pkg.build.linux || {}),
      icon: this.iconForBuilder(),
      category: "Utility",
      target: this.platform === "linux" && this.targets ? this.targets : (pkg.build.linux?.target || ["AppImage", "deb"])
    };
    this.ensureLinuxPackageMetadata(pkg);
    pkg.build.nsis = {
      ...(pkg.build.nsis || {}),
      artifactName: "${productName}-${version}-${arch}-setup.${ext}"
    };
    pkg.build.portable = {
      ...(pkg.build.portable || {}),
      artifactName: "${productName}-${version}-${arch}-portable.${ext}",
      requestExecutionLevel: "user"
    };
    fs.writeFileSync(this.packagePath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
    try {
      callback();
    } finally {
      fs.writeFileSync(this.packagePath, original, "utf8");
    }
  }

  cleanOldOutput() {
    const outputDir = path.resolve(this.root, this.output);
    if (!fs.existsSync(outputDir)) return;

    const patterns = this.platform === "linux"
      ? [
          /\.AppImage$/i,
          /\.deb$/i
        ]
      : [
          /-portable\.exe$/i,
          /-setup\.exe$/i,
          /-setup\.exe\.blockmap$/i,
          /-portable\.zip$/i
        ];

    let cleaned = 0;
    for (const entry of fs.readdirSync(outputDir)) {
      const fullPath = path.join(outputDir, entry);
      if (!fs.statSync(fullPath).isFile()) continue;
      if (patterns.some((p) => p.test(entry))) {
        try {
          fs.unlinkSync(fullPath);
          console.log(`  Cleaned: ${entry}`);
          cleaned++;
        } catch (e) {
          console.warn(`  ⚠ Cannot delete ${entry} (locked by another process): ${e.message}`);
        }
      }
    }
    if (cleaned > 0) {
      console.log(`[AutoWinPackager] Cleaned ${cleaned} old output file(s) to avoid virus scanner lock.`);
    }
  }

  runBuilder() {
    this.cleanOldOutput();
    const args = ["electron-builder"];
    args.push(this.platform === "linux" ? "--linux" : "--win");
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

  ensureLinuxPackageMetadata(pkg) {
    if (this.platform !== "linux") return;
    pkg.homepage = pkg.homepage || process.env.AUTOWIN_HOMEPAGE || DEFAULT_LINUX_HOMEPAGE;
    pkg.build = pkg.build || {};
    pkg.build.linux = {
      ...(pkg.build.linux || {}),
      maintainer: pkg.build.linux?.maintainer || process.env.AUTOWIN_LINUX_MAINTAINER || DEFAULT_LINUX_MAINTAINER
    };
  }

  iconForBuilder() {
    const base = path.basename(path.resolve(this.root, this.icon));
    if (this.platform === "linux" && base.toLowerCase().endsWith(".ico")) {
      const pngName = base.replace(/\.ico$/i, ".png");
      const pngPath = path.resolve(this.root, pngName);
      if (fs.existsSync(pngPath)) {
        return pngName;
      }
    }
    return base;
  }
}

module.exports = { AutoWinPackager };
