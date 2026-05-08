const path = require("path");
const crypto = require("crypto");
const { ensureDir, readJsonOptionalStrict, writeJsonAtomic } = require("../utils/helpers");
const { encryptSeed, decryptSeed } = require("../utils/seedVault");
const { deriveIdentifiers } = require("../utils/seed");
const { SEED_VERSION } = require("../config/constants");

function createSeedService({ dataRoot, logger }) {
  const seedsDir = path.join(dataRoot, "seeds");
  const seedsFile = path.join(seedsDir, "seeds.json");

  function loadSeeds() {
    const data = readJsonOptionalStrict(seedsFile, { items: [] });
    if (!data || !Array.isArray(data.items)) {
      throw new Error("Invalid seeds file: expected an items array.");
    }

    return data;
  }

  function saveSeeds(data) {
    writeJsonAtomic(seedsFile, data);
  }

  function listSeeds() {
    const data = loadSeeds();
    return data.items.map(({ encryptedSeed, ...rest }) => rest);
  }

  function createSeed({ name, seed, notes } = {}) {
    ensureDir(seedsDir);
    const data = loadSeeds();
    const normalizedName = String(name || "").trim() || "Seed";
    const normalizedSeed = String(seed || "").trim();
    const seedValue = normalizedSeed || crypto.randomBytes(16).toString("hex");
    const record = {
      id: crypto.randomUUID(),
      name: normalizedName,
      createdAt: new Date().toISOString(),
      version: SEED_VERSION,
      notes: String(notes || "").trim(),
      encryptedSeed: encryptSeed(dataRoot, seedValue)
    };

    data.items.push(record);
    saveSeeds(data);

    return {
      id: record.id,
      name: record.name,
      createdAt: record.createdAt,
      version: record.version,
      notes: record.notes
    };
  }

  function findSeed(seedId) {
    const data = loadSeeds();
    const record = data.items.find((item) => item.id === seedId);
    if (!record) {
      throw new Error("Seed not found.");
    }
    return record;
  }

  function deriveFromSeed(seedId) {
    const record = findSeed(seedId);
    const seedValue = decryptSeed(dataRoot, record.encryptedSeed);
    const identifiers = deriveIdentifiers(seedValue, record.version);
    return {
      seedId: record.id,
      version: record.version,
      identifiers
    };
  }

  return {
    listSeeds,
    createSeed,
    deriveFromSeed
  };
}

module.exports = {
  createSeedService
};
