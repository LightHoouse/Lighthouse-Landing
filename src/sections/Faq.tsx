import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Reveal } from "../components/Reveal";
import { guide } from "../guide/guide";

const faqs = [
  { q: "Does Lighthouse do the task for me?", a: "No. It points to the control and you click it. It never clicks or types for you." },
  { q: "Does it record what I type?", a: "Recordings do not keep typed text or password fields." },
  // Placeholder copy straight from the design — the team still needs to confirm this answer.
  { q: "What does the AI receive?", a: "[TEAM TO CONFIRM: text only, or screenshots too]", pending: true },
  { q: "Can I ask it anything?", a: "It guides from steps your assistant recorded. If it is unsure, it asks you to clarify." },
  { q: "Can students use it during a quiz?", a: "Not when the assistant has switched on Exam Lock." },
  { q: "Which computers does it run on?", a: "Windows. There is no macOS version yet." },
];

export function Faq() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0, 2]));
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section
      id="faq"
      className="flex flex-col items-center gap-10 bg-gradient-to-b from-white via-[#eef5ff] to-white px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28"
    >
      <Reveal className="flex flex-col items-center gap-4 text-center">
        <span className="rounded-full bg-blue-soft px-4 py-1.5 text-[13px] font-bold leading-[1.45] text-blue-text">
          Your computer. Your actions. Your control.
        </span>
        <h2 className="mt-1 text-[34px] font-bold leading-[1.15] text-ink sm:text-[42px] lg:text-[48px]">Frequently Asked Questions</h2>
        <p className="text-[18px] font-medium leading-[1.45] text-ink-2">Privacy, safety and the basics.</p>
      </Reveal>

      <div className="flex w-full max-w-[880px] flex-col gap-3.5">
        {faqs.map((f, i) => {
          const isOpen = open.has(i);
          return (
            <Reveal key={f.q} delay={i * 0.05} y={16}>
              <div
                className={`overflow-hidden rounded-[20px] border bg-surface transition-[border-color,box-shadow] duration-300 ${
                  isOpen ? "border-blue shadow-[0_10px_28px_0_#1f3b7321]" : "border-line shadow-[0_10px_28px_0_#1f3b7312]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-[19px] text-left sm:px-[27px]"
                  {...(i === 1
                    ? guide({
                        label: "Curious? Open it. I won't.",
                        at: [0.955, 0.66],
                        hover: "Go on, that click is yours.",
                        done: "There you go ✓",
                      })
                    : {})}
                >
                  <span className="text-[17px] font-bold leading-[1.45] text-ink sm:text-[19px]">{f.q}</span>
                  <span
                    className={`relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
                      isOpen ? "bg-blue" : "bg-blue-soft"
                    }`}
                  >
                    <span className={`absolute h-0.5 w-3.5 rounded-[1px] ${isOpen ? "bg-white" : "bg-blue"}`} />
                    <motion.span
                      className="absolute h-3.5 w-0.5 rounded-[1px] bg-blue"
                      animate={{ scaleY: isOpen ? 0 : 1, opacity: isOpen ? 0 : 1 }}
                      transition={{ duration: 0.25 }}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p
                        className={`px-5 pb-8 text-[16px] font-medium leading-[1.45] sm:px-[27px] ${f.pending ? "text-red" : "text-ink-2"}`}
                      >
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
