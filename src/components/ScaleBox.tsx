import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

type ScaleBoxProps = {
  /** Width of the artboard in the Figma design (px). */
  width: number;
  /** Height of the artboard in the Figma design (px). */
  height: number;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
};

/**
 * Renders an absolutely-positioned Figma artboard at its native size and scales it
 * down to fit the available width, so the illustrative mocks stay pixel-faithful
 * on desktop and still fit on phones.
 */
export function ScaleBox({ width, height, className = "", innerClassName = "", children }: ScaleBoxProps) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / width));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className={`relative w-full ${className}`} style={{ maxWidth: width, height: height * scale }}>
      <div
        className={`absolute left-0 top-0 origin-top-left ${innerClassName}`}
        style={{ width, height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
