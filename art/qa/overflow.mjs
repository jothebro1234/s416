import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => sessionStorage.setItem("s416-intro", "1"));
for (const r of process.argv.slice(2)) {
  const p = await ctx.newPage();
  await p.goto("http://localhost:3416" + r, { waitUntil: "networkidle" });
  const res = await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const rc = el.getBoundingClientRect();
      if (rc.right > innerWidth + 1 && rc.width > 0) {
        // skip if an ancestor clips
        let a = el.parentElement, clipped = false;
        while (a && a !== document.body) { const s = getComputedStyle(a); if (s.overflowX !== "visible" || s.overflow === "hidden" || s.overflow === "clip") { clipped = true; break; } a = a.parentElement; }
        if (!clipped) out.push(`${el.tagName}.${(el.className?.baseVal ?? el.className).toString().slice(0, 80)} right=${Math.round(rc.right)}`);
      }
    }
    return { sw: document.documentElement.scrollWidth, out: out.slice(0, 8) };
  });
  console.log(r, JSON.stringify(res, null, 1));
  await p.close();
}
await b.close();
