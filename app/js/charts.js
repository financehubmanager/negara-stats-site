// Hand-rolled SVG charts for NEGARA. No chart library: the site's first load
// stays small and every chart is crisp when the screenshots are shrunk.
// Palette v2 "Meridian Atlas": teal data, vermilion accent, gold, blue.
import { fmtCompact } from './format.js';

const PALETTE = ['#0F766E', '#E8490F', '#E9A319', '#1D4ED8', '#7C3AED', '#0E7490'];

// Escape text that goes into an SVG attribute or element.
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function niceTicks(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const stepRaw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(stepRaw)));
  const norm = stepRaw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks = [];
  for (let v = start; v <= max + step * 0.5; v += step) ticks.push(v);
  return ticks;
}

// One or more series: [{ label, color?, points: [{ year, value }] }].
// Null values break the line (a gap), never invent a point.
export function lineChart(seriesList, { width = 760, height = 300, yLabel = '' } = {}) {
  const padL = 64;
  const padR = 16;
  const padT = 14;
  const padB = 30;
  const iw = width - padL - padR;
  const ih = height - padT - padB;
  const allYears = [];
  let min = Infinity;
  let max = -Infinity;
  for (const s of seriesList) {
    for (const p of s.points) {
      if (p.value === null || p.value === undefined) continue;
      allYears.push(p.year);
      if (p.value < min) min = p.value;
      if (p.value > max) max = p.value;
    }
  }
  if (allYears.length === 0) {
    return `<svg viewBox="0 0 ${width} ${height}" class="chart" role="img" aria-label="No data available"><text x="${width / 2}" y="${height / 2}" text-anchor="middle" class="chart-empty">No data published for this indicator</text></svg>`;
  }
  const y0 = Math.min(...allYears);
  const y1 = Math.max(...allYears);
  const pad = (max - min) * 0.12 || 1;
  min -= pad;
  max += pad;
  const x = (year) => padL + ((year - y0) / Math.max(1, y1 - y0)) * iw;
  const y = (v) => padT + (1 - (v - min) / (max - min)) * ih;
  const ticks = niceTicks(min, max);
  let out = `<svg viewBox="0 0 ${width} ${height}" class="chart" role="img" aria-label="Trend chart${yLabel ? `, ${esc(yLabel)}` : ''}">`;
  for (const t of ticks) {
    out += `<line x1="${padL}" y1="${y(t)}" x2="${width - padR}" y2="${y(t)}" class="grid"/>`;
    out += `<text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" class="axis">${esc(fmtCompact(t))}</text>`;
  }
  for (let yr = y0; yr <= y1; yr += 1) {
    out += `<text x="${x(yr)}" y="${height - 8}" text-anchor="middle" class="axis">${yr}</text>`;
  }
  const lastLabels = [];
  seriesList.forEach((s, si) => {
    const color = s.color || PALETTE[si % PALETTE.length];
    const pts = s.points.filter((p) => p.value !== null && p.value !== undefined);
    // Area fill under the first (single-series) line only.
    if (seriesList.length === 1 && pts.length > 1) {
      const area = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
      out += `<path d="${area} L${x(pts[pts.length - 1].year).toFixed(1)},${padT + ih} L${x(pts[0].year).toFixed(1)},${padT + ih} Z" fill="${color}" fill-opacity="0.08"/>`;
    }
    let d = '';
    let lastYear = null;
    for (const p of s.points) {
      if (p.value === null || p.value === undefined) { lastYear = null; continue; }
      d += `${lastYear === null ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p.value).toFixed(1)} `;
      lastYear = p.year;
    }
    out += `<path d="${d.trim()}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const p of pts) {
      out += `<circle cx="${x(p.year).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.2" fill="#fff" stroke="${color}" stroke-width="2"/>`;
    }
    const last = pts[pts.length - 1];
    if (last) {
      lastLabels.push({
        x: Math.min(x(last.year) + 8, width - padR - 70),
        y: Math.max(y(last.value) - 8, padT + 10),
        text: fmtCompact(last.value),
        color,
      });
    }
  });
  // Last-value labels share one x when the series end in the same year, so
  // spread them apart vertically when two would overlap (compare view: the
  // Japan and Indonesia labels sat on each other at short chart heights).
  lastLabels.sort((a, b) => a.y - b.y);
  for (let i = 1; i < lastLabels.length; i += 1) {
    if (lastLabels[i].y - lastLabels[i - 1].y < 14) lastLabels[i].y = lastLabels[i - 1].y + 14;
  }
  for (const l of lastLabels) {
    out += `<text x="${l.x}" y="${l.y}" class="chart-last" fill="${l.color}">${esc(l.text)}</text>`;
  }
  out += '</svg>';
  return out;
}

// Horizontal bars: [{ label, value, display?, color? }]. Pure HTML so the
// text stays selectable and razor sharp in screenshots.
export function hbarList(items, { max = null } = {}) {
  const top = max ?? Math.max(...items.map((i) => (i.value ?? 0)), 0);
  return items.map((it, i) => {
    const pct = top > 0 && it.value !== null && it.value !== undefined ? (it.value / top) * 100 : 0;
    const color = it.color || PALETTE[i % PALETTE.length];
    return `<div class="hbar-row">
      <span class="hbar-rank">${i + 1}</span>
      <span class="hbar-label">${esc(it.label)}</span>
      <span class="hbar-track"><span class="hbar-fill" style="width:${pct.toFixed(1)}%;background:${color}"></span></span>
      <span class="hbar-value">${esc(it.display ?? (it.value === null || it.value === undefined ? '—' : fmtCompact(it.value)))}</span>
    </div>`;
  }).join('');
}

// Grouped vertical bars for the compare view (latest year, up to 4 countries).
export function groupedBars(groups, { width = 760, height = 320, yLabel = '' } = {}) {
  // groups: [{ label, values: [v|null, ...] }], one bar per country per group.
  const padL = 64;
  const padR = 16;
  const padT = 14;
  const padB = 34;
  const iw = width - padL - padR;
  const ih = height - padT - padB;
  let max = 0;
  for (const g of groups) for (const v of g.values) if (v !== null && v !== undefined && v > max) max = v;
  if (max === 0) {
    return `<svg viewBox="0 0 ${width} ${height}" class="chart" role="img" aria-label="No data available"><text x="${width / 2}" y="${height / 2}" text-anchor="middle" class="chart-empty">No data published for this indicator</text></svg>`;
  }
  const ticks = niceTicks(0, max);
  const y = (v) => padT + (1 - v / (ticks[ticks.length - 1] || max)) * ih;
  const nCountries = groups[0] ? groups[0].values.length : 0;
  const slot = iw / groups.length;
  const barW = Math.min(34, (slot * 0.7) / Math.max(1, nCountries));
  let out = `<svg viewBox="0 0 ${width} ${height}" class="chart" role="img" aria-label="Comparison chart${yLabel ? `, ${esc(yLabel)}` : ''}">`;
  for (const t of ticks) {
    out += `<line x1="${padL}" y1="${y(t)}" x2="${width - padR}" y2="${y(t)}" class="grid"/>`;
    out += `<text x="${padL - 8}" y="${y(t) + 4}" text-anchor="end" class="axis">${esc(fmtCompact(t))}</text>`;
  }
  groups.forEach((g, gi) => {
    const cx = padL + slot * gi + slot / 2;
    g.values.forEach((v, ci) => {
      if (v === null || v === undefined) return;
      const bw = barW;
      const bx = cx + (ci - (nCountries - 1) / 2) * (bw + 3) - bw / 2;
      // One bar per group: colour by group (country). Several per group:
      // colour by position inside the group, as the legend expects.
      const color = g.color || PALETTE[(nCountries === 1 ? gi : ci) % PALETTE.length];
      out += `<rect x="${bx.toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(padT + ih - y(v)).toFixed(1)}" rx="3" fill="${color}"/>`;
      out += `<text x="${(bx + bw / 2).toFixed(1)}" y="${(y(v) - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${esc(fmtCompact(v))}</text>`;
    });
    out += `<text x="${cx.toFixed(1)}" y="${height - 10}" text-anchor="middle" class="axis">${esc(g.label)}</text>`;
  });
  out += '</svg>';
  return out;
}
