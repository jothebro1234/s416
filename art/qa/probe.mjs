import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.goto(process.argv[2], { waitUntil: "commit" });
for (const t of [50, 300, 1500]) {
  await p.waitForTimeout(t);
  console.log(t, await p.evaluate(() => ["#hero-title", ".hero-rise > p.lede, .hero-rise p:not(.label)", "section picture img", ".intro"].map((s) => { const e = document.querySelector(s); if (!e) return s + ": none"; let o = 1, a = e; while (a) { o *= +getComputedStyle(a).opacity; a = a.parentElement; } const r = e.getBoundingClientRect(); return `${s}: op=${o.toFixed(2)} vis=${getComputedStyle(e).visibility} ${Math.round(r.width)}x${Math.round(r.height)}`; })));
}
console.log(await p.evaluate(() => document.documentElement.outerHTML.slice(0, 300)));
await b.close();
