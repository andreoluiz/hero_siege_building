const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("hsUpdater", {
  getVersion: () => ipcRenderer.invoke("app:get-version"),
  checkUpdate: () => ipcRenderer.invoke("app:check-update"),
  downloadAndInstall: () => ipcRenderer.invoke("app:download-install"),
  openExternal: (url) => ipcRenderer.invoke("app:open-external", url),
  onProgress: (cb) => {
    const listener = (_, pct) => cb(pct);
    ipcRenderer.on("app:download-progress", listener);
    return () => ipcRenderer.removeListener("app:download-progress", listener);
  }
});
