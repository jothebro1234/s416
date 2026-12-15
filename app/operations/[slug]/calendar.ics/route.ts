import { events, getEvent } from "@/content/events";
import { icsFor } from "@/lib/calendar";

export const dynamic = "force-static";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const e = getEvent((await params).slug);
  if (!e) return new Response("Not found", { status: 404 });
  return new Response(icsFor(e), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="site-416-${e.slug}.ics"`,
    },
  });
}
