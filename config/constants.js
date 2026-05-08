const path = require("path");
const os = require("os");

const APP_NAME = "Zeroday";
const SEED_VERSION = 1;

const DATA_DIR_NAME = "zeroday";
const JOURNAL_DIR_NAME = "journal";
const SEED_DIR_NAME = "seeds";
const LOG_DIR_NAME = "logs";

const DEFAULT_DATA_ROOT = path.join(os.homedir(), "AppData", "Roaming", APP_NAME);

const SAFE_BROWSER_TARGETS = {
  chrome: ["Cache", "Code Cache", "GPUCache", "Service Worker"],
  edge: ["Cache", "Code Cache", "GPUCache", "Service Worker"],
  firefox: ["cache2", "startupCache"]
};

module.exports = {
  APP_NAME,
  SEED_VERSION,
  DATA_DIR_NAME,
  JOURNAL_DIR_NAME,
  SEED_DIR_NAME,
  LOG_DIR_NAME,
  DEFAULT_DATA_ROOT,
  SAFE_BROWSER_TARGETS
};
