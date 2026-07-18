import assert from "node:assert/strict";
import test from "node:test";

import { DRAFT_POOLS } from "../app/game-data.ts";
import {
  CORE_VERIFICATION_SUMMARY,
  PLAYER_SEASON_VERIFICATION,
  getPlayerSeasonVerification,
  validatePlayerVerificationRegistry,
} from "../content/player-verification.ts";

test("every playable player-season card has an explicit verification status", () => {
  const candidates = DRAFT_POOLS.flatMap((pool) => pool.candidates);
  assert.equal(Object.keys(PLAYER_SEASON_VERIFICATION).length, candidates.length);
  for (const candidate of candidates) {
    const verification = getPlayerSeasonVerification(candidate.playerSeasonId);
    assert.ok(verification, candidate.playerSeasonId);
    assert.equal(verification.playerSeasonId, candidate.playerSeasonId);
    assert.ok(["unverified", "in-review", "verified", "rejected"].includes(
      verification.status,
    ));
  }
});

test("verification records satisfy source and review invariants", () => {
  assert.deepEqual(validatePlayerVerificationRegistry(), []);
});

test("core-card verification coverage is measured without false claims", () => {
  assert.deepEqual(CORE_VERIFICATION_SUMMARY, {
    total: 340,
    verified: 9,
    inReview: 1,
    unverified: 330,
  });
});
