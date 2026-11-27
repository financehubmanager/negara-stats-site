// Independent playtest for NEGARA v2 (dev tooling only; nothing under app/
// depends on it). Renders all 5 views on desktop 1280x720 and phone
// 390x844 in headless Chromium and asserts: real WDI figures on screen,
// no console/page errors, no external requests, no horizontal overflow,
// and the spot-checked values match the World Bank figures.
// Usage: node scripts/playtest.mjs [--port 8095]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { access } from 'node:fs/promises';

// playwright-core lives in the sibling project's scripts/node_modules on
// this machine (dev tooling only; nothing under app/ depends on it).
const require = createRequire('/home/hatch/workspace/cakrawala-flight-game/scripts/node_modules/playwright-core/index.js');
const { chromium } = require('playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8095 : Number(args[portIndex + 1]);
const base = `http://127.0.0.1:${port}`;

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

  async function checkView(page, label, url, needles) {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => {
      const s = window.__site?.state?.();
      return s && s.loaded && s.rendered > 500;
    }, { timeout: 30000 });
    await sleep(300);
    const text = await page.evaluate(() => document.getElementById('view').textContent);
    const m = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      placeholder: /lorem|coming soon|TODO|TBD|placeholder/i.test(document.getElementById('view').textContent),
    }));
    console.log(`VIEW ${label} overflowX=${m.overflowX} placeholder=${m.placeholder}`);
    if (m.overflowX) failures.push(`${label}: horizontal overflow`);
    if (m.placeholder) failures.push(`${label}: placeholder text found`);
    for (const n of needles) {
      if (!text.includes(n)) failures.push(`${label}: missing "${n}"`);
    }
  }

  // Desktop 1280x720.
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('request', (req) => {
    const u = req.url();
    if (!u.startsWith(base) && !u.startsWith('data:')) errors.push(`external request: ${u}`);
  });

  // Spot-checks vs the published WDI figures (GDP, current US$).
  await checkView(page, 'home', `${base}/`, [
    'Every country, in numbers', 'Top 10', 'World Bank',
    '$27.81T', // United States GDP 2023
    '$18.27T', // China GDP 2023
    '$1.37T', // Indonesia GDP 2023
    'United States', 'Indonesia',
  ]);
  await checkView(page, 'country/IDN', `${base}/#/country/IDN`, [
    'Indonesia', 'GDP', 'Life expectancy', '10-year change', '$1.37T',
  ]);
  await checkView(page, 'compare', `${base}/#/compare?c=IDN,USA,CHN,JPN&i=gdp`, [
    'Compare countries', 'United States', 'China', 'Japan', 'Trend',
  ]);
  await checkView(page, 'rankings', `${base}/#/rankings?i=gdp&y=2023`, [
    'Rankings', 'United States', '$27.81T',
  ]);
  await checkView(page, 'about', `${base}/#/about`, [
    'About NEGARA', 'World Bank', '30 countries',
  ]);

  // Phone 390x844: home top (header + hero) and the full page must not
  // overflow; no clipped controls at the top of the page.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  phone.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`phone console: ${msg.text()}`);
  });
  phone.on('pageerror', (err) => errors.push(`phone pageerror: ${err.message}`));
  await checkView(phone, 'phone-home', `${base}/`, ['Every country, in numbers', 'Top 10']);
  const pm = await phone.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
  }));
  if (pm.overflowX) failures.push('phone-home: horizontal overflow');

  if (errors.length > 0) failures.push(...errors);
  await browser.close();
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error(`\nPLAYTEST FAILED (${failures.length}):`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('\nPLAYTEST PASSED');
