const path = require("node:path");
const WebPackager = require("./WebPackager");

const ROOT = path.join(__dirname, "..");

const options = JSON.parse(process.argv[2] || "{}");

try {
  const packager = new WebPackager({
    rootDir: ROOT,
    ...options
  });
  packager.package();
  process.exit(0);
} catch (err) {
  console.error("Web 打包失败:", err.message);
  process.exit(1);
}
