import React, { useState, useEffect } from "react";
import { searchSongs, LOCAL_FALLBACK_SONGS } from "./services/musicApi.js";
import { usePlayer } from "./PlayerContext.jsx";

const categories = [
  { label: "Punjabi Hits", query: "Punjabi Top Hits", href: "#punjabi" },
  { label: "Bollywood Hits", query: "Bollywood Romantic Hits", href: "#bollywood" },
  { label: "Night Drive", query: "AP Dhillon Shubh Night Drive", href: "#nightdrive" },
  { label: "English Hits", query: "The Weeknd Drake Hits", href: "#english" }
];

export default function SearchPage() {
  const { playTrackList, currentSong, isPlaying } = usePlayer();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(LOCAL_FALLBACK_SONGS);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("local");

  useEffect(() => {
    const timer = setTimeout(async () => {
      const term = query.trim() || "Punjabi Bollywood Hits";
      setLoading(true);
      const { tracks, source: src } = await searchSongs(term, 12);
      setResults(tracks);
      setSource(src);
      setLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <div className="search-large">
        <i className="fa-solid fa-magnifying-glass"></i>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to play? (e.g. Karan Aujla, Arijit Singh)"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "16px",
              color: "#555"
            }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <h1>{query.trim() ? `Results for "${query}"` : "Top Songs"}</h1>
        <span className={`api-status-badge ${source === "local" ? "fallback" : ""}`}>
          {loading ? "Searching..." : source === "api" ? "Live API Results" : "Offline Library"}
        </span>
      </div>

      <div className="search-results-grid">
        {results.map((song, idx) => {
          const active = currentSong?.id === song.id && isPlaying;
          return (
            <div
              className="music-card"
              key={song.id}
              style={{ cursor: "pointer" }}
              onClick={() => playTrackList(results, idx)}
            >
              <div className="card-image">
                <img src={song.image} alt={song.title} />
                <div
                  className="play-button"
                  style={active ? { opacity: 1, transform: "translateY(0)" } : undefined}
                >
                  <i className={`fa-solid ${active ? "fa-pause" : "fa-play"}`} aria-hidden="true"></i>
                </div>
              </div>
              <h3>{song.title}</h3>
              <p>{song.artist}</p>
            </div>
          );
        })}
      </div>

      <h1>Browse all</h1>
      <div className="browse-grid">
        {categories.map((cat) => (
          <a
            key={cat.label}
            href={cat.href}
            className="browse-card"
            onClick={(e) => {
              e.preventDefault();
              setQuery(cat.query);
            }}
          >
            <span>{cat.label}</span>
          </a>
        ))}
      </div>
    </>
  );
}
