/**
 * 打包器子进程 runner
 * 用于在独立进程中执行打包，支持实时输出
 */

const path = require("node:path");
const { AutoWinPackager } = require("./AutoWinPackager");

const ROOT = path.join(__dirname, "..");

// 从命令行参数获取配置
const options = JSON.parse(process.argv[2] || "{}");

// 重写 console.log 以输出进度
const originalLog = console.log;
console.log = (...args) => {
  originalLog(...args);
};

try {
  const packager = new AutoWinPackager({
    root: ROOT,
    ...options
  });
  packager.run();
  process.exit(0);
} catch (err) {
  console.error("打包失败:", err.message);
  process.exit(1);
}