const fs = require("node:fs");
const path = require("node:path");

class VersionManager {
  constructor(rootPath) {
    this.rootPath = rootPath;
    this.versionsDir = path.join(rootPath, "versions");
    this.currentVersionPath = path.join(this.versionsDir, "current-version.json");
    this.ensureVersionsDir();
  }

  ensureVersionsDir() {
    if (!fs.existsSync(this.versionsDir)) {
      fs.mkdirSync(this.versionsDir, { recursive: true });
    }
  }

  listVersions() {
    const versions = [];
    try {
      const files = fs.readdirSync(this.versionsDir)
        .filter(file => file.startsWith("v") && file.endsWith(".json") && file !== "current-version.json");

      for (const file of files) {
        const versionId = file.replace(".json", "");
        const config = this.loadVersion(versionId);
        if (config) {
          versions.push({
            id: versionId,
            version: config.version,
            codeName: config.codeName,
            status: config.status || "unknown",
            releaseDate: config.releaseDate,
            featureCount: (config.features || []).length
          });
        }
      }

      versions.sort((a, b) => {
        const verA = a.version.split(".").map(Number);
        const verB = b.version.split(".").map(Number);
        for (let i = 0; i < Math.max(verA.length, verB.length); i++) {
          const numA = verA[i] || 0;
          const numB = verB[i] || 0;
          if (numA !== numB) return numB - numA;
        }
        return 0;
      });
    } catch (error) {
      console.error("[VersionManager] Failed to list versions:", error.message);
    }
    return versions;
  }

  loadVersion(versionId) {
    const configPath = path.join(this.versionsDir, `${versionId}.json`);
    try {
      if (!fs.existsSync(configPath)) {
        console.error(`[VersionManager] Version config not found: ${configPath}`);
        return null;
      }

      const content = fs.readFileSync(configPath, "utf8");
      const config = JSON.parse(content);

      this.validateConfig(config);
      return config;
    } catch (error) {
      console.error(`[VersionManager] Failed to load version ${versionId}:`, error.message);
      return null;
    }
  }

  getCurrentVersion() {
    try {
      if (fs.existsSync(this.currentVersionPath)) {
        const content = fs.readFileSync(this.currentVersionPath, "utf8");
        const data = JSON.parse(content);
        return data.current || this.getLatestVersion();
      }
    } catch (error) {
      console.warn("[VersionManager] Failed to read current version, using latest");
    }
    return this.getLatestVersion();
  }

  setCurrentVersion(versionId) {
    const config = this.loadVersion(versionId);
    if (!config) throw new Error(`Invalid version: ${versionId}`);

    fs.writeFileSync(
      this.currentVersionPath,
      JSON.stringify({ current: versionId, updatedAt: new Date().toISOString() }, null, 2),
      "utf8"
    );
    return config;
  }

  getLatestVersion() {
    const versions = this.listVersions();
    return versions.length > 0 ? versions[0].id : null;
  }

  resolveBuildFiles(versionConfig) {
    const buildFiles = new Set();

    // 公共代码（始终包含）
    const commonDirs = [
      "src/common/**/*",
      "src/shared/**/*",
      "src/server/**/*",
      "src/overlay/**/*",
      "src/main/**/*",
      "src/renderer/**/*"
    ];
    commonDirs.forEach(pattern => buildFiles.add(pattern));

    // 版本特有代码
    if (versionConfig.sourceDir) {
      buildFiles.add(`${versionConfig.sourceDir}/**/*`);
    }

    // 其他必需文件
    const requiredFiles = [
      "package.json",
      "app-icon.ico",
      "LICENSE",
      "README.md"
    ];
    requiredFiles.forEach(file => buildFiles.add(file));

    return [...buildFiles];
  }

  generatePackageOverride(versionConfig, basePackage) {
    const override = { ...basePackage };

    // 版本特定配置
    if (versionConfig.buildConfig) {
      const bc = versionConfig.buildConfig;

      if (bc.productName) {
        override.name = this.toPackageName(bc.productName);
        override.productName = bc.productName;
      }

      if (bc.appId) {
        override.build = override.build || {};
        override.build.appId = bc.appId;
      }

      if (bc.outputSubdir) {
        override.build = override.build || {};
        override.build.directories = override.build.directories || {};
        override.build.directories.output = `release/${bc.outputSubdir}`;
      }

      if (versionConfig.version) {
        override.version = versionConfig.version;
      }
    }

    // 确保构建文件列表正确
    override.build = override.build || {};
    override.build.files = this.resolveBuildFiles(versionConfig);

    return override;
  }

  validateVersion(versionConfig) {
    const errors = [];
    const warnings = [];

    // 必需字段检查
    const requiredFields = ["version", "sourceDir", "features"];
    for (const field of requiredFields) {
      if (!versionConfig[field]) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    // 源目录存在性检查
    if (versionConfig.sourceDir) {
      const sourcePath = path.join(this.rootPath, versionConfig.sourceDir);
      if (!fs.existsSync(sourcePath)) {
        errors.push(`Source directory does not exist: ${sourcePath}`);
      } else {
        // 检查关键文件
        const keyFiles = ["main.js", "preload.js"];
        for (const file of keyFiles) {
          const filePath = path.join(sourcePath, file);
          if (!fs.existsSync(filePath)) {
            warnings.push(`Optional file missing in version source: ${file}`);
          }
        }
      }
    }

    // 功能依赖检查
    if (versionConfig.dependencies && versionConfig.dependencies.common) {
      for (const dep of versionConfig.dependencies.common) {
        const depPath = path.join(this.rootPath, "src", "common", dep);
        if (!fs.existsSync(depPath)) {
          errors.push(`Common dependency missing: ${dep}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      version: versionConfig.version
    };
  }

  validateConfig(config) {
    if (!config.version || typeof config.version !== "string") {
      throw new Error("Invalid version config: missing or invalid 'version' field");
    }

    if (!config.sourceDir || typeof config.sourceDir !== "string") {
      throw new Error("Invalid version config: missing or invalid 'sourceDir' field");
    }

    if (!Array.isArray(config.features)) {
      throw new Error("Invalid version config: 'features' must be an array");
    }
  }

  compareVersions(verA, verB) {
    const partsA = verA.split(".").map(Number);
    const partsB = verB.split(".").map(Number);

    for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
      const numA = partsA[i] || 0;
      const numB = partsB[i] || 0;
      if (numA > numB) return 1;
      if (numA < numB) return -1;
    }
    return 0;
  }

  toPackageName(value) {
    const name = String(value)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return name || "autowin-studio";
  }

  getVersionDiff(versionIdA, versionIdB) {
    const configA = this.loadVersion(versionIdA);
    const configB = this.loadVersion(versionIdB);

    if (!configA || !configB) return null;

    const featuresA = new Set(configA.features || []);
    const featuresB = new Set(configB.features || []);

    const added = [...featuresB].filter(f => !featuresA.has(f));
    const removed = [...featuresA].filter(f => !featuresB.has(f));
    const common = [...featuresA].filter(f => featuresB.has(f));

    return {
      from: versionIdA,
      to: versionIdB,
      added,
      removed,
      common,
      summary: `${added.length} 新增, ${removed.length} 移除, ${common.length} 保持`
    };
  }
}

module.exports = { VersionManager };