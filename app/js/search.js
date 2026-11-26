// Live country search for NEGARA: filter-as-you-type over names, ISO codes
// and regions; Enter opens the first match; Escape clears.
export function attachSearch(input, resultsBox, data, onPick) {
  if (!input || !resultsBox) return;
  let active = -1;
  let matches = [];

  function close() {
    resultsBox.innerHTML = '';
    resultsBox.classList.remove('open');
    active = -1;
  }

  function render() {
    if (matches.length === 0) { close(); return; }
    resultsBox.innerHTML = matches.map((c, i) => (
      `<button type="button" class="search-item${i === active ? ' active' : ''}" data-code="${c.code}" role="option" aria-selected="${i === active}">
        <span class="search-code">${c.code}</span>
        <span class="search-name">${c.name}</span>
        <span class="search-region">${c.region}</span>
      </button>`
    )).join('');
    resultsBox.classList.add('open');
  }

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length === 0) { matches = []; close(); return; }
    matches = data.countries.filter((c) => (
      c.name.toLowerCase().includes(q)
      || c.code.toLowerCase().includes(q)
      || c.region.toLowerCase().includes(q)
    )).slice(0, 8);
    active = matches.length ? 0 : -1;
    render();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && matches.length) { e.preventDefault(); active = Math.min(active + 1, matches.length - 1); render(); }
    else if (e.key === 'ArrowUp' && matches.length) { e.preventDefault(); active = Math.max(active - 1, 0); render(); }
    else if (e.key === 'Enter' && matches.length && active >= 0) { e.preventDefault(); onPick(matches[active].code); close(); input.value = ''; input.blur(); }
    else if (e.key === 'Escape') { close(); input.blur(); }
  });

  resultsBox.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-code]');
    if (!btn) return;
    onPick(btn.dataset.code);
    close();
    input.value = '';
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) close();
  });
}
