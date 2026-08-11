import { Eyebrow, Section } from "@/components/ui/Section";

export function Trust() {
  return (
    <Section id="trust" labelledBy="trust-title">
      <Eyebrow tone="teal">Why We Built It</Eyebrow>

      <h2 id="trust-title" className="sr-only">
        사용자 인터뷰
      </h2>

      <figure data-reveal className="border-l-2 border-warm-glow/60 pl-6 sm:pl-10">
        <blockquote className="font-display text-2xl leading-relaxed text-mist-white sm:text-3xl sm:leading-relaxed">
          “앞이 안 보이는 것보다, 앞을 모르는 게 더 무섭습니다. 한 걸음 앞만
          알아도 걸음이 달라져요.”
        </blockquote>

        <figcaption className="mt-8 text-lg leading-relaxed text-mist-white/75">
          <span className="font-medium text-mist-white">김O수 님</span>
          <span className="mx-2 text-stone-grey/60">·</span>
          흰지팡이 사용 12년
          <span className="mt-2 block font-mono text-sm text-stone-grey">
            사전 인터뷰 참여자 · 본인 동의 하에 가명으로 인용했습니다.
          </span>
        </figcaption>
      </figure>
    </Section>
  );
}
