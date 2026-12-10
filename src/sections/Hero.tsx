import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import guideCursor from "../assets/guide-cursor.svg";
import { Button } from "../components/Button";
import { ScaleBox } from "../components/ScaleBox";
import { guide } from "../guide/guide";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const visual = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: visual, offset: ["start end", "end start"] });
  const leftCardY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [50, -50]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 60]);
  const tilt = useTransform(scrollYProgress, [0.1, 0.45], reduce ? [0, 0] : [8, 0]);

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease },
        };

  return (
    <section
      id="home"
      className="flex flex-col items-center gap-8 bg-gradient-to-b from-white via-[#d9eaff] via-55% to-white px-4 pb-[72px] pt-10 sm:px-8 lg:px-[120px] lg:pt-[72px]"
    >
      {/* Empty pill-sized spacer from the design, keeps the headline's vertical rhythm. */}
      <div className="hidden h-[47px] w-[255px] lg:block" aria-hidden />

      <motion.h1
        {...fadeUp(0.05)}
        className="max-w-[1100px] text-center text-[44px] font-bold leading-[1.15] text-ink sm:text-[58px] lg:text-[72px]"
      >
        Your{" "}
        <span className="text-blue" {...guide({ label: "Hi! I'm your guide. I point, you click.", mode: "trace" })}>
          personal guide
        </span>{" "}
        in
        <br />
        every computer lab.
      </motion.h1>

      <motion.p
        {...fadeUp(0.15)}
        className="max-w-[680px] text-center text-[17px] font-medium leading-[1.5] text-ink-2 sm:text-[20px]"
      >
        Stuck on a step? Press Alt+L, ask, and follow the blue cursor to the right button. You do the clicking.
      </motion.p>

      <motion.div {...fadeUp(0.25)} className="flex flex-wrap items-start justify-center gap-4">
        <Button
          href="#download"
          {...guide({
            label: "Start here: Download for Windows",
            ring: true,
            radius: 30,
            at: [0.78, 0.72],
            hover: "Yes, that one. The click is yours.",
          })}
        >
          Download for Windows
        </Button>
        <Button href="#how-it-works" variant="secondary">
          Watch demo
        </Button>
      </motion.div>

      <motion.div
        ref={visual}
        {...fadeUp(0.35)}
        className="w-full max-w-[1200px] [perspective:1600px]"
      >
        <ScaleBox width={1200} height={600}>
          <motion.div className="absolute inset-0" style={{ rotateX: tilt, transformOrigin: "50% 100%" }}>
            <EditorMock />
          </motion.div>

          <motion.div
            style={{ y: leftCardY }}
            className="absolute left-0 top-[150px] flex w-[250px] flex-col items-start gap-1.5 rounded-2xl border border-line bg-surface p-5 font-bold leading-[1.5] shadow-[0_14px_36px_0_#1f3b7329]"
          >
            <p className="text-[13px] text-purple-text">ALT + L</p>
            <p className="w-[210px] text-[17px] text-ink">"How do I add a rectangle?"</p>
          </motion.div>
          <motion.div
            style={{ y: rightCardY }}
            {...guide({ label: "That's me, in your lab apps.", at: [0.9, 0.86] })}
            className="absolute left-[950px] top-[230px] flex w-[250px] flex-col items-start gap-1.5 rounded-2xl border border-line bg-surface p-5 font-bold leading-[1.5] shadow-[0_14px_36px_0_#1f3b7329]"
          >
            <p className="text-[13px] text-blue-text">YOUR NEXT STEP</p>
            <p className="w-[210px] text-[17px] text-ink">Pick the shapes tool. You click it.</p>
          </motion.div>
        </ScaleBox>
      </motion.div>
    </section>
  );
}

const TOOLBAR_X = [374, 430, 486, 542, 598];

/** "Editor mock (illustrative)" — a design tool with the guide pointing at the shapes icon. */
function EditorMock() {
  const reduce = useReducedMotion();
  const target = TOOLBAR_X[2];

  return (
    <div className="absolute left-[100px] top-[10px] h-[580px] w-[1000px] overflow-hidden rounded-[20px] bg-surface shadow-[0_30px_70px_0_#1f3b732e]">
      <div className="absolute left-5 top-5 size-3 rounded-md bg-red" />
      <div className="absolute left-10 top-5 size-3 rounded-md bg-highlight" />
      <div className="absolute left-[60px] top-5 size-3 rounded-md bg-line-strong" />
      <p className="absolute left-[410px] top-4 whitespace-nowrap text-[14px] font-semibold text-ink-2">Practicum 3 · Mobile layout</p>
      <div className="absolute left-0 top-[52px] h-px w-[1000px] bg-line" />

      <div className="absolute left-0 top-[53px] h-[527px] w-[180px] bg-app" />
      <div className="absolute left-[820px] top-[53px] h-[527px] w-[180px] bg-app" />
      <div className="absolute left-[180px] top-[53px] h-[527px] w-[640px] bg-muted" />

      <p className="absolute left-6 top-[76px] text-[14px] font-bold text-ink">Layers</p>
      <p className="absolute left-[844px] top-[76px] text-[14px] font-bold text-ink">Design</p>

      {[
        [24, 114, 110],
        [36, 148, 96],
        [24, 182, 120],
        [36, 216, 80],
        [24, 250, 104],
      ].map(([l, t, w]) => (
        <div key={t} className="absolute h-3 rounded-md bg-line-strong" style={{ left: l, top: t, width: w }} />
      ))}
      {[114, 162, 210, 258].flatMap((t) =>
        [844, 914].map((l) => <div key={`${l}-${t}`} className="absolute h-[30px] w-[60px] rounded-md bg-surface" style={{ left: l, top: t }} />),
      )}

      {/* Phone frame on the canvas */}
      <div className="absolute left-[370px] top-24 h-[380px] w-[260px] rounded-[20px] bg-surface" />
      <div className="absolute left-[394px] top-[124px] h-[120px] w-[212px] rounded-[14px] bg-blue-soft" />
      <div className="absolute left-[394px] top-[264px] h-3.5 w-[150px] rounded-md bg-line-strong" />
      <div className="absolute left-[394px] top-[290px] h-2.5 w-[212px] rounded-md bg-line" />
      <div className="absolute left-[394px] top-[310px] h-2.5 w-[180px] rounded-md bg-line" />
      <div className="absolute left-[394px] top-[420px] h-9 w-[212px] rounded-[18px] bg-dark" />

      {/* Toolbar */}
      <div className="absolute left-[350px] top-[500px] h-[60px] w-[300px] rounded-2xl bg-dark" />
      {TOOLBAR_X.map((l, i) => (
        <div
          key={l}
          className={`absolute top-[518px] size-6 ${i === 2 ? "bg-white" : "bg-ink-subtle"} ${i === 3 ? "rounded-xl" : "rounded-[5px]"}`}
          style={{ left: l }}
        />
      ))}

      {/* Highlight around the target + guide cursor + bubble */}
      <motion.div
        className="absolute top-[508px] h-11 w-12 rounded-[10px] border-[3px] border-blue"
        style={{ left: target - 12 }}
        animate={reduce ? undefined : { boxShadow: ["0 0 0 0 #3380ff55", "0 0 0 10px #3380ff00"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
      />
      <motion.img
        src={guideCursor}
        alt=""
        className="absolute top-[508px] size-[66.983px] max-w-none"
        style={{ left: 508 }}
        animate={reduce ? undefined : { x: [0, 3, -1, 0], y: [0, -4, 2, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-[560px] top-[462px] flex items-start whitespace-nowrap rounded-[15.7px] rounded-bl-[2.6px] bg-[#4a80ef] px-[18.3px] py-[11.8px] text-[17px] font-medium text-white shadow-[0_7.85px_20.9px_0_#00000059]"
        animate={reduce ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        Click the shapes icon.. (2/4)
      </motion.div>
    </div>
  );
}
