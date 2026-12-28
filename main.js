const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const https = require("https");
const { pipeline } = require("stream/promises");

const GITHUB_REPO = "andreoluiz/hero_siege_building";
let mainWin = null;
let availableUpdate = null;
let updateInProgress = false;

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

const ASSET_HOSTS = new Set(["github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com"]);

function openAssetStream(url, redirects = 0) {
  const target = new URL(url);
  if (target.protocol !== "https:" || !ASSET_HOSTS.has(target.hostname) || redirects > 5) {
    throw new Error("Endereço de download inválido.");
  }
  return new Promise((resolve, reject) => {
    const req = https.get(target, { headers: { "User-Agent": "Hero-Siege-Building-Updater" } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        resolve(Promise.resolve().then(() => openAssetStream(new URL(res.headers.location, target), redirects + 1)));
      } else if (res.statusCode === 200) {
        resolve(res);
      } else {
        res.resume();
        reject(new Error(`Download HTTP ${res.statusCode}`));
      }
    });
    req.setTimeout(30000, () => req.destroy(new Error("Tempo limite do download excedido.")));
    req.on("error", reject);
  });
}

function selectReleaseAsset(release, latest, platform = process.platform, arch = process.arch) {
  if (!/^\d+\.\d+\.\d+$/.test(latest)) return null;
  const debArch = { x64: "amd64", arm64: "arm64" }[arch];
  const isCompatible = name => {
    if (platform === "win32") return /\.exe$/i.test(name);
    return platform === "linux" && debArch &&
      name === `hero-siege-building_${latest}_${debArch}.deb`;
  };
  return (release.assets || []).find(asset => {
    if (!asset.name || path.basename(asset.name) !== asset.name ||
        asset.name.includes("\\") || !isCompatible(asset.name)) return false;
    const expected = `https://github.com/${GITHUB_REPO}/releases/download/${encodeURIComponent(release.tag_name)}/${encodeURIComponent(asset.name)}`;
    return asset.browser_download_url === expected;
  }) || null;
}

ipcMain.handle("app:get-version", () => app.getVersion());
ipcMain.handle("app:open-external", (_, url) => shell.openExternal(url));

ipcMain.handle("app:check-update", async () => {
  const current = app.getVersion();
  availableUpdate = null;
  try {
    const rel = await fetchJson(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
    const latest = String(rel.tag_name || "").replace(/^v/i, "");
    const hasUpdate = !!latest && compareVersions(latest, current) > 0;
    availableUpdate = hasUpdate ? selectReleaseAsset(rel, latest) : null;
    return {
      ok: true,
      current,
      latest: latest || current,
      hasUpdate,
      releaseUrl: rel.html_url || `https://github.com/${GITHUB_REPO}/releases`,
      downloadUrl: availableUpdate?.browser_download_url || null,
      filename: availableUpdate?.name || null
    };
  } catch (err) {
    if (String(err.message).includes("404")) {
      return { ok: true, current, latest: current, hasUpdate: false, noReleaseYet: true, releaseUrl: `https://github.com/${GITHUB_REPO}/releases` };
    }
    return { ok: false, current, error: err.message };
  }
});

ipcMain.handle("app:download-install", async () => {
  if (!availableUpdate) throw new Error("Verifique se há uma atualização antes de baixar.");
  if (updateInProgress) throw new Error("Já existe um download em andamento.");
  const asset = availableUpdate;
  updateInProgress = true;
  let dir;
  let dest;
  try {
    dir = await fs.promises.mkdtemp(path.join(app.getPath("temp"), "hero-siege-update-"));
    dest = path.join(dir, asset.name);
    const stream = await openAssetStream(asset.browser_download_url);
    let received = 0;
    let lastPct = -1;
    stream.on("data", chunk => {
      received += chunk.length;
      if (asset.size <= 0) return;
      const pct = Math.min(100, Math.floor(received / asset.size * 100));
      if (pct !== lastPct && mainWin && !mainWin.isDestroyed()) {
        mainWin.webContents.send("app:download-progress", pct);
        lastPct = pct;
      }
    });
    await pipeline(stream, fs.createWriteStream(dest, { flags: "wx" }));
    if (asset.size > 0 && received !== asset.size) throw new Error("Download incompleto.");
  } catch (err) {
    if (dir) await fs.promises.rm(dir, { recursive: true, force: true }).catch(() => {});
    throw err;
  } finally {
    updateInProgress = false;
  }

  const error = await shell.openPath(dest);
  if (error) return { ok: false, dest, error };
  if (process.platform === "win32") setTimeout(() => app.quit(), 800);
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
