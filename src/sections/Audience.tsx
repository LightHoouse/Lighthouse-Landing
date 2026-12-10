import iconStudents from "../assets/icon-students.svg";
import iconAssistants from "../assets/icon-assistants.svg";
import iconLecturers from "../assets/icon-lecturers.svg";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { guide } from "../guide/guide";

type Card = {
  icon: string;
  who: string;
  title: string;
  body: string;
  pills: string[];
  featured?: boolean;
  border?: number;
};

const cards: Card[] = [
  {
    icon: iconStudents,
    who: "Students",
    title: "Keep your own pace.",
    body: "Get pointed to the next step on your own screen, without asking out loud again.",
    pills: ["Ask with Alt+L", "Click it yourself"],
    border: 3,
  },
  {
    icon: iconAssistants,
    who: "Lab assistants",
    title: "Repeat yourself less.",
    body: "Record the navigation once and spend your time on real debugging.",
    pills: ["Record once", "See question history"],
    featured: true,
  },
  {
    icon: iconLecturers,
    who: "Lecturers",
    title: "Keep graded work fair.",
    body: "Switch Ask off for graded work with Exam Lock.",
    pills: ["Exam Lock", "Class view: coming soon"],
    border: 4,
  },
];

export function Audience() {
  return (
    <section id="who-it-helps" className="flex flex-col items-center gap-14 bg-surface px-4 py-20 sm:px-8 lg:px-[120px] lg:py-28">
      <SectionHeading eyebrow="Who it helps" title="Better learning for everyone in the lab." />

      <div className="grid w-full max-w-[1200px] items-center gap-6 md:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal key={c.who} delay={i * 0.1}>
            <AudienceCard {...c} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function AudienceCard({ icon, who, title, body, pills, featured, border = 3 }: Card) {
  if (featured) {
    return (
      <article
        className="flex flex-col rounded-[28px] bg-gradient-to-b from-[#1d5fe0] to-[#69adff] p-8 shadow-[0_28px_56px_0_#1f3b734d] transition-transform duration-300 hover:-translate-y-1.5 lg:h-[440px]"
        {...guide({ label: "Assistants record once. I repeat it for everyone.", at: [0.82, 0.24] })}
      >
        <div className="grid size-16 place-items-center rounded-full bg-surface">
          <img alt="" className="block size-[30px] max-w-none" src={icon} />
        </div>
        <p className="mt-7 text-[15px] font-bold leading-[1.45] text-white">{who}</p>
        <h3 className="mt-1 text-[24px] font-bold leading-[1.45] text-white sm:text-[26px]">{title}</h3>
        <p className="mt-2.5 text-[16px] font-medium leading-[1.45] text-white">{body}</p>
        <div className="mt-6 flex flex-col items-start gap-3 lg:mt-auto">
          {pills.map((p) => (
            <span key={p} className="rounded-full bg-surface px-4 py-2.5 text-[13px] font-bold leading-[1.45] text-blue-text shadow-[0_10px_24px_0_#1f3b7329]">
              {p}
            </span>
          ))}
        </div>
      </article>
    );
  }

  return (
    <article
      className="flex flex-col rounded-[28px] p-[29px] shadow-[0_14px_34px_0_#1f3b731a] transition-transform duration-300 hover:-translate-y-1.5 lg:h-[392px]"
      style={{
        border: `${border}px solid transparent`,
        background: "linear-gradient(#fff, #fff) padding-box, linear-gradient(180deg, #2264e2 0%, #8cc4ff 100%) border-box",
      }}
    >
      <div className="grid size-16 place-items-center rounded-full bg-blue-soft">
        <img alt="" className="block size-[30px] max-w-none" src={icon} />
      </div>
      <p className="mt-7 text-[15px] font-bold leading-[1.45] text-blue-text">{who}</p>
      <h3 className="mt-1 text-[24px] font-bold leading-[1.45] text-ink sm:text-[26px]">{title}</h3>
      <p className="mt-2.5 text-[16px] font-medium leading-[1.45] text-ink-2">{body}</p>
      <div className="mt-6 flex flex-col items-start gap-3">
        {pills.map((p) => (
          <span key={p} className="rounded-full bg-app px-4 py-2.5 text-[13px] font-bold leading-[1.45] text-ink shadow-[0_10px_24px_0_#1f3b7329]">
            {p}
          </span>
        ))}
      </div>
    </article>
  );
}
