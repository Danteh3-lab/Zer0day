const path = require("path");
const { fileURLToPath } = require("url");

function normalizePath(value) {
  return path.normalize(path.resolve(value));
}

function frameUrlToPath(frameUrl) {
  if (!frameUrl || !frameUrl.startsWith("file://")) {
    return null;
  }

  try {
    return normalizePath(fileURLToPath(frameUrl));
  } catch (error) {
    return null;
  }
}

function createTrustContext({ expectedIndexPath }) {
  return {
    expectedIndexPath: normalizePath(expectedIndexPath),
    trustedWebContentsId: null
  };
}

function setTrustedWebContents(context, webContents, indexPath) {
  context.trustedWebContentsId = webContents.id;
  context.expectedIndexPath = normalizePath(indexPath);
}

function ensureTrusted(event, context) {
  if (!context || context.trustedWebContentsId === null) {
    throw new Error("Trust context not initialized.");
  }

  if (!event || !event.sender || event.sender.id !== context.trustedWebContentsId) {
    throw new Error("Untrusted IPC sender.");
  }

  if (event.senderFrame && event.senderFrame.url) {
    const senderPath = frameUrlToPath(event.senderFrame.url);
    if (!senderPath || senderPath !== context.expectedIndexPath) {
      throw new Error("Untrusted IPC frame.");
    }
  }
}

module.exports = {
  createTrustContext,
  setTrustedWebContents,
  ensureTrusted
};
