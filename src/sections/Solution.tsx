import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";
import ellipse from "../assets/solution-ellipse.svg";
import cursor from "../assets/guide-cursor-shadow.svg";
import iconSettings from "../assets/icon-settings.svg";
import iconKeyboard from "../assets/icon-keyboard.svg";
import iconClose from "../assets/icon-close.svg";
import iconArrowUpRight from "../assets/icon-arrow-up-right.svg";
import iconArrowRight from "../assets/icon-arrow-right.svg";
import iconCheck from "../assets/icon-check.svg";
import iconArrowUpRightLight from "../assets/icon-arrow-up-right-light.svg";
import { ChatOverlay } from "../components/ChatOverlay";
import { Logo } from "../components/Logo";
import { ScaleBox } from "../components/ScaleBox";
import { SectionHeading } from "../components/SectionHeading";
import { guide } from "../guide/guide";

const ease = [0.22, 1, 0.36, 1] as const;

export function Solution() {
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { once: true, margin: "0px 0px -25% 0px" });
  const reduce = useReducedMotion();

  /** Story beats: assistant records → student asks → chat answers → cursor points. */
  const beat = (delay: number, from: { x?: number; y?: number; scale?: number } = { y: 30 }) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, ...from },
          animate: inView ? { opacity: 1, x: 0, y: 0, scale: 1 } : undefined,
          transition: { duration: 0.8, delay, ease },
        };

  return (
    <section id="solution" className="flex flex-col items-center gap-14 bg-surface px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28">
      <SectionHeading
        eyebrow="The solution"
        title="Meet Lighthouse."
        subtitle="A Windows app that turns a recorded lab demo into on-screen guidance for each student."
      />

      <div ref={stage} className="w-full max-w-[1200px]">
        <ScaleBox width={1200} height={640}>
          <div className="absolute inset-0 overflow-hidden rounded-[32px] bg-gradient-to-b from-[#1d4fc4] via-[#3380ff] via-55% to-[#a9d2ff]">
            {Array.from({ length: 11 }, (_, i) => (
              <div key={`v${i}`} className="absolute top-0 h-[640px] w-px bg-white/[0.09]" style={{ left: (i + 1) * 100 }} />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <div key={`h${i}`} className="absolute left-0 h-px w-[1200px] bg-white/[0.09]" style={{ top: (i + 1) * 100 }} />
            ))}

            <div className="absolute left-[320px] top-[140px] h-[420px] w-[560px]">
              <div className="absolute inset-[-33.33%_-25%]">
                <img alt="" className="block size-full max-w-none" src={ellipse} />
              </div>
            </div>

            <motion.div className="absolute left-[395.5px] top-[121.82px]" {...beat(0.45, { y: 40 })}>
              <StudentPanel />
            </motion.div>
            <motion.div className="absolute left-[51px] top-[110.44px]" {...beat(0.1, { y: 40 })}>
              <AssistantPanel />
            </motion.div>

            <motion.div className="absolute left-[435.5px] top-[51.82px]" {...beat(0.65, { y: 10, scale: 0.8 })}>
              <div
                className="rounded-full bg-surface px-4 py-2.5 shadow-[0_10px_24px_0_#1f3b7329]"
                {...guide({ label: "Press Alt+L, then just ask.", at: [0.8, 0.85] })}
              >
                <p className="whitespace-nowrap text-[14px] font-bold leading-[1.45] text-blue-text">Student asks with Alt+L</p>
              </div>
            </motion.div>
            <motion.div className="absolute left-[117px] top-[48.44px]" {...beat(0.3, { y: 10, scale: 0.8 })}>
              <div className="rounded-full bg-surface px-4 py-2.5 shadow-[0_10px_24px_0_#1f3b7329]">
                <p className="whitespace-nowrap text-[14px] font-bold leading-[1.45] text-blue-text">Assistant records once</p>
              </div>
            </motion.div>

            <motion.div
              className="absolute left-[730.3px] top-[305.26px] h-[310px] w-[440px] overflow-hidden rounded-3xl border border-white/55 bg-white/[0.22] backdrop-blur-[2px]"
              {...beat(0.85, { x: 40 })}
            >
              <div className="absolute left-[19px] top-[19px]">
                <ChatOverlay delay={reduce ? 0 : 1.1} />
              </div>
            </motion.div>

            <motion.div className="absolute left-[807.85px] top-[162.65px]" {...beat(1.6, { y: 12, scale: 0.85 })}>
              <div className="rounded-full bg-dark px-[18.2px] py-[11.4px] shadow-[0_11.4px_27.3px_0_#1f3b7329]">
                <p className="whitespace-nowrap text-[18.19px] font-bold leading-[1.45] text-white">Lighthouse points to the step</p>
              </div>
            </motion.div>
            <motion.div
              className="absolute left-[758.12px] top-[196.2px] size-[65.04px]"
              initial={reduce ? false : { opacity: 0, x: 180, y: 260 }}
              animate={inView ? { opacity: 1, x: 0, y: 0 } : undefined}
              transition={{ duration: 1.1, delay: 1.3, ease }}
            >
              <motion.div
                className="absolute inset-[0_0_-5.68%_0]"
                animate={reduce ? undefined : { y: [0, -6, 0], x: [0, 3, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 2.4 }}
              >
                <img alt="" className="block size-full max-w-none" src={cursor} />
              </motion.div>
            </motion.div>
          </div>
        </ScaleBox>
      </div>
    </section>
  );
}

/* ---------- Product panels (scaled-down Lighthouse app windows) ---------- */

function WindowBar() {
  return (
    <div className="absolute left-0 top-0 flex h-[50.84px] w-[310px] items-center justify-between px-[18.6px] pb-[4.96px] pt-[9.92px]">
      <Logo className="h-[34.1px] w-[106.64px] shrink-0" />
      <div className="flex items-center gap-[6.2px]">
        {[iconSettings, iconKeyboard, iconClose].map((src) => (
          <div key={src} className="flex size-[18.6px] items-center justify-center rounded-[4.96px]">
            <img alt="" className="block size-[12.4px] max-w-none" src={src} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PanelHeader({ eyebrow }: { eyebrow: string }) {
  return (
    <>
      <p className="absolute left-[26.04px] top-[64.48px] whitespace-nowrap text-[5.58px] font-bold uppercase leading-[1.5] tracking-[0.99px] text-ink-subtle">
        {eyebrow}
      </p>
      <p className="absolute left-[26.04px] top-[79.36px] w-[257.92px] text-[15.5px] font-bold leading-[1.2] tracking-[-0.68px] text-ink">
        Praktikum desain
      </p>
      <div className="absolute left-[26.04px] top-[114.7px] flex w-[257.92px] flex-col items-start gap-[7.44px] rounded-[7.44px] border-[0.62px] border-line bg-surface px-[9.3px] py-[10.54px]">
        <p className="whitespace-nowrap text-[6.2px] leading-[1.5] text-ink-subtle">Kode group</p>
        <div className="flex w-full items-center justify-between">
          <p className="whitespace-nowrap text-[15.5px] font-semibold leading-[1.1] tracking-[1.86px] text-ink">DEMO1234</p>
          <div className="flex items-center gap-[1.86px]">
            <p className="whitespace-nowrap text-[6.2px] leading-[1.5] text-gold-text">Salin</p>
            <img alt="" className="block size-[6.82px] max-w-none" src={iconArrowUpRight} />
          </div>
        </div>
      </div>
      <p className="absolute left-[26.04px] top-[185.38px] whitespace-nowrap text-[7.44px] leading-[1.5] text-ink-subtle">3 orang di group ini</p>
      {[
        ["Asisten Lab", 26.04],
        ["Mahasiswa Demo", 73.16],
        ["Rina Kartika", 138.88],
      ].map(([name, left]) => (
        <div key={name} className="absolute top-[199.02px] flex items-center rounded-full bg-muted px-[5.58px] py-[3.1px]" style={{ left }}>
          <p className="whitespace-nowrap text-[6.2px] leading-[1.5] text-ink-2">{name}</p>
        </div>
      ))}
    </>
  );
}

function PanelButton({ top, dark, icon, children, keys }: { top: number; dark?: boolean; icon?: string; children: ReactNode; keys?: string }) {
  return (
    <div
      className={`absolute left-[26.04px] flex w-[257.92px] items-center justify-between px-[9.92px] ${
        dark ? "rounded-[5.58px] bg-dark py-[8.06px]" : "rounded-[7.44px] border-[0.62px] border-line-strong bg-surface py-[8.68px]"
      }`}
      style={{ top }}
    >
      <p className={`whitespace-nowrap text-[8.06px] font-semibold leading-[1.5] ${dark ? "text-white" : "text-ink"}`}>{children}</p>
      {keys ? (
        <div className="flex items-center rounded-[2.48px] border-[0.62px] border-white px-[3.1px] py-[0.62px]">
          <p className="whitespace-nowrap text-[6.2px] leading-[1.5] text-white">{keys}</p>
        </div>
      ) : (
        icon && <img alt="" className="block size-[8.68px] max-w-none" src={icon} />
      )}
    </div>
  );
}

function StudentPanel() {
  return (
    <div className="relative h-[396.8px] w-[310px] overflow-hidden rounded-2xl bg-app shadow-[0_24px_50px_0_#06255f47]">
      <WindowBar />
      <PanelHeader eyebrow="Terhubung" />
      <PanelButton top={228.78} dark keys="Alt + L">
        Tanya Lighthouse
      </PanelButton>
      <PanelButton top={271.56} icon={iconArrowRight}>
        Pengaturan
      </PanelButton>
      <p className="absolute left-[155px] top-[311.24px] w-[257.92px] -translate-x-1/2 text-center text-[6.2px] leading-[1.5] text-ink-subtle">
        Tekan Alt + L di aplikasi mana pun.
      </p>
      <p className="absolute left-[26.04px] top-[332.94px] whitespace-nowrap text-[7.44px] leading-[1.5] text-ink-subtle">Keluar group</p>
    </div>
  );
}

function AssistantPanel() {
  return (
    <div className="relative h-[481.12px] w-[310px] overflow-hidden rounded-2xl bg-app shadow-[0_24px_50px_0_#06255f47]">
      <WindowBar />
      <PanelHeader eyebrow="Asisten praktikum" />
      <div className="absolute left-[26.04px] top-[228.16px] flex w-[257.92px] items-center justify-between">
        <p className="whitespace-nowrap text-[7.44px] leading-[1.5] text-ink-2">Izinkan pertanyaan mahasiswa</p>
        <div className="flex size-[10.54px] items-center justify-center rounded-[1.86px] bg-dark">
          <img alt="" className="block size-[8.06px] max-w-none" src={iconCheck} />
        </div>
      </div>
      <PanelButton top={256.68} icon={iconArrowRight}>
        Kelola kelas
      </PanelButton>
      <PanelButton top={300.7} icon={iconArrowRight}>
        Kelola rekaman
      </PanelButton>
      <PanelButton top={344.1} icon={iconArrowRight}>
        Pengaturan
      </PanelButton>
      <PanelButton top={388.12} dark icon={iconArrowUpRightLight}>
        Kembali merekam
      </PanelButton>
      <p className="absolute left-[155px] top-[426.56px] w-[257.92px] -translate-x-1/2 text-center text-[6.2px] leading-[1.5] text-ink-subtle">
        Aktivitas dicatat hanya saat Record menyala.
      </p>
      <p className="absolute left-[26.04px] top-[448.26px] whitespace-nowrap text-[7.44px] leading-[1.5] text-ink-subtle">Keluar group</p>
      <p className="absolute left-[249.86px] top-[448.26px] whitespace-nowrap text-[7.44px] leading-[1.5] text-red">Tutup sesi</p>
    </div>
  );
}
