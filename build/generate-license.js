#!/usr/bin/env node

const { generateLicenseKey, verifyLicenseKey } = require("../src/shared/license");

function readArg(name, fallback = "") {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return fallback;
  return process.argv[index + 1] || fallback;
}

function hasArg(name) {
  return process.argv.includes(`--${name}`);
}

if (hasArg("help") || hasArg("h")) {
  console.log([
    "Usage:",
    "  node build/generate-license.js --plan PRO --days 365",
    "  node build/generate-license.js --plan PRO --expires 2027-12-31",
    "  node build/generate-license.js --plan PRO --permanent",
    "",
    "Options:",
    "  --plan       License plan label, default PRO",
    "  --days       Days from today until expiry",
    "  --expires    Expiry date as YYYYMMDD or YYYY-MM-DD",
    "  --permanent  Generate a permanent license"
  ].join("\n"));
  process.exit(0);
}

const options = {
  plan: readArg("plan", "PRO"),
  days: readArg("days", ""),
  expires: readArg("expires", ""),
  permanent: hasArg("permanent")
};

if (!options.days) delete options.days;
if (!options.expires) delete options.expires;

const key = generateLicenseKey(options);
const verification = verifyLicenseKey(key);

console.log(key);
console.error(`plan=${verification.plan} expires=${verification.expires || "PERM"}`);
