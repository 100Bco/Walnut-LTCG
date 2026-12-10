// Nailhaus booking flow (demo): service + add-ons, artist, day and time, details. Nothing is sent.
(() => {
  const form = document.querySelector('[data-book]');
  if (!form) return;
  const D = JSON.parse(document.getElementById('book-data').textContent);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => `$${n}`;
  const allItems = D.services.flatMap((s) => s.items.map((i) => ({ ...i, cat: s.slug })));

  const st = { cat: D.services[0].slug, service: null, addons: new Set(), artist: 'any', day: null, time: null, note: '' };

  // Read the incoming look: ?service= ?look= ?color=&finish=&shape= ?artist=, or the Color Studio session
  const qs = new URLSearchParams(location.search);
  let look = qs.toString() ? qs : null;
  if (!look || (!look.get('service') && !look.get('look') && !look.get('color') && !look.get('artist'))) {
    try { const saved = sessionStorage.getItem('nh-look'); if (saved) look = new URLSearchParams(saved); } catch (e) { /* ignore */ }
  }
  const extraMap = { 'French Tip': 'french', Chrome: 'chrome', 'Editorial Art': 'editorial', 'Accent Art': 'art' };
  if (look) {
    const sv = look.get('service');
    if (sv && allItems.find((i) => i.id === sv)) st.service = sv;
    const lk = D.looks.find((l) => l.slug === look.get('look'));
    if (lk) {
      const [base, ...extras] = lk.service.split(' + ');
      const it = allItems.find((i) => i.name === base);
      if (it) st.service = it.id;
      extras.forEach((x) => extraMap[x] && st.addons.add(extraMap[x]));
      st.note = `Inspiration: ${lk.name}. Your artist will confirm the design at the start of the visit.`;
    }
    const col = D.palette.find((c) => c.id === look.get('color'));
    if (col) {
      if (!st.service) st.service = 'gel-manicure';
      const fin = D.finishes.find((f) => f.id === look.get('finish'));
      const sh = D.shapes.find((s) => s.id === look.get('shape'));
      if (fin && fin.id === 'chrome') st.addons.add('chrome');
      st.note = `From the Color Studio: ${col.name}${fin ? ', ' + fin.name.toLowerCase() : ''}${sh ? ', ' + sh.name.toLowerCase() + ' shape' : ''}.`;
    }
    const ar = look.get('artist');
    if (ar && D.artists.find((a) => a.id === ar)) st.artist = ar;
  }
  if (st.service) st.cat = allItems.find((i) => i.id === st.service).cat;

  // Step 1: tabs + options
  const tabs = $('[data-svc-tabs]');
  tabs.innerHTML = `<fieldset class="seg" aria-label="Service category">${D.services.map((s) => `<label><input type="radio" name="cat" value="${s.slug}"${s.slug === st.cat ? ' checked' : ''}><span>${s.name}</span></label>`).join('')}</fieldset>`;
  const optsEl = $('[data-svc-options]');
  function renderOptions() {
    const cat = D.services.find((s) => s.slug === st.cat);
    optsEl.innerHTML = `<div role="radiogroup" aria-label="${cat.name} services" class="svc-options">${cat.items.map((i) => `
      <label class="opt-card"><input type="radio" name="service" value="${i.id}"${st.service === i.id ? ' checked' : ''}>
        <strong>${i.name}</strong><span class="oc-price">${money(i.price)}</span>
        <span class="oc-desc">${i.mins} min. ${i.desc}</span></label>`).join('')}</div>`;
  }
  renderOptions();
  tabs.addEventListener('change', (e) => { st.cat = e.target.value; renderOptions(); });
  optsEl.addEventListener('change', (e) => { st.service = e.target.value; summary(); clearErr(); });

  $('[data-addons]').innerHTML = D.addons.map((a) => `
    <label class="opt-card"><input type="checkbox" name="addon" value="${a.id}"${st.addons.has(a.id) ? ' checked' : ''}>
      <strong>${a.name}</strong><span class="oc-price">+${money(a.price)}</span></label>`).join('');
  $('[data-addons]').addEventListener('change', (e) => { e.target.checked ? st.addons.add(e.target.value) : st.addons.delete(e.target.value); summary(); });
  if (st.note) { const n = $('[data-inspo]'); n.textContent = st.note; n.hidden = false; }

  // Step 2: artists
  $('[data-artists]').innerHTML = D.artists.map((a) => `
    <label class="opt-card"><input type="radio" name="artist" value="${a.id}"${st.artist === a.id ? ' checked' : ''}>
      <strong>${a.name}</strong><span class="oc-price">${a.id === 'any' ? 'Soonest' : ''}</span>
      <span class="oc-desc">${a.role}</span></label>`).join('');
  $('[data-artists]').addEventListener('change', (e) => { st.artist = e.target.value; summary(); });

  // Step 3: days and times (demo availability, deterministic per day)
  const hoursByDay = { 0: [11, 17], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [9, 19] };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, k) => { const d = new Date(today); d.setDate(d.getDate() + k + 1); return d; });
  const fmtDay = (d) => d.toLocaleDateString('en-US', { weekday: 'short' });
  const daysEl = $('[data-days]');
  daysEl.innerHTML = days.map((d, k) => {
    const open = !!hoursByDay[d.getDay()];
    return `<button type="button" class="day" role="radio" aria-checked="false" data-k="${k}"${open ? '' : ' disabled'} aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}${open ? '' : ', closed'}"><small>${fmtDay(d)}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-US', { month: 'short' })}</small></button>`;
  }).join('');
  const timesEl = $('[data-times]');
  function renderTimes() {
    if (st.day === null) { timesEl.innerHTML = '<p class="fine">Choose a day to see open times.</p>'; return; }
    const d = days[st.day];
    const [o, c] = hoursByDay[d.getDay()];
    const slots = [];
    for (let h = o; h < c - 1 + 0.01; h += 0.5) slots.push(h);
    timesEl.innerHTML = slots.map((h, k) => {
      const busy = ((d.getDate() * 7 + k * 3) % 5) === 0;
      const label = `${((Math.floor(h) + 11) % 12) + 1}:${h % 1 ? '30' : '00'} ${h < 12 ? 'am' : 'pm'}`;
      return `<button type="button" class="slot" role="radio" aria-checked="${st.time === label}" data-t="${label}"${busy ? ' disabled aria-label="' + label + ', booked"' : ''}>${label}</button>`;
    }).join('');
  }
  renderTimes();
  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('.day'); if (!b || b.disabled) return;
    st.day = +b.dataset.k; st.time = null;
    $$('.day', daysEl).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    renderTimes(); summary(); clearErr();
  });
  timesEl.addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    st.time = b.dataset.t;
    $$('.slot', timesEl).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    summary(); clearErr();
  });

  // Summary
  function summary() {
    const it = allItems.find((i) => i.id === st.service);
    const ads = D.addons.filter((a) => st.addons.has(a.id));
    const total = (it ? it.price : 0) + ads.reduce((s, a) => s + a.price, 0);
    const mins = (it ? it.mins : 0) + ads.reduce((s, a) => s + a.mins, 0);
    $('[data-sum-service]').textContent = it ? `${it.name}, ${money(it.price)}` : 'Not selected';
    $('[data-sum-addons]').textContent = ads.length ? ads.map((a) => a.name).join(', ') : 'None';
    $('[data-sum-artist]').textContent = D.artists.find((a) => a.id === st.artist).name;
    $('[data-sum-when]').textContent = st.day !== null && st.time ? `${days[st.day].toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${st.time}` : 'Not selected';
    $('[data-sum-total]').textContent = money(total);
    $('[data-sum-mins]').textContent = `About ${mins} min`;
  }
  summary();

  // Stepper
  let step = 1;
  const errEl = $('[data-error]');
  const clearErr = () => { errEl.textContent = ''; };
  const back = $('[data-back]'), next = $('[data-next]');
  function show(n, quiet) {
    step = n;
    $$('fieldset[data-step]', form).forEach((f) => (f.hidden = +f.dataset.step !== n));
    $$('[data-prog]').forEach((li) => {
      const k = +li.dataset.prog;
      li.classList.toggle('done', k < n);
      if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    back.hidden = n === 1;
    next.textContent = n === 4 ? 'Confirm booking' : 'Continue';
    clearErr();
    const lg = $(`fieldset[data-step="${n}"] legend`, form);
    if (!quiet) { lg?.setAttribute('tabindex', '-1'); lg?.focus({ preventScroll: true }); }
    const top = form.getBoundingClientRect().top + scrollY - 140;
    if (scrollY > top) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function valid() {
    if (step === 1 && !st.service) return 'Choose a service to continue.';
    if (step === 3 && (st.day === null || !st.time)) return 'Pick a day and a time to continue.';
    if (step === 4) {
      const f4 = $('fieldset[data-step="4"]', form);
      const bad = [...f4.querySelectorAll('input[required], textarea[required]')].find((i) => !i.checkValidity());
      if (bad) { bad.reportValidity(); return 'Please complete the required fields.'; }
    }
    return '';
  }
  next.addEventListener('click', () => {
    const msg = valid();
    if (msg) { errEl.textContent = msg; return; }
    if (step < 4) return show(step + 1);
    form.hidden = true;
    $('.book-progress').hidden = true;
    const done = $('[data-done]');
    const it = allItems.find((i) => i.id === st.service);
    $('[data-done-summary]').textContent = `${it.name} with ${D.artists.find((a) => a.id === st.artist).name.replace('First available', 'the first available artist')} on ${$('[data-sum-when]').textContent}. Estimated total ${$('[data-sum-total]').textContent}.`;
    done.hidden = false; done.focus();
    try { sessionStorage.removeItem('nh-look'); } catch (e) { /* ignore */ }
  });
  back.addEventListener('click', () => show(step - 1));
  show(1, true);
})();
