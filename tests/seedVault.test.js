const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  decryptSeed,
  encryptSeed,
  METHOD_AES_GCM_SCRYPT
} = require("../utils/seedVault");

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "zeroday-test-"));
}

test("seed vault round-trips with forced fallback encryption", () => {
  const previous = process.env.ZERODAY_VAULT_FORCE_FALLBACK;
  process.env.ZERODAY_VAULT_FORCE_FALLBACK = "1";

  try {
    const dataRoot = makeTempDir();
    const payload = encryptSeed(dataRoot, "secret-seed");
    const plaintext = decryptSeed(dataRoot, payload);

    assert.equal(payload.version, 1);
    assert.equal(payload.method, METHOD_AES_GCM_SCRYPT);
    assert.equal(plaintext, "secret-seed");
  } finally {
    if (previous === undefined) {
      delete process.env.ZERODAY_VAULT_FORCE_FALLBACK;
    } else {
      process.env.ZERODAY_VAULT_FORCE_FALLBACK = previous;
    }
  }
});

test("seed vault throws on corrupted salt JSON", () => {
  const previous = process.env.ZERODAY_VAULT_FORCE_FALLBACK;
  process.env.ZERODAY_VAULT_FORCE_FALLBACK = "1";

  try {
    const dataRoot = makeTempDir();
    const seedsDir = path.join(dataRoot, "seeds");
    fs.mkdirSync(seedsDir, { recursive: true });
    fs.writeFileSync(path.join(seedsDir, "salt.json"), "{not-json", "utf8");

    assert.throws(() => encryptSeed(dataRoot, "secret-seed"), /Invalid JSON/);
  } finally {
    if (previous === undefined) {
      delete process.env.ZERODAY_VAULT_FORCE_FALLBACK;
    } else {
      process.env.ZERODAY_VAULT_FORCE_FALLBACK = previous;
    }
  }
});
