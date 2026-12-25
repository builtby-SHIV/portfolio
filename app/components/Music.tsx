"use client";

import { useRef, useState } from "react";
import { SONG } from "@/lib/song";

/** The header's song: audio only, loaded when the visitor presses play. */
export default function MusicButton() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={`${SONG.src}#t=${SONG.start}`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={(e) => {
          e.currentTarget.currentTime = SONG.start;
        }}
      />
      <button
        type="button"
        className="music-button press"
        onClick={toggle}
        aria-label={`${playing ? "Pause" : "Play"} ${SONG.title} by ${SONG.artist}`}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
          {playing ? (
            <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" />
          ) : (
            <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.8-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5z" />
          )}
        </svg>
        {SONG.title}
      </button>
    </>
  );
}
