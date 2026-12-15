import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { OperationsBoard } from "@/components/events/operations-board";

export const metadata: Metadata = {
  title: "Operations",
  description: "Scheduled server start-ups and previous sessions at Site-416, shown in your local time.",
};

export default function OperationsPage() {
  return (
    <>
      <PageIntro
        label="Operations board"
        title={<>Scheduled <br />operations.</>}
        lede="Every server start-up, past and upcoming. Times are shown in your timezone, with UTC for reference."
        image="/images/env/corridor.jpg"
      />
      <section className="bg-obsidian pb-[var(--section-y)] pt-10">
        <div className="shell">
          <OperationsBoard />
        </div>
      </section>
    </>
  );
}
