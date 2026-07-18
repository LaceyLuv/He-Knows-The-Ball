import Link from "next/link";

import DraftBoard from "../../../components/draft/DraftBoard";
import { decodeSharedDraftResult } from "../../../lib/share-codec";

interface ResultPageProps {
  params: Promise<{ code: string }>;
}

export default async function ResultPage({ params }: ResultPageProps) {
  const { code } = await params;
  const result = decodeSharedDraftResult(code);
  if (!result) {
    return (
      <main className="invalid-result-page">
        <p>RESULT LINK ERROR</p>
        <h1>이 결과 링크를 열 수 없습니다.</h1>
        <span>코드가 손상되었거나 현재 게임 버전과 맞지 않습니다.</span>
        <Link href="/">새 드래프트 시작</Link>
      </main>
    );
  }
  return <DraftBoard initialSharedResult={result} />;
}
