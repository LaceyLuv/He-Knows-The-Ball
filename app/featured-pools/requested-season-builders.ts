import type { DraftPool, PlayerPosition } from "../game-types";
import { featuredTeamPool, player } from "./builders.ts";

export type MidfieldProfile = readonly [
  playerId: string,
  name: string,
  nationality: string,
  positions: readonly [PlayerPosition, ...PlayerPosition[]],
];

export const midfielder = (
  playerId: string,
  name: string,
  nationality: string,
  positions: readonly [PlayerPosition, ...PlayerPosition[]] = ["CM"],
): MidfieldProfile => [playerId, name, nationality, positions];

const EXTRA_PROFILE_DATA: Readonly<Record<string, string>> = {
  "man-utd-2002-03": "ole-gunnar-solskjaer|올레 군나르 솔샤르|NOR|ST;diego-forlan|디에고 포를란|URU|ST",
  "man-utd-2006-07": "kieran-richardson|키어런 리처드슨|ENG|LW/CM;chris-eagles|크리스 이글스|ENG|RW",
  "man-utd-2010-11": "anderson|안데르송|BRA|CM/AM;antonio-valencia|안토니오 발렌시아|ECU|RW",
  "man-utd-2012-13": "antonio-valencia|안토니오 발렌시아|ECU|RW;nani|나니|POR|LW/RW",
  "liverpool-2000-01": "nick-barmby|닉 밤비|ENG|AM/LW;igor-biscan|이고르 비슈찬|CRO|DM/CM",
  "liverpool-2008-09": "ryan-babel|라이언 바벌|NED|LW/RW;lucas-leiva|루카스 레이바|BRA|DM/CM",
  "liverpool-2018-19": "alex-oxlade-chamberlain|알렉스 옥슬레이드체임벌린|ENG|CM/RW;xherdan-shaqiri|제르단 샤키리|SUI|RW/AM",
  "liverpool-2021-22": "alex-oxlade-chamberlain|알렉스 옥슬레이드체임벌린|ENG|CM/RW;curtis-jones|커티스 존스|ENG|CM/AM",
  "arsenal-2001-02": "giovanni-van-bronckhorst|지오바니 판브롱크호르스트|NED|CM/LB;nwankwo-kanu|은완코 카누|NGA|CF/ST",
  "arsenal-2005-06": "jose-antonio-reyes|호세 안토니오 레예스|ESP|LW/RW;abou-diaby|아부 디아비|FRA|CM",
  "arsenal-2007-08": "theo-walcott|시어 월콧|ENG|RW/ST;denilson-pereira|데닐손|BRA|CM/DM",
  "arsenal-2013-14": "mathieu-flamini|마티외 플라미니|FRA|DM/CM;tomas-rosicky|토마시 로시츠키|CZE|AM/CM",
  "arsenal-2022-23": "fabio-vieira|파비우 비에이라|POR|AM/CM;emile-smith-rowe|에밀 스미스로|ENG|AM/LW",
  "arsenal-2023-24": "fabio-vieira|파비우 비에이라|POR|AM/CM;emile-smith-rowe|에밀 스미스로|ENG|AM/LW",
  "chelsea-2005-06": "eidur-gudjohnsen|에이뒤르 그뷔드욘센|ISL|AM/CF;geremi|제레미|CMR|CM/RW",
  "chelsea-2009-10": "yuri-zhirkov|유리 지르코프|RUS|LW/LB;joe-cole|조 콜|ENG|AM/RW",
  "chelsea-2011-12": "salomon-kalou|살로몽 칼루|CIV|RW/LW;michael-essien|마이클 에시엔|GHA|CM/DM",
  "chelsea-2014-15": "john-obi-mikel|존 오비 미켈|NGA|DM;andre-schurrle|안드레 쉬를레|GER|LW/RW",
  "chelsea-2016-17": "victor-moses|빅터 모지스|NGA|RW;nathaniel-chalobah|너새니얼 찰로바|ENG|DM/CM",
  "chelsea-2020-21": "christian-pulisic|크리스천 풀리식|USA|LW/RW;billy-gilmour|빌리 길모어|SCO|CM/DM",
  "man-city-2011-12": "adam-johnson|애덤 존슨|ENG|LW/RW;owen-hargreaves|오언 하그리브스|ENG|DM/CM",
  "man-city-2013-14": "javi-garcia|하비 가르시아|ESP|DM;jack-rodwell|잭 로드웰|ENG|CM/DM",
  "man-city-2017-18": "bernardo-silva|베르나르두 실바|POR|AM/RW;phil-foden|필 포든|ENG|AM/LW",
  "man-city-2018-19": "ilkay-gundogan|일카이 귄도안|GER|CM/AM;leroy-sane|르로이 자네|GER|LW/RW",
  "man-city-2020-21": "riyad-mahrez|리야드 마레즈|ALG|RW;raheem-sterling|라힘 스털링|ENG|LW/RW",
  "man-city-2021-22": "riyad-mahrez|리야드 마레즈|ALG|RW;raheem-sterling|라힘 스털링|ENG|LW/RW",
  "man-city-2023-24": "jack-grealish|잭 그릴리시|ENG|LW/AM;matheus-nunes|마테우스 누네스|POR|CM",
  "real-madrid-2001-02": "flavio-conceicao|플라비우 콘세이상|BRA|DM/CM;geremi|제레미|CMR|CM/RW",
  "real-madrid-2011-12": "nuri-sahin|누리 샤힌|TUR|CM/DM;hamit-altintop|하미트 알틴톱|TUR|CM/RW",
  "real-madrid-2013-14": "asier-illarramendi|아시에르 이야라멘디|ESP|DM/CM;casemiro|카세미루|BRA|DM",
  "real-madrid-2021-22": "dani-ceballos|다니 세바요스|ESP|CM;eden-hazard|에덴 아자르|BEL|LW/AM",
  "real-madrid-2023-24": "arda-guler|아르다 귈러|TUR|AM/RW;brahim-diaz|브라힘 디아스|ESP|AM/RW",
  "barcelona-2005-06": "thiago-motta|티아구 모타|ITA|DM/CM;ludovic-giuly|뤼도비크 지울리|FRA|RW",
  "barcelona-2014-15": "pedro-rodriguez|페드로|ESP|RW/LW;munir-el-haddadi|무니르 엘하다디|ESP|RW/ST",
  "barcelona-2018-19": "rafinha-alcantara|하피냐 알칸타라|BRA|CM/AM;malcom|말콤|BRA|RW/LW",
  "barcelona-2022-23": "raphinha|하피냐|BRA|RW;ferran-torres|페란 토레스|ESP|RW/LW",
  "atletico-2009-10": "maxi-rodriguez|막시 로드리게스|ARG|RW/AM;cleber-santana|클레베르 산타나|BRA|CM/AM",
  "atletico-2011-12": "paulo-assuncao|파울루 아순상|BRA|DM;tiago-mendes|티아구 멘데스|POR|CM",
  "atletico-2015-16": "thomas-partey|토마스 파티|GHA|DM/CM;matias-kranevitter|마티아스 크라네비테르|ARG|DM",
  "atletico-2017-18": "vitolo|비톨로|ESP|LW/RW;nicolas-gaitan|니콜라스 가이탄|ARG|AM/LW",
  "atletico-2020-21": "lucas-torreira|루카스 토레이라|URU|DM;geoffrey-kondogbia|조프레 콩도그비아|CAF|DM/CM",
  "bayern-2000-01": "ciriaco-sforza|치리아코 스포르차|SUI|CM/AM;alexander-zickler|알렉산더 지클러|GER|ST/RW",
  "bayern-2015-16": "franck-ribery|프랑크 리베리|FRA|LW;arjen-robben|아르연 로번|NED|RW",
  "bayern-2019-20": "serge-gnabry|세르주 그나브리|GER|RW/LW;kingsley-coman|킹슬레 코망|FRA|LW/RW",
  "bayern-2020-21": "kingsley-coman|킹슬레 코망|FRA|LW/RW;marc-roca|마르크 로카|ESP|DM/CM",
  "bayern-2022-23": "serge-gnabry|세르주 그나브리|GER|RW/LW;ryan-gravenberch|라이언 흐라번베르흐|NED|CM",
  "dortmund-2001-02": "marcio-amoroso|마르시우 아모로주|BRA|CF/ST;jan-koller|얀 콜레르|CZE|ST",
  "dortmund-2010-11": "antonio-da-silva|안토니우 다 시우바|BRA|CM/AM;marco-stiepermann|마르코 슈티퍼만|GER|AM/LW",
  "dortmund-2011-12": "kevin-grosskreutz|케빈 그로스크로이츠|GER|LW/RW;ivan-perisic|이반 페리시치|CRO|LW/RW",
  "dortmund-2012-13": "nuri-sahin|누리 샤힌|TUR|CM/DM;moritz-leitner|모리츠 라이트너|GER|CM/AM",
  "dortmund-2015-16": "christian-pulisic|크리스천 풀리식|USA|LW/RW;moritz-leitner|모리츠 라이트너|GER|CM/AM",
  "dortmund-2023-24": "karim-adeyemi|카림 아데예미|GER|LW/RW;jamie-bynoe-gittens|제이미 바이노기튼스|ENG|LW/RW",
  "milan-2003-04": "cristian-brocchi|크리스티안 브로키|ITA|CM/DM;serginho|세르지뉴|BRA|LW/LB",
  "milan-2006-07": "cristian-brocchi|크리스티안 브로키|ITA|CM/DM;serginho|세르지뉴|BRA|LW/LB",
  "milan-2010-11": "alexander-merkel|알렉산더 메르켈|KAZ|CM/AM;rodney-strasser|로드니 스트라서|SLE|CM/DM",
  "milan-2021-22": "junior-messias|주니오르 메시아스|BRA|RW/AM;tiemoue-bakayoko|티에무에 바카요코|FRA|DM/CM",
  "inter-2006-07": "santiago-solari|산티아고 솔라리|ARG|LW/CM;maxwell|마스웨우|BRA|LW/LB",
  "inter-2020-21": "roberto-gagliardini|로베르토 갈리아르디니|ITA|CM/DM;ashley-young|애슐리 영|ENG|LW/LB",
  "inter-2022-23": "kristjan-asllani|크리스티얀 아슬라니|ALB|DM/CM;roberto-gagliardini|로베르토 갈리아르디니|ITA|CM/DM",
  "inter-2023-24": "federico-dimarco|페데리코 디마르코|ITA|LW/LB;juan-cuadrado|후안 콰드라도|COL|RW",
  "juventus-2002-03": "igor-tudor|이고르 투도르|CRO|DM/CB;marcelo-salayeta|마르셀로 살라예타|URU|ST",
  "juventus-2014-15": "simone-pepe|시모네 페페|ITA|RW;stefano-sturaro|스테파노 스투라로|ITA|CM",
  "juventus-2017-18": "stefano-sturaro|스테파노 스투라로|ITA|CM;kwadwo-asamoah|콰도 아사모아|GHA|CM/LW",
  "psg-2012-13": "lucas-moura|루카스 모우라|BRA|RW/AM;clement-chantome|클레망 샹톰|FRA|CM/DM",
  "psg-2015-16": "lucas-moura|루카스 모우라|BRA|RW/AM;benjamin-stambouli|뱅자맹 스탕불리|FRA|DM/CM",
  "psg-2017-18": "giovani-lo-celso|지오바니 로셀소|ARG|CM/AM;christopher-nkunku|크리스토페르 은쿤쿠|FRA|AM/CM",
  "psg-2019-20": "ander-herrera|안데르 에레라|ESP|CM;marquinhos|마르키뉴스|BRA|DM/CB",
  "psg-2021-22": "julian-draxler|율리안 드락슬러|GER|AM/LW;angel-di-maria|앙헬 디마리아|ARG|RW/AM",
  "psg-2023-24": "marco-asensio|마르코 아센시오|ESP|AM/RW;bradley-barcola|브래들리 바르콜라|FRA|LW/RW",
  "ajax-2016-17": "amin-younes|아민 유네스|GER|LW;bertrand-traore|베르트랑 트라오레|BFA|RW",
  "ajax-2018-19": "noussair-mazraoui|누사이르 마즈라위|MAR|RW/RB;daley-sinkgraven|달레이 싱크흐라번|NED|CM/LB",
  "ajax-2021-22": "dusan-tadic|두샨 타디치|SRB|AM/LW;mohamed-daramy|모하메드 다라미|DEN|LW/RW",
};

const extraProfiles = (teamSeasonId: string): readonly [MidfieldProfile, MidfieldProfile] => {
  const source = EXTRA_PROFILE_DATA[teamSeasonId];
  if (!source) throw new Error(`Missing reserve profiles for ${teamSeasonId}.`);
  const parsed = source.split(";").map((entry) => {
    const [playerId, name, nationality, rawPositions] = entry.split("|");
    const positions = rawPositions.split("/") as [PlayerPosition, ...PlayerPosition[]];
    return midfielder(playerId, name, nationality, positions);
  });
  if (parsed.length !== 2) throw new Error(`Expected two reserve profiles for ${teamSeasonId}.`);
  return parsed as unknown as readonly [MidfieldProfile, MidfieldProfile];
};

export const requestedSeasonPool = (
  teamSeasonId: string,
  clubLabel: string,
  profiles: readonly [
    MidfieldProfile,
    MidfieldProfile,
    MidfieldProfile,
    MidfieldProfile,
    MidfieldProfile,
    MidfieldProfile,
  ],
): DraftPool => featuredTeamPool(
  `mid-${teamSeasonId}`,
  `${teamSeasonId.slice(-7)} ${clubLabel} 중원`,
  "MID",
  teamSeasonId,
  [...profiles, ...extraProfiles(teamSeasonId)].map(([playerId, name, nationality, positions], index) => player(
    playerId,
    name,
    nationality,
    teamSeasonId,
    positions,
    ([4, 4, 3, 3, 2, 2, 1, 1] as const)[index],
  )),
);
