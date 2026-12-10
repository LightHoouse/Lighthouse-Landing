import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { part } from "../guide/guide";

const ANSWER = "Buka menu File, lalu pilih Save As untuk menyimpan dengan nama baru.";

/**
 * "Overlay / 19 Chat - Jawaban dengan target": the Alt+L ask pill plus the reply card.
 * Authored at the 400px Figma size; pass `scale` for the smaller feature-card variant.
 * When `stream` is on, the answer types itself in once the card scrolls into view.
 */
export function ChatOverlay({ scale = 1, stream = true, delay = 0 }: { scale?: number; stream?: boolean; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [chars, setChars] = useState(stream && !reduce ? 0 : ANSWER.length);

  useEffect(() => {
    if (!inView || !stream || reduce) return;
    let i = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 2;
        setChars(Math.min(i, ANSWER.length));
        if (i >= ANSWER.length) window.clearInterval(id);
      }, 38);
    }, delay * 1000 + 600);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [inView, stream, reduce, delay]);

  const done = chars >= ANSWER.length;

  return (
    <div ref={ref} className="relative h-[254.86px] w-[400px] origin-top-left" style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}>
      <div className="absolute inset-0 rounded-2xl drop-shadow-[0_24px_25px_#06255f47]">
        <div {...part("ask-pill")} className="absolute left-[9.14px] top-[9.14px] flex h-[34.29px] items-center rounded-[18.29px] rounded-tl-none border-[1.14px] border-purple bg-purple px-[12.57px] py-[4.57px] shadow-[0_3.43px_9.14px_0_#1b22301a]">
          <p className="whitespace-nowrap text-[13.71px] leading-[1.5] text-white opacity-90">Tanya sesuatu...</p>
        </div>
        <div className="absolute left-[9.14px] top-[53.71px] flex w-[381.71px] flex-col items-start overflow-hidden rounded-[17.14px] border-[1.14px] border-line bg-surface shadow-[0_3.43px_9.14px_0_#1b22301a]">
          <div className="flex w-full items-center justify-between whitespace-nowrap px-[17.14px] pb-[10.29px] pt-[13.71px]">
            <p className="text-[12.57px] font-semibold leading-[1.4] text-ink-2">Lighthouse</p>
            <p className="text-[11.43px] leading-[1.5] text-ink-subtle">Paint - Untitled</p>
          </div>
          <div className="flex w-full flex-col items-end gap-[13.71px] px-[17.14px] pb-[13.71px] pt-[3.43px]">
            <div className="flex w-[326.86px] items-center rounded-[13.71px] rounded-br-[3.43px] bg-purple-soft px-[12.57px] py-[9.14px]">
              <p className="flex-1 text-[14.86px] leading-[1.6] text-purple-text">Cara simpan file baru?</p>
            </div>
            <div className="flex w-full flex-col items-start gap-2">
              {/* Reserve the final height so the card doesn't grow while streaming. */}
              <p className="relative w-full text-[14.86px] leading-[1.6] text-ink">
                <span className="invisible">{ANSWER}</span>
                <span className="absolute inset-0">
                  {ANSWER.slice(0, chars)}
                  {!done && <span className="ml-px inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-ink/70" />}
                </span>
              </p>
              <p
                {...part("chat-hint")}
                className="self-start whitespace-nowrap text-[13.71px] leading-[1.5] text-purple-text transition-opacity duration-500"
                style={{ opacity: done ? 1 : 0 }}
              >
                Klik target yang ditunjuk kursor biru
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
