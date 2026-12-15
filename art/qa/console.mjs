// End-to-end check of the staff console against a mocked GitHub API.
import { chromium } from "playwright";
import fs from "node:fs";
const base = "http://localhost:3417/s416/";
const out = new URL("./shots/", import.meta.url).pathname;
let file = JSON.parse(fs.readFileSync(new URL("../../live/status.json", import.meta.url)));
let sha = 1; const commits = [];
const b64 = (s) => Buffer.from(s).toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => sessionStorage.setItem("s416-intro", "1"));
const page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(e.message));
await page.route("https://api.github.com/**", async (r) => {
  const u = new URL(r.request().url()); const m = r.request().method();
  const json = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o), headers: { "access-control-allow-origin": "*" } });
  const auth = r.request().headers()["authorization"];
  if (u.pathname === "/repos/jothebro1234/s416") return json({ permissions: { push: auth === "Bearer good-token" } });
  if (u.pathname === "/user") return json({ login: "staffer", avatar_url: "" });
  if (u.pathname.endsWith("/contents/live/status.json")) {
    if (m === "GET" && !auth) return r.fulfill({ status: 200, body: JSON.stringify(file), headers: { "access-control-allow-origin": "*" } });
    if (m === "GET") return json({ content: b64(JSON.stringify(file)), sha: String(sha) });
    if (m === "PUT") { const body = JSON.parse(r.request().postData()); if (body.sha !== String(sha)) return json({ message: "conflict" }, 409); file = JSON.parse(Buffer.from(body.content, "base64").toString()); sha++; commits.push(body.message); return json({}); }
  }
  return json({ message: "not mocked " + u.pathname }, 404);
});
await page.goto(base, { waitUntil: "networkidle" });
await page.click("text=Staff sign in");
await page.fill("#staff-token", "bad-token"); await page.click("button:has-text('Sign in')");
await page.waitForSelector("text=can't edit");
await page.fill("#staff-token", "good-token"); await page.click("button:has-text('Sign in')");
await page.waitForSelector("text=Session status");
const waitSaved = async () => { await page.waitForFunction(() => /live for everyone|Couldn't/.test(document.querySelector('#staff-panel [role=status]')?.textContent ?? "")); await page.waitForTimeout(150); };
await page.click("#staff-panel button:has-text('Live now')"); await waitSaved();
await page.fill("#yt", "https://youtu.be/dQw4w9WgXcQ"); await page.click("#staff-panel form:has(#yt) button:has-text('Save')"); await waitSaved();
await page.fill("#log-text", "Server open. Class-D intake has begun."); await page.click("button:has-text('Post')"); await waitSaved();
await page.click("[role=radio]:has-text('Alert')"); await page.fill("#log-text", "Breach in Heavy Containment."); await page.click("button:has-text('Post')"); await waitSaved();
await page.click("#staff-panel button:has-text('Yellow')"); await waitSaved();
await page.fill("#staff-panel input[placeholder='https://discord.gg/…']", "https://discord.gg/example"); await page.click("button:has-text('Save links')"); await waitSaved();
await page.evaluate(() => document.querySelector("#staff").scrollIntoView());
await page.screenshot({ path: out + "console.jpg", type: "jpeg", quality: 70, fullPage: false });
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(800);
await page.screenshot({ path: out + "console-result-top.jpg", type: "jpeg", quality: 70 });
// session edit back to scheduled future
await page.waitForTimeout(5200);
console.log("status buttons:", await page.$$eval("#staff-panel .seg", (bs) => bs.slice(0, 4).map((b) => b.textContent + "=" + b.getAttribute("aria-pressed"))), "file.status", file.status);
const box = await page.locator("#staff-panel button:has-text('Automatic')").boundingBox();
console.log("box", box, "top el:", await page.evaluate(({x,y}) => { const e = document.elementFromPoint(x, y); return e?.tagName + "." + e?.className?.toString().slice(0,60) + " / " + e?.textContent?.slice(0,30); }, { x: box.x + box.width / 2, y: box.y + box.height / 2 }));
await page.locator("#staff-panel button:has-text('Automatic')").scrollIntoViewIfNeeded(); await page.waitForTimeout(700);
const b2 = await page.locator("#staff-panel button:has-text('Automatic')").boundingBox();
console.log("after scroll top el:", await page.evaluate(({x,y}) => { const e = document.elementFromPoint(x, y); return e?.tagName + "." + e?.className?.toString().slice(0,80) + " / " + e?.textContent?.slice(0,30); }, { x: b2.x + b2.width / 2, y: b2.y + b2.height / 2 }));
await page.click("#staff-panel button:has-text('Automatic')");
for (let i = 0; i < 6; i++) { await page.waitForTimeout(500); console.log("toast:", await page.$eval("#staff-panel [role=status]", (e) => e.textContent), commits.length); }
await waitSaved();
console.log("after automatic:", file.status, commits.at(-1));
await page.fill("#staff-panel input[placeholder='BLACKTIDE']", "OPERATION DEEPWATER");
await page.fill("#staff-panel input[type=datetime-local]", "2027-01-09T20:00"); await page.click("button:has-text('Save session')"); await waitSaved();
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1500);
await page.screenshot({ path: out + "console-session.jpg", type: "jpeg", quality: 70 });
console.log("commits:", commits);
console.log("file:", JSON.stringify(file, null, 1).slice(0, 900));
console.log("errors:", errs);
await browser.close();
