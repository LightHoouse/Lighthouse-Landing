import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  eyebrow: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  tone?: "light" | "dark";
  guide?: Record<string, string>;
};

export function SectionHeading({ eyebrow, title, subtitle, tone = "light", guide }: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <Reveal className="flex flex-col items-center gap-4 text-center">
      <p className={`text-[14px] font-bold uppercase leading-[1.5] tracking-[1.68px] ${dark ? "text-highlight" : "text-blue-text"}`}>
        {eyebrow}
      </p>
      <h2
        className={`max-w-[1160px] text-[34px] font-bold leading-[1.15] sm:text-[42px] lg:text-[48px] ${dark ? "text-white" : "text-ink"}`}
        {...guide}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`max-w-[720px] text-[16px] font-medium leading-[1.5] sm:text-[18px] ${dark ? "text-line" : "text-ink-2"}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
