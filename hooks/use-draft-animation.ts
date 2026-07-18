"use client";

import { useCallback, useRef, useState } from "react";

import type { DraftCandidate } from "../app/game-data";

export interface FeaturedPlayer {
  candidate: DraftCandidate;
  phase: "spotlight" | "flying";
  slotId: string;
}

export interface FlyOffset {
  x: number;
  y: number;
  scale: number;
}

const DEFAULT_FLY_OFFSET: FlyOffset = { x: 0, y: 0, scale: 0.2 };

function motionTime(milliseconds: number): number {
  if (typeof window === "undefined") return milliseconds;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? Math.min(milliseconds, 90)
    : milliseconds;
}

export function useDraftAnimation() {
  const [featuredPlayer, setFeaturedPlayer] = useState<FeaturedPlayer | null>(null);
  const [flyOffset, setFlyOffset] = useState<FlyOffset>(DEFAULT_FLY_OFFSET);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const flowTokenRef = useRef(0);

  const beginAnimation = useCallback(() => ++flowTokenRef.current, []);

  const cancelAnimations = useCallback(() => {
    flowTokenRef.current += 1;
    setFeaturedPlayer(null);
    setFlyOffset(DEFAULT_FLY_OFFSET);
  }, []);

  const waitForAnimation = useCallback(async (token: number, milliseconds: number) => {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, motionTime(milliseconds));
    });
    return flowTokenRef.current === token;
  }, []);

  return {
    beginAnimation,
    cancelAnimations,
    featuredPlayer,
    flyOffset,
    heroCardRef,
    setFeaturedPlayer,
    setFlyOffset,
    waitForAnimation,
  };
}
