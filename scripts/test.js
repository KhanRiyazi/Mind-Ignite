/* CI test: syntax, local files, every page renders, no buttons inside buttons, calm navigation. */
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let failed = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) failed++; };

// 1. script syntax
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]).join("\n");
try { new Function(scripts); ok(true, "page script has no syntax errors") } catch (e) { ok(false, "syntax: " + e.message) }

// 2. local files referenced by src/href must exist (assets and resume are optional)
const staticHtml = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
const refs = [...staticHtml.matchAll(/(?:src|href)="([^"#:]+?)"/g)].map(x => x[1]).filter(r => !r.startsWith("//") && !/^(https?|mailto|data):/.test(r));
const missing = refs.filter(r => !/^(assets|resume)\//.test(r) && !fs.existsSync(path.join(root, r)));
ok(missing.length === 0, "no missing local files" + (missing.length ? ": " + missing.join(", ") : ""));
ok(Buffer.byteLength(html) < 2e6, "index.html is under 2 MB");

// 3. render every page in a simulated browser
const dom = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true, beforeParse(w) { w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => { }; w.console.warn = () => { } } });
const w = dom.window, d = w.document, errs = []; w.addEventListener("error", e => errs.push(e.message));
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await wait(400);
  const pages = ["home", "plan", "map", "library", "markets", "earn", "dream", "stem", "timeline", "path", "analytics", "connect", "media", "certs", "p/agentic-ai-dashboard"];
  for (const p of pages) {
    w.location.hash = "#/" + p; await wait(60);
    const view = d.querySelector("#view");
    ok(view.textContent.length > 100 && !view.textContent.includes("Something is missing"), `page "${p}" renders`);
    const nested = view.querySelectorAll("a button, a a, button a, button button, [role=button] a, [role=button] button");
    ok(nested.length === 0, `page "${p}" has no buttons inside buttons or links`);
  }
  w.location.hash = "#/home"; await wait(60);
  ok(d.querySelectorAll("#rail a").length <= 12, "navigation has 12 items or fewer (" + d.querySelectorAll("#rail a").length + ")");
  ok(![...d.querySelectorAll("#rail a")].some(a => /^\s*\S*\s*Learn\s*$/.test(a.textContent)), "no Learn button in navigation");
  ok(d.querySelectorAll(".jv .cta .b").length <= 3, "hero has 3 buttons or fewer");
  const cards = [...d.querySelectorAll(".card")];
  ok(cards.length > 0 && cards.every(c => c.querySelectorAll("button").length <= 2), "project cards have at most two buttons each");
  ok(cards.every(c => c.querySelector('.acts3 button[data-act="meta"]') && c.querySelectorAll(".acts3 > *").length === 3), "every card shows Metadata, Repo and Live side by side");
  ok(!!d.querySelector(".jv .reactor"), "hero keeps the spinning circle");
  ok(!!d.querySelector(".prof .yv .yp") && /embed\//.test(scripts), "profile card has the YouTube video where the resume button was");
  ok(!d.querySelector("#rs") && !d.querySelector(".top a[href*=resume]"), "no Resume button in the top bar");
  ok([...d.querySelectorAll("#rail .rs")].map(x => x.querySelector("b").textContent).join() === "Baseline,Midline,Endline", "side nav has three buttons: Baseline, Midline, Endline");
  ok([...d.querySelectorAll("#rail a")].every(a => !a.classList.contains("b") && !a.querySelector("button")) && [...d.querySelectorAll("#rail button")].every(b => !b.querySelector("a, button")), "nav links are plain links and are not nested inside buttons");
  ok(!d.querySelector("#q") && !d.querySelector(".top input"), "top bar has no search box");
  const secs = () => [...d.querySelectorAll("#rail .rsec")].map(x => x.classList.contains("open") ? 1 : 0).join("");
  ok(secs() === "100", "Baseline is open on the home page");
  d.querySelectorAll("#rail .rs")[1].click(); ok(secs() === "010", "clicking Midline opens it and closes Baseline");
  d.querySelectorAll("#rail .rs")[1].click(); ok(secs() === "000", "clicking an open section collapses it");
  w.location.hash = "#/stem"; await wait(60);
  ok(d.querySelectorAll("#view [data-jr]").length === 6, "STEM page has the 6-level project journey (class to international)");
  w.location.hash = "#/map"; await wait(60); d.querySelector('.mml [data-mm="8"]').click(); await wait(60);
  const gl = [...d.querySelectorAll("#view .stage a.b")].map(a => a.href);
  ok(gl.length === 5 && gl.every(u => u.startsWith("https://grow.google/intl/en_in/")), "certificate track has 5 Grow with Google links");
  ok(errs.length === 0, "no runtime errors" + (errs.length ? ": " + errs.join("; ") : ""));
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
  process.exit(failed ? 1 : 0);
})();
