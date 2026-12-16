import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { LOCAL_FALLBACK_SONGS, searchSongs } from "./services/musicApi.js";

const PlayerContext = createContext(null);

const STORAGE_KEY = "spotify_liked_songs_v1";

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState(LOCAL_FALLBACK_SONGS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playTrigger, setPlayTrigger] = useState(0);

  const [likedSongs, setLikedSongs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (Array.isArray(saved)) return saved;
    } catch {
      // ignore parse errors
    }
    // Default 2 initial liked tracks so the Liked Songs page looks rich on first load
    return [LOCAL_FALLBACK_SONGS[0], LOCAL_FALLBACK_SONGS[4]];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(likedSongs));
    } catch {
      // ignore storage errors
    }
  }, [likedSongs]);

  // Load initial trending tracks from JioSaavn API on startup
  useEffect(() => {
    let active = true;
    searchSongs("Karan Aujla Diljit Dosanjh", 10).then(({ tracks }) => {
      if (active && tracks.length > 0) {
        setQueue(tracks);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const playTrackList = useCallback((tracks, startIndex = 0) => {
    if (!tracks || tracks.length === 0) return;
    setQueue(tracks);
    setCurrentIndex(startIndex);
    setIsPlaying(true);
    setPlayTrigger((c) => c + 1);
  }, []);

  const playSingleTrack = useCallback((track) => {
    if (!track) return;
    setQueue((prev) => {
      const existingIdx = prev.findIndex((t) => t.id === track.id || t.title === track.title);
      if (existingIdx !== -1) {
        setCurrentIndex(existingIdx);
        return prev;
      }
      const updated = [track, ...prev];
      setCurrentIndex(0);
      return updated;
    });
    setIsPlaying(true);
    setPlayTrigger((c) => c + 1);
  }, []);

  const isSongLiked = useCallback(
    (song) => {
      if (!song) return false;
      return likedSongs.some(
        (s) =>
          s.id === song.id ||
          (s.title?.toLowerCase() === song.title?.toLowerCase() &&
            s.artist?.toLowerCase() === song.artist?.toLowerCase())
      );
    },
    [likedSongs]
  );

  const toggleLikeSong = useCallback((song) => {
    if (!song) return;
    setLikedSongs((prev) => {
      const exists = prev.some(
        (s) =>
          s.id === song.id ||
          (s.title?.toLowerCase() === song.title?.toLowerCase() &&
            s.artist?.toLowerCase() === song.artist?.toLowerCase())
      );
      if (exists) {
        return prev.filter(
          (s) =>
            !(
              s.id === song.id ||
              (s.title?.toLowerCase() === song.title?.toLowerCase() &&
                s.artist?.toLowerCase() === song.artist?.toLowerCase())
            )
        );
      }
      return [song, ...prev];
    });
  }, []);

  // Bridge clicks on hardcoded .song-row elements in index.html playlist pages
  useEffect(() => {
    const handleDocumentClick = async (e) => {
      const row = e.target.closest(".song-row[data-static-row='true'], .playlist-page:not(#liked) .song-row");
      if (!row) return;
      e.preventDefault();

      const titleEl = row.querySelector("strong");
      const artistEl = row.querySelector("small");
      const title = titleEl?.textContent?.trim() || "";
      const artist = artistEl?.textContent?.trim() || "";
      if (!title) return;

      const { tracks } = await searchSongs(`${title} ${artist}`, 5);
      if (tracks.length > 0) {
        playTrackList(tracks, 0);
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [playTrackList]);

  const currentSong = queue[currentIndex] || LOCAL_FALLBACK_SONGS[0];

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        setCurrentIndex,
        currentSong,
        isPlaying,
        setIsPlaying,
        playTrigger,
        playTrackList,
        playSingleTrack,
        likedSongs,
        isSongLiked,
        toggleLikeSong
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
