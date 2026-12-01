/* CI test: every page must fit phone and tablet widths with no sideways scrolling. */
const path = require("path");
const { chromium } = require("playwright");
const url = "file://" + path.join(__dirname, "..", "index.html");
const pages = ["home", "plan", "map", "library", "markets", "earn", "stem", "timeline", "path", "analytics", "connect", "media", "certs", "p/agentic-ai-dashboard"];
const widths = [320, 360, 375, 414, 768];
(async () => {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  let failed = 0;
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: 780 } });
    const errs = []; page.on("pageerror", e => errs.push(e.message));
    await page.goto(url); await page.waitForTimeout(400);
    for (const p of pages) {
      await page.evaluate(h => { location.hash = "#/" + h }, p); await page.waitForTimeout(100);
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
      const bad = o.sw > o.vw + 1; if (bad) failed++;
      console.log((bad ? "FAIL " : "PASS ") + `${w}px /${p} (page ${o.sw}px, screen ${o.vw}px)`);
    }
    await page.evaluate(() => { location.hash = "#/timeline" }); await page.waitForTimeout(150);
    const ws = await page.evaluate(() => { const r = document.querySelector(".acts3"); return r ? [...r.children].map(c => Math.round(c.getBoundingClientRect().width)) : [] });
    const eq = ws.length === 3 && Math.max(...ws) - Math.min(...ws) <= 1; if (!eq) failed++;
    console.log((eq ? "PASS " : "FAIL ") + `${w}px Metadata/Repo/Live buttons equal width (${ws.join(", ")})`);
    await page.evaluate(() => { location.hash = "#/home" }); await page.waitForTimeout(150);
    const th = await page.evaluate(() => Math.round(document.querySelector(".top").getBoundingClientRect().height));
    if (th > 48) failed++; console.log((th <= 48 ? "PASS " : "FAIL ") + `${w}px top bar is thin (${th}px)`);
    if (w <= 820) {
      const rb = await page.evaluate(() => { const r = document.querySelector("#rail").getBoundingClientRect(); return { b: Math.round(r.bottom), t: Math.round(r.top), h: innerHeight } });
      const atBottom = rb.b >= rb.h - 1 && rb.t > rb.h * 0.7; if (!atBottom) failed++;
      console.log((atBottom ? "PASS " : "FAIL ") + `${w}px menu bar sits at the bottom of the screen (top ${rb.t}, bottom ${rb.b}, screen ${rb.h})`);
      await page.click("#rail .rs >> nth=1"); await page.waitForTimeout(150);
      const sh = await page.evaluate(() => { const g = document.querySelector(".rsec.open .rg"); if (!g) return null; const r = g.getBoundingClientRect(); return { l: r.left, rt: r.right, vw: document.documentElement.clientWidth, n: g.querySelectorAll("a").length } });
      const okSheet = sh && sh.l >= 0 && sh.rt <= sh.vw && sh.n === 3; if (!okSheet) failed++;
      console.log((okSheet ? "PASS " : "FAIL ") + `${w}px Midline opens a sheet with 3 pages inside the screen`);
      await page.click("#rail .rs >> nth=1"); await page.waitForTimeout(100);
    }
    if (errs.length) { failed++; console.log("FAIL runtime errors at " + w + ": " + errs.join("; ")) }
    await page.close();
  }
  await browser.close();
  console.log(failed ? `\n${failed} mobile check(s) failed` : "\nAll mobile checks passed");
  process.exit(failed ? 1 : 0);
})();
