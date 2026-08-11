import type { ReactNode } from "react";

import { Eyebrow, Section } from "@/components/ui/Section";

type Feature = {
  title: string;
  /** The single number that carries the claim. */
  stat: string;
  statLabel: string;
  body: string;
  tone: "warm" | "teal";
  icon: ReactNode;
};

const ObstacleIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
    <path d="M12 3v3" stroke="currentColor" strokeLinecap="round" />
    <path
      d="M5.5 9.5a9 9 0 0 1 13 0M8 13a5.5 5.5 0 0 1 8 0"
      stroke="currentColor"
      strokeLinecap="round"
    />
    <circle cx="12" cy="17.5" r="1.6" fill="currentColor" />
  </svg>
);

const LocationIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
    <path
      d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"
      stroke="currentColor"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="2.6" stroke="currentColor" />
  </svg>
);

const FallIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="1.6">
    <circle cx="12" cy="5" r="2.2" stroke="currentColor" />
    <path
      d="M4 19h6.5l3-5 3.5 2M9 9.5 13.5 8l3 3.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FEATURES: Feature[] = [
  {
    title: "장애물 감지",
    stat: "0.3초",
    statLabel: "반응 속도",
    body: "지팡이가 닿기 전에 앞과 위쪽의 장애물을 읽고, 손잡이 진동과 소리로 알립니다. 무릎 위 높이의 간판이나 열린 문도 놓치지 않습니다.",
    tone: "warm",
    icon: ObstacleIcon,
  },
  {
    title: "위치 공유",
    stat: "실시간",
    statLabel: "보호자 연동",
    body: "지금 어디를 걷고 있는지 가족에게 실시간으로 전달됩니다. 길을 잃었을 때 먼저 연락하지 않아도 됩니다.",
    tone: "teal",
    icon: LocationIcon,
  },
  {
    title: "낙상 감지",
    stat: "즉시",
    statLabel: "보호자 알림",
    body: "넘어짐이 감지되면 등록된 보호자에게 위치와 함께 곧바로 알림이 갑니다. 일어나기 어려운 순간에 필요한 연락입니다.",
    tone: "warm",
    icon: FallIcon,
  },
];

function FeatureCard({ feature }: { feature: Feature }) {
  const accent =
    feature.tone === "warm" ? "text-warm-glow" : "text-signal-teal";
  const ring =
    feature.tone === "warm"
      ? "border-warm-glow/30 bg-warm-glow/10"
      : "border-signal-teal/30 bg-signal-teal/10";

  return (
    <li
      data-reveal
      className="rounded-2xl border border-mist-white/12 bg-deep-indigo/80 p-8 backdrop-blur-[2px]"
    >
      <span
        className={`mb-6 flex h-14 w-14 items-center justify-center rounded-xl border ${ring} ${accent}`}
      >
        <span className="h-7 w-7">{feature.icon}</span>
      </span>

      <h3 className="font-display text-2xl font-bold text-mist-white">
        {feature.title}
      </h3>

      {/* Stacked rather than inline: side by side, a stat like "실시간"
          wraps mid-word in a narrow card. */}
      <p className="mt-3">
        <span
          className={`block font-mono text-3xl font-bold whitespace-nowrap ${accent}`}
        >
          {feature.stat}
        </span>
        <span className="mt-1 block font-mono text-sm tracking-wide text-stone-grey">
          {feature.statLabel}
        </span>
      </p>

      <p className="mt-5 text-lg leading-relaxed text-mist-white/80">
        {feature.body}
      </p>
    </li>
  );
}

export function Features() {
  return (
    <Section id="features" labelledBy="features-title">
      <Eyebrow>What It Does</Eyebrow>

      <h2
        id="features-title"
        className="font-display text-3xl leading-snug font-bold text-mist-white sm:text-4xl"
      >
        세 가지가 함께 작동합니다
      </h2>

      <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist-white/80">
        감지하고, 알리고, 지킵니다. 따로 조작할 것은 없습니다.
      </p>

      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} feature={feature} />
        ))}
      </ul>

      <p className="mt-8 font-mono text-sm leading-relaxed text-stone-grey">
        * 반응 속도와 알림 시간은 개발 중인 시제품의 목표 사양입니다.
      </p>
    </Section>
  );
}
