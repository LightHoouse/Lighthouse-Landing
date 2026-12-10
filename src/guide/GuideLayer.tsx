import { AnimatePresence, motion, type MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { useEffect, useRef, useState } from "react";
import cursorSvg from "../assets/guide-cursor-44.svg";
import type { GuideMode } from "./guide";

/** Tip of the arrow inside the 44 × 46.5 "Guide cursor" SVG from Figma. */
const TIP = { x: 11, y: 6.875 };
const PILL_GAP = { x: 26, y: 30 };
const DEFAULT_AT: [number, number] = [0.62, 0.68];
const DEFAULT_HOVER = "That's the one. Go ahead, you click.";
const DEFAULT_DONE = "Nice. You did that yourself ✓";

type Ui = {
  visible: boolean;
  label: string;
  mode: GuideMode | "idle";
  tone: "blue" | "ask" | "done" | "light";
  step: [number, number] | null;
  arrived: boolean;
  flipX: boolean;
  flipY: boolean;
  ring: boolean;
};

const INITIAL_UI: Ui = {
  visible: false,
  label: "",
  mode: "idle",
  tone: "blue",
  step: null,
  arrived: false,
  flipX: false,
  flipY: false,
  ring: false,
};

function parseAt(v: string | null): [number, number] {
  if (!v) return DEFAULT_AT;
  const [a, b] = v.split(",").map(Number);
  return [a, b];
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function isInteractive(el: Element) {
  return el.matches("a,button,[role=button],summary") || !!el.querySelector("a,button,[role=button],summary");
}

/**
 * Page-wide AI guide cursor. It hops between waypoints declared with `guide()` in the sections.
 * It never clicks — it reacts when *you* do.
 *
 * Positions live in page coordinates, so while the visitor scrolls the cursor is carried by the
 * page itself and stays locked to its target. Springs are only used for the *travel* between
 * targets: on a switch the old position becomes an offset that eases back to zero.
 */
export function GuideLayer({ enabled }: { enabled: boolean }) {
  const reduce = useReducedMotion();
  // Critically damped: glides to the next target without overshooting or wobbling.
  const travel = reduce ? { duration: 0 } : { stiffness: 150, damping: 26, mass: 1 };

  // Where the target is (page px, set directly each frame) + travel offset (sprung to 0 on a switch).
  const atX = useMotionValue(-200);
  const atY = useMotionValue(-200);
  const ox = useSpring(0, travel);
  const oy = useSpring(0, travel);
  const x = useTransform(() => atX.get() + ox.get());
  const y = useTransform(() => atY.get() + oy.get());

  // Highlight ring, same idea.
  const rtx = useMotionValue(0);
  const rty = useMotionValue(0);
  const rox = useSpring(0, travel);
  const roy = useSpring(0, travel);
  const rx = useTransform(() => rtx.get() + rox.get());
  const ry = useTransform(() => rty.get() + roy.get());
  const rw = useSpring(0, travel);
  const rh = useSpring(0, travel);
  const [ringRadius, setRingRadius] = useState(12);

  // Lean into the direction of travel, like a hand moving a mouse. Zero while locked.
  const vx = useVelocity(ox);
  const rotate = useTransform(vx, [-1600, 0, 1600], reduce ? [0, 0, 0] : [-12, 0, 12]);

  // Horizontal offset of the label from the tip, clamped every frame so it never leaves the screen.
  const pillX = useMotionValue(PILL_GAP.x);

  const [ui, setUi] = useState<Ui>(INITIAL_UI);
  const [typed, setTyped] = useState("");
  const pillRef = useRef<HTMLDivElement>(null);

  // Pointer state, read by the frame loop.
  const pointer = useRef<{ hover: Element | null; clicked: Element | null; clickedAt: number }>({
    hover: null,
    clicked: null,
    clickedAt: 0,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.hover = (e.target as Element | null)?.closest?.("[data-guide]") ?? null;
    };
    const onLeave = () => (pointer.current.hover = null);
    const onClick = (e: MouseEvent) => {
      const g = (e.target as Element | null)?.closest?.("[data-guide]");
      if (g) {
        pointer.current.clicked = g;
        pointer.current.clickedAt = performance.now();
      }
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

    let raf = 0;
    let frame = 0;
    let waypoints: HTMLElement[] = [];
    let active: HTMLElement | null = null;
    let activatedAt = 0;
    let lastUi: Ui = INITIAL_UI;
    let lastTyped = "";
    let lastKey = "";
    let flipY = false;
    let hasTarget = false;

    const commit = (next: Ui) => {
      const changed = (Object.keys(next) as (keyof Ui)[]).some((k) =>
        k === "step" ? next.step?.join() !== lastUi.step?.join() : next[k] !== lastUi[k],
      );
      if (changed) {
        lastUi = next;
        setUi(next);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (frame++ % 30 === 0) waypoints = Array.from(document.querySelectorAll<HTMLElement>("[data-guide]"));

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Anything tucked under the sticky nav is out of reach, so don't point at it.
      const topInset = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const anchor = topInset + (vh - topInset) * 0.45;

      // 1. Pick the waypoint nearest the reading line, with a little hysteresis so it doesn't flicker.
      let best: HTMLElement | null = null;
      let bestScore = Infinity;
      let activeScore = Infinity;
      for (const el of waypoints) {
        const r = el.getBoundingClientRect();
        // Must be meaningfully on screen below the nav (tall waypoints count while half of them shows).
        const shown = Math.min(r.bottom, vh) - Math.max(r.top, topInset);
        if (r.width === 0 || shown < Math.min(r.height * 0.5, 120)) continue;
        const edge = anchor >= r.top && anchor <= r.bottom ? 0 : Math.min(Math.abs(r.top - anchor), Math.abs(r.bottom - anchor));
        const score = edge + Math.abs(r.top + r.height / 2 - anchor) * 0.15;
        if (el === active) activeScore = score;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      const lostActive = activeScore === Infinity;
      // Switch only when clearly better and not right after the last switch, so it never ping-pongs.
      if (best && best !== active && (lostActive || (bestScore < activeScore - 90 && now - activatedAt > 400))) {
        active = best;
        activatedAt = now;
      } else if (!best) {
        active = null;
      }

      // 2. Nothing in view: stay where we last pointed (the page carries us away) and go quiet.
      if (!active) {
        commit({ ...lastUi, visible: hasTarget, label: "", mode: "idle", step: null, arrived: false, ring: false });
        return;
      }

      const el = active;
      const mode = (el.dataset.guideMode as GuideMode) ?? "point";
      const since = now - activatedAt;
      let target: Element = el;
      let label = el.dataset.guideLabel ?? "";

      if (mode === "tour") {
        // Only tour the stops you can actually see (on phones the steps stack vertically).
        const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-guide-stop]")).filter((s) => {
          const b = s.getBoundingClientRect();
          return b.top >= topInset && b.bottom <= vh;
        });
        if (stops.length) {
          const idx = Math.floor(since / 2200) % stops.length;
          target = stops[idx];
          label = stops[idx].dataset.guideLabel ?? label;
        }
      }

      const r = target.getBoundingClientRect();
      const sx = window.scrollX;
      const sy = window.scrollY;
      const [ax, ay] = parseAt((target as HTMLElement).dataset.guideAt ?? el.dataset.guideAt ?? null);
      let tx = r.left + r.width * ax;
      let ty = r.top + r.height * ay;

      if (mode === "trace") {
        // One unhurried sweep along the top of the line, then rest at its end.
        const k = easeInOut(Math.min(1, since / 1800));
        tx = r.left + r.width * (0.04 + 0.92 * k);
        ty = r.top + r.height * 0.12 - Math.sin(k * Math.PI) * 6;
      } else if (mode === "orbit") {
        // One loop around the number, then settle at its lower right.
        const k = easeInOut(Math.min(1, since / 2000));
        const a = Math.PI / 4 + k * Math.PI * 2;
        const rad = Math.max(r.width, r.height) / 2 + 22;
        tx = r.left + r.width / 2 + Math.cos(a) * rad;
        ty = r.top + r.height / 2 + Math.sin(a) * rad * 0.62;
      } else if (mode === "dock") {
        // The 74.8px design cursor's tip, scaled to our 44px cursor centred in the same slot.
        tx = r.left + 18.7;
        ty = r.top + 11.7;
      }
      tx = Math.min(Math.max(tx, 10), vw - 10);

      // New target (waypoint or tour stop)? Turn the jump into a glide.
      const key = `${waypoints.indexOf(el)}:${target === el ? "" : Array.prototype.indexOf.call(el.querySelectorAll("[data-guide-stop]"), target)}`;
      const switched = key !== lastKey;
      const glide = (at: MotionValue<number>, offset: MotionValue<number>, next: number) => {
        if (switched && hasTarget) offset.jump(at.get() + offset.get() - next);
        at.set(next);
        if (switched) offset.set(0);
      };
      glide(atX, ox, tx + sx);
      glide(atY, oy, ty + sy);
      if (switched) {
        lastKey = key;
        flipY = mode === "trace" || r.top + r.height * 0.7 + PILL_GAP.y + 48 > vh - 12;
      }
      hasTarget = true;

      // 3. Highlight ring around the current target.
      const ringAttr = (target as HTMLElement).dataset.guideRing ?? (mode === "tour" ? undefined : el.dataset.guideRing);
      const ring = ringAttr !== undefined;
      if (ring) {
        const pad = 6;
        glide(rtx, rox, r.left - pad + sx);
        glide(rty, roy, r.top - pad + sy);
        rw.set(r.width + pad * 2);
        rh.set(r.height + pad * 2);
        const radius = Number(ringAttr) + pad;
        setRingRadius((prev) => (prev === radius ? prev : radius));
      }

      // 4. Reactions: the visitor hovers or clicks the thing being pointed at.
      const { hover, clicked, clickedAt } = pointer.current;
      const interactive = isInteractive(el);
      let tone: Ui["tone"] = mode === "type" ? "ask" : mode === "dock" ? "light" : "blue";
      if (clicked === el && now - clickedAt < 2600) {
        label = el.dataset.guideDone ?? (interactive ? DEFAULT_DONE : label);
        tone = "done";
      } else if (hover === el && (el.dataset.guideHover || interactive)) {
        label = el.dataset.guideHover ?? DEFAULT_HOVER;
        tone = "blue";
      }

      // 5. Typing animation for Ask mode.
      if (mode === "type" && tone === "ask") {
        const cycle = 700 + label.length * 65 + 2200;
        const local = since % cycle;
        const chars = Math.max(0, Math.min(label.length, Math.floor((local - 500) / 65)));
        const text = label.slice(0, chars);
        if (text !== lastTyped) {
          lastTyped = text;
          setTyped(text);
        }
      }

      // 6. Keep the pill on screen.
      const pill = pillRef.current;
      const pw = pill?.offsetWidth ?? 200;
      const margin = 12;
      const flipX = tx + PILL_GAP.x + pw > vw - margin;
      const pillLeft = flipX ? Math.max(margin, Math.min(tx - pw - 10, vw - margin - pw)) : tx + PILL_GAP.x;
      pillX.set(pillLeft - tx);

      const arrived = Math.hypot(ox.get(), oy.get()) < 8;
      const index = waypoints.indexOf(el);

      commit({
        visible: true,
        label,
        mode,
        tone,
        step: index >= 0 ? [index + 1, waypoints.length] : null,
        arrived,
        flipX,
        flipY,
        ring,
      });
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, reduce, atX, atY, ox, oy, rtx, rty, rox, roy, rw, rh, pillX]);

  const showPill = ui.visible && ui.mode !== "idle" && !!ui.label;
  const pillText = ui.tone === "ask" ? typed : ui.label;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[60] overflow-hidden">
      {/* Target outline, like the product's blue highlight around the next control. */}
      <motion.div
        className="absolute left-0 top-0 border-[3px] border-blue shadow-[0_0_0_6px_#3380ff1f]"
        style={{ x: rx, y: ry, width: rw, height: rh, borderRadius: ringRadius }}
        animate={{ opacity: ui.visible && ui.ring ? 1 : 0 }}
        transition={{ duration: 0.25 }}
      />

      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <motion.div
          animate={{ opacity: ui.visible ? 1 : 0, scale: ui.visible ? 1 : 0.6 }}
          transition={{ duration: 0.35 }}
          style={{ transformOrigin: `${TIP.x}px ${TIP.y}px` }}
        >
          {/* "I'm here" ping — it hovers, it doesn't press. */}
          <AnimatePresence>
            {ui.arrived && ui.mode !== "trace" && ui.mode !== "orbit" && !reduce && (
              <motion.span
                key="ping"
                className="absolute -left-4 -top-4 block size-8 rounded-full border-2 border-blue"
                initial={{ scale: 0.4, opacity: 0.7 }}
                animate={{ scale: 1.6, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>

          <motion.img
            src={cursorSvg}
            alt=""
            width={44}
            height={46.5}
            className="absolute block max-w-none"
            style={{ left: -TIP.x, top: -TIP.y, rotate, transformOrigin: `${TIP.x}px ${TIP.y}px` }}
          />

          <AnimatePresence mode="popLayout">
            {showPill && (
              <motion.div
                key={`${ui.tone}:${ui.label}`}
                ref={pillRef}
                initial={{ opacity: 0, y: 6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0"
                style={{
                  x: pillX,
                  top: ui.flipY ? undefined : PILL_GAP.y,
                  bottom: ui.flipY ? 18 : undefined,
                }}
              >
                <GuidePill tone={ui.tone} text={pillText} step={ui.step} flipX={ui.flipX} flipY={ui.flipY} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}

function GuidePill({
  tone,
  text,
  step,
  flipX,
  flipY,
}: {
  tone: Ui["tone"];
  text: string;
  step: [number, number] | null;
  flipX: boolean;
  flipY: boolean;
}) {
  if (tone === "ask") {
    // Mirrors the "Ask pill" component: the square corner points at the cursor.
    const corner = flipY ? (flipX ? "rounded-br-none" : "rounded-bl-none") : flipX ? "rounded-tr-none" : "rounded-tl-none";
    return (
      <div
        className={`flex min-h-[34px] max-w-[min(300px,calc(100vw-24px))] items-center whitespace-nowrap rounded-[18px] ${corner} border border-purple bg-purple px-3.5 py-1.5 text-[14px] text-white shadow-[0_3px_9px_0_#1b22301a]`}
      >
        <span className="opacity-90">{text || " "}</span>
        <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-white/90" />
      </div>
    );
  }
  return (
    <div
      className={`flex max-w-[min(340px,calc(100vw-24px))] items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-bold leading-[1.45] shadow-[0_10px_24px_0_#1f3b7340] ${
        tone === "done" ? "bg-dark text-white" : tone === "light" ? "bg-surface px-[18px] py-3 text-[15px] text-blue-text" : "bg-blue text-white"
      }`}
    >
      <span className="truncate">{text}</span>
      {step && tone === "blue" && <span className="shrink-0 font-semibold text-white/65">({step[0]}/{step[1]})</span>}
    </div>
  );
}
