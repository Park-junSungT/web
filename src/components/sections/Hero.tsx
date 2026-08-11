import { Eyebrow } from "@/components/ui/Section";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[92svh] items-center px-6 py-28 sm:px-8"
    >
      <div className="mx-auto w-full max-w-3xl">
        <Eyebrow>DoDream · 스마트 지팡이</Eyebrow>

        <h1
          id="hero-title"
          className="font-display text-[2.75rem] leading-[1.25] font-bold text-mist-white sm:text-6xl sm:leading-[1.2]"
        >
          시야를 밝히는 지팡이
        </h1>

        <p className="mt-8 max-w-xl text-xl leading-relaxed text-mist-white/85 sm:text-2xl">
          안 보이던 길이, 한 걸음마다 밝아집니다.
        </p>

        <p className="mt-5 max-w-xl text-lg leading-relaxed text-mist-white/80">
          장애물을 먼저 알아채고, 가족에게 위치를 전하고, 넘어지면 즉시
          알립니다. 두드림은 걷는 일을 다시 편안하게 만듭니다.
        </p>

        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a
            href="#preorder"
            className="inline-flex items-center justify-center rounded-xl bg-warm-glow px-8 py-4 text-lg font-semibold text-ink-navy transition-colors hover:bg-[#ffc07d] focus-visible:outline-offset-4"
          >
            사전예약 신청하기
          </a>
          <a
            href="#features"
            className="inline-flex items-center justify-center rounded-xl border border-mist-white/25 px-8 py-4 text-lg font-medium text-mist-white transition-colors hover:border-mist-white/50 hover:bg-mist-white/5"
          >
            기능 먼저 살펴보기
          </a>
        </div>
      </div>
    </section>
  );
}
