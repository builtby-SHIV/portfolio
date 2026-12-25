"use client";

import { useSyncExternalStore } from "react";
import { SONG } from "@/lib/song";

/* The site's song, audio only. The one <audio> element lives in the root layout, which stays
 * mounted between pages, so the music carries on; the buttons just talk to it. */

type Status = "idle" | "playing" | "paused"; // idle: not started on this visit

let audio: HTMLAudioElement | null = null;
let status: Status = "idle";
const listeners = new Set<() => void>();

const setStatus = (next: Status) => {
  status = next;
  listeners.forEach((notify) => notify());
};
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};
const useStatus = () => useSyncExternalStore(subscribe, () => status, (): Status => "idle");

const toggle = () => {
  if (!audio) return;
  // A refused or failed play leaves the button as it was.
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
};

/** The audio itself. Loads only when the visitor presses play. */
export function MusicAudio() {
  return (
    <audio
      ref={(el) => {
        audio = el;
      }}
      src={`${SONG.src}#t=${SONG.start}`}
      preload="none"
      onPlay={() => setStatus("playing")}
      onPause={() => setStatus("paused")}
      onEnded={(e) => {
        e.currentTarget.currentTime = SONG.start;
      }}
    />
  );
}

function PlayIcon({ playing, size }: { playing: boolean; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      {playing ? (
        <path d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" />
      ) : (
        <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l6.8-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5z" />
      )}
    </svg>
  );
}

const label = (playing: boolean) => `${playing ? "Pause" : "Play"} ${SONG.title} by ${SONG.artist}`;

/** The header's button, with the song's name. */
export function MusicButton() {
  const playing = useStatus() === "playing";
  return (
    <button type="button" className="music-button press" onClick={toggle} aria-label={label(playing)}>
      <PlayIcon playing={playing} size={12} />
      {SONG.title}
    </button>
  );
}

/** A small button for the other pages. It appears once the song has been started. */
export function MusicToggle() {
  const now = useStatus();
  if (now === "idle") return null;
  const playing = now === "playing";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label(playing)}
      title={label(playing)}
      className="press grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0"
      style={{ color: "var(--fg-muted)" }}
    >
      <PlayIcon playing={playing} size={15} />
    </button>
  );
}
