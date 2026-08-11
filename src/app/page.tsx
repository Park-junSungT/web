import { BackgroundScene } from "@/components/scene/BackgroundScene";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { Bridge } from "@/components/sections/Bridge";
import { Features } from "@/components/sections/Features";
import { Trust } from "@/components/sections/Trust";
import { CallToAction } from "@/components/sections/CallToAction";

export default function Home() {
  return (
    <>
      <BackgroundScene />

      <main id="main" className="relative">
        <Hero />
        <Problem />
        <Bridge />
        <Features />
        <Trust />
        <CallToAction />
      </main>

      <footer className="relative border-t border-mist-white/10 px-6 py-12 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <p className="font-display text-xl font-bold text-mist-white">두드림</p>
          <p className="mt-3 text-base leading-relaxed text-mist-white/75">
            두드림은 현재 개발 중인 제품입니다. 이 페이지의 사전예약은 수요를
            확인하기 위한 것으로, 결제나 배송이 이루어지지 않습니다.
          </p>
          <p className="mt-4 font-mono text-sm text-stone-grey/80">
            © {new Date().getFullYear()} DoDream
          </p>
        </div>
      </footer>
    </>
  );
}
