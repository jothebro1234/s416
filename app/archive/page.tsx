import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { ArchiveGallery } from "@/components/archive/archive-gallery";

export const metadata: Metadata = {
  title: "Archive",
  description: "The Site-416 community archive: session photography, screenshots, livestream recordings and after-action reports.",
};

export default function ArchivePage() {
  return (
    <>
      <PageIntro
        label="Community archive"
        title={<>The record of <br />every operation.</>}
        lede="Photography, screenshots, recordings and reports from Site-416 sessions, filed by operation."
        image="/images/env/lab.jpg"
      />
      <section className="bg-obsidian pb-[var(--section-y)] pt-10">
        <div className="shell"><ArchiveGallery /></div>
      </section>
    </>
  );
}
