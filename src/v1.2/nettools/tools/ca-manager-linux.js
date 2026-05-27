const forge = require("node-forge");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execSync } = require("child_process");

const CA_DIR = path.join(os.homedir(), ".autowin-studio", "proxy-ca");
const CA_KEY_PATH = path.join(CA_DIR, "ca-key.pem");
const CA_CERT_PATH = path.join(CA_DIR, "ca-cert.pem");
const CA_CERT_DER_PATH = path.join(CA_DIR, "ca-cert.cer");
const SYSTEM_CERT_PATH = "/usr/local/share/ca-certificates/autowin-studio-proxy-ca.crt";

const CA_COMMON_NAME = "AutoWin Studio Proxy CA";
const CA_ORG_NAME = "AutoWin Studio";

let caKey = null;
let caCert = null;
const certCache = new Map();

function ensureCADir() {
  if (!fs.existsSync(CA_DIR)) {
    fs.mkdirSync(CA_DIR, { recursive: true });
  }
}

function generateCA() {
  ensureCADir();

  if (fs.existsSync(CA_KEY_PATH) && fs.existsSync(CA_CERT_PATH)) {
    return loadCA();
  }

  console.log("[CA] 生成新的根证书...");

  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = "01";
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10);

  const attrs = [
    { name: "commonName", value: CA_COMMON_NAME },
    { name: "organizationName", value: CA_ORG_NAME },
    { name: "countryName", value: "CN" },
    { shortName: "ST", value: "Beijing" },
    { shortName: "OU", value: "Proxy CA" }
  ];

  cert.setSubject(attrs);
  cert.setIssuer(attrs);

  cert.setExtensions([
    { name: "basicConstraints", cA: true },
    { name: "keyUsage", keyCertSign: true, cRLSign: true },
    { name: "subjectKeyIdentifier" },
    { name: "authorityKeyIdentifier", keyIdentifier: true },
    { name: "extKeyUsage", serverAuth: true, clientAuth: true }
  ]);

  cert.sign(keys.privateKey, forge.md.sha256.create());

  const pemKey = forge.pki.privateKeyToPem(keys.privateKey);
  const pemCert = forge.pki.certificateToPem(cert);

  fs.writeFileSync(CA_KEY_PATH, pemKey, "utf-8");
  fs.writeFileSync(CA_CERT_PATH, pemCert, "utf-8");

  const derBytes = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  fs.writeFileSync(CA_CERT_DER_PATH, Buffer.from(derBytes, "binary"));

  caKey = keys.privateKey;
  caCert = cert;

  console.log("[CA] 根证书已生成:", CA_CERT_PATH);
  return { key: keys, cert };
}

function loadCA() {
  if (caKey && caCert) return { key: { privateKey: caKey }, cert: caCert };

  const pemKey = fs.readFileSync(CA_KEY_PATH, "utf-8");
  const pemCert = fs.readFileSync(CA_CERT_PATH, "utf-8");

  caKey = forge.pki.privateKeyFromPem(pemKey);
  caCert = forge.pki.certificateFromPem(pemCert);

  return { key: { privateKey: caKey }, cert: caCert };
}

function generateCertForHost(hostname) {
  if (certCache.has(hostname)) {
    const cached = certCache.get(hostname);
    if (cached.cert.validity.notAfter > new Date()) {
      return cached;
    }
    certCache.delete(hostname);
  }

  const { key: caKeys, cert: caCertificate } = loadCA();

  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = String(Date.now()) + String(Math.floor(Math.random() * 10000));
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);

  const attrs = [
    { name: "commonName", value: hostname },
    { name: "organizationName", value: CA_ORG_NAME }
  ];

  cert.setSubject(attrs);
  cert.setIssuer(caCertificate.subject.attributes);

  const altNames = [{ type: 2, value: hostname }];
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    altNames.push({ type: 7, ip: hostname });
  }

  cert.setExtensions([
    { name: "basicConstraints", cA: false },
    { name: "keyUsage", digitalSignature: true, keyEncipherment: true },
    { name: "extKeyUsage", serverAuth: true },
    { name: "subjectAltName", altNames }
  ]);

  cert.sign(caKeys.privateKey, forge.md.sha256.create());

  const result = { key: keys, cert };
  certCache.set(hostname, result);

  return result;
}

function getCAInfo() {
  try {
    if (!fs.existsSync(CA_CERT_PATH)) {
      return { exists: false, installed: false };
    }

    loadCA();
    return {
      exists: true,
      installed: checkCAInstalled(),
      subject: caCert.subject.attributes.map(a => `${a.name}=${a.value}`).join(", "),
      issuer: caCert.issuer.attributes.map(a => `${a.name}=${a.value}`).join(", "),
      validFrom: caCert.validity.notBefore.toISOString(),
      validTo: caCert.validity.notAfter.toISOString(),
      certPath: CA_CERT_PATH,
      derPath: CA_CERT_DER_PATH
    };
  } catch (err) {
    return { exists: false, installed: false, error: err.message };
  }
}

function installCA() {
  try {
    if (!fs.existsSync(CA_CERT_PATH)) {
      generateCA();
    }

    const pemCert = fs.readFileSync(CA_CERT_PATH, "utf-8");
    fs.writeFileSync(SYSTEM_CERT_PATH, pemCert, "utf-8");

    try {
      execSync("sudo update-ca-certificates 2>/dev/null", {
        encoding: "utf8",
        timeout: 30000,
        stdio: ["pipe", "pipe", "pipe"]
      });
    } catch {
      try {
        execSync("update-ca-certificates 2>/dev/null", {
          encoding: "utf8",
          timeout: 30000,
          stdio: ["pipe", "pipe", "pipe"]
        });
      } catch (innerErr) {
        return {
          success: false,
          error: `安装CA证书到系统信任列表失败。请手动执行: sudo cp ${CA_CERT_PATH} ${SYSTEM_CERT_PATH} && sudo update-ca-certificates`,
          manualSteps: [
            `sudo cp ${CA_CERT_PATH} ${SYSTEM_CERT_PATH}`,
            "sudo update-ca-certificates"
          ]
        };
      }
    }

    return {
      success: true,
      message: "CA根证书已安装到系统信任列表",
      certPath: SYSTEM_CERT_PATH
    };
  } catch (err) {
    return {
      success: false,
      error: `安装CA证书失败: ${err.message}`,
      manualSteps: [
        `sudo cp ${CA_CERT_PATH} ${SYSTEM_CERT_PATH}`,
        "sudo update-ca-certificates"
      ]
    };
  }
}

function uninstallCA() {
  try {
    if (fs.existsSync(SYSTEM_CERT_PATH)) {
      try {
        execSync(`sudo rm -f ${SYSTEM_CERT_PATH}`, {
          encoding: "utf8",
          timeout: 10000,
          stdio: ["pipe", "pipe", "pipe"]
        });
      } catch {
        try {
          fs.unlinkSync(SYSTEM_CERT_PATH);
        } catch {}
      }

      try {
        execSync("sudo update-ca-certificates 2>/dev/null || update-ca-certificates 2>/dev/null", {
          encoding: "utf8",
          timeout: 30000,
          stdio: ["pipe", "pipe", "pipe"]
        });
      } catch {}
    }

    return {
      success: true,
      message: "CA根证书已从系统信任列表移除"
    };
  } catch (err) {
    return {
      success: false,
      error: `卸载CA证书失败: ${err.message}`,
      manualSteps: [
        `sudo rm -f ${SYSTEM_CERT_PATH}`,
        "sudo update-ca-certificates"
      ]
    };
  }
}

function checkCAInstalled() {
  if (fs.existsSync(SYSTEM_CERT_PATH)) {
    return true;
  }

  try {
    const result = execSync("trust list 2>/dev/null", {
      encoding: "utf8",
      timeout: 10000,
      stdio: ["pipe", "pipe", "pipe"]
    });
    if (result.includes(CA_COMMON_NAME)) return true;
  } catch {}

  try {
    const bundle = fs.readFileSync("/etc/ssl/certs/ca-certificates.crt", "utf-8");
    if (bundle.includes(CA_COMMON_NAME)) return true;
  } catch {}

  return false;
}

function getCACertPem() {
  if (!fs.existsSync(CA_CERT_PATH)) return null;
  return fs.readFileSync(CA_CERT_PATH, "utf-8");
}

function getCACertDerPath() {
  return CA_CERT_DER_PATH;
}

module.exports = {
  generateCA,
  loadCA,
  generateCertForHost,
  getCAInfo,
  installCA,
  uninstallCA,
  checkCAInstalled,
  getCACertPem,
  getCACertDerPath
};
