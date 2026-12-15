"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface the error for the server logs / browser devtools without exposing details in the UI.
    console.error(error);
  }, [error]);
  return (
    <section className="flex min-h-[100svh] items-end bg-obsidian pt-[var(--header-h)]">
      <div className="shell pb-20">
        <p className="label mb-6">System fault</p>
        <h1 className="display display-xl text-bone">Something <br />went wrong.</h1>
        <p className="lede mt-8 max-w-[44ch]">This section failed to load. Try again — if it keeps happening, let staff know in the Discord.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={reset}><span>Try again</span></button>
          <Link href="/" className="btn btn--ghost"><span>Return home</span></Link>
        </div>
        {error.digest && <p className="meta mt-10 text-muted">Reference {error.digest}</p>}
      </div>
    </section>
  );
}
