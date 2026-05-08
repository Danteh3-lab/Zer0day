const { ensureTrusted } = require("../utils/ipcTrust");
const { createSeedService } = require("./seedService");
const { createOneClickService } = require("./oneClickService");
const { createHwidCheckerService } = require("./hwidCheckerService");

function registerIpcHandlers({ ipcMain, app, trustContext, dataRoot, getMainWindow, logger }) {
  const seedService = createSeedService({ dataRoot, logger });
  const oneClickService = createOneClickService({ dataRoot, logger });
  const hwidCheckerService = createHwidCheckerService({ dataRoot, logger });

  ipcMain.handle("app:getInfo", (event) => {
    ensureTrusted(event, trustContext);
    return {
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform
    };
  });

  ipcMain.handle("seed:list", (event) => {
    ensureTrusted(event, trustContext);
    return seedService.listSeeds();
  });

  ipcMain.handle("seed:create", (event, payload) => {
    ensureTrusted(event, trustContext);
    return seedService.createSeed(payload || {});
  });

  ipcMain.handle("seed:derive", (event, seedId) => {
    ensureTrusted(event, trustContext);
    return seedService.deriveFromSeed(seedId);
  });

  ipcMain.handle("oneClick:run", async (event, seedId) => {
    ensureTrusted(event, trustContext);
    return oneClickService.run(seedId);
  });

  ipcMain.handle("hwid:check", async (event, seedId) => {
    ensureTrusted(event, trustContext);
    return hwidCheckerService.check(seedId);
  });

  ipcMain.handle("window:control", (event, action) => {
    ensureTrusted(event, trustContext);
    const window = getMainWindow();
    if (!window) {
      return { ok: false };
    }

    if (action === "minimize") {
      window.minimize();
    } else if (action === "toggle-maximize") {
      if (window.isMaximized()) {
        window.unmaximize();
      } else {
        window.maximize();
      }
    } else if (action === "close") {
      window.close();
    }

    return { ok: true };
  });
}

module.exports = {
  registerIpcHandlers
};
