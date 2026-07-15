import assert from "node:assert/strict";
import test from "node:test";

import { DRAFT_POOLS, TEAM_SEASONS } from "../app/game-data.ts";
import { REQUESTED_TEAM_SEASONS } from "../app/season-catalog.ts";

const REQUESTED_REGION_COUNTS = {
  england: 41,
  spain: 33,
  italy: 32,
  germany: 26,
  france: 19,
  "netherlands-portugal": 25,
  "other-europe": 25,
};

function canonicalClubId(teamSeasonId) {
  const match = /^(.*)-\d{4}-\d{2,4}$/.exec(teamSeasonId);
  assert.ok(match, `invalid team-season id: ${teamSeasonId}`);
  return match[1];
}

test("the requested representative-season catalog is complete and de-duplicated", () => {
  assert.equal(REQUESTED_TEAM_SEASONS.length, 201);
  assert.equal(new Set(REQUESTED_TEAM_SEASONS.map((item) => item.id)).size, 201);

  const regionCounts = Object.fromEntries(
    Object.keys(REQUESTED_REGION_COUNTS).map((region) => [
      region,
      REQUESTED_TEAM_SEASONS.filter((item) => item.region === region).length,
    ]),
  );
  assert.deepEqual(regionCounts, REQUESTED_REGION_COUNTS);

  const byClub = Map.groupBy(
    REQUESTED_TEAM_SEASONS,
    (item) => canonicalClubId(item.id),
  );
  assert.equal(byClub.size, 59);
  for (const [clubId, seasons] of byClub) {
    assert.equal(
      seasons.filter((item) => item.core).length,
      1,
      `${clubId} must have exactly one core season`,
    );
  }

  for (const item of REQUESTED_TEAM_SEASONS) {
    assert.match(item.season, /^\d{4}-(?:\d{2}|\d{4})$/);
    assert.ok(item.achievement.trim(), `${item.id} must describe its achievement`);
    assert.equal(item.colors.length, 2);
  }
});

test("team seasons, pools, and player cards preserve referential integrity", () => {
  const teamSeasonIds = TEAM_SEASONS.map((item) => item.id);
  const teamSeasonIdSet = new Set(teamSeasonIds);
  assert.equal(teamSeasonIdSet.size, teamSeasonIds.length, "team-season ids must be unique");

  const poolIds = DRAFT_POOLS.map((pool) => pool.id);
  assert.equal(new Set(poolIds).size, poolIds.length, "draft-pool ids must be unique");

  const playerSeasonIds = [];
  for (const pool of DRAFT_POOLS) {
    if (pool.source === "team-season") {
      assert.ok(pool.teamSeasonId, `${pool.id} must declare a team season`);
      assert.ok(teamSeasonIdSet.has(pool.teamSeasonId), `${pool.id} references an unknown team season`);
    } else {
      assert.equal(pool.teamSeasonId, null, `${pool.id} must be a mixed goalkeeper pool`);
    }

    assert.equal(
      new Set(pool.candidates.map((candidate) => candidate.playerId)).size,
      pool.candidates.length,
      `${pool.id} must not repeat a player`,
    );

    for (const candidate of pool.candidates) {
      assert.match(candidate.playerId, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(
        teamSeasonIdSet.has(candidate.teamSeasonId),
        `${candidate.playerSeasonId} references an unknown team season`,
      );
      if (pool.source === "team-season") {
        assert.equal(
          candidate.teamSeasonId,
          pool.teamSeasonId,
          `${candidate.playerSeasonId} does not match ${pool.id}`,
        );
      }
      assert.equal(
        candidate.playerSeasonId,
        `${candidate.playerId}:${candidate.teamSeasonId}`,
      );
      assert.match(candidate.nationality, /^[A-Z]{3}$/);
      assert.ok(candidate.positions.length > 0);
      playerSeasonIds.push(candidate.playerSeasonId);
    }
  }

  assert.equal(
    new Set(playerSeasonIds).size,
    playerSeasonIds.length,
    "player-season cards must be unique across pools",
  );
});

test("all 59 requested core seasons are connected to a playable team pool", () => {
  const playableTeamSeasonIds = new Set(
    DRAFT_POOLS.flatMap((pool) => pool.teamSeasonId ? [pool.teamSeasonId] : []),
  );
  const missing = REQUESTED_TEAM_SEASONS
    .filter((item) => item.core && !playableTeamSeasonIds.has(item.id))
    .map((item) => item.id);

  assert.deepEqual(missing, []);
});
