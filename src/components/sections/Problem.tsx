import { Eyebrow, Section } from "@/components/ui/Section";

/*
 * Paraphrased from user interviews. Names are withheld here on purpose —
 * only the attributed quote in the trust section carries a (pseudonymous)
 * speaker.
 */
const PAIN_POINTS = [
  {
    quote: "턱이나 자전거는 지팡이가 닿고 나서야 압니다. 그때는 이미 늦어요.",
    context: "무릎 높이 위의 장애물은 지팡이에 걸리지 않습니다.",
  },
  {
    quote: "혼자 나갔다가 길을 잃으면, 도와줄 사람을 찾는 것부터가 일입니다.",
    context: "가족은 어디쯤 계신지 알 방법이 없습니다.",
  },
  {
    quote: "한 번 넘어진 뒤로는, 나가는 게 겁이 납니다.",
    context: "넘어져도 알리지 못하면 위험은 몇 배가 됩니다.",
  },
];

export function Problem() {
  return (
    <Section
      id="problem"
      labelledBy="problem-title"
      /*
       * This is the darkest section, so it gets a readability scrim over the
       * particle field — faded in and out at the edges rather than a flat
       * panel, which would draw a hard seam across the background.
       */
      className="bg-[linear-gradient(to_bottom,transparent_0%,var(--color-ink-navy)_14%,var(--color-ink-navy)_86%,transparent_100%)]"
    >
      <Eyebrow tone="grey">The Problem</Eyebrow>

      <h2
        id="problem-title"
        className="font-display text-3xl leading-snug font-bold text-mist-white sm:text-4xl"
      >
        지팡이는 길을 알려주지 않습니다
      </h2>

      <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist-white/80">
        두드림은 시각장애인과 보호자 인터뷰에서 시작했습니다. 반복해서 들은
        이야기는 세 가지였습니다.
      </p>

      <ul className="mt-14 flex flex-col gap-10">
        {PAIN_POINTS.map((point, index) => (
          <li
            key={point.quote}
            data-reveal
            className="border-l-2 border-stone-grey/35 pl-6 sm:pl-8"
          >
            <p className="mb-3 font-mono text-sm text-stone-grey">
              {String(index + 1).padStart(2, "0")}
            </p>
            <blockquote className="font-display text-xl leading-relaxed text-mist-white sm:text-2xl">
              “{point.quote}”
            </blockquote>
            <p className="mt-3 text-lg leading-relaxed text-mist-white/75">
              {point.context}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
