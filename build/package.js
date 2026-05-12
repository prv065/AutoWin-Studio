const { AutoWinPackager } = require("./AutoWinPackager");

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => argv[++index];
    if (arg === "--dir") options.dir = true;
    else if (arg === "--linux") options.platform = "linux";
    else if (arg === "--win") options.platform = "win";
    else if (arg === "--prepare-only") options.prepareOnly = true;
    else if (arg === "--skip-python") options.skipPython = true;
    else if (arg === "--refresh-python") options.refreshPython = true;
    else if (arg === "--product-name") options.productName = next();
    else if (arg === "--app-id") options.appId = next();
    else if (arg === "--version") options.version = next();
    else if (arg === "--icon") options.icon = next();
    else if (arg === "--output") options.output = next();
    else if (arg === "--targets") options.targets = next().split(",").map((item) => item.trim()).filter(Boolean);
    else if (arg === "--target") {
      options.targets = options.targets || [];
      options.targets.push(next());
    }
  }
  return options;
}

new AutoWinPackager(parseArgs(process.argv.slice(2))).run();
