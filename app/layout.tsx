import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);

  return {
    metadataBase,
    title: "HE KNOWS THE BALL | 축구 역사 랜덤 드래프트",
    description:
      "팀과 연도, 선수 카드를 직접 뽑고 11명을 모두 영입한 뒤 포지션을 자유롭게 배치하는 축구 역사 드래프트.",
    applicationName: "HE KNOWS THE BALL",
    openGraph: {
      type: "website",
      locale: "ko_KR",
      title: "HE KNOWS THE BALL",
      description: "11명을 먼저 뽑고, 드래그로 나만의 4-3-3을 완성하세요.",
      images: [
        {
          url: new URL("/og.png", metadataBase).toString(),
          width: 1200,
          height: 630,
          alt: "HE KNOWS THE BALL 축구 역사 랜덤 드래프트",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "HE KNOWS THE BALL",
      description: "11명을 먼저 뽑고, 드래그로 나만의 4-3-3을 완성하세요.",
      images: [new URL("/og.png", metadataBase).toString()],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
