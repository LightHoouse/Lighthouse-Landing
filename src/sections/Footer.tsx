import iconInstagram from "../assets/icon-instagram.svg";
import iconYoutube from "../assets/icon-youtube.svg";
import iconGithub from "../assets/icon-github.svg";
import gdgoc from "../assets/logo-gdgoc-itb.png";
import fade from "../assets/footer-fade.png";
import { Logo, LogoMark } from "../components/Logo";
import { guide } from "../guide/guide";
import { useGuide } from "../guide/GuideContext";

// TODO(team): swap in the real social + repo URLs.
const GITHUB_URL = "https://github.com/LightHoouse";
const socials = [
  { label: "Instagram", icon: iconInstagram, href: "#" },
  { label: "YouTube", icon: iconYoutube, href: "#" },
  { label: "GitHub", icon: iconGithub, href: GITHUB_URL },
];

const nav = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Who it helps", href: "#who-it-helps" },
  { label: "FAQ", href: "#faq" },
];
const project = [
  { label: "Download", href: "#download" },
  { label: "Watch demo", href: "#how-it-works" },
  { label: "GitHub repo", href: GITHUB_URL, external: true },
];

export function Footer() {
  const { enabled, setEnabled } = useGuide();

  return (
    <footer className="relative overflow-hidden bg-white">
      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-5 px-3 pt-8 sm:px-6 lg:grid-cols-[390px_1fr] lg:px-10 lg:pt-[60px]">
        {/* Brand card */}
        <div className="relative flex min-h-[380px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#0b2563] via-[#2662c8] via-55% to-[#79b4f5] p-7 lg:h-[430px]">
          <div className="h-[92.75px] w-[247px] rounded-2xl bg-white px-4 py-3">
            <Logo className="h-[68.75px] w-[215px]" />
          </div>
          <div className="mt-auto">
            <p className="text-[20px] font-bold leading-[1.45] text-white">A lighthouse doesn't steer a ship,</p>
            <p className="text-[20px] font-bold leading-[1.45] text-white/65">it only shows the way.</p>
            <div className="mt-11 flex items-center justify-between">
              <p className="text-[15px] font-semibold leading-[1.45] text-white">Stay in touch!</p>
              <div className="flex gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="grid size-10 place-items-center rounded-[10px] bg-dark shadow-[0_6px_12px_0_#1f3b734d] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <img alt="" className="block size-[22px] max-w-none" src={s.icon} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Links card */}
        <div className="relative overflow-hidden rounded-[28px] bg-app p-7 sm:p-9 lg:h-[430px]">
          <LogoMark className="right-[4.02%] top-[-4.73%] hidden h-[326px] w-[106px] opacity-[0.07] mix-blend-multiply lg:block" />

          <div className="relative flex flex-wrap gap-x-[120px] gap-y-8">
            <FooterColumn title="Navigation" links={nav} />
            <FooterColumn
              title="Project"
              links={project}
              guideFor="GitHub repo"
            />
          </div>

          <div className="relative mt-10 flex flex-col-reverse gap-8 lg:absolute lg:inset-x-9 lg:bottom-[26px] lg:mt-0 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <img alt="Google Developer Group on Campus · Institut Teknologi Bandung" className="-ml-3 h-[40.57px] w-[199.76px] object-cover" src={gdgoc} />
              <p className="mt-1 text-[13px] font-medium leading-[1.45] text-ink-muted">This project is build as our participation in the Stack 2026.</p>
              <p className="text-[13px] font-medium leading-[1.45] text-ink-muted">© 2026 Team utopia · BINUS University</p>
              <button
                type="button"
                onClick={() => setEnabled(!enabled)}
                className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink-2 transition-colors hover:border-blue/60"
              >
                <span className={`size-2 rounded-full ${enabled ? "bg-blue" : "bg-line-strong"}`} />
                Page guide: {enabled ? "on" : "off"}
              </button>
            </div>
            <div className="w-full max-w-[374px]">
              <p className="text-[22px] font-bold leading-[1.45] text-ink-muted">Stuck in the lab?</p>
              <p className="text-[22px] font-bold leading-[1.45] text-ink">Let Lighthouse show you.</p>
              <div className="mt-4 flex h-16 items-center justify-between rounded-[18px] bg-surface pl-5 pr-[13px] shadow-[0_8px_20px_0_#1f3b7314]">
                <p className="text-[15px] font-medium leading-[1.45] text-ink-muted">Windows desktop app</p>
                <a
                  href="#download"
                  className="rounded-xl bg-dark px-[22px] py-[11px] text-[15px] font-bold leading-[1.45] text-white transition-colors hover:bg-[#1b2029]"
                >
                  Download
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Oversized wordmark bleeding off the bottom edge */}
      <p
        aria-hidden
        className="relative -mt-[0.18em] select-none whitespace-nowrap text-center text-[clamp(84px,20vw,290px)] font-bold leading-[1.15] tracking-[-0.04em] text-muted lg:-mt-[62px]"
      >
        lighthouse
      </p>
      <img alt="" aria-hidden className="pointer-events-none absolute bottom-0 left-[1.54%] h-[108px] w-[95.68%] object-cover" src={fade} />
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  guideFor,
}: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
  guideFor?: string;
}) {
  return (
    <div>
      <p className="text-[15px] font-semibold leading-[1.45] text-ink-muted">{title}</p>
      <ul className="mt-4 flex flex-col gap-[11px]">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="text-[17px] font-semibold leading-[1.45] text-ink transition-colors hover:text-blue"
              {...(l.label === guideFor
                ? guide({ label: "That's the tour. Want the code? Here.", at: [0.92, 0.75], hover: "Your click, as always." })
                : {})}
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
