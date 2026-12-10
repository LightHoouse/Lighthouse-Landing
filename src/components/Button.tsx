import type { AnchorHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "dark";

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  children: ReactNode;
};

const variants: Record<Variant, string> = {
  primary:
    "text-white bg-gradient-to-b from-[#3380ff] via-[#3f86f5] via-65% to-[#8cc4ff] shadow-[0_10px_24px_0_#3380ff59] hover:shadow-[0_14px_30px_0_#3380ff73] hover:-translate-y-0.5",
  secondary: "bg-surface border border-line-strong text-ink hover:border-blue/60 hover:-translate-y-0.5",
  dark: "bg-dark text-white hover:bg-[#1b2029] hover:-translate-y-0.5",
};

export function Button({ variant = "primary", className = "", children, ...rest }: ButtonProps) {
  return (
    <a
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-7 py-4 text-[17px] font-bold leading-[1.5] transition-all duration-200 ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}
