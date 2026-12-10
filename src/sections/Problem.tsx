import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { guide, guideStop } from "../guide/guide";

/** [row, col] of the students who missed a step, from the Figma seat map. */
const MISSED: Record<string, string> = {
  "0-7": "Missed a step",
  "1-3": "Hand up, still waiting…",
  "2-8": "Lost in the menus",
  "3-4": "The class moved on",
};

const steps = [
  "You miss a step during the demo",
  "You raise a hand and wait",
  "The assistant goes PC by PC",
  "The class moves on without you",
];

export function Problem() {
  return (
    <section id="problem" className="flex flex-col items-center gap-14 px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28">
      <SectionHeading
        eyebrow="Our main problem statement"
        title="One missed step shouldn't leave you behind."
        subtitle="In the practicums we observed, about 40 students share one lecturer and one or two lab assistants."
      />

      <div className="grid w-full max-w-[1200px] gap-6 lg:grid-cols-2">
        <Reveal className="flex flex-col gap-6 rounded-3xl border border-line bg-surface p-6 shadow-[0_14px_36px_0_#1f3b7317] sm:p-10">
          <p className="text-[20px] font-bold leading-[1.5] text-ink sm:text-[22px]">One demo. One speed. 40 screens.</p>
          <Seats />
          <p className="text-[14px] font-medium leading-[1.5] text-ink-muted">Red: students who missed a step (illustrative)</p>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-6 shadow-[0_14px_36px_0_#1f3b7317] sm:p-10">
          <p className="text-[20px] font-bold leading-[1.5] text-ink sm:text-[22px]">How help works today</p>
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            return (
              <Reveal key={s} delay={0.15 + i * 0.12} y={12} className="flex items-center gap-4">
                <span
                  className={`grid size-[35px] shrink-0 place-items-center rounded-full text-[15px] font-bold leading-[1.5] ${
                    last ? "bg-red-soft text-red" : "bg-surface text-blue-text"
                  }`}
                >
                  {i + 1}
                </span>
                <p className="text-[16px] font-semibold leading-[1.5] text-ink sm:text-[17px]">{s}</p>
              </Reveal>
            );
          })}
        </Reveal>
      </div>

      <div className="grid w-full max-w-[1200px] gap-6 md:grid-cols-3">
        <Stat value={43} suffix="%" text="of students asked for help in one 90-minute lab ¹" to="rgb(43,102,217)" orbit />
        <Stat value={10} prefix="~" suffix=" min" text="usual wait before an assistant arrived ¹" to="rgb(51,128,255)" delay={0.1} />
        <Stat value={50} suffix="%" text="of daily help requests were from repeat askers ²" to="rgb(43,102,217)" delay={0.2} />
      </div>

      <p className="max-w-[775px] text-center text-[13px] font-medium leading-[1.5] text-ink-muted">
        Published studies, not BINUS data. ¹ Cagliero et al., 2023, a 43-seat computer lab. ² Gao et al., 2024, office hours in a CS2 course.
      </p>
    </section>
  );
}

function Seats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const reduce = useReducedMotion();

  return (
    <div
      ref={ref}
      className="grid max-w-[488px] grid-cols-10 gap-2 sm:gap-3"
      {...guide({ label: "Missed a step", mode: "tour" })}
    >
      {Array.from({ length: 40 }, (_, n) => {
        const key = `${Math.floor(n / 10)}-${n % 10}`;
        const missed = MISSED[key];
        return (
          <motion.div
            key={key}
            className="h-[30px] rounded-[7px]"
            initial={reduce ? false : { opacity: 0, scale: 0.6, backgroundColor: "#d6dde7" }}
            animate={
              inView
                ? { opacity: 1, scale: 1, backgroundColor: missed ? "#b85d56" : "#d6dde7" }
                : undefined
            }
            transition={{
              opacity: { delay: n * 0.012, duration: 0.3 },
              scale: { delay: n * 0.012, duration: 0.3 },
              backgroundColor: { delay: missed ? 0.9 + Object.keys(MISSED).indexOf(key) * 0.25 : 0, duration: 0.4 },
            }}
            {...(missed ? guideStop(missed, { at: [0.7, 0.75], ring: 7 }) : {})}
          />
        );
      })}
    </div>
  );
}

type StatProps = {
  value: number;
  prefix?: string;
  suffix: string;
  text: string;
  to: string;
  delay?: number;
  orbit?: boolean;
};

function Stat({ value, prefix = "", suffix, text, to, delay = 0, orbit }: StatProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, { duration: 1.4, delay: delay + 0.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, value, delay]);

  return (
    <Reveal
      delay={delay}
      className="flex flex-col gap-2 rounded-[28px] p-8 shadow-[0_18px_40px_0_#1f3b7340]"
      style={{ backgroundImage: `linear-gradient(155.5deg, rgb(27, 63, 153) 0%, ${to} 100%)` }}
    >
      <p
        ref={ref}
        className="self-start whitespace-nowrap text-[48px] font-bold leading-[1.15] text-highlight"
        {...(orbit ? guide({ label: `${value}% needed help in one lab`, mode: "orbit" }) : {})}
      >
        {prefix}
        {n}
        {suffix}
      </p>
      <p className="max-w-[320px] text-[16px] font-medium leading-[1.5] text-white">{text}</p>
    </Reveal>
  );
}
