import React from "react";
import { usePlayer } from "./PlayerContext.jsx";

export default function LikedSongsPage() {
  const { likedSongs, playTrackList, toggleLikeSong, currentSong, isPlaying } = usePlayer();

  return (
    <>
      <div className="playlist-header">
        <div className="playlist-cover liked-cover">
          <i className="fa-solid fa-heart"></i>
        </div>

        <div>
          <span>Playlist</span>
          <h1>Liked Songs</h1>
          <p>
            {likedSongs.length} {likedSongs.length === 1 ? "song" : "songs"} saved in your library
          </p>
        </div>
      </div>

      {likedSongs.length > 0 && (
        <div style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            type="button"
            onClick={() => playTrackList(likedSongs, 0)}
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              background: "#1ed760",
              color: "#000",
              border: "none",
              cursor: "pointer",
              fontSize: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
            aria-label="Play all liked songs"
            title="Play all Liked Songs"
          >
            <i className="fa-solid fa-play"></i>
          </button>
          <span style={{ color: "#b3b3b3", fontSize: "14px" }}>
            Click the heart icon in the bottom player to add or remove songs
          </span>
        </div>
      )}

      {likedSongs.length === 0 ? (
        <div
          style={{
            padding: "40px 20px",
            textAlign: "center",
            background: "#181818",
            borderRadius: "10px",
            color: "#b3b3b3"
          }}
        >
          <i
            className="fa-regular fa-heart"
            style={{ fontSize: "40px", marginBottom: "14px", display: "block", color: "#1ed760" }}
          ></i>
          <h3 style={{ color: "#fff", marginBottom: "8px" }}>Songs you like will appear here</h3>
          <p style={{ fontSize: "14px" }}>
            Play any song and tap the heart icon in the bottom player bar to save it.
          </p>
        </div>
      ) : (
        <div className="song-list">
          {likedSongs.map((song, idx) => {
            const active = currentSong?.id === song.id && isPlaying;
            return (
              <div
                key={song.id || `${song.title}-${idx}`}
                className="song-row"
                onClick={() => playTrackList(likedSongs, idx)}
                style={{
                  gridTemplateColumns: "40px 48px 1fr auto 40px",
                  background: active ? "#282828" : undefined
                }}
              >
                <span style={{ color: active ? "#1ed760" : undefined }}>
                  {active ? <i className="fa-solid fa-volume-high"></i> : idx + 1}
                </span>

                <img
                  src={song.image}
                  alt={song.title}
                  style={{ width: "44px", height: "44px", borderRadius: "4px", objectFit: "cover" }}
                />

                <div>
                  <strong style={{ color: active ? "#1ed760" : undefined }}>{song.title}</strong>
                  <small>{song.artist}</small>
                </div>

                <button
                  type="button"
                  className="player-btn-reset"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLikeSong(song);
                  }}
                  title="Remove from Liked Songs"
                  aria-label="Remove from Liked Songs"
                  style={{ color: "#1ed760", fontSize: "16px" }}
                >
                  <i className="fa-solid fa-heart"></i>
                </button>

                <i className={`fa-solid ${active ? "fa-pause" : "fa-play"}`}></i>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
