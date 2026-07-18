import {
  DRAFT_POOL_BY_ID,
  DRAFT_SLOTS,
  MAX_REROLLS,
  TEAM_SEASON_BY_ID,
  type CandidateFour,
  type DraftCandidate,
  type DraftRound,
  type FreeDraftState,
  type PlayerPosition,
  type SelectedDraftPlayer,
} from "../../app/game-data.ts";

const PLAYER_POSITIONS = new Set<PlayerPosition>([
  "GK",
  "LB",
  "CB",
  "RB",
  "DM",
  "CM",
  "AM",
  "LW",
  "RW",
  "CF",
  "ST",
]);

const DRAFT_SLOT_IDS = DRAFT_SLOTS.map((slot) => slot.id);
const DRAFT_SLOT_ID_SET = new Set(DRAFT_SLOT_IDS);
const MAX_SEED_LENGTH = 128;

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireObject(value: unknown, label: string): JsonObject {
  if (!isObject(value)) throw new Error(`${label} must be an object.`);
  return value;
}

function requireString(value: unknown, label: string, maxLength = 256): string {
  if (typeof value !== "string") throw new Error(`${label} must be a string.`);
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) {
    throw new Error(`${label} must be between 1 and ${maxLength} characters.`);
  }
  return normalized;
}

function requireNullableString(value: unknown, label: string): string | null {
  if (value === null) return null;
  return requireString(value, label);
}

function requireInteger(
  value: unknown,
  label: string,
  minimum: number,
  maximum: number,
): number {
  if (!Number.isInteger(value) || (value as number) < minimum || (value as number) > maximum) {
    throw new Error(`${label} must be an integer from ${minimum} to ${maximum}.`);
  }
  return value as number;
}

function requireStringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value)) throw new Error(`${label} must be an array.`);
  const result = value.map((item, index) => requireString(item, `${label}[${index}]`));
  if (new Set(result).size !== result.length) {
    throw new Error(`${label} must not contain duplicates.`);
  }
  return result;
}

function assertExactSet(actual: readonly string[], expected: readonly string[], label: string) {
  if (
    actual.length !== expected.length ||
    actual.some((value) => !expected.includes(value))
  ) {
    throw new Error(`${label} does not match the expected draft slots.`);
  }
}

function validateCandidate(
  value: unknown,
  label: string,
  allowLegacyContent: boolean,
): DraftCandidate {
  const candidate = requireObject(value, label);
  const playerId = requireString(candidate.playerId, `${label}.playerId`);
  const teamSeasonId = requireString(candidate.teamSeasonId, `${label}.teamSeasonId`);
  const playerSeasonId = requireString(candidate.playerSeasonId, `${label}.playerSeasonId`);
  if (playerSeasonId !== `${playerId}:${teamSeasonId}`) {
    throw new Error(`${label}.playerSeasonId is inconsistent.`);
  }
  if (!allowLegacyContent && !TEAM_SEASON_BY_ID[teamSeasonId]) {
    throw new Error(`${label} references an unknown team season.`);
  }

  if (!Array.isArray(candidate.positions) || candidate.positions.length === 0) {
    throw new Error(`${label}.positions must not be empty.`);
  }
  const positions = candidate.positions.map((position, index) => {
    if (typeof position !== "string" || !PLAYER_POSITIONS.has(position as PlayerPosition)) {
      throw new Error(`${label}.positions[${index}] is invalid.`);
    }
    return position as PlayerPosition;
  }) as [PlayerPosition, ...PlayerPosition[]];

  const importance = requireInteger(candidate.importance, `${label}.importance`, 1, 4) as 1 | 2 | 3 | 4;
  return {
    playerId,
    playerSeasonId,
    name: requireString(candidate.name, `${label}.name`),
    nationality: requireString(candidate.nationality, `${label}.nationality`, 3),
    teamSeasonId,
    positions,
    importance,
  };
}

function validateSelectedPlayer(
  value: unknown,
  index: number,
  allowLegacyContent: boolean,
): SelectedDraftPlayer {
  const label = `selectedPlayers[${index}]`;
  const selected = requireObject(value, label);
  return {
    ...validateCandidate(selected, label, allowLegacyContent),
    slotId: requireString(selected.slotId, `${label}.slotId`),
    poolId: requireString(selected.poolId, `${label}.poolId`),
  };
}

function validateRound(
  value: unknown,
  selectedPlayerIds: readonly string[],
  slotOrder: readonly string[],
  slotIndex: number,
  allowLegacyContent: boolean,
): DraftRound {
  const round = requireObject(value, "currentRound");
  const slotValue = requireObject(round.slot, "currentRound.slot");
  const slotId = requireString(slotValue.id, "currentRound.slot.id");
  const slot = DRAFT_SLOTS.find((candidate) => candidate.id === slotId);
  if (!slot || slot.id !== slotOrder[slotIndex]) {
    throw new Error("currentRound points to the wrong draft slot.");
  }

  const candidatesValue = round.candidates;
  if (!Array.isArray(candidatesValue) || candidatesValue.length !== 4) {
    throw new Error("currentRound.candidates must contain four cards.");
  }
  const candidates = candidatesValue.map((candidate, index) =>
    validateCandidate(candidate, `currentRound.candidates[${index}]`, allowLegacyContent),
  );
  const candidateIds = candidates.map((candidate) => candidate.playerId);
  if (new Set(candidateIds).size !== candidateIds.length) {
    throw new Error("currentRound candidates must be unique.");
  }
  if (candidateIds.some((playerId) => selectedPlayerIds.includes(playerId))) {
    throw new Error("currentRound includes an already-selected player.");
  }

  const poolId = requireString(round.poolId, "currentRound.poolId");
  if (!allowLegacyContent && !DRAFT_POOL_BY_ID[poolId]) {
    throw new Error("currentRound references an unknown pool.");
  }
  const drawTier = round.drawTier;
  if (drawTier !== null && !["elite", "major", "cult"].includes(String(drawTier))) {
    throw new Error("currentRound.drawTier is invalid.");
  }

  return {
    roundNumber: requireInteger(
      round.roundNumber,
      "currentRound.roundNumber",
      slotIndex + 1,
      slotIndex + 1,
    ),
    slot,
    clubId: requireNullableString(round.clubId, "currentRound.clubId"),
    drawTier: drawTier as DraftRound["drawTier"],
    teamSeasonId: requireNullableString(round.teamSeasonId, "currentRound.teamSeasonId"),
    poolId,
    poolLabel: requireString(round.poolLabel, "currentRound.poolLabel"),
    candidates: candidates as unknown as CandidateFour,
  };
}

function clubIdsForPool(poolId: string): string[] {
  const pool = DRAFT_POOL_BY_ID[poolId];
  if (!pool) return [];
  if (pool.teamSeasonId) {
    const teamSeason = TEAM_SEASON_BY_ID[pool.teamSeasonId];
    return teamSeason ? [teamSeason.clubId] : [];
  }
  return [...new Set(
    pool.candidates.flatMap((candidate) => {
      const teamSeason = TEAM_SEASON_BY_ID[candidate.teamSeasonId];
      return teamSeason ? [teamSeason.clubId] : [];
    }),
  )];
}

function deriveUsedClubIds(state: JsonObject): string[] {
  const poolIds = [state.usedPoolIds, state.discardedPoolIds]
    .flatMap((value) => Array.isArray(value) ? value : [])
    .filter((value): value is string => typeof value === "string");
  const playerSeasonIds = Array.isArray(state.selectedPlayers)
    ? state.selectedPlayers.flatMap((value) => {
        if (!isObject(value) || typeof value.teamSeasonId !== "string") return [];
        const teamSeason = TEAM_SEASON_BY_ID[value.teamSeasonId];
        return teamSeason ? [teamSeason.clubId] : [];
      })
    : [];
  return [...new Set([...poolIds.flatMap(clubIdsForPool), ...playerSeasonIds])];
}

function upgradeRound(value: unknown): unknown {
  if (value === null || !isObject(value)) return value;
  const pool = typeof value.poolId === "string" ? DRAFT_POOL_BY_ID[value.poolId] : null;
  const teamSeasonId = pool?.teamSeasonId ?? null;
  const teamSeason = teamSeasonId ? TEAM_SEASON_BY_ID[teamSeasonId] : null;
  return {
    ...value,
    clubId: value.clubId ?? teamSeason?.clubId ?? null,
    drawTier: value.drawTier ?? teamSeason?.drawTier ?? null,
    teamSeasonId: value.teamSeasonId ?? teamSeasonId,
  };
}

export function migrateV1ToV2(value: unknown): JsonObject {
  const state = requireObject(value, "draft state");
  if (state.version !== 1) throw new Error("Expected a version 1 draft state.");
  return {
    ...state,
    version: 2,
    // Version 1 used the fixed formation order; randomizing here would move old picks.
    slotOrder: [...DRAFT_SLOT_IDS],
  };
}

export function migrateV2ToV3(value: unknown): JsonObject {
  const state = requireObject(value, "draft state");
  if (state.version !== 2) throw new Error("Expected a version 2 draft state.");
  return {
    ...state,
    version: 3,
    usedClubIds: deriveUsedClubIds(state),
    currentRound: upgradeRound(state.currentRound),
  };
}

function validateV3(value: unknown, allowLegacyContent: boolean): FreeDraftState {
  const state = requireObject(value, "draft state");
  if (state.version !== 3) throw new Error("Unsupported draft state version.");

  const seed = requireString(state.seed, "seed", MAX_SEED_LENGTH);
  const slotOrder = requireStringArray(state.slotOrder, "slotOrder");
  assertExactSet(slotOrder, DRAFT_SLOT_IDS, "slotOrder");
  const slotIndex = requireInteger(state.slotIndex, "slotIndex", 0, DRAFT_SLOTS.length);

  if (!Array.isArray(state.selectedPlayers)) {
    throw new Error("selectedPlayers must be an array.");
  }
  const selectedPlayers = state.selectedPlayers.map((player, index) =>
    validateSelectedPlayer(player, index, allowLegacyContent),
  );
  if (selectedPlayers.length !== slotIndex) {
    throw new Error("selectedPlayers length must equal slotIndex.");
  }
  const selectedPlayerIds = requireStringArray(state.selectedPlayerIds, "selectedPlayerIds");
  if (
    selectedPlayerIds.length !== selectedPlayers.length ||
    selectedPlayerIds.some((playerId, index) => playerId !== selectedPlayers[index].playerId)
  ) {
    throw new Error("selectedPlayerIds must match the pick order.");
  }
  const selectedSlotIds = selectedPlayers.map((player) => player.slotId);
  if (selectedSlotIds.some((slotId) => !DRAFT_SLOT_ID_SET.has(slotId))) {
    throw new Error("A selected player references an unknown slot.");
  }
  if (new Set(selectedSlotIds).size !== selectedSlotIds.length) {
    throw new Error("Selected players must occupy unique slots.");
  }
  assertExactSet(selectedSlotIds, slotOrder.slice(0, slotIndex), "filled slots");

  const usedClubIds = requireStringArray(state.usedClubIds, "usedClubIds");
  const usedPoolIds = requireStringArray(state.usedPoolIds, "usedPoolIds");
  const discardedPoolIds = requireStringArray(state.discardedPoolIds, "discardedPoolIds");
  if (usedPoolIds.length !== slotIndex) {
    throw new Error("usedPoolIds length must equal slotIndex.");
  }
  if (usedPoolIds.some((poolId, index) => selectedPlayers[index]?.poolId !== poolId)) {
    throw new Error("usedPoolIds must match the selected player pick order.");
  }
  if (usedPoolIds.some((poolId) => discardedPoolIds.includes(poolId))) {
    throw new Error("Used and discarded pools must not overlap.");
  }
  if (
    !allowLegacyContent &&
    [...usedPoolIds, ...discardedPoolIds].some((poolId) => !DRAFT_POOL_BY_ID[poolId])
  ) {
    throw new Error("The draft references an unknown pool.");
  }

  const rerollsUsed = requireInteger(state.rerollsUsed, "rerollsUsed", 0, MAX_REROLLS);
  const rerollsRemaining = requireInteger(
    state.rerollsRemaining,
    "rerollsRemaining",
    0,
    MAX_REROLLS,
  );
  if (
    rerollsUsed !== discardedPoolIds.length ||
    rerollsRemaining !== MAX_REROLLS - rerollsUsed
  ) {
    throw new Error("Reroll counters are inconsistent.");
  }

  if (typeof state.completed !== "boolean") throw new Error("completed must be boolean.");
  const completed = state.completed;
  if (completed !== (slotIndex === DRAFT_SLOTS.length)) {
    throw new Error("completed is inconsistent with slotIndex.");
  }
  const currentRound = completed
    ? state.currentRound === null
      ? null
      : (() => { throw new Error("A completed draft cannot have a current round."); })()
    : validateRound(
        state.currentRound,
        selectedPlayerIds,
        slotOrder,
        slotIndex,
        allowLegacyContent,
      );

  return {
    version: 3,
    seed,
    slotOrder,
    slotIndex,
    selectedPlayers,
    selectedPlayerIds,
    usedClubIds,
    usedPoolIds,
    discardedPoolIds,
    rerollsUsed,
    rerollsRemaining,
    currentRound,
    completed,
  };
}

export function migrateFreeDraftState(value: unknown): FreeDraftState {
  const state = requireObject(value, "draft state");
  const sourceVersion = state.version;
  if (sourceVersion === 1) {
    return validateV3(migrateV2ToV3(migrateV1ToV2(state)), true);
  }
  if (sourceVersion === 2) {
    return validateV3(migrateV2ToV3(state), true);
  }
  if (sourceVersion === 3) {
    return validateV3(state, false);
  }
  throw new Error("Unsupported draft state version.");
}
