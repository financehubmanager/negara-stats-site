// Screenshot loop for NEGARA v2: the same 4 deterministic shots every round,
// 1280x720 JPEG (phone shot 390x844), so the critic loop compares like with
// like. v2 adds fold measurements (the cover's explorer card and the compare
// trend chart must end above the 720px fold) and scrolls the phone shot to
// the explorer card so its selector and content are fully in frame.
// Usage: node scripts/shoot.mjs [--port 8094] [--out screenshots]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { access, readFile, stat } from 'node:fs/promises';

// playwright-core lives in the sibling project's scripts/node_modules on
// this machine (dev tooling only; nothing under app/ depends on it).
const require = createRequire('/home/hatch/workspace/cakrawala-flight-game/scripts/node_modules/playwright-core/index.js');
const { chromium } = require('playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8094 : Number(args[portIndex + 1]);
const outIndex = args.indexOf('--out');
const outDir = outIndex === -1 ? join(root, 'screenshots') : args[outIndex + 1];
const base = `http://127.0.0.1:${port}`;
const shots = JSON.parse(await readFile(join(root, 'shots.json'), 'utf8'));

async function findChrome() {
  const home = process.env.HOME;
  const candidates = [
    `${home}/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome`,
    `${home}/.cache/ms-playwright/chromium_headless_shell-1254/chrome-linux/headless_shell`,
  ];
  for (const c of candidates) {
    try { await access(c); return c; } catch { /* next */ }
  }
  return undefined;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(`${base}/index.html`);
      if (res.ok) return true;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  return false;
}

const server = spawn('node', ['serve.ts', '--port', String(port)], { cwd: root, stdio: 'ignore' });
const failures = [];
try {
  if (!(await waitForServer())) throw new Error('serve.ts did not answer');
  const executablePath = await findChrome();
  const browser = await chromium.launch({
    executablePath,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  for (const shot of shots) {
    const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
    page.on('console', (msg) => {
      if (msg.type() === 'error') failures.push(`${shot.name} console: ${msg.text()}`);
    });
    page.on('pageerror', (err) => failures.push(`${shot.name} pageerror: ${err.message}`));
    page.on('request', (req) => {
      const u = req.url();
      if (!u.startsWith(base) && !u.startsWith('data:')) failures.push(`${shot.name} external request: ${u}`);
    });
    await page.goto(`${base}/${shot.query}`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => {
      const s = window.__site?.state?.();
      return s && s.loaded && s.rendered > 500;
    }, { timeout: 30000 });
    await sleep(400);

    if (shot.name === '1-cover.jpg') {
      const m = await page.evaluate(() => {
        const ex = document.querySelector('.explorer');
        const r = ex.getBoundingClientRect();
        return {
          heroBottom: Math.round(document.querySelector('.hero').getBoundingClientRect().bottom),
          explorerTop: Math.round(r.top),
          explorerBottom: Math.round(r.bottom),
          hbarRows: document.querySelectorAll('.explorer .hbar-row').length,
          charts: document.querySelectorAll('.explorer .chart').length,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      console.log('MEASURE cover', JSON.stringify(m));
      if (m.explorerBottom > 720) failures.push(`cover: explorer card bottom ${m.explorerBottom} > 720`);
      if (m.hbarRows !== 10) failures.push(`cover: ${m.hbarRows} Top-10 rows, expected 10`);
      if (m.charts < 2) failures.push(`cover: ${m.charts} charts in explorer, expected >= 2`);
      if (m.overflowX) failures.push('cover: horizontal overflow');
    }

    if (shot.name === '2-country.jpg') {
      const m = await page.evaluate(() => {
        const chart = document.querySelector('.card .chart');
        const tabs = document.querySelector('.tabs');
        return {
          trendBottom: chart ? Math.round(chart.getBoundingClientRect().bottom) : null,
          trendTop: chart ? Math.round(chart.getBoundingClientRect().top) : null,
          tabsBottom: tabs ? Math.round(tabs.getBoundingClientRect().bottom) : null,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      console.log('MEASURE country', JSON.stringify(m));
      if (m.trendBottom !== null && m.trendBottom > 720) failures.push(`country: trend chart bottom ${m.trendBottom} > 720`);
      if (m.trendTop !== null && m.trendTop > 720) failures.push('country: trend chart starts below the fold');
      if (m.overflowX) failures.push('country: horizontal overflow');
    }

    if (shot.name === '3-compare.jpg') {
      const m = await page.evaluate(() => {
        const charts = [...document.querySelectorAll('.card .chart')];
        const last = charts[charts.length - 1];
        return {
          charts: charts.length,
          trendBottom: last ? Math.round(last.getBoundingClientRect().bottom) : null,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      console.log('MEASURE compare', JSON.stringify(m));
      if (m.trendBottom !== null && m.trendBottom > 720) failures.push(`compare: trend chart bottom ${m.trendBottom} > 720`);
      if (m.charts < 2) failures.push(`compare: ${m.charts} charts, expected >= 2`);
      if (m.overflowX) failures.push('compare: horizontal overflow');
    }

    if (shot.name === '4-phone.jpg') {
      await page.evaluate(() => {
        document.querySelector('.explorer').scrollIntoView();
        window.scrollBy(0, -6);
      });
      await sleep(300);
      const m = await page.evaluate(() => {
        const r = document.querySelector('.explorer').getBoundingClientRect();
        const sr = document.querySelector('#explorer-indicator').getBoundingClientRect();
        return {
          explorerTop: Math.round(r.top),
          explorerBottom: Math.round(r.bottom),
          selectorTop: Math.round(sr.top),
          selectorBottom: Math.round(sr.bottom),
          hbarRows: document.querySelectorAll('.explorer .hbar-row').length,
          charts: document.querySelectorAll('.explorer .chart').length,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      console.log('MEASURE phone', JSON.stringify(m));
      if (m.explorerTop < 0 || m.explorerBottom > 844) failures.push(`phone: explorer card ${m.explorerTop}..${m.explorerBottom} not fully in 844px frame`);
      if (m.selectorTop < 0 || m.selectorBottom > 844) failures.push('phone: indicator selector clipped');
      if (m.hbarRows !== 10) failures.push(`phone: ${m.hbarRows} Top-10 rows, expected 10`);
      if (m.charts < 2) failures.push(`phone: ${m.charts} charts in explorer, expected >= 2`);
      if (m.overflowX) failures.push('phone: horizontal overflow');
    }

    await page.screenshot({ path: join(outDir, shot.name), type: 'jpeg', quality: 80 });
    const st = await stat(join(outDir, shot.name));
    console.log(shot.name, `${shot.width}x${shot.height}`, `${(st.size / 1024).toFixed(0)} KiB`);
    if (st.size > 262144) failures.push(`${shot.name} is ${st.size} bytes, over the 256 KiB cap`);
    await page.close();
  }
  await browser.close();
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error(`\nSHOOT FAILED (${failures.length}):`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('\nSHOOT PASSED');
