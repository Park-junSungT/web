import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

/*
 * Pretendard and Gowun Batang are self-hosted as page-exact subsets and
 * declared in `fonts.css` — not loaded through `next/font`. Google serves
 * both Korean families as ~90 unicode-range slices, and `next/font` emits a
 * <link rel="preload"> for every one of them: 95 requests and ~2 MB before
 * first paint. See scripts/build-fonts.mjs.
 *
 * JetBrains Mono stays here because it is Latin-only, so its named subset
 * really is a single small file.
 */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "두드림 — 시야를 밝히는 지팡이",
  description:
    "장애물 감지, 실시간 위치공유, 낙상감지를 담은 스마트 지팡이 두드림. 사전예약을 신청하고 첫 사용자가 되어보세요.",
  keywords: [
    "두드림",
    "스마트 지팡이",
    "시각장애",
    "장애물 감지",
    "낙상감지",
    "위치공유",
  ],
  openGraph: {
    title: "두드림 — 시야를 밝히는 지팡이",
    description:
      "안 보이던 길이 한 걸음마다 밝아집니다. 스마트 지팡이 두드림 사전예약.",
    locale: "ko_KR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={jetbrainsMono.variable}>
      <head>
        {/*
         * The hero headline is the LCP element, so its two families are
         * fetched at highest priority rather than waiting for the CSS to be
         * parsed and matched.
         */}
        <link
          rel="preload"
          href="/fonts/pretendard-subset.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/gowun-batang-700-subset.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-lg focus:bg-warm-glow focus:px-5 focus:py-3 focus:text-base focus:font-semibold focus:text-ink-navy"
        >
          본문으로 건너뛰기
        </a>
        {children}
      </body>
    </html>
  );
}
