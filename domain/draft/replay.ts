import {
  canReroll,
  createFreeDraft,
  isGoalkeeperSlot,
  rerollDraftRound,
  selectDraftPlayer,
  swapDraftPlayerSlots,
  type FreeDraftState,
} from "../../app/game-data.ts";
import { CONTENT_VERSION } from "../../content/version.ts";
import { normalizeChallengeSeed } from "../../lib/challenge-link.ts";
import { encodeFreeDraftState } from "./state-codec.ts";

export const ENGINE_VERSION = "free-draft-v3";
export const ACTION_LOG_FORMAT_VERSION = 1;
export const MAX_DRAFT_ACTIONS = 64;

export type DraftAction =
  | { type: "pick"; playerSeasonId: string }
  | { type: "reroll" }
  | { type: "swap"; sourceSlotId: string; targetSlotId: string };

export interface DraftActionLog {
  formatVersion: 1;
  engineVersion: typeof ENGINE_VERSION;
  contentVersion: typeof CONTENT_VERSION;
  mode: "free";
  seed: string;
  actions: readonly DraftAction[];
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeAction(value: unknown, index: number): DraftAction {
  if (!isObject(value) || typeof value.type !== "string") {
    throw new Error(`Action ${index + 1} is invalid.`);
  }
  if (value.type === "reroll") return { type: "reroll" };
  if (value.type === "pick") {
    if (
      typeof value.playerSeasonId !== "string" ||
      value.playerSeasonId.length === 0 ||
      value.playerSeasonId.length > 256
    ) {
      throw new Error(`Pick action ${index + 1} has an invalid player season.`);
    }
    return { type: "pick", playerSeasonId: value.playerSeasonId };
  }
  if (value.type === "swap") {
    if (
      typeof value.sourceSlotId !== "string" ||
      typeof value.targetSlotId !== "string" ||
      value.sourceSlotId === value.targetSlotId ||
      isGoalkeeperSlot(value.sourceSlotId) ||
      isGoalkeeperSlot(value.targetSlotId)
    ) {
      throw new Error(`Swap action ${index + 1} is invalid.`);
    }
    return {
      type: "swap",
      sourceSlotId: value.sourceSlotId,
      targetSlotId: value.targetSlotId,
    };
  }
  throw new Error(`Action ${index + 1} has an unknown type.`);
}

export function normalizeDraftActionLog(value: unknown): DraftActionLog {
  if (!isObject(value)) throw new Error("The action log must be an object.");
  if (
    value.formatVersion !== ACTION_LOG_FORMAT_VERSION ||
    value.engineVersion !== ENGINE_VERSION ||
    value.contentVersion !== CONTENT_VERSION ||
    value.mode !== "free"
  ) {
    throw new Error("The action log version is unsupported.");
  }
  const seed = normalizeChallengeSeed(value.seed);
  if (!seed) throw new Error("The action log seed is invalid.");
  if (!Array.isArray(value.actions) || value.actions.length > MAX_DRAFT_ACTIONS) {
    throw new Error("The action log contains too many actions.");
  }
  return {
    formatVersion: 1,
    engineVersion: ENGINE_VERSION,
    contentVersion: CONTENT_VERSION,
    mode: "free",
    seed,
    actions: value.actions.map(normalizeAction),
  };
}

export function replayDraftActionLog(value: unknown): FreeDraftState {
  const log = normalizeDraftActionLog(value);
  let state = createFreeDraft(log.seed);

  for (const [index, action] of log.actions.entries()) {
    if (action.type === "reroll") {
      if (!canReroll(state)) throw new Error(`Reroll action ${index + 1} cannot be applied.`);
      state = rerollDraftRound(state);
      continue;
    }
    if (action.type === "pick") {
      const candidate = state.currentRound?.candidates.find(
        (item) => item.playerSeasonId === action.playerSeasonId,
      );
      if (!candidate) throw new Error(`Pick action ${index + 1} is not in the current round.`);
      state = selectDraftPlayer(state, candidate.playerId);
      continue;
    }

    const sourcePlayer = state.selectedPlayers.find(
      (player) => player.slotId === action.sourceSlotId,
    );
    const targetPlayer = state.selectedPlayers.find(
      (player) => player.slotId === action.targetSlotId,
    );
    if (!sourcePlayer || !targetPlayer) {
      throw new Error(`Swap action ${index + 1} references an unfilled slot.`);
    }
    const swapped = swapDraftPlayerSlots(
      state,
      action.sourceSlotId,
      action.targetSlotId,
    );
    if (swapped === state) throw new Error(`Swap action ${index + 1} had no effect.`);
    state = swapped;
  }
  return state;
}

export function createDraftActionLog(target: FreeDraftState): DraftActionLog {
  // This also canonicalizes and rejects malformed in-memory states.
  encodeFreeDraftState(target);
  let replay = createFreeDraft(target.seed);
  const actions: DraftAction[] = [];
  let discardedIndex = 0;

  const replayNextReroll = () => {
    const expectedPoolId = target.discardedPoolIds[discardedIndex];
    if (!expectedPoolId || replay.currentRound?.poolId !== expectedPoolId) return false;
    actions.push({ type: "reroll" });
    replay = rerollDraftRound(replay);
    discardedIndex += 1;
    return true;
  };

  for (const selectedPlayer of target.selectedPlayers) {
    while (replayNextReroll()) {
      // A round may be rerolled twice before a player is selected.
    }
    const candidate = replay.currentRound?.candidates.find(
      (item) => item.playerSeasonId === selectedPlayer.playerSeasonId,
    );
    if (!candidate || replay.currentRound?.poolId !== selectedPlayer.poolId) {
      throw new Error("The draft cannot be reconstructed with the current engine and content.");
    }
    actions.push({ type: "pick", playerSeasonId: selectedPlayer.playerSeasonId });
    replay = selectDraftPlayer(replay, candidate.playerId);
  }
  while (replayNextReroll()) {
    // Preserve rerolls made in the currently open, incomplete round.
  }
  if (discardedIndex !== target.discardedPoolIds.length) {
    throw new Error("The saved reroll history cannot be reconstructed.");
  }

  for (const targetPlayer of target.selectedPlayers) {
    const replayPlayer = replay.selectedPlayers.find(
      (player) => player.playerId === targetPlayer.playerId,
    );
    if (!replayPlayer) throw new Error("The selected player history is incomplete.");
    if (replayPlayer.slotId === targetPlayer.slotId) continue;
    if (isGoalkeeperSlot(replayPlayer.slotId) || isGoalkeeperSlot(targetPlayer.slotId)) {
      throw new Error("The goalkeeper assignment cannot be reconstructed.");
    }
    actions.push({
      type: "swap",
      sourceSlotId: replayPlayer.slotId,
      targetSlotId: targetPlayer.slotId,
    });
    replay = swapDraftPlayerSlots(replay, replayPlayer.slotId, targetPlayer.slotId);
  }

  if (actions.length > MAX_DRAFT_ACTIONS) {
    throw new Error("The reconstructed action log is too long.");
  }
  if (encodeFreeDraftState(replay) !== encodeFreeDraftState(target)) {
    throw new Error("The reconstructed draft does not match the saved state.");
  }

  return {
    formatVersion: 1,
    engineVersion: ENGINE_VERSION,
    contentVersion: CONTENT_VERSION,
    mode: "free",
    seed: target.seed,
    actions,
  };
}
