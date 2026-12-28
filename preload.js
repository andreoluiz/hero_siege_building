const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("hsUpdater", {
  getVersion: () => ipcRenderer.invoke("app:get-version"),
  checkUpdate: () => ipcRenderer.invoke("app:check-update"),
  downloadAndInstall: (url, filename) => ipcRenderer.invoke("app:download-install", { url, filename }),
  openExternal: (url) => ipcRenderer.invoke("app:open-external", url),
  onProgress: (cb) => {
    ipcRenderer.removeAllListeners("app:download-progress");
    ipcRenderer.on("app:download-progress", (_, pct) => cb(pct));
  }
});
