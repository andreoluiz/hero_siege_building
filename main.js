const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const https = require("https");

const GITHUB_REPO = "andreoluiz/hero_siege_building";
let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1120,
    minHeight: 720,
    title: `Hero Siege Building v${app.getVersion()} — Path of Building for Hero Siege`,
    backgroundColor: "#0a080d",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  Menu.setApplicationMenu(null);
  mainWin.loadFile(path.join(__dirname, "index.html"));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": "Hero-Siege-Building-Updater" } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchJson(res.headers.location));
      }
      let data = "";
      res.on("data", chunk => { data += chunk; });
      res.on("end", () => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    });
    req.on("error", reject);
  });
}

function compareVersions(a, b) {
  const pa = String(a).replace(/^v/i, "").split(".").map(Number);
  const pb = String(b).replace(/^v/i, "").split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const da = pa[i] || 0, db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

function downloadFile(url, dest, onProgress) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": "Hero-Siege-Building-Updater" } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(downloadFile(res.headers.location, dest, onProgress));
      }
      if (res.statusCode !== 200) return reject(new Error(`Download HTTP ${res.statusCode}`));
      const total = Number(res.headers["content-length"] || 0);
      let received = 0;
      const out = fs.createWriteStream(dest);
      res.on("data", chunk => {
        received += chunk.length;
        if (total > 0 && onProgress) onProgress(Math.round((received / total) * 100));
      });
      res.pipe(out);
      out.on("finish", () => out.close(() => resolve(dest)));
      out.on("error", reject);
    });
    req.on("error", reject);
  });
}

ipcMain.handle("app:get-version", () => app.getVersion());
ipcMain.handle("app:open-external", (_, url) => shell.openExternal(url));

ipcMain.handle("app:check-update", async () => {
  const current = app.getVersion();
  try {
    const rel = await fetchJson(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
    const latest = String(rel.tag_name || "").replace(/^v/i, "");
    const exeAsset = (rel.assets || []).find(a => /\.exe$/i.test(a.name));
    const hasUpdate = latest && compareVersions(latest, current) > 0;
    return {
      ok: true,
      current,
      latest: latest || current,
      hasUpdate,
      releaseUrl: rel.html_url || `https://github.com/${GITHUB_REPO}/releases`,
      downloadUrl: exeAsset ? exeAsset.browser_download_url : null,
      filename: exeAsset ? exeAsset.name : null
    };
  } catch (err) {
    if (String(err.message).includes("404")) {
      return { ok: true, current, latest: current, hasUpdate: false, noReleaseYet: true, releaseUrl: `https://github.com/${GITHUB_REPO}/releases` };
    }
    return { ok: false, current, error: err.message };
  }
});

ipcMain.handle("app:download-install", async (_, { url, filename }) => {
  const dest = path.join(app.getPath("temp"), filename || "HeroSiegeBuildingSetup.exe");
  await downloadFile(url, dest, pct => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send("app:download-progress", pct);
    }
  });
  await shell.openPath(dest);
  setTimeout(() => app.quit(), 800);
  return { ok: true, dest };
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
