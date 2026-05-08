const GUID_REGEX = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
const MAC_REGEX = /(?:[0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}/g;

function maskValue(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = String(value);
  return text.replace(GUID_REGEX, "***").replace(MAC_REGEX, "***");
}

function formatLine(scope, level, parts) {
  const message = parts.map(maskValue).join(" ");
  return `[${scope}] ${level.toUpperCase()}: ${message}`.trim();
}

function createLogger({ scope }) {
  const loggerScope = scope || "app";

  return {
    info: (...parts) => console.log(formatLine(loggerScope, "info", parts)),
    warn: (...parts) => console.warn(formatLine(loggerScope, "warn", parts)),
    error: (...parts) => console.error(formatLine(loggerScope, "error", parts)),
    debug: (...parts) => console.log(formatLine(loggerScope, "debug", parts))
  };
}

module.exports = {
  createLogger,
  maskValue
};
