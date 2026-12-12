const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ghostCinema", {
  searchMovies: (query) => ipcRenderer.invoke("movies:search", query)
});