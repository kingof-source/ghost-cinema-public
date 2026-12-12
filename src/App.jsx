import React, { useState } from "react";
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
  { id: 5, title: "Spider-Man: Across the Spider-Verse", year: "2023", rating: 8.6, mediaType: "movie", poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj ग.jpg".replace(" ग",""), overview: "Across the multiverse." },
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
      <div className="movie-meta">{movie.year || "Release date TBA"} <span>•</span> {movie.mediaType === "tv" ? "Series" : "Movie"}</div>
    </button>
  );
}

export default function App() {
  const [active, setActive] = useState("Home");
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState(samples);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  const nav = [
    [House, "Home"], [Compass, "Discover"], [Bookmark, "Watchlist"],
    [Download, "Downloads"]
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
            {query && <button type="button" className="clear-btn" onClick={() => {setQuery(""); setMovies(samples);}}>×</button>}
          </form>
          <div className="profile"><span className="status-dot"/> <span>OFFLINE LIBRARY</span></div>
        </header>

        {selected ? (
          <section className="detail-view">
            <button className="back-btn" onClick={() => setSelected(null)}>← Back to discovery</button>
            <div className="detail-card">
              {selected.backdrop && <img className="detail-backdrop" src={selected.backdrop} alt=""/>}
              <div className="detail-info">
                <span className="eyebrow">TITLE DETAILS</span>
                <h1>{selected.title}</h1>
                <p className="movie-meta">{selected.year} · {selected.mediaType === "tv" ? "TV Series" : "Movie"} · ★ {Number(selected.rating || 0).toFixed(1)}</p>
                <p className="overview">{selected.overview || "No description available."}</p>
                <div className="availability-note"><Film size={18}/> Streaming availability integration is the next build stage.</div>
              </div>
              {selected.poster && <img className="detail-poster" src={selected.poster} alt=""/>}
            </div>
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

            <section className="section">
              <div className="section-heading">
                <div><div className="eyebrow">CURATED FOR YOU</div><h2>{query ? "Search results" : active === "Home" ? "Popular discoveries" : active}</h2></div>
                <span className="result-count">{busy ? "SEARCHING..." : `${movies.length} TITLES`}</span>
              </div>
              {error && <div className="notice">{error}</div>}
              <div className="movie-grid">
                {movies.map(movie => <MovieCard key={`${movie.mediaType}-${movie.id}`} movie={movie} onSelect={setSelected}/>)}
              </div>
              {!movies.length && !busy && <div className="empty-state"><Film size={34}/><p>Nothing here yet.</p></div>}
            </section>
            <footer>GHOST CINEMA <span>DISCOVER · EXPLORE · WATCH</span></footer>
          </div>
        )}
      </main>
    </div>
  );
}