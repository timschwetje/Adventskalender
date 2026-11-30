"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  activateHolidayAudio,
  isBackgroundMusicPlaying,
  playHolidayEffect,
  setBackgroundMusicPlaying,
} from "./holidayAudioEngine";

export default function HolidayAudioControl() {
  const [enabled, setEnabled] = useState(true);
  const isMainPage = usePathname() === "/";

  useEffect(() => {
    setBackgroundMusicPlaying(isMainPage && enabled);
  }, [enabled, isMainPage]);

  useEffect(() => {
    function handleAudioActivation(event: Event) {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-audio-silent]")
      ) {
        return;
      }

      activateHolidayAudio();
      document.removeEventListener("pointerdown", handleAudioActivation, true);
      document.removeEventListener("keydown", handleAudioActivation, true);
    }

    document.addEventListener("pointerdown", handleAudioActivation, true);
    document.addEventListener("keydown", handleAudioActivation, true);
    return () => {
      document.removeEventListener("pointerdown", handleAudioActivation, true);
      document.removeEventListener("keydown", handleAudioActivation, true);
    };
  }, []);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;

      const control = event.target.closest<HTMLElement>(
        "button, a, [role='button']",
      );
      if (!control || control.hasAttribute("data-audio-silent")) return;

      const effect = control.getAttribute("data-audio");
      if (
        effect === "select" ||
        effect === "correct" ||
        effect === "incorrect"
      ) {
        playHolidayEffect(effect);
      } else {
        playHolidayEffect("click");
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  function toggleAudio() {
    if (enabled && !isBackgroundMusicPlaying()) {
      activateHolidayAudio();
      return;
    }

    const nextEnabled = !enabled;
    setBackgroundMusicPlaying(isMainPage && nextEnabled, isMainPage && nextEnabled);
    setEnabled(nextEnabled);
  }

  if (!isMainPage) return null;

  return (
    <button
      type="button"
      data-audio-silent=""
      aria-pressed={enabled}
      aria-label={
        enabled
          ? "Hintergrundmusik ausschalten"
          : "Hintergrundmusik einschalten"
      }
      onClick={toggleAudio}
      className="fixed right-[4.25rem] top-4 z-40 flex size-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/85 text-white/85 shadow-xl shadow-black/30 backdrop-blur-md transition hover:border-amber-100/35 hover:bg-slate-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-100 sm:right-[4.75rem] sm:top-6"
    >
      <span aria-hidden="true" className="text-sm">
        ♫
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-2 top-2 size-1.5 rounded-full ${enabled ? "bg-emerald-300" : "bg-white/35"}`}
      />
    </button>
  );
}
