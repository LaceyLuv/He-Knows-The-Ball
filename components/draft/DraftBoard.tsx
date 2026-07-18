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
import Link from "next/link";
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
} from "../../app/game-data";
import {
  getPlayerInitials,
  getSquadTitle,
  makeSquadImage,
} from "../../lib/squad-image";
import { useDraftAnimation } from "../../hooks/use-draft-animation";
import { useDraftAudio } from "../../hooks/use-draft-audio";
import { shareOrCopyUrl } from "../../lib/browser-share";
import { createChallengeUrl, normalizeChallengeSeed } from "../../lib/challenge-link";
import {
  createResultUrl,
  encodeSharedDraftResult,
  type SharedDraftResult,
} from "../../lib/share-codec";
import {
  clearSavedDraftSession,
  createSavedDraftSession,
  loadSavedDraftSession,
  saveDraftSession,
  type SavedDraftSession,
  type SavedDraftView,
} from "../../lib/draft-storage";
import {
  createDraftAnalyticsRun,
  trackDraftAnalyticsEvent,
  type DraftAnalyticsEventName,
  type DraftAnalyticsMode,
  type DraftAnalyticsRun,
} from "../../lib/draft-analytics";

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

function makeNewDraft(seed?: string): FreeDraftState {
  if (seed) return createFreeDraft(seed);
  const entropy = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return createFreeDraft(entropy);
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

const SAFE_SAVE_PHASES = new Set<FlowPhase>([
  "team-ready",
  "season-ready",
  "players-ready",
  "choosing",
  "arranging",
  "result",
]);

function savedViewForPhase(flowPhase: FlowPhase): SavedDraftView {
  if (flowPhase === "result") return "result";
  if (flowPhase === "arranging") return "arranging";
  return "draft";
}

interface DraftBoardProps {
  initialSeed?: string | null;
  initialSharedResult?: SharedDraftResult | null;
}

export default function DraftBoard({ initialSeed, initialSharedResult }: DraftBoardProps) {
  const challengeSeed = normalizeChallengeSeed(initialSeed);
  const isSharedResult = Boolean(initialSharedResult);
  const [draft, setDraft] = useState<FreeDraftState | null>(initialSharedResult?.draft ?? null);
  const [flowPhase, setFlowPhase] = useState<FlowPhase>(
    initialSharedResult ? "result" : "landing",
  );
  const [revealedCandidateCount, setRevealedCandidateCount] = useState(0);
  const [pendingPlayerId, setPendingPlayerId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState(
    initialSharedResult
      ? `${initialSharedResult.nickname}의 공유 스쿼드입니다.`
      : "START 버튼을 누르면 첫 번째 드래프트가 시작됩니다.",
  );
  const [nickname, setNickname] = useState(initialSharedResult?.nickname ?? "익명 감독");
  const [isSaving, setIsSaving] = useState(false);
  const [mobilePitchOpen, setMobilePitchOpen] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [resumeSession, setResumeSession] = useState<SavedDraftSession | null>(null);
  const [storageReady, setStorageReady] = useState(isSharedResult);
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [dragTargetSlotId, setDragTargetSlotId] = useState<string | null>(null);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState<string | null>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);
  const analyticsRunRef = useRef<DraftAnalyticsRun | null>(null);
  const playSound = useDraftAudio(soundEnabled);
  const {
    beginAnimation,
    cancelAnimations,
    featuredPlayer,
    flyOffset,
    heroCardRef,
    setFeaturedPlayer,
    setFlyOffset,
    waitForAnimation,
  } = useDraftAnimation();

  useEffect(() => {
    if (flowPhase === "result") resultTitleRef.current?.focus();
  }, [flowPhase]);

  useEffect(() => {
    if (isSharedResult) return;
    const timer = window.setTimeout(() => {
      setResumeSession(loadSavedDraftSession(window.localStorage));
      setStorageReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isSharedResult]);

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
  const pickedOutfieldCount = draft?.selectedPlayers.filter(
    (player) => !isGoalkeeperSlot(player.slotId),
  ).length ?? 0;
  const lineupEditingEnabled = Boolean(
    draft &&
      !isSharedResult &&
      pickedOutfieldCount >= 2 &&
      (draft.completed || flowPhase === "choosing"),
  );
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

  const trackAnalytics = (
    event: DraftAnalyticsEventName,
    analyticsDraft: FreeDraftState | null = draft,
    roundNumber?: number,
  ) => {
    const run = analyticsRunRef.current;
    if (!run || !analyticsDraft) return;
    trackDraftAnalyticsEvent({
      event,
      run,
      pickedCount: analyticsDraft.selectedPlayers.length,
      rerollsUsed: analyticsDraft.rerollsUsed,
      ...(roundNumber === undefined ? {} : { roundNumber }),
    });
  };

  useEffect(() => {
    if (
      !storageReady ||
      isSharedResult ||
      !draft ||
      !SAFE_SAVE_PHASES.has(flowPhase)
    ) {
      return;
    }
    saveDraftSession(
      window.localStorage,
      createSavedDraftSession(draft, nickname, savedViewForPhase(flowPhase)),
    );
  }, [draft, flowPhase, isSharedResult, nickname, storageReady]);

  const runAutomaticRound = async (nextDraft: FreeDraftState) => {
    const token = beginAnimation();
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
    if (!(await waitForAnimation(token, 720))) return;

    setFlowPhase("season-spinning");
    setAnnouncement(`${nextTeamLabel}이 뽑혔습니다. 연도를 추첨합니다.`);
    playSound("tick");
    if (!(await waitForAnimation(token, 650))) return;

    setFlowPhase("players-dealing");
    setAnnouncement(`${nextSeasonLabel} 선수 카드 네 장을 공개합니다.`);
    for (let index = 1; index <= 4; index += 1) {
      if (!(await waitForAnimation(token, index === 1 ? 120 : 190))) return;
      setRevealedCandidateCount(index);
      playSound("tick");
    }
    if (!(await waitForAnimation(token, 430))) return;
    setFlowPhase("choosing");
    trackAnalytics("draft_round_reached", nextDraft, round.roundNumber);
    setAnnouncement("선수 후보 네 명이 모두 공개되었습니다. 한 명을 선택하세요.");
  };

  const canReplaceCurrentDraft = () => {
    if (
      draft &&
      draft.selectedPlayers.length > 0 &&
      !draft.completed &&
      !window.confirm(
        `지금까지 뽑은 ${draft.selectedPlayers.length}명이 사라집니다. 처음부터 다시 할까요?`,
      )
    ) {
      return false;
    }
    return true;
  };

  const startDraft = (seed?: string) => {
    clearSavedDraftSession(window.localStorage);
    setResumeSession(null);
    cancelAnimations();
    const nextDraft = makeNewDraft(seed);
    const mode: DraftAnalyticsMode = seed ? "challenge" : "free";
    analyticsRunRef.current = createDraftAnalyticsRun(mode);
    setDraft(nextDraft);
    setFlowPhase("team-ready");
    setRevealedCandidateCount(0);
    setPendingPlayerId(null);
    setFeaturedPlayer(null);
    setSwapSourceSlotId(null);
    setNickname("익명 감독");
    setMobilePitchOpen(true);
    setAnnouncement(
      seed
        ? `챌린지 seed ${seed}의 첫 라운드가 준비되었습니다.`
        : "첫 라운드가 준비되었습니다. 팀 뽑기 버튼을 누르세요.",
    );
    trackAnalytics("draft_started", nextDraft);
    playSound("start");
  };

  const startNewDraft = () => {
    if (!canReplaceCurrentDraft()) return;
    if (draft && !isSharedResult) trackAnalytics("draft_retried");
    startDraft();
  };

  const startChallengeDraft = () => {
    if (challengeSeed && canReplaceCurrentDraft()) startDraft(challengeSeed);
  };

  const resumeSavedDraft = () => {
    if (!resumeSession) return;
    analyticsRunRef.current = createDraftAnalyticsRun(
      challengeSeed ? "challenge" : "free",
    );
    cancelAnimations();
    setDraft(resumeSession.state);
    setFlowPhase(
      resumeSession.state.completed
        ? resumeSession.view === "result"
          ? "result"
          : "arranging"
        : "choosing",
    );
    setRevealedCandidateCount(resumeSession.state.completed ? 0 : 4);
    setPendingPlayerId(null);
    setNickname(resumeSession.nickname);
    setMobilePitchOpen(true);
    setSwapSourceSlotId(null);
    setResumeSession(null);
    trackAnalytics("draft_resumed", resumeSession.state);
    setAnnouncement(
      resumeSession.state.completed
        ? "저장한 베스트 XI을 불러왔습니다."
        : `${resumeSession.state.selectedPlayers.length}명까지 진행한 드래프트를 이어갑니다.`,
    );
  };

  const shareChallenge = async () => {
    if (!draft) return;
    const url = createChallengeUrl(window.location.origin, draft.seed);
    try {
      const result = await shareOrCopyUrl({
        title: "HE KNOWS THE BALL 챌린지",
        text: "같은 seed로 역사적인 베스트 XI 드래프트에 도전해 보세요.",
        url,
      });
      trackAnalytics("challenge_shared");
      setAnnouncement(
        result === "shared" ? "챌린지 링크를 공유했습니다." : "챌린지 링크를 복사했습니다.",
      );
    } catch (error) {
      setAnnouncement(
        error instanceof DOMException && error.name === "AbortError"
          ? "챌린지 공유를 취소했습니다."
          : "챌린지 링크를 공유하지 못했습니다.",
      );
    }
  };

  const shareResult = async () => {
    if (!draft?.completed) return;
    try {
      const code = encodeSharedDraftResult(draft, nickname);
      const url = createResultUrl(window.location.origin, code);
      const result = await shareOrCopyUrl({
        title: `${nickname.trim() || "익명 감독"}의 베스트 XI`,
        text: "HE KNOWS THE BALL에서 완성한 역사적인 베스트 XI을 확인해 보세요.",
        url,
      });
      trackAnalytics("result_shared");
      setAnnouncement(
        result === "shared" ? "결과 링크를 공유했습니다." : "결과 링크를 복사했습니다.",
      );
    } catch (error) {
      setAnnouncement(
        error instanceof DOMException && error.name === "AbortError"
          ? "결과 공유를 취소했습니다."
          : "결과 링크를 만들지 못했습니다.",
      );
    }
  };

  const handleDrawAction = async () => {
    if (!draft || !currentRound || !currentPool) return;
    const token = beginAnimation();

    if (flowPhase === "team-ready") {
      setFlowPhase("team-spinning");
      setAnnouncement("첫 번째 팀을 추첨하고 있습니다.");
      playSound("spin");
      if (!(await waitForAnimation(token, 760))) return;
      setFlowPhase("season-ready");
      setAnnouncement(`${teamLabel}이 뽑혔습니다. 이제 연도를 직접 뽑으세요.`);
      playSound("tick");
      return;
    }

    if (flowPhase === "season-ready") {
      setFlowPhase("season-spinning");
      setAnnouncement("연도를 추첨하고 있습니다.");
      playSound("spin");
      if (!(await waitForAnimation(token, 680))) return;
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
      if (!(await waitForAnimation(token, 470))) return;
      if (nextCount === 4) {
        setFlowPhase("choosing");
        trackAnalytics("draft_round_reached", draft, currentRound.roundNumber);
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
      setSwapSourceSlotId(null);
      setDraggedSlotId(null);
      setDragTargetSlotId(null);
      const nextDraft = selectDraftPlayer(draft, pendingPlayerId);
      const token = beginAnimation();
      setPendingPlayerId(null);
      setFlowPhase("hero");
      setFeaturedPlayer({ candidate: player, phase: "spotlight", slotId: currentRound.slot.id });
      setAnnouncement(`${player.name} 카드가 공개되었습니다.`);
      playSound("reveal");
      if (!(await waitForAnimation(token, 920))) return;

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
      if (!(await waitForAnimation(token, 620))) return;

      setDraft(nextDraft);
      setFeaturedPlayer(null);
      if (nextDraft.completed) {
        trackAnalytics("draft_completed", nextDraft);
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
      setSwapSourceSlotId(null);
      setDraggedSlotId(null);
      setDragTargetSlotId(null);
      const nextDraft = rerollDraftRound(draft);
      trackAnalytics("reroll_used", nextDraft, draft.currentRound?.roundNumber);
      const token = beginAnimation();
      setFlowPhase("rerolling");
      setPendingPlayerId(null);
      setAnnouncement("슬롯 머신이 새 팀과 선수 후보를 뽑고 있습니다.");
      playSound("spin");
      if (!(await waitForAnimation(token, 1120))) return;

      setDraft(nextDraft);
      setRevealedCandidateCount(0);
      setFlowPhase("players-dealing");
      for (let index = 1; index <= 4; index += 1) {
        if (!(await waitForAnimation(token, index === 1 ? 100 : 170))) return;
        setRevealedCandidateCount(index);
        playSound("tick");
      }
      if (!(await waitForAnimation(token, 360))) return;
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
    if (!draft || !lineupEditingEnabled || sourceSlotId === targetSlotId) {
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
      const nextDraft = swapDraftPlayerSlots(draft, sourceSlotId, targetSlotId);
      setDraft(nextDraft);
      trackAnalytics("lineup_swapped", nextDraft);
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
    if (!lineupEditingEnabled || !selectedBySlot.has(slotId)) return;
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
    if (!lineupEditingEnabled) {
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
    trackAnalytics("lineup_finalized");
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
      link.download = "he-knows-the-ball-best-xi.png";
      link.click();
      trackAnalytics("image_saved");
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
              팀과 연도, 선수 카드를 직접 뽑으세요. 드래프트 도중에도 이미 영입한
              필드 플레이어끼리 자리를 바꾸며 나만의 포메이션을 완성할 수 있습니다.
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
              <div className={`pitch ${lineupEditingEnabled ? "swap-mode" : ""}`} aria-label="4-3-3 포메이션 보드">
                <div className="pitch-shade" aria-hidden="true" />
                <div className="pitch-outline" aria-hidden="true" />
                <div className="pitch-halfway" aria-hidden="true" />
                <div className="pitch-circle" aria-hidden="true" />
                <div className="penalty-box penalty-top" aria-hidden="true" />
                <div className="penalty-box penalty-bottom" aria-hidden="true" />
                {DRAFT_SLOTS.map((slot, index) => {
                  const player = selectedBySlot.get(slot.id);
                  const team = player ? TEAM_SEASON_BY_ID[player.teamSeasonId] : null;
                  const canSwap = Boolean(lineupEditingEnabled && player && slot.group !== "GK");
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
                              <span className="slot-initials">{getPlayerInitials(player.name)}</span>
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
                {lineupEditingEnabled
                  ? swapSourceSlotId
                    ? "교체할 두 번째 선수를 선택하세요"
                    : "드래그 또는 두 번 탭해서 포지션 교체"
                  : draft
                    ? pickedOutfieldCount < 2
                      ? `${pickedCount}명 영입 · 필드 선수 2명부터 자리 교체 가능`
                      : `${pickedCount}명 영입 · 다음 후보 공개 후 자리 교체 가능`
                    : "START를 누르면 추첨이 시작됩니다"}
              </span>
              {draft && (
                <div className="pitch-footer-actions">
                  <button className="text-button" type="button" onClick={shareChallenge}>챌린지 공유</button>
                  {isSharedResult ? (
                    <Link className="text-button" href={`/play?seed=${encodeURIComponent(draft.seed)}`}>같은 seed 도전</Link>
                  ) : (
                    <button className="text-button" type="button" onClick={startNewDraft}>처음부터 다시</button>
                  )}
                </div>
              )}
            </div>

            {draft && pickedOutfieldCount >= 2 && (
              <p className="swap-hint">선택 단계와 완주 후에는 영입한 필드 플레이어끼리 자유롭게 바꿀 수 있으며, 골키퍼는 GK 슬롯에 고정됩니다.</p>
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
                {challengeSeed && (
                  <div className="resume-card challenge-card">
                    <span>SEED CHALLENGE</span>
                    <strong title={challengeSeed}>{challengeSeed}</strong>
                    <small>같은 시작점, 선택에 따라 달라지는 다음 후보</small>
                    <button
                      disabled={!storageReady}
                      onClick={startChallengeDraft}
                      type="button"
                    >
                      챌린지 시작
                    </button>
                  </div>
                )}
                {resumeSession && (
                  <div className="resume-card" role="status">
                    <span>저장된 드래프트</span>
                    <strong>{resumeSession.state.selectedPlayers.length} / 11 영입</strong>
                    <small>
                      {new Intl.DateTimeFormat("ko-KR", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(resumeSession.savedAt))}
                    </small>
                    <button onClick={resumeSavedDraft} type="button">
                      {resumeSession.state.completed ? "완성 스쿼드 보기" : "이어서 하기"}
                    </button>
                  </div>
                )}
                <button
                  className="start-button"
                  disabled={!storageReady}
                  onClick={startNewDraft}
                  type="button"
                >
                  <span>{resumeSession || challengeSeed ? "랜덤 새 드래프트" : "START · 드래프트 시작"}</span><b aria-hidden="true">→</b>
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
                <h2 ref={resultTitleRef} tabIndex={-1}>{isSharedResult ? `${nickname}의 4-3-3` : "나만의 4-3-3 완성"}</h2>
                <p className="result-lede">
                  {isSharedResult
                    ? "검증된 액션 로그로 다시 만든 공유 스쿼드입니다."
                    : "선수 선택과 포지션 배치가 끝났습니다. 이름을 붙이고 이미지로 남겨보세요."}
                </p>
                <div className="title-card">
                  <span>나의 스쿼드 칭호</span><strong>{squadTitle}</strong>
                  <small>서로 다른 시대와 클럽이 만든 단 하나의 조합</small>
                </div>
                <label className="nickname-field">
                  <span>감독 닉네임</span>
                  <input maxLength={20} onChange={(event) => setNickname(event.target.value)} placeholder="익명 감독" readOnly={isSharedResult} type="text" value={nickname} />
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
                  <button className="secondary-button" onClick={shareResult} type="button">결과 링크 공유</button>
                  {isSharedResult ? (
                    <Link className="secondary-button" href={`/play?seed=${encodeURIComponent(draft.seed)}`}>같은 seed로 도전</Link>
                  ) : (
                    <>
                      <button className="secondary-button" onClick={() => setFlowPhase("arranging")} type="button">포지션 다시 편집</button>
                      <button className="secondary-button" onClick={startNewDraft} type="button">새 드래프트 시작</button>
                    </>
                  )}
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
                        ? "한 명을 선택해 확정하세요. 왼쪽 보드에서는 이미 뽑은 필드 플레이어의 자리를 지금도 바꿀 수 있습니다."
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

                {draft && flowPhase === "choosing" && (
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
                  <p>리롤은 한 게임에 <strong>{MAX_REROLLS}회</strong>. 핵심선수는 낮은 확률로 등장하며, 선택 단계마다 이미 뽑은 필드 플레이어끼리 자유롭게 교체합니다.</p>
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
          <p>11명을 뽑는 동안에도, 마지막 완주 뒤에도 당신의 방식으로 포지션을 완성하세요.</p>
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
