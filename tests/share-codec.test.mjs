import assert from "node:assert/strict";
import test from "node:test";

import {
  createFreeDraft,
  rerollDraftRound,
  selectDraftPlayer,
  swapDraftPlayerSlots,
} from "../app/game-data.ts";
import {
  createDraftActionLog,
  replayDraftActionLog,
} from "../domain/draft/replay.ts";
import {
  createResultUrl,
  decodeSharedDraftResult,
  encodeSharedDraftResult,
} from "../lib/share-codec.ts";

function completedDraft() {
  let draft = createFreeDraft("shared-result-round-trip");
  draft = rerollDraftRound(draft);
  draft = rerollDraftRound(draft);
  while (!draft.completed) {
    draft = selectDraftPlayer(draft, draft.currentRound.candidates[0].playerId);
  }
  const outfieldPlayers = draft.selectedPlayers.filter((player) => player.slotId !== "gk");
  return swapDraftPlayerSlots(draft, outfieldPlayers[0].slotId, outfieldPlayers.at(-1).slotId);
}

test("a completed draft replays from its deterministic action log", () => {
  const draft = completedDraft();
  const log = createDraftActionLog(draft);

  assert.equal(log.actions.filter((action) => action.type === "pick").length, 11);
  assert.equal(log.actions.filter((action) => action.type === "reroll").length, 2);
  assert.ok(log.actions.some((action) => action.type === "swap"));
  assert.deepEqual(replayDraftActionLog(log), draft);
});

test("a result code round-trips UTF-8 metadata and verified draft state", () => {
  const draft = completedDraft();
  const code = encodeSharedDraftResult(draft, "테스트 감독");
  const decoded = decodeSharedDraftResult(code);

  assert.ok(decoded);
  assert.equal(decoded.nickname, "테스트 감독");
  assert.deepEqual(decoded.draft, draft);
  assert.equal(
    createResultUrl("https://football.example/current", code),
    `https://football.example/result/${code}`,
  );
});

test("tampered, incomplete, and impossible action logs are rejected", () => {
  const draft = completedDraft();
  const code = encodeSharedDraftResult(draft, "감독");
  const replacement = code.endsWith("A") ? "B" : "A";

  assert.equal(decodeSharedDraftResult(`${code.slice(0, -1)}${replacement}`), null);
  assert.throws(
    () => encodeSharedDraftResult(createFreeDraft("incomplete-result"), "감독"),
    /completed drafts/i,
  );

  const log = createDraftActionLog(draft);
  const impossible = {
    ...log,
    actions: [{ type: "pick", playerSeasonId: "not-in-this-round:test" }],
  };
  assert.throws(() => replayDraftActionLog(impossible), /not in the current round/i);
});
