import type { DraftPool } from "../game-types";
import { midfielder as m, requestedSeasonPool as pool } from "./requested-season-builders.ts";

const real = {
  figo: m("luis-figo", "루이스 피구", "POR", ["RW", "AM"]), zidane: m("zinedine-zidane", "지네딘 지단", "FRA", ["AM", "CM"]),
  makelele: m("claude-makelele", "클로드 마켈렐레", "FRA", ["DM"]), guti: m("guti", "구티", "ESP", ["CM", "AM"]),
  solari: m("santiago-solari", "산티아고 솔라리", "ARG", ["LW", "CM"]), mcmanaman: m("steve-mcmanaman", "스티브 맥마나만", "ENG", ["RW", "AM"]),
  xabi: m("xabi-alonso", "사비 알론소", "ESP", ["DM", "CM"]), ozil: m("mesut-ozil", "메수트 외질", "GER", ["AM"]),
  khedira: m("sami-khedira", "사미 케디라", "GER", ["CM", "DM"]), dimaria: m("angel-di-maria", "앙헬 디마리아", "ARG", ["RW", "AM"]),
  kaka: m("kaka", "카카", "BRA", ["AM"]), granero: m("esteban-granero", "에스테반 그라네로", "ESP"),
  modric: m("luka-modric", "루카 모드리치", "CRO"), isco: m("isco", "이스코", "ESP", ["AM", "CM"]),
  illarra: m("asier-illarramendi", "아시에르 이야라멘디", "ESP", ["DM", "CM"]), bale: m("gareth-bale", "가레스 베일", "WAL", ["RW", "LW"]),
  kroos: m("toni-kroos", "토니 크로스", "GER"), casemiro: m("casemiro", "카세미루", "BRA", ["DM"]),
  valverde: m("federico-valverde", "페데리코 발베르데", "URU", ["CM", "RW"]), camavinga: m("eduardo-camavinga", "에두아르도 카마빙가", "FRA", ["CM", "DM"]),
  isco2: m("isco", "이스코", "ESP", ["AM", "CM"]), ceballos: m("dani-ceballos", "다니 세바요스", "ESP"),
  bellingham: m("jude-bellingham", "주드 벨링엄", "ENG", ["AM", "CM"]), tchouameni: m("aurelien-tchouameni", "오렐리앵 추아메니", "FRA", ["DM", "CM"]),
};

const barca = {
  ronaldinho: m("ronaldinho", "호나우지뉴", "BRA", ["LW", "AM"]), deco: m("deco", "데쿠", "POR", ["AM", "CM"]),
  xavi: m("xavi", "사비", "ESP"), iniesta: m("andres-iniesta", "안드레스 이니에스타", "ESP", ["CM", "AM"]),
  vanbommel: m("mark-van-bommel", "마르크 판보멀", "NED", ["DM", "CM"]), edmilson: m("edmilson", "에드미우송", "BRA", ["DM", "CB"]),
  busquets: m("sergio-busquets", "세르히오 부스케츠", "ESP", ["DM"]), rakitic: m("ivan-rakitic", "이반 라키티치", "CRO"),
  rafinha: m("rafinha-alcantara", "하피냐 알칸타라", "BRA", ["CM", "AM"]), roberto: m("sergi-roberto", "세르지 로베르토", "ESP"),
  pedro: m("pedro-rodriguez", "페드로", "ESP", ["RW", "LW"]), munir: m("munir-el-haddadi", "무니르 엘하다디", "ESP", ["RW", "ST"]),
  arthur: m("arthur-melo", "아르투르 멜루", "BRA"), vidal: m("arturo-vidal", "아르투로 비달", "CHI"),
  coutinho: m("philippe-coutinho", "필리피 쿠티뉴", "BRA", ["AM", "LW"]), alena: m("carles-alena", "카를레스 알레냐", "ESP"),
  dejong: m("frenkie-de-jong", "프렝키 더용", "NED"), pedri: m("pedri", "페드리", "ESP", ["CM", "AM"]),
  gavi: m("gavi", "가비", "ESP"), kessie: m("franck-kessie", "프랑크 케시에", "CIV"),
  raphinha: m("raphinha", "하피냐", "BRA", ["RW"]), ferran: m("ferran-torres", "페란 토레스", "ESP", ["RW", "LW"]),
};

const atletico = {
  simao: m("simao-sabrosa", "시망 사브로자", "POR", ["LW", "RW"]), reyes: m("jose-antonio-reyes", "호세 안토니오 레예스", "ESP", ["RW", "LW"]),
  jurado: m("jose-manuel-jurado", "호세 마누엘 후라도", "ESP", ["AM", "CM"]), raul: m("raul-garcia", "라울 가르시아", "ESP", ["CM", "AM"]),
  assuncao: m("paulo-assuncao", "파울루 아순상", "BRA", ["DM"]), tiago: m("tiago-mendes", "티아구 멘데스", "POR"),
  arda: m("arda-turan", "아르다 투란", "TUR", ["AM", "LW"]), gabi: m("gabi", "가비", "ESP", ["CM", "DM"]),
  koke: m("koke", "코케", "ESP"), diego: m("diego-ribas", "지에구", "BRA", ["AM"]),
  salvio: m("eduardo-salvio", "에두아르도 살비오", "ARG", ["RW"]), mario: m("mario-suarez", "마리오 수아레스", "ESP", ["DM"]),
  saul: m("saul-niguez", "사울 니게스", "ESP"), carrasco: m("yannick-carrasco", "야니크 카라스코", "BEL", ["LW"]),
  correa: m("angel-correa", "앙헬 코레아", "ARG", ["AM", "RW"]), thomas: m("thomas-partey", "토마스 파티", "GHA", ["DM", "CM"]),
  lemar: m("thomas-lemar", "토마 르마르", "FRA", ["CM", "LW"]), llorente: m("marcos-llorente", "마르코스 요렌테", "ESP", ["CM", "RW"]),
  torreira: m("lucas-torreira", "루카스 토레이라", "URU", ["DM"]), kondogbia: m("geoffrey-kondogbia", "조프레 콩도그비아", "CAF", ["DM", "CM"]),
};

export const REQUESTED_SPAIN_SEASON_POOLS: readonly DraftPool[] = [
  pool("real-madrid-2001-02", "레알", [real.figo, real.zidane, real.makelele, real.guti, real.solari, real.mcmanaman]),
  pool("real-madrid-2011-12", "레알", [real.xabi, real.ozil, real.khedira, real.dimaria, real.kaka, real.granero]),
  pool("real-madrid-2013-14", "레알", [real.modric, real.xabi, real.dimaria, real.isco, real.khedira, real.bale]),
  pool("real-madrid-2021-22", "레알", [real.modric, real.kroos, real.casemiro, real.valverde, real.camavinga, real.isco2]),
  pool("real-madrid-2023-24", "레알", [real.bellingham, real.valverde, real.kroos, real.camavinga, real.tchouameni, real.ceballos]),
  pool("barcelona-2005-06", "바르셀로나", [barca.ronaldinho, barca.deco, barca.xavi, barca.iniesta, barca.vanbommel, barca.edmilson]),
  pool("barcelona-2014-15", "바르셀로나", [barca.busquets, barca.xavi, barca.iniesta, barca.rakitic, barca.rafinha, barca.roberto]),
  pool("barcelona-2018-19", "바르셀로나", [barca.busquets, barca.rakitic, barca.arthur, barca.vidal, barca.coutinho, barca.alena]),
  pool("barcelona-2022-23", "바르셀로나", [barca.busquets, barca.dejong, barca.pedri, barca.gavi, barca.kessie, barca.roberto]),
  pool("atletico-2009-10", "아틀레티코", [atletico.simao, atletico.reyes, atletico.jurado, atletico.raul, atletico.assuncao, atletico.tiago]),
  pool("atletico-2011-12", "아틀레티코", [atletico.arda, atletico.gabi, atletico.koke, atletico.diego, atletico.salvio, atletico.mario]),
  pool("atletico-2015-16", "아틀레티코", [atletico.koke, atletico.gabi, atletico.saul, atletico.tiago, atletico.carrasco, atletico.correa]),
  pool("atletico-2017-18", "아틀레티코", [atletico.koke, atletico.saul, atletico.gabi, atletico.thomas, atletico.carrasco, atletico.correa]),
  pool("atletico-2020-21", "아틀레티코", [atletico.koke, atletico.saul, atletico.llorente, atletico.lemar, atletico.correa, atletico.carrasco]),
] as const;
