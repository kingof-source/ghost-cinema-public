import React, { useState, useEffect, useRef } from "react";
import {
  Search, House, Compass, Bookmark, Download, Settings, Play,
  Film, Tv, Sparkles, Clapperboard, Star, ChevronRight, Menu
} from "lucide-react";

const image = (id, width = 500) =>
  `https://image.tmdb.org/t/p/w${width}${id}`;

const samples = [
  { id: 1, title: "Interstellar", year: "2014", rating: 8.7, mediaType: "movie", poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6M7Q7j6q8.jpg", overview: "A journey beyond the stars." },
  { id: 2, title: "Dune: Part Two", year: "2024", rating: 8.2, mediaType: "movie", poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", overview: "The journey continues." },
  { id: 3, title: "The Batman", year: "2022", rating: 7.7, mediaType: "movie", poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg", overview: "A new chapter in Gotham." },
  { id: 4, title: "Arcane", year: "2021", rating: 9.0, mediaType: "tv", poster: "https://image.tmdb.org/t/p/w500/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg", overview: "Two cities. One conflict." },
  { id: 5, title: "Spider-Man: Across the Spider-Verse", year: "2023", rating: 8.6, mediaType: "movie", poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj Ã Â¤â€”.jpg".replace(" Ã Â¤â€”",""), overview: "Across the multiverse." },
  { id: 6, title: "The Last of Us", year: "2023", rating: 8.6, mediaType: "tv", poster: "https://image.tmdb.org/t/p/w500/uDgy6hyG3wVqegRZfW3OR4kV5.jpg", overview: "A story of survival." }
];

function MovieCard({ movie, onSelect }) {
  return (
    <button className="movie-card" onClick={() => onSelect(movie)} title={movie.title}>
      <div className="poster-wrap">
        {movie.poster
          ? <img src={movie.poster} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = "none"; }} />
          : <div className="poster-fallback"><Film size={32}/></div>}
        <span className="rating"><Star size={12} fill="currentColor"/> {Number(movie.rating || 0).toFixed(1)}</span>
        <span className="play-hover"><Play size={24} fill="currentColor"/></span>
      </div>
      <div className="movie-title">{movie.title}</div>
      <div className="movie-meta">{movie.year || "Release date TBA"} <span>Ã¢â‚¬Â¢</span> {movie.mediaType === "tv" ? "Series" : "Movie"}</div>
    </button>
  );
}

function CinemaPlayer({ src, title, subtitles, onProgress, onEnded, onClose, initialTime = 0 }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    const onKey = e => {
      if (!ref.current) return;
      if (e.code === "Space" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) { e.preventDefault(); ref.current.paused ? ref.current.play() : ref.current.pause(); }
      if (e.code === "ArrowLeft") ref.current.currentTime = Math.max(0, ref.current.currentTime - 10);
      if (e.code === "ArrowRight") ref.current.currentTime = Math.min(ref.current.duration || Infinity, ref.current.currentTime + 10);
      if (e.key.toLowerCase() === "f") document.fullscreenElement ? document.exitFullscreen() : ref.current.parentElement.requestFullscreen();
      if (e.key.toLowerCase() === "m") ref.current.muted = !ref.current.muted;
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  const fmt = n => `${Math.floor((n || 0) / 60)}:${String(Math.floor((n || 0) % 60)).padStart(2, "0")}`;
  return <div className="cinema-player" tabIndex={0}>
    <div className="cinema-player-top"><strong>{title}</strong><button onClick={onClose}>Close player</button></div>
    <video ref={ref} src={src} autoPlay playsInline preload="metadata" onLoadedMetadata={e => { setDuration(e.currentTarget.duration || 0); if (initialTime > 0 && initialTime < e.currentTarget.duration) e.currentTarget.currentTime = initialTime; }} onTimeUpdate={e => { setTime(e.currentTarget.currentTime); onProgress?.(e.currentTarget.currentTime, e.currentTarget.duration); }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={onEnded} onError={() => setError("This media source could not be played. Check its format, authorization, and server support.")}>
      {subtitles && <track kind="subtitles" src={subtitles} srcLang="en" label="English" default />}
    </video>
    {error && <p className="online-player-error">{error}</p>}
    <div className="cinema-controls"><button onClick={() => ref.current.paused ? ref.current.play() : ref.current.pause()}>{playing ? "Pause" : "Play"}</button><span>{fmt(time)}</span><input aria-label="Seek" type="range" min="0" max={duration || 0} step="0.1" value={time} onChange={e => { ref.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }} /><span>{fmt(duration)}</span><label>Vol <input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={e => { setVolume(Number(e.target.value)); ref.current.volume = Number(e.target.value); }} /></label><select aria-label="Playback speed" value={speed} onChange={e => { setSpeed(Number(e.target.value)); ref.current.playbackRate = Number(e.target.value); }}>{[0.5,0.75,1,1.25,1.5,2].map(x => <option key={x} value={x}>{x}x</option>)}</select><button onClick={() => document.fullscreenElement ? document.exitFullscreen() : ref.current.parentElement.requestFullscreen()}>Fullscreen</button></div>
    <small>Space: play/pause · ←/→: seek 10s · F: fullscreen · M: mute</small>
  </div>;
}

export default function App() {
  const [active, setActive] = useState("Home");
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState(samples);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState("popularity");
  const [libraryFolder, setLibraryFolder] = useState("");
  const [libraryVideos, setLibraryVideos] = useState([]);
  const [libraryBusy, setLibraryBusy] = useState(false);
  const [libraryError, setLibraryError] = useState("");
  const [selectedLocalVideo, setSelectedLocalVideo] = useState(null);
  const [resumeHistory, setResumeHistory] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ghostCinemaProgress") || "{}");
      return Object.entries(saved)
        .map(([id, item]) => typeof item === "number"
          ? { id, currentTime: item, duration: 0, name: "Local video", updatedAt: Date.now() }
          : { id, ...item })
        .filter(item => item.currentTime > 0)
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } catch {
      return [];
    }
  });
  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ghostCinemaWatchlist") || "[]");
    } catch {
      return [];
    }
  });
  const [downloads, setDownloads] = useState([]);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    if (!window.ghostCinema?.onDownloadProgress) return;

    const unsubscribe = window.ghostCinema.onDownloadProgress((update) => {
      setDownloads(current => {
        const exists = current.some(item => item.id === update.id);

        if (exists) {
          return current.map(item =>
            item.id === update.id ? { ...item, ...update } : item
          );
        }

        return [update, ...current];
      });
    });

    return unsubscribe;
  }, []);
  useEffect(() => {
    localStorage.setItem("ghostCinemaWatchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  function toggleWatchlist(movie) {
    setWatchlist(current => {
      const exists = current.some(item =>
        item.id === movie.id && item.mediaType === movie.mediaType
      );

      if (exists) {
        return current.filter(item =>
          !(item.id === movie.id && item.mediaType === movie.mediaType)
        );
      }

      return [...current, movie];
    });
  }

  const isSelectedSaved = selected
    ? watchlist.some(item =>
        item.id === selected.id && item.mediaType === selected.mediaType
      )
    : false;


  const genreOptions = [
    [28, "Action"], [12, "Adventure"], [16, "Animation"],
    [35, "Comedy"], [80, "Crime"], [99, "Documentary"],
    [18, "Drama"], [10751, "Family"], [14, "Fantasy"],
    [27, "Horror"], [9648, "Mystery"], [10749, "Romance"],
    [878, "Science Fiction"], [53, "Thriller"], [10752, "War"],
    [37, "Western"], [10759, "Action & Adventure"],
    [10762, "Kids"], [10764, "Reality"], [10765, "Sci-Fi & Fantasy"],
    [10766, "Soap"], [10767, "Talk"], [10768, "War & Politics"]
  ];

  const filteredMovies = [...movies]
    .filter(movie =>
      mediaFilter === "all" || movie.mediaType === mediaFilter
    )
    .filter(movie =>
      selectedGenre === "all" ||
      (movie.genreIds || []).includes(Number(selectedGenre))
    )
    .sort((a, b) => {
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sortBy === "year") return Number(b.year || 0) - Number(a.year || 0);
      return 0;
    });
  const displayedMovies = active === "Watchlist"
    ? watchlist
    : filteredMovies;
  const [providers, setProviders] = useState(null);
  const [providersBusy, setProvidersBusy] = useState(false);
  const [providersError, setProvidersError] = useState("");

  useEffect(() => {
    if (!selected) {
      setProviders(null);
      setProvidersError("");
      return;
    }

    let cancelled = false;

    async function loadProviders() {
      setProviders(null);
      setProvidersError("");
      setProvidersBusy(true);

      try {
        const result = await window.ghostCinema.getProviders(
          selected.id,
          selected.mediaType,
          "KE"
        );

        if (!cancelled) setProviders(result);
      } catch (err) {
        if (!cancelled) {
          setProvidersError(err.message || "Could not load providers.");
        }
      } finally {
        if (!cancelled) setProvidersBusy(false);
      }
    }

    loadProviders();

    return () => {
      cancelled = true;
    };
  }, [selected]);

  async function search(event) {
    event?.preventDefault();
    if (!query.trim()) { setMovies(samples); setError(""); return; }
    setBusy(true); setError("");
    try {
      const results = await window.ghostCinema.searchMovies(query);
      setMovies(results);
      if (!results.length) setError("No matching titles found.");
    } catch (err) {
      setError(err.message || "Search is unavailable.");
    } finally { setBusy(false); }
  }

  useEffect(() => {
    if (selected) return;

    if (active !== "Home" && active !== "Discover" && active !== "Watch Online") return;

    let cancelled = false;

    async function loadCatalog() {
      setBusy(true);
      setError("");

      try {
        const mode = active === "Home" ? "trending" : "discover";
        const results = await window.ghostCinema.getCatalog(mode);

        if (!cancelled) {
          setMovies(results);
          if (!results.length) {
            setError("No titles were returned. Try again later.");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load live discoveries.");
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }

    loadCatalog();

    return () => {
      cancelled = true;
    };
  }, [active, selected]);
  async function scanLocalLibrary(folder) {
    if (!folder) return;

    setLibraryBusy(true);
    setLibraryError("");

    try {
      const results = await window.ghostCinema.scanLibrary(folder);
      setLibraryVideos(results);
    } catch (err) {
      setLibraryError(err.message || "Could not scan this folder.");
    } finally {
      setLibraryBusy(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function restoreLibrary() {
      try {
        const folder = await window.ghostCinema.getSavedLibraryFolder();

        if (!folder || cancelled) return;

        setLibraryFolder(folder);
        await scanLocalLibrary(folder);
      } catch (err) {
        if (!cancelled) {
          setLibraryError(err.message || "Could not restore your video library.");
        }
      }
    }

    restoreLibrary();

    return () => {
      cancelled = true;
    };
  }, []);

  async function openLibraryFolder() {
    setLibraryError("");

    try {
      const folder = await window.ghostCinema.chooseLibraryFolder();
      if (!folder) return;

      setLibraryFolder(folder);
      await scanLocalLibrary(folder);
    } catch (err) {
      setLibraryError(err.message || "Could not open the folder picker.");
    }
  }

  function playLocalVideo(video) {
    setSelectedLocalVideo(video);
    setLibraryError("");
  }

  function playSelectedTitle() {
    if (!selected) return;
    const needle = selected.title.toLowerCase().replace(/[^a-z0-9]/g, "");
    const match = libraryVideos.find(video => video.name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(needle));
    if (match) { setSelectedLocalVideo(match); setSelected(null); setActive("My Library"); setLibraryError(""); }
    else { const title = selected.title; setSelected(null); setActive("My Library"); setLibraryError(`No playable source is linked to “${title}”. Choose a local file or enter an authorized direct HTTPS video URL.`); }
  }

  function savePlaybackProgress(video, currentTime, duration) {
    if (!video || !Number.isFinite(currentTime)) return;

    try {
      const progress = JSON.parse(localStorage.getItem("ghostCinemaProgress") || "{}");
      const entry = {
        id: video.id,
        name: video.name,
        filename: video.filename,
        currentTime,
        duration: Number.isFinite(duration) ? duration : 0,
        updatedAt: Date.now()
      };

      progress[video.id] = entry;
      localStorage.setItem("ghostCinemaProgress", JSON.stringify(progress));

      setResumeHistory(current =>
        [entry, ...current.filter(item => item.id !== video.id)]
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    } catch {
      // Ignore local storage errors.
    }
  }

  function restorePlaybackProgress(event, video) {
    try {
      const progress = JSON.parse(localStorage.getItem("ghostCinemaProgress") || "{}");
      const saved = progress[video.id];
      const savedTime = typeof saved === "number" ? saved : Number(saved?.currentTime || 0);
      const player = event.currentTarget;

      if (savedTime > 0 && savedTime < player.duration) {
        player.currentTime = savedTime;
      }
    } catch {
      // Start from the beginning if saved progress is unavailable.
    }
  }

  function removeFromResumeHistory(id) {
    try {
      const progress = JSON.parse(localStorage.getItem("ghostCinemaProgress") || "{}");
      delete progress[id];
      localStorage.setItem("ghostCinemaProgress", JSON.stringify(progress));
      setResumeHistory(current => current.filter(item => item.id !== id));
    } catch {
      // Ignore storage errors.
    }
  }

  function resumeLocalVideo(item) {
    const video = libraryVideos.find(video => video.id === item.id);

    if (!video) {
      setActive("My Library");
      setLibraryError("Choose and scan your video folder again to reconnect this video.");
      return;
    }

    setActive("My Library");
    setSelectedLocalVideo(video);
    setLibraryError("");
  }
  useEffect(() => {
    let cancelled = false;

    async function loadDownloads() {
      try {
        const records = await window.ghostCinema.listDownloads();

        if (!cancelled) {
          setDownloads(current => {
            const merged = new Map(
              (Array.isArray(records) ? records : []).map(item => [item.id, item])
            );

            current.forEach(item => {
              merged.set(item.id, { ...merged.get(item.id), ...item });
            });

            return [...merged.values()].sort(
              (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
            );
          });
        }
      } catch (err) {
        if (!cancelled) {
          setDownloadError(err.message || "Could not load download history.");
        }
      }
    }

    loadDownloads();

    return () => {
      cancelled = true;
    };
  }, []);
  function formatFileSize(bytes) {
    if (!bytes) return "0 MB";
    return bytes >= 1024 * 1024 * 1024
      ? `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  async function playDownload(id) {
    try {
      setDownloadError("");
      const video = await window.ghostCinema.playDownload(id);
      setSelectedLocalVideo(video);
      setLibraryError("");
      setActive("My Library");
    } catch (err) {
      setDownloadError(err.message || "Could not play this download.");
    }
  }

  async function deleteDownload(id) {
    try {
      await window.ghostCinema.deleteDownload(id);
      setDownloads(current => current.filter(item => item.id !== id));
      setDownloadError("");
    } catch (err) {
      setDownloadError(err.message || "Could not delete this download.");
    }
  }
  async function controlDownload(action, id) {
    try {
      const api = {
        pause: window.ghostCinema.pauseDownload,
        resume: window.ghostCinema.resumeDownload,
        cancel: window.ghostCinema.cancelDownload
      };

      await api[action](id);
    } catch (err) {
      setDownloadError(err.message || "Download action failed.");
    }
  }
  const nav = [
    [House, "Home"], [Compass, "Discover"], [Tv, "Watch Online"],
    [Bookmark, "Watchlist"], [Film, "My Library"], [Download, "Downloads"]
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Clapperboard size={22}/></div><div>GHOST<span>CINEMA</span></div></div>
        <div className="nav-label">MENU</div>
        {nav.map(([Icon, label]) => (
          <button key={label} className={`nav-item ${active === label ? "active" : ""}`}
            onClick={() => { setActive(label); setSelected(null); }}>
            <Icon size={18}/><span>{label}</span>
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="sidebar-promo"><Sparkles size={18}/><b>Your cinema, reimagined.</b><small>Discover something worth watching.</small></div>
          <div className="social-links"><span>FOLLOW WILLIAM</span><div>{[["Instagram","https://www.instagram.com/williamjinx49/"],["TikTok","https://www.tiktok.com/@williamtheghost1"],["YouTube","https://www.youtube.com/@WilliamJinx"],["X","https://x.com/willia37729"],["Threads","https://www.threads.com/@williamjinx49"]].map(([name,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name} profile`}>{name}</a>)}</div></div>
          <button className="nav-item"><Settings size={18}/><span>Settings</span></button>
          <div className="version">GHOST CINEMA <span>v0.1.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><Menu size={20}/> GHOST CINEMA</div>
          <form className="search-box" onSubmit={search}>
            <Search size={18}/>
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search movies, TV shows..." aria-label="Search movies and TV shows"/>
            {query && <button type="button" className="clear-btn" onClick={() => {setQuery(""); setMovies(samples);}}>Ãƒâ€”</button>}
          </form>
          <div className="profile"><span className="status-dot"/> <span>OFFLINE LIBRARY</span></div>
        </header>

        {selected ? (
          <section className="detail-view">
            <button className="back-btn" onClick={() => setSelected(null)}>Ã¢â€ Â Back to discovery</button>
            <div className="detail-card">
              {selected.backdrop && <img className="detail-backdrop" src={selected.backdrop} alt=""/>}
              <div className="detail-info">
                <span className="eyebrow">TITLE DETAILS</span>
                <h1>{selected.title}</h1>
                <p className="movie-meta">{selected.year} Ã‚Â· {selected.mediaType === "tv" ? "TV Series" : "Movie"} Ã‚Â· Ã¢Ëœâ€¦ {Number(selected.rating || 0).toFixed(1)}</p>
                <p className="overview">{selected.overview || "No description available."}</p>
                <div className="watchlist-action-row"><button className="primary-btn" onClick={playSelectedTitle}><Play size={17}/> Play Movie</button><span className="playability-note">Available when a matching local file or authorized stream is configured.</span></div>
                <div className="watchlist-action-row">
                <button
                  className={`watchlist-action ${isSelectedSaved ? "saved" : ""}`}
                  onClick={() => toggleWatchlist(selected)}
                >
                  <Bookmark size={17} />
                  {isSelectedSaved ? "Remove from Watchlist" : "Add to Watchlist"}
                </button>
              </div>

              <div className="watchlist-action-row">

                <button

                  className="watchlist-action"

                  onClick={() => {

                    setSelected(null);

                    setActive("My Library");

                  }}

                >

                  <Play size={17} />

                  Choose a video from My Library

                </button>

              </div>

              <div className="providers-section">
  <div className="providers-heading">
    <div>
      <span className="eyebrow">WHERE TO WATCH</span>
      <h2>Streaming availability</h2>
    </div>
    <span className="region-tag">KENYA · KE</span>
  </div>

  {providersBusy && <p className="provider-message">Checking available services...</p>}
  {providersError && <p className="provider-message provider-error">{providersError}</p>}

  {providers && !providersBusy && (
    <>
      {["flatrate", "free", "ads", "rent", "buy"].map(category => {
        const items = providers.groups?.[category] || [];
        if (!items.length) return null;

        const labels = {
          flatrate: "Subscription",
          free: "Free",
          ads: "Free with ads",
          rent: "Rent",
          buy: "Buy"
        };

        return (
          <div className="provider-group" key={category}>
            <h3>{labels[category]}</h3>
            <div className="provider-list">
              {items.map(provider => (
                providers.link ? (
                  <a
                    className="provider-item"
                    key={provider.id}
                    href={providers.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Check ${provider.name} availability on JustWatch`}
                  >
                    {provider.logo && <img src={provider.logo} alt="" />}
                    <span className="provider-name">
                      {provider.name}
                      <small>Check availability ↗</small>
                    </span>
                  </a>
                ) : (
                  <div className="provider-item" key={provider.id}>
                    {provider.logo && <img src={provider.logo} alt="" />}
                    <span>{provider.name}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        );
      })}

      {!Object.values(providers.groups || {}).some(group => group.length > 0) && (
        <p className="provider-message">
          No streaming-provider information is currently available for this title in Kenya.
        </p>
      )}

      {providers.link && (
        <a className="justwatch-link" href={providers.link} target="_blank" rel="noreferrer">
          View availability on JustWatch Ã¢â€ â€”
        </a>
      )}

      <p className="justwatch-credit">
        Streaming availability data provided by JustWatch.
      </p>
    </>
  )}
</div>
              </div>
              {selected.poster && <img className="detail-poster" src={selected.poster} alt=""/>}
            </div>
          </section>
        ) : active === "Downloads" ? (
          <section className="downloads-view">
            <div className="library-heading">
              <div>
                <span className="eyebrow">GHOST CINEMA TRANSFER MANAGER</span>
                <h1>Downloads</h1>
                <p>Play and manage videos saved inside GHOST CINEMA.</p>
              </div>
              <div className="downloads-total">
                <Download size={22}/>
                <strong>{downloads.length}</strong>
                <span>DOWNLOADS</span>
              </div>
            </div>

            {downloadError && <div className="notice">{downloadError}</div>}

            <div className="section-heading downloads-list-heading">
              <div>
                <span className="eyebrow">YOUR COLLECTION</span>
                <h2>Downloaded videos</h2>
              </div>
              <span className="result-count">{downloads.length} ITEMS</span>
            </div>

            {downloads.length === 0 ? (
              <div className="empty-state">
                <Download size={36}/>
                <p>No downloads yet. Your authorized downloads will appear here.</p>
              </div>
            ) : (
              <div className="downloads-list">
                {downloads.map(item => {
                  const finished = item.status === "completed";
                  const stopped = ["cancelled", "interrupted", "failed"].includes(item.status);
                  const paused = item.status === "paused";
                  const percent = Math.max(0, Math.min(100, item.progress || 0));

                  return (
                    <div className="download-card" key={item.id}>
                      <div className="download-card-top">
                        <div className="download-file-icon"><Film size={22}/></div>
                        <div className="download-file-info">
                          <strong>{item.filename || "Video download"}</strong>
                          <span>{finished ? "Completed" : item.status || "Starting"}</span>
                        </div>
                        <span className="download-percent">
                          {finished ? "100%" : `${percent}%`}
                        </span>
                      </div>

                      <div className="download-progress-track">
                        <div
                          className={`download-progress-fill ${finished ? "complete" : ""}`}
                          style={{ width: `${finished ? 100 : percent}%` }}
                        />
                      </div>

                      <div className="download-card-bottom">
                        <span>
                          {formatFileSize(item.receivedBytes || item.bytes || 0)}
                          {item.totalBytes > 0
                            ? ` / ${formatFileSize(item.totalBytes)}`
                            : finished ? " saved" : " downloaded"}
                        </span>

                        <div className="download-actions">
                          {finished && (
                            <>
                              <button onClick={() => playDownload(item.id)}>
                                <Play size={14}/> Play
                              </button>
                              <button
                                className="download-cancel"
                                onClick={() => deleteDownload(item.id)}
                              >
                                Delete
                              </button>
                            </>
                          )}

                          {!finished && !stopped && paused && (
                            <button onClick={() => controlDownload("resume", item.id)}>
                              Resume
                            </button>
                          )}

                          {!finished && !stopped && !paused && (
                            <button onClick={() => controlDownload("pause", item.id)}>
                              Pause
                            </button>
                          )}

                          {!finished && !stopped && (
                            <button
                              className="download-cancel"
                              onClick={() => controlDownload("cancel", item.id)}
                            >
                              Cancel
                            </button>
                          )}

                          {stopped && (
                            <button
                              className="download-cancel"
                              onClick={() => deleteDownload(item.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>

                      {finished && (
                        <p className="download-finished">
                          Ready to play offline in GHOST CINEMA.
                        </p>
                      )}

                      {stopped && (
                        <p className="download-stopped">
                          {item.status === "cancelled"
                            ? "Download cancelled."
                            : item.status === "failed"
                              ? "Download failed."
                              : "Download interrupted."}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>        ) : active === "My Library" ? (
          <section className="library-view">
            <div className="library-heading">
              <div>
                <span className="eyebrow">YOUR PERSONAL COLLECTION</span>
                <h1>My Library</h1>
                <p>Browse video files stored on your computer.</p>
              </div>
              <button className="primary-btn" onClick={openLibraryFolder}>
                <Film size={17}/> Choose video folder
              </button>
            </div>

            {libraryFolder && (
              <div className="library-folder-bar">
                <div>
                  <span className="eyebrow">SELECTED FOLDER</span>
                  <p>{libraryFolder}</p>
                </div>
                <button
                  className="library-scan-btn"
                  onClick={() => scanLocalLibrary(libraryFolder)}
                  disabled={libraryBusy}
                >
                  {libraryBusy ? "Scanning..." : "Scan Again"}
                </button>
              </div>
            )}

            {libraryError && <div className="notice">{libraryError}</div>}
            {selectedLocalVideo && (
              <div className="local-player-panel">
                <div className="local-player-heading">
                  <div>
                    <span className="eyebrow">NOW PLAYING</span>
                    <h2>{selectedLocalVideo.name}</h2>
                  </div>
                  <button
                    className="library-scan-btn"
                    onClick={() => setSelectedLocalVideo(null)}
                  >
                    Close player
                  </button>
                </div>

                <CinemaPlayer key={selectedLocalVideo.id} src={selectedLocalVideo.url} title={selectedLocalVideo.name} initialTime={resumeHistory.find(item => item.id === selectedLocalVideo.id)?.currentTime || 0} onProgress={(time, duration) => { if (Math.floor(time) % 5 === 0) savePlaybackProgress(selectedLocalVideo, time, duration); }} onEnded={() => removeFromResumeHistory(selectedLocalVideo.id)} onClose={() => setSelectedLocalVideo(null)} />

                <p className="player-help">
                  Playback progress is saved on this computer.
                </p>
              </div>
            )}

            {libraryBusy ? (
              <div className="empty-state"><Film size={34}/><p>Scanning your video folder...</p></div>
            ) : libraryVideos.length > 0 ? (
              <>
                <div className="section-heading">
                  <h2>Videos found</h2>
                  <span className="result-count">{libraryVideos.length} FILES</span>
                </div>
                <div className="local-video-list">
                  {libraryVideos.map(video => (
                    <div className="local-video-item" key={video.id}>
                      <div className="local-video-icon"><Film size={24}/></div>
                      <div className="local-video-info">
                        <strong>{video.name}</strong>
                        <span>{video.filename}</span>
                      </div>
                      <span className="local-video-size">{formatFileSize(video.size)}</span>
                      <button
                        className="play-local-btn"
                        onClick={() => playLocalVideo(video)}
                      >
                        <Play size={15}/> Play
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <Film size={34}/>
                <p>{libraryFolder
                  ? "No supported video files were found in this folder."
                  : "Choose a folder containing your video files to get started."}</p>
              </div>
            )}
          </section>
        ) : (
          <div className="content">
            <section className="hero">
              <div className="hero-content">
                <div className="eyebrow"><span className="eyebrow-line"/> YOUR NEXT MOVIE STARTS HERE</div>
                <h1>Find your next<br/><span>obsession.</span></h1>
                <p>One place to discover movies and series from across the entertainment universe.</p>
                <button className="primary-btn" onClick={() => document.querySelector(".search-box input")?.focus()}>
                  <Search size={17}/> Explore titles <ChevronRight size={17}/>
                </button>
              </div>
              <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-icon"><Clapperboard size={76}/></div><div className="hero-glow"/></div>
              <div className="hero-index">GC <span>001 / DISCOVER</span></div>
            </section>

            {active === "Home" && resumeHistory.length > 0 && (
              <section className="resume-section">
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div>
                    <h2>Resume Watching</h2>
                  </div>
                  <span className="result-count">{resumeHistory.length} VIDEOS</span>
                </div>

                <div className="resume-grid">
                  {resumeHistory.map(item => {
                    const percentage = item.duration > 0
                      ? Math.min(100, Math.max(0, Math.round(item.currentTime / item.duration * 100)))
                      : 0;

                    return (
                      <article className="resume-card" key={item.id}>
                        <div className="resume-card-info">
                          <strong>{item.name || item.filename || "Local video"}</strong>
                          <span>
                            {item.duration > 0
                              ? `${percentage}% watched`
                              : "Saved playback progress"}
                          </span>
                          <div className="resume-progress-track">
                            <div className="resume-progress-fill" style={{ width: `${percentage}%` }} />
                          </div>
                          <small>
                            Last played: {item.updatedAt
                              ? new Date(item.updatedAt).toLocaleDateString()
                              : "Previously"}
                          </small>
                        </div>
                        <div className="resume-card-actions">
                          <button className="play-local-btn" onClick={() => resumeLocalVideo(item)}>
                            <Play size={15}/> Continue
                          </button>
                          <button className="resume-remove-btn" onClick={() => removeFromResumeHistory(item.id)}>
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="section">
              <div className="section-heading">
                <div><div className="eyebrow">CURATED FOR YOU</div><h2>{query ? "Search results" : active === "Home" ? "Popular discoveries" : active}</h2></div>
                <span className="result-count">{busy ? "SEARCHING..." : `${displayedMovies.length} TITLES`}</span>
              </div>
              {error && <div className="notice">{error}</div>}
              <div className="discovery-controls">
                <div className="media-tabs">
                  <button className={mediaFilter === "all" ? "filter-active" : ""} onClick={() => setMediaFilter("all")}>All</button>
                  <button className={mediaFilter === "movie" ? "filter-active" : ""} onClick={() => setMediaFilter("movie")}>Movies</button>
                  <button className={mediaFilter === "tv" ? "filter-active" : ""} onClick={() => setMediaFilter("tv")}>TV Shows</button>
                </div>

                <div className="filter-selects">
                  <select value={selectedGenre} onChange={e => setSelectedGenre(e.target.value)} aria-label="Filter by genre">
                    <option value="all">All genres</option>
                    {genreOptions.map(([id, name]) => (
                      <option key={id} value={id}>{name}</option>
                    ))}
                  </select>

                  <select value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort titles">
                    <option value="popularity">Popular first</option>
                    <option value="rating">Highest rated</option>
                    <option value="year">Newest first</option>
                  </select>
                </div>
              </div>
              <div className="movie-grid">
                {displayedMovies.map(movie => <MovieCard key={`${movie.mediaType}-${movie.id}`} movie={movie} onSelect={setSelected}/>)}
              </div>
              {!displayedMovies.length && !busy && <div className="empty-state"><Film size={34}/><p>{active === "Watchlist" ? "Your watchlist is empty. Save a title to see it here." : "No titles match these filters."}</p></div>}
            </section>
            <footer>GHOST CINEMA <span>DISCOVER Ã‚Â· EXPLORE Ã‚Â· WATCH</span></footer>
          </div>
        )}
      </main>
    </div>
  );
}
