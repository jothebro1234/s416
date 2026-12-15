import { chromium } from "playwright";
import fs from "node:fs";
let file = JSON.parse(fs.readFileSync(new URL("../../live/status.json", import.meta.url)));
let access = null; const log = [];
const b64 = (s) => Buffer.from(s).toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(() => sessionStorage.setItem("s416-intro", "1"));
const page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(e.message));
await page.route("https://api.github.com/**", async (r) => {
  const u = new URL(r.request().url()); const m = r.request().method(); const auth = r.request().headers()["authorization"];
  const json = (o, s = 200) => r.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o), headers: { "access-control-allow-origin": "*" } });
  if (u.pathname === "/repos/jothebro1234/s416") return json({ permissions: { push: auth === "Bearer github_pat_OWNER" } });
  if (u.pathname === "/user") return json({ login: "owner" });
  if (u.pathname.endsWith("/live/access.json")) {
    if (m === "GET" && !auth) return access ? json(access) : json({ message: "Not Found" }, 404);
    if (m === "GET") return access ? json({ sha: "a1", content: b64(JSON.stringify(access)) }) : json({ message: "Not Found" }, 404);
    if (m === "PUT") { access = JSON.parse(Buffer.from(JSON.parse(r.request().postData()).content, "base64").toString()); log.push("vault written"); return json({}); }
  }
  if (u.pathname.endsWith("/live/status.json")) {
    if (m === "GET" && !auth) return json(file);
    if (m === "GET") return json({ sha: "s1", content: b64(JSON.stringify(file)) });
    if (m === "PUT") { file = JSON.parse(Buffer.from(JSON.parse(r.request().postData()).content, "base64").toString()); log.push("status commit with " + auth); return json({}); }
  }
  return json({ message: "unmocked" }, 404);
});
const go = async (sel) => { await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.click(sel); };
await page.goto("http://localhost:3417/s416/", { waitUntil: "networkidle" });
await go("text=Staff sign in");
await page.waitForSelector("text=No staff password has been set up yet");
await page.fill("#staff-token", "github_pat_OWNER"); await go("#staff-panel button[type=submit]");
await page.waitForSelector("text=Staff password"); console.log("owner sees password card: true");
await page.fill("#staff-panel input[autocomplete=new-password] >> nth=0", "redeyewashere");
await page.fill("#staff-panel input[autocomplete=new-password] >> nth=1", "redeyewashere");
await go("button:has-text('Set password')");
await page.waitForSelector("text=Password set.", { timeout: 20000 });
console.log("vault stored, contains password?", JSON.stringify(access).includes("redeyewashere"), "contains token?", JSON.stringify(access).includes("OWNER"));
await go("button:has-text('Sign out')");
await page.waitForTimeout(500);
await page.fill("#staff-token", "wrongpassword"); await go("#staff-panel button[type=submit]");
await page.waitForSelector("text=Wrong password.", { timeout: 20000 }); console.log("wrong password rejected");
await page.fill("#staff-token", "redeyewashere"); await go("#staff-panel button[type=submit]");
await page.waitForSelector("text=Session status", { timeout: 20000 }); console.log("password sign-in OK");
console.log("staff sees password card?", await page.locator("#staff-panel h3:has-text('Staff password')").count() > 0);
console.log("card order:", await page.$$eval("#staff-panel h3", (h) => h.slice(0, 3).map((e) => e.textContent).join(" | ")));
const plus = page.locator("button[aria-label='Increase Players in Security Department']");
await plus.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
for (let i = 0; i < 3; i++) { await plus.click(); }
const med = page.locator("input[aria-label='Players in Medical Department']");
const box = await med.boundingBox(); await page.mouse.move(box.x + 20, box.y + 10);
for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -60); await page.waitForTimeout(40); }
await page.waitForSelector("text=· Saved", { timeout: 20000 }); await page.waitForTimeout(300);
await page.locator("#staff-panel h3:has-text('Session status')").scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -60)); await page.waitForTimeout(500); await page.screenshot({ path: "art/qa/shots/pw-console.jpg", type: "jpeg", quality: 70 });
console.log("roster saved:", JSON.stringify(file.roster), "commits:", log.filter((l) => l.startsWith("status")).length);
await go("#staff-panel button:has-text('Orange')");
await page.waitForFunction(() => /live for everyone/.test(document.querySelector("#staff-panel [role=status]")?.textContent ?? ""));
console.log(log, "protocol now", file.protocol, "errors", errs);
await browser.close();
