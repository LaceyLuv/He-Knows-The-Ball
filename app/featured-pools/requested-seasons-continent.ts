import type { DraftPool } from "../game-types";
import { midfielder as m, requestedSeasonPool as pool } from "./requested-season-builders.ts";

export const REQUESTED_CONTINENT_SEASON_POOLS: readonly DraftPool[] = [
  pool("bayern-2000-01", "바이에른", [
    m("stefan-effenberg", "슈테판 에펜베르크", "GER"), m("mehmet-scholl", "메흐메트 숄", "GER", ["AM", "CM"]),
    m("hasan-salihamidzic", "하산 살리하미지치", "BIH", ["RW", "CM"]), m("jens-jeremies", "옌스 예레미스", "GER", ["DM"]),
    m("owen-hargreaves", "오언 하그리브스", "ENG", ["DM", "CM"]), m("thorsten-fink", "토르스텐 핑크", "GER", ["DM", "CM"]),
  ]),
  pool("bayern-2015-16", "바이에른", [
    m("thomas-muller", "토마스 뮐러", "GER", ["AM", "CF"]), m("xabi-alonso", "사비 알론소", "ESP", ["DM", "CM"]),
    m("arturo-vidal", "아르투로 비달", "CHI"), m("thiago-alcantara", "티아고 알칸타라", "ESP"),
    m("mario-gotze", "마리오 괴체", "GER", ["AM", "CM"]), m("joshua-kimmich", "요주아 키미히", "GER", ["DM", "CM"]),
  ]),
  pool("bayern-2019-20", "바이에른", [
    m("joshua-kimmich", "요주아 키미히", "GER", ["DM", "CM"]), m("thiago-alcantara", "티아고 알칸타라", "ESP"),
    m("leon-goretzka", "레온 고레츠카", "GER"), m("thomas-muller", "토마스 뮐러", "GER", ["AM", "CF"]),
    m("philippe-coutinho", "필리피 쿠티뉴", "BRA", ["AM", "LW"]), m("ivan-perisic", "이반 페리시치", "CRO", ["LW", "RW"]),
  ]),
  pool("bayern-2020-21", "바이에른", [
    m("joshua-kimmich", "요주아 키미히", "GER", ["DM", "CM"]), m("leon-goretzka", "레온 고레츠카", "GER"),
    m("thomas-muller", "토마스 뮐러", "GER", ["AM", "CF"]), m("serge-gnabry", "세르주 그나브리", "GER", ["RW", "LW"]),
    m("leroy-sane", "르로이 자네", "GER", ["LW", "RW"]), m("jamal-musiala", "자말 무시알라", "GER", ["AM", "CM"]),
  ]),
  pool("bayern-2022-23", "바이에른", [
    m("joshua-kimmich", "요주아 키미히", "GER", ["DM", "CM"]), m("leon-goretzka", "레온 고레츠카", "GER"),
    m("thomas-muller", "토마스 뮐러", "GER", ["AM", "CF"]), m("jamal-musiala", "자말 무시알라", "GER", ["AM", "CM"]),
    m("leroy-sane", "르로이 자네", "GER", ["LW", "RW"]), m("kingsley-coman", "킹슬레 코망", "FRA", ["LW", "RW"]),
  ]),
  pool("dortmund-2001-02", "도르트문트", [
    m("tomas-rosicky", "토마시 로시츠키", "CZE", ["AM", "CM"]), m("sebastian-kehl", "제바스티안 켈", "GER", ["DM", "CM"]),
    m("torsten-frings", "토르스텐 프링스", "GER"), m("jorg-heinrich", "외르크 하인리히", "GER", ["LW", "LB"]),
    m("stefan-reuter", "슈테판 로이터", "GER", ["RB", "CM"]), m("evanilson", "에바니우송", "BRA", ["RB", "RW"]),
  ]),
  pool("dortmund-2010-11", "도르트문트", [
    m("nuri-sahin", "누리 샤힌", "TUR"), m("sven-bender", "스벤 벤더", "GER", ["DM", "CM"]),
    m("shinji-kagawa", "가가와 신지", "JPN", ["AM", "CM"]), m("mario-gotze", "마리오 괴체", "GER", ["AM", "CM"]),
    m("jakub-blaszczykowski", "야쿠프 브와슈치코프스키", "POL", ["RW"]), m("kevin-grosskreutz", "케빈 그로스크로이츠", "GER", ["LW", "RW"]),
  ]),
  pool("dortmund-2011-12", "도르트문트", [
    m("shinji-kagawa", "가가와 신지", "JPN", ["AM", "CM"]), m("mario-gotze", "마리오 괴체", "GER", ["AM", "CM"]),
    m("sven-bender", "스벤 벤더", "GER", ["DM", "CM"]), m("ilkay-gundogan", "일카이 귄도안", "GER"),
    m("sebastian-kehl", "제바스티안 켈", "GER", ["DM", "CM"]), m("jakub-blaszczykowski", "야쿠프 브와슈치코프스키", "POL", ["RW"]),
  ]),
  pool("dortmund-2012-13", "도르트문트", [
    m("marco-reus", "마르코 로이스", "GER", ["AM", "LW"]), m("ilkay-gundogan", "일카이 귄도안", "GER"),
    m("sven-bender", "스벤 벤더", "GER", ["DM", "CM"]), m("sebastian-kehl", "제바스티안 켈", "GER", ["DM", "CM"]),
    m("jakub-blaszczykowski", "야쿠프 브와슈치코프스키", "POL", ["RW"]), m("kevin-grosskreutz", "케빈 그로스크로이츠", "GER", ["LW", "RW"]),
  ]),
  pool("dortmund-2015-16", "도르트문트", [
    m("henrikh-mkhitaryan", "헨리크 미키타리안", "ARM", ["AM", "RW"]), m("ilkay-gundogan", "일카이 귄도안", "GER"),
    m("julian-weigl", "율리안 바이글", "GER", ["DM", "CM"]), m("shinji-kagawa", "가가와 신지", "JPN", ["AM", "CM"]),
    m("marco-reus", "마르코 로이스", "GER", ["AM", "LW"]), m("gonzalo-castro", "곤살로 카스트로", "GER"),
  ]),
  pool("dortmund-2023-24", "도르트문트", [
    m("julian-brandt", "율리안 브란트", "GER", ["AM", "CM"]), m("marcel-sabitzer", "마르셀 자비처", "AUT"),
    m("emre-can", "엠레 잔", "GER", ["DM", "CM"]), m("felix-nmecha", "펠릭스 은메차", "GER"),
    m("marco-reus", "마르코 로이스", "GER", ["AM", "LW"]), m("donyell-malen", "도니얼 말런", "NED", ["RW", "LW"]),
  ]),
  pool("milan-2003-04", "AC 밀란", [
    m("kaka", "카카", "BRA", ["AM"]), m("andrea-pirlo", "안드레아 피를로", "ITA", ["DM", "CM"]),
    m("gennaro-gattuso", "젠나로 가투소", "ITA", ["DM", "CM"]), m("clarence-seedorf", "클라렌스 세도르프", "NED", ["CM", "AM"]),
    m("rui-costa", "후이 코스타", "POR", ["AM"]), m("massimo-ambrosini", "마시모 암브로시니", "ITA", ["DM", "CM"]),
  ]),
  pool("milan-2006-07", "AC 밀란", [
    m("kaka", "카카", "BRA", ["AM"]), m("andrea-pirlo", "안드레아 피를로", "ITA", ["DM", "CM"]),
    m("gennaro-gattuso", "젠나로 가투소", "ITA", ["DM", "CM"]), m("clarence-seedorf", "클라렌스 세도르프", "NED", ["CM", "AM"]),
    m("massimo-ambrosini", "마시모 암브로시니", "ITA", ["DM", "CM"]), m("yoann-gourcuff", "요안 구르퀴프", "FRA", ["AM", "CM"]),
  ]),
  pool("milan-2010-11", "AC 밀란", [
    m("kevin-prince-boateng", "케빈프린스 보아텡", "GHA", ["AM", "CM"]), m("andrea-pirlo", "안드레아 피를로", "ITA", ["DM", "CM"]),
    m("gennaro-gattuso", "젠나로 가투소", "ITA", ["DM", "CM"]), m("clarence-seedorf", "클라렌스 세도르프", "NED", ["CM", "AM"]),
    m("massimo-ambrosini", "마시모 암브로시니", "ITA", ["DM", "CM"]), m("mathieu-flamini", "마티외 플라미니", "FRA", ["DM", "CM"]),
  ]),
  pool("milan-2021-22", "AC 밀란", [
    m("sandro-tonali", "산드로 토날리", "ITA", ["DM", "CM"]), m("franck-kessie", "프랑크 케시에", "CIV"),
    m("ismael-bennacer", "이스마엘 베나세르", "ALG", ["DM", "CM"]), m("brahim-diaz", "브라힘 디아스", "ESP", ["AM"]),
    m("alexis-saelemaekers", "알렉시스 살레마커르스", "BEL", ["RW"]), m("rade-krunic", "라데 크루니치", "BIH"),
  ]),
  pool("inter-2006-07", "인테르", [
    m("luis-figo", "루이스 피구", "POR", ["RW", "AM"]), m("dejan-stankovic", "데얀 스탄코비치", "SRB", ["CM", "AM"]),
    m("esteban-cambiasso", "에스테반 캄비아소", "ARG", ["DM", "CM"]), m("patrick-vieira", "파트리크 비에라", "FRA", ["CM", "DM"]),
    m("javier-zanetti", "하비에르 사네티", "ARG", ["CM", "RB"]), m("olivier-dacourt", "올리비에 다쿠르", "FRA", ["DM", "CM"]),
  ]),
  pool("inter-2020-21", "인테르", [
    m("nicolo-barella", "니콜로 바렐라", "ITA"), m("marcelo-brozovic", "마르첼로 브로조비치", "CRO", ["DM", "CM"]),
    m("christian-eriksen", "크리스티안 에릭센", "DEN", ["AM", "CM"]), m("stefano-sensi", "스테파노 센시", "ITA"),
    m("arturo-vidal", "아르투로 비달", "CHI"), m("ivan-perisic", "이반 페리시치", "CRO", ["LW", "RW"]),
  ]),
  pool("inter-2022-23", "인테르", [
    m("nicolo-barella", "니콜로 바렐라", "ITA"), m("marcelo-brozovic", "마르첼로 브로조비치", "CRO", ["DM", "CM"]),
    m("hakan-calhanoglu", "하칸 찰하놀루", "TUR", ["CM", "AM"]), m("henrikh-mkhitaryan", "헨리크 미키타리안", "ARM", ["AM", "CM"]),
    m("robin-gosens", "로빈 고젠스", "GER", ["LW", "LB"]), m("denzel-dumfries", "덴절 둠프리스", "NED", ["RW", "RB"]),
  ]),
  pool("inter-2023-24", "인테르", [
    m("nicolo-barella", "니콜로 바렐라", "ITA"), m("hakan-calhanoglu", "하칸 찰하놀루", "TUR", ["CM", "AM"]),
    m("henrikh-mkhitaryan", "헨리크 미키타리안", "ARM", ["AM", "CM"]), m("davide-frattesi", "다비데 프라테시", "ITA"),
    m("kristjan-asllani", "크리스티얀 아슬라니", "ALB", ["DM", "CM"]), m("davy-klaassen", "데이비 클라선", "NED", ["AM", "CM"]),
  ]),
  pool("juventus-2002-03", "유벤투스", [
    m("pavel-nedved", "파벨 네드베드", "CZE", ["AM", "LW"]), m("edgar-davids", "에드가르 다비즈", "NED", ["CM", "DM"]),
    m("alessio-tacchinardi", "알레시오 타키나르디", "ITA", ["DM", "CM"]), m("mauro-camoranesi", "마우로 카모라네시", "ITA", ["RW", "CM"]),
    m("antonio-conte", "안토니오 콘테", "ITA"), m("gianluca-zambrotta", "잔루카 참브로타", "ITA", ["LW", "LB"]),
  ]),
  pool("juventus-2014-15", "유벤투스", [
    m("paul-pogba", "폴 포그바", "FRA"), m("andrea-pirlo", "안드레아 피를로", "ITA", ["DM", "CM"]),
    m("arturo-vidal", "아르투로 비달", "CHI"), m("claudio-marchisio", "클라우디오 마르키시오", "ITA"),
    m("roberto-pereyra", "로베르토 페레이라", "ARG", ["AM", "CM"]), m("simone-padoin", "시모네 파도인", "ITA"),
  ]),
  pool("juventus-2017-18", "유벤투스", [
    m("miralem-pjanic", "미랄렘 퍄니치", "BIH"), m("sami-khedira", "사미 케디라", "GER", ["CM", "DM"]),
    m("blaise-matuidi", "블레즈 마튀디", "FRA"), m("claudio-marchisio", "클라우디오 마르키시오", "ITA"),
    m("juan-cuadrado", "후안 콰드라도", "COL", ["RW"]), m("rodrigo-bentancur", "로드리고 벤탄쿠르", "URU"),
  ]),
  pool("psg-2012-13", "PSG", [
    m("blaise-matuidi", "블레즈 마튀디", "FRA"), m("marco-verratti", "마르코 베라티", "ITA"),
    m("thiago-motta", "티아구 모타", "ITA", ["DM", "CM"]), m("javier-pastore", "하비에르 파스토레", "ARG", ["AM", "CM"]),
    m("jeremy-menez", "제레미 메네즈", "FRA", ["RW", "LW"]), m("david-beckham", "데이비드 베컴", "ENG", ["CM", "RW"]),
  ]),
  pool("psg-2015-16", "PSG", [
    m("angel-di-maria", "앙헬 디마리아", "ARG", ["RW", "AM"]), m("blaise-matuidi", "블레즈 마튀디", "FRA"),
    m("marco-verratti", "마르코 베라티", "ITA"), m("thiago-motta", "티아구 모타", "ITA", ["DM", "CM"]),
    m("javier-pastore", "하비에르 파스토레", "ARG", ["AM", "CM"]), m("adrien-rabiot", "아드리앵 라비오", "FRA"),
  ]),
  pool("psg-2017-18", "PSG", [
    m("neymar", "네이마르", "BRA", ["LW", "AM"]), m("angel-di-maria", "앙헬 디마리아", "ARG", ["RW", "AM"]),
    m("julian-draxler", "율리안 드락슬러", "GER", ["AM", "LW"]), m("marco-verratti", "마르코 베라티", "ITA"),
    m("adrien-rabiot", "아드리앵 라비오", "FRA"), m("thiago-motta", "티아구 모타", "ITA", ["DM", "CM"]),
  ]),
  pool("psg-2019-20", "PSG", [
    m("angel-di-maria", "앙헬 디마리아", "ARG", ["RW", "AM"]), m("marco-verratti", "마르코 베라티", "ITA"),
    m("idrissa-gueye", "이드리사 게예", "SEN", ["DM", "CM"]), m("leandro-paredes", "레안드로 파레데스", "ARG", ["DM", "CM"]),
    m("julian-draxler", "율리안 드락슬러", "GER", ["AM", "LW"]), m("pablo-sarabia", "파블로 사라비아", "ESP", ["RW", "AM"]),
  ]),
  pool("psg-2021-22", "PSG", [
    m("marco-verratti", "마르코 베라티", "ITA"), m("idrissa-gueye", "이드리사 게예", "SEN", ["DM", "CM"]),
    m("leandro-paredes", "레안드로 파레데스", "ARG", ["DM", "CM"]), m("danilo-pereira", "다닐루 페레이라", "POR", ["DM", "CM"]),
    m("georginio-wijnaldum", "조르지니오 베이날둠", "NED"), m("ander-herrera", "안데르 에레라", "ESP"),
  ]),
  pool("psg-2023-24", "PSG", [
    m("vitinha", "비티냐", "POR"), m("warren-zaire-emery", "워런 자이르에메리", "FRA"),
    m("fabian-ruiz", "파비안 루이스", "ESP"), m("manuel-ugarte", "마누엘 우가르테", "URU", ["DM", "CM"]),
    m("lee-kang-in", "이강인", "KOR", ["AM", "RW"]), m("carlos-soler", "카를로스 솔레르", "ESP"),
  ]),
  pool("ajax-2016-17", "아약스", [
    m("hakim-ziyech", "하킴 지예시", "MAR", ["AM", "RW"]), m("davy-klaassen", "데이비 클라선", "NED", ["AM", "CM"]),
    m("lasse-schone", "라세 쇠네", "DEN", ["CM", "DM"]), m("frenkie-de-jong", "프렝키 더용", "NED"),
    m("donny-van-de-beek", "도니 판더베이크", "NED", ["CM", "AM"]), m("abdelhak-nouri", "압델하크 누리", "NED", ["AM", "CM"]),
  ]),
  pool("ajax-2018-19", "아약스", [
    m("frenkie-de-jong", "프렝키 더용", "NED"), m("donny-van-de-beek", "도니 판더베이크", "NED", ["CM", "AM"]),
    m("lasse-schone", "라세 쇠네", "DEN", ["CM", "DM"]), m("hakim-ziyech", "하킴 지예시", "MAR", ["AM", "RW"]),
    m("dusan-tadic", "두샨 타디치", "SRB", ["AM", "LW"]), m("david-neres", "다비드 네리스", "BRA", ["RW", "LW"]),
  ]),
  pool("ajax-2021-22", "아약스", [
    m("ryan-gravenberch", "라이언 흐라번베르흐", "NED"), m("edson-alvarez", "에드손 알바레스", "MEX", ["DM", "CM"]),
    m("davy-klaassen", "데이비 클라선", "NED", ["AM", "CM"]), m("steven-berghuis", "스티븐 베르하위스", "NED", ["AM", "RW"]),
    m("antony", "안토니", "BRA", ["RW"]), m("mohammed-kudus", "모하메드 쿠두스", "GHA", ["AM", "CM"]),
  ]),
] as const;
