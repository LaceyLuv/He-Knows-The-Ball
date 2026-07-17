"use client";

import {
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  DRAFT_POOL_BY_ID,
  DRAFT_SLOTS,
  MAX_REROLLS,
  TEAM_SEASON_BY_ID,
  canReroll,
  createFreeDraft,
  isGoalkeeperSlot,
  rerollDraftRound,
  selectDraftPlayer,
  swapDraftPlayerSlots,
  type DraftCandidate,
  type FreeDraftState,
  type SelectedDraftPlayer,
} from "./game-data";

const COUNTRY_FLAG: Record<string, string> = {
  ALG: "🇩🇿",
  ARG: "🇦🇷",
  AUS: "🇦🇺",
  AUT: "🇦🇹",
  BEL: "🇧🇪",
  BFA: "🇧🇫",
  BLR: "🇧🇾",
  BRA: "🇧🇷",
  CAN: "🇨🇦",
  CHL: "🇨🇱",
  CIV: "🇨🇮",
  CMR: "🇨🇲",
  COL: "🇨🇴",
  CRC: "🇨🇷",
  CRO: "🇭🇷",
  CZE: "🇨🇿",
  DEN: "🇩🇰",
  ECU: "🇪🇨",
  EGY: "🇪🇬",
  ENG: "🏴",
  ESP: "🇪🇸",
  FRA: "🇫🇷",
  GEO: "🇬🇪",
  GER: "🇩🇪",
  GHA: "🇬🇭",
  GRE: "🇬🇷",
  HON: "🇭🇳",
  HUN: "🇭🇺",
  IRL: "🇮🇪",
  ISL: "🇮🇸",
  ITA: "🇮🇹",
  JPN: "🇯🇵",
  KOR: "🇰🇷",
  KOS: "🇽🇰",
  MAR: "🇲🇦",
  MEX: "🇲🇽",
  MLI: "🇲🇱",
  MKD: "🇲🇰",
  MNE: "🇲🇪",
  NED: "🇳🇱",
  NGA: "🇳🇬",
  NIR: "🇬🇧",
  NOR: "🇳🇴",
  POL: "🇵🇱",
  POR: "🇵🇹",
  ROU: "🇷🇴",
  RUS: "🇷🇺",
  SCO: "🏴",
  SEN: "🇸🇳",
  SRB: "🇷🇸",
  SVN: "🇸🇮",
  SUI: "🇨🇭",
  SWE: "🇸🇪",
  TUR: "🇹🇷",
  UKR: "🇺🇦",
  URU: "🇺🇾",
  VEN: "🇻🇪",
  WAL: "🏴",
  YUG: "🌐",
  ZMB: "🇿🇲",
};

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

type FlowPhase =
  | "landing"
  | "team-ready"
  | "team-spinning"
  | "season-ready"
  | "season-spinning"
  | "players-ready"
  | "players-dealing"
  | "choosing"
  | "rerolling"
  | "hero"
  | "arranging"
  | "result";

interface FeaturedPlayer {
  candidate: DraftCandidate;
  phase: "spotlight" | "flying";
  slotId: string;
}

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

function motionTime(milliseconds: number): number {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? Math.min(milliseconds, 90)
    : milliseconds;
}

export default function Home() {
  const [draft, setDraft] = useState<FreeDraftState | null>(null);
  const [flowPhase, setFlowPhase] = useState<FlowPhase>("landing");
  const [revealedCandidateCount, setRevealedCandidateCount] = useState(0);
  const [pendingPlayerId, setPendingPlayerId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState(
    "START 버튼을 누르면 첫 번째 드래프트가 시작됩니다.",
  );
  const [nickname, setNickname] = useState("익명 감독");
  const [isSaving, setIsSaving] = useState(false);
  const [mobilePitchOpen, setMobilePitchOpen] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [featuredPlayer, setFeaturedPlayer] = useState<FeaturedPlayer | null>(null);
  const [flyOffset, setFlyOffset] = useState({ x: 0, y: 0, scale: 0.2 });
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [dragTargetSlotId, setDragTargetSlotId] = useState<string | null>(null);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState<string | null>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const flowTokenRef = useRef(0);

  useEffect(() => {
    if (flowPhase === "result") resultTitleRef.current?.focus();
  }, [flowPhase]);

  const selectedBySlot = useMemo(
    () =>
      new Map<string, SelectedDraftPlayer>(
        (draft?.selectedPlayers ?? []).map((player) => [player.slotId, player]),
      ),
    [draft?.selectedPlayers],
  );
  const currentRound = draft?.currentRound ?? null;
  const currentPool = currentRound ? DRAFT_POOL_BY_ID[currentRound.poolId] : null;
  const currentTeam =
    currentPool?.teamSeasonId ? TEAM_SEASON_BY_ID[currentPool.teamSeasonId] : null;
  const selectedPendingPlayer = currentRound?.candidates.find(
    (candidate) => candidate.playerId === pendingPlayerId,
  );
  const pickedCount = draft?.selectedPlayers.length ?? 0;
  const squadTitle = getSquadTitle(draft?.selectedPlayers ?? []);
  const teamLabel = currentPool?.source === "mixed-goalkeepers"
    ? "WORLD LEGENDS"
    : currentTeam?.club ?? "";
  const seasonLabel = currentPool?.source === "mixed-goalkeepers"
    ? "ALL-TIME"
    : currentTeam?.season ?? "";
  const teamRevealed = ![
    "landing",
    "team-ready",
    "team-spinning",
  ].includes(flowPhase);
  const seasonRevealed = [
    "players-ready",
    "players-dealing",
    "choosing",
    "rerolling",
    "hero",
  ].includes(flowPhase);
  const candidatesVisible = seasonRevealed && Boolean(currentRound);

  const getAudioContext = () => {
    if (!soundEnabled || typeof window === "undefined") return null;
    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return null;
    audioContextRef.current ??= new AudioContextConstructor();
    if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  const playSound = (
    sound: "start" | "spin" | "tick" | "reveal" | "dock" | "swap",
  ) => {
    const context = getAudioContext();
    if (!context) return;
    try {
      const now = context.currentTime;
      const tone = (
        frequency: number,
        offset: number,
        duration: number,
        volume: number,
        type: OscillatorType = "sine",
      ) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(volume, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(now + offset);
        oscillator.stop(now + offset + duration + 0.02);
      };

      if (sound === "start") {
        tone(330, 0, 0.16, 0.045, "triangle");
        tone(495, 0.1, 0.22, 0.04, "triangle");
      } else if (sound === "spin") {
        [0, 0.075, 0.15, 0.225].forEach((offset, index) =>
          tone(118 + index * 19, offset, 0.055, 0.025, "square"),
        );
      } else if (sound === "tick") {
        tone(420, 0, 0.065, 0.026, "square");
        tone(690, 0.035, 0.075, 0.018, "triangle");
      } else if (sound === "reveal") {
        tone(220, 0, 0.25, 0.035, "sawtooth");
        tone(440, 0.08, 0.3, 0.04, "triangle");
        tone(660, 0.18, 0.32, 0.025, "sine");
      } else if (sound === "dock") {
        tone(92, 0, 0.12, 0.055, "sine");
        tone(360, 0.035, 0.15, 0.024, "triangle");
      } else {
        tone(230, 0, 0.11, 0.035, "triangle");
        tone(345, 0.07, 0.14, 0.03, "triangle");
      }
    } catch {
      // The game remains fully usable when a browser blocks Web Audio.
    }
  };

  const runAutomaticRound = async (nextDraft: FreeDraftState) => {
    const token = ++flowTokenRef.current;
    const round = nextDraft.currentRound;
    if (!round) return;
    const pool = DRAFT_POOL_BY_ID[round.poolId];
    const team = pool.teamSeasonId ? TEAM_SEASON_BY_ID[pool.teamSeasonId] : null;
    const nextTeamLabel = pool.source === "mixed-goalkeepers"
      ? "WORLD LEGENDS"
      : team?.club ?? "새 팀";
    const nextSeasonLabel = pool.source === "mixed-goalkeepers"
      ? "ALL-TIME"
      : team?.season ?? "새 시즌";

    setRevealedCandidateCount(0);
    setPendingPlayerId(null);
    setFlowPhase("team-spinning");
    setAnnouncement(`${round.roundNumber}라운드 팀을 추첨하고 있습니다.`);
    playSound("spin");
    await sleep(motionTime(720));
    if (flowTokenRef.current !== token) return;

    setFlowPhase("season-spinning");
    setAnnouncement(`${nextTeamLabel}이 뽑혔습니다. 연도를 추첨합니다.`);
    playSound("tick");
    await sleep(motionTime(650));
    if (flowTokenRef.current !== token) return;

    setFlowPhase("players-dealing");
    setAnnouncement(`${nextSeasonLabel} 선수 카드 네 장을 공개합니다.`);
    for (let index = 1; index <= 4; index += 1) {
      await sleep(motionTime(index === 1 ? 120 : 190));
      if (flowTokenRef.current !== token) return;
      setRevealedCandidateCount(index);
      playSound("tick");
    }
    await sleep(motionTime(430));
    if (flowTokenRef.current !== token) return;
    setFlowPhase("choosing");
    setAnnouncement("선수 후보 네 명이 모두 공개되었습니다. 한 명을 선택하세요.");
  };

  const startNewDraft = () => {
    if (
      draft &&
      draft.selectedPlayers.length > 0 &&
      !draft.completed &&
      !window.confirm(
        `지금까지 뽑은 ${draft.selectedPlayers.length}명이 사라집니다. 처음부터 다시 할까요?`,
      )
    ) {
      return;
    }
    flowTokenRef.current += 1;
    const nextDraft = makeNewDraft();
    setDraft(nextDraft);
    setFlowPhase("team-ready");
    setRevealedCandidateCount(0);
    setPendingPlayerId(null);
    setFeaturedPlayer(null);
    setSwapSourceSlotId(null);
    setNickname("익명 감독");
    setMobilePitchOpen(true);
    setAnnouncement("첫 라운드가 준비되었습니다. 팀 뽑기 버튼을 누르세요.");
    playSound("start");
  };

  const handleDrawAction = async () => {
    if (!draft || !currentRound || !currentPool) return;
    const token = ++flowTokenRef.current;

    if (flowPhase === "team-ready") {
      setFlowPhase("team-spinning");
      setAnnouncement("첫 번째 팀을 추첨하고 있습니다.");
      playSound("spin");
      await sleep(motionTime(760));
      if (flowTokenRef.current !== token) return;
      setFlowPhase("season-ready");
      setAnnouncement(`${teamLabel}이 뽑혔습니다. 이제 연도를 직접 뽑으세요.`);
      playSound("tick");
      return;
    }

    if (flowPhase === "season-ready") {
      setFlowPhase("season-spinning");
      setAnnouncement("연도를 추첨하고 있습니다.");
      playSound("spin");
      await sleep(motionTime(680));
      if (flowTokenRef.current !== token) return;
      setFlowPhase("players-ready");
      setAnnouncement(`${seasonLabel} 시즌입니다. 1번 선수부터 직접 뽑으세요.`);
      playSound("tick");
      return;
    }

    if (flowPhase === "players-ready" && revealedCandidateCount < 4) {
      const nextCount = revealedCandidateCount + 1;
      setFlowPhase("players-dealing");
      setRevealedCandidateCount(nextCount);
      playSound("tick");
      setAnnouncement(`${nextCount}번 선수 카드를 공개합니다.`);
      await sleep(motionTime(470));
      if (flowTokenRef.current !== token) return;
      if (nextCount === 4) {
        setFlowPhase("choosing");
        setAnnouncement("첫 라운드 선수 네 명이 모두 공개되었습니다. 한 명을 선택하세요.");
      } else {
        setFlowPhase("players-ready");
      }
    }
  };

  const chooseCandidate = (candidate: DraftCandidate) => {
    if (flowPhase !== "choosing") return;
    setPendingPlayerId(candidate.playerId);
    setAnnouncement(`${candidate.name} 선수를 선택 후보로 표시했습니다.`);
    playSound("tick");
  };

  const handleCandidateKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      flowPhase !== "choosing" ||
      !currentRound ||
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    ) {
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

  const confirmSelection = async () => {
    if (!draft || !pendingPlayerId || !currentRound || flowPhase !== "choosing") return;
    const player = currentRound.candidates.find(
      (candidate) => candidate.playerId === pendingPlayerId,
    );
    if (!player) return;

    try {
      const nextDraft = selectDraftPlayer(draft, pendingPlayerId);
      const token = ++flowTokenRef.current;
      setPendingPlayerId(null);
      setFlowPhase("hero");
      setFeaturedPlayer({ candidate: player, phase: "spotlight", slotId: currentRound.slot.id });
      setAnnouncement(`${player.name} 카드가 공개되었습니다.`);
      playSound("reveal");
      await sleep(motionTime(920));
      if (flowTokenRef.current !== token) return;

      const targetElement = document.getElementById(`pitch-slot-${currentRound.slot.id}`);
      const fallbackElement = document.getElementById("squad-heading");
      const heroRect = heroCardRef.current?.getBoundingClientRect();
      const targetRect = targetElement?.getBoundingClientRect();
      const targetIsVisible = Boolean(
        targetRect &&
          targetRect.width > 0 &&
          targetRect.bottom > 0 &&
          targetRect.top < window.innerHeight,
      );
      const destination = targetIsVisible ? targetRect : fallbackElement?.getBoundingClientRect();
      const heroCenterX = heroRect ? heroRect.left + heroRect.width / 2 : window.innerWidth / 2;
      const heroCenterY = heroRect ? heroRect.top + heroRect.height / 2 : window.innerHeight / 2;
      setFlyOffset({
        x: destination ? destination.left + destination.width / 2 - heroCenterX : 0,
        y: destination ? destination.top + destination.height / 2 - heroCenterY : 0,
        scale: destination && heroRect
          ? Math.max(0.14, Math.min(0.34, destination.width / heroRect.width))
          : 0.2,
      });
      setFeaturedPlayer({ candidate: player, phase: "flying", slotId: currentRound.slot.id });
      playSound("dock");
      await sleep(motionTime(620));
      if (flowTokenRef.current !== token) return;

      setDraft(nextDraft);
      setFeaturedPlayer(null);
      if (nextDraft.completed) {
        setFlowPhase("arranging");
        setMobilePitchOpen(true);
        setAnnouncement(
          `${player.name}까지 11명을 모두 뽑았습니다. 골키퍼를 제외한 선수 카드를 드래그해 포지션을 바꾸세요.`,
        );
      } else {
        void runAutomaticRound(nextDraft);
      }
    } catch {
      setFeaturedPlayer(null);
      setFlowPhase("choosing");
      setAnnouncement("이 선수는 선택할 수 없습니다. 다른 후보를 골라 주세요.");
    }
  };

  const handleReroll = async () => {
    if (!draft || flowPhase !== "choosing" || !canReroll(draft)) return;
    try {
      const nextDraft = rerollDraftRound(draft);
      const token = ++flowTokenRef.current;
      setFlowPhase("rerolling");
      setPendingPlayerId(null);
      setAnnouncement("슬롯 머신이 새 팀과 선수 후보를 뽑고 있습니다.");
      playSound("spin");
      await sleep(motionTime(1120));
      if (flowTokenRef.current !== token) return;

      setDraft(nextDraft);
      setRevealedCandidateCount(0);
      setFlowPhase("players-dealing");
      for (let index = 1; index <= 4; index += 1) {
        await sleep(motionTime(index === 1 ? 100 : 170));
        if (flowTokenRef.current !== token) return;
        setRevealedCandidateCount(index);
        playSound("tick");
      }
      await sleep(motionTime(360));
      if (flowTokenRef.current !== token) return;
      setFlowPhase("choosing");
      setAnnouncement(
        `새 후보 네 명이 정지했습니다. 리롤이 ${nextDraft.rerollsRemaining}회 남았습니다.`,
      );
    } catch {
      setFlowPhase("choosing");
      setAnnouncement("리롤을 사용할 수 없습니다.");
    }
  };

  const performSwap = (sourceSlotId: string, targetSlotId: string) => {
    if (!draft?.completed || sourceSlotId === targetSlotId) {
      setSwapSourceSlotId(null);
      return;
    }
    if (isGoalkeeperSlot(sourceSlotId) || isGoalkeeperSlot(targetSlotId)) {
      setSwapSourceSlotId(null);
      setDraggedSlotId(null);
      setDragTargetSlotId(null);
      setAnnouncement("골키퍼는 GK 슬롯에 고정됩니다.");
      return;
    }
    const sourcePlayer = selectedBySlot.get(sourceSlotId);
    const targetPlayer = selectedBySlot.get(targetSlotId);
    if (!sourcePlayer || !targetPlayer) return;
    try {
      setDraft(swapDraftPlayerSlots(draft, sourceSlotId, targetSlotId));
      setAnnouncement(`${sourcePlayer.name}과 ${targetPlayer.name}의 포지션을 교체했습니다.`);
      setSwapSourceSlotId(null);
      setDraggedSlotId(null);
      setDragTargetSlotId(null);
      playSound("swap");
    } catch {
      setAnnouncement("두 선수의 포지션을 교체하지 못했습니다.");
    }
  };

  const handleSlotClick = (slotId: string) => {
    if (!draft?.completed || !selectedBySlot.has(slotId)) return;
    if (isGoalkeeperSlot(slotId)) {
      setSwapSourceSlotId(null);
      setAnnouncement("골키퍼는 GK 슬롯에 고정됩니다.");
      return;
    }
    if (!swapSourceSlotId) {
      setSwapSourceSlotId(slotId);
      setAnnouncement(`${selectedBySlot.get(slotId)?.name}을 이동할 선수로 골랐습니다.`);
      return;
    }
    performSwap(swapSourceSlotId, slotId);
  };

  const handleDragStart = (event: ReactDragEvent<HTMLButtonElement>, slotId: string) => {
    if (!draft?.completed) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", slotId);
    setDraggedSlotId(slotId);
    setSwapSourceSlotId(slotId);
  };

  const handleDrop = (event: ReactDragEvent<HTMLButtonElement>, targetSlotId: string) => {
    event.preventDefault();
    const sourceSlotId = event.dataTransfer.getData("text/plain") || draggedSlotId;
    if (sourceSlotId) performSwap(sourceSlotId, targetSlotId);
  };

  const finalizeLineup = () => {
    setFlowPhase("result");
    setSwapSourceSlotId(null);
    setAnnouncement("포지션 배치를 확정했습니다. 나만의 베스트 XI이 완성되었습니다.");
    playSound("reveal");
  };

  const saveImage = async () => {
    if (!draft?.completed) return;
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

  const featuredTeam = featuredPlayer
    ? TEAM_SEASON_BY_ID[featuredPlayer.candidate.teamSeasonId]
    : null;

  return (
    <div className="app-root">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="HE KNOWS THE BALL 홈">
            <span className="brand-ball" aria-hidden="true"><span /></span>
            <span className="brand-copy"><strong>HE KNOWS</strong><em>THE BALL</em></span>
          </a>
          <nav className="nav-tabs" aria-label="주요 메뉴">
            <a className="nav-tab active" href="#draft" aria-current="page">드래프트</a>
            <button className="nav-tab" type="button" disabled title="2차 버전에서 공개됩니다">
              1:1 투표 <span>SOON</span>
            </button>
            <button className="nav-tab nav-desktop" type="button" disabled title="2차 버전에서 공개됩니다">
              명예의 전당
            </button>
          </nav>
          <button
            aria-label={`게임 사운드 ${soundEnabled ? "끄기" : "켜기"}`}
            aria-pressed={soundEnabled}
            className="sound-toggle"
            onClick={() => setSoundEnabled((enabled) => !enabled)}
            type="button"
          >
            <span aria-hidden="true">{soundEnabled ? "◖))" : "◖×"}</span>
          </button>
          <div className="mode-chip"><span className="live-dot" aria-hidden="true" />FREE PLAY</div>
        </div>
      </header>

      <main className="page-shell" id="top">
        <section className="intro-row" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="kicker">HISTORIC XI · DRAW FIRST, ARRANGE LATER</p>
            <h1 id="page-title">11번의 선택.<span> 단 하나의 베스트 XI.</span></h1>
            <p>
              팀과 연도, 선수 카드를 직접 뽑으세요. 11명을 모두 영입한 뒤 골키퍼를 제외한
              필드 플레이어의 포지션을 자유롭게 완성할 수 있습니다.
            </p>
          </div>
          <div className="progress-card" aria-label={`드래프트 진행 ${pickedCount} / 11`}>
            <div className="progress-card-top">
              <div>
                <span className="progress-label">DRAFT PROGRESS</span>
                <strong>
                  {flowPhase === "landing"
                    ? "START 대기"
                    : flowPhase === "arranging"
                      ? "포지션 배치 중"
                      : flowPhase === "result"
                        ? "스쿼드 완성"
                        : `${Math.min(pickedCount + 1, 11)}번째 선택`}
                </strong>
              </div>
              <div className="progress-number">
                <strong>{String(pickedCount).padStart(2, "0")}</strong><span>/ 11</span>
              </div>
            </div>
            <div className="progress-track" aria-hidden="true">
              {DRAFT_SLOTS.map((slot, index) => (
                <span
                  className={`${index < pickedCount ? "done" : ""} ${index === pickedCount && draft && !draft.completed ? "current" : ""}`}
                  data-group={slot.group}
                  key={slot.id}
                />
              ))}
            </div>
            <div className="progress-legend">
              <span>DRAW 11</span><span>ARRANGE</span><span>SWAP</span><span>SAVE XI</span>
            </div>
          </div>
        </section>

        <section className="game-grid" id="draft">
          <section className="panel pitch-panel" aria-labelledby="squad-heading">
            <div className="panel-top">
              <div><p className="panel-eyebrow">MY SQUAD</p><h2 id="squad-heading">나의 4-3-3</h2></div>
              <div className="panel-stats">
                <span className="mini-pill">4-3-3</span>
                <span className="mini-stat"><strong>{pickedCount}</strong> / 11</span>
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
              <div className={`pitch ${draft?.completed ? "swap-mode" : ""}`} aria-label="4-3-3 포메이션 보드">
                <div className="pitch-shade" aria-hidden="true" />
                <div className="pitch-outline" aria-hidden="true" />
                <div className="pitch-halfway" aria-hidden="true" />
                <div className="pitch-circle" aria-hidden="true" />
                <div className="penalty-box penalty-top" aria-hidden="true" />
                <div className="penalty-box penalty-bottom" aria-hidden="true" />
                {DRAFT_SLOTS.map((slot, index) => {
                  const player = selectedBySlot.get(slot.id);
                  const team = player ? TEAM_SEASON_BY_ID[player.teamSeasonId] : null;
                  const canSwap = Boolean(draft?.completed && player && slot.group !== "GK");
                  const style = {
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    "--team-primary": team?.colors[0] ?? "#c9ff3d",
                    "--team-secondary": team?.colors[1] ?? "#f3f6ee",
                  } as CSSProperties;
                  return (
                    <button
                      aria-label={player
                        ? `${slot.label} ${player.name}${canSwap ? ", 드래그하거나 선택해 교체" : ""}`
                        : `${slot.label} 미선택`}
                      aria-pressed={canSwap ? swapSourceSlotId === slot.id : undefined}
                      className={`pitch-slot ${player ? "filled" : "empty"} ${canSwap ? "swap-enabled" : ""} ${draggedSlotId === slot.id ? "dragging" : ""} ${dragTargetSlotId === slot.id ? "swap-target" : ""} ${swapSourceSlotId === slot.id ? "swap-selected" : ""}`}
                      draggable={canSwap}
                      id={`pitch-slot-${slot.id}`}
                      key={slot.id}
                      onClick={() => handleSlotClick(slot.id)}
                      onDragEnd={() => {
                        setDraggedSlotId(null);
                        setDragTargetSlotId(null);
                      }}
                      onDragEnter={() => canSwap && setDragTargetSlotId(slot.id)}
                      onDragOver={(event) => {
                        if (canSwap) event.preventDefault();
                      }}
                      onDragStart={(event) => handleDragStart(event, slot.id)}
                      onDrop={(event) => handleDrop(event, slot.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setSwapSourceSlotId(null);
                      }}
                      style={style}
                      tabIndex={canSwap ? 0 : -1}
                      type="button"
                    >
                      <span className="slot-content">
                        {player ? (
                          <>
                            <span className="slot-token" aria-hidden="true">
                              <span className="slot-initials">{initials(player.name)}</span>
                              <span className="slot-position">{player.positions[0]}</span>
                            </span>
                            <span className="slot-copy">
                              <strong>{player.name}</strong>
                              <span>{team?.shortClub} · {team?.season}</span>
                            </span>
                          </>
                        ) : (
                          <span className="empty-slot-copy">
                            <strong>{slot.id.toUpperCase()}</strong>
                            <span>{String(index + 1).padStart(2, "0")}</span>
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pitch-footer">
              <span>
                <i className="status-dot" aria-hidden="true" />
                {draft?.completed
                  ? swapSourceSlotId
                    ? "교체할 두 번째 선수를 선택하세요"
                    : "드래그 또는 두 번 탭해서 포지션 교체"
                  : draft
                    ? `${pickedCount}명 영입 · 모두 뽑은 뒤 포지션 배치`
                    : "START를 누르면 추첨이 시작됩니다"}
              </span>
              {draft && (
                <button className="text-button" type="button" onClick={startNewDraft}>처음부터 다시</button>
              )}
            </div>

            {draft?.completed && (
              <p className="swap-hint">필드 플레이어는 자유롭게 바꿀 수 있으며, 골키퍼는 GK 슬롯에 고정됩니다.</p>
            )}

            <ol className="sr-only" aria-label="선택한 선수 목록">
              {DRAFT_SLOTS.map((slot) => {
                const player = selectedBySlot.get(slot.id);
                return <li key={slot.id}>{slot.label}: {player ? player.name : "미선택"}</li>;
              })}
            </ol>
          </section>

          <aside className={`panel draft-panel ${["team-spinning", "season-spinning", "players-dealing", "rerolling", "hero"].includes(flowPhase) ? "panel-busy" : ""}`} aria-live="off">
            {flowPhase === "landing" ? (
              <div className="start-panel">
                <div className="start-ball" aria-hidden="true"><span /></div>
                <p className="start-kicker">BUILD YOUR HISTORIC XI</p>
                <h2>아직 아무것도<br />뽑히지 않았습니다</h2>
                <p>START를 누른 뒤 팀, 연도, 선수 카드를 한 단계씩 직접 뽑아보세요.</p>
                <button className="start-button" onClick={startNewDraft} type="button">
                  <span>START · 드래프트 시작</span><b aria-hidden="true">→</b>
                </button>
                <small>59개 클럽 핵심 시즌 · 첫 포지션부터 랜덤 · 핵심선수는 희귀 등장 · 2라운드부터 4장 자동 공개</small>
              </div>
            ) : draft?.completed && flowPhase === "arranging" ? (
              <div className="arrange-panel">
                <div className="arrange-icon" aria-hidden="true">↔</div>
                <p className="panel-eyebrow">ARRANGE YOUR XI</p>
                <h2>11명을 모두 뽑았습니다.<br />이제 포지션을 완성하세요.</h2>
                <p>
                  라운드의 임시 자리는 끝났습니다. 왼쪽 포메이션에서 선수 카드를
                  다른 선수 위로 드래그하면 두 자리가 즉시 바뀝니다.
                </p>
                <ol className="arrange-steps">
                  <li><strong>01</strong><span>옮길 선수 카드를 잡습니다</span></li>
                  <li><strong>02</strong><span>바꿀 선수 위에 놓습니다</span></li>
                  <li><strong>03</strong><span>원하는 배치가 되면 확정합니다</span></li>
                </ol>
                <div className="arrange-actions">
                  <button
                    className="secondary-button"
                    onClick={() => document.getElementById("squad-heading")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                    type="button"
                  >
                    포지션 보드 보기
                  </button>
                  <button className="primary-button" onClick={finalizeLineup} type="button">
                    <span>이 배치로 완료</span><b aria-hidden="true">✓</b>
                  </button>
                </div>
              </div>
            ) : draft?.completed && flowPhase === "result" ? (
              <div className="result-panel">
                <div className="result-mark" aria-hidden="true"><span>11</span><i>✓</i></div>
                <p className="panel-eyebrow">DRAFT COMPLETE</p>
                <h2 ref={resultTitleRef} tabIndex={-1}>나만의 4-3-3 완성</h2>
                <p className="result-lede">선수 선택과 포지션 배치가 끝났습니다. 이름을 붙이고 이미지로 남겨보세요.</p>
                <div className="title-card">
                  <span>나의 스쿼드 칭호</span><strong>{squadTitle}</strong>
                  <small>서로 다른 시대와 클럽이 만든 단 하나의 조합</small>
                </div>
                <label className="nickname-field">
                  <span>감독 닉네임</span>
                  <input maxLength={20} onChange={(event) => setNickname(event.target.value)} placeholder="익명 감독" type="text" value={nickname} />
                </label>
                <div className="result-stats">
                  <div><span>FORMATION</span><strong>4-3-3</strong></div>
                  <div><span>PLAYERS</span><strong>11 / 11</strong></div>
                  <div><span>REROLLS</span><strong>{draft.rerollsUsed} / {MAX_REROLLS}</strong></div>
                </div>
                <div className="result-actions">
                  <button className="primary-button save-button" disabled={isSaving} onClick={saveImage} type="button">
                    <span>{isSaving ? "이미지 만드는 중…" : "스쿼드 이미지 저장"}</span><b aria-hidden="true">↓</b>
                  </button>
                  <button className="secondary-button" onClick={() => setFlowPhase("arranging")} type="button">포지션 다시 편집</button>
                  <button className="secondary-button" onClick={startNewDraft} type="button">새 드래프트 시작</button>
                </div>
                <p className="image-spec">PNG · 1080 × 1350 · 선수 사진 및 구단 로고 미사용</p>
              </div>
            ) : currentRound && currentPool ? (
              <>
                <div className="round-heading">
                  <div>
                    <p className="panel-eyebrow">ROUND {String(currentRound.roundNumber).padStart(2, "0")}</p>
                    <h2>{currentRound.roundNumber === 1 ? "첫 카드는 직접 뽑으세요" : "다음 네 장을 공개합니다"}</h2>
                  </div>
                  <span className="position-badge">{String(currentRound.roundNumber).padStart(2, "0")} / 11</span>
                </div>

                <div className="draw-stepper" aria-label="추첨 단계">
                  <span className={`draw-step ${teamRevealed ? "done" : ""} ${["team-ready", "team-spinning"].includes(flowPhase) ? "current" : ""}`}>TEAM</span>
                  <span className={`draw-step ${seasonRevealed ? "done" : ""} ${["season-ready", "season-spinning"].includes(flowPhase) ? "current" : ""}`}>YEAR</span>
                  <span className={`draw-step ${flowPhase === "choosing" || flowPhase === "hero" ? "done" : ""} ${["players-ready", "players-dealing", "rerolling"].includes(flowPhase) ? "current" : ""}`}>PLAYERS</span>
                </div>

                <div className={`draw-stage ${["team-spinning", "season-spinning", "rerolling"].includes(flowPhase) ? "is-spinning" : ""}`}>
                  <div className={`draw-window ${!teamRevealed && flowPhase !== "team-spinning" ? "is-hidden" : ""} ${flowPhase === "team-spinning" || flowPhase === "rerolling" ? "is-spinning" : ""}`}>
                    <span className="draw-window-label">TEAM</span>
                    <strong>{teamRevealed || flowPhase === "rerolling" ? teamLabel : flowPhase === "team-spinning" ? "SCOUTING…" : "???"}</strong>
                    <i className="draw-reel-lines" aria-hidden="true" />
                  </div>
                  <div className={`draw-window ${!seasonRevealed && flowPhase !== "season-spinning" ? "is-hidden" : ""} ${flowPhase === "season-spinning" || flowPhase === "rerolling" ? "is-spinning" : ""}`}>
                    <span className="draw-window-label">YEAR</span>
                    <strong>{seasonRevealed || flowPhase === "rerolling" ? seasonLabel : flowPhase === "season-spinning" ? "20••-••" : "????-??"}</strong>
                    <i className="draw-reel-lines" aria-hidden="true" />
                  </div>
                </div>

                {currentTeam && (
                  <p
                    aria-hidden={!seasonRevealed}
                    className={`season-achievement ${seasonRevealed ? "is-visible" : ""}`}
                  >
                    {currentTeam.core && <span>★ CORE SEASON</span>}
                    <strong>{currentTeam.achievement}</strong>
                  </p>
                )}

                {["team-ready", "season-ready", "players-ready"].includes(flowPhase) && (
                  <button className="draw-action" onClick={handleDrawAction} type="button">
                    <span aria-hidden="true">{flowPhase === "players-ready" ? "▣" : "↻"}</span>
                    <strong>
                      {flowPhase === "team-ready"
                        ? "팀 뽑기"
                        : flowPhase === "season-ready"
                          ? "연도 뽑기"
                          : `${revealedCandidateCount + 1}번 선수 뽑기`}
                    </strong>
                    <small>{flowPhase === "players-ready" ? "한 장씩 직접 공개" : "버튼을 눌러 릴 정지"}</small>
                  </button>
                )}

                {["team-spinning", "season-spinning", "players-dealing"].includes(flowPhase) && (
                  <div className="auto-draw-status" role="status">
                    <span className="reroll-icon" aria-hidden="true">↻</span>
                    {flowPhase === "players-dealing" ? "선수 카드를 순서대로 공개하는 중" : "슬롯 릴이 돌아가는 중"}
                  </div>
                )}

                {candidatesVisible && (
                  <>
                    <p className="round-instruction">
                      {flowPhase === "choosing"
                        ? "한 명을 선택해 확정하세요. 11명을 모두 뽑은 뒤 필드 플레이어의 포지션을 바꿀 수 있습니다."
                        : "카드가 1번부터 4번까지 순서대로 공개됩니다."}
                    </p>
                    <div
                      aria-busy={flowPhase !== "choosing"}
                      aria-label={flowPhase === "choosing" ? "선수 후보 4명" : "선수 후보 공개 중"}
                      className={`candidate-grid ${flowPhase === "players-dealing" ? "is-dealing" : ""} ${flowPhase === "rerolling" ? "is-rerolling" : ""}`}
                      role={flowPhase === "choosing" ? "radiogroup" : undefined}
                    >
                      {currentRound.candidates.map((candidate, index) => {
                        const team = TEAM_SEASON_BY_ID[candidate.teamSeasonId];
                        const selected = pendingPlayerId === candidate.playerId;
                        const revealed = index < revealedCandidateCount || flowPhase === "rerolling" || flowPhase === "hero";
                        if (!revealed) {
                          return (
                            <div className="candidate-card concealed" key={candidate.playerSeasonId} aria-hidden="true">
                              <span className="selection-check">{String(index + 1).padStart(2, "0")}</span>
                              <span className="candidate-art"><span className="art-number">?</span><span className="player-silhouette"><i /><b /></span></span>
                              <span className="candidate-copy"><span className="position-line">LOCKED</span><strong>선수 카드</strong><small>아직 공개되지 않았습니다</small></span>
                            </div>
                          );
                        }
                        return (
                          <button
                            aria-checked={flowPhase === "choosing" ? selected : undefined}
                            className={`candidate-card ${selected ? "selected" : ""} ${flowPhase === "players-dealing" && index === revealedCandidateCount - 1 ? "revealing" : ""} ${flowPhase === "rerolling" ? "is-reel-spinning" : ""}`}
                            disabled={flowPhase !== "choosing"}
                            id={`candidate-${candidate.playerId}`}
                            key={candidate.playerSeasonId}
                            onClick={() => chooseCandidate(candidate)}
                            onKeyDown={(event) => handleCandidateKeyDown(event, index)}
                            role={flowPhase === "choosing" ? "radio" : undefined}
                            style={{
                              "--team-primary": team?.colors[0] ?? "#c9ff3d",
                              "--team-secondary": team?.colors[1] ?? "#f3f6ee",
                              "--reveal-index": index,
                            } as CSSProperties}
                            type="button"
                          >
                            <span className="selection-check" aria-hidden="true">{selected ? "✓" : String(index + 1).padStart(2, "0")}</span>
                            <span className="candidate-art" aria-hidden="true">
                              <span className="art-number">{String(index + 1).padStart(2, "0")}</span>
                              <span className="player-silhouette"><i /><b /></span>
                              <span className="country-flag">{COUNTRY_FLAG[candidate.nationality] ?? "🌐"}</span>
                            </span>
                            <span className="candidate-copy">
                              <span className="position-line">{candidate.positions.join(" / ")}{selected && <em>선택됨</em>}</span>
                              <strong title={candidate.name}>{candidate.name}</strong>
                              <small>{team?.shortClub} · {team?.season}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {flowPhase === "choosing" && (
                  <div className="draft-actions">
                    <button className="primary-button" disabled={!selectedPendingPlayer} onClick={confirmSelection} type="button">
                      <span>{selectedPendingPlayer ? `${selectedPendingPlayer.name} 선택 확정` : "선수 한 명을 선택하세요"}</span><b aria-hidden="true">→</b>
                    </button>
                    <button className="reroll-button" disabled={!canReroll(draft)} onClick={handleReroll} type="button">
                      <span className="reroll-icon" aria-hidden="true">↻</span>슬롯 리롤<strong>{draft.rerollsRemaining}회</strong>
                    </button>
                  </div>
                )}

                <div className="rule-note">
                  <span aria-hidden="true">i</span>
                  <p>리롤은 한 게임에 <strong>{MAX_REROLLS}회</strong>. 핵심선수는 낮은 확률로 등장하며, 11명을 모두 뽑은 뒤 필드 플레이어만 자유롭게 교체합니다.</p>
                </div>

                {flowPhase === "rerolling" && (
                  <>
                    <div className="reroll-flash" aria-hidden="true" />
                    <div className="fx-particles" aria-hidden="true">
                      {Array.from({ length: 12 }, (_, index) => <i className="fx-particle" key={index} style={{ "--particle-index": index } as CSSProperties} />)}
                    </div>
                  </>
                )}
              </>
            ) : null}
          </aside>
        </section>

        <footer className="site-footer">
          <span>HE KNOWS THE BALL</span>
          <p>11명을 먼저 뽑고, 마지막에 당신의 방식으로 포지션을 완성하세요.</p>
          <span>FREE DRAFT · BETA</span>
        </footer>
      </main>

      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>

      {featuredPlayer && typeof document !== "undefined" && createPortal(
        <div className="player-reveal-overlay" aria-hidden="true">
          <div className="player-reveal-backdrop" />
          <div
            className={`player-reveal-card ${featuredPlayer.phase}`}
            ref={heroCardRef}
            style={{
              "--team-primary": featuredTeam?.colors[0] ?? "#c9ff3d",
              "--team-secondary": featuredTeam?.colors[1] ?? "#f3f6ee",
              "--fly-x": `${flyOffset.x}px`,
              "--fly-y": `${flyOffset.y}px`,
              "--fly-scale": flyOffset.scale,
            } as CSSProperties}
          >
            <span className="reveal-halo" />
            <div className="reveal-card-art">
              <span className="art-number">XI</span>
              <span className="player-silhouette"><i /><b /></span>
              <span className="country-flag">{COUNTRY_FLAG[featuredPlayer.candidate.nationality] ?? "🌐"}</span>
            </div>
            <div className="reveal-card-copy">
              <span>{featuredPlayer.candidate.positions.join(" / ")}</span>
              <strong>{featuredPlayer.candidate.name}</strong>
              <small>{featuredTeam?.club} · {featuredTeam?.season}</small>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
