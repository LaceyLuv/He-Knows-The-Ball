export const MAX_CHALLENGE_SEED_LENGTH = 128;

export function normalizeChallengeSeed(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const seed = value.trim();
  if (
    seed.length === 0 ||
    seed.length > MAX_CHALLENGE_SEED_LENGTH ||
    /[\u0000-\u001f\u007f]/.test(seed)
  ) {
    return null;
  }
  return seed;
}

export function createChallengeUrl(origin: string, seed: string): string {
  const normalizedSeed = normalizeChallengeSeed(seed);
  if (!normalizedSeed) throw new Error("A valid challenge seed is required.");
  const url = new URL("/play", origin);
  url.searchParams.set("seed", normalizedSeed);
  return url.toString();
}
