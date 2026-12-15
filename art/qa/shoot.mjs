// Visual QA: full-page and viewport screenshots of every route at the review sizes.
// Usage: node art/qa/shoot.mjs [baseUrl] [route,route] [size,size]
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.argv[2] || "http://localhost:3416";
const routes = (process.argv[3] || "/,/departments,/departments/chaos-insurgency,/departments/rapid-response,/operations,/operations/blacktide,/join,/guidelines,/guidelines/code-of-ethics,/archive,/nope").split(",");
const sizes = { m: [390, 844], t: [768, 1024], d: [1440, 900], w: [1920, 1080] };
const pick = (process.argv[4] || "m,t,d,w").split(",");
const out = new URL("./shots/", import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const errors = [];
for (const k of pick) {
  const [w, h] = sizes[k];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, timezoneId: "America/New_York" });
  await ctx.addInitScript(() => sessionStorage.setItem("s416-intro", "1"));
  for (const r of routes) {
    const page = await ctx.newPage();
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(`${k} ${r} ${m.type()}: ${m.text()}`); });
    page.on("pageerror", (e) => errors.push(`${k} ${r} pageerror: ${e.message}`));
    await page.goto(base + r, { waitUntil: "networkidle" });
    await page.waitForTimeout(1600);
    const name = (r === "/" ? "home" : r.slice(1).replaceAll("/", "_")) + "-" + k;
    await page.screenshot({ path: `${out}${name}-top.jpg`, quality: 70, type: "jpeg" });
    // scroll through to trigger reveals, then full page
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h * 0.6) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
    await page.waitForTimeout(900);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}${name}-full.jpg`, fullPage: true, quality: 60, type: "jpeg" });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(out + "console.txt", errors.join("\n"));
console.log("errors:", errors.length);
console.log(errors.slice(0, 30).join("\n"));
