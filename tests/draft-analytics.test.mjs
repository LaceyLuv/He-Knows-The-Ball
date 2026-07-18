import assert from "node:assert/strict";
import test from "node:test";

import {
  DRAFT_ANALYTICS_SCHEMA_VERSION,
  DRAFT_ANALYTICS_STORAGE_KEY,
  MAX_DRAFT_ANALYTICS_QUEUE_LENGTH,
  createDraftAnalyticsRun,
  readDraftAnalyticsQueue,
  trackDraftAnalyticsEvent,
} from "../lib/draft-analytics.ts";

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

function sequenceId() {
  let sequence = 0;
  return () => `testtoken${String(sequence++).padStart(6, "0")}`;
}

test("draft analytics emits an allowlisted aggregate-only event", () => {
  const storage = new MemoryStorage();
  const now = new Date("2026-07-18T01:02:03.000Z");
  const randomId = sequenceId();
  const run = createDraftAnalyticsRun("free", { now, randomId });
  const dispatched = [];

  const event = trackDraftAnalyticsEvent(
    {
      event: "draft_round_reached",
      run,
      pickedCount: 99,
      rerollsUsed: -2,
      roundNumber: 99,
      nickname: "private nickname",
      playerName: "private player",
      seed: "private seed",
      sharedCode: "private code",
      url: "https://example.test/private",
    },
    {
      storage,
      sessionStorage: storage,
      now,
      randomId,
      dispatch: (value) => dispatched.push(value),
    },
  );

  assert.equal(event.schemaVersion, DRAFT_ANALYTICS_SCHEMA_VERSION);
  assert.equal(event.pickedCount, 11);
  assert.equal(event.rerollsUsed, 0);
  assert.equal(event.roundNumber, 11);
  assert.deepEqual(Object.keys(event).sort(), [
    "contentVersion",
    "elapsedMs",
    "engineVersion",
    "event",
    "eventId",
    "mode",
    "occurredAt",
    "pickedCount",
    "rerollsUsed",
    "roundNumber",
    "runId",
    "schemaVersion",
    "sessionId",
  ]);
  assert.deepEqual(dispatched, [event]);
  assert.deepEqual(readDraftAnalyticsQueue(storage), [event]);
  assert.doesNotMatch(JSON.stringify(event), /private (nickname|player|seed|code)|example\.test/i);
});

test("draft analytics keeps only a capped, valid local queue", () => {
  const storage = new MemoryStorage();
  const randomId = sequenceId();
  const startedAt = new Date("2026-07-18T00:00:00.000Z");
  const run = createDraftAnalyticsRun("challenge", { now: startedAt, randomId });

  for (let index = 0; index < MAX_DRAFT_ANALYTICS_QUEUE_LENGTH + 3; index += 1) {
    trackDraftAnalyticsEvent(
      { event: "reroll_used", run, pickedCount: index, rerollsUsed: index },
      {
        storage,
        randomId,
        now: new Date(startedAt.getTime() + index),
        dispatch: () => {},
      },
    );
  }

  const queue = readDraftAnalyticsQueue(storage);
  assert.equal(queue.length, MAX_DRAFT_ANALYTICS_QUEUE_LENGTH);
  assert.equal(queue[0].elapsedMs, 3);
  assert.equal(queue.at(-1)?.elapsedMs, MAX_DRAFT_ANALYTICS_QUEUE_LENGTH + 2);

  storage.setItem(DRAFT_ANALYTICS_STORAGE_KEY, JSON.stringify([{}, "not-an-event"]));
  assert.deepEqual(readDraftAnalyticsQueue(storage), []);
});

test("beacon delivery is first-party only", async () => {
  const randomId = sequenceId();
  const run = createDraftAnalyticsRun("free", {
    now: new Date("2026-07-18T00:00:00.000Z"),
    randomId,
  });
  const calls = [];
  const sendBeacon = (url, body) => {
    calls.push({ url, body });
    return true;
  };

  trackDraftAnalyticsEvent(
    { event: "draft_started", run, pickedCount: 0, rerollsUsed: 0 },
    {
      now: new Date("2026-07-18T00:00:01.000Z"),
      randomId,
      origin: "https://game.example",
      endpoint: "https://other.example/collect",
      sendBeacon,
    },
  );
  assert.equal(calls.length, 0);

  trackDraftAnalyticsEvent(
    { event: "draft_started", run, pickedCount: 0, rerollsUsed: 0 },
    {
      now: new Date("2026-07-18T00:00:02.000Z"),
      randomId,
      origin: "https://game.example",
      endpoint: "/analytics/collect",
      sendBeacon,
    },
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://game.example/analytics/collect");
  assert.doesNotMatch(await calls[0].body.text(), /seed|nickname|playerName|sharedCode/i);
});
