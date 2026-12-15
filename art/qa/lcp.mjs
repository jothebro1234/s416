import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.75 });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await p.addInitScript(() => {
  window.__lcp = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lcp.push({ t: Math.round(e.startTime), r: Math.round(e.renderTime), size: e.size, el: e.element ? e.element.tagName + "." + String(e.element.className).slice(0, 60) : null }))).observe({ type: "largest-contentful-paint", buffered: true });
});
await p.goto(process.argv[2], { waitUntil: "networkidle" });
await p.waitForTimeout(3000);
console.log(await p.evaluate(() => window.__lcp));
await b.close();
