// Number formatting for NEGARA: every figure the site shows goes through
// here, so a big value reads the same in a card, a chart and a table.
export function fmtInt(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return Math.round(v).toLocaleString('en-US');
}

// Short form for hero numbers and chart labels: 1,371,000,000,000 -> $1.37T.
export function fmtCompact(v, prefix = '') {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  const abs = Math.abs(v);
  if (abs >= 1e12) return `${prefix}${(v / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${prefix}${(v / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${prefix}${(v / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${prefix}${(v / 1e3).toFixed(1)}K`;
  return `${prefix}${v}`;
}

// Money: $27.81T for GDP, $86,380 for GDP per capita.
export function fmtMoney(v, big = true) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (big) return fmtCompact(v, '$');
  return `$${Math.round(v).toLocaleString('en-US')}`;
}

export function fmtPct(v, decimals = 1) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return `${v.toFixed(decimals)}%`;
}

export function fmtYears(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return `${v.toFixed(1)} yrs`;
}

export function fmtPlain(v, decimals = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return v.toFixed(decimals);
}

// Percent change between the first and last non-null values of a series.
// Returns null when there is nothing to compare.
export function changePct(series) {
  const pts = series.filter((p) => p.value !== null && p.value !== undefined);
  if (pts.length < 2) return null;
  const first = pts[0].value;
  const last = pts[pts.length - 1].value;
  if (first === 0) return null;
  return ((last - first) / Math.abs(first)) * 100;
}

export function fmtChange(pct) {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return '—';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}
