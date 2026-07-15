export type PositionGroup = "GK" | "DEF" | "MID" | "FWD";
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
  club: string;
  shortClub: string;
  season: string;
  league: string;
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
  candidates: CandidateFour;
}

export interface DraftRound {
  roundNumber: number;
  slot: DraftSlot;
  poolId: string;
  poolLabel: string;
  candidates: CandidateFour;
}

export interface SelectedDraftPlayer extends DraftCandidate {
  slotId: string;
  poolId: string;
}

export interface FreeDraftState {
  version: 1;
  seed: string;
  slotIndex: number;
  selectedPlayers: readonly SelectedDraftPlayer[];
  selectedPlayerIds: readonly string[];
  usedPoolIds: readonly string[];
  discardedPoolIds: readonly string[];
  rerollsUsed: number;
  rerollsRemaining: number;
  currentRound: DraftRound | null;
  completed: boolean;
}

export const POSITION_GROUP_COUNTS: Readonly<Record<PositionGroup, number>> = {
  GK: 1,
  DEF: 4,
  MID: 3,
  FWD: 3,
};

export const MAX_REROLLS = 2;

export const DRAFT_SLOTS: readonly DraftSlot[] = [
  { id: "gk", label: "골키퍼", group: "GK", x: 50, y: 88 },
  { id: "lb", label: "왼쪽 수비수", group: "DEF", x: 14, y: 65 },
  { id: "lcb", label: "왼쪽 센터백", group: "DEF", x: 38, y: 71 },
  { id: "rcb", label: "오른쪽 센터백", group: "DEF", x: 62, y: 71 },
  { id: "rb", label: "오른쪽 수비수", group: "DEF", x: 86, y: 65 },
  { id: "lcm", label: "왼쪽 미드필더", group: "MID", x: 25, y: 43 },
  { id: "cm", label: "중앙 미드필더", group: "MID", x: 50, y: 50 },
  { id: "rcm", label: "오른쪽 미드필더", group: "MID", x: 75, y: 43 },
  { id: "lw", label: "왼쪽 공격수", group: "FWD", x: 20, y: 18 },
  { id: "st", label: "중앙 공격수", group: "FWD", x: 50, y: 11 },
  { id: "rw", label: "오른쪽 공격수", group: "FWD", x: 80, y: 18 },
] as const;

export const TEAM_SEASONS: readonly TeamSeason[] = [
  { id: "man-utd-2007-08", club: "맨체스터 유나이티드", shortClub: "맨유", season: "2007-08", league: "프리미어리그", colors: ["#DA291C", "#FBE122"] },
  { id: "chelsea-2004-05", club: "첼시", shortClub: "첼시", season: "2004-05", league: "프리미어리그", colors: ["#034694", "#FFFFFF"] },
  { id: "inter-2009-10", club: "인터 밀란", shortClub: "인테르", season: "2009-10", league: "세리에 A", colors: ["#00529F", "#000000"] },
  { id: "bayern-2012-13", club: "바이에른 뮌헨", shortClub: "바이에른", season: "2012-13", league: "분데스리가", colors: ["#DC052D", "#FFFFFF"] },
  { id: "atletico-2013-14", club: "아틀레티코 마드리드", shortClub: "아틀레티코", season: "2013-14", league: "라리가", colors: ["#CB3524", "#272E61"] },
  { id: "juventus-2016-17", club: "유벤투스", shortClub: "유벤투스", season: "2016-17", league: "세리에 A", colors: ["#111111", "#FFFFFF"] },
  { id: "liverpool-2019-20", club: "리버풀", shortClub: "리버풀", season: "2019-20", league: "프리미어리그", colors: ["#C8102E", "#F6EB61"] },
  { id: "milan-2002-03", club: "AC 밀란", shortClub: "밀란", season: "2002-03", league: "세리에 A", colors: ["#FB090B", "#111111"] },
  { id: "real-madrid-2016-17", club: "레알 마드리드", shortClub: "레알", season: "2016-17", league: "라리가", colors: ["#FFFFFF", "#FEBE10"] },
  { id: "barcelona-2010-11", club: "FC 바르셀로나", shortClub: "바르셀로나", season: "2010-11", league: "라리가", colors: ["#A50044", "#004D98"] },
  { id: "arsenal-2003-04", club: "아스널", shortClub: "아스널", season: "2003-04", league: "프리미어리그", colors: ["#DB0007", "#FFFFFF"] },
  { id: "man-city-2022-23", club: "맨체스터 시티", shortClub: "맨시티", season: "2022-23", league: "프리미어리그", colors: ["#6CABDD", "#FFFFFF"] },
  { id: "ajax-2018-19", club: "아약스", shortClub: "아약스", season: "2018-19", league: "에레디비시", colors: ["#D2122E", "#FFFFFF"] },
  { id: "napoli-2022-23", club: "나폴리", shortClub: "나폴리", season: "2022-23", league: "세리에 A", colors: ["#12A0D7", "#FFFFFF"] },
] as const;

const p = (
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

const mixedGoalkeepers = (
  id: string,
  label: string,
  candidates: CandidateFour,
): DraftPool => ({ id, label, group: "GK", teamSeasonId: null, source: "mixed-goalkeepers", candidates });

const teamPool = (
  id: string,
  label: string,
  group: Exclude<PositionGroup, "GK">,
  teamSeasonId: string,
  candidates: CandidateFour,
): DraftPool => ({ id, label, group, teamSeasonId, source: "team-season", candidates });

export const DRAFT_POOLS: readonly DraftPool[] = [
  {
    id: "gk-legends-a",
    label: "챔피언 골키퍼 A",
    group: "GK",
    teamSeasonId: null,
    source: "mixed-goalkeepers",
    candidates: [
      p("edwin-van-der-sar", "에드윈 반데르사르", "NED", "man-utd-2007-08", ["GK"], 4),
      p("petr-cech", "페트르 체흐", "CZE", "chelsea-2004-05", ["GK"], 4),
      p("julio-cesar", "줄리우 세자르", "BRA", "inter-2009-10", ["GK"], 4),
      p("manuel-neuer", "마누엘 노이어", "GER", "bayern-2012-13", ["GK"], 4),
    ],
  },
  mixedGoalkeepers("gk-legends-b", "챔피언 골키퍼 B", [
    p("jan-oblak", "얀 오블락", "SVN", "atletico-2013-14", ["GK"], 4),
    p("gianluigi-buffon", "잔루이지 부폰", "ITA", "juventus-2016-17", ["GK"], 4),
    p("alisson-becker", "알리송 베케르", "BRA", "liverpool-2019-20", ["GK"], 4),
    p("dida", "지다", "BRA", "milan-2002-03", ["GK"], 3),
  ]),
  mixedGoalkeepers("gk-legends-c", "챔피언 골키퍼 C", [
    p("keylor-navas", "케일러 나바스", "CRC", "real-madrid-2016-17", ["GK"], 4),
    p("victor-valdes", "빅토르 발데스", "ESP", "barcelona-2010-11", ["GK"], 3),
    p("jens-lehmann", "옌스 레만", "GER", "arsenal-2003-04", ["GK"], 3),
    p("ederson", "에데르송", "BRA", "man-city-2022-23", ["GK"], 4),
  ]),

  teamPool("def-chelsea-2004-05", "2004-05 첼시 수비", "DEF", "chelsea-2004-05", [
    p("john-terry", "존 테리", "ENG", "chelsea-2004-05", ["CB"], 4),
    p("ricardo-carvalho", "히카르두 카르발류", "POR", "chelsea-2004-05", ["CB"], 4),
    p("william-gallas", "윌리암 갈라스", "FRA", "chelsea-2004-05", ["CB", "LB"], 3),
    p("paulo-ferreira", "파울루 페헤이라", "POR", "chelsea-2004-05", ["RB", "LB"], 3),
  ]),
  teamPool("def-inter-2009-10", "2009-10 인터 밀란 수비", "DEF", "inter-2009-10", [
    p("maicon", "마이콘", "BRA", "inter-2009-10", ["RB"], 4),
    p("lucio", "루시우", "BRA", "inter-2009-10", ["CB"], 4),
    p("walter-samuel", "왈테르 사무엘", "ARG", "inter-2009-10", ["CB"], 3),
    p("cristian-chivu", "크리스티안 키부", "ROU", "inter-2009-10", ["CB", "LB"], 3),
  ]),
  teamPool("def-atletico-2013-14", "2013-14 아틀레티코 수비", "DEF", "atletico-2013-14", [
    p("diego-godin", "디에고 고딘", "URU", "atletico-2013-14", ["CB"], 4),
    p("miranda", "미란다", "BRA", "atletico-2013-14", ["CB"], 3),
    p("juanfran", "후안프란", "ESP", "atletico-2013-14", ["RB"], 3),
    p("filipe-luis", "필리페 루이스", "BRA", "atletico-2013-14", ["LB"], 3),
  ]),
  teamPool("def-juventus-2016-17", "2016-17 유벤투스 수비", "DEF", "juventus-2016-17", [
    p("leonardo-bonucci", "레오나르도 보누치", "ITA", "juventus-2016-17", ["CB"], 4),
    p("giorgio-chiellini", "조르조 키엘리니", "ITA", "juventus-2016-17", ["CB"], 4),
    p("andrea-barzagli", "안드레아 바르찰리", "ITA", "juventus-2016-17", ["CB"], 3),
    p("dani-alves", "다니 아우베스", "BRA", "juventus-2016-17", ["RB"], 4),
  ]),
  teamPool("def-liverpool-2019-20", "2019-20 리버풀 수비", "DEF", "liverpool-2019-20", [
    p("virgil-van-dijk", "버질 반다이크", "NED", "liverpool-2019-20", ["CB"], 4),
    p("trent-alexander-arnold", "트렌트 알렉산더아놀드", "ENG", "liverpool-2019-20", ["RB"], 4),
    p("andrew-robertson", "앤디 로버트슨", "SCO", "liverpool-2019-20", ["LB"], 4),
    p("joe-gomez", "조 고메즈", "ENG", "liverpool-2019-20", ["CB", "RB"], 3),
  ]),
  teamPool("def-milan-2002-03", "2002-03 AC 밀란 수비", "DEF", "milan-2002-03", [
    p("paolo-maldini", "파올로 말디니", "ITA", "milan-2002-03", ["LB", "CB"], 4),
    p("alessandro-nesta", "알레산드로 네스타", "ITA", "milan-2002-03", ["CB"], 4),
    p("alessandro-costacurta", "알레산드로 코스타쿠르타", "ITA", "milan-2002-03", ["CB", "RB"], 3),
    p("kakhaber-kaladze", "카하 칼라제", "GEO", "milan-2002-03", ["LB", "CB"], 3),
  ]),

  teamPool("mid-barcelona-2010-11", "2010-11 바르셀로나 중원", "MID", "barcelona-2010-11", [
    p("xavi", "사비", "ESP", "barcelona-2010-11", ["CM"], 4),
    p("andres-iniesta", "안드레스 이니에스타", "ESP", "barcelona-2010-11", ["CM", "AM"], 4),
    p("sergio-busquets", "세르히오 부스케츠", "ESP", "barcelona-2010-11", ["DM"], 4),
    p("javier-mascherano", "하비에르 마스체라노", "ARG", "barcelona-2010-11", ["DM", "CM"], 3),
  ]),
  teamPool("mid-real-2016-17", "2016-17 레알 마드리드 중원", "MID", "real-madrid-2016-17", [
    p("luka-modric", "루카 모드리치", "CRO", "real-madrid-2016-17", ["CM"], 4),
    p("toni-kroos", "토니 크로스", "GER", "real-madrid-2016-17", ["CM"], 4),
    p("casemiro", "카세미루", "BRA", "real-madrid-2016-17", ["DM"], 4),
    p("isco", "이스코", "ESP", "real-madrid-2016-17", ["AM", "CM"], 3),
  ]),
  teamPool("mid-bayern-2012-13", "2012-13 바이에른 중원", "MID", "bayern-2012-13", [
    p("bastian-schweinsteiger", "바스티안 슈바인슈타이거", "GER", "bayern-2012-13", ["CM", "DM"], 4),
    p("javi-martinez", "하비 마르티네스", "ESP", "bayern-2012-13", ["DM", "CM"], 3),
    p("luiz-gustavo", "루이스 구스타부", "BRA", "bayern-2012-13", ["DM"], 3),
    p("thomas-muller", "토마스 뮐러", "GER", "bayern-2012-13", ["AM"], 4),
  ]),
  teamPool("mid-arsenal-2003-04", "2003-04 아스널 중원", "MID", "arsenal-2003-04", [
    p("patrick-vieira", "파트리크 비에이라", "FRA", "arsenal-2003-04", ["CM", "DM"], 4),
    p("gilberto-silva", "지우베르투 시우바", "BRA", "arsenal-2003-04", ["DM"], 3),
    p("robert-pires", "로베르 피레스", "FRA", "arsenal-2003-04", ["CM", "AM"], 4),
    p("freddie-ljungberg", "프레디 융베리", "SWE", "arsenal-2003-04", ["CM", "AM"], 3),
  ]),
  teamPool("mid-man-city-2022-23", "2022-23 맨체스터 시티 중원", "MID", "man-city-2022-23", [
    p("kevin-de-bruyne", "케빈 더브라위너", "BEL", "man-city-2022-23", ["AM", "CM"], 4),
    p("rodri", "로드리", "ESP", "man-city-2022-23", ["DM"], 4),
    p("ilkay-gundogan", "일카이 귄도안", "GER", "man-city-2022-23", ["CM", "AM"], 4),
    p("bernardo-silva", "베르나르두 실바", "POR", "man-city-2022-23", ["AM", "CM"], 4),
  ]),

  teamPool("fwd-man-utd-2007-08", "2007-08 맨체스터 유나이티드 공격", "FWD", "man-utd-2007-08", [
    p("cristiano-ronaldo", "크리스티아누 호날두", "POR", "man-utd-2007-08", ["RW", "LW"], 4),
    p("wayne-rooney", "웨인 루니", "ENG", "man-utd-2007-08", ["CF", "ST"], 4),
    p("carlos-tevez", "카를로스 테베스", "ARG", "man-utd-2007-08", ["ST", "CF"], 4),
    p("louis-saha", "루이 사아", "FRA", "man-utd-2007-08", ["ST"], 2),
  ]),
  teamPool("fwd-barcelona-2010-11", "2010-11 바르셀로나 공격", "FWD", "barcelona-2010-11", [
    p("lionel-messi", "리오넬 메시", "ARG", "barcelona-2010-11", ["CF", "RW"], 4),
    p("david-villa", "다비드 비야", "ESP", "barcelona-2010-11", ["LW", "ST"], 4),
    p("pedro-rodriguez", "페드로 로드리게스", "ESP", "barcelona-2010-11", ["RW", "LW"], 3),
    p("bojan-krkic", "보얀 크르키치", "ESP", "barcelona-2010-11", ["ST", "LW"], 2),
  ]),
  teamPool("fwd-inter-2009-10", "2009-10 인터 밀란 공격", "FWD", "inter-2009-10", [
    p("samuel-etoo", "사뮈엘 에토", "CMR", "inter-2009-10", ["RW", "ST"], 4),
    p("diego-milito", "디에고 밀리토", "ARG", "inter-2009-10", ["ST"], 4),
    p("goran-pandev", "고란 판데프", "MKD", "inter-2009-10", ["LW", "CF"], 3),
    p("mario-balotelli", "마리오 발로텔리", "ITA", "inter-2009-10", ["ST"], 2),
  ]),
  teamPool("fwd-liverpool-2019-20", "2019-20 리버풀 공격", "FWD", "liverpool-2019-20", [
    p("mohamed-salah", "모하메드 살라", "EGY", "liverpool-2019-20", ["RW"], 4),
    p("sadio-mane", "사디오 마네", "SEN", "liverpool-2019-20", ["LW"], 4),
    p("roberto-firmino", "호베르투 피르미누", "BRA", "liverpool-2019-20", ["CF", "ST"], 4),
    p("divock-origi", "디보크 오리기", "BEL", "liverpool-2019-20", ["ST", "LW"], 2),
  ]),
  teamPool("fwd-napoli-2022-23", "2022-23 나폴리 공격", "FWD", "napoli-2022-23", [
    p("victor-osimhen", "빅터 오시멘", "NGA", "napoli-2022-23", ["ST"], 4),
    p("khvicha-kvaratskhelia", "흐비차 크바라츠헬리아", "GEO", "napoli-2022-23", ["LW"], 4),
    p("matteo-politano", "마테오 폴리타노", "ITA", "napoli-2022-23", ["RW"], 3),
    p("hirving-lozano", "이르빙 로사노", "MEX", "napoli-2022-23", ["RW", "LW"], 3),
  ]),
] as const;

export const TEAM_SEASON_BY_ID: Readonly<Record<string, TeamSeason>> =
  Object.fromEntries(TEAM_SEASONS.map((teamSeason) => [teamSeason.id, teamSeason]));

export const DRAFT_POOL_BY_ID: Readonly<Record<string, DraftPool>> =
  Object.fromEntries(DRAFT_POOLS.map((pool) => [pool.id, pool]));

/** Stable 32-bit hash; intentionally uses no browser/server-only APIs. */
export function hashSeed(seed: string | number): number {
  const value = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed: string | number): () => number {
  let value = hashSeed(seed);
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string | number): T[] {
  const shuffled = [...items];
  const random = createSeededRandom(seed);
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function isDuplicatePlayer(
  selectedPlayerIds: readonly string[],
  playerId: string,
): boolean {
  return selectedPlayerIds.includes(playerId);
}

function asCandidateFour(candidates: DraftCandidate[]): CandidateFour {
  if (candidates.length !== 4) throw new Error("A draft round must contain exactly four candidates.");
  return candidates as unknown as CandidateFour;
}

function makeRound(state: Omit<FreeDraftState, "currentRound">): DraftRound {
  const slot = DRAFT_SLOTS[state.slotIndex];
  if (!slot) throw new Error("The draft is already complete.");

  const unavailablePools = new Set([...state.usedPoolIds, ...state.discardedPoolIds]);
  const eligiblePools = DRAFT_POOLS.filter(
    (pool) =>
      pool.group === slot.group &&
      !unavailablePools.has(pool.id) &&
      pool.candidates.every(
        (candidate) => !isDuplicatePlayer(state.selectedPlayerIds, candidate.playerId),
      ),
  );
  if (eligiblePools.length === 0) {
    throw new Error(`No eligible ${slot.group} candidate pool remains.`);
  }

  const stateKey = [
    state.seed,
    slot.id,
    state.rerollsUsed,
    state.selectedPlayerIds.join(","),
    [...unavailablePools].sort().join(","),
  ].join("|");
  const selectedPool = seededShuffle(eligiblePools, `${stateKey}|pool`)[0];
  const candidates = asCandidateFour(
    seededShuffle(selectedPool.candidates, `${stateKey}|candidates|${selectedPool.id}`),
  );

  return {
    roundNumber: state.slotIndex + 1,
    slot,
    poolId: selectedPool.id,
    poolLabel: selectedPool.label,
    candidates,
  };
}

export function createFreeDraft(seed: string | number): FreeDraftState {
  const normalizedSeed = String(seed).trim();
  if (!normalizedSeed) throw new Error("A non-empty draft seed is required.");

  const base: Omit<FreeDraftState, "currentRound"> = {
    version: 1,
    seed: normalizedSeed,
    slotIndex: 0,
    selectedPlayers: [],
    selectedPlayerIds: [],
    usedPoolIds: [],
    discardedPoolIds: [],
    rerollsUsed: 0,
    rerollsRemaining: MAX_REROLLS,
    completed: false,
  };
  return { ...base, currentRound: makeRound(base) };
}

export function selectDraftPlayer(
  state: FreeDraftState,
  playerId: string,
): FreeDraftState {
  if (!state.currentRound || state.completed) throw new Error("There is no active draft round.");
  if (isDuplicatePlayer(state.selectedPlayerIds, playerId)) {
    throw new Error("The same player cannot be selected twice.");
  }

  const candidate = state.currentRound.candidates.find((item) => item.playerId === playerId);
  if (!candidate) throw new Error("The player is not a candidate in the current round.");

  const selectedPlayer: SelectedDraftPlayer = {
    ...candidate,
    slotId: state.currentRound.slot.id,
    poolId: state.currentRound.poolId,
  };
  const nextSlotIndex = state.slotIndex + 1;
  const completed = nextSlotIndex >= DRAFT_SLOTS.length;
  const nextBase: Omit<FreeDraftState, "currentRound"> = {
    ...state,
    slotIndex: nextSlotIndex,
    selectedPlayers: [...state.selectedPlayers, selectedPlayer],
    selectedPlayerIds: [...state.selectedPlayerIds, candidate.playerId],
    usedPoolIds: [...state.usedPoolIds, state.currentRound.poolId],
    completed,
  };
  return {
    ...nextBase,
    currentRound: completed ? null : makeRound(nextBase),
  };
}

export function swapDraftPlayerSlots(
  state: FreeDraftState,
  sourceSlotId: string,
  targetSlotId: string,
): FreeDraftState {
  if (!DRAFT_SLOTS.some((slot) => slot.id === sourceSlotId)) {
    throw new Error(`Unknown source draft slot: ${sourceSlotId}.`);
  }
  if (!DRAFT_SLOTS.some((slot) => slot.id === targetSlotId)) {
    throw new Error(`Unknown target draft slot: ${targetSlotId}.`);
  }

  const sourcePlayer = state.selectedPlayers.find(
    (player) => player.slotId === sourceSlotId,
  );
  if (!sourcePlayer) {
    throw new Error(`Source draft slot is unfilled: ${sourceSlotId}.`);
  }

  const targetPlayer = state.selectedPlayers.find(
    (player) => player.slotId === targetSlotId,
  );
  if (!targetPlayer) {
    throw new Error(`Target draft slot is unfilled: ${targetSlotId}.`);
  }

  if (sourceSlotId === targetSlotId) return state;

  return {
    ...state,
    selectedPlayers: state.selectedPlayers.map((player) => {
      if (player.playerId === sourcePlayer.playerId) {
        return { ...player, slotId: targetSlotId };
      }
      if (player.playerId === targetPlayer.playerId) {
        return { ...player, slotId: sourceSlotId };
      }
      return player;
    }),
  };
}

export function canReroll(state: FreeDraftState): boolean {
  return !state.completed && state.currentRound !== null && state.rerollsRemaining > 0;
}

export function rerollDraftRound(state: FreeDraftState): FreeDraftState {
  if (!canReroll(state) || !state.currentRound) {
    throw new Error("No rerolls remain for this draft.");
  }

  const nextBase: Omit<FreeDraftState, "currentRound"> = {
    ...state,
    discardedPoolIds: [...state.discardedPoolIds, state.currentRound.poolId],
    rerollsUsed: state.rerollsUsed + 1,
    rerollsRemaining: state.rerollsRemaining - 1,
  };
  return { ...nextBase, currentRound: makeRound(nextBase) };
}
