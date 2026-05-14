const { AutoWinPackager } = require("./AutoWinPackager");

function readConfig() {
  try {
    return JSON.parse(process.argv[2] || "{}");
  } catch (error) {
    throw new Error(`Invalid package config: ${error.message}`);
  }
}

new AutoWinPackager(readConfig()).run();
