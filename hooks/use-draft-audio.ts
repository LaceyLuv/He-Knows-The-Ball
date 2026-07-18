"use client";

import { useCallback, useEffect, useRef } from "react";

export type DraftSound = "start" | "spin" | "tick" | "reveal" | "dock" | "swap";

export function useDraftAudio(enabled: boolean) {
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  return useCallback((sound: DraftSound) => {
    if (!enabled || typeof window === "undefined") return;
    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;

    audioContextRef.current ??= new AudioContextConstructor();
    if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }

    try {
      const context = audioContextRef.current;
      const now = context.currentTime;
      const tone = (
        frequency: number,
        offset: number,
        duration: number,
        volume: number,
        type: OscillatorType = "sine",
      ) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(volume, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(now + offset);
        oscillator.stop(now + offset + duration + 0.02);
      };

      if (sound === "start") {
        tone(330, 0, 0.16, 0.045, "triangle");
        tone(495, 0.1, 0.22, 0.04, "triangle");
      } else if (sound === "spin") {
        [0, 0.075, 0.15, 0.225].forEach((offset, index) =>
          tone(118 + index * 19, offset, 0.055, 0.025, "square"),
        );
      } else if (sound === "tick") {
        tone(420, 0, 0.065, 0.026, "square");
        tone(690, 0.035, 0.075, 0.018, "triangle");
      } else if (sound === "reveal") {
        tone(220, 0, 0.25, 0.035, "sawtooth");
        tone(440, 0.08, 0.3, 0.04, "triangle");
        tone(660, 0.18, 0.32, 0.025, "sine");
      } else if (sound === "dock") {
        tone(92, 0, 0.12, 0.055, "sine");
        tone(360, 0.035, 0.15, 0.024, "triangle");
      } else {
        tone(230, 0, 0.11, 0.035, "triangle");
        tone(345, 0.07, 0.14, 0.03, "triangle");
      }
    } catch {
      // The draft remains usable when a browser blocks Web Audio.
    }
  }, [enabled]);
}
