const forge = require('node-forge');
const fs = require('fs');
const path = require('path');
const os = require('os');

const CA_DIR = path.join(os.homedir(), '.autowin-studio', 'proxy-ca');
const CA_KEY_PATH = path.join(CA_DIR, 'ca-key.pem');
const CA_CERT_PATH = path.join(CA_DIR, 'ca-cert.pem');
const CA_CERT_DER_PATH = path.join(CA_DIR, 'ca-cert.cer');

const CA_COMMON_NAME = 'AutoWin Studio Proxy CA';
const CA_ORG_NAME = 'AutoWin Studio';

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

  console.log('[CA] 生成新的根证书...');

  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = '01';
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10);

  const attrs = [
    { name: 'commonName', value: CA_COMMON_NAME },
    { name: 'organizationName', value: CA_ORG_NAME },
    { name: 'countryName', value: 'CN' },
    { shortName: 'ST', value: 'Beijing' },
    { shortName: 'OU', value: 'Proxy CA' },
  ];

  cert.setSubject(attrs);
  cert.setIssuer(attrs);

  cert.setExtensions([
    { name: 'basicConstraints', cA: true },
    { name: 'keyUsage', keyCertSign: true, cRLSign: true },
    { name: 'subjectKeyIdentifier' },
    { name: 'authorityKeyIdentifier', keyIdentifier: true },
    { name: 'extKeyUsage', serverAuth: true, clientAuth: true },
  ]);

  cert.sign(keys.privateKey, forge.md.sha256.create());

  const keyPem = forge.pki.privateKeyToPem(keys.privateKey);
  const certPem = forge.pki.certificateToPem(cert);

  fs.writeFileSync(CA_KEY_PATH, keyPem, 'utf-8');
  fs.writeFileSync(CA_CERT_PATH, certPem, 'utf-8');

  const derBytes = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  fs.writeFileSync(CA_CERT_DER_PATH, Buffer.from(derBytes, 'binary'));

  caKey = keys.privateKey;
  caCert = cert;

  console.log('[CA] 根证书生成完成:', CA_CERT_PATH);
  return { key: keys.privateKey, cert: cert };
}

function loadCA() {
  if (caKey && caCert) return { key: caKey, cert: caCert };

  try {
    const keyPem = fs.readFileSync(CA_KEY_PATH, 'utf-8');
    const certPem = fs.readFileSync(CA_CERT_PATH, 'utf-8');

    caKey = forge.pki.privateKeyFromPem(keyPem);
    caCert = forge.pki.certificateFromPem(certPem);

    console.log('[CA] 已加载根证书');
    return { key: caKey, cert: caCert };
  } catch (err) {
    console.error('[CA] 加载根证书失败:', err.message);
    return generateCA();
  }
}

function generateDomainCert(hostname) {
  if (certCache.has(hostname)) {
    const cached = certCache.get(hostname);
    if (cached.expires > Date.now()) return cached;
  }

  const { key: caPrivateKey, cert: caCertificate } = loadCA();

  const keys = forge.pki.rsa.generateKeyPair(1024);
  const cert = forge.pki.createCertificate();

  cert.publicKey = keys.publicKey;
  cert.serialNumber = String(Date.now()) + String(Math.floor(Math.random() * 10000));

  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setDate(cert.validity.notBefore.getDate() + 1);

  const subjectAttrs = [
    { name: 'commonName', value: hostname },
    { name: 'organizationName', value: CA_ORG_NAME },
  ];

  cert.setSubject(subjectAttrs);
  cert.setIssuer(caCertificate.subject.attributes);

  const altNames = [{ type: 2, value: hostname }];
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
    altNames.push({ type: 7, ip: hostname });
  }

  cert.setExtensions([
    { name: 'subjectAltName', altNames: altNames },
    { name: 'basicConstraints', cA: false },
    { name: 'keyUsage', digitalSignature: true, keyEncipherment: true },
    { name: 'extKeyUsage', serverAuth: true },
    { name: 'subjectKeyIdentifier' },
    { name: 'authorityKeyIdentifier', keyIdentifier: true },
  ]);

  cert.sign(caPrivateKey, forge.md.sha256.create());

  const expires = cert.validity.notAfter.getTime() - 3600000;

  certCache.set(hostname, {
    key: keys.privateKey,
    cert: cert,
    keyPem: forge.pki.privateKeyToPem(keys.privateKey),
    certPem: forge.pki.certificateToPem(cert),
    expires: expires,
  });

  return certCache.get(hostname);
}

function getCACertPem() {
  loadCA();
  return forge.pki.certificateToPem(caCert);
}

function getCACertDerPath() {
  loadCA();
  return CA_CERT_DER_PATH;
}

function getCACertPath() {
  return CA_CERT_PATH;
}

function getCAInfo() {
  loadCA();
  const installed = checkCAInstalled();
  return {
    exists: !!(caKey && caCert),
    commonName: CA_COMMON_NAME,
    organization: CA_ORG_NAME,
    validFrom: caCert ? caCert.validity.notBefore.toISOString() : null,
    validTo: caCert ? caCert.validity.notAfter.toISOString() : null,
    certPath: CA_CERT_PATH,
    derPath: CA_CERT_DER_PATH,
    installed: installed,
  };
}

function checkCAInstalled() {
  try {
    const { execSync } = require('child_process');
    if (process.platform === 'win32') {
      const result = execSync(
        `certutil -store Root "${CA_COMMON_NAME}"`,
        { encoding: 'utf-8', timeout: 5000 }
      );
      return result.includes(CA_COMMON_NAME);
    }
    return false;
  } catch {
    return false;
  }
}

function installCA() {
  try {
    const { execSync } = require('child_process');
    if (process.platform === 'win32') {
      execSync(
        `certutil -addstore Root "${CA_CERT_DER_PATH}"`,
        { encoding: 'utf-8', timeout: 10000 }
      );
      console.log('[CA] 证书已安装到系统信任列表');
      return { success: true, message: 'CA根证书已安装到系统信任列表' };
    }
    return { success: false, message: '当前系统暂不支持自动安装，请手动安装' };
  } catch (err) {
    console.error('[CA] 安装证书失败:', err.message);
    return { success: false, message: `安装失败: ${err.message}` };
  }
}

function uninstallCA() {
  try {
    const { execSync } = require('child_process');
    if (process.platform === 'win32') {
      execSync(
        `certutil -delstore Root "${CA_COMMON_NAME}"`,
        { encoding: 'utf-8', timeout: 10000 }
      );
      console.log('[CA] 证书已从系统信任列表移除');
      return { success: true, message: 'CA根证书已从系统信任列表移除' };
    }
    return { success: false, message: '当前系统暂不支持自动卸载' };
  } catch (err) {
    console.error('[CA] 卸载证书失败:', err.message);
    return { success: false, message: `卸载失败: ${err.message}` };
  }
}

module.exports = {
  generateCA,
  loadCA,
  generateDomainCert,
  getCACertPem,
  getCACertDerPath,
  getCACertPath,
  getCAInfo,
  checkCAInstalled,
  installCA,
  uninstallCA,
};
