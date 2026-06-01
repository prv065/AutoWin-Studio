const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const os = require("node:os");
const { encrypt, decrypt } = require("./crypto");

const STORAGE_DIR = path.join(os.homedir(), ".autowin-studio");
const STORAGE_FILE = path.join(STORAGE_DIR, "secure-storage.enc");
const STORAGE_KEY_FILE = path.join(STORAGE_DIR, ".key");

function ensureStorageDir() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
}

function getOrCreateKey() {
  ensureStorageDir();
  if (fs.existsSync(STORAGE_KEY_FILE)) {
    return fs.readFileSync(STORAGE_KEY_FILE, "utf8").trim();
  }
  const key = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(STORAGE_KEY_FILE, key, { mode: 0o600 });
  return key;
}

function _deriveKey(masterKey) {
  return crypto.createHash("sha256").update(masterKey + "autowin-secure-storage").digest();
}

function _encryptData(data, masterKey) {
  const key = _deriveKey(masterKey);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(JSON.stringify(data), "utf8", "base64");
  encrypted += cipher.final("base64");
  return iv.toString("base64") + ":" + encrypted;
}

function _decryptData(encryptedStr, masterKey) {
  const key = _deriveKey(masterKey);
  const parts = encryptedStr.split(":");
  const iv = Buffer.from(parts[0], "base64");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(parts[1], "base64", "utf8");
  decrypted += decipher.final("utf8");
  return JSON.parse(decrypted);
}

let _cache = null;

function _load() {
  if (_cache !== null) return _cache;
  const masterKey = getOrCreateKey();
  if (fs.existsSync(STORAGE_FILE)) {
    try {
      const raw = fs.readFileSync(STORAGE_FILE, "utf8").trim();
      _cache = _decryptData(raw, masterKey);
    } catch {
      _cache = {};
    }
  } else {
    _cache = {};
  }
  return _cache;
}

function _save() {
  if (_cache === null) return;
  const masterKey = getOrCreateKey();
  ensureStorageDir();
  fs.writeFileSync(STORAGE_FILE, _encryptData(_cache, masterKey), { mode: 0o600 });
}

function getItem(key) {
  const data = _load();
  return data[key] !== undefined ? data[key] : null;
}

function setItem(key, value) {
  const data = _load();
  data[key] = value;
  _save();
}

function removeItem(key) {
  const data = _load();
  delete data[key];
  _save();
}

function clear() {
  _cache = {};
  _save();
}

module.exports = {
  getItem,
  setItem,
  removeItem,
  clear,
  STORAGE_DIR
};
