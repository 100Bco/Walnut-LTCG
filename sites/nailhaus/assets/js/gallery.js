// Nailhaus lookbook filters: style (segmented radios) and season (select)
(() => {
  const grid = document.querySelector('[data-looks]');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.look')];
  const countEl = document.querySelector('[data-count-shown]');
  const emptyEl = document.querySelector('[data-empty]');
  const seasonSel = document.querySelector('select[name="f-season"]');
  const params = new URLSearchParams(location.search);
  if (params.get('style')) {
    const r = document.querySelector(`input[name="f-style"][value="${CSS.escape(params.get('style'))}"]`);
    if (r) r.checked = true;
  }
  function apply() {
    const style = document.querySelector('input[name="f-style"]:checked').value;
    const season = seasonSel.value;
    let n = 0;
    cards.forEach((c) => {
      const okStyle = style === 'All' || c.dataset.style === style;
      const okSeason = season === 'Any season' || c.dataset.season === season || c.dataset.season === 'All year';
      c.hidden = !(okStyle && okSeason);
      if (!c.hidden) n++;
    });
    countEl.textContent = n;
    emptyEl.hidden = n > 0;
  }
  document.querySelector('.filters').addEventListener('change', apply);
  apply();
})();
