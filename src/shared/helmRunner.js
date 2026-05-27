const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawnSync } = require("node:child_process");

function resolveExecutable(candidate) {
  if (!candidate) return "";
  if (candidate.includes(":") || candidate.includes("\\") || candidate.includes("/")) {
    return fs.existsSync(candidate) ? candidate : "";
  }
  const lookup = process.platform === "win32"
    ? spawnSync("where", [candidate], { encoding: "buffer", windowsHide: true })
    : spawnSync("sh", ["-lc", `command -v ${candidate}`], { encoding: "buffer" });
  if (lookup.status !== 0) return "";
  return decodeProcessOutput(lookup.stdout).split(/\r?\n/).find(Boolean) || "";
}

function decodeProcessOutput(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  const buffer = Buffer.isBuffer(value) ? value : Buffer.from(value);
  const encodings = process.platform === "win32" ? ["gbk", "gb18030", "utf-8"] : ["utf-8"];
  for (const encoding of encodings) {
    try {
      return new TextDecoder(encoding, { fatal: true }).decode(buffer);
    } catch {}
  }
  return buffer.toString("utf8");
}

function writeHelmChartTemp(files = {}, tempDir) {
  const baseTemp = tempDir || os.tmpdir();
  const chartDir = path.join(baseTemp, `autowin-helm-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  fs.mkdirSync(chartDir, { recursive: true });
  for (const [relativePath, content] of Object.entries(files)) {
    const safeParts = String(relativePath)
      .split(/[\\/]+/)
      .filter((part) => part && part !== "." && part !== "..");
    if (!safeParts.length) continue;
    const targetPath = path.join(chartDir, ...safeParts);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, String(content || ""), "utf8");
  }
  return chartDir;
}

function runHelm(args, cwd) {
  const helmCommand = resolveExecutable("helm");
  if (!helmCommand) {
    return {
      ok: false,
      exitCode: -1,
      stdout: "",
      stderr: "未找到 helm 命令。",
      output: "未找到 helm 命令。请先安装 Helm，并确认 helm 已加入系统 PATH。"
    };
  }
  const result = spawnSync(helmCommand, args, {
    cwd,
    encoding: "buffer",
    shell: false,
    windowsHide: true,
    timeout: 60000
  });
  if (result.error) {
    const message = result.error.code === "ETIMEDOUT" ? "Helm 命令执行超时。" : result.error.message;
    return { ok: false, exitCode: -1, stdout: "", stderr: message, output: message };
  }
  const stdout = decodeProcessOutput(result.stdout);
  const stderr = decodeProcessOutput(result.stderr);
  return {
    ok: result.status === 0,
    exitCode: result.status ?? 0,
    stdout,
    stderr,
    output: `${stdout}${stderr ? `\n${stderr}` : ""}`.trim()
  };
}

function runHelmCommand(payload = {}, tempDir) {
  const command = ["lint", "template", "package"].includes(payload.command) ? payload.command : "lint";
  const chartDir = writeHelmChartTemp(payload.files || {}, tempDir);
  const releaseName = String(payload.releaseName || "preview").replace(/[^a-zA-Z0-9-]/g, "-") || "preview";
  const requestedValues = String(payload.valuesFile || "").replace(/[\\/]/g, "");
  const valuesFile = /^values(?:-[a-z0-9-]+)?\.yaml$/i.test(requestedValues) ? path.join(chartDir, requestedValues) : "";
  const valuesArgs = valuesFile && fs.existsSync(valuesFile) ? ["-f", valuesFile] : [];
  let args;
  let packageFiles = [];

  if (command === "lint") {
    args = ["lint", chartDir, ...valuesArgs];
  } else if (command === "template") {
    args = ["template", releaseName, chartDir, ...valuesArgs];
  } else {
    const destination = path.join(tempDir || os.tmpdir(), `autowin-helm-packages-${Date.now()}`);
    fs.mkdirSync(destination, { recursive: true });
    args = ["package", chartDir, "--destination", destination];
  }

  const result = runHelm(args, chartDir);
  const packageDir = args && args[args.indexOf("--destination") + 1];
  if (command === "package" && packageDir && fs.existsSync(packageDir)) {
    packageFiles = fs.readdirSync(packageDir)
      .filter((file) => file.endsWith(".tgz"))
      .map((file) => path.join(packageDir, file));
  }
  return {
    ...result,
    command: `helm ${args.join(" ")}`,
    chartDir,
    packageFiles,
    message: result.ok ? "Helm 命令执行完成" : "Helm 命令执行失败"
  };
}

module.exports = { resolveExecutable, decodeProcessOutput, runHelm, runHelmCommand, writeHelmChartTemp };
