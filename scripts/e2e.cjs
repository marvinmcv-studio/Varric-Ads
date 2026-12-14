/**
 * End-to-end smoke suite for the Varric Ads site.
 *   node scripts/e2e.cjs <baseUrl> [--live]
 * --live also exercises Akira (needs the Workers AI binding) and tags test leads for cleanup.
 * Uses the Playwright that is installed globally in the dev environment.
 */
const { chromium } = require("playwright");

const base = (process.argv[2] || "http://localhost:8787").replace(/\/$/, "");
const live = process.argv.includes("--live");
const ROUTES = ["/", "/servicios", "/metodo", "/casos", "/casos/lions", "/casos/diego-aviles", "/casos/cecilia-ortiz",
  "/casos/dinat", "/casos/the-groove-temple", "/akira", "/nosotros", "/contacto", "/auditoria", "/privacidad", "/no-existe"];
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844, isMobile: true, hasTouch: true } };
const IGNORE = /GPU stall|api\/akira.*502|Failed to load resource: the server responded with a status of 502/;

let failures = 0, passes = 0;
const ok = (name) => { passes++; console.log(`  ✓ ${name}`); };
const fail = (name, detail) => { failures++; console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`); };
const check = (cond, name, detail) => (cond ? ok(name) : fail(name, detail));

async function scrollThrough(page) {
  let last = -1;
  for (let i = 0; i < 500; i++) {
    await page.mouse.wheel(0, 320);
    await page.waitForTimeout(35);
    if (i % 20 === 19) { const y = await page.evaluate(() => scrollY); if (y === last) break; last = y; }
  }
  await page.waitForTimeout(1200);
}

async function pages(browser) {
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    console.log(`\nPages (${vpName})`);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    const page = await ctx.newPage();
    for (const r of ROUTES) {
      const errs = [];
      const onErr = (e) => errs.push(e.message);
      const onCon = (m) => { if (m.type() === "error" && !IGNORE.test(m.text()) && !(r === "/no-existe" && /status of 404/.test(m.text()))) errs.push(m.text()); };
      page.on("pageerror", onErr); page.on("console", onCon);
      const res = await page.goto(base + r, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      await scrollThrough(page);
      const s = await page.evaluate(() => ({
        h1: document.querySelectorAll("h1").length,
        title: document.title,
        overflow: document.documentElement.scrollWidth - innerWidth,
        unrevealed: document.querySelectorAll("[data-reveal]:not([data-revealed])").length,
        brokenImgs: [...document.images].filter((i) => i.complete && i.getAttribute("src") && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.getAttribute("src")),
      }));
      page.off("pageerror", onErr); page.off("console", onCon);
      const problems = [];
      if (res.status() !== (r === "/no-existe" ? 404 : 200)) problems.push(`status ${res.status()}`);
      if (s.h1 !== 1) problems.push(`${s.h1} h1`);
      if (!s.title.includes("Varric")) problems.push(`title "${s.title}"`);
      if (s.overflow > 1) problems.push(`horizontal overflow ${s.overflow}px`);
      if (s.unrevealed) problems.push(`${s.unrevealed} content blocks never revealed`);
      if (s.brokenImgs.length) problems.push(`broken images ${s.brokenImgs.join(",")}`);
      if (errs.length) problems.push(`errors: ${errs.slice(0, 3).join(" | ")}`);
      check(!problems.length, `${r}`, problems.join("; "));
    }
    await ctx.close();
  }
}

async function navigation(browser) {
  console.log("\nNavigation");
  const page = await browser.newPage({ viewport: VIEWPORTS.desktop });
  await page.goto(base + "/", { waitUntil: "load" }); await page.waitForTimeout(1200);
  for (const to of ["/casos", "/servicios", "/metodo", "/akira", "/nosotros", "/contacto", "/"]) {
    await page.locator(`header a[href="${to}"]:visible`).first().click();
    await page.waitForTimeout(2000);
    const s = await page.evaluate(() => ({ path: location.pathname, y: scrollY, pins: document.querySelectorAll(".pin-spacer").length }));
    check(s.path === to && s.y < 5 && s.pins <= 1, `header link → ${to}`, JSON.stringify(s));
  }
  await page.close();

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(base + "/", { waitUntil: "load" }); await m.waitForTimeout(1200);
  await m.getByRole("button", { name: /men/i }).first().click(); await m.waitForTimeout(900);
  const open = await m.evaluate(() => !!document.querySelector('[aria-modal="true"]'));
  check(open, "mobile menu opens as a modal");
  await m.locator('[aria-modal="true"] a[href="/casos"]').first().click(); await m.waitForTimeout(2000);
  const after = await m.evaluate(() => ({ path: location.pathname, modal: !!document.querySelector('[aria-modal="true"]') }));
  check(after.path === "/casos" && !after.modal, "mobile menu link navigates and closes", JSON.stringify(after));
  await m.close();
}

async function media(browser) {
  console.log("\nMedia");
  const head = await fetch(base + "/media/reels/diego.mp4", { headers: { range: "bytes=0-99" } });
  check(head.status === 206 && /^bytes 0-99\/\d+$/.test(head.headers.get("content-range") || ""), "video byte-range request returns 206",
    `${head.status} ${head.headers.get("content-range")}`);
  const body = new Uint8Array(await head.arrayBuffer());
  check(body.length === 100, "range body has exactly the requested bytes", `${body.length}`);
  const tail = await fetch(base + "/media/reels/diego.mp4", { headers: { range: "bytes=-64" } });
  check(tail.status === 206 && (await tail.arrayBuffer()).byteLength === 64, "suffix range works");
  check((head.headers.get("cache-control") || "").includes("max-age"), "media is cacheable", head.headers.get("cache-control"));

  const browserAudio = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browserAudio.newPage({ viewport: VIEWPORTS.desktop });
  for (const r of ["/metodo", "/nosotros", "/servicios", "/casos/lions", "/casos/diego-aviles", "/contacto", "/"]) {
    await page.goto(base + r, { waitUntil: "load" }); await page.waitForTimeout(1500);
    const btn = page.locator('button[aria-label^="Ver con sonido"]').first();
    if (!(await btn.count())) { fail(`${r}: has a "ver con sonido" reel`); continue; }
    await btn.evaluate((el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(1200);
    await btn.evaluate((el) => el.click()); await page.waitForTimeout(3500);
    const v = await page.evaluate(() => [...document.querySelectorAll("video")].filter((x) => !x.muted)
      .map((x) => ({ src: x.currentSrc.split("/").pop(), playing: !x.paused, t: x.currentTime, audio: x.webkitAudioDecodedByteCount })));
    check(v.length === 1 && v[0].playing && v[0].audio > 0, `${r}: reel plays with sound`, JSON.stringify(v));
  }
  await browserAudio.close();
}

async function api() {
  console.log("\nAPI");
  const h = await fetch(base + "/api/health");
  check(h.ok && (await h.json()).ok, "/api/health");
  const post = (body, origin = base) => fetch(base + "/api/funnel-capture", {
    method: "POST", headers: { "content-type": "application/json", origin }, body: JSON.stringify(body) });
  const inputs = { monthlySpend: 1500, leadsPerMonth: 200, closeRate: 5, avgTicket: 120, platform: "meta", leaks: {} };
  const name = "E2E Test (borrar)";
  const q = await (await post({ name, whatsapp: "+59170000001", source: "calculator", inputs,
    qualification: { budget: "1kto5k", authority: "owner", urgency: "now" } })).json();
  check(q.ok && q.qualified === true, "qualified lead is captured and routed to booking", JSON.stringify(q));
  const u = await (await post({ name, whatsapp: "+59170000002", source: "calculator", inputs,
    qualification: { budget: "lt300", authority: "employee", urgency: "researching" } })).json();
  check(u.ok && u.qualified === false, "unqualified lead is captured and routed to the guide", JSON.stringify(u));
  const hp = await post({ name, whatsapp: "+59170000003", source: "calculator", website: "spam" });
  const hpj = await hp.json().catch(() => ({}));
  // By design the honeypot answers bots with a silent fake success and stores nothing.
  check(hp.ok && hpj.ok === true, "honeypot submission is silently accepted (not stored)", JSON.stringify(hpj));
  const xo = await post({ name, whatsapp: "+59170000004", source: "calculator" }, "https://evil.example");
  check(xo.status === 403, "cross-origin POST is rejected", `${xo.status}`);

  if (live) {
    const r = await fetch(base + "/api/akira", { method: "POST", headers: { "content-type": "application/json", origin: base },
      body: JSON.stringify({ sessionId: "e2e-check-0001", messages: [{ role: "user", content: "¿Qué lograron con LIONS?" }] }) });
    const text = await r.text();
    const reply = [...text.matchAll(/"delta":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join("");
    check(r.ok && reply.length > 20, "Akira streams a reply", reply.slice(0, 80));
    check(/56|LIONS/i.test(reply), "Akira knows the LIONS case", reply.slice(0, 120));
  }
}

async function launch() {
  console.log("\nLaunch hardening");
  const home = await fetch(base + "/");
  const h = (k) => home.headers.get(k) || "";
  check(/default-src 'self'/.test(h("content-security-policy")) && /frame-ancestors 'none'/.test(h("content-security-policy")), "CSP header is set");
  check(h("x-content-type-options") === "nosniff" && /strict-origin/.test(h("referrer-policy")) && h("x-frame-options") === "DENY", "security headers are set");
  const html = await home.text();
  check(/<link rel="canonical"/.test(html) && /application\/ld\+json/.test(html), "canonical + JSON-LD rendered at the edge");
  check(!/fonts\.googleapis/.test(html), "no third-party font requests");
  const cs = await (await fetch(base + "/casos/lions")).text();
  check(/<title>LIONS/.test(cs) && /og:image" content="[^"]+lions/.test(cs), "case pages get their own title and share image", (cs.match(/<title>[^<]*/) || [""])[0]);
  const nf = await fetch(base + "/no-existe");
  check(nf.status === 404, "unknown paths return 404", `${nf.status}`);
  const rb = await fetch(base + "/robots.txt");
  check(rb.ok && /Sitemap:/.test(await rb.text()) && /text\/plain/.test(rb.headers.get("content-type") || ""), "robots.txt is served");
  const sm = await (await fetch(base + "/sitemap.xml")).text();
  check(/<urlset/.test(sm) && /\/casos\/lions/.test(sm), "sitemap.xml lists pages and cases");
  const ad = await fetch(base + "/api/admin/leads");
  check(ad.status === 401 || ad.status === 404, "admin API refuses requests without a token", `${ad.status}`);
  const adw = await fetch(base + "/api/admin/leads", { headers: { authorization: "Bearer definitely-wrong" } });
  check(adw.status === 401 || adw.status === 404 || adw.status === 429, "admin API refuses a wrong token", `${adw.status}`);
  const asset = html.match(/\/assets\/[^"]+\.js/);
  if (asset) check(/immutable/.test((await fetch(base + asset[0], { method: "HEAD" })).headers.get("cache-control") || ""), "hashed assets are cached immutably");
}

(async () => {
  console.log(`E2E against ${base}${live ? " (live)" : ""}`);
  const browser = await chromium.launch();
  try {
    await launch();
    await api();
    await media(browser);
    await navigation(browser);
    await pages(browser);
  } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
})();
