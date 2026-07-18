import assert from "node:assert/strict";
import test from "node:test";

import { createFreeDraft } from "../app/game-data.ts";
import {
  createChallengeUrl,
  normalizeChallengeSeed,
} from "../lib/challenge-link.ts";

test("challenge seeds are normalized and encoded in the /play URL", () => {
  assert.equal(normalizeChallengeSeed("  abc 123  "), "abc 123");
  assert.equal(normalizeChallengeSeed(""), null);
  assert.equal(normalizeChallengeSeed("bad\nseed"), null);
  assert.equal(
    createChallengeUrl("https://football.example/current", "abc 123"),
    "https://football.example/play?seed=abc+123",
  );
});

test("the same challenge seed creates the same opening draft", () => {
  assert.deepEqual(createFreeDraft("shared-seed"), createFreeDraft("shared-seed"));
  assert.notDeepEqual(createFreeDraft("shared-seed"), createFreeDraft("other-seed"));
});
