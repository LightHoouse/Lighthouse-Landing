import logo from "../assets/logo.png";

type LogoProps = { className?: string };

/** Lighthouse wordmark. Crop + multiply blend match the Figma "Logo/Wordmark" component. */
export function Logo({ className = "h-[55px] w-[172px]" }: LogoProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-[3.64%_6.98%_4.55%_6.98%] mix-blend-multiply">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            alt="Lighthouse — guide cursor for computer labs"
            className="absolute left-[-3.7%] top-[-17.91%] h-[133.69%] w-[108.93%] max-w-none"
            src={logo}
          />
        </div>
      </div>
    </div>
  );
}

/** Tower-only crop of the same logo image ("Logo/Mark" in Figma). */
export function LogoMark({ className = "" }: LogoProps) {
  return (
    <div className={`pointer-events-none absolute overflow-hidden ${className}`}>
      <img
        alt=""
        className="absolute left-[-34.15%] top-[-20.97%] h-[161.29%] w-[1219.51%] max-w-none"
        src={logo}
      />
    </div>
  );
}
