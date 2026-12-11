import type { Script } from "./guide";

/**
 * The guide's choreography, one script per waypoint (`guide(id)` in the sections), in page order.
 * Rehearsed on purpose: every flight, line and flourish is written down here.
 */
export const scripts: Record<string, Script> = {
  "hero-title": {
    steps: [
      { at: [0.02, 0.12], arc: "up", above: true },
      { at: [0.98, 0.12], arc: "up", above: true, say: "Hi! I'm your guide. I point, you click.", gesture: "loop" },
    ],
  },

  "hero-download": {
    steps: [{ at: [0.8, 0.72], ring: 30, say: "Start here: Download for Windows", gesture: "nudge" }],
    hover: "Yes, that one. The click is yours.",
  },

  "hero-mock": {
    loop: true,
    steps: [
      { to: "ask-card", at: [0.88, 0.78], say: "You ask how to add a rectangle…" },
      { to: "tool-shapes", at: [0.7, 0.78], ring: 8, say: "Click the shapes icon (2/4)", gesture: "nudge", hold: 2200 },
      { to: "next-card", at: [0.9, 0.84], say: "Your next step. You click it, not me." },
    ],
  },

  "problem-seats": {
    loop: true,
    steps: [
      { to: "seat-0", at: [0.7, 0.75], ring: 7, say: "Missed a step" },
      { to: "seat-1", at: [0.7, 0.75], ring: 7, say: "Hand up, still waiting…" },
      { to: "seat-2", at: [0.7, 0.75], ring: 7, say: "Lost in the menus" },
      { to: "seat-3", at: [0.7, 0.75], ring: 7, say: "The class moved on" },
    ],
  },

  "problem-stat": {
    steps: [{ at: [1.02, 0.9], say: "43% needed help in one lab", gesture: "loop" }],
  },

  "solution-stage": {
    loop: true,
    steps: [
      { to: "pill-assistant", at: [0.9, 0.85], say: "Your assistant records the task once" },
      { to: "ask-button", at: [0.75, 0.75], ring: 6, say: "You press Alt+L and ask", gesture: "nudge" },
      { to: "chat-hint", at: [0.98, 0.7], say: "Lighthouse finds the matching step" },
      { to: "pill-student", at: [0.9, 0.85], say: "Then I point to it. You click." },
    ],
  },

  "features-ask": {
    loop: true,
    steps: [
      { to: "ask-pill", at: [0.92, 0.85], say: "Alt+L opens this right by your mouse" },
      { to: "chat-hint", at: [0.98, 0.7], say: "Answers come from recorded steps", hold: 2200 },
    ],
  },

  "features-guide": {
    loop: true,
    steps: [
      { to: "tool-1", at: [0.75, 0.8], ring: 6, say: "Click the pen icon (1/4)" },
      { to: "tool-2", at: [0.75, 0.8], ring: 6, say: "Click the shapes icon (2/4)" },
      { to: "tool-3", at: [0.75, 0.8], ring: 14, say: "Click the circle icon (3/4)" },
      { to: "tool-4", at: [0.75, 0.8], ring: 6, say: "Click the text icon (4/4)" },
    ],
  },

  "features-exam": {
    steps: [{ at: [0.7, 0.8], ring: 14, say: "Exam Lock: I go quiet here.", gesture: "nudge" }],
    hover: "Lecturers flip this. Not me.",
    done: "You flipped it. I never would ✓",
  },

  "island-stage": {
    steps: [{ to: "island-notch", at: [0.5, 1.12], arc: "up", say: "Hover the notch at the top of the screen", gesture: "nudge" }],
    hover: "Up there. It opens while your mouse is on it.",
    done: "There it is. Move away and it closes.",
  },
  "how-steps": {
    loop: true,
    steps: [
      { to: "step-0", at: [0.78, 0.78], ring: 12, say: "Stuck? That happens." },
      { to: "step-1", at: [0.78, 0.78], ring: 12, say: "Press Alt+L and ask" },
      { to: "file-button", at: [0.8, 0.8], ring: 10, say: "I glide to the right control", gesture: "nudge" },
      { to: "done-button", at: [0.8, 0.8], ring: 10, say: "You click it. Always you." },
    ],
  },

  audience: {
    steps: [{ at: [0.84, 0.24], say: "Assistants record once. I repeat it for everyone." }],
  },

  faq: {
    steps: [{ at: [0.955, 0.66], say: "Curious? Open it. I won't.", gesture: "nudge" }],
    hover: "Go on, that click is yours.",
    done: "There you go ✓",
  },

  cta: {
    steps: [{ at: [0.096, 0.104], say: "Your next step", tone: "light", gesture: "loop" }],
  },

  footer: {
    steps: [{ at: [0.92, 0.75], say: "That's the tour. Want the code? Here." }],
    hover: "Your click, as always.",
  },
};
