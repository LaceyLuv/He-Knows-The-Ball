import type { DrawTier, SeasonRegion, TeamSeason } from "./game-types";

export const ELITE_CLUB_IDS = [
  "real-madrid",
  "barcelona",
  "man-utd",
  "liverpool",
  "milan",
  "inter",
  "juventus",
  "bayern",
] as const;

export const MAJOR_CLUB_IDS = [
  "arsenal",
  "chelsea",
  "man-city",
  "tottenham",
  "atletico",
  "napoli",
  "roma",
  "dortmund",
  "psg",
  "marseille",
  "ajax",
  "benfica",
  "porto",
  "celtic",
  "leverkusen",
] as const;

const ELITE_CLUB_ID_SET = new Set<string>(ELITE_CLUB_IDS);
const MAJOR_CLUB_ID_SET = new Set<string>(MAJOR_CLUB_IDS);

export const drawTierForClub = (clubId: string): DrawTier => {
  if (ELITE_CLUB_ID_SET.has(clubId)) return "elite";
  if (MAJOR_CLUB_ID_SET.has(clubId)) return "major";
  return "cult";
};

type SeasonDefinition = {
  season: string;
  achievement: string;
  core?: boolean;
  club?: string;
  shortClub?: string;
  colors?: TeamSeason["colors"];
};

type ClubDefinition = {
  slug: string;
  club: string;
  shortClub: string;
  league: string;
  region: SeasonRegion;
  colors: TeamSeason["colors"];
};

const s = (
  season: string,
  achievement: string,
  core = false,
  overrides: Omit<SeasonDefinition, "season" | "achievement" | "core"> = {},
): SeasonDefinition => ({ season, achievement, core, ...overrides });

const clubSeasons = (
  club: ClubDefinition,
  seasons: readonly SeasonDefinition[],
): TeamSeason[] => seasons.map((entry) => ({
  id: `${club.slug}-${entry.season}`,
  clubId: club.slug,
  club: entry.club ?? club.club,
  shortClub: entry.shortClub ?? club.shortClub,
  season: entry.season,
  league: club.league,
  region: club.region,
  achievement: entry.achievement,
  core: entry.core ?? false,
  drawTier: drawTierForClub(club.slug),
  colors: entry.colors ?? club.colors,
}));

export const REQUESTED_TEAM_SEASONS: readonly TeamSeason[] = [
  ...clubSeasons(
    { slug: "man-utd", club: "맨체스터 유나이티드", shortClub: "맨유", league: "프리미어리그", region: "england", colors: ["#DA291C", "#FBE122"] },
    [
      s("1967-68", "유러피언컵 우승"),
      s("1998-99", "트레블", true),
      s("2002-03", "프리미어리그 우승"),
      s("2006-07", "프리미어리그 우승"),
      s("2007-08", "리그·챔피언스리그 우승"),
      s("2010-11", "프리미어리그 우승·챔피언스리그 준우승"),
      s("2012-13", "퍼거슨 마지막 리그 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "man-city", club: "맨체스터 시티", shortClub: "맨시티", league: "프리미어리그", region: "england", colors: ["#6CABDD", "#FFFFFF"] },
    [
      s("2011-12", "극적인 첫 프리미어리그 우승"),
      s("2013-14", "프리미어리그·리그컵 우승"),
      s("2017-18", "승점 100점"),
      s("2018-19", "잉글랜드 국내 트레블"),
      s("2020-21", "프리미어리그 우승·챔피언스리그 준우승"),
      s("2021-22", "프리미어리그 우승"),
      s("2022-23", "트레블", true),
      s("2023-24", "프리미어리그 4연패"),
    ],
  ),
  ...clubSeasons(
    { slug: "liverpool", club: "리버풀", shortClub: "리버풀", league: "프리미어리그", region: "england", colors: ["#C8102E", "#F6EB61"] },
    [
      s("1976-77", "첫 유러피언컵 우승"),
      s("1983-84", "리그·유러피언컵·리그컵 우승"),
      s("2000-01", "리그컵·FA컵·UEFA컵 우승"),
      s("2004-05", "이스탄불 챔피언스리그 우승", true),
      s("2008-09", "프리미어리그 준우승"),
      s("2018-19", "챔피언스리그 우승"),
      s("2019-20", "프리미어리그 우승"),
      s("2021-22", "FA컵·리그컵 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "arsenal", club: "아스널", shortClub: "아스널", league: "프리미어리그", region: "england", colors: ["#DB0007", "#FFFFFF"] },
    [
      s("1997-98", "국내 더블"),
      s("2001-02", "국내 더블"),
      s("2003-04", "무패 리그 우승", true),
      s("2005-06", "챔피언스리그 준우승"),
      s("2007-08", "프리미어리그 우승 경쟁"),
      s("2013-14", "FA컵 우승"),
      s("2022-23", "프리미어리그 준우승"),
      s("2023-24", "프리미어리그 준우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "chelsea", club: "첼시", shortClub: "첼시", league: "프리미어리그", region: "england", colors: ["#034694", "#FFFFFF"] },
    [
      s("2004-05", "최소 실점 리그 우승", true),
      s("2005-06", "프리미어리그 2연패"),
      s("2009-10", "국내 더블"),
      s("2011-12", "첫 챔피언스리그 우승"),
      s("2014-15", "프리미어리그·리그컵 우승"),
      s("2016-17", "프리미어리그 우승"),
      s("2020-21", "챔피언스리그 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "tottenham", club: "토트넘 홋스퍼", shortClub: "토트넘", league: "프리미어리그", region: "england", colors: ["#132257", "#FFFFFF"] },
    [
      s("1960-61", "국내 더블"),
      s("1983-84", "UEFA컵 우승"),
      s("2018-19", "챔피언스리그 준우승"),
      s("2024-25", "유로파리그 우승", true),
    ],
  ),
  ...clubSeasons(
    { slug: "newcastle", club: "뉴캐슬 유나이티드", shortClub: "뉴캐슬", league: "프리미어리그", region: "england", colors: ["#241F20", "#FFFFFF"] },
    [s("1995-96", "엔터테이너스 리그 준우승", true), s("2002-03", "리그 3위·챔피언스리그 진출"), s("2022-23", "리그 4위·리그컵 준우승")],
  ),
  ...clubSeasons(
    { slug: "aston-villa", club: "애스턴 빌라", shortClub: "빌라", league: "프리미어리그", region: "england", colors: ["#670E36", "#95BFE5"] },
    [s("1980-81", "잉글랜드 리그 우승"), s("1981-82", "유러피언컵 우승", true), s("2023-24", "리그 4위·챔피언스리그 복귀")],
  ),
  ...clubSeasons(
    { slug: "everton", club: "에버턴", shortClub: "에버턴", league: "프리미어리그", region: "england", colors: ["#003399", "#FFFFFF"] },
    [s("1969-70", "리그 우승"), s("1984-85", "리그·컵위너스컵 우승", true), s("1986-87", "리그 우승")],
  ),
  ...clubSeasons(
    { slug: "west-ham", club: "웨스트햄 유나이티드", shortClub: "웨스트햄", league: "프리미어리그", region: "england", colors: ["#7A263A", "#1BB1E7"] },
    [s("1964-65", "컵위너스컵 우승"), s("1979-80", "FA컵 우승"), s("2022-23", "콘퍼런스리그 우승", true)],
  ),
  ...clubSeasons(
    { slug: "leeds", club: "리즈 유나이티드", shortClub: "리즈", league: "프리미어리그", region: "england", colors: ["#1D428A", "#FFCD00"] },
    [
      s("1968-69", "리그 우승"),
      s("1973-74", "리그 우승"),
      s("1991-92", "마지막 잉글랜드 1부리그 우승", true),
      s("2000-01", "챔피언스리그 4강"),
    ],
  ),
  ...clubSeasons(
    { slug: "leicester", club: "레스터 시티", shortClub: "레스터", league: "프리미어리그", region: "england", colors: ["#003090", "#FDBE11"] },
    [s("2015-16", "프리미어리그 기적의 우승", true), s("2016-17", "챔피언스리그 8강"), s("2020-21", "FA컵 우승")],
  ),

  ...clubSeasons(
    { slug: "real-madrid", club: "레알 마드리드", shortClub: "레알", league: "라리가", region: "spain", colors: ["#FFFFFF", "#FEBE10"] },
    [
      s("1955-56", "초대 유러피언컵 우승"),
      s("2001-02", "지단 발리 챔피언스리그 우승"),
      s("2011-12", "승점 100점 라리가 우승"),
      s("2013-14", "라 데시마·코파 델 레이 우승"),
      s("2016-17", "라리가·챔피언스리그 우승", true),
      s("2021-22", "라리가·챔피언스리그 우승"),
      s("2023-24", "라리가·챔피언스리그 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "barcelona", club: "FC 바르셀로나", shortClub: "바르셀로나", league: "라리가", region: "spain", colors: ["#A50044", "#004D98"] },
    [
      s("1991-92", "첫 유러피언컵 우승"),
      s("2005-06", "라리가·챔피언스리그 우승"),
      s("2008-09", "트레블", true),
      s("2010-11", "라리가·챔피언스리그 우승"),
      s("2014-15", "트레블"),
      s("2018-19", "라리가 우승"),
      s("2022-23", "라리가 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "atletico", club: "아틀레티코 마드리드", shortClub: "아틀레티코", league: "라리가", region: "spain", colors: ["#CB3524", "#272E61"] },
    [
      s("1995-96", "국내 더블"),
      s("2009-10", "유로파리그 우승"),
      s("2011-12", "유로파리그 우승"),
      s("2013-14", "라리가 우승·챔피언스리그 준우승", true),
      s("2015-16", "챔피언스리그 준우승"),
      s("2017-18", "유로파리그 우승"),
      s("2020-21", "라리가 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "valencia", club: "발렌시아", shortClub: "발렌시아", league: "라리가", region: "spain", colors: ["#F9A01B", "#000000"] },
    [s("1999-2000", "챔피언스리그 준우승"), s("2001-02", "라리가 우승"), s("2003-04", "라리가·UEFA컵 우승", true)],
  ),
  ...clubSeasons(
    { slug: "sevilla", club: "세비야", shortClub: "세비야", league: "라리가", region: "spain", colors: ["#D71920", "#FFFFFF"] },
    [s("2005-06", "첫 UEFA컵 우승"), s("2006-07", "UEFA컵·코파 델 레이 우승"), s("2015-16", "유로파리그 3연패 완성", true), s("2022-23", "유로파리그 우승")],
  ),
  ...clubSeasons(
    { slug: "villarreal", club: "비야레알", shortClub: "비야레알", league: "라리가", region: "spain", colors: ["#FFE667", "#005187"] },
    [s("2005-06", "챔피언스리그 4강"), s("2007-08", "라리가 준우승"), s("2020-21", "유로파리그 우승", true), s("2021-22", "챔피언스리그 4강")],
  ),
  ...clubSeasons(
    { slug: "athletic-bilbao", club: "아틀레틱 빌바오", shortClub: "아틀레틱", league: "라리가", region: "spain", colors: ["#EE2523", "#FFFFFF"] },
    [s("1983-84", "라리가·코파 델 레이 더블", true), s("2011-12", "유로파리그·코파 델 레이 준우승"), s("2023-24", "코파 델 레이 우승")],
  ),
  ...clubSeasons(
    { slug: "real-sociedad", club: "레알 소시에다드", shortClub: "소시에다드", league: "라리가", region: "spain", colors: ["#0067B1", "#FFFFFF"] },
    [s("1980-81", "첫 라리가 우승", true), s("1981-82", "라리가 2연패"), s("2002-03", "라리가 준우승"), s("2019-20", "코파 델 레이 우승")],
  ),
  ...clubSeasons(
    { slug: "deportivo", club: "데포르티보 라코루냐", shortClub: "데포르티보", league: "라리가", region: "spain", colors: ["#005CA9", "#FFFFFF"] },
    [s("1999-2000", "라리가 우승", true), s("2001-02", "코파 델 레이 센테나리아소"), s("2003-04", "챔피언스리그 4강")],
  ),

  ...clubSeasons(
    { slug: "milan", club: "AC 밀란", shortClub: "밀란", league: "세리에 A", region: "italy", colors: ["#FB090B", "#111111"] },
    [
      s("1988-89", "유러피언컵 우승"),
      s("1991-92", "세리에 A 무패 우승"),
      s("1993-94", "세리에 A·챔피언스리그 우승", true),
      s("2003-04", "세리에 A 우승"),
      s("2006-07", "챔피언스리그 우승"),
      s("2010-11", "세리에 A 우승"),
      s("2021-22", "세리에 A 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "inter", club: "인터 밀란", shortClub: "인테르", league: "세리에 A", region: "italy", colors: ["#00529F", "#000000"] },
    [
      s("1964-65", "세리에 A·유러피언컵 우승"),
      s("1988-89", "기록적인 세리에 A 우승"),
      s("2006-07", "세리에 A 우승"),
      s("2009-10", "트레블", true),
      s("2020-21", "세리에 A 우승"),
      s("2022-23", "코파 이탈리아 우승·챔피언스리그 준우승"),
      s("2023-24", "세리에 A 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "juventus", club: "유벤투스", shortClub: "유벤투스", league: "세리에 A", region: "italy", colors: ["#111111", "#FFFFFF"] },
    [
      s("1984-85", "첫 유러피언컵 우승"),
      s("1995-96", "챔피언스리그 우승", true),
      s("2002-03", "세리에 A 우승·챔피언스리그 준우승"),
      s("2014-15", "국내 더블·챔피언스리그 준우승"),
      s("2016-17", "국내 더블·챔피언스리그 준우승"),
      s("2017-18", "세리에 A·코파 이탈리아 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "napoli", club: "나폴리", shortClub: "나폴리", league: "세리에 A", region: "italy", colors: ["#12A0D7", "#FFFFFF"] },
    [s("1986-87", "마라도나의 세리에 A·코파 이탈리아 더블", true), s("1988-89", "UEFA컵 우승"), s("1989-90", "세리에 A 우승"), s("2022-23", "세리에 A 우승")],
  ),
  ...clubSeasons(
    { slug: "roma", club: "AS 로마", shortClub: "로마", league: "세리에 A", region: "italy", colors: ["#8E1F2F", "#F0BC42"] },
    [s("1982-83", "세리에 A 우승"), s("2000-01", "세리에 A 우승", true), s("2021-22", "초대 콘퍼런스리그 우승")],
  ),
  ...clubSeasons(
    { slug: "lazio", club: "라치오", shortClub: "라치오", league: "세리에 A", region: "italy", colors: ["#87D8F7", "#FFFFFF"] },
    [s("1973-74", "첫 세리에 A 우승"), s("1998-99", "컵위너스컵 우승"), s("1999-2000", "세리에 A·코파 이탈리아 더블", true)],
  ),
  ...clubSeasons(
    { slug: "fiorentina", club: "피오렌티나", shortClub: "피오렌티나", league: "세리에 A", region: "italy", colors: ["#482E92", "#FFFFFF"] },
    [s("1955-56", "세리에 A 우승"), s("1960-61", "컵위너스컵·코파 이탈리아 우승", true), s("1995-96", "코파 이탈리아 우승"), s("2022-23", "유럽·국내 컵대회 준우승")],
  ),
  ...clubSeasons(
    { slug: "atalanta", club: "아탈란타", shortClub: "아탈란타", league: "세리에 A", region: "italy", colors: ["#1E71B8", "#000000"] },
    [s("2018-19", "세리에 A 3위"), s("2019-20", "챔피언스리그 8강·화력 축구"), s("2023-24", "유로파리그 우승", true)],
  ),
  ...clubSeasons(
    { slug: "parma", club: "파르마", shortClub: "파르마", league: "세리에 A", region: "italy", colors: ["#FFDD00", "#0053A0"] },
    [s("1992-93", "컵위너스컵 우승"), s("1994-95", "UEFA컵 우승"), s("1998-99", "UEFA컵·코파 이탈리아 우승", true)],
  ),

  ...clubSeasons(
    { slug: "bayern", club: "바이에른 뮌헨", shortClub: "바이에른", league: "분데스리가", region: "germany", colors: ["#DC052D", "#FFFFFF"] },
    [
      s("1973-74", "유러피언컵·분데스리가 우승"),
      s("2000-01", "챔피언스리그·분데스리가 우승"),
      s("2012-13", "트레블", true),
      s("2015-16", "분데스리가·DFB포칼 우승"),
      s("2019-20", "전승 챔피언스리그·트레블"),
      s("2020-21", "분데스리가·클럽 월드컵 우승"),
      s("2022-23", "분데스리가 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "dortmund", club: "보루시아 도르트문트", shortClub: "도르트문트", league: "분데스리가", region: "germany", colors: ["#FDE100", "#000000"] },
    [
      s("1996-97", "챔피언스리그 우승", true),
      s("2001-02", "분데스리가 우승·UEFA컵 준우승"),
      s("2010-11", "분데스리가 우승"),
      s("2011-12", "국내 더블"),
      s("2012-13", "챔피언스리그 준우승"),
      s("2015-16", "분데스리가 준우승"),
      s("2023-24", "챔피언스리그 준우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "leverkusen", club: "바이어 레버쿠젠", shortClub: "레버쿠젠", league: "분데스리가", region: "germany", colors: ["#E32221", "#000000"] },
    [s("1987-88", "UEFA컵 우승"), s("2001-02", "리그·컵·챔피언스리그 준우승"), s("2023-24", "무패 분데스리가·국내 더블", true)],
  ),
  ...clubSeasons(
    { slug: "rb-leipzig", club: "RB 라이프치히", shortClub: "라이프치히", league: "분데스리가", region: "germany", colors: ["#DD0741", "#FFFFFF"] },
    [s("2019-20", "챔피언스리그 4강", true), s("2021-22", "첫 DFB포칼 우승"), s("2022-23", "DFB포칼 2연패")],
  ),
  ...clubSeasons(
    { slug: "schalke", club: "샬케 04", shortClub: "샬케", league: "분데스리가", region: "germany", colors: ["#004D9D", "#FFFFFF"] },
    [s("1996-97", "UEFA컵 우승", true), s("2000-01", "극적인 리그 준우승·DFB포칼 우승"), s("2010-11", "챔피언스리그 4강·DFB포칼 우승")],
  ),
  ...clubSeasons(
    { slug: "hamburg", club: "함부르크 SV", shortClub: "함부르크", league: "분데스리가", region: "germany", colors: ["#005AAA", "#FFFFFF"] },
    [s("1976-77", "컵위너스컵 우승"), s("1978-79", "분데스리가 우승"), s("1982-83", "분데스리가·유러피언컵 우승", true)],
  ),
  ...clubSeasons(
    { slug: "werder-bremen", club: "베르더 브레멘", shortClub: "브레멘", league: "분데스리가", region: "germany", colors: ["#1D9053", "#FFFFFF"] },
    [s("1987-88", "분데스리가 우승"), s("1991-92", "컵위너스컵 우승"), s("2003-04", "분데스리가·DFB포칼 더블", true), s("2008-09", "DFB포칼 우승·UEFA컵 준우승")],
  ),
  ...clubSeasons(
    { slug: "frankfurt", club: "아인트라흐트 프랑크푸르트", shortClub: "프랑크푸르트", league: "분데스리가", region: "germany", colors: ["#E1000F", "#000000"] },
    [s("1979-80", "UEFA컵 우승"), s("2017-18", "DFB포칼 우승"), s("2021-22", "유로파리그 우승", true)],
  ),

  ...clubSeasons(
    { slug: "psg", club: "파리 생제르맹", shortClub: "PSG", league: "리그 1", region: "france", colors: ["#004170", "#DA291C"] },
    [
      s("1995-96", "컵위너스컵 우승"),
      s("2012-13", "리그 1 우승"),
      s("2015-16", "프랑스 국내 4관왕"),
      s("2017-18", "프랑스 국내 트레블"),
      s("2019-20", "국내 4관왕·챔피언스리그 준우승"),
      s("2021-22", "리그 1 우승"),
      s("2023-24", "국내 트레블·챔피언스리그 4강"),
      s("2024-25", "구단 최초 챔피언스리그 우승·트레블", true),
    ],
  ),
  ...clubSeasons(
    { slug: "marseille", club: "올랭피크 마르세유", shortClub: "마르세유", league: "리그 1", region: "france", colors: ["#2FAEE0", "#FFFFFF"] },
    [s("1992-93", "프랑스 클럽 최초 챔피언스리그 우승", true), s("2009-10", "리그 1 우승"), s("2017-18", "유로파리그 준우승")],
  ),
  ...clubSeasons(
    { slug: "lyon", club: "올랭피크 리옹", shortClub: "리옹", league: "리그 1", region: "france", colors: ["#DA0812", "#1F3A93"] },
    [s("2001-02", "구단 첫 리그 1 우승", true), s("2005-06", "리그 지배기의 대표 시즌"), s("2009-10", "챔피언스리그 4강"), s("2019-20", "챔피언스리그 4강")],
  ),
  ...clubSeasons(
    { slug: "monaco", club: "AS 모나코", shortClub: "모나코", league: "리그 1", region: "france", colors: ["#E31B23", "#FFFFFF"] },
    [s("1996-97", "리그 1 우승"), s("2003-04", "챔피언스리그 준우승"), s("2016-17", "리그 1 우승·챔피언스리그 4강", true)],
  ),
  ...clubSeasons(
    { slug: "lille", club: "LOSC 릴", shortClub: "릴", league: "리그 1", region: "france", colors: ["#E01E2F", "#242F6C"] },
    [s("2010-11", "리그 1·쿠프 드 프랑스 더블", true), s("2020-21", "PSG를 제치고 리그 1 우승")],
  ),
  ...clubSeasons(
    { slug: "bordeaux", club: "지롱댕 보르도", shortClub: "보르도", league: "리그 1", region: "france", colors: ["#172B54", "#FFFFFF"] },
    [s("1984-85", "리그 1 우승·유러피언컵 4강"), s("1995-96", "UEFA컵 준우승"), s("1998-99", "리그 1 우승"), s("2008-09", "리그 1 우승", true)],
  ),

  ...clubSeasons(
    { slug: "ajax", club: "아약스", shortClub: "아약스", league: "에레디비시", region: "netherlands-portugal", colors: ["#D2122E", "#FFFFFF"] },
    [
      s("1971-72", "리그·컵·유러피언컵 트레블", true),
      s("1994-95", "무패 리그·챔피언스리그 우승"),
      s("2016-17", "유로파리그 준우승"),
      s("2018-19", "국내 더블·챔피언스리그 4강"),
      s("2021-22", "에레디비시 우승"),
    ],
  ),
  ...clubSeasons(
    { slug: "psv", club: "PSV 에인트호번", shortClub: "PSV", league: "에레디비시", region: "netherlands-portugal", colors: ["#ED1C24", "#FFFFFF"] },
    [s("1987-88", "리그·컵·유러피언컵 트레블", true), s("2004-05", "국내 더블·챔피언스리그 4강"), s("2023-24", "압도적인 에레디비시 우승")],
  ),
  ...clubSeasons(
    { slug: "feyenoord", club: "페예노르트", shortClub: "페예노르트", league: "에레디비시", region: "netherlands-portugal", colors: ["#E31B23", "#FFFFFF"] },
    [s("1969-70", "유러피언컵 우승"), s("1973-74", "UEFA컵 우승"), s("2001-02", "UEFA컵 우승", true), s("2016-17", "에레디비시 우승")],
  ),
  ...clubSeasons(
    { slug: "benfica", club: "SL 벤피카", shortClub: "벤피카", league: "프리메이라리가", region: "netherlands-portugal", colors: ["#E83030", "#FFFFFF"] },
    [s("1960-61", "유러피언컵 우승", true), s("1961-62", "유러피언컵 2연패"), s("2013-14", "국내 3관왕·유로파리그 준우승"), s("2022-23", "리그 우승·챔피언스리그 8강")],
  ),
  ...clubSeasons(
    { slug: "porto", club: "FC 포르투", shortClub: "포르투", league: "프리메이라리가", region: "netherlands-portugal", colors: ["#00428C", "#FFFFFF"] },
    [s("1986-87", "유러피언컵 우승"), s("2002-03", "리그·컵·UEFA컵 우승"), s("2003-04", "챔피언스리그 우승", true), s("2010-11", "무패 리그·컵·유로파리그 우승")],
  ),
  ...clubSeasons(
    { slug: "sporting-cp", club: "스포르팅 CP", shortClub: "스포르팅", league: "프리메이라리가", region: "netherlands-portugal", colors: ["#008C58", "#FFFFFF"] },
    [s("1963-64", "컵위너스컵 우승"), s("2001-02", "리그·컵 더블", true), s("2020-21", "19년 만의 리그 우승"), s("2023-24", "리그 우승")],
  ),
  ...clubSeasons(
    { slug: "braga", club: "SC 브라가", shortClub: "브라가", league: "프리메이라리가", region: "netherlands-portugal", colors: ["#E30613", "#FFFFFF"] },
    [s("2009-10", "포르투갈 리그 준우승"), s("2010-11", "유로파리그 준우승", true), s("2015-16", "타사 드 포르투갈 우승")],
  ),

  ...clubSeasons(
    { slug: "celtic", club: "셀틱", shortClub: "셀틱", league: "스코티시 프리미어십", region: "other-europe", colors: ["#018749", "#FFFFFF"] },
    [s("1966-67", "유러피언컵 우승·국내 3관왕", true), s("2002-03", "UEFA컵 준우승"), s("2016-17", "국내 무패 트레블")],
  ),
  ...clubSeasons(
    { slug: "rangers", club: "레인저스", shortClub: "레인저스", league: "스코티시 프리미어십", region: "other-europe", colors: ["#0038A8", "#FFFFFF"] },
    [s("1971-72", "컵위너스컵 우승"), s("1992-93", "국내 트레블", true), s("2007-08", "UEFA컵 준우승"), s("2021-22", "유로파리그 준우승")],
  ),
  ...clubSeasons(
    { slug: "galatasaray", club: "갈라타사라이", shortClub: "갈라타사라이", league: "쉬페르리그", region: "other-europe", colors: ["#A90432", "#FDB912"] },
    [s("1999-2000", "UEFA컵·터키 국내 더블", true), s("2012-13", "챔피언스리그 8강"), s("2022-23", "쉬페르리그 우승")],
  ),
  ...clubSeasons(
    { slug: "fenerbahce", club: "페네르바체", shortClub: "페네르바체", league: "쉬페르리그", region: "other-europe", colors: ["#FFED00", "#002D72"] },
    [s("2007-08", "챔피언스리그 8강", true), s("2012-13", "유로파리그 4강"), s("2013-14", "쉬페르리그 우승")],
  ),
  ...clubSeasons(
    { slug: "olympiacos", club: "올림피아코스", shortClub: "올림피아코스", league: "수페르리가 엘라다", region: "other-europe", colors: ["#E30613", "#FFFFFF"] },
    [s("1998-99", "그리스 리그 우승·챔피언스리그 8강"), s("2012-13", "국내 더블"), s("2023-24", "콘퍼런스리그 우승", true)],
  ),
  ...clubSeasons(
    { slug: "shakhtar", club: "샤흐타르 도네츠크", shortClub: "샤흐타르", league: "우크라이나 프리미어리그", region: "other-europe", colors: ["#F36B22", "#111111"] },
    [s("2008-09", "UEFA컵 우승", true), s("2010-11", "국내 트레블·챔피언스리그 8강"), s("2019-20", "유로파리그 4강")],
  ),
  ...clubSeasons(
    { slug: "dinamo-zagreb", club: "디나모 자그레브", shortClub: "디나모", league: "크로아티아 1부", region: "other-europe", colors: ["#004B9B", "#FFFFFF"] },
    [s("1966-67", "인터시티 페어스컵 우승", true), s("2018-19", "유로파리그 16강"), s("2020-21", "유로파리그 8강")],
  ),
  ...clubSeasons(
    { slug: "salzburg", club: "레드불 잘츠부르크", shortClub: "잘츠부르크", league: "오스트리아 분데스리가", region: "other-europe", colors: ["#E31E24", "#FFFFFF"] },
    [
      s("1993-94", "UEFA컵 준우승·오스트리아 리그 우승", false, { club: "아우스트리아 잘츠부르크", colors: ["#5C2D91", "#FFFFFF"] }),
      s("2017-18", "유로파리그 4강", true),
      s("2021-22", "챔피언스리그 16강"),
    ],
  ),
] satisfies readonly TeamSeason[];

/** Preserved because an existing playable AC Milan pool references this season. */
export const LEGACY_TEAM_SEASONS: readonly TeamSeason[] = clubSeasons(
  { slug: "milan", club: "AC 밀란", shortClub: "밀란", league: "세리에 A", region: "italy", colors: ["#FB090B", "#111111"] },
  [s("2002-03", "챔피언스리그 우승")],
);

export const ALL_TEAM_SEASONS: readonly TeamSeason[] = [
  ...REQUESTED_TEAM_SEASONS,
  ...LEGACY_TEAM_SEASONS,
];
