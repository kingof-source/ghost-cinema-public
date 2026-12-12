require("dotenv").config();
const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("node:path");

const isDev = !app.isPackaged;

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
      poster: item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : null,
      backdrop: item.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${item.backdrop_path}`
        : null,
      year: (item.release_date || item.first_air_date || "").slice(0, 4),
      rating: item.vote_average || 0
    }));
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