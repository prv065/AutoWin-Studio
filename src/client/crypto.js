const crypto = require("node:crypto");

const AES_ALGORITHM = "aes-256-cbc";
const IV_STRING = "zhaojunjie";
const IV_BUFFER = Buffer.alloc(16);
Buffer.from(IV_STRING, "utf8").copy(IV_BUFFER);

function encrypt(plaintext, keyBase64, ivBase64) {
  const key = Buffer.from(keyBase64, "base64");
  const iv = ivBase64 ? Buffer.from(ivBase64, "base64") : IV_BUFFER;
  const randomPrefix = crypto.randomBytes(8).toString("hex");
  const data = randomPrefix + plaintext;
  const cipher = crypto.createCipheriv(AES_ALGORITHM, key, iv);
  let encrypted = cipher.update(data, "utf8", "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}

function decrypt(ciphertext, keyBase64, ivBase64) {
  const key = Buffer.from(keyBase64, "base64");
  const iv = ivBase64 ? Buffer.from(ivBase64, "base64") : IV_BUFFER;
  const decipher = crypto.createDecipheriv(AES_ALGORITHM, key, iv);
  let decrypted = decipher.update(ciphertext, "base64", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted.slice(16);
}

function generateNonce() {
  return crypto.randomBytes(8).toString("hex");
}

function getTimestamp() {
  return Math.floor(Date.now() / 1000);
}

function encryptPassword(password, aesKeyBase64, ivBase64) {
  return encrypt(password, aesKeyBase64, ivBase64);
}

function generateDeviceFingerprint() {
  const os = require("node:os");
  const hostname = os.hostname();
  const cpus = os.cpus();
  const cpuInfo = cpus && cpus[0] ? cpus[0].model : "unknown";
  const totalMem = os.totalmem();
  const raw = `${hostname}|${cpuInfo}|${totalMem}|autowin-studio`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}

module.exports = {
  encrypt,
  decrypt,
  generateNonce,
  getTimestamp,
  encryptPassword,
  generateDeviceFingerprint,
  IV_BUFFER
};
