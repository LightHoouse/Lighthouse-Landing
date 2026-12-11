import { motion, useReducedMotion } from "motion/react";
import floatingCursor from "../assets/guide-cursor-75.svg";
import { Reveal } from "../components/Reveal";
import { guide } from "../guide/guide";
import { useGuide } from "../guide/GuideContext";
import { useLatestRelease } from "../lib/latestRelease";

/** Tilted glass tiles from the design: [left%, top px, size, rotation, float delay]. */
const tiles: [string, number, number, number, number][] = [
  ["-1.93%", 283.5, 260, -18, 0],
  ["7.87%", 438.6, 200, 12, 0.8],
  ["82.61%", 353.8, 260, 18, 0.4],
  ["75.82%", 402.8, 200, -14, 1.2],
];

export function Cta() {
  const reduce = useReducedMotion();
  const { enabled } = useGuide();
  const release = useLatestRelease();

  return (
    <section id="download" className="bg-surface p-3 sm:p-6 lg:p-10">
      <div className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-gradient-to-b from-[#1d55d6] via-[#3380ff] via-55% to-[#8ec5ff] px-4 pb-10 pt-16 sm:rounded-[40px] lg:h-[540px] lg:px-0 lg:pb-0 lg:pt-[100px]">
        {Array.from({ length: 13 }, (_, i) => (
          <div key={i} className="absolute top-0 h-full w-px bg-white/[0.08]" style={{ left: `${((i + 1) * 100) / 13.6}%` }} />
        ))}

        {tiles.map(([left, top, size, rot, delay], i) => (
          <motion.div
            key={i}
            className={`absolute rounded-[36px] border border-white/[0.28] bg-white/[0.13] ${i % 2 ? "hidden sm:block" : ""}`}
            style={{ left, top, width: size, height: size }}
            initial={{ rotate: rot }}
            animate={reduce ? undefined : { y: [0, -14, 0], rotate: [rot, rot + 4, rot] }}
            transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay }}
          />
        ))}

        <div className="relative flex flex-col items-center gap-10 lg:gap-[54px]">
          <Reveal>
            <h2 className="text-center text-[34px] font-bold leading-[1.15] text-white sm:text-[46px] lg:text-[56px]">
              Don't wait for help.
              <br />
              Let Lighthouse show you the way.
            </h2>
          </Reveal>

          <Reveal delay={0.1} className="w-full max-w-[520px]">
            <div className="flex items-center justify-between gap-3 rounded-[38px] border border-white/55 bg-white/20 py-[9px] pl-6 pr-[9px] backdrop-blur-sm sm:pl-[31px]">
              <p className="text-[16px] font-semibold leading-[1.45] text-white sm:text-[18px]">Lighthouse for Windows</p>
              <a
                href={release.url}
                rel="noopener"
                className="shrink-0 rounded-full bg-dark px-6 py-3.5 text-[16px] font-bold leading-[1.45] text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1b2029] sm:px-[30px] sm:py-[17px] sm:text-[17px]"
              >
                Download
              </a>
            </div>
          </Reveal>

          {/* Slot for "Floating guide cursor". The page guide docks here and becomes it. */}
          <div
            className="relative h-[60px] w-[195px] self-center lg:absolute lg:left-[74.26%] lg:top-[258px] lg:h-[112px] lg:self-auto"
            {...guide("cta")}
          >
            {!enabled && <StaticFloatingCursor reduce={!!reduce} />}
          </div>

          <p className="relative text-center text-[13px] font-medium leading-[1.45] text-white lg:absolute lg:top-[388px] lg:w-full">
            {release.version ? `Version ${release.version}. ` : ""}The installer is unsigned, so Windows may show a warning.
          </p>
        </div>
      </div>
    </section>
  );
}

/** The design's own floating cursor, shown when the page guide is switched off. Bobs like the "Up" variant. */
function StaticFloatingCursor({ reduce }: { reduce: boolean }) {
  return (
    <motion.div
      className="absolute inset-0"
      animate={reduce ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="absolute left-0 top-0 size-[74.8px]">
        <div className="absolute inset-[0_0_-5.68%_0]">
          <img alt="" className="block size-full max-w-none" src={floatingCursor} />
        </div>
      </div>
      <div className="absolute left-[54px] top-[50px] rounded-full bg-surface px-[18px] py-3 shadow-[0_12px_26px_0_#1f3b7340]">
        <p className="whitespace-nowrap text-[15px] font-bold leading-[1.45] text-blue-text">Your next step</p>
      </div>
    </motion.div>
  );
}
