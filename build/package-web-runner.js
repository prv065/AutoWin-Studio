const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");

function readConfig() {
  const raw = process.argv[2] || "";
  if (!raw || raw.startsWith("--")) {
    const config = {};
    for (let index = 2; index < process.argv.length; index += 1) {
      const arg = process.argv[index];
      const next = () => process.argv[++index] || "";
      if (arg === "--version") config.version = next();
      else if (arg === "--product-name" || arg === "--productName") config.productName = next();
      else if (arg === "--output") config.output = next();
    }
    return config;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid web package config: ${error.message}`);
  }
}

function packageName(value) {
  return String(value || "autowin-studio-server")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "autowin-studio-server";
}

function copyTree(source, target) {
  if (!fs.existsSync(source)) return;
  const stat = fs.statSync(source);
  if (stat.isDirectory()) {
    fs.mkdirSync(target, { recursive: true });
    for (const entry of fs.readdirSync(source)) {
      copyTree(path.join(source, entry), path.join(target, entry));
    }
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    windowsHide: true
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with code ${result.status}`);
  }
}

function main() {
  const config = readConfig();
  const productName = packageName(config.productName);
  const version = String(config.version || "1.0.0").trim() || "1.0.0";
  const outputDir = path.resolve(ROOT, config.output || "release");
  const packageDirName = `${productName}-${version}-linux-x64`;
  const stagingRoot = path.join(outputDir, ".web-staging");
  const stagingDir = path.join(stagingRoot, packageDirName);
  const artifact = path.join(outputDir, `${packageDirName}.tar.gz`);

  fs.rmSync(stagingDir, { recursive: true, force: true });
  fs.mkdirSync(stagingDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });

  for (const dir of ["src/server", "src/renderer", "src/shared", "src/v1.2", "deploy"]) {
    copyTree(path.join(ROOT, dir), path.join(stagingDir, dir));
  }

  for (const file of ["package.json", "package-lock.json", "app-icon.ico", "app-icon.png", "requirements.txt"]) {
    copyTree(path.join(ROOT, file), path.join(stagingDir, file));
  }

  // 使用面向最终用户的 WEB_README.md 作为包内 README（替换项目级 README）
  const webReadmePath = path.join(ROOT, "docs/docs1.2/WEB_README.md");
  if (fs.existsSync(webReadmePath)) {
    fs.copyFileSync(webReadmePath, path.join(stagingDir, "README.md"));
  } else {
    console.warn("⚠️  docs/docs1.2/WEB_README.md 不存在，使用默认 README.md");
    fs.copyFileSync(path.join(ROOT, "README.md"), path.join(stagingDir, "README.md"));
  }

  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const buildTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${String(now.getMilliseconds()).padStart(3, "0")}`;
  fs.writeFileSync(
    path.join(stagingDir, "version.txt"),
    [`version=${version}`, `buildTime=${buildTime}`].join("\n") + "\n",
    "utf8"
  );

  const EXECUTABLE_EXTENSIONS = new Set([".sh", ".service"]);
  const TEXT_EXTENSIONS = new Set([
    ".sh", ".service", ".conf", ".json", ".js", ".ts",
    ".md", ".txt", ".html", ".htm", ".css", ".scss",
    ".yaml", ".yml", ".xml", ".env", ".gitignore"
  ]);
  const EXECUTABLE_NAMES = new Set(["install-interactive"]);

  function normalizeForLinux(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        normalizeForLinux(fullPath);
        continue;
      }
      try {
        const ext = path.extname(entry.name).toLowerCase();
        const isExecutable = EXECUTABLE_EXTENSIONS.has(ext) || EXECUTABLE_NAMES.has(entry.name);
        const isTextFile = TEXT_EXTENSIONS.has(ext);

        if (isTextFile) {
          const content = fs.readFileSync(fullPath, "utf8");
          if (content.includes("\r\n")) {
            fs.writeFileSync(fullPath, content.replace(/\r\n/g, "\n"), "utf8");
          }
        }

        if (isExecutable) {
          fs.chmodSync(fullPath, 0o755);
        } else if (isTextFile) {
          fs.chmodSync(fullPath, 0o644);
        }
      } catch {}
    }
  }

  console.log("[INFO] Normalizing file permissions and line endings for Linux...");
  normalizeForLinux(stagingDir);

  fs.rmSync(artifact, { force: true });
  if (process.platform === "win32") {
    run("tar", ["-czf", artifact, "-C", stagingRoot, packageDirName], ROOT);
  } else {
    run("tar", ["-czf", artifact, "-C", stagingRoot, packageDirName], ROOT);
  }
  console.log(`Web server package created: ${artifact}`);
}

main();
