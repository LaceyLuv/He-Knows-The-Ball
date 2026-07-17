import type {
  CandidateFour,
  DraftCandidate,
  DraftPool,
  DraftRound,
  DraftSlot,
  DrawTier,
  FreeDraftState,
  ImportanceTier,
  PlayerPosition,
  PositionGroup,
  SelectedDraftPlayer,
  TeamSeason,
} from "./game-types";
import { ALL_TEAM_SEASONS } from "./season-catalog.ts";
import { ENGLAND_SPAIN_FEATURED_POOLS } from "./featured-pools/england-spain.ts";
import { FRANCE_NETHERLANDS_PORTUGAL_FEATURED_POOLS } from "./featured-pools/france-netherlands-portugal.ts";
import { ITALY_GERMANY_FEATURED_POOLS } from "./featured-pools/italy-germany.ts";
import { OTHER_EUROPE_FEATURED_POOLS } from "./featured-pools/other-europe.ts";
import { REQUESTED_ENGLAND_SEASON_POOLS } from "./featured-pools/requested-seasons-england.ts";
import { REQUESTED_SPAIN_SEASON_POOLS } from "./featured-pools/requested-seasons-spain.ts";
import { REQUESTED_CONTINENT_SEASON_POOLS } from "./featured-pools/requested-seasons-continent.ts";

export type {
  CandidateFour,
  DraftCandidate,
  DraftPool,
  DraftRound,
  DraftSlot,
  DrawTier,
  FreeDraftState,
  ImportanceTier,
  PlayerPosition,
  PositionGroup,
  SeasonRegion,
  SelectedDraftPlayer,
  TeamSeason,
} from "./game-types";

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

export const TEAM_SEASONS: readonly TeamSeason[] = ALL_TEAM_SEASONS;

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
  candidates: readonly DraftCandidate[],
): DraftPool => ({ id, label, group: "GK", teamSeasonId: null, source: "mixed-goalkeepers", candidates });

const teamPool = (
  id: string,
  label: string,
  group: Exclude<PositionGroup, "GK">,
  teamSeasonId: string,
  candidates: readonly DraftCandidate[],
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
      p("tomasz-kuszczak", "토마시 쿠슈차크", "POL", "man-utd-2007-08", ["GK"], 2),
      p("carlo-cudicini", "카를로 쿠디치니", "ITA", "chelsea-2004-05", ["GK"], 2),
      p("francesco-toldo", "프란체스코 톨도", "ITA", "inter-2009-10", ["GK"], 1),
      p("tom-starke", "톰 슈타르케", "GER", "bayern-2012-13", ["GK"], 1),
    ],
  },
  mixedGoalkeepers("gk-legends-b", "챔피언 골키퍼 B", [
    p("thibaut-courtois", "티보 쿠르투아", "BEL", "atletico-2013-14", ["GK"], 4),
    p("gianluigi-buffon", "잔루이지 부폰", "ITA", "juventus-2016-17", ["GK"], 4),
    p("alisson-becker", "알리송 베케르", "BRA", "liverpool-2019-20", ["GK"], 4),
    p("dida", "지다", "BRA", "milan-2002-03", ["GK"], 3),
    p("daniel-aranzubia", "다니엘 아란수비아", "ESP", "atletico-2013-14", ["GK"], 1),
    p("neto-murara", "네투", "BRA", "juventus-2016-17", ["GK"], 2),
    p("adrian-san-miguel", "아드리안", "ESP", "liverpool-2019-20", ["GK"], 2),
    p("christian-abbiati", "크리스티안 아비아티", "ITA", "milan-2002-03", ["GK"], 2),
  ]),
  mixedGoalkeepers("gk-legends-c", "챔피언 골키퍼 C", [
    p("keylor-navas", "케일러 나바스", "CRC", "real-madrid-2016-17", ["GK"], 4),
    p("victor-valdes", "빅토르 발데스", "ESP", "barcelona-2010-11", ["GK"], 3),
    p("jens-lehmann", "옌스 레만", "GER", "arsenal-2003-04", ["GK"], 3),
    p("ederson", "에데르송", "BRA", "man-city-2022-23", ["GK"], 4),
    p("kiko-casilla", "키코 카시야", "ESP", "real-madrid-2016-17", ["GK"], 2),
    p("jose-manuel-pinto", "호세 마누엘 핀토", "ESP", "barcelona-2010-11", ["GK"], 2),
    p("graham-stack", "그레이엄 스택", "IRL", "arsenal-2003-04", ["GK"], 1),
    p("stefan-ortega-moreno", "슈테판 오르테가", "GER", "man-city-2022-23", ["GK"], 2),
  ]),

  teamPool("def-chelsea-2004-05", "2004-05 첼시 수비", "DEF", "chelsea-2004-05", [
    p("john-terry", "존 테리", "ENG", "chelsea-2004-05", ["CB"], 4),
    p("ricardo-carvalho", "히카르두 카르발류", "POR", "chelsea-2004-05", ["CB"], 4),
    p("william-gallas", "윌리암 갈라스", "FRA", "chelsea-2004-05", ["CB", "LB"], 3),
    p("paulo-ferreira", "파울루 페헤이라", "POR", "chelsea-2004-05", ["RB", "LB"], 3),
    p("wayne-bridge", "웨인 브리지", "ENG", "chelsea-2004-05", ["LB"], 2),
    p("glen-johnson", "글렌 존슨", "ENG", "chelsea-2004-05", ["RB"], 2),
    p("robert-huth", "로베르트 후트", "GER", "chelsea-2004-05", ["CB"], 1),
    p("celestine-babayaro", "셀레스틴 바바야로", "NGA", "chelsea-2004-05", ["LB"], 1),
  ]),
  teamPool("def-inter-2009-10", "2009-10 인터 밀란 수비", "DEF", "inter-2009-10", [
    p("maicon", "마이콘", "BRA", "inter-2009-10", ["RB"], 4),
    p("lucio", "루시우", "BRA", "inter-2009-10", ["CB"], 4),
    p("walter-samuel", "왈테르 사무엘", "ARG", "inter-2009-10", ["CB"], 3),
    p("cristian-chivu", "크리스티안 키부", "ROU", "inter-2009-10", ["CB", "LB"], 3),
    p("ivan-cordoba", "이반 코르도바", "COL", "inter-2009-10", ["CB", "RB"], 2),
    p("marco-materazzi", "마르코 마테라치", "ITA", "inter-2009-10", ["CB"], 2),
    p("davide-santon", "다비데 산톤", "ITA", "inter-2009-10", ["RB", "LB"], 2),
    p("giulio-donati", "줄리오 도나티", "ITA", "inter-2009-10", ["RB"], 1),
  ]),
  teamPool("def-atletico-2013-14", "2013-14 아틀레티코 수비", "DEF", "atletico-2013-14", [
    p("diego-godin", "디에고 고딘", "URU", "atletico-2013-14", ["CB"], 4),
    p("miranda", "미란다", "BRA", "atletico-2013-14", ["CB"], 3),
    p("juanfran", "후안프란", "ESP", "atletico-2013-14", ["RB"], 3),
    p("filipe-luis", "필리페 루이스", "BRA", "atletico-2013-14", ["LB"], 3),
    p("toby-alderweireld", "토비 알데르베이럴트", "BEL", "atletico-2013-14", ["CB", "RB"], 2),
    p("emiliano-insua", "에밀리아노 인수아", "ARG", "atletico-2013-14", ["LB"], 1),
    p("javier-manquillo", "하비에르 만키요", "ESP", "atletico-2013-14", ["RB"], 1),
    p("jose-maria-gimenez", "호세 마리아 히메네스", "URU", "atletico-2013-14", ["CB"], 1),
  ]),
  teamPool("def-juventus-2016-17", "2016-17 유벤투스 수비", "DEF", "juventus-2016-17", [
    p("leonardo-bonucci", "레오나르도 보누치", "ITA", "juventus-2016-17", ["CB"], 4),
    p("giorgio-chiellini", "조르조 키엘리니", "ITA", "juventus-2016-17", ["CB"], 4),
    p("andrea-barzagli", "안드레아 바르찰리", "ITA", "juventus-2016-17", ["CB"], 3),
    p("dani-alves", "다니 아우베스", "BRA", "juventus-2016-17", ["RB"], 4),
    p("medhi-benatia", "메디 베나티아", "MAR", "juventus-2016-17", ["CB"], 2),
    p("daniele-rugani", "다니엘레 루가니", "ITA", "juventus-2016-17", ["CB"], 2),
    p("stephan-lichtsteiner", "슈테판 리히트슈타이너", "SUI", "juventus-2016-17", ["RB"], 2),
    p("patrice-evra", "파트리스 에브라", "FRA", "juventus-2016-17", ["LB"], 1),
  ]),
  teamPool("def-liverpool-2019-20", "2019-20 리버풀 수비", "DEF", "liverpool-2019-20", [
    p("virgil-van-dijk", "버질 반다이크", "NED", "liverpool-2019-20", ["CB"], 4),
    p("trent-alexander-arnold", "트렌트 알렉산더아놀드", "ENG", "liverpool-2019-20", ["RB"], 4),
    p("andrew-robertson", "앤디 로버트슨", "SCO", "liverpool-2019-20", ["LB"], 4),
    p("joe-gomez", "조 고메즈", "ENG", "liverpool-2019-20", ["CB", "RB"], 3),
    p("joel-matip", "조엘 마팁", "CMR", "liverpool-2019-20", ["CB"], 2),
    p("dejan-lovren", "데얀 로브렌", "CRO", "liverpool-2019-20", ["CB"], 2),
    p("neco-williams", "네코 윌리엄스", "WAL", "liverpool-2019-20", ["RB"], 1),
    p("yasser-larouci", "야세르 라루치", "ALG", "liverpool-2019-20", ["LB"], 1),
  ]),
  teamPool("def-milan-2002-03", "2002-03 AC 밀란 수비", "DEF", "milan-2002-03", [
    p("paolo-maldini", "파올로 말디니", "ITA", "milan-2002-03", ["LB", "CB"], 4),
    p("alessandro-nesta", "알레산드로 네스타", "ITA", "milan-2002-03", ["CB"], 4),
    p("alessandro-costacurta", "알레산드로 코스타쿠르타", "ITA", "milan-2002-03", ["CB", "RB"], 3),
    p("kakhaber-kaladze", "카하 칼라제", "GEO", "milan-2002-03", ["LB", "CB"], 3),
    p("dario-simic", "다리오 시미치", "CRO", "milan-2002-03", ["RB", "CB"], 2),
    p("martin-laursen", "마르틴 라우르센", "DEN", "milan-2002-03", ["CB"], 2),
    p("roque-junior", "호키 주니오르", "BRA", "milan-2002-03", ["CB"], 1),
    p("thomas-helveg", "토마스 헬베그", "DEN", "milan-2002-03", ["RB", "CB"], 1),
  ]),

  teamPool("mid-barcelona-2010-11", "2010-11 바르셀로나 중원", "MID", "barcelona-2010-11", [
    p("xavi", "사비", "ESP", "barcelona-2010-11", ["CM"], 4),
    p("andres-iniesta", "안드레스 이니에스타", "ESP", "barcelona-2010-11", ["CM", "AM"], 4),
    p("sergio-busquets", "세르히오 부스케츠", "ESP", "barcelona-2010-11", ["DM"], 4),
    p("javier-mascherano", "하비에르 마스체라노", "ARG", "barcelona-2010-11", ["DM", "CM"], 3),
    p("seydou-keita", "세이두 케이타", "MLI", "barcelona-2010-11", ["CM", "DM"], 3),
    p("thiago-alcantara", "티아고 알칸타라", "ESP", "barcelona-2010-11", ["CM", "AM"], 2),
    p("jonathan-dos-santos", "조나탄 도스 산토스", "MEX", "barcelona-2010-11", ["CM", "DM"], 1),
    p("oriol-romeu", "오리올 로메우", "ESP", "barcelona-2010-11", ["DM", "CM"], 1),
  ]),
  teamPool("mid-real-2016-17", "2016-17 레알 마드리드 중원", "MID", "real-madrid-2016-17", [
    p("luka-modric", "루카 모드리치", "CRO", "real-madrid-2016-17", ["CM"], 4),
    p("toni-kroos", "토니 크로스", "GER", "real-madrid-2016-17", ["CM"], 4),
    p("casemiro", "카세미루", "BRA", "real-madrid-2016-17", ["DM"], 4),
    p("isco", "이스코", "ESP", "real-madrid-2016-17", ["AM", "CM"], 3),
    p("mateo-kovacic", "마테오 코바치치", "CRO", "real-madrid-2016-17", ["CM", "AM"], 2),
    p("james-rodriguez", "하메스 로드리게스", "COL", "real-madrid-2016-17", ["AM", "RW"], 3),
    p("marco-asensio", "마르코 아센시오", "ESP", "real-madrid-2016-17", ["LW", "RW", "AM"], 2),
    p("lucas-vazquez", "루카스 바스케스", "ESP", "real-madrid-2016-17", ["RW", "RB"], 2),
  ]),
  teamPool("mid-bayern-2012-13", "2012-13 바이에른 중원", "MID", "bayern-2012-13", [
    p("bastian-schweinsteiger", "바스티안 슈바인슈타이거", "GER", "bayern-2012-13", ["CM", "DM"], 4),
    p("javi-martinez", "하비 마르티네스", "ESP", "bayern-2012-13", ["DM", "CM"], 3),
    p("luiz-gustavo", "루이스 구스타부", "BRA", "bayern-2012-13", ["DM"], 3),
    p("thomas-muller", "토마스 뮐러", "GER", "bayern-2012-13", ["AM"], 4),
    p("anatoliy-tymoshchuk", "아나톨리 티모슈크", "UKR", "bayern-2012-13", ["DM", "CM"], 2),
    p("emre-can", "엠레 잔", "GER", "bayern-2012-13", ["DM", "CM", "CB"], 1),
    p("pierre-emile-hojbjerg", "피에르에밀 호이비에르", "DEN", "bayern-2012-13", ["CM", "DM"], 1),
    p("mitchell-weiser", "미첼 바이저", "GER", "bayern-2012-13", ["RW", "RB"], 1),
  ]),
  teamPool("mid-arsenal-2003-04", "2003-04 아스널 중원", "MID", "arsenal-2003-04", [
    p("patrick-vieira", "파트리크 비에이라", "FRA", "arsenal-2003-04", ["CM", "DM"], 4),
    p("gilberto-silva", "지우베르투 시우바", "BRA", "arsenal-2003-04", ["DM"], 3),
    p("robert-pires", "로베르 피레스", "FRA", "arsenal-2003-04", ["CM", "AM"], 4),
    p("freddie-ljungberg", "프레디 융베리", "SWE", "arsenal-2003-04", ["CM", "AM"], 3),
    p("edu-gaspar", "에두 가스파르", "BRA", "arsenal-2003-04", ["CM", "DM"], 2),
    p("ray-parlour", "레이 팔러", "ENG", "arsenal-2003-04", ["CM", "RW"], 2),
    p("cesc-fabregas", "세스크 파브레가스", "ESP", "arsenal-2003-04", ["CM", "AM"], 1),
    p("david-bentley", "데이비드 벤틀리", "ENG", "arsenal-2003-04", ["RW", "AM"], 1),
  ]),
  teamPool("mid-man-city-2022-23", "2022-23 맨체스터 시티 중원", "MID", "man-city-2022-23", [
    p("kevin-de-bruyne", "케빈 더브라위너", "BEL", "man-city-2022-23", ["AM", "CM"], 4),
    p("rodri", "로드리", "ESP", "man-city-2022-23", ["DM"], 4),
    p("ilkay-gundogan", "일카이 귄도안", "GER", "man-city-2022-23", ["CM", "AM"], 4),
    p("bernardo-silva", "베르나르두 실바", "POR", "man-city-2022-23", ["AM", "CM"], 4),
    p("kalvin-phillips", "칼빈 필립스", "ENG", "man-city-2022-23", ["DM", "CM"], 1),
    p("cole-palmer", "콜 파머", "ENG", "man-city-2022-23", ["AM", "RW"], 1),
    p("maximo-perrone", "막시모 페로네", "ARG", "man-city-2022-23", ["DM", "CM"], 1),
    p("riyad-mahrez", "리야드 마레즈", "ALG", "man-city-2022-23", ["RW"], 3),
  ]),

  teamPool("fwd-man-utd-2007-08", "2007-08 맨체스터 유나이티드 공격", "FWD", "man-utd-2007-08", [
    p("cristiano-ronaldo", "크리스티아누 호날두", "POR", "man-utd-2007-08", ["RW", "LW"], 4),
    p("wayne-rooney", "웨인 루니", "ENG", "man-utd-2007-08", ["CF", "ST"], 4),
    p("carlos-tevez", "카를로스 테베스", "ARG", "man-utd-2007-08", ["ST", "CF"], 4),
    p("louis-saha", "루이 사아", "FRA", "man-utd-2007-08", ["ST"], 2),
    p("nani", "나니", "POR", "man-utd-2007-08", ["LW", "RW"], 2),
    p("ryan-giggs", "라이언 긱스", "WAL", "man-utd-2007-08", ["LW", "AM"], 3),
    p("park-ji-sung", "박지성", "KOR", "man-utd-2007-08", ["LW", "RW", "AM"], 2),
    p("chris-eagles", "크리스 이글스", "ENG", "man-utd-2007-08", ["RW", "LW"], 1),
  ]),
  teamPool("fwd-barcelona-2010-11", "2010-11 바르셀로나 공격", "FWD", "barcelona-2010-11", [
    p("lionel-messi", "리오넬 메시", "ARG", "barcelona-2010-11", ["CF", "RW"], 4),
    p("david-villa", "다비드 비야", "ESP", "barcelona-2010-11", ["LW", "ST"], 4),
    p("pedro-rodriguez", "페드로 로드리게스", "ESP", "barcelona-2010-11", ["RW", "LW"], 3),
    p("bojan-krkic", "보얀 크르키치", "ESP", "barcelona-2010-11", ["ST", "LW"], 2),
    p("ibrahim-afellay", "이브라힘 아펠라이", "NED", "barcelona-2010-11", ["LW", "RW", "AM"], 2),
    p("jeffren-suarez", "헤프렌 수아레스", "VEN", "barcelona-2010-11", ["RW", "LW"], 1),
    p("nolito", "놀리토", "ESP", "barcelona-2010-11", ["LW", "ST"], 1),
    p("adriano-correia", "아드리아누 코헤이아", "BRA", "barcelona-2010-11", ["LW", "LB", "RB"], 2),
  ]),
  teamPool("fwd-inter-2009-10", "2009-10 인터 밀란 공격", "FWD", "inter-2009-10", [
    p("samuel-etoo", "사뮈엘 에토", "CMR", "inter-2009-10", ["RW", "ST"], 4),
    p("diego-milito", "디에고 밀리토", "ARG", "inter-2009-10", ["ST"], 4),
    p("goran-pandev", "고란 판데프", "MKD", "inter-2009-10", ["LW", "CF"], 3),
    p("mario-balotelli", "마리오 발로텔리", "ITA", "inter-2009-10", ["ST"], 2),
    p("ricardo-quaresma", "히카르두 콰레스마", "POR", "inter-2009-10", ["RW", "LW"], 1),
    p("marko-arnautovic", "마르코 아르나우토비치", "AUT", "inter-2009-10", ["ST", "RW", "CF"], 1),
    p("amantino-mancini", "아만티누 만시니", "BRA", "inter-2009-10", ["LW", "RW"], 1),
    p("david-suazo", "다비드 수아소", "HON", "inter-2009-10", ["ST"], 1),
  ]),
  teamPool("fwd-liverpool-2019-20", "2019-20 리버풀 공격", "FWD", "liverpool-2019-20", [
    p("mohamed-salah", "모하메드 살라", "EGY", "liverpool-2019-20", ["RW"], 4),
    p("sadio-mane", "사디오 마네", "SEN", "liverpool-2019-20", ["LW"], 4),
    p("roberto-firmino", "호베르투 피르미누", "BRA", "liverpool-2019-20", ["CF", "ST"], 4),
    p("divock-origi", "디보크 오리기", "BEL", "liverpool-2019-20", ["ST", "LW"], 2),
    p("takumi-minamino", "미나미노 다쿠미", "JPN", "liverpool-2019-20", ["AM", "LW", "CF"], 2),
    p("xherdan-shaqiri", "제르단 샤키리", "SUI", "liverpool-2019-20", ["RW", "AM", "LW"], 2),
    p("harvey-elliott", "하비 엘리엇", "ENG", "liverpool-2019-20", ["RW", "AM"], 1),
    p("rhian-brewster", "리안 브루스터", "ENG", "liverpool-2019-20", ["ST"], 1),
  ]),
  teamPool("fwd-napoli-2022-23", "2022-23 나폴리 공격", "FWD", "napoli-2022-23", [
    p("victor-osimhen", "빅터 오시멘", "NGA", "napoli-2022-23", ["ST"], 4),
    p("khvicha-kvaratskhelia", "흐비차 크바라츠헬리아", "GEO", "napoli-2022-23", ["LW"], 4),
    p("matteo-politano", "마테오 폴리타노", "ITA", "napoli-2022-23", ["RW"], 3),
    p("hirving-lozano", "이르빙 로사노", "MEX", "napoli-2022-23", ["RW", "LW"], 3),
    p("giacomo-raspadori", "자코모 라스파도리", "ITA", "napoli-2022-23", ["CF", "ST", "AM"], 2),
    p("giovanni-simeone", "조반니 시메오네", "ARG", "napoli-2022-23", ["ST"], 2),
    p("alessio-zerbin", "알레시오 제르빈", "ITA", "napoli-2022-23", ["LW", "RW"], 1),
    p("gianluca-gaetano", "잔루카 가에타노", "ITA", "napoli-2022-23", ["AM", "CM"], 1),
  ]),
  ...ENGLAND_SPAIN_FEATURED_POOLS,
  ...FRANCE_NETHERLANDS_PORTUGAL_FEATURED_POOLS,
  ...ITALY_GERMANY_FEATURED_POOLS,
  ...OTHER_EUROPE_FEATURED_POOLS,
  ...REQUESTED_ENGLAND_SEASON_POOLS,
  ...REQUESTED_SPAIN_SEASON_POOLS,
  ...REQUESTED_CONTINENT_SEASON_POOLS,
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

export function createDraftSlotOrder(seed: string | number): string[] {
  const normalizedSeed = String(seed).trim();
  if (!normalizedSeed) throw new Error("A non-empty draft seed is required.");
  return seededShuffle(
    DRAFT_SLOTS.map((slot) => slot.id),
    `${normalizedSeed}|slot-order`,
  );
}

export function isDuplicatePlayer(
  selectedPlayerIds: readonly string[],
  playerId: string,
): boolean {
  return selectedPlayerIds.includes(playerId);
}

export function isGoalkeeperSlot(slotId: string): boolean {
  return DRAFT_SLOTS.some((slot) => slot.id === slotId && slot.group === "GK");
}

export const CORE_CANDIDATE_CHANCE = 0.35;

export const DRAW_TIER_WEIGHTS: Readonly<Record<DrawTier, number>> = {
  elite: 0.55,
  major: 0.30,
  cult: 0.15,
};

export const SUPPORTING_CANDIDATE_WEIGHTS: Readonly<
  Record<1 | 2 | 3, number>
> = {
  1: 3,
  2: 3,
  3: 1,
};

function eligibleUniqueCandidates(
  candidates: readonly DraftCandidate[],
  selectedPlayerIds: readonly string[],
): DraftCandidate[] {
  const selectedIds = new Set(selectedPlayerIds);
  const seenIds = new Set<string>();
  return candidates.filter((candidate) => {
    if (selectedIds.has(candidate.playerId) || seenIds.has(candidate.playerId)) return false;
    seenIds.add(candidate.playerId);
    return true;
  });
}

function supportingCandidateWeight(candidate: DraftCandidate): number {
  if (candidate.importance === 4) {
    throw new Error("Core candidates are not part of the supporting-player draw.");
  }
  return SUPPORTING_CANDIDATE_WEIGHTS[candidate.importance];
}

function takeWeightedCandidate(
  candidates: DraftCandidate[],
  random: () => number,
): DraftCandidate {
  const totalWeight = candidates.reduce(
    (sum, candidate) => sum + supportingCandidateWeight(candidate),
    0,
  );
  let threshold = random() * totalWeight;

  for (let index = 0; index < candidates.length; index += 1) {
    threshold -= supportingCandidateWeight(candidates[index]);
    if (threshold < 0) {
      return candidates.splice(index, 1)[0];
    }
  }

  return candidates.splice(candidates.length - 1, 1)[0];
}

function asCandidateFour(candidates: readonly DraftCandidate[]): CandidateFour {
  if (candidates.length !== 4) throw new Error("A draft round must contain exactly four candidates.");
  return candidates as unknown as CandidateFour;
}

export function drawWeightedCandidates(
  candidates: readonly DraftCandidate[],
  selectedPlayerIds: readonly string[],
  seed: string | number,
): CandidateFour {
  const eligibleCandidates = eligibleUniqueCandidates(candidates, selectedPlayerIds);
  const coreCandidates = eligibleCandidates.filter((candidate) => candidate.importance === 4);
  const supportingCandidates = eligibleCandidates.filter(
    (candidate) => candidate.importance !== 4,
  );

  if (supportingCandidates.length < 4) {
    throw new Error(
      `Weighted candidate draw requires at least four eligible supporting candidates; found ${supportingCandidates.length} after exclusions.`,
    );
  }

  const random = createSeededRandom(`${seed}|weighted-candidates`);
  const drawnCandidates: DraftCandidate[] = [];
  if (coreCandidates.length > 0 && random() < CORE_CANDIDATE_CHANCE) {
    drawnCandidates.push(
      coreCandidates[Math.floor(random() * coreCandidates.length)],
    );
  }

  const remainingSupportingCandidates = [...supportingCandidates];
  while (drawnCandidates.length < 4) {
    drawnCandidates.push(
      takeWeightedCandidate(remainingSupportingCandidates, random),
    );
  }

  return asCandidateFour(
    seededShuffle(drawnCandidates, `${seed}|weighted-candidate-order`),
  );
}

function draftPoolTeamSeason(pool: DraftPool): TeamSeason | null {
  return pool.teamSeasonId ? TEAM_SEASON_BY_ID[pool.teamSeasonId] ?? null : null;
}

function pickSeeded<T>(items: readonly T[], random: () => number): T {
  if (items.length === 0) throw new Error("Cannot draw from an empty collection.");
  return items[Math.floor(random() * items.length)];
}

function pickDrawTier(
  tiers: readonly DrawTier[],
  random: () => number,
): DrawTier {
  const totalWeight = tiers.reduce((sum, tier) => sum + DRAW_TIER_WEIGHTS[tier], 0);
  let threshold = random() * totalWeight;
  for (const tier of tiers) {
    threshold -= DRAW_TIER_WEIGHTS[tier];
    if (threshold < 0) return tier;
  }
  return tiers[tiers.length - 1];
}

/**
 * Draw hierarchy: position -> fixed tier share -> club -> season -> pool.
 * Pool count can therefore never increase a club's or tier's probability.
 */
export function drawClubWeightedPool(
  group: PositionGroup,
  selectedPlayerIds: readonly string[],
  unavailablePoolIds: readonly string[],
  usedClubIds: readonly string[],
  seed: string | number,
): DraftPool {
  const unavailablePools = new Set(unavailablePoolIds);
  const usedClubs = new Set(usedClubIds);
  const eligiblePools = DRAFT_POOLS.filter(
    (pool) =>
      pool.group === group &&
      !unavailablePools.has(pool.id) &&
      eligibleUniqueCandidates(pool.candidates, selectedPlayerIds).filter(
        (candidate) => candidate.importance !== 4,
      ).length >= 4,
  );
  const eligibleTeamPools = eligiblePools.filter((pool) => {
    const teamSeason = draftPoolTeamSeason(pool);
    return teamSeason !== null && !usedClubs.has(teamSeason.clubId);
  });

  // Goalkeeper rounds currently use explicitly mixed-team pools. They remain a
  // deterministic fallback until club-season goalkeeper rosters are available.
  if (eligibleTeamPools.length === 0) {
    const mixedPools = eligiblePools.filter((pool) => pool.source === "mixed-goalkeepers");
    if (mixedPools.length === 0) {
      throw new Error(`No eligible ${group} candidate pool remains.`);
    }
    return pickSeeded(
      [...mixedPools].sort((left, right) => left.id.localeCompare(right.id)),
      createSeededRandom(`${seed}|mixed-pool`),
    );
  }

  const poolsByTier = Map.groupBy(
    eligibleTeamPools,
    (pool) => draftPoolTeamSeason(pool)!.drawTier,
  );
  const availableTiers = (["elite", "major", "cult"] as const).filter(
    (tier) => (poolsByTier.get(tier)?.length ?? 0) > 0,
  );
  const random = createSeededRandom(`${seed}|club-weighted-pool`);
  const selectedTier = pickDrawTier(availableTiers, random);
  const poolsByClub = Map.groupBy(
    poolsByTier.get(selectedTier)!,
    (pool) => draftPoolTeamSeason(pool)!.clubId,
  );
  const selectedClubId = pickSeeded([...poolsByClub.keys()].sort(), random);
  const poolsBySeason = Map.groupBy(
    poolsByClub.get(selectedClubId)!,
    (pool) => pool.teamSeasonId!,
  );
  const selectedSeasonId = pickSeeded([...poolsBySeason.keys()].sort(), random);
  return pickSeeded(
    [...poolsBySeason.get(selectedSeasonId)!].sort((left, right) => left.id.localeCompare(right.id)),
    random,
  );
}

function makeRound(state: Omit<FreeDraftState, "currentRound">): DraftRound {
  const slotId = state.slotOrder[state.slotIndex];
  if (!slotId) throw new Error("The draft is already complete.");
  const slot = DRAFT_SLOTS.find((candidateSlot) => candidateSlot.id === slotId);
  if (!slot) throw new Error(`Draft slot order contains an unknown slot: ${slotId}.`);

  const unavailablePools = new Set([...state.usedPoolIds, ...state.discardedPoolIds]);
  const stateKey = [
    state.seed,
    slot.id,
    state.rerollsUsed,
    state.slotOrder.join(","),
    state.selectedPlayerIds.join(","),
    [...state.usedClubIds].sort().join(","),
    [...unavailablePools].sort().join(","),
  ].join("|");
  const selectedPool = drawClubWeightedPool(
    slot.group,
    state.selectedPlayerIds,
    [...unavailablePools],
    state.usedClubIds,
    `${stateKey}|pool`,
  );
  const selectedTeamSeason = draftPoolTeamSeason(selectedPool);
  const candidates = drawWeightedCandidates(
    selectedPool.candidates,
    state.selectedPlayerIds,
    `${stateKey}|candidates|${selectedPool.id}`,
  );

  return {
    roundNumber: state.slotIndex + 1,
    slot,
    clubId: selectedTeamSeason?.clubId ?? null,
    drawTier: selectedTeamSeason?.drawTier ?? null,
    teamSeasonId: selectedPool.teamSeasonId,
    poolId: selectedPool.id,
    poolLabel: selectedPool.label,
    candidates,
  };
}

function clubIdsShownInRound(round: DraftRound): string[] {
  if (round.clubId) return [round.clubId];
  return [...new Set(
    round.candidates.flatMap((candidate) => {
      const teamSeason = TEAM_SEASON_BY_ID[candidate.teamSeasonId];
      return teamSeason ? [teamSeason.clubId] : [];
    }),
  )];
}

function appendUnique(values: readonly string[], additions: readonly string[]): string[] {
  return [...new Set([...values, ...additions])];
}

export function createFreeDraft(seed: string | number): FreeDraftState {
  const normalizedSeed = String(seed).trim();
  if (!normalizedSeed) throw new Error("A non-empty draft seed is required.");

  const base: Omit<FreeDraftState, "currentRound"> = {
    version: 3,
    seed: normalizedSeed,
    slotOrder: createDraftSlotOrder(normalizedSeed),
    slotIndex: 0,
    selectedPlayers: [],
    selectedPlayerIds: [],
    usedClubIds: [],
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
    usedClubIds: appendUnique(
      state.usedClubIds,
      clubIdsShownInRound(state.currentRound),
    ),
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
  if (isGoalkeeperSlot(sourceSlotId) || isGoalkeeperSlot(targetSlotId)) return state;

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
    usedClubIds: appendUnique(
      state.usedClubIds,
      clubIdsShownInRound(state.currentRound),
    ),
    discardedPoolIds: [...state.discardedPoolIds, state.currentRound.poolId],
    rerollsUsed: state.rerollsUsed + 1,
    rerollsRemaining: state.rerollsRemaining - 1,
  };
  return { ...nextBase, currentRound: makeRound(nextBase) };
}
