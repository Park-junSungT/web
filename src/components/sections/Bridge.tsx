import { Eyebrow, Section } from "@/components/ui/Section";
import { ExplainerVideo } from "./ExplainerVideo";

export function Bridge() {
  return (
    <Section id="bridge" labelledBy="bridge-title">
      <div className="text-center">
        <Eyebrow tone="teal">The Turn</Eyebrow>

        <h2
          id="bridge-title"
          className="font-display text-3xl leading-snug font-bold text-mist-white sm:text-5xl"
        >
          두드림이 함께 걷습니다
        </h2>

        <p className="mx-auto mt-7 max-w-lg text-lg leading-relaxed text-mist-white/80">
          지팡이가 먼저 길을 읽고, 한 걸음 앞을 알려줍니다.
        </p>
      </div>

      <div className="mt-16" data-reveal>
        <ExplainerVideo />
      </div>
    </Section>
  );
}
