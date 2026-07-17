export type PositionGroup = "GK" | "DEF" | "MID" | "FWD";
export type DrawTier = "elite" | "major" | "cult";
export type ImportanceTier = 1 | 2 | 3 | 4;
export type PlayerPosition =
  | "GK"
  | "LB"
  | "CB"
  | "RB"
  | "DM"
  | "CM"
  | "AM"
  | "LW"
  | "RW"
  | "CF"
  | "ST";

export type SeasonRegion =
  | "england"
  | "spain"
  | "italy"
  | "germany"
  | "france"
  | "netherlands-portugal"
  | "other-europe";

export interface DraftSlot {
  id: string;
  label: string;
  group: PositionGroup;
  /** Percentage coordinates for a top-down pitch. */
  x: number;
  y: number;
}

export interface TeamSeason {
  id: string;
  clubId: string;
  club: string;
  shortClub: string;
  season: string;
  league: string;
  region: SeasonRegion;
  achievement: string;
  core: boolean;
  drawTier: DrawTier;
  colors: readonly [primary: string, secondary: string];
}

export interface DraftCandidate {
  playerId: string;
  playerSeasonId: string;
  name: string;
  nationality: string;
  teamSeasonId: string;
  positions: readonly [PlayerPosition, ...PlayerPosition[]];
  /** Internal only: 4 star, 3 starter, 2 rotation, 1 limited. */
  importance: ImportanceTier;
}

export type CandidateFour = readonly [
  DraftCandidate,
  DraftCandidate,
  DraftCandidate,
  DraftCandidate,
];

export interface DraftPool {
  id: string;
  label: string;
  group: PositionGroup;
  /** null is reserved for mixed-team goalkeeper rounds. */
  teamSeasonId: string | null;
  source: "team-season" | "mixed-goalkeepers";
  candidates: readonly DraftCandidate[];
}

export interface DraftRound {
  roundNumber: number;
  slot: DraftSlot;
  clubId: string | null;
  drawTier: DrawTier | null;
  teamSeasonId: string | null;
  poolId: string;
  poolLabel: string;
  candidates: CandidateFour;
}

export interface SelectedDraftPlayer extends DraftCandidate {
  slotId: string;
  poolId: string;
}

export interface FreeDraftState {
  version: 3;
  seed: string;
  slotOrder: readonly string[];
  slotIndex: number;
  selectedPlayers: readonly SelectedDraftPlayer[];
  selectedPlayerIds: readonly string[];
  usedClubIds: readonly string[];
  usedPoolIds: readonly string[];
  discardedPoolIds: readonly string[];
  rerollsUsed: number;
  rerollsRemaining: number;
  currentRound: DraftRound | null;
  completed: boolean;
}
