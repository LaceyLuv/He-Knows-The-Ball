import type { FreeDraftState } from "../app/game-data.ts";
import {
  decodeFreeDraftState,
  encodeFreeDraftState,
  MAX_DRAFT_STATE_BYTES,
} from "../domain/draft/state-codec.ts";

export const DRAFT_STORAGE_KEY = "he-knows-the-ball:free-draft";
export const LEGACY_DRAFT_STORAGE_KEYS = [
  "he-knows-the-ball:free-draft:v3",
  "he-knows-the-ball:free-draft:v2",
  "he-knows-the-ball:free-draft:v1",
] as const;

const MAX_SAVED_SESSION_BYTES = MAX_DRAFT_STATE_BYTES + 4_096;

export type SavedDraftView = "draft" | "arranging" | "result";

export interface SavedDraftSession {
  saveVersion: 1;
  savedAt: string;
  state: FreeDraftState;
  nickname: string;
  view: SavedDraftView;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeNickname(value: unknown): string {
  if (typeof value !== "string") return "익명 감독";
  return value.trim().slice(0, 20) || "익명 감독";
}

function normalizeSavedAt(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null;
}

export function createSavedDraftSession(
  state: FreeDraftState,
  nickname: string,
  view: SavedDraftView,
  savedAt = new Date(),
): SavedDraftSession {
  return {
    saveVersion: 1,
    savedAt: savedAt.toISOString(),
    state,
    nickname: normalizeNickname(nickname),
    view,
  };
}

export function encodeSavedDraftSession(session: SavedDraftSession): string {
  const state = decodeFreeDraftState(encodeFreeDraftState(session.state));
  if (!state) throw new Error("Cannot save an invalid draft state.");
  const savedAt = normalizeSavedAt(session.savedAt);
  if (!savedAt) throw new Error("Cannot save a session with an invalid timestamp.");
  if (!["draft", "arranging", "result"].includes(session.view)) {
    throw new Error("Cannot save a session with an invalid view.");
  }
  return JSON.stringify({
    saveVersion: 1,
    savedAt,
    state,
    nickname: normalizeNickname(session.nickname),
    view: session.view,
  });
}

export function decodeSavedDraftSession(serialized: string): SavedDraftSession | null {
  if (
    typeof serialized !== "string" ||
    serialized.length === 0 ||
    serialized.length > MAX_SAVED_SESSION_BYTES
  ) {
    return null;
  }
  try {
    const value = JSON.parse(serialized) as unknown;
    if (isObject(value) && value.saveVersion === 1) {
      const state = decodeFreeDraftState(JSON.stringify(value.state));
      const savedAt = normalizeSavedAt(value.savedAt);
      if (
        !state ||
        !savedAt ||
        !["draft", "arranging", "result"].includes(String(value.view))
      ) {
        return null;
      }
      return {
        saveVersion: 1,
        savedAt,
        state,
        nickname: normalizeNickname(value.nickname),
        view: value.view as SavedDraftView,
      };
    }

    // Historical keys stored the raw FreeDraftState without an envelope.
    const legacyState = decodeFreeDraftState(serialized);
    return legacyState
      ? createSavedDraftSession(
          legacyState,
          "익명 감독",
          legacyState.completed ? "arranging" : "draft",
        )
      : null;
  } catch {
    return null;
  }
}

function safelyRemove(storage: StorageLike, key: string) {
  try {
    storage.removeItem(key);
  } catch {
    // Storage may be unavailable in private browsing or locked-down contexts.
  }
}

export function saveDraftSession(
  storage: StorageLike,
  session: SavedDraftSession,
): boolean {
  try {
    storage.setItem(DRAFT_STORAGE_KEY, encodeSavedDraftSession(session));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedDraftSession(storage: StorageLike) {
  safelyRemove(storage, DRAFT_STORAGE_KEY);
  for (const key of LEGACY_DRAFT_STORAGE_KEYS) safelyRemove(storage, key);
}

export function loadSavedDraftSession(storage: StorageLike): SavedDraftSession | null {
  for (const key of [DRAFT_STORAGE_KEY, ...LEGACY_DRAFT_STORAGE_KEYS]) {
    let serialized: string | null = null;
    try {
      serialized = storage.getItem(key);
    } catch {
      return null;
    }
    if (serialized === null) continue;

    const session = decodeSavedDraftSession(serialized);
    if (!session) {
      safelyRemove(storage, key);
      continue;
    }
    if (key !== DRAFT_STORAGE_KEY) {
      saveDraftSession(storage, session);
      safelyRemove(storage, key);
    }
    return session;
  }
  return null;
}
