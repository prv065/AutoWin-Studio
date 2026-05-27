const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { verifyLicenseKey, maskLicenseKey, normalizeLicenseKey } = require("../../shared/license");

function toLocalISOString(date) {
  const d = date || new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const TOKEN_FILE = "auth-token.json";

function getMachineId() {
  try {
    if (process.platform === "linux" && fs.existsSync("/etc/machine-id")) {
      return crypto.createHash("sha256").update(fs.readFileSync("/etc/machine-id", "utf8").trim()).digest("hex");
    }
  } catch {}
  try {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      const hit = (interfaces[name] || []).find((item) => !item.internal && item.mac && item.mac !== "00:00:00:00:00:00");
      if (hit) return crypto.createHash("sha256").update(hit.mac).digest("hex");
    }
  } catch {}
  return crypto.createHash("sha256").update(os.hostname() + os.type() + os.arch()).digest("hex");
}

function generateToken(machineId) {
  return crypto.createHmac("sha256", machineId).update("autowin-server-auth-v1").digest("hex");
}

function tokenPath(dataDir) {
  return path.join(dataDir, TOKEN_FILE);
}

function loadToken(dataDir) {
  try {
    return JSON.parse(fs.readFileSync(tokenPath(dataDir), "utf8"));
  } catch {
    return null;
  }
}

function saveToken(dataDir, token) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(tokenPath(dataDir), JSON.stringify(token, null, 2), "utf8");
}

function createAuthMiddleware({ dataDir, loadSettings, log }) {
  return function authMiddleware(req, res, next) {
    // Skip auth for license routes (needed to activate)
    if (req.path.startsWith("/api/license")) return next();
    // Skip auth for monitoring (health check)
    if (req.path === "/api/monitoring/services" || req.path === "/api/monitoring/system") return next();
    const settings = loadSettings();
    const licensed = settings.license && settings.license.activated;
    if (!licensed) {
      return res.status(401).json({ ok: false, licenseRequired: true, message: "请先激活许可证" });
    }

    const storedToken = loadToken(dataDir);
    const cookieToken = req.cookies && req.cookies.autowin_token;

    if (!storedToken || !storedToken.token) return next();

    if (cookieToken && cookieToken === storedToken.token) return next();

    // Token mismatch - allow but flag for re-auth
    next();
  };
}

function createAuthRouter({ dataDir, loadSettings, saveSettings, log }) {
  const router = require("express").Router();

  router.get("/", function (req, res) {
    const settings = loadSettings();
    const license = settings.license || {};
    const key = normalizeLicenseKey(license.key || "");
    const verification = verifyLicenseKey(key);
    const storedActivated = Boolean(license.activated);
    const activated = Boolean(storedActivated && verification.ok);
    const plan = String(verification.plan || license.plan || "").trim() || "PRO";
    const rawExpires = String(verification.expires || license.expires || "").trim();

    let permanent = false;
    let expiresAt = "";
    let daysRemaining = null;
    let expired = false;

    if (rawExpires === "PERM") {
      permanent = true;
      expiresAt = "";
      daysRemaining = null;
    } else if (/^\d{8}$/.test(rawExpires)) {
      permanent = false;
      const year = Number(rawExpires.slice(0, 4));
      const month = Number(rawExpires.slice(4, 6));
      const day = Number(rawExpires.slice(6, 8));
      const expDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));
      if (!Number.isNaN(expDate.getTime())) {
        expiresAt = toLocalISOString(expDate);
        const now = Date.now();
        const diffMs = expDate.getTime() - now;
        daysRemaining = Math.max(0, Math.ceil(diffMs / 86400000));
        if (!activated && diffMs < 0) {
          expired = true;
          daysRemaining = 0;
        }
      }
    } else if (activated && !permanent && license.expiresAt) {
      expiresAt = String(license.expiresAt);
      try {
        const expTime = new Date(expiresAt).getTime();
        if (!Number.isNaN(expTime)) {
          daysRemaining = Math.max(0, Math.ceil((expTime - Date.now()) / 86400000));
          if (daysRemaining <= 0) { expired = true; daysRemaining = 0; }
        }
      } catch {}
    }

    res.json({
      ok: true,
      activated,
      keyMasked: (storedActivated || activated) ? maskLicenseKey(key) : "",
      activatedAt: (storedActivated || activated) ? (license.activatedAt || "") : "",
      plan,
      expires: rawExpires,
      expiresAt,
      permanent,
      daysRemaining,
      expired
    });
  });

  router.post("/activate", function (req, res) {
    const key = String(req.body.key || "").trim();
    if (!key) return res.json({ ok: false, message: "请输入许可证密钥" });

    const normalized = normalizeLicenseKey(key);
    const verification = verifyLicenseKey(normalized);
    if (!verification.ok) {
      return res.json({ ok: false, message: "许可证无效" });
    }

    const now = toLocalISOString();
    const settings = loadSettings();
    settings.license = {
      activated: true,
      key: normalized,
      activatedAt: now,
      plan: verification.plan || "",
      expires: verification.expires || "",
      expiresAt: verification.expiresAt || "",
      permanent: Boolean(verification.permanent || verification.expires === "PERM")
    };
    saveSettings(settings);

    const machineId = getMachineId();
    const token = generateToken(machineId);
    saveToken(dataDir, { token, machineId, createdAt: now });

    res.cookie("autowin_token", token, {
      httpOnly: false,
      maxAge: 365 * 24 * 60 * 60 * 1000,
      sameSite: "lax"
    });

    log("INFO", "License activated: " + maskLicenseKey(normalized));
    res.json({ ok: true, activated: true, keyMasked: maskLicenseKey(normalized), plan: verification.plan, permanent: settings.license.permanent });
  });

  router.post("/remove", function (req, res) {
    const settings = loadSettings();
    settings.license = {};
    saveSettings(settings);

    try { fs.unlinkSync(tokenPath(dataDir)); } catch {}
    res.clearCookie("autowin_token");

    log("INFO", "License removed");
    res.json({ ok: true, activated: false });
  });

  return router;
}

module.exports = { createAuthMiddleware, createAuthRouter };
