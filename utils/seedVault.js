const crypto = require("crypto");
const os = require("os");
const path = require("path");
const { ensureDir, readJsonOptionalStrict, writeJsonAtomic } = require("./helpers");

const SALT_FILE = "salt.json";
const VAULT_VERSION = 1;
const METHOD_SAFE_STORAGE = "safeStorage";
const METHOD_AES_GCM_SCRYPT = "aes-256-gcm-scrypt";

function getSaltPath(dataRoot) {
  return path.join(dataRoot, "seeds", SALT_FILE);
}

function getOrCreateSalt(dataRoot) {
  const saltPath = getSaltPath(dataRoot);
  const existing = readJsonOptionalStrict(saltPath, null);
  if (existing && typeof existing.salt === "string") {
    const salt = Buffer.from(existing.salt, "base64");
    if (salt.length !== 16) {
      throw new Error("Invalid seed vault salt file.");
    }

    return salt;
  }

  if (existing) {
    throw new Error("Invalid seed vault salt file.");
  }

  const salt = crypto.randomBytes(16);
  ensureDir(path.dirname(saltPath));
  writeJsonAtomic(saltPath, { salt: salt.toString("base64") });
  return salt;
}

function deriveKey(dataRoot) {
  const salt = getOrCreateSalt(dataRoot);
  const userKey = `${os.userInfo().username}:${os.hostname()}`;
  return crypto.scryptSync(userKey, salt, 32);
}

function getSafeStorage() {
  if (process.env.ZERODAY_VAULT_FORCE_FALLBACK === "1") {
    return null;
  }

  try {
    const electron = require("electron");
    const safeStorage = electron && electron.safeStorage;
    if (safeStorage && safeStorage.isEncryptionAvailable()) {
      return safeStorage;
    }
  } catch (error) {
    return null;
  }

  return null;
}

function encryptWithFallback(dataRoot, seedText) {
  const key = deriveKey(dataRoot);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(seedText, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    version: VAULT_VERSION,
    method: METHOD_AES_GCM_SCRYPT,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: ciphertext.toString("base64")
  };
}

function decryptWithFallback(dataRoot, payload) {
  const key = deriveKey(dataRoot);
  const iv = Buffer.from(payload.iv, "base64");
  const tag = Buffer.from(payload.tag, "base64");
  const data = Buffer.from(payload.data, "base64");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]);
  return plaintext.toString("utf8");
}

function encryptSeed(dataRoot, seedText) {
  const safeStorage = getSafeStorage();
  if (!safeStorage) {
    return encryptWithFallback(dataRoot, seedText);
  }

  return {
    version: VAULT_VERSION,
    method: METHOD_SAFE_STORAGE,
    data: safeStorage.encryptString(seedText).toString("base64")
  };
}

function decryptSeed(dataRoot, payload) {
  if (!payload || payload.version !== VAULT_VERSION) {
    throw new Error("Unsupported seed vault version.");
  }

  const method = payload.method || METHOD_AES_GCM_SCRYPT;
  if (method === METHOD_SAFE_STORAGE) {
    const safeStorage = getSafeStorage();
    if (!safeStorage) {
      throw new Error("Electron safeStorage is not available for this seed.");
    }

    return safeStorage.decryptString(Buffer.from(payload.data, "base64"));
  }

  if (method === METHOD_AES_GCM_SCRYPT) {
    return decryptWithFallback(dataRoot, payload);
  }

  throw new Error("Unsupported seed vault method.");
}

module.exports = {
  encryptSeed,
  decryptSeed,
  METHOD_SAFE_STORAGE,
  METHOD_AES_GCM_SCRYPT
};
