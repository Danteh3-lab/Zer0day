const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("zeroday", {
  app: {
    getInfo: () => ipcRenderer.invoke("app:getInfo")
  },
  seed: {
    list: () => ipcRenderer.invoke("seed:list"),
    create: (payload) => ipcRenderer.invoke("seed:create", payload),
    derive: (seedId) => ipcRenderer.invoke("seed:derive", seedId)
  },
  oneClick: {
    run: (seedId) => ipcRenderer.invoke("oneClick:run", seedId)
  },
  hwid: {
    check: (seedId) => ipcRenderer.invoke("hwid:check", seedId)
  },
  windowControl: {
    minimize: () => ipcRenderer.invoke("window:control", "minimize"),
    toggleMaximize: () => ipcRenderer.invoke("window:control", "toggle-maximize"),
    close: () => ipcRenderer.invoke("window:control", "close")
  }
});
