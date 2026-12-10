import { useEffect, useState } from "react";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";

const links = [
  { href: "#home", label: "Home" },
  { href: "#problem", label: "Problem" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function Nav() {
  const [active, setActive] = useState("#home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      let current = "#home";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = `#${id}`;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-surface/90 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "shadow-[0_6px_24px_0_#1f3b7314]" : ""
      }`}
    >
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-8 lg:px-12 lg:py-6">
        <a href="#home" aria-label="Lighthouse home">
          <Logo className="h-[42px] w-[132px] lg:h-[55px] lg:w-[172px]" />
        </a>

        <div className="hidden items-start gap-10 text-[16px] leading-[1.5] md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`transition-colors hover:text-ink ${active === l.href ? "font-bold text-ink" : "font-medium text-ink-2"}`}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button href="#download" className="px-5 py-2.5 text-[15px] lg:px-7 lg:py-4 lg:text-[17px]">
            Download
          </Button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line-strong md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 h-0.5 w-4 rounded bg-ink transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-4 rounded bg-ink transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-0.5 w-4 rounded bg-ink transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-line px-4 pb-4 md:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block py-3 text-[17px] ${active === l.href ? "font-bold text-ink" : "font-medium text-ink-2"}`}
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
