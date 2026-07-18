import { CONTENT_VERSION } from "../content/version.ts";
import { ENGINE_VERSION } from "../domain/draft/replay.ts";

export const DRAFT_ANALYTICS_SCHEMA_VERSION = 1;
export const DRAFT_ANALYTICS_STORAGE_KEY = "he-knows-the-ball:draft-analytics:v1";
export const DRAFT_ANALYTICS_SESSION_KEY = "he-knows-the-ball:analytics-session:v1";
export const MAX_DRAFT_ANALYTICS_QUEUE_LENGTH = 100;
const MAX_TRACKED_REROLLS = 2;

export const DRAFT_ANALYTICS_EVENTS = [
  "draft_started",
  "draft_round_reached",
  "reroll_used",
  "draft_completed",
  "lineup_swapped",
  "lineup_finalized",
  "image_saved",
  "challenge_shared",
  "result_shared",
  "draft_resumed",
  "draft_retried",
] as const;

export type DraftAnalyticsEventName = (typeof DRAFT_ANALYTICS_EVENTS)[number];
export type DraftAnalyticsMode = "free" | "challenge";

export interface DraftAnalyticsEvent {
  schemaVersion: typeof DRAFT_ANALYTICS_SCHEMA_VERSION;
  eventId: string;
  event: DraftAnalyticsEventName;
  occurredAt: string;
  sessionId: string;
  runId: string;
  contentVersion: typeof CONTENT_VERSION;
  engineVersion: typeof ENGINE_VERSION;
  mode: DraftAnalyticsMode;
  elapsedMs: number;
  pickedCount: number;
  rerollsUsed: number;
  roundNumber?: number;
}

export interface DraftAnalyticsRun {
  runId: string;
  startedAtMs: number;
  mode: DraftAnalyticsMode;
}

export interface DraftAnalyticsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface TrackDraftAnalyticsInput {
  event: DraftAnalyticsEventName;
  run: DraftAnalyticsRun;
  pickedCount: number;
  rerollsUsed: number;
  roundNumber?: number;
}

export interface TrackDraftAnalyticsOptions {
  storage?: DraftAnalyticsStorage | null;
  sessionStorage?: DraftAnalyticsStorage | null;
  now?: Date;
  randomId?: () => string;
  endpoint?: string | null;
  origin?: string;
  sendBeacon?: (url: string, data: Blob) => boolean;
  dispatch?: (event: DraftAnalyticsEvent) => void;
}

const EVENT_NAMES = new Set<string>(DRAFT_ANALYTICS_EVENTS);
const MAX_ELAPSED_MS = 7 * 24 * 60 * 60 * 1_000;

function clampInteger(value: number, minimum: number, maximum: number): number {
  if (!Number.isFinite(value)) return minimum;
  return Math.min(maximum, Math.max(minimum, Math.trunc(value)));
}

function defaultRandomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replaceAll("-", "");
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
}

function makeId(prefix: "event" | "run" | "session", randomId: () => string): string {
  const token = randomId().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  return `${prefix}_${token || defaultRandomId()}`;
}

function isAnalyticsId(value: unknown, prefix: "event" | "run" | "session"): value is string {
  return typeof value === "string" && new RegExp(`^${prefix}_[a-zA-Z0-9_-]{6,80}$`).test(value);
}

function isDraftAnalyticsEvent(value: unknown): value is DraftAnalyticsEvent {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const candidate = value as Partial<DraftAnalyticsEvent>;
  return (
    candidate.schemaVersion === DRAFT_ANALYTICS_SCHEMA_VERSION &&
    isAnalyticsId(candidate.eventId, "event") &&
    typeof candidate.event === "string" &&
    EVENT_NAMES.has(candidate.event) &&
    typeof candidate.occurredAt === "string" &&
    Number.isFinite(Date.parse(candidate.occurredAt)) &&
    isAnalyticsId(candidate.sessionId, "session") &&
    isAnalyticsId(candidate.runId, "run") &&
    candidate.contentVersion === CONTENT_VERSION &&
    candidate.engineVersion === ENGINE_VERSION &&
    (candidate.mode === "free" || candidate.mode === "challenge") &&
    Number.isInteger(candidate.elapsedMs) &&
    Number(candidate.elapsedMs) >= 0 &&
    Number.isInteger(candidate.pickedCount) &&
    Number(candidate.pickedCount) >= 0 &&
    Number(candidate.pickedCount) <= 11 &&
    Number.isInteger(candidate.rerollsUsed) &&
    Number(candidate.rerollsUsed) >= 0 &&
    Number(candidate.rerollsUsed) <= MAX_TRACKED_REROLLS &&
    (candidate.roundNumber === undefined ||
      (Number.isInteger(candidate.roundNumber) &&
        Number(candidate.roundNumber) >= 1 &&
        Number(candidate.roundNumber) <= 11))
  );
}

function defaultStorage(): DraftAnalyticsStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function defaultSessionStorage(): DraftAnalyticsStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function getOrCreateSessionId(
  storage: DraftAnalyticsStorage | null,
  randomId: () => string,
): string {
  if (storage) {
    try {
      const existing = storage.getItem(DRAFT_ANALYTICS_SESSION_KEY);
      if (isAnalyticsId(existing, "session")) return existing;
    } catch {
      // Storage may be disabled. The in-memory event can still be dispatched or sent.
    }
  }

  const sessionId = makeId("session", randomId);
  if (storage) {
    try {
      storage.setItem(DRAFT_ANALYTICS_SESSION_KEY, sessionId);
    } catch {
      // Analytics must never interrupt the draft when storage is unavailable.
    }
  }
  return sessionId;
}

function normalizeEndpoint(endpoint: string | null | undefined, origin: string): string | null {
  if (!endpoint || !origin) return null;
  try {
    const originUrl = new URL(origin);
    const endpointUrl = new URL(endpoint, originUrl);
    if (
      endpointUrl.origin !== originUrl.origin ||
      !["http:", "https:"].includes(endpointUrl.protocol)
    ) {
      return null;
    }
    return endpointUrl.toString();
  } catch {
    return null;
  }
}

function configuredEndpoint(): string | null {
  if (typeof process === "undefined") return null;
  return process.env.NEXT_PUBLIC_DRAFT_ANALYTICS_ENDPOINT ?? null;
}

export function createDraftAnalyticsRun(
  mode: DraftAnalyticsMode,
  options: Pick<TrackDraftAnalyticsOptions, "now" | "randomId"> = {},
): DraftAnalyticsRun {
  const now = options.now ?? new Date();
  const randomId = options.randomId ?? defaultRandomId;
  return {
    runId: makeId("run", randomId),
    startedAtMs: now.getTime(),
    mode,
  };
}

export function readDraftAnalyticsQueue(
  storage: DraftAnalyticsStorage,
): DraftAnalyticsEvent[] {
  try {
    const serialized = storage.getItem(DRAFT_ANALYTICS_STORAGE_KEY);
    if (!serialized) return [];
    const parsed = JSON.parse(serialized) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isDraftAnalyticsEvent).slice(-MAX_DRAFT_ANALYTICS_QUEUE_LENGTH);
  } catch {
    return [];
  }
}

function enqueueDraftAnalyticsEvent(
  storage: DraftAnalyticsStorage | null,
  event: DraftAnalyticsEvent,
): void {
  if (!storage) return;
  try {
    const queue = [...readDraftAnalyticsQueue(storage), event].slice(
      -MAX_DRAFT_ANALYTICS_QUEUE_LENGTH,
    );
    storage.setItem(DRAFT_ANALYTICS_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // Quota and privacy-mode failures are non-fatal by design.
  }
}

export function trackDraftAnalyticsEvent(
  input: TrackDraftAnalyticsInput,
  options: TrackDraftAnalyticsOptions = {},
): DraftAnalyticsEvent {
  const now = options.now ?? new Date();
  const randomId = options.randomId ?? defaultRandomId;
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  const sessionStorage = options.sessionStorage === undefined
    ? defaultSessionStorage()
    : options.sessionStorage;
  const sessionId = getOrCreateSessionId(sessionStorage, randomId);
  const roundNumber = input.roundNumber === undefined
    ? undefined
    : clampInteger(input.roundNumber, 1, 11);
  const event: DraftAnalyticsEvent = {
    schemaVersion: DRAFT_ANALYTICS_SCHEMA_VERSION,
    eventId: makeId("event", randomId),
    event: input.event,
    occurredAt: now.toISOString(),
    sessionId,
    runId: input.run.runId,
    contentVersion: CONTENT_VERSION,
    engineVersion: ENGINE_VERSION,
    mode: input.run.mode,
    elapsedMs: clampInteger(now.getTime() - input.run.startedAtMs, 0, MAX_ELAPSED_MS),
    pickedCount: clampInteger(input.pickedCount, 0, 11),
    rerollsUsed: clampInteger(input.rerollsUsed, 0, MAX_TRACKED_REROLLS),
    ...(roundNumber === undefined ? {} : { roundNumber }),
  };

  enqueueDraftAnalyticsEvent(storage, event);

  const dispatch = options.dispatch ?? (
    typeof window === "undefined"
      ? undefined
      : (trackedEvent: DraftAnalyticsEvent) => {
          window.dispatchEvent(
            new CustomEvent("he-knows-the-ball:draft-analytics", { detail: trackedEvent }),
          );
        }
  );
  try {
    dispatch?.(event);
  } catch {
    // Third-party listeners cannot be allowed to break the game flow.
  }

  const origin = options.origin ?? (typeof window === "undefined" ? "" : window.location.origin);
  const endpoint = normalizeEndpoint(options.endpoint ?? configuredEndpoint(), origin);
  const sendBeacon = options.sendBeacon ?? (
    typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function"
      ? undefined
      : navigator.sendBeacon.bind(navigator)
  );
  if (endpoint && sendBeacon) {
    try {
      sendBeacon(endpoint, new Blob([JSON.stringify(event)], { type: "application/json" }));
    } catch {
      // The capped local queue remains available when delivery fails.
    }
  }

  return event;
}
