const crypto = require("node:crypto");

const LICENSE_VERSION = "AWS1";
const LICENSE_SECRET = process.env.AUTOWIN_LICENSE_SECRET || "autowin-studio-offline-license-v1";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function normalizeLicenseKey(key) {
  return String(key || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function base32(buffer) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function randomToken(length = 8) {
  const bytes = crypto.randomBytes(length);
  let output = "";
  for (const byte of bytes) output += ALPHABET[byte % ALPHABET.length];
  return output;
}

function yyyymmdd(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function parseExpiry(value) {
  if (value === "PERM") return { permanent: true, expiresAt: "" };
  if (!/^\d{8}$/.test(value)) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6));
  const day = Number(value.slice(6, 8));
  const date = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));
  if (Number.isNaN(date.getTime()) || date.getUTCMonth() !== month - 1) return null;
  return { permanent: false, expiresAt: date.toISOString() };
}

function signature(plan, expires, serial) {
  const payload = `${LICENSE_VERSION}|${plan}|${expires}|${serial}`;
  return base32(crypto.createHmac("sha256", LICENSE_SECRET).update(payload).digest()).slice(0, 12);
}

function generateLicenseKey(options = {}) {
  const plan = String(options.plan || "PRO").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "PRO";
  const serial = String(options.serial || randomToken(8)).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || randomToken(8);
  let expires = "PERM";

  if (options.expires) {
    expires = String(options.expires).replace(/-/g, "");
  } else if (Number.isFinite(Number(options.days))) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + Number(options.days));
    expires = yyyymmdd(date);
  } else if (options.permanent === false) {
    const date = new Date();
    date.setUTCFullYear(date.getUTCFullYear() + 1);
    expires = yyyymmdd(date);
  }

  const parsed = parseExpiry(expires);
  if (!parsed) throw new Error("Invalid expiry. Use YYYYMMDD, YYYY-MM-DD, or --permanent.");
  const sig = signature(plan, expires, serial);
  return `${LICENSE_VERSION}-${plan}-${expires}-${serial}-${sig}`;
}

function verifyLicenseKey(key, now = new Date()) {
  const normalized = normalizeLicenseKey(key);
  if (normalized === "AUTOWIN-STUDIO-PRO-2026") {
    return { ok: true, legacy: true, plan: "PRO", expires: "PERM", expiresAt: "", permanent: true };
  }

  const parts = normalized.split("-");
  if (parts.length !== 5 || parts[0] !== LICENSE_VERSION) {
    return { ok: false, reason: "format" };
  }

  const [, plan, expires, serial, sig] = parts;
  if (!/^[A-Z0-9]{2,12}$/.test(plan) || !/^[A-Z0-9]{4,12}$/.test(serial)) {
    return { ok: false, reason: "format" };
  }

  const parsed = parseExpiry(expires);
  if (!parsed) return { ok: false, reason: "expiry" };
  if (signature(plan, expires, serial) !== sig) return { ok: false, reason: "signature" };

  if (!parsed.permanent && new Date(parsed.expiresAt).getTime() < now.getTime()) {
    return { ok: false, reason: "expired", plan, expires, expiresAt: parsed.expiresAt };
  }

  return { ok: true, plan, expires, expiresAt: parsed.expiresAt, permanent: parsed.permanent };
}

function maskLicenseKey(key) {
  const normalized = normalizeLicenseKey(key);
  if (!normalized) return "";
  if (normalized.length <= 12) return "****";
  return `${normalized.slice(0, 6)}****${normalized.slice(-6)}`;
}

module.exports = {
  generateLicenseKey,
  maskLicenseKey,
  normalizeLicenseKey,
  verifyLicenseKey
};
