const WebPackager = require("./WebPackager");

const args = process.argv.slice(2);
const options = {};

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--version" && args[i + 1]) { options.version = args[++i]; }
  if (args[i] === "--product-name" && args[i + 1]) { options.productName = args[++i]; }
}

const packager = new WebPackager(options);
packager.package();
