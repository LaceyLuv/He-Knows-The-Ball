import type {
  DraftCandidate,
  DraftPool,
  ImportanceTier,
  PlayerPosition,
  PositionGroup,
} from "../game-types";

export const player = (
  playerId: string,
  name: string,
  nationality: string,
  teamSeasonId: string,
  positions: readonly [PlayerPosition, ...PlayerPosition[]],
  importance: ImportanceTier,
): DraftCandidate => ({
  playerId,
  playerSeasonId: `${playerId}:${teamSeasonId}`,
  name,
  nationality,
  teamSeasonId,
  positions,
  importance,
});

export const featuredTeamPool = (
  id: string,
  label: string,
  group: Exclude<PositionGroup, "GK">,
  teamSeasonId: string,
  candidates: readonly DraftCandidate[],
): DraftPool => ({
  id,
  label,
  group,
  teamSeasonId,
  source: "team-season",
  candidates,
});

export const featuredGoalkeeperPool = (
  id: string,
  label: string,
  candidates: readonly DraftCandidate[],
): DraftPool => ({
  id,
  label,
  group: "GK",
  teamSeasonId: null,
  source: "mixed-goalkeepers",
  candidates,
});
