import assert from "node:assert/strict";
import test from "node:test";

import { DRAFT_POOLS, TEAM_SEASONS } from "../app/game-data.ts";
import { REQUESTED_TEAM_SEASONS } from "../app/season-catalog.ts";

const REQUESTED_REGION_COUNTS = {
  england: 61,
  spain: 42,
  italy: 40,
  germany: 33,
  france: 24,
  "netherlands-portugal": 27,
  "other-europe": 25,
};

const IN_GAME_EXPANSION = {
  "real-madrid": ["2001-02", "2011-12", "2013-14", "2016-17", "2021-22", "2023-24"],
  barcelona: ["2005-06", "2008-09", "2010-11", "2014-15", "2018-19", "2022-23"],
  "man-utd": ["2002-03", "2006-07", "2007-08", "2010-11", "2012-13"],
  liverpool: ["2000-01", "2004-05", "2008-09", "2018-19", "2019-20", "2021-22"],
  arsenal: ["2001-02", "2003-04", "2005-06", "2007-08", "2013-14", "2022-23", "2023-24"],
  chelsea: ["2004-05", "2005-06", "2009-10", "2011-12", "2014-15", "2016-17", "2020-21"],
  "man-city": ["2011-12", "2013-14", "2017-18", "2018-19", "2020-21", "2021-22", "2022-23", "2023-24"],
  bayern: ["2000-01", "2012-13", "2015-16", "2019-20", "2020-21", "2022-23"],
  dortmund: ["2001-02", "2010-11", "2011-12", "2012-13", "2015-16", "2023-24"],
  milan: ["2002-03", "2003-04", "2006-07", "2010-11", "2021-22"],
  inter: ["2006-07", "2009-10", "2020-21", "2022-23", "2023-24"],
  juventus: ["2002-03", "2014-15", "2016-17", "2017-18"],
  psg: ["2012-13", "2015-16", "2017-18", "2019-20", "2021-22", "2023-24"],
  atletico: ["2009-10", "2011-12", "2013-14", "2015-16", "2017-18", "2020-21"],
  ajax: ["2016-17", "2018-19", "2021-22"],
};

function canonicalClubId(teamSeasonId) {
  const match = /^(.*)-\d{4}-\d{2,4}$/.exec(teamSeasonId);
  assert.ok(match, `invalid team-season id: ${teamSeasonId}`);
  return match[1];
}

test("the requested representative-season catalog is complete and de-duplicated", () => {
  assert.equal(REQUESTED_TEAM_SEASONS.length, 252);
  assert.equal(new Set(REQUESTED_TEAM_SEASONS.map((item) => item.id)).size, 252);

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

test("all 86 newly requested club seasons are available in game", () => {
  const requestedIds = Object.entries(IN_GAME_EXPANSION).flatMap(([clubId, seasons]) =>
    seasons.map((season) => `${clubId}-${season}`),
  );
  assert.equal(requestedIds.length, 86);

  const catalogIds = new Set(TEAM_SEASONS.map((item) => item.id));
  const playableIds = new Set(
    DRAFT_POOLS.flatMap((pool) => pool.teamSeasonId ? [pool.teamSeasonId] : []),
  );

  assert.deepEqual(requestedIds.filter((id) => !catalogIds.has(id)), []);
  assert.deepEqual(requestedIds.filter((id) => !playableIds.has(id)), []);
});
