import { DRAFT_POOLS } from "../app/game-data.ts";

export type VerificationStatus =
  | "unverified"
  | "in-review"
  | "verified"
  | "rejected";

export type VerificationField =
  | "club-season"
  | "position"
  | "nationality"
  | "squad-role";

export type VerificationSourceType =
  | "official-roster"
  | "official-profile"
  | "official-season-report"
  | "official-match-report"
  | "league-record";

export interface VerificationSource {
  type: VerificationSourceType;
  title: string;
  url: string;
  accessedAt: string;
  supports: readonly VerificationField[];
}

export interface PlayerSeasonVerification {
  playerSeasonId: string;
  status: VerificationStatus;
  checkedAt: string | null;
  checkedBy: string | null;
  sources: readonly VerificationSource[];
  note?: string;
}

/**
 * Human-reviewed records live here. Never add a `verified` entry until its
 * factual fields are supported by the cited primary sources.
 */
const REVIEWED_PLAYER_SEASONS: Readonly<
  Record<string, Omit<PlayerSeasonVerification, "playerSeasonId">>
> = {
  "edwin-van-der-sar:man-utd-2007-08": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-match-report",
        title: "Van der Sar receives united praise",
        url: "https://www.uefa.com/uefachampionsleague/news/01c5-0e6e8aa54939-0f42dbb3ded3-1000--van-der-sar-receives-united-praise/",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position"],
      },
      {
        type: "official-profile",
        title: "Reds send love to Edwin van der Sar",
        url: "https://www.manutd.com/en/news/man-utd-thoughts-with-edwin-van-der-sar-and-family-as-former-goalkeeper-is-treated-in-intensive-care",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "petr-cech:chelsea-2004-05": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-profile",
        title: "Petr Cech Factfile",
        url: "https://www.chelseafc.com/en/news/article/petr-cech-factfile",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "john-terry:chelsea-2004-05": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-profile",
        title: "John Terry inducted into Premier League Hall of Fame",
        url: "https://www.chelseafc.com/en/news/article/john-terry-inducted-into-premier-league-hall-of-fame",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position"],
      },
      {
        type: "official-season-report",
        title: "Snap shot: Chelsea's 2005 title winners a decade on",
        url: "https://www.uefa.com/news-media/news/0221-0e908247b46c-2ddcbd6061e9-1000--snap-shot-chelsea-s-2005-title-winners-a-decade-on/",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "wayne-rooney:man-utd-2007-08": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-season-report",
        title: "UEFA announces Club Football Awards nominees",
        url: "https://www.uefa.com/MultimediaFiles/Download/PressRelease/uefa/UEFAMedia/74/11/50/741150_DOWNLOAD.pdf",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position"],
      },
      {
        type: "league-record",
        title: "Wayne Rooney career history",
        url: "https://www.premierleague.com/en/players/13017/wayne-rooney/career",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "manuel-neuer:bayern-2012-13": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-season-report",
        title: "2012/13 UEFA Champions League technical report",
        url: "https://www.uefa.com/MultimediaFiles/Download/TechnicalReport/competitions/UCL/01/99/10/79/1991079_DOWNLOAD.pdf",
        accessedAt: "2026-07-17",
        supports: ["club-season"],
      },
      {
        type: "official-profile",
        title: "Manuel Neuer Spotlight: News, Player Profile & more",
        url: "https://fcbayern.com/en/teams/first-team/manuel-neuer",
        accessedAt: "2026-07-17",
        supports: ["position", "nationality"],
      },
    ],
  },
  "gianluigi-buffon:juventus-2016-17": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "league-record",
        title: "Gianluigi Buffon named #UCL goalkeeper of the season",
        url: "https://www.uefa.com/uefachampionsleague/news/023c-0e9c93367b5f-6e0561d03889-1000--gianluigi-buffon-named-ucl-goalkeeper-of-the-season/",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "luka-modric:real-madrid-2016-17": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "league-record",
        title: "Luka Modrić named #UCL midfielder of the season",
        url: "https://www.uefa.com/uefachampionsleague/news/023c-0e97a3f8ac1b-48775e932491-1000--luka-modric-named-ucl-midfielder-of-the-season/",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position"],
      },
      {
        type: "official-profile",
        title: "Modrić — Real Madrid football legend",
        url: "https://www.realmadrid.com/en-US/the-club/history/football-legends/luka-modric",
        accessedAt: "2026-07-17",
        supports: ["position", "nationality"],
      },
    ],
  },
  "cristiano-ronaldo:man-utd-2007-08": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "league-record",
        title: "Ronaldo voted FIFPro World Player of the Year",
        url: "https://www.uefa.com/uefachampionsleague/news/01d2-0e7033fdbaca-daae14be815e-1000--ronaldo-voted-fifpro-world-player-of-the-year/",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position", "nationality"],
      },
    ],
  },
  "lionel-messi:barcelona-2010-11": {
    status: "in-review",
    checkedAt: null,
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-profile",
        title: "Lionel Andrés Messi Cuccitini stats | FC Barcelona Players",
        url: "https://players.fcbarcelona.com/en/player/548-messi-lionel-andres-messi-cuccitini",
        accessedAt: "2026-07-17",
        supports: ["club-season", "position"],
      },
      {
        type: "official-roster",
        title: "Squad FCBarcelona season 2010-11 | FC Barcelona Players",
        url: "https://players.fcbarcelona.com/en/chronology/2010",
        accessedAt: "2026-07-17",
        supports: ["club-season"],
      },
    ],
    note: "공식 페이지의 출생지는 확인했으나 국적 필드의 직접 표기를 추가 확인 중입니다.",
  },
  "mohamed-salah:liverpool-2019-20": {
    status: "verified",
    checkedAt: "2026-07-17",
    checkedBy: "codex-source-audit",
    sources: [
      {
        type: "official-roster",
        title: "2019/20 Premier League squads confirmed",
        url: "https://www.premierleague.com/en/news/1335777",
        accessedAt: "2026-07-17",
        supports: ["club-season"],
      },
      {
        type: "official-profile",
        title: "Mohamed Salah, forward - Liverpool FC",
        url: "https://www.liverpoolfc.com/team/mens/player/mohamed-salah?activeTab=profile",
        accessedAt: "2026-07-17",
        supports: ["position", "nationality"],
      },
    ],
  },
};

const candidateIds = DRAFT_POOLS.flatMap((pool) =>
  pool.candidates.map((candidate) => candidate.playerSeasonId),
);

export const PLAYER_SEASON_VERIFICATION: Readonly<
  Record<string, PlayerSeasonVerification>
> = Object.freeze(Object.fromEntries(
  candidateIds.map((playerSeasonId) => {
    const reviewed = REVIEWED_PLAYER_SEASONS[playerSeasonId];
    const verification: PlayerSeasonVerification = reviewed
      ? { playerSeasonId, ...reviewed }
      : {
          playerSeasonId,
          status: "unverified",
          checkedAt: null,
          checkedBy: null,
          sources: [],
        };
    return [playerSeasonId, verification] as const;
  }),
));

export function getPlayerSeasonVerification(
  playerSeasonId: string,
): PlayerSeasonVerification | null {
  return PLAYER_SEASON_VERIFICATION[playerSeasonId] ?? null;
}

export function validatePlayerVerificationRegistry(): string[] {
  const errors: string[] = [];
  const candidateIdSet = new Set(candidateIds);
  if (candidateIdSet.size !== candidateIds.length) {
    errors.push("Player-season ids must be unique before verification metadata is attached.");
  }
  for (const reviewedId of Object.keys(REVIEWED_PLAYER_SEASONS)) {
    if (!candidateIdSet.has(reviewedId)) {
      errors.push(`Verification record references an unknown card: ${reviewedId}`);
    }
  }

  for (const [playerSeasonId, verification] of Object.entries(
    PLAYER_SEASON_VERIFICATION,
  )) {
    if (verification.playerSeasonId !== playerSeasonId) {
      errors.push(`Verification key mismatch: ${playerSeasonId}`);
    }
    const sourceUrls = new Set<string>();
    for (const source of verification.sources) {
      if (!URL.canParse(source.url) || new URL(source.url).protocol !== "https:") {
        errors.push(`${playerSeasonId} has a non-HTTPS source.`);
      }
      if (sourceUrls.has(source.url)) {
        errors.push(`${playerSeasonId} repeats a source URL.`);
      }
      sourceUrls.add(source.url);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(source.accessedAt)) {
        errors.push(`${playerSeasonId} has an invalid source access date.`);
      }
      if (source.supports.length === 0) {
        errors.push(`${playerSeasonId} has a source with no supported fields.`);
      }
    }

    if (verification.status === "verified") {
      const supportedFields = new Set(
        verification.sources.flatMap((source) => source.supports),
      );
      for (const requiredField of ["club-season", "position", "nationality"] as const) {
        if (!supportedFields.has(requiredField)) {
          errors.push(`${playerSeasonId} is verified without ${requiredField} evidence.`);
        }
      }
      if (
        !verification.checkedAt ||
        !/^\d{4}-\d{2}-\d{2}$/.test(verification.checkedAt) ||
        !verification.checkedBy ||
        verification.sources.length === 0
      ) {
        errors.push(`${playerSeasonId} has incomplete verified metadata.`);
      }
    } else if (verification.status === "unverified") {
      if (verification.checkedAt || verification.checkedBy || verification.sources.length > 0) {
        errors.push(`${playerSeasonId} has evidence but is still marked unverified.`);
      }
    }
  }
  return errors;
}

const coreIds = DRAFT_POOLS.flatMap((pool) =>
  pool.candidates
    .filter((candidate) => candidate.importance === 4)
    .map((candidate) => candidate.playerSeasonId),
);

export const CORE_VERIFICATION_SUMMARY = Object.freeze({
  total: coreIds.length,
  verified: coreIds.filter(
    (playerSeasonId) => PLAYER_SEASON_VERIFICATION[playerSeasonId]?.status === "verified",
  ).length,
  inReview: coreIds.filter(
    (playerSeasonId) => PLAYER_SEASON_VERIFICATION[playerSeasonId]?.status === "in-review",
  ).length,
  unverified: coreIds.filter(
    (playerSeasonId) => PLAYER_SEASON_VERIFICATION[playerSeasonId]?.status === "unverified",
  ).length,
});
