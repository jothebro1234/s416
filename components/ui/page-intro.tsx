import Image from "next/image";
import type { ReactNode } from "react";

/** Opening composition for interior pages: environment, label and monumental title. */
export function PageIntro({
  label, title, lede, image, imageAlt = "", children, align = "end",
}: { label: string; title: ReactNode; lede?: ReactNode; image?: string; imageAlt?: string; children?: ReactNode; align?: "end" | "center" }) {
  return (
    <section className="relative isolate flex min-h-[78svh] flex-col overflow-hidden bg-obsidian pt-[var(--header-h)]">
      {image && (
        <div className="absolute inset-0 -z-10">
          <Image src={image} alt={imageAlt} fill preload sizes="100vw" className="object-cover opacity-60 motion-safe:animate-[unveil_1600ms_var(--ease-out-expo)_both]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,10,11,0.75)_0%,rgba(9,10,11,0.2)_40%,rgba(9,10,11,0.92)_88%,#090a0b_100%)]" />
          <div className="grain absolute inset-0" />
        </div>
      )}
      <div className={`hero-rise shell flex flex-1 flex-col ${align === "end" ? "justify-end" : "justify-center"} pb-14 pt-24 md:pb-20`}>
        <p className="label mb-6">{label}</p>
        <h1 className="display display-xl max-w-[16ch] text-bone">{title}</h1>
        {lede && <div className="lede mt-8 max-w-[48ch]">{lede}</div>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
