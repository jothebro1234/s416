import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 16): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "square",
  "aria-hidden": true,
  focusable: false,
});

export const ArrowRight = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M2 8h11M9 4l4 4-4 4" /></svg>
);
export const ArrowUpRight = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M4.5 11.5l7-7M6 4.5h5.5V10" /></svg>
);
export const ArrowDown = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M8 2v11M4 9l4 4 4-4" /></svg>
);
export const Calendar = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3" /></svg>
);
export const Download = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
);
export const Share = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M6.5 9.5l7-7M9 2.5h4.5V7M12.5 10v3.5h-10v-10H6" /></svg>
);
export const Close = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M3 3l10 10M13 3L3 13" /></svg>
);
export const Play = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M4.5 3v10l8-5z" fill="currentColor" stroke="none" /></svg>
);
export const Doc = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p} className={`icon ${p.className ?? ""}`}><path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3M5.5 8h5M5.5 10.5h5" /></svg>
);
