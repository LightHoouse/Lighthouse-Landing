import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import cursor from "../assets/guide-cursor-shadow-sm.svg";
import liveDot from "../assets/live-dot.svg";
import iconPause from "../assets/icon-pause.svg";
import iconStop from "../assets/icon-stop.svg";
import lock from "../assets/lock.svg";
import { ChatOverlay } from "../components/ChatOverlay";
import { LogoMark } from "../components/Logo";
import { Reveal } from "../components/Reveal";
import { ScaleBox } from "../components/ScaleBox";
import { SectionHeading } from "../components/SectionHeading";
import { guide } from "../guide/guide";

type CardProps = {
  title: string;
  body: string;
  visual: ReactNode;
  visualWidth: number;
  className?: string;
  dark?: boolean;
  delay?: number;
};

function FeatureCard({ title, body, visual, visualWidth, className = "", dark, delay = 0 }: CardProps) {
  return (
    <Reveal
      delay={delay}
      className={`flex flex-col overflow-hidden rounded-[28px] border p-[11px] shadow-[0_16px_40px_0_#1f3b731a] lg:h-[430px] ${
        dark ? "border-white/[0.08]" : "border-line bg-surface"
      } ${className}`}
      style={dark ? { backgroundImage: "linear-gradient(131.8deg, rgb(39, 45, 55) 0%, rgb(27, 42, 82) 100%)" } : undefined}
    >
      <ScaleBox width={visualWidth} height={266}>
        {visual}
      </ScaleBox>
      <div className="px-5 pb-7 pt-[19px]">
        <h3 className={`text-[24px] font-bold leading-[1.45] sm:text-[26px] ${dark ? "text-white" : "text-ink"}`}>{title}</h3>
        <p className={`mt-1 text-[16px] font-medium leading-[1.45] ${dark ? "text-line" : "text-ink-2"}`}>{body}</p>
      </div>
    </Reveal>
  );
}

export function Features() {
  return (
    <section
      id="features"
      className="flex flex-col items-center gap-6 bg-gradient-to-b from-white via-[#eef5ff] to-white px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28"
    >
      <SectionHeading eyebrow="Features" title="Everything you need to keep moving." />

      <div className="grid w-full max-w-[1200px] gap-6 md:grid-cols-6">
        <FeatureCard
          className="md:col-span-3"
          title="Ask Mode"
          body="Type a question beside your mouse. Lighthouse matches it to a step your assistant recorded."
          visualWidth={564}
          visual={<AskVisual />}
        />
        <FeatureCard
          className="md:col-span-3"
          delay={0.08}
          title="Guide Cursor"
          body="A blue companion moves to the control you need. It points and you click."
          visualWidth={564}
          visual={<GuideCursorVisual />}
        />
        <FeatureCard
          className="md:col-span-2"
          title="Recording"
          body="Capture clicks, scrolls, drags and shortcuts once. Reuse the file in another class."
          visualWidth={360}
          visual={<RecordingVisual />}
        />
        <FeatureCard
          className="md:col-span-2"
          delay={0.08}
          title="Classroom Management"
          body="Share a class code, see who joined and read their question history."
          visualWidth={360}
          visual={<ClassroomVisual />}
        />
        <FeatureCard
          className="md:col-span-2"
          delay={0.16}
          dark
          title="Exam Lock"
          body="Switch Ask off during graded work. Questions are rejected until you switch it back on."
          visualWidth={360}
          visual={<ExamLockVisual />}
        />
      </div>
    </section>
  );
}

/* ---------- Visuals ---------- */

function AskVisual() {
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-[20px] bg-gradient-to-b from-[#f5efff] to-[#e4d5ff]"
      {...guide({ label: "How do I save a new file?", mode: "type", at: [0.9, 0.12] })}
    >
      <div className="absolute left-[102px] top-10">
        <ChatOverlay scale={0.9} />
      </div>
      <div className="absolute left-6 top-6 rounded-full bg-surface px-4 py-2.5 shadow-[0_10px_24px_0_#1f3b7329]">
        <p className="whitespace-nowrap text-[14px] font-bold leading-[1.45] text-purple-text">Alt + L</p>
      </div>
    </div>
  );
}

const TOOL_STEPS = [
  { idx: 1, label: "Click the pen icon (1/4)" },
  { idx: 2, label: "Click the shapes icon (2/4)" },
  { idx: 3, label: "Click the circle icon (3/4)" },
  { idx: 4, label: "Click the text icon (4/4)" },
];
const TOOL_X = [30, 92, 154, 216, 278];

function useLoopStep(length: number, ms: number, active: boolean, start = 0) {
  const [i, setI] = useState(start);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [active, length, ms]);
  return i;
}

function GuideCursorVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const step = useLoopStep(TOOL_STEPS.length, 2200, inView && !reduce, 1);
  const { idx, label } = TOOL_STEPS[step];
  const dx = (idx - 2) * 62;
  const flip = idx >= 3;
  const spring = { type: "spring", stiffness: 120, damping: 18 } as const;

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden rounded-[20px] bg-gradient-to-b from-[#eaf0fc] to-[#c4dcff]">
      <div className="absolute left-[112px] top-[120px] h-[76px] w-[340px] rounded-[20px] bg-dark shadow-[0_16px_32px_0_#1f3b7340]">
        {TOOL_X.map((l, i) => (
          <motion.div
            key={l}
            className={`absolute top-6 size-7 ${i === 3 ? "rounded-[14px]" : "rounded-md"}`}
            style={{ left: l }}
            animate={{ backgroundColor: i === idx ? "#ffffff" : "#9499a3" }}
            transition={{ duration: 0.3, delay: i === idx ? 0.9 : 0 }}
          />
        ))}
        <motion.div
          className="absolute left-[144px] top-3.5 size-12 rounded-xl border-[3px] border-blue"
          animate={{ x: dx }}
          transition={spring}
        />
      </div>
      <motion.div className="absolute left-[274px] top-[168px] size-[61.6px]" animate={{ x: dx }} transition={{ ...spring, delay: 0.05 }}>
        <div className="absolute inset-[0_0_-5.68%_0]">
          <img alt="" className="block size-full max-w-none" src={cursor} />
        </div>
      </motion.div>
      <motion.div
        className="absolute top-[214px]"
        animate={{ x: flip ? dx - 255 : dx }}
        style={{ left: 318 }}
        transition={spring}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="rounded-full bg-blue px-4 py-2.5 shadow-[0_10px_24px_0_#1f3b7329]"
          >
            <p className="whitespace-nowrap text-[14px] font-bold leading-[1.45] text-white">{label}</p>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

const RECORDED = [
  { label: "Click  ·  File menu", color: "bg-blue" },
  { label: "Click  ·  Save As", color: "bg-blue" },
  { label: "Shortcut  ·  Ctrl + S", color: "bg-red" },
];

function RecordingVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [secs, setSecs] = useState(83);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const time = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden rounded-[20px] bg-app">
      <div className="absolute left-5 top-7 h-[60.8px] w-80 drop-shadow-[0_24px_25px_#06255f47]">
        <div className="absolute left-[6.4px] top-[6.4px] flex h-[46.4px] w-[307.2px] items-center gap-[9.6px] rounded-[11.2px] border-[0.8px] border-line bg-surface px-[9.6px] py-2 shadow-[0_2.4px_6.4px_0_#1b22301a]">
          <div className="relative h-6 w-[19.2px] shrink-0">
            <div className="absolute left-[-0.4px] top-[0.4px] h-[23.2px] w-5">
              <LogoMark className="inset-[0_31.2%] mix-blend-multiply" />
            </div>
          </div>
          <div className="flex min-w-px flex-1 flex-col items-start gap-[3.2px]">
            <div className="flex items-center gap-1">
              <motion.img
                alt=""
                className="block size-1 max-w-none"
                src={liveDot}
                animate={reduce ? undefined : { opacity: [1, 0.25, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <p className="whitespace-nowrap text-[10.4px] font-semibold leading-[1.5] text-ink">Merekam</p>
            </div>
            <p className="whitespace-nowrap text-[8px] leading-[1.5] text-ink-subtle tabular-nums">{time}</p>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex size-6 items-center justify-center rounded-[6.4px] border-[0.8px] border-line bg-muted">
              <img alt="" className="block size-[12.8px] max-w-none" src={iconPause} />
            </div>
            <div className="flex size-6 items-center justify-center rounded-[6.4px] border-[0.8px] border-red-soft bg-red-soft">
              <img alt="" className="block size-[12.8px] max-w-none" src={iconStop} />
            </div>
          </div>
          <div className="flex items-center border-l-[0.8px] border-line py-[3.2px] pl-2">
            <p className="whitespace-nowrap text-[8.8px] font-semibold leading-[1.4] text-ink-subtle">DEMO1234</p>
          </div>
        </div>
      </div>

      {RECORDED.map((r, i) => (
        <motion.div
          key={r.label}
          className="absolute left-8 h-[38px] w-[296px] overflow-hidden rounded-[10px] bg-surface shadow-[0_4px_10px_0_#1f3b7314]"
          style={{ top: 116 + i * 46 }}
          initial={reduce ? false : { opacity: 0, x: -24 }}
          animate={inView ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.5, delay: 0.4 + i * 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={`absolute left-3.5 top-3.5 size-2.5 rounded-[5px] ${r.color}`} />
          <p className="absolute left-[34px] top-[9px] whitespace-pre text-[14px] font-semibold leading-[1.45] text-ink">{r.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

const MEMBERS = [
  ["MD", "Student A"],
  ["FK", "Student B"],
  ["RS", "Student C"],
];

function ClassroomVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden rounded-[20px] bg-blue-soft">
      <div className="absolute left-7 top-7 h-20 w-[304px] overflow-hidden whitespace-nowrap rounded-[14px] bg-surface leading-[1.45] shadow-[0_8px_18px_0_#1f3b731a]">
        <p className="absolute left-5 top-3 text-[12px] font-semibold text-ink-muted">Class code</p>
        <p className="absolute left-5 top-8 text-[26px] font-bold tracking-[2.08px] text-ink">DEMO1234</p>
      </div>
      {MEMBERS.map(([initials, name], i) => (
        <motion.div
          key={name}
          className="absolute left-7 h-[38px] w-[304px] overflow-hidden rounded-[10px] bg-surface"
          style={{ top: 122 + i * 46 }}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.45, delay: 0.5 + i * 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute left-2 top-[5px] size-7 overflow-hidden rounded-[14px] bg-blue-soft">
            <p className="absolute left-[5px] top-1.5 whitespace-nowrap text-[11px] font-bold leading-[1.45] text-blue-text">{initials}</p>
          </div>
          <p className="absolute left-12 top-[9px] whitespace-nowrap text-[14px] font-semibold leading-[1.45] text-ink">{name}</p>
          <motion.div
            className="absolute left-[274px] top-[15px] size-2 rounded-[4px] bg-blue"
            animate={reduce ? undefined : { boxShadow: ["0 0 0 0 #3380ff66", "0 0 0 6px #3380ff00"] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.4 }}
          />
        </motion.div>
      ))}
    </div>
  );
}

function ExamLockVisual() {
  const [on, setOn] = useState(false);
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[20px] bg-white/[0.06]">
      <motion.img
        alt=""
        className="absolute left-[132px] top-11 size-24 max-w-none"
        src={lock}
        animate={{ opacity: on ? 0.35 : 1, scale: on ? 0.92 : 1, rotate: on ? -8 : 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
      />
      <div className="absolute left-8 top-[178px] h-14 w-[296px] overflow-hidden rounded-[14px] bg-surface">
        <p className="absolute left-[18px] top-[17px] whitespace-nowrap text-[16px] font-bold leading-[1.45] text-ink">
          Ask mode: {on ? "On" : "Off"}
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Ask mode"
          onClick={() => setOn((v) => !v)}
          className={`absolute left-[226px] top-3.5 h-7 w-[52px] cursor-pointer overflow-hidden rounded-[14px] transition-colors ${
            on ? "bg-blue" : "bg-line-strong"
          }`}
          {...guide({
            label: "Exam Lock: I go quiet here.",
            ring: true,
            radius: 14,
            at: [0.7, 0.8],
            hover: "Lecturers flip this. Not me.",
            done: "You flipped it. I never would ✓",
          })}
        >
          <motion.span
            className="absolute left-[3px] top-[3px] block size-[22px] rounded-[11px] bg-surface"
            animate={{ x: on ? 24 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </button>
      </div>
    </div>
  );
}
