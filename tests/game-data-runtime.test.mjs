import assert from "node:assert/strict";
import test from "node:test";

import {
  CORE_CANDIDATE_CHANCE,
  DRAFT_SLOTS,
  createDraftSlotOrder,
  createFreeDraft,
  drawWeightedCandidates,
  rerollDraftRound,
  selectDraftPlayer,
  swapDraftPlayerSlots,
} from "../app/game-data.ts";

function candidate(playerId, importance) {
  return {
    playerId,
    playerSeasonId: `${playerId}:test-season`,
    name: playerId,
    nationality: "TST",
    teamSeasonId: "test-season",
    positions: ["CM"],
    importance,
  };
}

const weightedPool = [
  candidate("core-a", 4),
  candidate("core-b", 4),
  ...Array.from({ length: 4 }, (_, index) => candidate(`tier1-${index}`, 1)),
  ...Array.from({ length: 4 }, (_, index) => candidate(`tier2-${index}`, 2)),
  ...Array.from({ length: 4 }, (_, index) => candidate(`tier3-${index}`, 3)),
];

test("the first draft position group varies across deterministic seeds", () => {
  const groupBySlotId = new Map(DRAFT_SLOTS.map((slot) => [slot.id, slot.group]));
  const firstGroups = new Set(
    Array.from({ length: 256 }, (_, index) =>
      groupBySlotId.get(createDraftSlotOrder(`first-group-${index}`)[0]),
    ),
  );

  assert.deepEqual(
    [...firstGroups].sort(),
    ["GK", "DEF", "MID", "FWD"].sort(),
    "all position groups should be able to appear first",
  );
});

test("a seeded slot order contains every formation slot exactly once", () => {
  const expectedSlotIds = DRAFT_SLOTS.map((slot) => slot.id).sort();

  for (let index = 0; index < 64; index += 1) {
    const seed = `slot-order-${index}`;
    const slotOrder = createDraftSlotOrder(seed);
    assert.equal(slotOrder.length, DRAFT_SLOTS.length);
    assert.equal(new Set(slotOrder).size, DRAFT_SLOTS.length);
    assert.deepEqual([...slotOrder].sort(), expectedSlotIds);
    assert.deepEqual(slotOrder, createDraftSlotOrder(seed));
  }
});

test("weighted four-card draws are deterministic, unique, and exclude selected players", () => {
  const selectedPlayerIds = ["core-b", "tier1-0", "tier2-0"];
  const firstDraw = drawWeightedCandidates(
    weightedPool,
    selectedPlayerIds,
    "repeatable-draw",
  );
  const secondDraw = drawWeightedCandidates(
    weightedPool,
    selectedPlayerIds,
    "repeatable-draw",
  );
  const playerIds = firstDraw.map((item) => item.playerId);

  assert.deepEqual(secondDraw, firstDraw);
  assert.equal(firstDraw.length, 4);
  assert.equal(new Set(playerIds).size, 4);
  assert.ok(playerIds.every((playerId) => !selectedPlayerIds.includes(playerId)));
});

test("a four-card draw never contains more than one core player", () => {
  for (let index = 0; index < 2_000; index += 1) {
    const draw = drawWeightedCandidates(weightedPool, [], `core-cap-${index}`);
    assert.ok(draw.filter((item) => item.importance === 4).length <= 1);
    assert.equal(new Set(draw.map((item) => item.playerId)).size, 4);
  }
});

test("core players appear at the configured round-level probability", () => {
  const sampleSize = 6_000;
  let roundsWithCore = 0;

  for (let index = 0; index < sampleSize; index += 1) {
    const draw = drawWeightedCandidates(weightedPool, [], `core-rate-${index}`);
    if (draw.some((item) => item.importance === 4)) roundsWithCore += 1;
  }

  const observedRate = roundsWithCore / sampleSize;
  assert.ok(
    Math.abs(observedRate - CORE_CANDIDATE_CHANCE) < 0.025,
    `expected a core rate near ${CORE_CANDIDATE_CHANCE}, observed ${observedRate}`,
  );
});

test("tier 1 and 2 supporting players are favored over tier 3", () => {
  const supportingPool = weightedPool.filter((item) => item.importance !== 4);
  const selectionCounts = { 1: 0, 2: 0, 3: 0 };

  for (let index = 0; index < 3_000; index += 1) {
    const draw = drawWeightedCandidates(supportingPool, [], `support-rate-${index}`);
    for (const item of draw) selectionCounts[item.importance] += 1;
  }

  assert.ok(selectionCounts[1] > selectionCounts[3]);
  assert.ok(selectionCounts[2] > selectionCounts[3]);
});

test("weighted draws clearly reject fewer than four eligible supporting players", () => {
  const tooSmall = [
    candidate("core-only", 4),
    candidate("support-a", 1),
    candidate("support-b", 2),
    candidate("support-c", 3),
  ];

  assert.throws(
    () => drawWeightedCandidates(tooSmall, [], "too-small"),
    /at least four eligible supporting candidates/i,
  );
});

test("randomized drafts still complete all eleven slots after using both rerolls", () => {
  const expectedSlotIds = DRAFT_SLOTS.map((slot) => slot.id).sort();

  for (let index = 0; index < 128; index += 1) {
    let draft = createFreeDraft(`complete-draft-${index}`);
    draft = rerollDraftRound(draft);
    draft = rerollDraftRound(draft);

    while (!draft.completed) {
      assert.ok(draft.currentRound);
      draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
    }

    assert.equal(draft.selectedPlayers.length, 11);
    assert.equal(new Set(draft.selectedPlayerIds).size, 11);
    assert.deepEqual(
      draft.selectedPlayers.map((player) => player.slotId).sort(),
      expectedSlotIds,
    );
  }
});

test("completed squads freely swap outfield slots while the goalkeeper stays fixed", () => {
  let draft = createFreeDraft("swap-position-rule");
  while (!draft.completed) {
    draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  }

  const goalkeeperBefore = draft.selectedPlayers.find((player) => player.slotId === "gk");
  const leftBackBefore = draft.selectedPlayers.find((player) => player.slotId === "lb");
  const strikerBefore = draft.selectedPlayers.find((player) => player.slotId === "st");

  assert.ok(goalkeeperBefore);
  assert.ok(leftBackBefore);
  assert.ok(strikerBefore);
  assert.strictEqual(swapDraftPlayerSlots(draft, "gk", "lb"), draft);

  const swapped = swapDraftPlayerSlots(draft, "lb", "st");
  assert.equal(
    swapped.selectedPlayers.find((player) => player.playerId === goalkeeperBefore.playerId)?.slotId,
    "gk",
  );
  assert.equal(
    swapped.selectedPlayers.find((player) => player.playerId === leftBackBefore.playerId)?.slotId,
    "st",
  );
  assert.equal(
    swapped.selectedPlayers.find((player) => player.playerId === strikerBefore.playerId)?.slotId,
    "lb",
  );
});

test("an in-progress draft can swap two already-filled outfield slots", () => {
  let draft = createFreeDraft("in-progress-swap-rule");
  while (
    draft.selectedPlayers.filter((player) => player.slotId !== "gk").length < 2
  ) {
    draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  }

  assert.equal(draft.completed, false);
  const [sourcePlayer, targetPlayer] = draft.selectedPlayers.filter(
    (player) => player.slotId !== "gk",
  );
  const currentRoundBefore = draft.currentRound;
  const selectedPlayerIdsBefore = [...draft.selectedPlayerIds];
  const slotIndexBefore = draft.slotIndex;

  const swapped = swapDraftPlayerSlots(
    draft,
    sourcePlayer.slotId,
    targetPlayer.slotId,
  );

  assert.equal(swapped.completed, false);
  assert.strictEqual(swapped.currentRound, currentRoundBefore);
  assert.equal(swapped.slotIndex, slotIndexBefore);
  assert.deepEqual(swapped.selectedPlayerIds, selectedPlayerIdsBefore);
  assert.equal(
    swapped.selectedPlayers.find((player) => player.playerId === sourcePlayer.playerId)?.slotId,
    targetPlayer.slotId,
  );
  assert.equal(
    swapped.selectedPlayers.find((player) => player.playerId === targetPlayer.playerId)?.slotId,
    sourcePlayer.slotId,
  );

  const nextPlayerId = currentRoundBefore.candidates[0].playerId;
  assert.deepEqual(
    selectDraftPlayer(swapped, nextPlayerId).currentRound,
    selectDraftPlayer(draft, nextPlayerId).currentRound,
    "lineup swaps must not change the next deterministic draw",
  );
});
