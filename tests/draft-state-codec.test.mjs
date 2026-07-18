import assert from "node:assert/strict";
import test from "node:test";

import {
  DRAFT_SLOTS,
  createFreeDraft,
  selectDraftPlayer,
  swapDraftPlayerSlots,
} from "../app/game-data.ts";
import {
  decodeFreeDraftState,
  encodeFreeDraftState,
} from "../domain/draft/state-codec.ts";

function findDraft(predicate) {
  for (let index = 0; index < 10_000; index += 1) {
    const draft = createFreeDraft(`migration-fixture-${index}`);
    if (predicate(draft)) return draft;
  }
  assert.fail("Could not find a deterministic migration fixture.");
}

function withoutRoundV3Metadata(round) {
  if (!round) return round;
  const legacy = structuredClone(round);
  delete legacy.clubId;
  delete legacy.drawTier;
  delete legacy.teamSeasonId;
  return legacy;
}

test("version 1 migration restores the historical fixed slot order", () => {
  const draft = findDraft((candidate) => candidate.currentRound.slot.id === "gk");
  const legacyCandidate = {
    playerId: "jan-oblak",
    playerSeasonId: "jan-oblak:atletico-2013-14",
    name: "얀 오블라크",
    nationality: "SVN",
    teamSeasonId: "atletico-2013-14",
    positions: ["GK"],
    importance: 4,
  };
  const currentRound = withoutRoundV3Metadata(draft.currentRound);
  currentRound.candidates[0] = legacyCandidate;
  const version1 = structuredClone(draft);
  version1.version = 1;
  version1.currentRound = currentRound;
  delete version1.slotOrder;
  delete version1.usedClubIds;

  const migrated = decodeFreeDraftState(JSON.stringify(version1));

  assert.ok(migrated);
  assert.equal(migrated.version, 3);
  assert.deepEqual(migrated.slotOrder, DRAFT_SLOTS.map((slot) => slot.id));
  assert.equal(migrated.currentRound.candidates[0].playerId, "jan-oblak");
  assert.equal(migrated.currentRound.clubId, null);
});

test("version 2 migration preserves its randomized slot order", () => {
  let draft = createFreeDraft("version-2-migration");
  for (let index = 0; index < 3; index += 1) {
    draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  }
  const expectedOrder = [...draft.slotOrder];
  const version2 = structuredClone(draft);
  version2.version = 2;
  version2.currentRound = withoutRoundV3Metadata(version2.currentRound);
  delete version2.usedClubIds;

  const migrated = decodeFreeDraftState(JSON.stringify(version2));

  assert.ok(migrated);
  assert.equal(migrated.version, 3);
  assert.deepEqual(migrated.slotOrder, expectedOrder);
  assert.ok(migrated.usedClubIds.length > 0);
});

test("version 3 codec round-trips an in-progress swapped lineup", () => {
  let draft = createFreeDraft("codec-round-trip");
  while (draft.selectedPlayers.filter((player) => player.slotId !== "gk").length < 2) {
    draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  }
  const [source, target] = draft.selectedPlayers.filter((player) => player.slotId !== "gk");
  draft = swapDraftPlayerSlots(draft, source.slotId, target.slotId);

  const decoded = decodeFreeDraftState(encodeFreeDraftState(draft));

  assert.deepEqual(decoded, draft);
});

test("the decoder rejects malformed or internally inconsistent saves", () => {
  const valid = createFreeDraft("invalid-save-guards");
  const unknownVersion = { ...valid, version: 99 };
  const repeatedSlots = {
    ...valid,
    slotOrder: valid.slotOrder.map((slotId, index) => index === 1 ? valid.slotOrder[0] : slotId),
  };
  const badRerolls = { ...valid, rerollsRemaining: 0 };

  assert.equal(decodeFreeDraftState("{"), null);
  assert.equal(decodeFreeDraftState(JSON.stringify(unknownVersion)), null);
  assert.equal(decodeFreeDraftState(JSON.stringify(repeatedSlots)), null);
  assert.equal(decodeFreeDraftState(JSON.stringify(badRerolls)), null);
});
