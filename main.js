const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { createTrustContext, setTrustedWebContents } = require("./utils/ipcTrust");
const { registerIpcHandlers } = require("./services/ipcHandlers");
const { ensureDir } = require("./utils/helpers");
const { createLogger } = require("./utils/logger");

const logger = createLogger({ scope: "main" });

let mainWindow = null;

function createMainWindow(indexPath, preloadPath) {
  const win = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 980,
    minHeight: 640,
    frame: false,
    backgroundColor: "#08090a",
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: preloadPath
    }
  });

  win.once("ready-to-show", () => win.show());
  win.loadFile(indexPath);

  return win;
}

function bootstrap() {
  const indexPath = path.join(__dirname, "index.html");
  const preloadPath = path.join(__dirname, "renderer", "preload.js");
  const dataRoot = app.getPath("userData");

  ensureDir(dataRoot);

  const trustContext = createTrustContext({ expectedIndexPath: indexPath });
  mainWindow = createMainWindow(indexPath, preloadPath);
  setTrustedWebContents(trustContext, mainWindow.webContents, indexPath);

  registerIpcHandlers({
    ipcMain,
    app,
    trustContext,
    dataRoot,
    getMainWindow: () => mainWindow,
    logger
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(bootstrap);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    bootstrap();
  }
});
