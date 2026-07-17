import assert from "node:assert/strict";
import test from "node:test";

import {
  DRAFT_POOLS,
  DRAW_TIER_WEIGHTS,
  TEAM_SEASON_BY_ID,
  TEAM_SEASONS,
  createFreeDraft,
  drawClubWeightedPool,
  rerollDraftRound,
  selectDraftPlayer,
} from "../app/game-data.ts";
import {
  ELITE_CLUB_IDS,
  MAJOR_CLUB_IDS,
} from "../app/season-catalog.ts";

test("every season carries canonical club and draw-tier metadata", () => {
  assert.deepEqual(DRAW_TIER_WEIGHTS, { elite: 0.55, major: 0.30, cult: 0.15 });
  assert.equal(new Set(ELITE_CLUB_IDS).size, ELITE_CLUB_IDS.length);
  assert.equal(new Set(MAJOR_CLUB_IDS).size, MAJOR_CLUB_IDS.length);
  assert.ok(ELITE_CLUB_IDS.every((clubId) => !MAJOR_CLUB_IDS.includes(clubId)));

  for (const teamSeason of TEAM_SEASONS) {
    assert.match(teamSeason.clubId, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(["elite", "major", "cult"].includes(teamSeason.drawTier));
    assert.ok(
      teamSeason.id.startsWith(`${teamSeason.clubId}-`),
      `${teamSeason.id} must use its canonical club id`,
    );
  }
});

test("100,000 club-first draws stay within two points of the fixed tier shares", () => {
  const sampleSize = 100_000;
  const counts = { elite: 0, major: 0, cult: 0 };

  for (let index = 0; index < sampleSize; index += 1) {
    const pool = drawClubWeightedPool("MID", [], [], [], `tier-simulation-${index}`);
    const teamSeason = TEAM_SEASON_BY_ID[pool.teamSeasonId];
    counts[teamSeason.drawTier] += 1;
  }

  for (const tier of ["elite", "major", "cult"]) {
    const observed = counts[tier] / sampleSize;
    assert.ok(
      Math.abs(observed - DRAW_TIER_WEIGHTS[tier]) <= 0.02,
      `${tier} expected ${DRAW_TIER_WEIGHTS[tier]}, observed ${observed}`,
    );
  }
});

test("elite clubs can be drawn through several distinct eras", () => {
  const midfieldSeasonsByClub = Map.groupBy(
    DRAFT_POOLS.filter((pool) => pool.group === "MID" && pool.teamSeasonId),
    (pool) => TEAM_SEASON_BY_ID[pool.teamSeasonId].clubId,
  );

  for (const clubId of ELITE_CLUB_IDS) {
    const seasonIds = new Set(
      (midfieldSeasonsByClub.get(clubId) ?? []).map((pool) => pool.teamSeasonId),
    );
    assert.ok(seasonIds.size >= 4, `${clubId} must have at least four playable eras`);
  }

  const observedSeasons = new Map(ELITE_CLUB_IDS.map((clubId) => [clubId, new Set()]));
  for (let index = 0; index < 20_000; index += 1) {
    const pool = drawClubWeightedPool("MID", [], [], [], `era-simulation-${index}`);
    const teamSeason = TEAM_SEASON_BY_ID[pool.teamSeasonId];
    observedSeasons.get(teamSeason.clubId)?.add(teamSeason.id);
  }
  for (const [clubId, seasons] of observedSeasons) {
    assert.ok(seasons.size >= 4, `${clubId} only appeared through ${seasons.size} eras`);
  }
});

test("a completed draft never repeats a club-season pool club", () => {
  for (let draftIndex = 0; draftIndex < 128; draftIndex += 1) {
    let draft = createFreeDraft(`unique-clubs-${draftIndex}`);
    const seenClubIds = new Set();

    while (!draft.completed) {
      assert.ok(draft.currentRound);
      if (draft.currentRound.clubId) {
        assert.ok(
          !seenClubIds.has(draft.currentRound.clubId),
          `${draft.currentRound.clubId} appeared twice in one draft`,
        );
        seenClubIds.add(draft.currentRound.clubId);
      }
      draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
    }
  }
});

test("rerolled clubs are excluded from the rest of the draft", () => {
  for (let index = 0; index < 128; index += 1) {
    let draft = createFreeDraft(`reroll-club-${index}`);
    if (!draft.currentRound?.clubId) continue;
    const discardedClubId = draft.currentRound.clubId;
    draft = rerollDraftRound(draft);
    assert.ok(draft.usedClubIds.includes(discardedClubId));
    assert.notEqual(draft.currentRound?.clubId, discardedClubId);
  }
});
