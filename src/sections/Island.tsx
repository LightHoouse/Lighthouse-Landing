import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Reveal } from "../components/Reveal";
import { ScaleBox } from "../components/ScaleBox";
import { SectionHeading } from "../components/SectionHeading";
import { guide, part } from "../guide/guide";

type Role = "student" | "assistant";
type Tab = { id: string; label: string; badge?: number; body: ReactNode; actions: ReactNode };

/** The status island at the size the app gives it (main.ts islandSize): one line, and a panel on hover. */
const CLOSED = { width: 230, height: 34, radius: 17 };
const OPEN = { width: 500, height: 290, radius: 26 };

/* On-dark versions of the landing palette, as used by the app's island. */
const C = {
  blue: "#5b9bff",
  purple: "#b48cff",
  red: "#e57b70",
  yellow: "#ffc857",
};

export function Island() {
  const [role, setRole] = useState<Role>("student");

  return (
    <section id="island" className="flex flex-col items-center gap-10 bg-gradient-to-b from-white via-[#eef5ff] to-white px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28">
      <SectionHeading
        eyebrow="Status island"
        title="Hover the notch. See where you are."
        subtitle="Lighthouse keeps a small notch at the top of the lab PC screen. It opens while your mouse is on it and gets out of the way when you move on."
      />

      <Reveal className="flex flex-col items-center gap-3">
        <div role="group" aria-label="Show the island for" className="flex rounded-full border border-line bg-surface p-1 shadow-[0_8px_20px_0_#1f3b7314]">
          {(
            [
              ["student", "Student"],
              ["assistant", "Lab assistant"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={role === value}
              onClick={() => setRole(value)}
              className={`cursor-pointer rounded-full px-5 py-2 text-[15px] font-bold leading-[1.5] transition-colors ${
                role === value ? "bg-dark text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Reveal>

      <Reveal className="w-full max-w-[1200px]" delay={0.1}>
        <Laptop role={role} />
      </Reveal>

      <div className="grid w-full max-w-[1100px] gap-4 md:grid-cols-3">
        {CAPTIONS.map((c, i) => (
          <Reveal key={c.title} delay={0.1 + i * 0.08} className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_10px_28px_0_#1f3b7312]">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue">
              <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {c.icon}
              </svg>
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-[17px] font-bold leading-[1.4] text-ink">{c.title}</span>
              <span className="text-[15px] font-medium leading-[1.5] text-ink-2">{c.body}</span>
            </span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const CAPTIONS = [
  {
    title: "One line, out of the way",
    body: "Closed, it shows the part and step you're on, and how many questions you have left.",
    icon: (
      <>
        <rect x="3" y="4.5" width="18" height="15" rx="3" />
        <path d="M8.5 4.5h7v.8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z" />
      </>
    ),
  },
  {
    title: "Opens on hover",
    body: "Your next step, the step strip and the shortcuts for Ask and Next step.",
    icon: <path d="M6 3.8 18.2 9l-5.4 1.7-2.3 5.8z" />,
  },
  {
    title: "The whole class for assistants",
    body: "Who is stuck, on which step of which part, and what they asked.",
    icon: (
      <>
        <circle cx="9.5" cy="8" r="3.4" />
        <path d="M3.5 19v-.8a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v.8" />
        <path d="M15.6 4.9a3.4 3.4 0 0 1 0 6.2M17.8 13.6a5 5 0 0 1 2.7 4.5v.9" />
      </>
    ),
  },
];

/* ---------- Laptop ---------- */

/**
 * The screen is drawn at a real lab PC size (1920 × 1080 at 125% scaling = 1536 × 864 logical px,
 * plus the taskbar) and shrunk to fit the laptop, so the island keeps the size it has in the app.
 */
const SCREEN = { width: 1536, height: 924 };
const SCREEN_SCALE = 924 / SCREEN.width;

function Laptop({ role }: { role: Role }) {
  const reduce = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { once: true, margin: "0px 0px -30% 0px" });
  const [open, setOpen] = useState(false);
  const [tabIds, setTabIds] = useState<Record<Role, string>>({ student: "now", assistant: "class" });
  const tabs = role === "student" ? studentTabs : assistantTabs;
  const tab = tabs.find((t) => t.id === tabIds[role]) ?? tabs[0];
  const setTab = (id: string) => setTabIds((ids) => ({ ...ids, [role]: id }));

  // Open once by itself the first time it scrolls into view, so visitors see that it opens.
  const touched = useRef(false);
  useEffect(() => {
    if (!inView || reduce) return;
    let peeking = false;
    const a = window.setTimeout(() => {
      if (touched.current) return;
      peeking = true;
      setOpen(true);
    }, 1100);
    const b = window.setTimeout(() => {
      if (peeking && !touched.current) setOpen(false);
    }, 3900);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [inView, reduce]);

  return (
    <div ref={stage} {...guide("island-stage")}>
      <ScaleBox width={1200} height={680}>
        {/* Soft glow behind the laptop */}
        <div className="absolute left-[200px] top-[60px] h-[520px] w-[800px] rounded-full bg-[#cfe2ff] opacity-60 blur-[90px]" />

        {/* Lid */}
        <div className="absolute left-[120px] top-[10px] h-[600px] w-[960px] rounded-[28px_28px_12px_12px] bg-gradient-to-b from-[#2a303a] to-[#161a21] p-[2px] shadow-[0_40px_80px_0_#1f3b7338]">
          <div className="relative size-full rounded-[26px_26px_10px_10px] bg-[#0d0f13]">
            <span className="absolute left-1/2 top-[7px] size-[5px] -translate-x-1/2 rounded-full bg-[#1d2330] shadow-[inset_0_0_0_1px_#2f3644]" />
          </div>
        </div>

        {/* Screen */}
        <div className="absolute left-[138px] top-[28px] h-[556px] w-[924px] overflow-hidden rounded-[8px] bg-surface">
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCREEN.width, height: SCREEN.height, transform: `scale(${SCREEN_SCALE})` }}>
            <Desktop role={role} open={open} />
            <StatusIsland
              role={role}
              tab={tab}
              setTab={setTab}
              open={open}
              setOpen={(v) => {
                touched.current = true;
                setOpen(v);
              }}
              reduce={reduce}
            />
          </div>
        </div>

        {/* Base */}
        <div className="absolute left-[60px] top-[610px] h-[22px] w-[1080px] rounded-[3px_3px_24px_24px] bg-gradient-to-b from-[#f4f6f9] via-[#d7dde5] via-60% to-[#aab3c0] shadow-[0_14px_24px_0_#1f3b7326]">
          <span className="absolute left-1/2 top-0 h-[7px] w-[150px] -translate-x-1/2 rounded-b-[8px] bg-gradient-to-b from-[#b9c1cc] to-[#d6dce4]" />
        </div>
        <div className="absolute left-[160px] top-[636px] h-[22px] w-[880px] rounded-[50%] bg-[#1f3b73] opacity-[0.14] blur-[14px]" />
      </ScaleBox>

      {/* Phones: the laptop is too small to read, so the opened island is shown here as well. */}
      <div
        className="mx-auto mt-6 max-w-[500px] overflow-hidden rounded-[22px] text-[#f4f6fb] shadow-[0_18px_40px_0_#1f3b7340] sm:hidden"
        style={{ backgroundImage: ISLAND_BG }}
      >
        <IslandPanel role={role} tab={tab} setTab={setTab} focusable reduce={reduce} className="min-h-[290px]" />
      </div>
    </div>
  );
}

/* ---------- The lab app on screen (illustrative design editor), at real size ---------- */

const LAYERS: [string, number, boolean?][] = [
  ["Login page", 0],
  ["Header", 1],
  ["Card", 1, true],
  ["Email field", 2],
  ["Password field", 2],
  ["Sign in", 2],
  ["Footer", 1],
];

function Desktop({ role, open }: { role: Role; open: boolean }) {
  const target = open && role === "student";
  return (
    <div className="absolute inset-0 flex flex-col bg-app font-sans">
      {/* Window title bar */}
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-line bg-surface pl-3">
        <div className="flex items-center gap-2">
          <span className="grid size-4 place-items-center rounded-[4px] bg-purple">
            <span className="size-1.5 rounded-full bg-white" />
          </span>
          <p className="text-[12px] font-semibold text-ink-2">Praktikum 3 · Login page</p>
        </div>
        <div className="flex h-full items-center text-ink-muted">
          {["M5 12h14", "M6.5 6.5h11v11h-11z", "m6.5 6.5 11 11M17.5 6.5l-11 11"].map((d) => (
            <span key={d} className="grid h-full w-[46px] place-items-center">
              <svg viewBox="0 0 24 24" className="size-3 fill-none stroke-current" strokeWidth={1.5} aria-hidden>
                <path d={d} />
              </svg>
            </span>
          ))}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[240px_1fr_240px]">
        {/* Layers */}
        <div className="flex flex-col gap-0.5 border-r border-line bg-surface px-2 pt-3">
          <p className="px-2 pb-2 text-[12px] font-bold text-ink">Layers</p>
          {LAYERS.map(([name, depth, selected]) => (
            <div
              key={name}
              className={`flex items-center gap-2 rounded-[6px] py-[5px] pr-2 text-[11.5px] font-semibold ${selected ? "bg-blue-soft text-blue-text" : "text-ink-2"}`}
              style={{ paddingLeft: 8 + depth * 14 }}
            >
              <span className={`size-2.5 rounded-[3px] ${selected ? "bg-blue" : "bg-line-strong"}`} />
              {name}
            </div>
          ))}
        </div>

        {/* Canvas */}
        <div className="relative overflow-hidden bg-muted [background-image:radial-gradient(#d6dde7_1px,transparent_1px)] [background-size:16px_16px]">
          <div className="absolute left-1/2 top-[90px] h-[560px] w-[300px] -translate-x-1/2 rounded-[26px] bg-surface shadow-[0_14px_34px_0_#1f3b7314]">
            <div className="mx-6 mt-7 h-[110px] rounded-[16px] bg-blue-soft" />
            <div className="mx-6 mt-6 h-4 w-[170px] rounded-md bg-line-strong" />
            <div className="mx-6 mt-3 h-3 w-[220px] rounded-md bg-line" />
            {/* The card the student is about to tidy up with Auto layout: deliberately out of line. */}
            <div className="relative mx-6 mt-9 h-[220px]">
              <div className="absolute -inset-2 rounded-[4px] border-[1.5px] border-blue" />
              {[
                [-8, 0, -12],
                [14, 74, 0],
                [3, 148, 8],
              ].map(([x, y, w]) => (
                <div key={y} className="absolute h-14 rounded-[12px] border border-line bg-app" style={{ left: x, top: y, width: 240 + w }} />
              ))}
              {["-left-3 -top-3", "-right-3 -top-3", "-bottom-3 -left-3", "-bottom-3 -right-3"].map((at) => (
                <span key={at} className={`absolute size-2 rounded-[2px] border-[1.5px] border-blue bg-surface ${at}`} />
              ))}
              <span className="absolute -top-8 -left-2 rounded-[5px] bg-blue px-1.5 py-px text-[11px] font-bold text-white">Card</span>
            </div>
          </div>

          {/* Tool bar */}
          <div className="absolute bottom-5 left-1/2 flex h-12 -translate-x-1/2 items-center gap-4 rounded-[14px] bg-dark px-5 shadow-[0_12px_26px_0_#1f3b7333]">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={`size-5 ${i === 1 ? "bg-white" : "bg-ink-subtle"} ${i === 3 ? "rounded-full" : "rounded-[5px]"}`} />
            ))}
          </div>
        </div>

        {/* Design panel */}
        <div className="flex flex-col border-l border-line bg-surface pt-3">
          <div className="flex gap-4 border-b border-line px-4 pb-2.5 text-[12px] font-bold">
            <span className="text-ink">Design</span>
            <span className="text-ink-subtle">Prototype</span>
          </div>
          <div className="flex flex-col gap-2 border-b border-line px-4 py-3">
            <p className="text-[11.5px] font-bold text-ink">Frame</p>
            <div className="flex gap-2">
              {["W 240", "H 204"].map((v) => (
                <span key={v} className="flex-1 rounded-[6px] bg-app px-2 py-1 text-[11px] font-semibold text-ink-2">
                  {v}
                </span>
              ))}
            </div>
          </div>
          {["Auto layout", "Fill", "Stroke", "Effects", "Export"].map((name) => {
            const isTarget = name === "Auto layout";
            return (
              <div key={name} className="relative border-b border-line px-4 py-3">
                {isTarget && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-1.5 inset-y-1 rounded-[7px] border-[2.5px] border-blue shadow-[0_0_0_4px_#3380ff1f]"
                    initial={false}
                    animate={{ opacity: target ? 1 : 0, scale: target ? 1 : 0.96 }}
                    transition={{ duration: 0.25, delay: target ? 0.2 : 0 }}
                  />
                )}
                <div className="flex items-center justify-between" {...(isTarget ? part("island-target") : {})}>
                  <p className="text-[11.5px] font-bold text-ink">{name}</p>
                  <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-ink-muted" strokeWidth={2} strokeLinecap="round" aria-hidden>
                    <path d="M12 6v12M6 12h12" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Windows taskbar */}
      <div className="relative flex h-12 shrink-0 items-center justify-center gap-2.5 border-t border-line bg-surface/90">
        <span className="grid size-8 grid-cols-2 gap-[2px] p-2">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="rounded-[1.5px] bg-blue" />
          ))}
        </span>
        <span className="h-8 w-[200px] rounded-full bg-muted px-4 text-[11.5px] font-semibold leading-8 text-ink-subtle">Search</span>
        <span className="size-7 rounded-[7px] bg-highlight" />
        <span className="size-7 rounded-full bg-blue" />
        <span className="relative size-7 rounded-[7px] bg-purple">
          <span className="absolute -bottom-[7px] left-1/2 h-[3px] w-3 -translate-x-1/2 rounded-full bg-blue" />
        </span>
        <span className="absolute right-5 flex flex-col items-end text-[11px] font-semibold leading-[1.35] text-ink-2 tabular-nums">
          <span>10:42</span>
          <span>11/12/2026</span>
        </span>
      </div>
    </div>
  );
}
/* ---------- The island ---------- */

const ISLAND_BG = "linear-gradient(180deg, #0b0d12 0%, #10141c 55%, #16213d 135%)";

type IslandProps = { role: Role; tab: Tab; setTab: (id: string) => void; open: boolean; setOpen: (v: boolean) => void; reduce: boolean };

function StatusIsland({ role, tab, setTab, open, setOpen, reduce }: IslandProps) {
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const pointerType = useRef("mouse");

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Tap outside closes it on touch screens.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setOpen]);

  const later = (v: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(v), ms);
  };
  const onEnter = (e: PointerEvent) => {
    pointerType.current = e.pointerType;
    if (e.pointerType === "mouse") later(true, 60);
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse") later(false, 220);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setOpen(false);
      toggle.current?.focus();
    }
  };

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.9 };
  const size = open ? OPEN : CLOSED;
  const collapsed = role === "student" ? <StudentCollapsed /> : <AssistantCollapsed />;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
      <motion.div
        ref={box}
        {...part("island-notch")}
        className="pointer-events-auto relative overflow-hidden text-[#f4f6fb] shadow-[0_6px_18px_0_#0b0c1066]"
        style={{ backgroundImage: ISLAND_BG }}
        initial={false}
        animate={{ width: size.width, height: size.height, borderBottomLeftRadius: size.radius, borderBottomRightRadius: size.radius }}
        transition={spring}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
        onFocus={(e) => {
          // Keyboard focus opens it; a tap is handled by the click below.
          if (e.target.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={(e) => {
          if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false);
        }}
        onKeyDown={onKey}
      >
        {/* Waiting for a first hover: a soft ring that says "this opens". */}
        {!open && !reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            animate={{ boxShadow: ["inset 0 0 0 1px #5b9bff00", "inset 0 0 0 1.5px #5b9bff99", "inset 0 0 0 1px #5b9bff00"] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="island-panel"
          aria-label={open ? "Close the status island" : "Open the status island"}
          onClick={(e) => {
            if (e.detail === 0 || pointerType.current !== "mouse") setOpen(!open);
          }}
          className="absolute inset-x-0 top-0 z-10 h-[34px] cursor-pointer rounded-b-[17px] focus-visible:outline-offset-[-3px]"
        />

        <motion.div
          className="absolute inset-x-0 top-0 flex h-[34px] items-center gap-2 px-3.5"
          initial={false}
          animate={{ opacity: open ? 0 : 1 }}
          transition={{ duration: reduce ? 0 : 0.14 }}
        >
          {collapsed}
        </motion.div>

        <motion.div
          id="island-panel"
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{ width: OPEN.width, height: OPEN.height, pointerEvents: open ? "auto" : "none" }}
          initial={false}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.18, delay: open && !reduce ? 0.1 : 0 }}
          aria-hidden={!open}
        >
          <IslandPanel role={role} tab={tab} setTab={setTab} focusable={open} reduce={reduce} className="h-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function IslandPanel({ role, tab, setTab, focusable, reduce, className = "" }: { role: Role; tab: Tab; setTab: (id: string) => void; focusable: boolean; reduce: boolean; className?: string }) {
  const tabs = role === "student" ? studentTabs : assistantTabs;
  return (
    <div className={`flex flex-col px-3.5 pb-[9px] pt-2.5 ${className}`}>
      <header className="flex h-[18px] items-center gap-2">
        <Dot color={role === "student" ? C.blue : C.red} />
        <strong className="text-[12.5px] font-bold">Praktikum desain</strong>
        <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[#98a1b3]">{role === "student" ? "Student" : "Login page · live"}</span>
        <span className="text-[11px] font-semibold text-[#98a1b3] tabular-nums">10:42</span>
      </header>

      <div role="tablist" aria-label="Island pages" className="mt-2 flex gap-1 border-b border-white/[0.08]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            tabIndex={focusable ? 0 : -1}
            aria-selected={t.id === tab.id}
            onClick={() => setTab(t.id)}
            className={`relative -mb-px flex cursor-pointer items-center gap-[5px] border-b-2 px-[9px] pb-1.5 pt-1 text-[11px] font-bold transition-colors ${
              t.id === tab.id ? "border-[#5b9bff] text-white" : "border-transparent text-[#8b93a5] hover:text-[#d4d9e4]"
            }`}
          >
            {t.label}
            {t.badge ? <span className="grid h-[15px] min-w-[15px] place-items-center rounded-full bg-[#d2665c] px-1 text-[9px] text-white">{t.badge}</span> : null}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="relative min-h-[160px] flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={role + tab.id}
            className="absolute inset-0 flex flex-col justify-center gap-[7px] px-0.5 py-2"
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.16 }}
          >
            {tab.body}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-[7px]">{tab.actions}</footer>
    </div>
  );
}

/* ---------- Island building blocks (mirror app/src/ui/island.css) ---------- */

function Dot({ color }: { color: string }) {
  return <span className="size-[9px] shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 0 3px ${color}33` }} />;
}

function Act({ children, keys, primary }: { children: ReactNode; keys?: string; primary?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[9px] px-2.5 py-1 text-[11px] font-bold ${
        primary ? "bg-gradient-to-b from-[#4089ff] to-[#2f74ea] text-white shadow-[0_4px_10px_0_#3380ff4d]" : "bg-white/[0.07] text-[#e6e9f2]"
      }`}
    >
      {children}
      {keys && <kbd className="font-sans text-[9.5px] font-semibold opacity-60">{keys}</kbd>}
    </span>
  );
}

function Kpi({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex flex-col rounded-[10px] border border-white/[0.06] bg-white/[0.04] px-2 py-[5px]">
      <span className="text-[9px] font-bold uppercase tracking-[0.8px] text-[#8b93a5]">{label}</span>
      <b className="text-[17px] font-bold leading-[1.2] tabular-nums" style={{ color: color ?? "#f4f6fb" }}>
        {value}
      </b>
    </div>
  );
}

function Strip({ count, at }: { count: number; at: number }) {
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < at - 1 ? "#9b7bff" : i === at - 1 ? "#3380ff" : "#ffffff1a" }} />
      ))}
    </div>
  );
}

function Initials({ name }: { name: string }) {
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[6px] bg-[#22324f] text-[9px] font-bold text-[#a9c4ff]">
      {name
        .split(" ")
        .map((w) => w[0])
        .join("")}
    </span>
  );
}

/* ---------- Student ---------- */

function StudentCollapsed() {
  return (
    <>
      <Dot color={C.blue} />
      <span className="min-w-0 flex-1 truncate text-center text-[12px] font-bold">Part 2 · step 3/5</span>
      <span className="text-[11px] font-bold text-[#c9cfdb]">8 left</span>
    </>
  );
}

const studentTabs: Tab[] = [
  {
    id: "now",
    label: "My step",
    body: (
      <>
        <div className="grid grid-cols-3 gap-1.5">
          <Kpi label="Part" value="2 of 4" />
          <Kpi label="Step" value="3 of 5" color={C.blue} />
          <Kpi label="Questions" value="8 left" />
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-[11.5px] font-bold">Auto layout</span>
          <span className="text-[11px] font-bold" style={{ color: C.blue }}>
            Follow the blue cursor
          </span>
        </div>
        <Strip count={5} at={3} />
        <p className="text-[11px] font-medium leading-[1.4] text-[#c9cfdb]">Click Auto layout in the Design panel. Lighthouse checks the change, then shows step 4.</p>
      </>
    ),
    actions: (
      <>
        <Act primary keys="Alt + L">
          Ask
        </Act>
        <Act keys="Alt + Shift + N">Next step</Act>
        <Act>Ask assistant to come</Act>
      </>
    ),
  },
  {
    id: "questions",
    label: "Questions",
    body: (
      <>
        <div className="flex items-baseline justify-between">
          <b className="text-[14px] font-bold">8 of 10 questions left</b>
          <small className="text-[11px] font-semibold text-[#98a1b3]">2 used</small>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.1]">
          <span className="block h-full w-4/5 rounded-full bg-[#3380ff]" />
        </div>
        <small className="text-[10.5px] font-medium text-[#98a1b3]">Continue step and Next step do not use the limit.</small>
        <div className="flex flex-col gap-0.5 rounded-[9px] bg-white/[0.04] px-2.5 py-1.5">
          <small className="text-[10.5px] font-semibold text-[#98a1b3]">Your last question</small>
          <p className="truncate text-[11px] font-semibold text-[#e6e9f2]">Kotak saya nggak mau rapi berjejer, gimana?</p>
        </div>
      </>
    ),
    actions: (
      <Act primary keys="Alt + L">
        Ask
      </Act>
    ),
  },
];

/* ---------- Lab assistant ---------- */

const PARTS: { stuck: number; slow: number; onTrack: number }[] = [
  { stuck: 0, slow: 0, onTrack: 2 },
  { stuck: 3, slow: 2, onTrack: 9 },
  { stuck: 0, slow: 2, onTrack: 4 },
  { stuck: 0, slow: 1, onTrack: 1 },
  { stuck: 0, slow: 0, onTrack: 0 },
];
const CAUGHT_UP = 8;
const PEAK = 14;

function AssistantCollapsed() {
  return (
    <>
      <Dot color={C.red} />
      <span className="min-w-0 flex-1 truncate text-center text-[12px] font-bold">3 stuck · 8/32 done</span>
      <span className="flex h-3.5 items-end gap-[2px]">
        {PARTS.map((p, i) => {
          const n = p.stuck + p.slow + p.onTrack;
          return <i key={i} className="block w-[3px] rounded-[1px]" style={{ height: Math.max(2, (n / PEAK) * 14), background: p.stuck ? "#d2665c" : p.slow ? C.yellow : "#3380ff" }} />;
        })}
      </span>
    </>
  );
}

function Column({ label, segments, hot }: { label: string; segments: [string, number][]; hot?: boolean }) {
  const total = segments.reduce((s, [, n]) => s + n, 0);
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-[3px]">
      <em className="h-2.5 text-[8.5px] font-semibold leading-none not-italic text-[#98a1b3]">{total || ""}</em>
      <div className="flex w-full max-w-[26px] flex-col-reverse overflow-hidden rounded-[4px_4px_2px_2px] bg-white/[0.06]" style={{ height: `${Math.max(6, (total / PEAK) * 100)}%`, minHeight: 2 }}>
        {segments.map(([color, n]) => (n ? <span key={color} style={{ flexGrow: n, background: color }} /> : null))}
      </div>
      <small className={`text-[8.5px] font-bold ${hot ? "text-[#ff8a80]" : "text-[#7d8597]"}`}>{label}</small>
    </div>
  );
}

const assistantTabs: Tab[] = [
  {
    id: "class",
    label: "Class",
    body: (
      <>
        <div className="grid grid-cols-4 gap-1.5">
          <Kpi label="Stuck" value="3" color="#ff8a80" />
          <Kpi label="Slow" value="5" color={C.yellow} />
          <Kpi label="On track" value="16" color={C.blue} />
          <Kpi label="Caught up" value="8/32" color={C.purple} />
        </div>
        <div className="flex h-[52px] items-end gap-1.5">
          {PARTS.map((p, i) => (
            <Column
              key={i}
              label={String(i + 1)}
              hot={i === 1}
              segments={[
                ["#d2665c", p.stuck],
                [C.yellow, p.slow],
                ["#3380ff", p.onTrack],
              ]}
            />
          ))}
          <Column label="Caught up" segments={[["#9b7bff", CAUGHT_UP]]} />
        </div>
        <p className="truncate text-[11px] font-medium text-[#c9cfdb]">
          <b className="text-[#ff8a80]">Part 2 · Auto layout</b> · step 3 of 5: Click Auto layout · 3 stuck
        </p>
      </>
    ),
    actions: (
      <>
        <Act primary keys="Alt + Shift + M">
          Manage class
        </Act>
        <Act keys="Alt + Shift + P">Progress map</Act>
      </>
    ),
  },
  {
    id: "help",
    label: "Needs help",
    badge: 3,
    body: (
      <div className="flex flex-col gap-0.5">
        {(
          [
            ["Rina Kartika", "Same step for 4 min", "4m 12s", false],
            ["Fajar Aditya", "Asked you to come to the desk", "2m 40s", true],
            ["Dewi Lestari", "The guide can't find Auto layout on screen", "1m 05s", false],
          ] as const
        ).map(([name, reason, since, wants]) => (
          <div key={name} className="flex items-start gap-2 rounded-[8px] px-1.5 py-1 hover:bg-white/[0.05]">
            <Initials name={name} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11.5px] font-bold">{name}</span>
              <span className="truncate text-[10px] font-semibold text-[#98a1b3]">Part 2 · Auto layout · step 3 of 5</span>
              <span className="truncate text-[10px] font-semibold text-[#ff8a80]">{reason}</span>
            </span>
            {wants && <span className="mt-0.5 rounded-[6px] bg-[#ffc857] px-1.5 text-[9px] font-bold leading-4 text-[#2a2007]">WANTS YOU</span>}
            <span className="pt-0.5 text-[11px] font-bold text-[#ff8a80] tabular-nums">{since}</span>
          </div>
        ))}
      </div>
    ),
    actions: (
      <Act primary keys="Alt + Shift + P">
        Progress map
      </Act>
    ),
  },
  {
    id: "questions",
    label: "Questions",
    body: (
      <div className="flex flex-col gap-1.5">
        {(
          [
            ["Rina", "Part 2 · step 3", "2 min ago", "Kotak saya nggak mau rapi berjejer, gimana?"],
            ["Fajar", "Part 2 · step 1", "5 min ago", "Frame-nya dibuat dari menu mana?"],
          ] as const
        ).map(([name, where, ago, text]) => (
          <div key={name} className="flex flex-col gap-0.5 rounded-[9px] bg-white/[0.04] px-2.5 py-1.5">
            <div className="flex items-center gap-[5px] text-[10.5px]">
              <b>{name}</b>
              <span className="rounded-[5px] bg-[#1f2a40] px-1.5 text-[9.5px] font-bold text-[#a9c4ff]">{where}</span>
              <span className="rounded-[5px] bg-[#1f2a40] px-1.5 text-[9.5px] font-bold text-[#a9c4ff]">Design editor</span>
              <span className="ml-auto font-semibold text-[#98a1b3]">{ago}</span>
            </div>
            <p className="truncate text-[11px] font-semibold text-[#e6e9f2]">{text}</p>
          </div>
        ))}
      </div>
    ),
    actions: (
      <Act primary keys="Alt + Shift + M">
        All questions
      </Act>
    ),
  },
];
