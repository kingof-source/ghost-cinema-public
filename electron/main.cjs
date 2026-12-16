const { app, BrowserWindow, ipcMain, shell, dialog, protocol, net, session } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const { pathToFileURL } = require("node:url");

require("dotenv").config({
  path: app.isPackaged
    ? path.join(app.getPath("userData"), ".env")
    : path.join(__dirname, "..", ".env")
});

const isDev = !app.isPackaged;

const crypto = require("node:crypto");
let selectedLibraryFolder = null;
const playbackFiles = new Map();

const pendingDownloadRequests = new Map();
const activeDownloads = new Map();
const downloadRecords = new Map();

function getDownloadsDirectory() {
  return path.join(app.getPath("userData"), "downloads");
}

function getDownloadStorePath() {
  return path.join(app.getPath("userData"), "downloads-store.json");
}

async function saveDownloadStore() {
  const records = [...downloadRecords.values()];
  await fs.writeFile(getDownloadStorePath(), JSON.stringify(records, null, 2), "utf8");
}

async function loadDownloadStore() {
  try {
    const records = JSON.parse(await fs.readFile(getDownloadStorePath(), "utf8"));
    for (const record of records) {
      if (record && typeof record.id === "string" && typeof record.filePath === "string") {
        if (record.status !== "completed") record.status = "interrupted";
        downloadRecords.set(record.id, record);
      }
    }
  } catch {
    // A first launch or missing history file is normal.
  }

  await fs.mkdir(getDownloadsDirectory(), { recursive: true });
}

function isManagedDownloadPath(filePath) {
  const root = path.resolve(getDownloadsDirectory());
  const target = path.resolve(filePath);
  const relative = path.relative(root, target);
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}

function publicDownloadRecord(record) {
  const { filePath, ...safeRecord } = record;
  return safeRecord;
}

function safeDownloadFilename(value) {
  let name = String(value || "video.mp4")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/[. ]+$/g, "")
    .slice(0, 150);

  if (!name || name === "." || name === "..") name = "video.mp4";
  if (!path.extname(name)) name += ".mp4";
  return name;
}

async function uniqueDownloadPath(filename) {
  const directory = getDownloadsDirectory();
  const extension = path.extname(filename);
  const base = path.basename(filename, extension);
  let candidate = path.join(directory, filename);
  let number = 1;

  while (true) {
    try {
      await fs.access(candidate);
      candidate = path.join(directory, `${base} (${number++})${extension}`);
    } catch {
      return candidate;
    }
  }
}

function sendDownloadUpdate(webContents, data) {
  if (webContents && !webContents.isDestroyed()) {
    webContents.send("downloads:progress", data);
  }
}

ipcMain.handle("library:get-saved-folder", async () => {
  return selectedLibraryFolder;
});

protocol.registerSchemesAsPrivileged([
  {
    scheme: "ghost-video",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  }
]);
const VIDEO_EXTENSIONS = new Set([
  ".mp4", ".mkv", ".webm", ".mov", ".avi", ".m4v", ".mpeg", ".mpg"
]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1050,
    minHeight: 680,
    backgroundColor: "#090c13",
    title: "GHOST CINEMA",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (isDev) {
    win.loadURL("http://127.0.0.1:5173");
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
}

ipcMain.handle("library:choose-folder", async () => {
  const result = await dialog.showOpenDialog({
    title: "Choose your video library folder",
    properties: ["openDirectory"]
  });

  if (result.canceled || !result.filePaths.length) return null;

  selectedLibraryFolder = path.resolve(result.filePaths[0]);

  const settingsPath = path.join(app.getPath("userData"), "library-settings.json");
  await fs.writeFile(
    settingsPath,
    JSON.stringify({ folder: selectedLibraryFolder }, null, 2),
    "utf8"
  );

  playbackFiles.clear();

  return selectedLibraryFolder;
});

ipcMain.handle("library:scan", async (_event, folderPath) => {
  if (
    typeof folderPath !== "string" ||
    !selectedLibraryFolder ||
    path.resolve(folderPath).toLowerCase() !== selectedLibraryFolder.toLowerCase()
  ) {
    throw new Error("Please select a library folder through GHOST CINEMA first.");
  }

  const root = selectedLibraryFolder;
  const rootInfo = await fs.stat(root);

  if (!rootInfo.isDirectory()) {
    throw new Error("The selected location is not a folder.");
  }

  playbackFiles.clear();
  const videos = [];

  async function scan(directory, depth = 0) {
    if (depth > 5 || videos.length >= 1000) return;

    let entries;
    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (videos.length >= 1000) break;

      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await scan(fullPath, depth + 1);
      } else if (
        entry.isFile() &&
        VIDEO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
      ) {
        try {
          const info = await fs.stat(fullPath);
          const token = crypto.randomUUID();
          const stableId = crypto.createHash("sha256")
            .update(path.resolve(fullPath).toLowerCase())
            .digest("hex");

          playbackFiles.set(token, fullPath);

          videos.push({
            id: stableId,
            name: path.basename(entry.name, path.extname(entry.name)),
            filename: entry.name,
            size: info.size,
            url: `ghost-video://media/${token}`
          });
        } catch {
          // Ignore files that cannot be read.
        }
      }
    }
  }

  await scan(root);
  return videos;
});
ipcMain.handle("movies:search", async (_event, query) => {
  const cleanQuery = String(query || "").trim().slice(0, 100);
  if (!cleanQuery) return [];

  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) {
    throw new Error("TMDB API token is missing. Add it to your local .env file and restart the app.");
  }

  const endpoint = new URL("https://api.themoviedb.org/3/search/multi");
  endpoint.searchParams.set("query", cleanQuery);
  endpoint.searchParams.set("include_adult", "false");

  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }
  });

  if (!response.ok) throw new Error(`Movie search failed (${response.status}).`);

  const data = await response.json();

  return (data.results || [])
    .filter(item => item.media_type === "movie" || item.media_type === "tv")
    .map(item => ({
      id: item.id,
      mediaType: item.media_type,
      title: item.title || item.name || "Untitled",
      overview: item.overview || "",
      poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
      backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}` : null,
      year: (item.release_date || item.first_air_date || "").slice(0, 4),
      rating: item.vote_average || 0,
      genreIds: item.genre_ids || []
    }));
});

ipcMain.handle("providers:get", async (_event, args = {}) => {
  const { id, mediaType, region = "KE" } = args;
  const cleanId = Number(id);
  const type = mediaType === "tv" ? "tv" : "movie";
  const cleanRegion = String(region).toUpperCase();

  if (!Number.isInteger(cleanId) || cleanId <= 0) throw new Error("Invalid title ID.");
  if (!/^[A-Z]{2}$/.test(cleanRegion)) throw new Error("Invalid region.");

  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) throw new Error("TMDB API token is missing.");

  const endpoint = new URL(`https://api.themoviedb.org/3/${type}/${cleanId}/watch/providers`);
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }
  });

  if (!response.ok) throw new Error(`Provider lookup failed (${response.status}).`);

  const data = await response.json();
  const regionData = data.results?.[cleanRegion];

  if (!regionData) return { region: cleanRegion, link: null, groups: {} };

  const categories = ["flatrate", "free", "ads", "rent", "buy"];
  const groups = {};

  for (const category of categories) {
    groups[category] = (regionData[category] || []).map(provider => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logo: provider.logo_path ? `https://image.tmdb.org/t/p/w92${provider.logo_path}` : null
    }));
  }

  return { region: cleanRegion, link: regionData.link || null, groups };
});

ipcMain.handle("catalog:get", async (_event, mode = "trending") => {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) throw new Error("TMDB API token is missing.");

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json"
  };

  async function fetchEndpoint(endpointPath) {
    const response = await fetch(`https://api.themoviedb.org/3/${endpointPath}`, { headers });
    if (!response.ok) throw new Error(`TMDB catalogue request failed (${response.status}).`);
    return response.json();
  }

  let results = [];

  if (mode === "trending") {
    const data = await fetchEndpoint("trending/all/week");
    results = data.results || [];
  } else if (mode === "discover") {
    const [movies, shows] = await Promise.all([
      fetchEndpoint("movie/popular"),
      fetchEndpoint("tv/popular")
    ]);

    results = [
      ...(movies.results || []).map(item => ({ ...item, media_type: "movie" })),
      ...(shows.results || []).map(item => ({ ...item, media_type: "tv" }))
    ].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  } else {
    throw new Error("Unknown catalogue mode.");
  }

  return results
    .filter(item => item.media_type === "movie" || item.media_type === "tv")
    .map(item => ({
      id: item.id,
      mediaType: item.media_type,
      title: item.title || item.name || "Untitled",
      overview: item.overview || "",
      poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
      backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}` : null,
      year: (item.release_date || item.first_air_date || "").slice(0, 4),
      rating: item.vote_average || 0,
      genreIds: item.genre_ids || []
    }));
});

ipcMain.handle("downloads:start", async (event, rawUrl) => {
  if (typeof rawUrl !== "string" || rawUrl.length > 4096) {
    throw new Error("Enter a valid direct video download URL.");
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("The download URL is invalid.");
  }

  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname.toLowerCase())
  ) {
    throw new Error("Only public HTTPS download links are supported.");
  }

  if (pendingDownloadRequests.has(event.sender.id)) {
    throw new Error("Please wait for the current download to start.");
  }

  const filename = safeDownloadFilename(
    decodeURIComponent(path.basename(parsed.pathname) || "video.mp4")
  );

  await fs.mkdir(getDownloadsDirectory(), { recursive: true });
  const filePath = await uniqueDownloadPath(filename);
  const id = crypto.randomUUID();

  const record = {
    id,
    filename: path.basename(filePath),
    filePath,
    status: "starting",
    receivedBytes: 0,
    totalBytes: 0,
    progress: 0,
    createdAt: Date.now()
  };

  downloadRecords.set(id, record);
  await saveDownloadStore();

  pendingDownloadRequests.set(event.sender.id, {
    id,
    filePath,
    url: parsed.toString(),
    webContents: event.sender
  });

  try {
    event.sender.downloadURL(parsed.toString());
  } catch (error) {
    pendingDownloadRequests.delete(event.sender.id);
    record.status = "interrupted";
    await saveDownloadStore();
    throw new Error(error.message || "Could not start the download.");
  }

  return { id, filename: record.filename };
});

ipcMain.handle("downloads:list", async () => {
  return [...downloadRecords.values()]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .map(publicDownloadRecord);
});

ipcMain.handle("downloads:play", async (_event, id) => {
  const record = downloadRecords.get(String(id));

  if (!record || record.status !== "completed") {
    throw new Error("This download is not ready to play.");
  }

  if (!isManagedDownloadPath(record.filePath)) {
    throw new Error("The download location is not valid.");
  }

  const info = await fs.stat(record.filePath).catch(() => null);
  if (!info || !info.isFile()) {
    throw new Error("The downloaded video file could not be found.");
  }

  const token = crypto.randomUUID();
  playbackFiles.set(token, record.filePath);

  return {
    id: record.id,
    name: path.basename(record.filename, path.extname(record.filename)),
    filename: record.filename,
    size: info.size,
    url: `ghost-video://media/${token}`
  };
});

ipcMain.handle("downloads:delete", async (_event, id) => {
  const record = downloadRecords.get(String(id));
  if (!record) return false;

  if (!isManagedDownloadPath(record.filePath)) {
    throw new Error("The download location is not valid.");
  }

  await fs.rm(record.filePath, { force: true });
  downloadRecords.delete(record.id);
  await saveDownloadStore();

  return true;
});

ipcMain.handle("downloads:pause", async (_event, id) => {
  const item = activeDownloads.get(String(id));
  if (!item) return false;
  if (!item.isPaused()) item.pause();
  return true;
});

ipcMain.handle("downloads:resume", async (_event, id) => {
  const item = activeDownloads.get(String(id));
  if (!item) return false;
  if (item.isPaused()) item.resume();
  return true;
});

ipcMain.handle("downloads:cancel", async (_event, id) => {
  const item = activeDownloads.get(String(id));
  if (!item) return false;
  item.cancel();
  return true;
});
app.whenReady().then(async () => {
  await loadDownloadStore();
  try {
    const settingsPath = path.join(app.getPath("userData"), "library-settings.json");
    const savedSettings = JSON.parse(await fs.readFile(settingsPath, "utf8"));

    if (typeof savedSettings.folder === "string") {
      selectedLibraryFolder = path.resolve(savedSettings.folder);
    }
  } catch {
    selectedLibraryFolder = null;
  }
  session.defaultSession.on("will-download", (event, item, webContents) => {
    const request = pendingDownloadRequests.get(webContents.id);
    if (!request) return;

    pendingDownloadRequests.delete(webContents.id);

    const { id, filePath } = request;
    const record = downloadRecords.get(id);
    if (!record) return;

    item.setSavePath(filePath);
    activeDownloads.set(id, item);

    const report = (status) => {
      record.status = status;
      record.receivedBytes = item.getReceivedBytes();
      record.totalBytes = item.getTotalBytes();
      record.progress = item.getTotalBytes() > 0
        ? Math.round(item.getReceivedBytes() / item.getTotalBytes() * 100)
        : 0;

      sendDownloadUpdate(webContents, publicDownloadRecord(record));
      saveDownloadStore().catch(() => {});
    };

    report("started");

    item.on("updated", (_event, state) => {
      report(item.isPaused() ? "paused" : state);
    });

    item.once("done", async (_event, state) => {
      record.status = state;

      if (state === "completed") {
        const info = await fs.stat(filePath).catch(() => null);
        if (info) {
          record.receivedBytes = info.size;
          record.totalBytes = info.size;
          record.progress = 100;
        } else {
          record.status = "interrupted";
        }
      }

      await saveDownloadStore().catch(() => {});
      report(record.status);
      activeDownloads.delete(id);
    });
  });
  await protocol.handle("ghost-video", async (request) => {
    try {
      const requested = new URL(request.url);

      if (requested.hostname !== "media") {
        return new Response("Not found", { status: 404 });
      }

      const token = requested.pathname.slice(1);
      const filePath = playbackFiles.get(token);

      if (!filePath) {
        return new Response("Video not found. Scan your library again.", { status: 404 });
      }

      return await net.fetch(require("node:url").pathToFileURL(filePath).href, {
        headers: request.headers
      });
    } catch {
      return new Response("Unable to open this video.", { status: 500 });
    }
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
