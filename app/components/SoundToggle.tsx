"use client";

import { useSyncExternalStore } from "react";
import { onSound, soundIsOn, toggleSound } from "./space/sound";

/** The dock's switch for the background's sounds. */
export default function SoundToggle() {
  const on = useSyncExternalStore(onSound, soundIsOn, () => false);
  return (
    <button type="button" className="dock-item dock-wide press" onClick={toggleSound} aria-label="Background sound" aria-pressed={on} data-tip={on ? "Sound on" : "Sound off"}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
        {on ? <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}
