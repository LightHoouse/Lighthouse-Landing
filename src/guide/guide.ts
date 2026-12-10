/**
 * Declarative waypoints for the page-wide guide cursor.
 *
 * Any element can become a waypoint by spreading `guide({...})` onto it. As the visitor
 * scrolls, the <GuideLayer/> picks the waypoint nearest the middle of the viewport and the
 * blue cursor travels to it. It points, it explains, it never clicks.
 */
export type GuideMode =
  /** Rest the tip on a spot inside the element and breathe. */
  | "point"
  /** Sweep back and forth underneath the element, like reading along a line. */
  | "trace"
  /** Circle the element to draw attention to a number or object. */
  | "orbit"
  /** Hop between children marked with `guideStop()`, one label per stop. */
  | "tour"
  /** Type a question into a purple Ask pill, as a student would after Alt+L. */
  | "type"
  /** Park at the element's top-left exactly (used to take over a static cursor in the design). */
  | "dock";

export type GuideOptions = {
  label: string;
  mode?: GuideMode;
  /** Where the tip rests, as fractions of the element box. Default 0.62, 0.68. */
  at?: [number, number];
  /** Draw a blue highlight ring around the target (like the product's target outline). */
  ring?: boolean;
  /** Corner radius for the ring, px. */
  radius?: number;
  /** Label while the visitor hovers the target. */
  hover?: string;
  /** Label after the visitor clicks the target themselves. */
  done?: string;
};

export function guide(o: GuideOptions): Record<string, string> {
  const attrs: Record<string, string> = {
    "data-guide": "",
    "data-guide-label": o.label,
    "data-guide-mode": o.mode ?? "point",
  };
  if (o.at) attrs["data-guide-at"] = o.at.join(",");
  if (o.ring) attrs["data-guide-ring"] = String(o.radius ?? 12);
  if (o.hover) attrs["data-guide-hover"] = o.hover;
  if (o.done) attrs["data-guide-done"] = o.done;
  return attrs;
}

/** A stop inside a `tour` waypoint. */
export function guideStop(label: string, opts: { at?: [number, number]; ring?: number } = {}): Record<string, string> {
  const attrs: Record<string, string> = { "data-guide-stop": "", "data-guide-label": label };
  if (opts.at) attrs["data-guide-at"] = opts.at.join(",");
  if (opts.ring !== undefined) attrs["data-guide-ring"] = String(opts.ring);
  return attrs;
}
