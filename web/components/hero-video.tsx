"use client";

import { useState, useSyncExternalStore } from "react";
import { label } from "@/components/ui";

// "We Have a Dream" by Stéfan M. Gerard / Four Bent Corners, used with permission.
const VIMEO_ID = "680949126";
const SRC = `https://player.vimeo.com/video/${VIMEO_ID}?background=1&autoplay=1&loop=1&muted=1&dnt=1`;
const STILL =
  "https://i.vimeocdn.com/video/1380274774-44106a4fafe8f19f575ef46ad9e0fbc3bc87bb22e4e263ef570219087043c8e1-d_1280x720";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Muted, looping background video for the homepage hero. Decorative: hidden from screen readers
 * and keyboard. Shows a still frame instead when the visitor prefers reduced motion (and on the
 * server, so nothing autoplays before we know), and offers a pause/play button (WCAG 2.2.2).
 * An ink wash (60%) keeps the paper-coloured hero text readable over the film (about 3.8:1 even over a pure white frame).
 */
export function HeroVideo() {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const playing = choice ? choice === "play" : !reduced;

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 bg-ink bg-cover bg-center"
          style={{ backgroundImage: `url(${STILL})` }}
        />
        {playing && (
          <div className="absolute inset-0 [container-type:size]">
            <iframe
              src={SRC}
              title="Background video"
              tabIndex={-1}
              allow="autoplay; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute top-1/2 left-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 border-0"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-ink/60" />
      </div>
      <button
        type="button"
        onClick={() => setChoice(playing ? "pause" : "play")}
        aria-pressed={!playing}
        className={`${label} absolute right-5 bottom-4 border border-paper bg-ink px-3 py-2 text-paper sm:right-8`}
      >
        {playing ? "Pause video" : "Play video"}
      </button>
    </>
  );
}
