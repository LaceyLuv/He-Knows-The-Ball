import type { FreeDraftState } from "../../app/game-data.ts";
import { migrateFreeDraftState } from "./state-migrations.ts";

export const MAX_DRAFT_STATE_BYTES = 512_000;

export function encodeFreeDraftState(state: FreeDraftState): string {
  const validated = migrateFreeDraftState(state);
  return JSON.stringify(validated);
}

export function decodeFreeDraftState(serialized: string): FreeDraftState | null {
  if (
    typeof serialized !== "string" ||
    serialized.length === 0 ||
    serialized.length > MAX_DRAFT_STATE_BYTES
  ) {
    return null;
  }
  try {
    return migrateFreeDraftState(JSON.parse(serialized) as unknown);
  } catch {
    return null;
  }
}
