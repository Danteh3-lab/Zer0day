const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function writeFileAtomic(filePath, data) {
  const dirPath = path.dirname(filePath);
  ensureDir(dirPath);

  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, data);
  fs.renameSync(tempPath, filePath);
}

function readJsonSafe(filePath, fallback) {
  if (!fileExists(filePath)) {
    return fallback;
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function readJsonStrict(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${filePath}: ${error.message}`);
  }
}

function readJsonOptionalStrict(filePath, fallback) {
  if (!fileExists(filePath)) {
    return fallback;
  }

  return readJsonStrict(filePath);
}

function writeJsonAtomic(filePath, value) {
  const payload = JSON.stringify(value, null, 2);
  writeFileAtomic(filePath, payload);
}

module.exports = {
  ensureDir,
  fileExists,
  writeFileAtomic,
  readJsonSafe,
  readJsonStrict,
  readJsonOptionalStrict,
  writeJsonAtomic
};
