"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DRAFT_POOL_BY_ID,
  DRAFT_SLOTS,
  MAX_REROLLS,
  POSITION_GROUP_COUNTS,
  TEAM_SEASON_BY_ID,
  canReroll,
  createFreeDraft,
  rerollDraftRound,
  selectDraftPlayer,
  type DraftCandidate,
  type FreeDraftState,
  type PositionGroup,
  type SelectedDraftPlayer,
} from "./game-data";

const STORAGE_KEY = "he-knows-the-ball:free-draft:v1";

const GROUP_COPY: Record<
  PositionGroup,
  { label: string; short: string; countLabel: string }
> = {
  GK: { label: "골키퍼", short: "GK", countLabel: "골키퍼" },
  DEF: { label: "수비수", short: "DEF", countLabel: "수비" },
  MID: { label: "미드필더", short: "MID", countLabel: "미드필더" },
  FWD: { label: "공격수", short: "FWD", countLabel: "공격" },
};

const COUNTRY_FLAG: Record<string, string> = {
  ARG: "🇦🇷",
  BEL: "🇧🇪",
  BRA: "🇧🇷",
  CMR: "🇨🇲",
  CRC: "🇨🇷",
  CRO: "🇭🇷",
  CZE: "🇨🇿",
  EGY: "🇪🇬",
  ENG: "🏴",
  ESP: "🇪🇸",
  FRA: "🇫🇷",
  GEO: "🇬🇪",
  GER: "🇩🇪",
  ITA: "🇮🇹",
  MEX: "🇲🇽",
  MKD: "🇲🇰",
  NED: "🇳🇱",
  NGA: "🇳🇬",
  POR: "🇵🇹",
  ROU: "🇷🇴",
  SCO: "🏴",
  SEN: "🇸🇳",
  SVN: "🇸🇮",
  SWE: "🇸🇪",
  URU: "🇺🇾",
};

function isStoredDraft(value: unknown): value is FreeDraftState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<FreeDraftState>;
  return (
    candidate.version === 1 &&
    typeof candidate.seed === "string" &&
    typeof candidate.slotIndex === "number" &&
    typeof candidate.rerollsRemaining === "number" &&
    Array.isArray(candidate.selectedPlayers) &&
    Array.isArray(candidate.selectedPlayerIds)
  );
}

function makeNewDraft(): FreeDraftState {
  const entropy = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return createFreeDraft(entropy);
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts.map((part) => part[0]).join("").slice(0, 2);
}

function getSquadTitle(players: readonly SelectedDraftPlayer[]): string {
  const years = players
    .map((player) => Number(TEAM_SEASON_BY_ID[player.teamSeasonId]?.season.slice(0, 4)))
    .filter(Number.isFinite);
  const nationalityCounts = players.reduce<Record<string, number>>((counts, player) => {
    counts[player.nationality] = (counts[player.nationality] ?? 0) + 1;
    return counts;
  }, {});
  const mostFromOneNation = Math.max(0, ...Object.values(nationalityCounts));
  const uniqueClubs = new Set(
    players.map((player) => TEAM_SEASON_BY_ID[player.teamSeasonId]?.club),
  ).size;

  if (years.length && Math.max(...years) - Math.min(...years) >= 15) {
    return "세대 초월 스쿼드";
  }
  if (mostFromOneNation >= 5) return "황금 세대";
  if (uniqueClubs <= 4) return "클럽 DNA";
  return "갈락티코";
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

async function makeSquadImage(
  players: readonly SelectedDraftPlayer[],
  nickname: string,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  const safeNickname = nickname.trim().slice(0, 20) || "익명 감독";
  const pitch = { x: 64, y: 210, width: 952, height: 1060 };

  context.fillStyle = "#07130f";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const glow = context.createRadialGradient(540, 620, 80, 540, 620, 740);
  glow.addColorStop(0, "rgba(92, 212, 119, .16)");
  glow.addColorStop(1, "rgba(7, 19, 15, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#c9ff3d";
  context.font = "800 27px Arial, sans-serif";
  context.fillText("HE KNOWS THE BALL", 66, 68);
  context.fillStyle = "#f3f6ee";
  context.font = '900 48px "Malgun Gothic", Arial, sans-serif';
  context.fillText(`${safeNickname}의 베스트 XI`, 64, 130);
  context.fillStyle = "rgba(243, 246, 238, .62)";
  context.font = '600 22px "Malgun Gothic", Arial, sans-serif';
  context.fillText(
    `4-3-3  ·  ${getSquadTitle(players)}  ·  ${new Intl.DateTimeFormat("ko-KR").format(new Date())}`,
    66,
    172,
  );

  roundRect(context, pitch.x, pitch.y, pitch.width, pitch.height, 28);
  context.fillStyle = "#123b2b";
  context.fill();
  context.save();
  roundRect(context, pitch.x, pitch.y, pitch.width, pitch.height, 28);
  context.clip();
  for (let stripe = 0; stripe < 8; stripe += 1) {
    context.fillStyle = stripe % 2 === 0 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.045)";
    context.fillRect(
      pitch.x + (stripe * pitch.width) / 8,
      pitch.y,
      pitch.width / 8,
      pitch.height,
    );
  }
  context.restore();

  context.strokeStyle = "rgba(224, 244, 218, .58)";
  context.lineWidth = 3;
  roundRect(context, pitch.x + 18, pitch.y + 18, pitch.width - 36, pitch.height - 36, 10);
  context.stroke();
  context.beginPath();
  context.moveTo(pitch.x + 18, pitch.y + pitch.height / 2);
  context.lineTo(pitch.x + pitch.width - 18, pitch.y + pitch.height / 2);
  context.stroke();
  context.beginPath();
  context.arc(pitch.x + pitch.width / 2, pitch.y + pitch.height / 2, 105, 0, Math.PI * 2);
  context.stroke();
  context.strokeRect(pitch.x + 310, pitch.y + 18, 332, 135);
  context.strokeRect(pitch.x + 310, pitch.y + pitch.height - 153, 332, 135);

  const playerBySlot = new Map(players.map((player) => [player.slotId, player]));
  for (const slot of DRAFT_SLOTS) {
    const player = playerBySlot.get(slot.id);
    if (!player) continue;
    const team = TEAM_SEASON_BY_ID[player.teamSeasonId];
    const centerX = pitch.x + (slot.x / 100) * pitch.width;
    const centerY = pitch.y + (slot.y / 100) * pitch.height;
    const width = 198;
    const height = 112;
    const x = centerX - width / 2;
    const y = centerY - height / 2;

    context.shadowColor = "rgba(0, 0, 0, .28)";
    context.shadowBlur = 18;
    context.shadowOffsetY = 8;
    roundRect(context, x, y, width, height, 18);
    context.fillStyle = "#0b1f19";
    context.fill();
    context.shadowColor = "transparent";
    context.fillStyle = team?.colors[0] ?? "#c9ff3d";
    roundRect(context, x + 7, y + 7, 42, height - 14, 12);
    context.fill();
    context.fillStyle = "#f3f6ee";
    context.textAlign = "center";
    context.font = "800 20px Arial, sans-serif";
    context.fillText(initials(player.name), x + 28, y + 63);
    context.textAlign = "left";
    context.font = '800 20px "Malgun Gothic", Arial, sans-serif';
    const displayName = player.name.length > 13 ? `${player.name.slice(0, 12)}…` : player.name;
    context.fillText(displayName, x + 60, y + 44);
    context.fillStyle = "rgba(243, 246, 238, .64)";
    context.font = '600 14px "Malgun Gothic", Arial, sans-serif';
    context.fillText(
      `${team?.shortClub ?? "클럽"} · ${team?.season ?? "시즌"}`,
      x + 60,
      y + 72,
    );
    context.fillStyle = "#c9ff3d";
    context.font = "800 13px Arial, sans-serif";
    context.fillText(player.positions.join(" / "), x + 60, y + 94);
  }

  context.textAlign = "center";
  context.fillStyle = "rgba(243, 246, 238, .48)";
  context.font = '600 17px "Malgun Gothic", Arial, sans-serif';
  context.fillText("축구 역사 랜덤 드래프트 · FREE PLAY", 540, 1320);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Image export failed."));
    }, "image/png");
  });
}

export default function Home() {
  const [draft, setDraft] = useState<FreeDraftState>(() =>
    createFreeDraft("he-knows-the-ball-demo"),
  );
  const [pendingPlayerId, setPendingPlayerId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState(
    "자유 드래프트가 시작되었습니다. 골키퍼를 선택하세요.",
  );
  const [nickname, setNickname] = useState("익명 감독");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [mobilePitchOpen, setMobilePitchOpen] = useState(true);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isStoredDraft(parsed)) {
          setDraft(parsed);
          setAnnouncement("진행 중이던 자유 드래프트를 이어서 불러왔습니다.");
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft, isHydrated]);

  useEffect(() => {
    if (draft.completed) resultTitleRef.current?.focus();
  }, [draft.completed]);

  const selectedBySlot = useMemo(
    () => new Map(draft.selectedPlayers.map((player) => [player.slotId, player])),
    [draft.selectedPlayers],
  );
  const currentRound = draft.currentRound;
  const currentPool = currentRound ? DRAFT_POOL_BY_ID[currentRound.poolId] : null;
  const currentTeam =
    currentPool?.teamSeasonId ? TEAM_SEASON_BY_ID[currentPool.teamSeasonId] : null;
  const currentGroup = currentRound?.slot.group;
  const groupSelectedCount = currentGroup
    ? draft.selectedPlayers.filter(
        (player) =>
          DRAFT_SLOTS.find((slot) => slot.id === player.slotId)?.group === currentGroup,
      ).length
    : 0;
  const selectedPendingPlayer = currentRound?.candidates.find(
    (candidate) => candidate.playerId === pendingPlayerId,
  );

  const chooseCandidate = (candidate: DraftCandidate) => {
    setPendingPlayerId(candidate.playerId);
    setAnnouncement(`${candidate.name} 선수를 선택 후보로 표시했습니다.`);
  };

  const handleCandidateKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!currentRound || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const delta = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const nextIndex =
      (index + delta + currentRound.candidates.length) % currentRound.candidates.length;
    const nextCandidate = currentRound.candidates[nextIndex];
    setPendingPlayerId(nextCandidate.playerId);
    document.getElementById(`candidate-${nextCandidate.playerId}`)?.focus();
  };

  const confirmSelection = () => {
    if (!pendingPlayerId || !currentRound) return;
    const player = currentRound.candidates.find(
      (candidate) => candidate.playerId === pendingPlayerId,
    );
    if (!player) return;

    try {
      const nextDraft = selectDraftPlayer(draft, pendingPlayerId);
      setDraft(nextDraft);
      setPendingPlayerId(null);
      if (nextDraft.completed) {
        setAnnouncement(`${player.name}을 선택했습니다. 나만의 4-3-3이 완성되었습니다.`);
      } else {
        const nextGroup = GROUP_COPY[nextDraft.currentRound!.slot.group].label;
        setAnnouncement(`${player.name}을 선택했습니다. 다음은 ${nextGroup}입니다.`);
      }
    } catch {
      setAnnouncement("이 선수는 선택할 수 없습니다. 다른 후보를 골라 주세요.");
    }
  };

  const handleReroll = () => {
    if (!canReroll(draft)) return;
    try {
      const nextDraft = rerollDraftRound(draft);
      setDraft(nextDraft);
      setPendingPlayerId(null);
      setAnnouncement(
        `새 후보를 불러왔습니다. 리롤이 ${nextDraft.rerollsRemaining}회 남았습니다.`,
      );
    } catch {
      setAnnouncement("리롤을 사용할 수 없습니다.");
    }
  };

  const startNewDraft = () => {
    if (
      draft.selectedPlayers.length > 0 &&
      !draft.completed &&
      !window.confirm(
        `지금까지 선택한 ${draft.selectedPlayers.length}명이 사라집니다. 처음부터 다시 할까요?`,
      )
    ) {
      return;
    }
    const nextDraft = makeNewDraft();
    setDraft(nextDraft);
    setPendingPlayerId(null);
    setNickname("익명 감독");
    setMobilePitchOpen(true);
    setAnnouncement("새 자유 드래프트를 시작했습니다. 골키퍼를 선택하세요.");
  };

  const saveImage = async () => {
    if (!draft.completed) return;
    setIsSaving(true);
    try {
      const blob = await makeSquadImage(draft.selectedPlayers, nickname);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `he-knows-the-ball-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(url);
      setAnnouncement("스쿼드 이미지를 저장했습니다.");
    } catch {
      setAnnouncement("이미지를 만들지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  const squadTitle = getSquadTitle(draft.selectedPlayers);

  return (
    <div className="app-root">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="HE KNOWS THE BALL 홈">
            <span className="brand-ball" aria-hidden="true">
              <span />
            </span>
            <span className="brand-copy">
              <strong>HE KNOWS</strong>
              <em>THE BALL</em>
            </span>
          </a>
          <nav className="nav-tabs" aria-label="주요 메뉴">
            <a className="nav-tab active" href="#draft" aria-current="page">
              드래프트
            </a>
            <button className="nav-tab" type="button" disabled title="2차 버전에서 공개됩니다">
              1:1 투표 <span>SOON</span>
            </button>
            <button className="nav-tab nav-desktop" type="button" disabled title="2차 버전에서 공개됩니다">
              명예의 전당
            </button>
          </nav>
          <div className="mode-chip">
            <span className="live-dot" aria-hidden="true" />
            FREE PLAY
          </div>
        </div>
      </header>

      <main className="page-shell" id="top">
        <section className="intro-row" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="kicker">HISTORIC XI · FIXED 4-3-3</p>
            <h1 id="page-title">
              11번의 선택.
              <span> 단 하나의 베스트 XI.</span>
            </h1>
            <p>
              축구 역사 속 팀·시즌에서 네 명의 후보를 받고, 한 명씩 골라 나만의
              스쿼드를 완성하세요.
            </p>
          </div>
          <div className="progress-card" aria-label={`드래프트 진행 ${draft.slotIndex} / 11`}>
            <div className="progress-card-top">
              <div>
                <span className="progress-label">DRAFT PROGRESS</span>
                <strong>{draft.completed ? "스쿼드 완성" : `${draft.slotIndex + 1}번째 선택`}</strong>
              </div>
              <div className="progress-number">
                <strong>{String(draft.slotIndex).padStart(2, "0")}</strong>
                <span>/ 11</span>
              </div>
            </div>
            <div className="progress-track" aria-hidden="true">
              {DRAFT_SLOTS.map((slot, index) => (
                <span
                  className={`${index < draft.slotIndex ? "done" : ""} ${index === draft.slotIndex && !draft.completed ? "current" : ""}`}
                  data-group={slot.group}
                  key={slot.id}
                />
              ))}
            </div>
            <div className="progress-legend">
              <span>GK 1</span>
              <span>DEF 4</span>
              <span>MID 3</span>
              <span>FWD 3</span>
            </div>
          </div>
        </section>

        <section className="game-grid" id="draft">
          <section className="panel pitch-panel" aria-labelledby="squad-heading">
            <div className="panel-top">
              <div>
                <p className="panel-eyebrow">MY SQUAD</p>
                <h2 id="squad-heading">나의 4-3-3</h2>
              </div>
              <div className="panel-stats">
                <span className="mini-pill">4-3-3</span>
                <span className="mini-stat">
                  <strong>{draft.selectedPlayers.length}</strong> / 11
                </span>
              </div>
            </div>

            <button
              className="mobile-pitch-toggle"
              type="button"
              aria-expanded={mobilePitchOpen}
              onClick={() => setMobilePitchOpen((open) => !open)}
            >
              현재 스쿼드 {mobilePitchOpen ? "접기" : "펼치기"}
              <span aria-hidden="true">{mobilePitchOpen ? "−" : "+"}</span>
            </button>

            <div className={`pitch-wrap ${mobilePitchOpen ? "open" : ""}`}>
              <div className="pitch" aria-label="4-3-3 포메이션 보드">
                <div className="pitch-shade" aria-hidden="true" />
                <div className="pitch-outline" aria-hidden="true" />
                <div className="pitch-halfway" aria-hidden="true" />
                <div className="pitch-circle" aria-hidden="true" />
                <div className="penalty-box penalty-top" aria-hidden="true" />
                <div className="penalty-box penalty-bottom" aria-hidden="true" />
                {DRAFT_SLOTS.map((slot, index) => {
                  const player = selectedBySlot.get(slot.id);
                  const team = player ? TEAM_SEASON_BY_ID[player.teamSeasonId] : null;
                  const isCurrent = currentRound?.slot.id === slot.id;
                  const style = {
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    "--team-primary": team?.colors[0] ?? "#c9ff3d",
                    "--team-secondary": team?.colors[1] ?? "#f3f6ee",
                  } as CSSProperties;
                  return (
                    <div
                      className={`pitch-slot ${player ? "filled" : "empty"} ${isCurrent ? "current" : ""}`}
                      key={slot.id}
                      style={style}
                    >
                      {player ? (
                        <>
                          <div className="slot-token" aria-hidden="true">
                            <span className="slot-initials">{initials(player.name)}</span>
                            <span className="slot-position">{player.positions[0]}</span>
                          </div>
                          <div className="slot-copy">
                            <strong>{player.name}</strong>
                            <span>
                              {team?.shortClub} · {team?.season}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="empty-slot-copy">
                          <strong>{slot.id.toUpperCase()}</strong>
                          <span>{isCurrent ? "NOW" : String(index + 1).padStart(2, "0")}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pitch-footer">
              <span>
                <i className="status-dot" aria-hidden="true" />
                {draft.completed
                  ? squadTitle
                  : currentGroup
                    ? `${GROUP_COPY[currentGroup].countLabel} ${groupSelectedCount}/${POSITION_GROUP_COUNTS[currentGroup]}`
                    : "스쿼드 완성"}
              </span>
              <button className="text-button" type="button" onClick={startNewDraft}>
                처음부터 다시
              </button>
            </div>

            <ol className="sr-only" aria-label="선택한 선수 목록">
              {DRAFT_SLOTS.map((slot) => {
                const player = selectedBySlot.get(slot.id);
                return (
                  <li key={slot.id}>
                    {slot.label}: {player ? player.name : "미선택"}
                  </li>
                );
              })}
            </ol>
          </section>

          <aside className="panel draft-panel" aria-live="off">
            {!draft.completed && currentRound && currentPool ? (
              <>
                <div className="round-heading">
                  <div>
                    <p className="panel-eyebrow">
                      ROUND {String(currentRound.roundNumber).padStart(2, "0")}
                    </p>
                    <h2>
                      {GROUP_COPY[currentRound.slot.group].label}를 선택하세요
                    </h2>
                  </div>
                  <span className={`position-badge group-${currentRound.slot.group.toLowerCase()}`}>
                    {GROUP_COPY[currentRound.slot.group].short}
                  </span>
                </div>

                <div className="team-lockup">
                  <div
                    className="team-monogram"
                    style={
                      {
                        "--team-primary": currentTeam?.colors[0] ?? "#c9ff3d",
                        "--team-secondary": currentTeam?.colors[1] ?? "#07130f",
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  >
                    {currentTeam?.shortClub.slice(0, 2) ?? "GK"}
                  </div>
                  <div className="team-copy">
                    <span>{currentPool.source === "mixed-goalkeepers" ? "GOALKEEPER SPECIAL" : currentTeam?.league}</span>
                    <strong>
                      {currentPool.source === "mixed-goalkeepers"
                        ? "챔피언 골키퍼 셀렉션"
                        : `${currentTeam?.season} ${currentTeam?.club}`}
                    </strong>
                    <small>
                      {currentPool.source === "mixed-goalkeepers"
                        ? "서로 다른 팀·시즌의 골키퍼 4명"
                        : "해당 시즌 포지션군 후보 4명"}
                    </small>
                  </div>
                  <span className="locked-tag">LOCKED</span>
                </div>

                <p className="round-instruction">
                  한 명을 고른 뒤 선택을 확정하세요. 확정한 선택은 바꿀 수 없습니다.
                </p>

                <div className="candidate-grid" role="radiogroup" aria-label="선수 후보 4명">
                  {currentRound.candidates.map((candidate, index) => {
                    const team = TEAM_SEASON_BY_ID[candidate.teamSeasonId];
                    const selected = pendingPlayerId === candidate.playerId;
                    return (
                      <button
                        aria-checked={selected}
                        className={`candidate-card ${selected ? "selected" : ""}`}
                        id={`candidate-${candidate.playerId}`}
                        key={candidate.playerSeasonId}
                        onClick={() => chooseCandidate(candidate)}
                        onKeyDown={(event) => handleCandidateKeyDown(event, index)}
                        role="radio"
                        style={
                          {
                            "--team-primary": team?.colors[0] ?? "#c9ff3d",
                            "--team-secondary": team?.colors[1] ?? "#f3f6ee",
                          } as CSSProperties
                        }
                        type="button"
                      >
                        <span className="selection-check" aria-hidden="true">
                          {selected ? "✓" : String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="candidate-art" aria-hidden="true">
                          <span className="art-number">{String(index + 1).padStart(2, "0")}</span>
                          <span className="player-silhouette">
                            <i />
                            <b />
                          </span>
                          <span className="country-flag">
                            {COUNTRY_FLAG[candidate.nationality] ?? "🌐"}
                          </span>
                        </span>
                        <span className="candidate-copy">
                          <span className="position-line">
                            {candidate.positions.join(" / ")}
                            {selected && <em>선택됨</em>}
                          </span>
                          <strong title={candidate.name}>{candidate.name}</strong>
                          <small>
                            {team?.shortClub} · {team?.season}
                          </small>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="draft-actions">
                  <button
                    className="primary-button"
                    disabled={!selectedPendingPlayer}
                    onClick={confirmSelection}
                    type="button"
                  >
                    <span>
                      {selectedPendingPlayer
                        ? `${selectedPendingPlayer.name} 선택 확정`
                        : "선수 한 명을 선택하세요"}
                    </span>
                    <b aria-hidden="true">→</b>
                  </button>
                  <button
                    className="reroll-button"
                    disabled={!canReroll(draft)}
                    onClick={handleReroll}
                    type="button"
                  >
                    <span className="reroll-icon" aria-hidden="true">↻</span>
                    후보 다시 뽑기
                    <strong>{draft.rerollsRemaining}회</strong>
                  </button>
                </div>

                <div className="rule-note">
                  <span aria-hidden="true">i</span>
                  <p>
                    한 게임에 리롤은 <strong>{MAX_REROLLS}회</strong>, 동일 선수는 중복 선택할 수
                    없습니다.
                  </p>
                </div>
              </>
            ) : (
              <div className="result-panel">
                <div className="result-mark" aria-hidden="true">
                  <span>11</span>
                  <i>✓</i>
                </div>
                <p className="panel-eyebrow">DRAFT COMPLETE</p>
                <h2 ref={resultTitleRef} tabIndex={-1}>
                  나만의 4-3-3 완성
                </h2>
                <p className="result-lede">
                  11번의 선택이 끝났습니다. 스쿼드에 이름을 붙이고 이미지로 남겨보세요.
                </p>

                <div className="title-card">
                  <span>나의 스쿼드 칭호</span>
                  <strong>{squadTitle}</strong>
                  <small>서로 다른 시대와 클럽이 만든 단 하나의 조합</small>
                </div>

                <label className="nickname-field">
                  <span>감독 닉네임</span>
                  <input
                    maxLength={20}
                    onChange={(event) => setNickname(event.target.value)}
                    placeholder="익명 감독"
                    type="text"
                    value={nickname}
                  />
                </label>

                <div className="result-stats">
                  <div>
                    <span>FORMATION</span>
                    <strong>4-3-3</strong>
                  </div>
                  <div>
                    <span>PLAYERS</span>
                    <strong>11 / 11</strong>
                  </div>
                  <div>
                    <span>REROLLS</span>
                    <strong>{draft.rerollsUsed} / {MAX_REROLLS}</strong>
                  </div>
                </div>

                <div className="result-actions">
                  <button
                    className="primary-button save-button"
                    disabled={isSaving}
                    onClick={saveImage}
                    type="button"
                  >
                    <span>{isSaving ? "이미지 만드는 중…" : "스쿼드 이미지 저장"}</span>
                    <b aria-hidden="true">↓</b>
                  </button>
                  <button className="secondary-button" onClick={startNewDraft} type="button">
                    새 드래프트 시작
                  </button>
                </div>

                <p className="image-spec">PNG · 1080 × 1350 · 선수 사진 및 구단 로고 미사용</p>
              </div>
            )}
          </aside>
        </section>

        <footer className="site-footer">
          <span>HE KNOWS THE BALL</span>
          <p>선택된 시즌 당시의 실력을 기준으로 당신만의 팀을 만드세요.</p>
          <span>FREE DRAFT · BETA</span>
        </footer>
      </main>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}
