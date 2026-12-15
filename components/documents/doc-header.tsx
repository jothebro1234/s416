/** Header block in the format of official Site-416 documents. */
export function DocHeader({ date, classification = "Public", issuer = "Distributed by the Server Administration" }: { date?: string; classification?: string; issuer?: string }) {
  return (
    <div className="mb-14 md:mb-20">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className="display text-[clamp(2rem,4vw,3.25rem)] leading-none text-red">Official</p>
        <div className="meta grid grid-cols-2 gap-x-10 gap-y-1 text-ink/70 sm:flex sm:gap-x-10">
          <span>Site-416 Professional Roleplay</span>
          <span>{issuer}</span>
          <span className="text-ink">{classification}</span>
          {date && <span className="tabular">{date}</span>}
        </div>
      </div>
      <div className="mt-5 h-[3px] bg-ink" />
    </div>
  );
}
