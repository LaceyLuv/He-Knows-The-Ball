import type { FreeDraftState } from "../app/game-data.ts";
import {
  createDraftActionLog,
  normalizeDraftActionLog,
  replayDraftActionLog,
  type DraftActionLog,
} from "../domain/draft/replay.ts";

export const RESULT_CODE_FORMAT_VERSION = 1;
export const MAX_RESULT_CODE_LENGTH = 8_192;

export interface SharedDraftResult {
  nickname: string;
  draft: FreeDraftState;
  actionLog: DraftActionLog;
}

function normalizeNickname(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const nickname = value.trim().slice(0, 20);
  return nickname || "익명 감독";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(code: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(code)) throw new Error("The result code is invalid.");
  const padding = "=".repeat((4 - (code.length % 4)) % 4);
  const binary = atob(code.replace(/-/g, "+").replace(/_/g, "/") + padding);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function encodeSharedDraftResult(
  draft: FreeDraftState,
  nickname: string,
): string {
  if (!draft.completed) throw new Error("Only completed drafts can be shared as results.");
  const payload = {
    resultVersion: RESULT_CODE_FORMAT_VERSION,
    nickname: normalizeNickname(nickname) ?? "익명 감독",
    ...createDraftActionLog(draft),
  };
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}

export function decodeSharedDraftResult(code: string): SharedDraftResult | null {
  if (
    typeof code !== "string" ||
    code.length === 0 ||
    code.length > MAX_RESULT_CODE_LENGTH
  ) {
    return null;
  }
  try {
    const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(
      base64UrlToBytes(code),
    )) as Record<string, unknown>;
    if (value.resultVersion !== RESULT_CODE_FORMAT_VERSION) return null;
    const nickname = normalizeNickname(value.nickname);
    if (!nickname) return null;
    const actionLog = normalizeDraftActionLog(value);
    const draft = replayDraftActionLog(actionLog);
    if (!draft.completed) return null;
    return { nickname, draft, actionLog };
  } catch {
    return null;
  }
}

export function createResultUrl(origin: string, code: string): string {
  if (!decodeSharedDraftResult(code)) throw new Error("A valid result code is required.");
  return new URL(`/result/${code}`, origin).toString();
}
