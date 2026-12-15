// Render the session stage in each state using a mocked clock and a mocked live feed.
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3417/s416/";
const out = new URL("./shots/", import.meta.url).pathname;
const start = Date.parse("2026-12-20T19:30:00Z");
const feed = (o) => JSON.stringify({ event: "blacktide", status: null, youtube: "", protocol: "Green", updates: [], ...o });
const updates = [
  { time: "2026-12-20T19:30:00Z", text: "Server open. Class-D intake has begun — report to your assigned spawn." },
  { time: "2026-12-20T19:41:00Z", text: "Security has secured the Class-D Containment Zone.", type: "info" },
  { time: "2026-12-20T19:52:00Z", text: "Code Yellow declared. Light Containment is unstable; civil events withheld.", type: "alert" },
  { time: "2026-12-20T20:05:00Z", text: "MTF Epsilon-11 deployed to the flooded east wing.", type: "protocol" },
];
const states = [
  ["days", start - (5 * 86400 + 4 * 3600 + 12 * 60) * 1000, feed({})],
  ["final", start - 42_000, feed({})],
  ["live", start + 38 * 60_000, feed({ youtube: "https://www.youtube.com/watch?v=jfKfPfyJRdk", protocol: "Yellow", updates })],
  ["live-nostream", start + 5 * 60_000, feed({ updates: updates.slice(0, 1) })],
  ["done", start + 3 * 3600_000, feed({ youtube: "jfKfPfyJRdk", updates })],
];
const browser = await chromium.launch({ channel: "chrome" });
const errs = [];
for (const [vw, vh, tag] of [[1440, 900, "d"], [390, 844, "m"]]) {
  for (const [name, t, body] of states) {
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, timezoneId: "Europe/London" });
    await ctx.addInitScript(() => sessionStorage.setItem("s416-intro", "1"));
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errs.push(`${name} ${e.message}`));
    page.on("console", (m) => m.type() === "error" && !/youtube|google|doubleclick|ERR_BLOCKED|403|404/i.test(m.text()) && errs.push(`${name} ${m.text()}`));
    await page.clock.install({ time: t });
    await page.route("https://api.github.com/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body, headers: { "access-control-allow-origin": "*" } }));
    await page.goto(base, { waitUntil: "load" });
    await page.clock.runFor(2500);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}state-${name}-${tag}.jpg`, type: "jpeg", quality: 72 });
    if (name === "live" && tag === "d") {
      await page.evaluate(() => document.querySelector("#departments").scrollIntoView());
      await page.clock.runFor(1500); await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}state-protocols-${tag}.jpg`, type: "jpeg", quality: 72 });
    }
    await ctx.close();
  }
}
await browser.close();
console.log(errs.length ? errs.join("\n") : "no errors");
