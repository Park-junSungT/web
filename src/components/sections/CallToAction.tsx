import { Eyebrow, Section } from "@/components/ui/Section";
import { PreorderForm } from "./PreorderForm";

export function CallToAction() {
  return (
    <Section id="preorder" labelledBy="preorder-title" className="pb-32">
      <div className="rounded-3xl border border-mist-white/12 bg-deep-indigo/85 p-8 backdrop-blur-[2px] sm:p-12">
        <Eyebrow>Pre-order</Eyebrow>

        <h2
          id="preorder-title"
          className="font-display text-3xl leading-snug font-bold text-mist-white sm:text-4xl"
        >
          지금 등록하고 첫 사용자가 되어보세요
        </h2>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist-white/80">
          두드림은 출시 준비 중입니다. 이메일을 남겨주시면 출시 소식과 사전예약
          혜택을 가장 먼저 보내드립니다.
        </p>

        <div className="mt-10">
          <PreorderForm />
        </div>
      </div>
    </Section>
  );
}
