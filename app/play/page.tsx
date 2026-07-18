import DraftBoard from "../../components/draft/DraftBoard";
import { normalizeChallengeSeed } from "../../lib/challenge-link";

interface PlayPageProps {
  searchParams: Promise<{ seed?: string | string[] }>;
}

export default async function PlayPage({ searchParams }: PlayPageProps) {
  const parameters = await searchParams;
  const rawSeed = Array.isArray(parameters.seed) ? parameters.seed[0] : parameters.seed;
  return <DraftBoard initialSeed={normalizeChallengeSeed(rawSeed)} />;
}
