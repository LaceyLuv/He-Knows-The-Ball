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
      "11번의 선택으로 완성하는 나만의 4-3-3. 축구 역사 속 팀·시즌에서 선수를 드래프트하세요.",
    applicationName: "HE KNOWS THE BALL",
    openGraph: {
      type: "website",
      locale: "ko_KR",
      title: "HE KNOWS THE BALL",
      description: "축구 역사 속 선수들로 나만의 4-3-3을 완성하세요.",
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
      description: "축구 역사 속 선수들로 나만의 4-3-3을 완성하세요.",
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
