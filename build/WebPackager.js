const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

class WebPackager {
  constructor(options = {}) {
    this.rootDir = path.resolve(options.rootDir || path.resolve(__dirname, ".."));
    this.outputDir = this.resolveOutputDir(options.output || process.env.AUTOWIN_OUTPUT || "release");
    this.version = options.version || this.readVersion();
    this.productName = options.productName || "autowin-studio-server";
  }

  resolveOutputDir(output) {
    const raw = typeof output === "string" ? output.trim() : "";
    return path.resolve(this.rootDir, raw || "release");
  }

  sanitizeName(value) {
    const name = String(value || "")
      .trim()
      .replace(/[\\/:*?"<>|]/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
    return name || "autowin-studio-server";
  }

  readVersion() {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(this.rootDir, "package.json"), "utf8"));
      return pkg.version || "1.2.1";
    } catch {
      return "1.2.1";
    }
  }

  package() {
    const archiveProductName = this.sanitizeName(this.productName);
    const archiveName = `${archiveProductName}-${this.version}-linux-x64`;
    const stagingRoot = path.join(this.outputDir, "staging");
    const stagingDir = path.join(stagingRoot, archiveName);

    console.log(`[WebPackager] Packaging ${archiveName}`);
    console.log(`[WebPackager] Output directory: ${this.outputDir}`);

    if (fs.existsSync(stagingDir)) fs.rmSync(stagingDir, { recursive: true, force: true });
    fs.mkdirSync(stagingDir, { recursive: true });

    this.copyDir(path.join(this.rootDir, "src", "server"), path.join(stagingDir, "src", "server"));
    this.copyDir(path.join(this.rootDir, "src", "renderer"), path.join(stagingDir, "src", "renderer"));
    this.copyDir(path.join(this.rootDir, "src", "shared"), path.join(stagingDir, "src", "shared"));
    this.copyFile(path.join(this.rootDir, "src", "main", "nettools.js"), path.join(stagingDir, "src", "main", "nettools.js"));
    this.copyDir(path.join(this.rootDir, "src", "v1.2"), path.join(stagingDir, "src", "v1.2"));
    this.copyDir(path.join(this.rootDir, "deploy"), path.join(stagingDir, "deploy"));

    const faviconCandidates = [
      path.join(this.rootDir, "logo-redesign", "app-icon-box-only-light-hollow-v2-32.png"),
      path.join(this.rootDir, "logo-redesign", "app-icon-box-only-light-hollow-v2-48.png"),
    ];
    for (const fp of faviconCandidates) {
      if (fs.existsSync(fp)) {
        this.copyFile(fp, path.join(stagingDir, "src", "renderer", "favicon.ico"));
        break;
      }
    }

    const serverPkg = {
      name: this.sanitizeName(this.productName).toLowerCase(),
      version: this.version,
      description: "AutoWin Studio Web Server Edition",
      main: "src/server/server.js",
      author: { name: "AutoWin Studio", email: "support@autowin.studio" },
      license: "MIT",
      dependencies: {
        express: "^4.21.0",
        cors: "^2.8.5",
        "cookie-parser": "^1.4.7",
        multer: "^1.4.5-lts.1"
      }
    };
    fs.writeFileSync(path.join(stagingDir, "package.json"), JSON.stringify(serverPkg, null, 2), "utf8");

    const buildTime = new Date().toISOString();
    const versionContent = [
      `version=${this.version}`,
      `buildTime=${buildTime}`,
      "platform=linux-x64",
      `node=${process.version}`,
      `productName=${this.productName}`
    ].join("\n") + "\n";
    fs.writeFileSync(path.join(stagingDir, "version.txt"), versionContent, "utf8");
    console.log(`[WebPackager] version.txt written: ${this.version} @ ${buildTime}`);

    console.log("[WebPackager] Installing production dependencies...");
    try {
      execSync("npm install --omit=dev --omit=optional", { cwd: stagingDir, stdio: "pipe" });
    } catch {
      console.warn("[WebPackager] npm install failed, dependencies can be installed during deploy.");
    }

    console.log("[WebPackager] Creating tar.gz archive...");
    fs.mkdirSync(this.outputDir, { recursive: true });
    const archivePath = path.join(this.outputDir, `${archiveName}.tar.gz`);

    try {
      execSync(`tar -czf "${archivePath}" -C "${stagingRoot}" "${archiveName}"`, { stdio: "pipe" });
    } catch (err) {
      throw new Error(`Failed to create tar.gz: ${err.message}`);
    } finally {
      if (fs.existsSync(stagingDir)) fs.rmSync(stagingDir, { recursive: true, force: true });
      try { fs.rmdirSync(stagingRoot); } catch {}
    }

    const sizeMB = (fs.statSync(archivePath).size / 1024 / 1024).toFixed(1);
    console.log(`[WebPackager] Archive created: ${archivePath} (${sizeMB} MB)`);
    console.log("[WebPackager] Done!");
  }

  copyDir(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      if (entry.isDirectory()) this.copyDir(srcPath, destPath);
      else fs.copyFileSync(srcPath, destPath);
    }
  }

  copyFile(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

module.exports = WebPackager;
module.exports.WebPackager = WebPackager;
