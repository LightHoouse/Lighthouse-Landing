import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import userQuestion from "../assets/icon-user-question.svg";
import cursor from "../assets/guide-cursor-44.svg";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { guide, guideStop } from "../guide/guide";

type Step = { title: string; body: string; visual: ReactNode; stop: string };

export function HowItWorks() {
  const steps: Step[] = [
    { title: "1. Get stuck", body: "You lose track during a practicum task.", visual: <StuckVisual />, stop: "Stuck? That's fine." },
    { title: "2. Press Alt+L", body: "A question bubble opens beside your mouse.", visual: <KeysVisual />, stop: "Press Alt+L and ask" },
    { title: "3. Follow the cursor", body: "It moves to the right control and labels it.", visual: <FollowVisual />, stop: "Follow me to the control" },
    { title: "4. Click it yourself", body: "Lighthouse checks the change where it can, then guides on.", visual: <DoneVisual />, stop: "Then you click. Always you." },
  ];

  return (
    <section
      id="how-it-works"
      className="flex flex-col items-center gap-14 bg-gradient-to-b from-[#272d37] to-[#173a80] px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28"
    >
      <SectionHeading
        tone="dark"
        eyebrow="How it works"
        title="From stuck to your next step."
        subtitle="Your assistant records the task once. After that, it takes four moves."
      />

      <div className="grid w-full max-w-[1200px] gap-5 sm:grid-cols-2 lg:grid-cols-4" {...guide({ label: "Four moves", mode: "tour" })}>
        {steps.map((s, i) => (
          <Reveal
            key={s.title}
            delay={i * 0.1}
            className="flex flex-col gap-3.5 rounded-[20px] bg-surface p-6 shadow-[0_20px_44px_0_#00000059] transition-transform duration-300 hover:-translate-y-1"
          >
            <div
              className="flex h-[120px] items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#eaf0fc] to-[#cfe2ff]"
              {...guideStop(s.stop, { at: [0.88, 0.82], ring: 12 })}
            >
              {s.visual}
            </div>
            <p className="text-[20px] font-bold leading-[1.5] text-ink">{s.title}</p>
            <p className="text-[15px] font-medium leading-[1.5] text-ink-2">{s.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function StuckVisual() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="relative size-[57px] overflow-hidden"
      animate={reduce ? undefined : { rotate: [0, -6, 6, -3, 0] }}
      transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.8 }}
    >
      <div className="absolute inset-[10.42%_18.75%_10.42%_10.42%]">
        <div className="absolute inset-[-3.95%_-4.41%]">
          <img alt="" className="block size-full max-w-none" src={userQuestion} />
        </div>
      </div>
    </motion.div>
  );
}

function Key({ children, delay }: { children: ReactNode; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="flex items-start rounded-[10px] border border-line-strong bg-surface px-[18px] py-3"
      animate={reduce ? undefined : { y: [0, 3, 0], boxShadow: ["0 3px 0 0 #d6dde7", "0 0 0 0 #d6dde7", "0 3px 0 0 #d6dde7"] }}
      transition={{ duration: 0.35, delay, repeat: Infinity, repeatDelay: 2.2 }}
    >
      <p className="whitespace-nowrap text-[22px] font-bold leading-[1.5] text-ink">{children}</p>
    </motion.div>
  );
}

function KeysVisual() {
  return (
    <>
      <Key delay={0.6}>Alt</Key>
      <Key delay={0.75}>L</Key>
    </>
  );
}

function FollowVisual() {
  const reduce = useReducedMotion();
  return (
    <>
      <div className="flex items-start rounded-[10px] border-[3px] border-blue bg-surface px-[22px] py-2.5">
        <p className="whitespace-nowrap text-[18px] font-bold leading-[1.5] text-ink">File</p>
      </div>
      <motion.div
        className="relative size-11 shrink-0"
        animate={reduce ? undefined : { x: [30, 0, 0, 30], y: [20, 0, 0, 20], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2.8, times: [0, 0.3, 0.85, 1], repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute inset-[0_0_-5.68%_0]">
          <img alt="" className="block size-full max-w-none" src={cursor} />
        </div>
      </motion.div>
    </>
  );
}

function DoneVisual() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="flex items-start rounded-[10px] border-[3px] border-blue bg-blue px-[22px] py-2.5"
      animate={reduce ? undefined : { scale: [1, 0.94, 1.04, 1], boxShadow: ["0 0 0 0 #3380ff00", "0 0 0 0 #3380ff66", "0 0 0 12px #3380ff00", "0 0 0 0 #3380ff00"] }}
      transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 1.9 }}
    >
      <p className="whitespace-nowrap text-[18px] font-bold leading-[1.5] text-white">Done</p>
    </motion.div>
  );
}
