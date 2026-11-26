// Headless load + interaction check for NEGARA. Starts serve.ts, opens the
// site in Chromium, fails loudly on console/page errors, a blank page, or a
// route that renders nothing — then drives the controls (search, indicator
// selector, country tabs, compare pickers, rankings year) and asserts the
// page actually changes. Usage: node scripts/check.mjs [--port 8092]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { access, readFile } from 'node:fs/promises';

// playwright-core lives in the sibling project's scripts/node_modules on
// this machine (dev tooling only; nothing under app/ depends on it).
const require = createRequire('/home/hatch/workspace/cakrawala-flight-game/scripts/node_modules/playwright-core/index.js');
const { chromium } = require('playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8092 : Number(args[portIndex + 1]);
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
  if (!(await waitForServer())) {
    failures.push('serve.ts did not answer');
    throw new Error('no server');
  }
  const executablePath = await findChrome();
  const browser = await chromium.launch({
    executablePath,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (!req.url().endsWith('/favicon.ico')) errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`);
  });

  async function state() {
    return page.evaluate(() => window.__site?.state?.() ?? null);
  }
  async function waitRendered() {
    await page.waitForFunction(() => {
      const s = window.__site?.state?.();
      return s && s.loaded && s.rendered > 500;
    }, { timeout: 30000 });
  }

  // Home: boots, renders, shows real figures.
  await page.goto(`${base}/`, { waitUntil: 'load', timeout: 30000 });
  await waitRendered();
  let s = await state();
  console.log('HOME', JSON.stringify(s));
  if (!s.loaded) failures.push('home did not load data');
  if (s.countries !== 30) failures.push(`expected 30 countries, got ${s.countries}`);
  const homeText = await page.evaluate(() => document.getElementById("view").textContent);
  for (const needle of ['Every country, in numbers', 'Indonesia', 'United States', 'Top 10', 'World Bank']) {
    if (!homeText.includes(needle)) failures.push(`home missing "${needle}"`);
  }

  // Search: typing filters to Indonesia and opens it on Enter.
  await page.fill('#site-search', 'indon');
  await sleep(400);
  const searchVisible = await page.evaluate(() => document.querySelectorAll('#search-results .search-item').length);
  console.log('SEARCH matches:', searchVisible);
  if (searchVisible < 1) failures.push('search found no match for "indon"');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__site?.state?.().route === 'country/IDN', { timeout: 15000 });
  s = await state();
  console.log('AFTER SEARCH', JSON.stringify(s));
  if (s.route !== 'country/IDN') failures.push(`search Enter led to route ${s.route}, expected country/IDN`);

  // Country page: tabs switch the chart heading.
  const tabBefore = await page.evaluate(() => document.querySelector('.card h2')?.textContent);
  await page.click('[data-tab="life"]');
  await sleep(600);
  const tabAfter = await page.evaluate(() => [...document.querySelectorAll('.card h2')].map((h) => h.textContent).join(' | '));
  console.log('TAB', tabBefore, '->', tabAfter);
  if (!tabAfter.includes('Life expectancy')) failures.push('life-expectancy tab did not switch the chart');
  const countryText = await page.evaluate(() => document.getElementById("view").textContent);
  for (const needle of ['Indonesia', 'GDP', 'Life expectancy', '10-year change']) {
    if (!countryText.includes(needle)) failures.push(`country page missing "${needle}"`);
  }

  // Compare: changing a picker re-renders the legend.
  await page.goto(`${base}/#/compare?c=IDN,USA,CHN,JPN&i=gdp`, { waitUntil: 'load', timeout: 30000 });
  await waitRendered();
  const legendBefore = await page.evaluate(() => document.querySelector('.legend')?.innerText);
  await page.selectOption('.compare-country[data-slot="1"]', 'DEU');
  await page.waitForFunction(() => document.querySelector('.legend')?.innerText.includes('Germany'), { timeout: 15000 });
  const legendAfter = await page.evaluate(() => document.querySelector('.legend')?.innerText);
  console.log('COMPARE legend:', legendBefore?.replace(/\n/g, ' '), '->', legendAfter?.replace(/\n/g, ' '));
  if (!legendAfter.includes('Germany') || legendAfter.includes('United States')) {
    failures.push('compare picker change did not update the legend');
  }

  // Rankings: year selector re-ranks (2020 leader differs from 2023 for GDP? assert the table re-renders).
  await page.goto(`${base}/#/rankings?i=gdp&y=2023`, { waitUntil: 'load', timeout: 30000 });
  await waitRendered();
  const rows2023 = await page.evaluate(() => document.querySelectorAll('.rank-table tbody tr').length);
  await page.selectOption('#rank-year', '2014');
  await page.waitForFunction(() => {
    const first = document.querySelector('.rank-table tbody tr td:nth-child(3)')?.innerText || '';
    return first.includes('17.61');
  }, { timeout: 15000 });
  const rows2014 = await page.evaluate(() => document.querySelectorAll('.rank-table tbody tr').length);
  const first2014 = await page.evaluate(() => document.querySelector('.rank-table tbody tr td:nth-child(3)')?.innerText);
  console.log('RANKINGS rows:', rows2023, '->', rows2014, '| first 2014 value:', first2014);
  if (rows2023 !== 30 || rows2014 !== 30) failures.push(`rankings rows ${rows2023}/${rows2014}, expected 30/30`);
  if (!first2014 || first2014.includes('27.81')) failures.push('rankings year change did not re-rank (still showing 2023 values)');

  // Shot modes must all boot without errors.
  for (const shot of ['cover', 'country', 'compare', 'phone']) {
    await page.goto(`${base}/?shot=${shot}`, { waitUntil: 'load', timeout: 30000 });
    await waitRendered();
    const shotState = await state();
    console.log(`SHOT ${shot}`, JSON.stringify(shotState));
    if (!shotState || !shotState.loaded) failures.push(`shot ${shot} did not load`);
  }
  if (errors.length > 0) failures.push(...errors);
  await browser.close();
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error(`\nCHECK FAILED (${failures.length}):`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('\nCHECK PASSED');
