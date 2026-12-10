import type { HTMLAttributes, ReactNode } from "react";

type PillProps = HTMLAttributes<HTMLDivElement> & { children: ReactNode };

/** Rounded label pill used throughout the design ("Pill / …" frames). */
export function Pill({ className = "", children, ...rest }: PillProps) {
  return (
    <div
      className={`inline-flex whitespace-nowrap rounded-full px-4 py-2.5 text-[14px] font-bold leading-[1.45] shadow-[0_10px_24px_0_#1f3b7329] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
