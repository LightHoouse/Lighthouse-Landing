/**
 * Declarative hooks for the page-wide guide cursor.
 *
 * - `guide(id)` marks a section element as a waypoint. Its choreography lives in `scripts.ts`.
 * - `part(name)` marks something inside a waypoint that a script step can fly to.
 *
 * As the visitor scrolls, <GuideLayer/> picks the waypoint nearest the reading line and plays its
 * script: fly along a curve, land, type a line, maybe do a little gesture, move on. It points and
 * explains. It never clicks.
 */
export const guide = (id: string) => ({ "data-guide": id });

export const part = (name: string) => ({ "data-guide-part": name });

export type Step = {
  /** `part()` name inside the waypoint to fly to. Omit for the waypoint element itself. */
  to?: string;
  /** Where the tip lands, as fractions of the target box. Default 0.62, 0.68. */
  at?: [number, number];
  /** Line to type once landed. */
  say?: string;
  /** Draw the blue target outline around the target with this corner radius. */
  ring?: number;
  /** Extra pause after the line finishes typing (ms). */
  hold?: number;
  /** A small flourish on landing. */
  gesture?: "loop" | "nudge";
  /** Which way the flight path bows. Default alternates. */
  arc?: "up" | "down";
  /** Put the label above the cursor instead of below. */
  above?: boolean;
  /** Label style. "light" matches the design's white "Your next step" pill. */
  tone?: "blue" | "light";
};

export type Script = {
  steps: Step[];
  /** Replay the steps while the waypoint stays active. */
  loop?: boolean;
  /** Line while the visitor hovers the waypoint. */
  hover?: string;
  /** Line after the visitor clicks the waypoint themselves. */
  done?: string;
};
