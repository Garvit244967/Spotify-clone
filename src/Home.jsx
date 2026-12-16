import React, { useEffect, useState } from "react";
import { searchSongs, LOCAL_FALLBACK_SONGS } from "./services/musicApi.js";
import { usePlayer } from "./PlayerContext.jsx";

const quickPlaylists = [
  {
    title: "Liked Songs",
    query: "Arijit Singh Hits",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=500&q=80",
    link: "#liked"
  },
  {
    title: "Daily Mix 1",
    query: "Karan Aujla",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80",
    link: "#daily1"
  },
  {
    title: "Chill Hits",
    query: "Chill Hindi Songs",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=500&q=80",
    link: "#chill"
  },
  {
    title: "Workout",
    query: "Punjabi Workout Hits",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=500&q=80",
    link: "#workout"
  },
  {
    title: "Discover Weekly",
    query: "AP Dhillon",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=500&q=80",
    link: "#discover"
  },
  {
    title: "Release Radar",
    query: "Diljit Dosanjh Latest",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=500&q=80",
    link: "#release"
  }
];

const artists = [
  {
    name: "Arijit Singh",
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=500&q=80",
    link: "#arijit"
  },
  {
    name: "AP Dhillon",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=500&q=80",
    link: "#apdhillon"
  },
  {
    name: "Karan Aujla",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80",
    link: "#karan"
  },
  {
    name: "Shubh",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80",
    link: "#shubh"
  },
  {
    name: "Diljit Dosanjh",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=500&q=80",
    link: "#diljit"
  }
];

function SectionHeading({ title, link }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <a href={link}>Show all</a>
    </div>
  );
}

export default function Home() {
  const { playTrackList, currentSong, isPlaying } = usePlayer();
  const [trendingSongs, setTrendingSongs] = useState(LOCAL_FALLBACK_SONGS);
  const [source, setSource] = useState("loading");

  useEffect(() => {
    let mounted = true;
    searchSongs("Trending Punjabi Bollywood Hits", 10).then(({ tracks, source: src }) => {
      if (mounted) {
        setTrendingSongs(tracks);
        setSource(src);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickPlay = async (e, item) => {
    if (item.link === "#liked") {
      return; // Let hash navigation open the #liked playlist page
    }
    e.preventDefault();
    const { tracks } = await searchSongs(item.query, 8);
    playTrackList(tracks, 0);
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
        <h1>Good evening</h1>
        <span className={`api-status-badge ${source === "local" ? "fallback" : ""}`}>
          <i className="fa-solid fa-signal"></i>
          {source === "api"
            ? "JioSaavn Live API Connected"
            : source === "local"
            ? "Local Offline Library Active"
            : "Connecting to Music API..."}
        </span>
      </div>

      {/* Quick playlists */}
      <div className="quick-grid">
        {quickPlaylists.map((playlist) => (
          <a
            href={playlist.link}
            className="quick-card"
            key={playlist.title}
            onClick={(e) => handleQuickPlay(e, playlist)}
          >
            <img src={playlist.image} alt={playlist.title} />
            <span>{playlist.title}</span>
            <div className="quick-play">
              <i className="fa-solid fa-play" aria-hidden="true"></i>
            </div>
          </a>
        ))}
      </div>

      {/* Trending Songs from JioSaavn API */}
      <SectionHeading title="Trending Now (Click to Play)" link="#search" />
      <div className="card-grid">
        {trendingSongs.slice(0, 5).map((song, idx) => {
          const active = currentSong?.id === song.id && isPlaying;
          return (
            <div
              className="music-card"
              key={song.id}
              style={{ cursor: "pointer" }}
              onClick={() => playTrackList(trendingSongs, idx)}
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

      {/* Popular artists */}
      <SectionHeading title="Popular artists" link="#artists" />
      <div className="artist-grid" id="artists">
        {artists.map((artist) => (
          <a
            href={artist.link}
            className="artist-card"
            key={artist.name}
            onClick={(e) => {
              e.preventDefault();
              searchSongs(artist.name, 8).then(({ tracks }) => playTrackList(tracks, 0));
            }}
          >
            <div className="artist-image">
              <img src={artist.image} alt={artist.name} />
            </div>
            <h3>{artist.name}</h3>
            <p>Artist</p>
          </a>
        ))}
      </div>
    </>
  );
}
