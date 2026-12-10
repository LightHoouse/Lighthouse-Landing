import { AnimatePresence, motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import cursorSvg from "../assets/guide-cursor-44.svg";
import type { Script, Step } from "./guide";
import { scripts } from "./scripts";

/* ---------------------------------------------------------------------------------------------
 * Geometry of the "Guide cursor" SVG (44 × 46.5): the tip, and the direction the arrow points
 * when upright (tail → tip, screen coordinates). While flying, the arrow banks so the tip leads.
 * ------------------------------------------------------------------------------------------- */
const TIP = { x: 11, y: 6.875 };
const REST_HEADING = Math.atan2(6.875 - 28, 11 - 24); // ≈ -122°
const PILL_GAP = { x: 26, y: 30 };
const DEFAULT_AT: [number, number] = [0.62, 0.68];
const DEFAULT_HOVER = "That's the one. Go ahead, you click.";
const DEFAULT_DONE = "Nice. You did that yourself ✓";

type V = { x: number; y: number };
type Tone = "blue" | "light" | "done";
type Flight = { p0: V; c1: V; c2Off: V; start: number; dur: number; momentum: boolean };
type Gesture = { kind: "loop" | "nudge"; start: number; dur: number };
type Ui = { visible: boolean; text: string; typing: boolean; tone: Tone; above: boolean; flipX: boolean; ring: boolean; ping: number };

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function bezier(p0: V, c1: V, c2: V, p3: V, s: number): V {
  const u = 1 - s;
  const a = u * u * u,
    b = 3 * u * u * s,
    c = 3 * u * s * s,
    d = s * s * s;
  return { x: a * p0.x + b * c1.x + c * c2.x + d * p3.x, y: a * p0.y + b * c1.y + c * c2.y + d * p3.y };
}

const GESTURE_MS = { loop: 1500, nudge: 850 } as const;

/** Offset from the resting point for a flourish, or null once it's over. */
function gestureOffset(g: Gesture, now: number): V | null {
  const t = (now - g.start) / g.dur;
  if (t < 0) return { x: 0, y: 0 };
  if (t >= 1) return null;
  if (g.kind === "loop") {
    // A lazy loop below-right of the tip that starts and ends exactly on the resting point.
    const r = 18;
    const th = (225 * Math.PI) / 180 + Math.PI * 2 * easeInOutSine(t);
    return { x: r * Math.SQRT1_2 + r * Math.cos(th), y: r * Math.SQRT1_2 + r * Math.sin(th) };
  }
  // Two soft taps toward the target — it gestures, it never presses.
  const a = 8 * Math.pow(Math.sin(2 * Math.PI * t), 2);
  return { x: a * Math.cos(REST_HEADING), y: a * Math.sin(REST_HEADING) };
}

/** Per-character delay: a quick, slightly uneven rhythm with a beat after punctuation. */
function charDelay(text: string, i: number) {
  return 24 + ((i * 37) % 17) + (/[,.?!…:]/.test(text[i - 1] ?? "") ? 140 : 0);
}

function isInteractive(el: Element) {
  return el.matches("a,button,[role=button],summary") || !!el.querySelector("a,button,[role=button],summary");
}

/**
 * The page-wide AI guide. A single cursor that flies along curves between rehearsed waypoints,
 * banks into its turns, types what it's doing letter by letter, and stays locked to the page while
 * you scroll (everything lives in page coordinates, so scrolling simply carries it).
 */
export function GuideLayer({ enabled }: { enabled: boolean }) {
  const reduce = !!useReducedMotion();

  // The cursor moves every frame, so it's written straight to the DOM (no React/Motion re-render
  // in the hot path — that's what caused one-frame flashes of stale positions).
  const moverRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLImageElement>(null);
  const pillSlotRef = useRef<HTMLDivElement>(null);

  const ringSpring = reduce ? { duration: 0 } : { stiffness: 170, damping: 26 };
  const rx = useSpring(0, ringSpring);
  const ry = useSpring(0, ringSpring);
  const rw = useSpring(0, ringSpring);
  const rh = useSpring(0, ringSpring);
  const [ringRadius, setRingRadius] = useState(12);

  const [ui, setUi] = useState<Ui>({ visible: false, text: "", typing: false, tone: "blue", above: false, flipX: false, ring: false, ping: 0 });
  const pillRef = useRef<HTMLDivElement>(null);

  const pointer = useRef<{ hover: Element | null; clicked: Element | null; clickedAt: number }>({ hover: null, clicked: null, clickedAt: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.hover = (e.target as Element | null)?.closest?.("[data-guide]") ?? null;
    };
    const onLeave = () => {
      pointer.current.hover = null;
    };
    const onClick = (e: MouseEvent) => {
      const g = (e.target as Element | null)?.closest?.("[data-guide]");
      if (g) Object.assign(pointer.current, { clicked: g, clickedAt: performance.now() });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      setUi((u) => ({ ...u, visible: false }));
      return;
    }

    // ---- engine state, in page coordinates ----
    const pos: V = { x: window.scrollX + window.innerWidth + 60, y: window.scrollY + window.innerHeight * 0.7 };
    let vel: V = { x: 0, y: 0 };
    // Heading as a unit vector relative to "upright" (angle 0). Blending vectors instead of angles
    // means it can never spin the long way round when the travel direction is near ±180°.
    let head: V = { x: 1, y: 0 };
    let started = false;

    let waypoints: HTMLElement[] = [];
    let active: HTMLElement | null = null;
    let script: Script | null = null;
    let stepIdx = 0;
    let phase: "fly" | "rest" | "idle" = "idle";
    let flight: Flight | null = null;
    let arcSide = 1;
    let gesture: Gesture | null = null;
    let restBase: V = { ...pos };
    let typedDoneAt = 0;
    let activatedAt = 0;
    let nextIdleGesture = 0;
    let idleKind: Gesture["kind"] = "loop";

    let shown = "";
    let want = "";
    let nextCharAt = 0;
    let tone: Tone = "blue";
    let above = false;
    let flipX = false;
    let ping = 0;
    let ringRadiusNow = -1;
    let lastUi: Ui | null = null;

    let frame = 0;
    let last = performance.now();
    let raf = 0;

    const commit = (u: Ui) => {
      const prev = lastUi;
      if (prev && (Object.keys(u) as (keyof Ui)[]).every((k) => u[k] === prev[k])) return;
      lastUi = u;
      setUi(u);
    };

    const topInset = () => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;

    const stepTarget = (step: Step): HTMLElement =>
      (step.to ? active?.querySelector<HTMLElement>(`[data-guide-part="${step.to}"]`) : null) ?? active!;

    const onScreen = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.bottom > topInset() + 8 && r.top < window.innerHeight - 8;
    };

    /** Go to the next step whose target is actually visible (phones stack things vertically). */
    const goToStep = (from: number) => {
      const steps = script!.steps;
      for (let k = 0; k < steps.length; k++) {
        const i = script!.loop ? (from + k) % steps.length : from + k;
        if (i >= steps.length) break;
        if (onScreen(stepTarget(steps[i]))) {
          stepIdx = i;
          phase = "fly";
          flight = null;
          gesture = null;
          want = "";
          return true;
        }
      }
      return false;
    };

    const targetPoint = (step: Step) => {
      const r = stepTarget(step).getBoundingClientRect();
      const [ax, ay] = step.at ?? DEFAULT_AT;
      const vx = clamp(r.left + r.width * ax, 10, window.innerWidth - 10);
      return { p: { x: vx + window.scrollX, y: r.top + r.height * ay + window.scrollY }, r };
    };

    const beginFlight = (p3: V, step: Step, now: number) => {
      const dx = p3.x - pos.x;
      const dy = p3.y - pos.y;
      const d = Math.hypot(dx, dy);
      const dir = d > 0 ? { x: dx / d, y: dy / d } : { x: 1, y: 0 };
      const perp = { x: -dir.y, y: dir.x };
      // Bow the path to one side; "up" means toward the top of the screen.
      let side = arcSide;
      if (step.arc === "up") side = perp.y < 0 ? 1 : -1;
      else if (step.arc === "down") side = perp.y > 0 ? 1 : -1;
      else arcSide = -arcSide;
      const bend = Math.min(d * 0.28, 170) * side;
      const speed = Math.hypot(vel.x, vel.y);
      const momentum = speed > 0.12;
      // Carry the current heading into the new curve, so a change of mind mid-air turns smoothly.
      const c1 = momentum
        ? { x: pos.x + (vel.x / speed) * d * 0.35, y: pos.y + (vel.y / speed) * d * 0.35 }
        : { x: pos.x + dir.x * d * 0.3 + perp.x * bend, y: pos.y + dir.y * d * 0.3 + perp.y * bend };
      const c2Off = { x: -dir.x * d * 0.3 + perp.x * bend * 0.45, y: -dir.y * d * 0.3 + perp.y * bend * 0.45 };
      flight = { p0: { ...pos }, c1, c2Off, start: now, dur: reduce || d < 2 ? 0 : clamp(520 + d * 0.7, 700, 1800), momentum };
    };

    const land = (step: Step, at: V, now: number) => {
      phase = "rest";
      flight = null;
      restBase = { ...at };
      want = step.say ?? "";
      tone = step.tone ?? "blue";
      typedDoneAt = want ? 0 : now;
      ping++;
      gesture = step.gesture && !reduce ? { kind: step.gesture, start: now + 150, dur: GESTURE_MS[step.gesture] } : null;
      nextIdleGesture = now + 4800;
      // Decide which side the label sits on once per landing, so it never jumps while you scroll.
      const vx = pos.x - window.scrollX;
      const vy = pos.y - window.scrollY;
      const estW = (want.length || 10) * 7.7 + 44;
      flipX = vx + PILL_GAP.x + estW > window.innerWidth - 12;
      above = !!step.above || vy + PILL_GAP.y + 46 > window.innerHeight - 12;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(48, now - last) || 16;
      last = now;
      if (frame++ % 30 === 0) waypoints = Array.from(document.querySelectorAll<HTMLElement>("[data-guide]"));

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const inset = topInset();
      const anchor = inset + (vh - inset) * 0.45;

      // 1. Which waypoint is nearest the reading line? Hysteresis keeps it from ping-ponging.
      let best: HTMLElement | null = null;
      let bestScore = Infinity;
      let activeScore = Infinity;
      for (const el of waypoints) {
        const r = el.getBoundingClientRect();
        const visible = Math.min(r.bottom, vh) - Math.max(r.top, inset);
        if (r.width === 0 || visible < Math.min(r.height * 0.5, 120)) continue;
        const edge = anchor >= r.top && anchor <= r.bottom ? 0 : Math.min(Math.abs(r.top - anchor), Math.abs(r.bottom - anchor));
        const score = edge + Math.abs(r.top + r.height / 2 - anchor) * 0.15;
        if (el === active) activeScore = score;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      const lost = activeScore === Infinity;
      if (best && best !== active && (lost || (bestScore < activeScore - 90 && now - activatedAt > 500))) {
        const s = scripts[best.dataset.guide ?? ""];
        if (s) {
          active = best;
          script = s;
          activatedAt = now;
          if (!goToStep(0)) {
            stepIdx = 0;
            phase = "fly";
            flight = null;
            want = "";
          }
          started = true;
        }
      } else if (!best && active) {
        // Nothing to talk about: stay put where we were (the page carries us away) and go quiet.
        active = null;
        script = null;
        want = "";
        if (phase === "fly") restBase = { ...pos };
        phase = "idle";
        flight = null;
        nextIdleGesture = now + 2500;
      }

      const prev = { ...pos };
      let ringRect: DOMRect | null = null;
      let ringR = 0;

      if (active && script) {
        const step = script.steps[stepIdx];
        const { p, r } = targetPoint(step);
        if (step.ring !== undefined) {
          ringRect = r;
          ringR = step.ring;
        }

        if (phase === "fly") {
          if (!flight) beginFlight(p, step, now);
          const f = flight!;
          const t = f.dur === 0 ? 1 : clamp((now - f.start) / f.dur, 0, 1);
          const s = f.momentum ? easeOutCubic(t) * 0.35 + easeInOutCubic(t) * 0.65 : easeInOutCubic(t);
          Object.assign(pos, bezier(f.p0, f.c1, { x: p.x + f.c2Off.x, y: p.y + f.c2Off.y }, p, s));
          if (t >= 1) land(step, p, now);
        } else {
          restBase = p;

          // Reactions to the visitor while we're resting on this waypoint.
          const { hover, clicked, clickedAt } = pointer.current;
          const interactive = isInteractive(active);
          let say = step.say ?? "";
          let t: Tone = step.tone ?? "blue";
          if (clicked === active && now - clickedAt < 2600) {
            say = script.done ?? (interactive ? DEFAULT_DONE : say);
            t = "done";
          } else if (hover === active && (script.hover || interactive)) {
            say = script.hover ?? DEFAULT_HOVER;
          }
          if (say !== want) {
            want = say;
            typedDoneAt = 0;
          }
          tone = t;

          // Move on once the line has had a moment to be read (and the flourish is finished).
          if (typedDoneAt && !gesture && hover !== active) {
            const hold = step.say ? (step.hold ?? 1700) : 60;
            const more = script.loop || stepIdx < script.steps.length - 1;
            if (more && now - typedDoneAt > hold && !goToStep(stepIdx + 1) && script.loop) goToStep(0);
          }
        }
      }

      // 2. Resting or idle: hold the point (page coords, so scrolling can't shake it) + any flourish.
      if (phase !== "fly" && started) {
        if (!gesture && !reduce && now > nextIdleGesture && (phase === "idle" || typedDoneAt)) {
          gesture = { kind: idleKind, start: now, dur: GESTURE_MS[idleKind] };
          idleKind = idleKind === "loop" ? "nudge" : "loop";
          nextIdleGesture = now + 5200;
        }
        let off = gesture ? gestureOffset(gesture, now) : null;
        if (gesture && !off) {
          gesture = null;
          off = null;
        }
        pos.x = restBase.x + (off?.x ?? 0);
        pos.y = restBase.y + (off?.y ?? 0);
      }

      // 3. Bank into the direction of travel; swing back upright to point once it slows down.
      const k = 1 - Math.exp(-dt / 60);
      vel = { x: vel.x + ((pos.x - prev.x) / dt - vel.x) * k, y: vel.y + ((pos.y - prev.y) / dt - vel.y) * k };
      const speed = Math.hypot(vel.x, vel.y);
      const lead = reduce ? 0 : Math.min(0.92, speed / 0.55);
      const travel = speed > 0.01 ? wrap(Math.atan2(vel.y, vel.x) - REST_HEADING) : 0;
      const aim: V = { x: 1 - lead + lead * Math.cos(travel), y: lead * Math.sin(travel) };
      const kh = 1 - Math.exp(-dt / 75);
      const hx = head.x + (aim.x - head.x) * kh;
      const hy = head.y + (aim.y - head.y) * kh;
      const hl = Math.hypot(hx, hy) || 1;
      head = { x: hx / hl, y: hy / hl };
      if (moverRef.current) moverRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (arrowRef.current) arrowRef.current.style.transform = `rotate(${(Math.atan2(head.y, head.x) * 180) / Math.PI}deg)`;

      // 4. Typewriter: backspace to the shared prefix, then type forward letter by letter.
      if (shown !== want && now >= nextCharAt) {
        if (reduce) shown = want;
        else if (want.startsWith(shown)) {
          shown = want.slice(0, shown.length + 1);
          nextCharAt = now + charDelay(want, shown.length);
        } else {
          shown = shown.slice(0, -1);
          nextCharAt = now + 11;
        }
      }
      if (shown === want && want && !typedDoneAt) typedDoneAt = now;

      // 5. Keep the label on screen horizontally (its vertical side is decided on landing).
      const pw = pillRef.current?.offsetWidth ?? 0;
      const vx = pos.x - window.scrollX;
      const left = flipX ? vx - 12 - pw : vx + PILL_GAP.x;
      if (pillSlotRef.current) pillSlotRef.current.style.transform = `translateX(${clamp(left, 12, Math.max(12, vw - 12 - pw)) - vx}px)`;

      // 6. Outline: glides ahead to the next target, shows once we've landed.
      if (ringRect) {
        const pad = 6;
        rx.set(ringRect.left - pad + window.scrollX);
        ry.set(ringRect.top - pad + window.scrollY);
        rw.set(ringRect.width + pad * 2);
        rh.set(ringRect.height + pad * 2);
        if (ringRadiusNow !== ringR + pad) {
          ringRadiusNow = ringR + pad;
          setRingRadius(ringRadiusNow);
        }
      }

      // Don't draw over the sticky nav if the page has carried our resting spot up under it.
      const underNav = phase !== "fly" && pos.y - window.scrollY < inset + 4;
      commit({ visible: started && !underNav, text: shown, typing: shown !== want, tone, above, flipX, ring: !!ringRect && phase === "rest", ping });
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, reduce, rx, ry, rw, rh]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[60] overflow-hidden">
      {/* Target outline, like the product's blue highlight around the next control. */}
      <motion.div
        className="absolute left-0 top-0 border-[3px] border-blue shadow-[0_0_0_6px_#3380ff1f]"
        style={{ x: rx, y: ry, width: rw, height: rh, borderRadius: ringRadius }}
        animate={{ opacity: ui.visible && ui.ring ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      <div ref={moverRef} className="absolute left-0 top-0 will-change-transform" style={{ transform: "translate3d(-200px, -200px, 0)" }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: ui.visible ? 1 : 0 }} transition={{ duration: 0.4 }}>
          {/* One soft ping on landing: "here". */}
          {!reduce && ui.ping > 0 && (
            <motion.span
              key={ui.ping}
              className="absolute -left-4 -top-4 block size-8 rounded-full border-2 border-blue"
              initial={{ scale: 0.3, opacity: 0.8 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          )}

          <img
            ref={arrowRef}
            src={cursorSvg}
            alt=""
            width={44}
            height={46.5}
            className="absolute block max-w-none will-change-transform"
            style={{ left: -TIP.x, top: -TIP.y, transformOrigin: `${TIP.x}px ${TIP.y}px` }}
          />

          <div
            ref={pillSlotRef}
            className="absolute left-0"
            style={{ top: ui.above ? undefined : PILL_GAP.y, bottom: ui.above ? 18 : undefined }}
          >
            <AnimatePresence>
              {ui.text && (
                <motion.div
                  key="pill"
                  ref={pillRef}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  style={{ transformOrigin: ui.flipX ? "100% 0%" : "0% 0%" }}
                  className={`flex max-w-[min(360px,calc(100vw-24px))] items-center whitespace-nowrap rounded-full font-bold leading-[1.45] shadow-[0_10px_24px_0_#1f3b7340] ${
                    ui.tone === "done"
                      ? "bg-dark px-4 py-2.5 text-[14px] text-white"
                      : ui.tone === "light"
                        ? "bg-surface px-[18px] py-3 text-[15px] text-blue-text"
                        : "bg-blue px-4 py-2.5 text-[14px] text-white"
                  }`}
                >
                  <span className="truncate">{ui.text}</span>
                  {ui.typing && <span className="ml-[2px] inline-block h-[1.05em] w-[2px] shrink-0 animate-pulse rounded-full bg-current opacity-80" />}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
