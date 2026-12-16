import React, { useRef, useState, useEffect } from "react";
import { usePlayer } from "./PlayerContext.jsx";
import { LOCAL_FALLBACK_SONGS } from "./services/musicApi.js";

export default function MusicPlayer() {
  const {
    queue,
    currentIndex,
    setCurrentIndex,
    currentSong,
    isPlaying,
    setIsPlaying,
    playTrigger,
    isSongLiked,
    toggleLikeSong
  } = usePlayer();

  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(0.85);

  const liked = isSongLiked(currentSong);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audioUrl) return;

    audio.src = currentSong.audioUrl;
    audio.load();

    if (playTrigger > 0) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Audio playback failed, trying local fallback:", err);
          if (!currentSong.isLocal) {
            audio.src = LOCAL_FALLBACK_SONGS[0].audioUrl;
            audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          }
        });
    }
  }, [currentSong, playTrigger, setIsPlaying]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (err) {
        console.error("Play failed:", err);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const changeSong = (direction) => {
    if (!queue.length) return;
    if (shuffle) {
      const rand = Math.floor(Math.random() * queue.length);
      setCurrentIndex(rand);
    } else {
      setCurrentIndex((currentIndex + direction + queue.length) % queue.length);
    }
    setIsPlaying(true);
  };

  const handleEnded = () => {
    const audio = audioRef.current;
    if (repeat && audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    changeSong(1);
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const handleVolumeChange = (e) => {
    const audio = audioRef.current;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(ratio);
    if (audio) audio.volume = ratio;
  };

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={handleEnded}
      />

      <div className="now-playing">
        <img src={currentSong.image} alt={currentSong.title} />
        <div>
          <strong>{currentSong.title}</strong>
          <span>{currentSong.artist}</span>
        </div>
        <button
          type="button"
          className="player-btn-reset"
          onClick={() => toggleLikeSong(currentSong)}
          aria-label={liked ? "Remove from Liked Songs" : "Add to Liked Songs"}
          title={liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
          style={{ color: liked ? "#1db954" : undefined }}
        >
          <i className={liked ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
        </button>
      </div>

      <div className="player-center">
        <div className="player-buttons">
          <button
            type="button"
            className={`player-btn-reset ${shuffle ? "active-control" : ""}`}
            onClick={() => setShuffle((v) => !v)}
            aria-label="Shuffle"
          >
            <i className="fa-solid fa-shuffle"></i>
          </button>

          <button
            type="button"
            className="player-btn-reset"
            onClick={() => changeSong(-1)}
            aria-label="Previous"
          >
            <i className="fa-solid fa-backward-step"></i>
          </button>

          <button
            type="button"
            className="play-main"
            onClick={togglePlayPause}
            style={{ border: "none", cursor: "pointer" }}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            <i className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"}`}></i>
          </button>

          <button
            type="button"
            className="player-btn-reset"
            onClick={() => changeSong(1)}
            aria-label="Next"
          >
            <i className="fa-solid fa-forward-step"></i>
          </button>

          <button
            type="button"
            className={`player-btn-reset ${repeat ? "active-control" : ""}`}
            onClick={() => setRepeat((v) => !v)}
            aria-label="Repeat"
          >
            <i className="fa-solid fa-repeat"></i>
          </button>
        </div>

        <div className="progress-container">
          <span>{formatTime(currentTime)}</span>
          <div className="progress-bar" onClick={handleSeek}>
            <div className="progress-filled" style={{ width: `${progressPercent}%` }}></div>
          </div>
          <span>{formatTime(duration || currentSong.duration)}</span>
        </div>
      </div>

      <div className="player-right">
        <i className="fa-solid fa-list"></i>
        <i className="fa-solid fa-desktop"></i>
        <button
          type="button"
          className="player-btn-reset"
          onClick={() => {
            const nextVol = volume > 0 ? 0 : 0.85;
            setVolume(nextVol);
            if (audioRef.current) audioRef.current.volume = nextVol;
          }}
          aria-label="Mute or Unmute"
        >
          <i className={`fa-solid ${volume === 0 ? "fa-volume-xmark" : "fa-volume-high"}`}></i>
        </button>
        <div className="volume-bar" onClick={handleVolumeChange}>
          <div className="volume-filled" style={{ width: `${volume * 100}%` }}></div>
        </div>
      </div>
    </>
  );
}
