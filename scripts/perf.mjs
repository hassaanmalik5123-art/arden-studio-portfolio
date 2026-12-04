/**
 * Performance profiler (optional, needs Playwright + Chromium).
 *
 *   node scripts/perf.mjs <distA> [<distB> ...] [--runs 3] [--out perf.json]
 *
 * Serves each build exactly like GitHub Pages (gzip, sub-path, 404 fallback) and
 * measures, under identical conditions and interleaved runs:
 *   • load   — FCP, LCP, CLS, TBT, JS/CSS/font bytes (mobile: 4× CPU + "Slow 4G";
 *              desktop: 4× CPU to approximate an older Intel MacBook)
 *   • scroll — wheel-driven scroll through the whole home page (Lenis active):
 *              frame times, dropped frames, main-thread time by category, raster time,
 *              React commits, compositor layer count and memory
 *   • mouse  — pointer sweeping across hero, buttons and project cards
 *   • idle   — 5 s with nothing happening (background CPU cost)
 */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
}

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const dists = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const RUNS = Number(opt('--runs', 3));
const OUT = opt('--out', '');
const BASE = '/arden-studio-portfolio/';
const only = (opt('--only', 'load,scroll,mouse,idle') || '').split(',');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
const gz = new Map();
function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (!p.startsWith(BASE)) return res.writeHead(404).end();
      let f = join(dir, p.slice(BASE.length));
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      let code = 200;
      if (!existsSync(f)) (f = join(dir, '404.html')), (code = 404);
      const type = types[extname(f)] || 'application/octet-stream';
      let body = readFileSync(f);
      const h = { 'Content-Type': type, 'Cache-Control': 'max-age=600' };
      if (/text|javascript|json|svg|xml|manifest/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
        if (!gz.has(f)) gz.set(f, gzipSync(body, { level: 9 }));
        body = gz.get(f);
        h['Content-Encoding'] = 'gzip';
      }
      res.writeHead(code, h).end(body);
    }).listen(0, () => ok({ s, origin: `http://localhost:${s.address().port}` }));
  });
}

const median = (a) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : NaN;
};
const pct = (a, p) => {
  const b = [...a].sort((x, y) => x - y);
  return b[Math.min(b.length - 1, Math.floor((p / 100) * b.length))];
};

// Counts React commits (production React calls this hook if present) and records frames.
const INIT = `
  window.__commits = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(),
    inject() { return 1; }, checkDCE() {}, onScheduleFiberRoot() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {},
    onCommitFiberRoot() { window.__commits++; } };
  window.__frames = []; window.__rec = false;
  (function loop(t) { if (window.__rec) window.__frames.push(t); requestAnimationFrame(loop); })(0);
  window.__vitals = { lcp: 0, cls: 0, fcp: 0, long: [] };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__vitals.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__vitals.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__vitals.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  } catch {}
`;

const CATS = 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,toplevel,cc,viz,benchmark,blink';
async function trace(cdp, fn) {
  await cdp.send('Tracing.start', { categories: CATS, transferMode: 'ReturnAsStream' });
  const res = await fn();
  const done = new Promise((ok) => cdp.once('Tracing.tracingComplete', ok));
  await cdp.send('Tracing.end');
  const { stream } = await done;
  let data = '';
  for (;;) {
    const r = await cdp.send('IO.read', { handle: stream, size: 1 << 22 });
    data += r.base64Encoded ? Buffer.from(r.data, 'base64').toString() : r.data;
    if (r.eof) break;
  }
  await cdp.send('IO.close', { handle: stream });
  const parsed = JSON.parse(data);
  return { res, events: Array.isArray(parsed) ? parsed : parsed.traceEvents };
}

const SCRIPT = /^(FunctionCall|EvaluateScript|TimerFire|FireAnimationFrame|EventDispatch|RunMicrotasks|v8\.|V8\.|MajorGC|MinorGC|BlinkGC|FireIdleCallback|ParseHTML|CompileScript|CompileCode|v8::)/;
const STYLE = /^(UpdateLayoutTree|RecalculateStyles|ScheduleStyleRecalculation|ParseAuthorStyleSheet)$/;
const LAYOUT = /^(Layout|IntersectionObserverController::computeIntersections|ComputeIntersections|HitTest|UpdateLayout)$/;
const PAINT = /^(Paint|PrePaint|PaintImage|Layerize|UpdateLayer|UpdateLayerTree|CompositeLayers|Commit|PaintArtifactCompositor::Update)$/;

function analyse(events, wallMs) {
  const names = new Map();
  let mainPid = 0;
  let mainTid = 0;
  for (const e of events) {
    if (e.ph === 'M' && e.name === 'thread_name') names.set(`${e.pid}:${e.tid}`, e.args.name);
  }
  // The renderer main thread with the most work is the page.
  const busy = new Map();
  for (const e of events) {
    if (e.ph === 'X' && e.name === 'RunTask' && e.cat?.includes('devtools.timeline') && names.get(`${e.pid}:${e.tid}`) === 'CrRendererMain') {
      const k = `${e.pid}:${e.tid}`;
      busy.set(k, (busy.get(k) || 0) + (e.dur || 0));
    }
  }
  const mainKey = [...busy.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (mainKey) [mainPid, mainTid] = mainKey.split(':').map(Number);
  const out = { mainThread: 0, script: 0, style: 0, layout: 0, paint: 0, raster: 0, gpu: 0 };
  // self-time per event on the main thread
  const main = events.filter((e) => e.ph === 'X' && e.pid === mainPid && e.tid === mainTid && e.dur != null).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
  const stack = [];
  const self = new Map();
  const stackParent = new Map();
  for (const e of main) {
    while (stack.length && stack[stack.length - 1].ts + stack[stack.length - 1].dur <= e.ts) stack.pop();
    if (e.name === 'RunTask' && stack.some((x) => x.name === 'RunTask')) stackParent.set(e, true);
    if (stack.length) self.set(stack[stack.length - 1], (self.get(stack[stack.length - 1]) ?? stack[stack.length - 1].dur) - e.dur);
    if (!self.has(e)) self.set(e, e.dur);
    stack.push(e);
  }
  for (const [e, s] of self) {
    const v = Math.max(0, s) / 1000;
    if (e.name === 'RunTask' && e.cat?.includes('devtools.timeline') && !stackParent.get(e)) out.mainThread += e.dur / 1000;
    if (SCRIPT.test(e.name)) out.script += v;
    else if (STYLE.test(e.name)) out.style += v;
    else if (LAYOUT.test(e.name)) out.layout += v;
    else if (PAINT.test(e.name)) out.paint += v;
  }
  for (const e of events) {
    if (e.ph !== 'X' || e.dur == null) continue;
    const tn = names.get(`${e.pid}:${e.tid}`) || '';
    if (e.name === 'RasterTask' && e.pid === mainPid) out.raster += e.dur / 1000;
    if (/^(CompositorGpuThread|VizCompositorThread|CrGpuMain)/.test(tn) && e.name === 'RunTask') out.gpu += e.dur / 1000;
  }
  // Frame presentation (Chrome's own frame reporter)
  let presented = 0;
  let dropped = 0;
  for (const e of events) {
    const fr = e.name === 'PipelineReporter' && e.ph === 'b' && (e.args?.chrome_frame_reporter || e.args?.frame_reporter);
    if (fr) {
      const st = fr.state;
      if (st === 'STATE_DROPPED') dropped++;
      else if (st === 'STATE_PRESENTED_ALL' || st === 'STATE_PRESENTED_PARTIAL') presented++;
    }
  }
  const perSec = (v) => +(v / (wallMs / 1000)).toFixed(1);
  return {
    mainThreadMsPerSec: perSec(out.mainThread),
    cpuPct: +((out.mainThread / wallMs) * 100).toFixed(1),
    scriptMsPerSec: perSec(out.script),
    styleMsPerSec: perSec(out.style),
    layoutMsPerSec: perSec(out.layout),
    paintMsPerSec: perSec(out.paint),
    rasterMsPerSec: perSec(out.raster),
    gpuMsPerSec: perSec(out.gpu),
    framesPresented: presented,
    framesDropped: dropped,
  };
}

function frameStats(times) {
  const d = [];
  for (let i = 1; i < times.length; i++) d.push(times[i] - times[i - 1]);
  if (!d.length) return {};
  const total = times[times.length - 1] - times[0];
  return {
    fps: +((d.length / total) * 1000).toFixed(1),
    p95FrameMs: +pct(d, 95).toFixed(1),
    p99FrameMs: +pct(d, 99).toFixed(1),
    longFrames: d.filter((x) => x > 25).length, // > 1.5 frames at 60 Hz
    longFramePct: +((d.filter((x) => x > 25).length / d.length) * 100).toFixed(1),
    worstFrameMs: +Math.max(...d).toFixed(1),
  };
}

async function layers(cdp) {
  await cdp.send('LayerTree.enable');
  const got = new Promise((ok) => {
    const h = (e) => e.layers && (cdp.off('LayerTree.layerTreeDidChange', h), ok(e.layers));
    cdp.on('LayerTree.layerTreeDidChange', h);
  });
  const ls = await Promise.race([got, new Promise((ok) => setTimeout(() => ok([]), 3000))]);
  await cdp.send('LayerTree.disable');
  // The root scroller is tiled (only visible tiles are rasterised), so it is left out of the estimate.
  const drawn = ls.filter((l) => l.drawsContent && !(l.width === ls[0]?.width && l.height > 4000));
  const mem = drawn.reduce((s, l) => s + l.width * l.height * 4, 0);
  return { layers: drawn.length, layerMemMB: +(mem / 1048576).toFixed(1) };
}

async function newCtx(browser, mobile) {
  const ctx = await browser.newContext(
    mobile
      ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' }
      : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  );
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  if (mobile)
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  return { ctx, page, cdp };
}

async function loadTest(browser, origin, path, mobile) {
  const { ctx, page, cdp } = await newCtx(browser, mobile);
  const bytes = { js: 0, css: 0, font: 0, other: 0, requests: 0 };
  cdp.on('Network.loadingFinished', (e) => (bytes._ = bytes._ || new Map(), bytes._.get(e.requestId) && (bytes[bytes._.get(e.requestId)] += e.encodedDataLength)));
  cdp.on('Network.responseReceived', (e) => {
    bytes._ = bytes._ || new Map();
    bytes.requests++;
    const t = e.type === 'Script' ? 'js' : e.type === 'Stylesheet' ? 'css' : e.type === 'Font' ? 'font' : 'other';
    bytes._.set(e.requestId, t);
  });
  const t0 = Date.now();
  await page.goto(origin + BASE + path.replace(/^\//, ''), { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(mobile ? 6000 : 4000);
  const v = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return { ...window.__vitals, dcl: nav.domContentLoadedEventEnd };
  });
  const tbt = v.long.filter(([s]) => s >= v.fcp).reduce((s, [, d]) => s + Math.max(0, d - 50), 0);
  const res = {
    fcp: Math.round(v.fcp), lcp: Math.round(v.lcp), cls: +v.cls.toFixed(4), tbt: Math.round(tbt), dcl: Math.round(v.dcl), load: loadMs,
    jsKB: +(bytes.js / 1024).toFixed(1), cssKB: +(bytes.css / 1024).toFixed(1), fontKB: +(bytes.font / 1024).toFixed(1), requests: bytes.requests,
  };
  await ctx.close();
  return res;
}

async function scrollTest(browser, origin) {
  const { ctx, page, cdp } = await newCtx(browser, false);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await page.goto(origin + BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  await page.mouse.move(700, 450);
  const L0 = await layers(cdp);
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = Math.ceil(height / 100) + 10;
  const c0 = await page.evaluate(() => window.__commits);
  let L1;
  const wall0 = Date.now();
  const { events } = await trace(cdp, async () => {
    await page.evaluate(() => ((window.__frames = []), (window.__rec = true)));
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(40);
      if (i === Math.floor(steps * 0.3)) L1 = await page.evaluate(() => 0);
    }
    await page.waitForTimeout(1200);
    await page.evaluate(() => (window.__rec = false));
  });
  const wall = Date.now() - wall0;
  const L2 = await layers(cdp);
  const frames = await page.evaluate(() => window.__frames);
  const c1 = await page.evaluate(() => window.__commits);
  const reached = await page.evaluate(() => scrollY);
  const heap = (await cdp.send('Performance.enable'), await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'JSHeapUsedSize').value;
  await ctx.close();
  return { ...frameStats(frames), ...analyse(events, wall), reactCommits: c1 - c0, scrolledPx: Math.round(reached), layersTop: L0.layers, layerMemTopMB: L0.layerMemMB, layersEnd: L2.layers, layerMemEndMB: L2.layerMemMB, heapMB: +(heap / 1048576).toFixed(1), _ignore: L1 };
}

async function mouseTest(browser, origin) {
  const { ctx, page, cdp } = await newCtx(browser, false);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await page.goto(origin + BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const c0 = await page.evaluate(() => window.__commits);
  const wall0 = Date.now();
  const { events } = await trace(cdp, async () => {
    await page.evaluate(() => ((window.__frames = []), (window.__rec = true)));
    // Sweep over hero headline, CTA buttons and the reel (6 s)
    for (let i = 0; i < 360; i++) {
      const t = i / 360;
      const x = 80 + (Math.sin(t * Math.PI * 6) * 0.5 + 0.5) * 1280;
      const y = 250 + t * 600;
      await page.mouse.move(x, y);
      await page.waitForTimeout(16);
    }
    await page.evaluate(() => (window.__rec = false));
  });
  const wall = Date.now() - wall0;
  const frames = await page.evaluate(() => window.__frames);
  const c1 = await page.evaluate(() => window.__commits);
  await ctx.close();
  return { ...frameStats(frames), ...analyse(events, wall), reactCommits: c1 - c0 };
}

async function idleTest(browser, origin) {
  const { ctx, page, cdp } = await newCtx(browser, false);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  await page.goto(origin + BASE, { waitUntil: 'networkidle' });
  await page.mouse.move(700, 450);
  await page.waitForTimeout(3000);
  const c0 = await page.evaluate(() => window.__commits);
  const wall0 = Date.now();
  const { events } = await trace(cdp, () => page.waitForTimeout(5000));
  const wall = Date.now() - wall0;
  const c1 = await page.evaluate(() => window.__commits);
  await ctx.close();
  const a = analyse(events, wall);
  return { cpuPct: a.cpuPct, mainThreadMsPerSec: a.mainThreadMsPerSec, scriptMsPerSec: a.scriptMsPerSec, paintMsPerSec: a.paintMsPerSec, rasterMsPerSec: a.rasterMsPerSec, reactCommits: c1 - c0 };
}

const servers = await Promise.all(dists.map((d) => serve(resolve(d))));
const browser = await chromium.launch({ args: ['--enable-gpu-benchmarking', '--disable-renderer-backgrounding'] });
const results = Object.fromEntries(dists.map((d) => [d, {}]));
const add = (d, key, r) => {
  results[d][key] = results[d][key] || [];
  results[d][key].push(r);
};

const tests = [];
if (only.includes('load'))
  for (const [k, path, mobile] of [
    ['load:home:mobile', '/', true],
    ['load:home:desktop', '/', false],
    ['load:case:mobile', '/work/ondine-salon/', true],
    ['load:demo:mobile', '/demo/halden-estates/', true],
  ])
    tests.push([k, (o) => loadTest(browser, o, path, mobile)]);
if (only.includes('scroll')) tests.push(['scroll:home:desktop', (o) => scrollTest(browser, o)]);
if (only.includes('mouse')) tests.push(['mouse:home:desktop', (o) => mouseTest(browser, o)]);
if (only.includes('idle')) tests.push(['idle:home:desktop', (o) => idleTest(browser, o)]);

for (let r = 0; r < RUNS; r++) {
  for (const [key, fn] of tests) {
    for (let i = 0; i < dists.length; i++) {
      const di = (i + r) % dists.length; // alternate order each run
      const res = await fn(servers[di].origin);
      delete res._ignore;
      add(dists[di], key, res);
      process.stderr.write(`run ${r + 1}/${RUNS} ${key} ${dists[di]} ✓\n`);
    }
  }
}
await browser.close();
servers.forEach(({ s }) => s.close());

const summary = {};
for (const d of dists) {
  summary[d] = {};
  for (const [k, runs] of Object.entries(results[d])) {
    summary[d][k] = {};
    for (const m of Object.keys(runs[0])) summary[d][k][m] = +median(runs.map((x) => x[m])).toFixed(2);
  }
}
const payload = { date: new Date().toISOString(), runs: RUNS, conditions: 'Headless Chromium, 4× CPU throttle (all tests); mobile load adds Pixel-5 viewport + Slow 4G (150 ms RTT, 1.6 Mbps)', summary, raw: results };
if (OUT) writeFileSync(OUT, JSON.stringify(payload, null, 2));
for (const [k] of tests) {
  console.log(`\n${k}`);
  const metrics = Object.keys(summary[dists[0]][k]);
  console.log('  ' + 'metric'.padEnd(22) + dists.map((d) => d.split('/').pop().padStart(16)).join(''));
  for (const m of metrics) console.log('  ' + m.padEnd(22) + dists.map((d) => String(summary[d][k][m]).padStart(16)).join(''));
}
