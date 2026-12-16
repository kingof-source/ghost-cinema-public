const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ghostCinema", {
  searchMovies: (query) => ipcRenderer.invoke("movies:search", query),

  getProviders: (id, mediaType, region = "KE") =>
    ipcRenderer.invoke("providers:get", { id, mediaType, region }),

  getCatalog: (mode) =>
    ipcRenderer.invoke("catalog:get", mode),

  chooseLibraryFolder: () =>
    ipcRenderer.invoke("library:choose-folder"),

  scanLibrary: (folderPath) =>
    ipcRenderer.invoke("library:scan", folderPath),

  startDownload: (url) => ipcRenderer.invoke("downloads:start", url),

  listDownloads: () => ipcRenderer.invoke("downloads:list"),

  playDownload: (id) => ipcRenderer.invoke("downloads:play", id),

  deleteDownload: (id) => ipcRenderer.invoke("downloads:delete", id),

  pauseDownload: (id) => ipcRenderer.invoke("downloads:pause", id),

  resumeDownload: (id) => ipcRenderer.invoke("downloads:resume", id),

  cancelDownload: (id) => ipcRenderer.invoke("downloads:cancel", id),

  onDownloadProgress: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on("downloads:progress", listener);
    return () => ipcRenderer.removeListener("downloads:progress", listener);
  },
  getSavedLibraryFolder: () =>
    ipcRenderer.invoke("library:get-saved-folder")
});
