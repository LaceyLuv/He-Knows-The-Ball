import assert from "node:assert/strict";
import test from "node:test";

import { createFreeDraft, selectDraftPlayer } from "../app/game-data.ts";
import {
  DRAFT_STORAGE_KEY,
  LEGACY_DRAFT_STORAGE_KEYS,
  clearSavedDraftSession,
  createSavedDraftSession,
  loadSavedDraftSession,
  saveDraftSession,
} from "../lib/draft-storage.ts";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

test("a saved in-progress session round-trips with its safe view metadata", () => {
  const storage = new MemoryStorage();
  let draft = createFreeDraft("storage-round-trip");
  draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  const session = createSavedDraftSession(
    draft,
    "테스트 감독",
    "draft",
    new Date("2026-07-17T12:00:00.000Z"),
  );

  assert.equal(saveDraftSession(storage, session), true);
  assert.deepEqual(loadSavedDraftSession(storage), session);
});

test("invalid saved data is discarded automatically", () => {
  const storage = new MemoryStorage();
  storage.setItem(DRAFT_STORAGE_KEY, "not-json");

  assert.equal(loadSavedDraftSession(storage), null);
  assert.equal(storage.getItem(DRAFT_STORAGE_KEY), null);
});

test("a legacy raw-state key migrates to the current session envelope", () => {
  const storage = new MemoryStorage();
  const draft = createFreeDraft("legacy-storage-key");
  storage.setItem(LEGACY_DRAFT_STORAGE_KEYS[0], JSON.stringify(draft));

  const loaded = loadSavedDraftSession(storage);

  assert.ok(loaded);
  assert.deepEqual(loaded.state, draft);
  assert.ok(storage.getItem(DRAFT_STORAGE_KEY));
  assert.equal(storage.getItem(LEGACY_DRAFT_STORAGE_KEYS[0]), null);

  clearSavedDraftSession(storage);
  assert.equal(storage.getItem(DRAFT_STORAGE_KEY), null);
});
