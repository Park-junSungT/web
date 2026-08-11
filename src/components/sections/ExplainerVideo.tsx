"use client";

import { useRef, useState } from "react";

import { useInView } from "@/lib/scroll";
import {
  BRIDGE_VIDEO_CAPTIONS_URL,
  BRIDGE_VIDEO_POSTER_URL,
  BRIDGE_VIDEO_URL,
} from "@/lib/tokens";

/**
 * Explainer video with two deliberate gates:
 *
 * 1. Nothing — not even the poster — is requested until the section scrolls
 *    into view.
 * 2. Nothing plays until the visitor presses play. No autoplay, ever.
 *
 * The `<video>` element itself is only mounted on that press, so `preload`
 * heuristics never get a chance to pull bytes early.
 */
export function ExplainerVideo() {
  const { ref, inView } = useInView<HTMLDivElement>("0px 0px -10% 0px");
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const frameClass =
    "relative aspect-video w-full overflow-hidden rounded-2xl border border-mist-white/12 bg-deep-indigo";

  if (!BRIDGE_VIDEO_URL) {
    return (
      <div ref={ref} className={frameClass}>
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-lg font-medium text-mist-white">
            설명 영상 자리
          </p>
          <p className="max-w-sm text-base leading-relaxed text-stone-grey">
            영상 파일을 준비한 뒤{" "}
            <code className="font-mono text-sm text-signal-teal">
              NEXT_PUBLIC_BRIDGE_VIDEO_URL
            </code>{" "}
            환경 변수를 지정하면 이 자리에 재생 버튼이 나타납니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={frameClass}>
      {playing ? (
        <video
          ref={videoRef}
          className="h-full w-full"
          controls
          autoPlay
          playsInline
          preload="auto"
          poster={BRIDGE_VIDEO_POSTER_URL ?? undefined}
        >
          <source src={BRIDGE_VIDEO_URL} type="video/mp4" />
          {BRIDGE_VIDEO_CAPTIONS_URL ? (
            <track
              kind="captions"
              src={BRIDGE_VIDEO_CAPTIONS_URL}
              srcLang="ko"
              label="한국어 자막"
              default
            />
          ) : null}
          이 브라우저는 영상 재생을 지원하지 않습니다.
        </video>
      ) : (
        <>
          {/* Poster is a plain background image so it is fetched only once
              `inView` flips — an <img> would load as soon as it mounted. */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={
              inView && BRIDGE_VIDEO_POSTER_URL
                ? { backgroundImage: `url(${BRIDGE_VIDEO_POSTER_URL})` }
                : undefined
            }
          />
          <div className="absolute inset-0 bg-ink-navy/55" />

          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-mist-white transition-colors hover:bg-mist-white/5"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-warm-glow text-ink-navy">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="ml-1 h-9 w-9"
                fill="currentColor"
              >
                <path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.5-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14Z" />
              </svg>
            </span>
            <span className="text-lg font-medium">
              두드림 설명 영상 재생 (1분 20초)
            </span>
          </button>
        </>
      )}
    </div>
  );
}
