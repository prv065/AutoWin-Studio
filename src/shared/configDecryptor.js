const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const SDP_SM4_KEY = "2LSl5L7jyYtQyjax";
const SDP_SM4_IV = "rhgCmK09Jk7wcbre";
const LOCAL_CONF_XOR_KEY = "426d6ebe-8c8a-47d0-a85b-a0656a780a1d";
const JSON_AES_KEY = "a1dca6ad519fd3809e6295e78fb89578";
const JSON_AES_IV = "f0af4b9de7f6cfa6";
const JSON_3DES_KEY = "uusafeuusafeuusafeuusafe";
const JSON_3DES_IV = "01234567";
const TXT_AES_KEY = "79642c6dff3f4746afc13cd958a3d33b";
const TXT_AES_IV = "79642c6dff3f4746";

function stripBom(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    return buffer.subarray(3);
  }
  return buffer;
}

function isHex(text) {
  return /^[0-9a-fA-F]+$/.test(String(text || "").trim());
}

function xor(buffer, key) {
  const keyBuffer = Buffer.from(key, "utf8");
  return Buffer.from(buffer.map((byte, index) => byte ^ keyBuffer[index % keyBuffer.length])).toString("utf8");
}

function decipher(algorithm, encrypted, key, iv, inputEncoding) {
  const instance = crypto.createDecipheriv(algorithm, Buffer.from(key, "utf8"), Buffer.from(iv, "utf8"));
  let decoded = instance.update(encrypted, inputEncoding, "utf8");
  decoded += instance.final("utf8");
  return decoded;
}

function aes256FromHex(buffer, key, iv) {
  const text = stripBom(buffer).toString("utf8").trim();
  return decipher("aes-256-cbc", text, key, iv, "hex");
}

function sm4FromBytes(buffer, key, iv) {
  const instance = crypto.createDecipheriv("sm4-cbc", Buffer.from(key, "utf8"), Buffer.from(iv, "utf8"));
  return Buffer.concat([instance.update(buffer), instance.final()]).toString("utf8");
}

function tripleDes(text, key, iv) {
  const raw = String(text || "").trim();
  const encodings = isHex(raw) ? ["hex", "base64", "utf8"] : ["base64", "utf8", "hex"];
  let lastError = null;
  for (const encoding of encodings) {
    try {
      return decipher("des-ede3-cbc", raw, key, iv, encoding);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function prettyText(text) {
  const trimmed = String(text || "").trim();
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2);
  } catch {
    return text;
  }
}

function decryptConfigFile(filePath) {
  const fileName = path.basename(filePath);
  const lower = fileName.toLowerCase();
  const buffer = fs.readFileSync(filePath);

  if (fileName === "local.conf") {
    return { algorithm: "XOR local.conf", text: prettyText(xor(buffer, LOCAL_CONF_XOR_KEY)) };
  }

  if (lower.startsWith("desktop.") && lower.endsWith(".txt")) {
    return { algorithm: "Base64 desktop txt", text: prettyText(Buffer.from(buffer.toString("utf8").trim(), "base64").toString("utf8")) };
  }

  if (lower.endsWith(".txt")) {
    return { algorithm: "AES-256-CBC txt", text: prettyText(aes256FromHex(buffer, TXT_AES_KEY, TXT_AES_IV)) };
  }

  if (lower.endsWith(".sdp")) {
    return { algorithm: "SM4-CBC sdp", text: prettyText(sm4FromBytes(buffer, SDP_SM4_KEY, SDP_SM4_IV)) };
  }

  if (lower.endsWith(".json")) {
    const raw = stripBom(buffer).toString("utf8").trim();
    if (isHex(raw)) {
      return { algorithm: "AES-256-CBC json", text: prettyText(aes256FromHex(buffer, JSON_AES_KEY, JSON_AES_IV)) };
    }
    return { algorithm: "3DES-CBC json", text: prettyText(tripleDes(raw, JSON_3DES_KEY, JSON_3DES_IV)) };
  }

  return { algorithm: "Plain text", text: prettyText(stripBom(buffer).toString("utf8")) };
}

function decryptFile(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return { ok: false, error: "文件不存在。", path: filePath || "" };
    }
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) {
      return { ok: false, error: "请选择文件。", path: filePath };
    }
    const result = decryptConfigFile(filePath);
    return { ok: true, path: filePath, size: stat.size, ...result };
  } catch (error) {
    return { ok: false, path: filePath, error: error.message || String(error) };
  }
}

module.exports = {
  decryptFile
};
