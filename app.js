(() => {
  'use strict';

  const STORE_STATE = 'tonepanel.state.v1';
  const STORE_USER = 'tonepanel.user.v1';

  const KNOBS = {
    gain:    { label: 'GAIN',    group: 'amp',    style: 'amp' },
    volume:  { label: 'VOLUME',  group: 'amp',    style: 'amp' },
    treble:  { label: 'TREBLE',  group: 'amp',    style: 'amp' },
    mid:     { label: 'MID',     group: 'amp',    style: 'amp' },
    bass:    { label: 'BASS',    group: 'amp',    style: 'amp' },
    gVolume: { label: 'VOLUME',  group: 'guitar', style: 'guitar', sub: '' },
    tone1:   { label: 'TONE',    group: 'guitar', style: 'guitar', sub: 'Hals' },
    tone2:   { label: 'TONE',    group: 'guitar', style: 'guitar', sub: 'Mitte' }
  };

  const POSITIONS = {
    5: { name: 'Hals',        pu: ['neck'] },
    4: { name: 'Hals + Mitte', pu: ['neck', 'middle'] },
    3: { name: 'Mitte',       pu: ['middle'] },
    2: { name: 'Mitte + Steg', pu: ['middle', 'bridge'] },
    1: { name: 'Steg',        pu: ['bridge'] }
  };

  const STEP = 0.5;
  const PX_PER_UNIT = 14;

  // ---------- State ----------
  const defaultState = () => ({
    guitar: { ...FACTORY_PRESETS[0].guitar },
    amp: { ...FACTORY_PRESETS[0].amp },
    power: true,
    presetId: FACTORY_PRESETS[0].id
  });

  const load = (key, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
    catch { return fallback; }
  };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

  let state = Object.assign(defaultState(), load(STORE_STATE, {}));
  let userPresets = load(STORE_USER, []);
  let filter = 'Alle';

  const allPresets = () => [...FACTORY_PRESETS, ...userPresets.map(p => ({ ...p, cat: 'Eigene', own: true }))];
  const findPreset = id => allPresets().find(p => p.id === id);

  const getVal = key => KNOBS[key].group === 'amp' ? state.amp[key] : state.guitar[key];
  const setVal = (key, v) => {
    if (KNOBS[key].group === 'amp') state.amp[key] = v; else state.guitar[key] = v;
  };

  const clamp = v => Math.min(10, Math.max(0, v));
  const snap = v => Math.round(v / STEP) * STEP;
  const fmt = v => (Number.isInteger(v) ? String(v) : v.toFixed(1)).replace('.', ',');

  // ---------- Knobs ----------
  const knobEls = {};

  function buildKnob(slot) {
    const key = slot.dataset.key;
    const cfg = KNOBS[key];
    const wrap = document.createElement('div');
    wrap.className = `knob-wrap kw-${cfg.style}`;

    const knob = document.createElement('div');
    knob.className = `knob ${cfg.style}`;
    knob.tabIndex = 0;
    knob.setAttribute('role', 'slider');
    knob.setAttribute('aria-valuemin', '0');
    knob.setAttribute('aria-valuemax', '10');
    knob.setAttribute('aria-label', cfg.sub ? `${cfg.label} ${cfg.sub}` : `${cfg.label} ${cfg.group === 'guitar' ? 'Gitarre' : 'Amp'}`);

    if (cfg.style === 'amp') {
      // feste Skala auf der Frontplatte
      const scale = document.createElement('div');
      scale.className = 'scale';
      for (let n = 0; n <= 10; n++) {
        const s = document.createElement('span');
        const a = (-135 + n * 27) * Math.PI / 180;
        s.style.left = `${50 + Math.sin(a) * 62}%`;
        s.style.top = `${50 - Math.cos(a) * 62}%`;
        s.textContent = n;
        scale.appendChild(s);
      }
      knob.appendChild(scale);
      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.innerHTML = '<i class="pointer"></i>';
      knob.appendChild(cap);
    } else {
      // Strat-Knopf: Zahlen auf dem Rand drehen mit
      const cap = document.createElement('div');
      cap.className = 'cap';
      const skirt = document.createElement('div');
      skirt.className = 'skirt';
      for (let n = 0; n <= 10; n++) {
        const s = document.createElement('span');
        s.style.transform = `rotate(${n * 27}deg)`;
        s.innerHTML = `<b>${n}</b>`;
        skirt.appendChild(s);
      }
      cap.appendChild(skirt);
      const top = document.createElement('div');
      top.className = 'top';
      top.textContent = cfg.label;
      knob.appendChild(cap);
      knob.appendChild(top);
      const mark = document.createElement('i');
      mark.className = 'mark';
      knob.appendChild(mark);
    }

    const label = document.createElement('div');
    label.className = 'label';
    label.innerHTML = `${cfg.label}${cfg.sub ? `<small>${cfg.sub}</small>` : ''}`;
    const value = document.createElement('output');
    value.className = 'value';

    if (cfg.style === 'amp') wrap.append(knob, label, value);
    else wrap.append(knob, label, value);
    slot.appendChild(wrap);

    knobEls[key] = { wrap, knob, cap: knob.querySelector('.cap'), value };
    attachKnobInput(key, knob);
  }

  function renderKnob(key) {
    const el = knobEls[key];
    const v = getVal(key);
    const cfg = KNOBS[key];
    const deg = cfg.style === 'amp' ? -135 + v * 27 : -v * 27;
    el.cap.style.transform = `rotate(${deg}deg)`;
    el.value.textContent = fmt(v);
    el.knob.setAttribute('aria-valuenow', String(v));
    el.knob.setAttribute('aria-valuetext', fmt(v));
    const p = findPreset(state.presetId);
    const ref = p && (cfg.group === 'amp' ? p.amp[key] : p.guitar[key]);
    const ignore = key === 'volume' && lockVolume.checked;
    el.wrap.classList.toggle('changed', p != null && !ignore && ref !== v);
  }

  function attachKnobInput(key, knob) {
    let startY = 0, startV = 0, dragging = false;

    knob.addEventListener('pointerdown', e => {
      dragging = true;
      startY = e.clientY;
      startV = getVal(key);
      knob.setPointerCapture(e.pointerId);
      knob.classList.add('active');
      e.preventDefault();
    });
    knob.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dy = startY - e.clientY;
      update(key, clamp(snap(startV + dy / PX_PER_UNIT)), false);
    });
    const end = () => { if (dragging) { dragging = false; knob.classList.remove('active'); persist(); } };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);

    knob.addEventListener('wheel', e => {
      e.preventDefault();
      update(key, clamp(snap(getVal(key) + (e.deltaY < 0 ? STEP : -STEP))));
    }, { passive: false });

    knob.addEventListener('keydown', e => {
      const map = { ArrowUp: STEP, ArrowRight: STEP, ArrowDown: -STEP, ArrowLeft: -STEP, PageUp: 2, PageDown: -2 };
      if (e.key in map) { e.preventDefault(); update(key, clamp(snap(getVal(key) + map[e.key]))); }
      else if (e.key === 'Home') { e.preventDefault(); update(key, 0); }
      else if (e.key === 'End') { e.preventDefault(); update(key, 10); }
    });

    knob.addEventListener('dblclick', () => {
      const p = findPreset(state.presetId);
      if (!p) return;
      const ref = KNOBS[key].group === 'amp' ? p.amp[key] : p.guitar[key];
      if (ref != null) update(key, ref);
    });
  }

  function update(key, v, doPersist = true) {
    if (getVal(key) === v) return;
    setVal(key, v);
    document.body.classList.add('no-anim');
    renderKnob(key);
    renderGuitarState();
    renderEq();
    renderInfo();
    requestAnimationFrame(() => document.body.classList.remove('no-anim'));
    if (doPersist) persist();
  }

  // ---------- Boost / Power / Selector ----------
  const boostBtn = document.getElementById('boost');
  const powerBtn = document.getElementById('power');
  const selector = document.getElementById('selector');

  boostBtn.addEventListener('click', () => {
    state.amp.boost = !state.amp.boost;
    renderAll(); persist();
  });
  powerBtn.addEventListener('click', () => {
    state.power = !state.power;
    renderAll(); persist();
  });

  function buildSelector() {
    selector.innerHTML = '<div class="slot"><i class="lever"></i></div><div class="positions"></div>';
    const list = selector.querySelector('.positions');
    [5, 4, 3, 2, 1].forEach(pos => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.dataset.pos = pos;
      b.innerHTML = `<span class="num">${pos}</span><span class="nm">${POSITIONS[pos].name}</span>`;
      b.addEventListener('click', () => { state.guitar.pickup = pos; renderAll(); persist(); });
      list.appendChild(b);
    });
    selector.addEventListener('keydown', e => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      state.guitar.pickup = Math.min(5, Math.max(1, state.guitar.pickup + d));
      renderAll(); persist();
      selector.querySelector(`[data-pos="${state.guitar.pickup}"]`).focus();
    });
  }

  function renderGuitarState() {
    const pos = state.guitar.pickup;
    const active = POSITIONS[pos].pu;
    selector.querySelectorAll('button').forEach(b => {
      const on = Number(b.dataset.pos) === pos;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    // Hebel: Pos 5 oben, Pos 1 unten
    selector.querySelector('.lever').style.top = `${((5 - pos) / 4) * 100}%`;
    document.querySelectorAll('.pickup').forEach(el => el.classList.toggle('on', active.includes(el.dataset.pu)));
    knobEls.tone1.wrap.classList.toggle('inactive', !active.includes('neck'));
    knobEls.tone2.wrap.classList.toggle('inactive', !active.includes('middle'));
    const p = findPreset(state.presetId);
    selector.classList.toggle('changed', !!p && p.guitar.pickup !== pos);
  }

  // ---------- EQ-Ansicht im Lautsprechergitter ----------
  const eqView = document.getElementById('eqView');
  function renderEq() {
    const a = state.amp;
    const drive = Math.min(10, a.gain + (a.boost ? 2 : 0));
    const bars = [
      ['Bass', a.bass], ['Mid', a.mid], ['Treble', a.treble], ['Drive', drive]
    ];
    eqView.innerHTML = bars.map(([n, v]) =>
      `<div class="bar ${n === 'Drive' ? 'drive' : ''}"><div class="fill" style="height:${v * 10}%"></div><span>${n}</span></div>`
    ).join('') + `<div class="character">${character()}</div>`;
  }

  function character() {
    const a = state.amp;
    const g = a.gain + (a.boost ? 2 : 0);
    const level = g < 3.5 ? 'Clean' : g < 6 ? 'Crunch' : g < 8.5 ? 'Lead / Overdrive' : 'High Gain';
    const tone = [];
    if (a.mid <= 3) tone.push('ausgehöhlte Mitten');
    else if (a.mid >= 7) tone.push('mittig & durchsetzungsstark');
    if (a.treble >= 7.5) tone.push('hell');
    else if (a.treble <= 4) tone.push('warm');
    if (a.bass >= 7) tone.push('fett');
    return `<b>${level}</b>${tone.length ? ' · ' + tone.join(', ') : ''}`;
  }

  // ---------- Presets ----------
  const listEl = document.getElementById('presetList');
  const filterEl = document.getElementById('filter');
  const infoEl = document.getElementById('info');
  const lockVolume = document.getElementById('lockVolume');

  lockVolume.checked = load('tonepanel.lockVolume', true);
  lockVolume.addEventListener('change', () => { save('tonepanel.lockVolume', lockVolume.checked); renderKnob('volume'); });

  function buildFilter() {
    filterEl.innerHTML = '';
    CATEGORIES.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c === filter));
      b.addEventListener('click', () => { filter = c; buildFilter(); renderList(); });
      filterEl.appendChild(b);
    });
  }

  function renderList() {
    const items = allPresets().filter(p => filter === 'Alle' || p.cat === filter);
    listEl.innerHTML = '';
    if (!items.length) {
      listEl.innerHTML = `<li class="empty">${filter === 'Eigene'
        ? 'Noch keine eigenen Presets. Stell die Regler ein und tippe auf „Einstellung speichern“.'
        : 'Keine Presets.'}</li>`;
      return;
    }
    items.forEach(p => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset' + (p.id === state.presetId ? ' current' : '');
      b.innerHTML = `<span class="cat cat-${p.cat.replace(/\s/g, '').toLowerCase()}">${p.cat}</span>
        <span class="nm">${esc(p.name)}</span>
        ${p.artist ? `<span class="ar">${esc(p.artist)}</span>` : ''}`;
      b.addEventListener('click', () => applyPreset(p.id));
      li.appendChild(b);
      listEl.appendChild(li);
    });
  }

  function applyPreset(id) {
    const p = findPreset(id);
    if (!p) return;
    const keepVol = lockVolume.checked ? state.amp.volume : null;
    state.guitar = { ...p.guitar };
    state.amp = { ...p.amp };
    if (keepVol != null) state.amp.volume = keepVol;
    state.presetId = id;
    renderAll(); persist();
    document.body.classList.remove('sidebar-open');
  }

  function renderInfo() {
    const p = findPreset(state.presetId);
    const g = state.guitar, a = state.amp;
    const changed = p && (
      Object.keys(p.guitar).some(k => p.guitar[k] !== g[k]) ||
      Object.keys(p.amp).some(k => k !== 'volume' && p.amp[k] !== a[k])
    );
    const recipe = `
      <div class="recipe">
        <div><h3>Gitarre</h3>
          <p>Schalter <b>Pos. ${g.pickup}</b> (${POSITIONS[g.pickup].name}) · Volume <b>${fmt(g.gVolume)}</b> ·
          Tone Hals <b>${fmt(g.tone1)}</b> · Tone Mitte <b>${fmt(g.tone2)}</b></p></div>
        <div><h3>Verstärker</h3>
          <p>Gain <b>${fmt(a.gain)}</b> · Boost <b>${a.boost ? 'an' : 'aus'}</b> · Volume <b>${fmt(a.volume)}</b> ·
          Treble <b>${fmt(a.treble)}</b> · Mid <b>${fmt(a.mid)}</b> · Bass <b>${fmt(a.bass)}</b></p></div>
      </div>`;

    if (!p) { infoEl.innerHTML = `<h2>Eigene Einstellung</h2>${recipe}`; return; }
    infoEl.innerHTML = `
      <div class="info-head">
        <div>
          <span class="cat cat-${p.cat.replace(/\s/g, '').toLowerCase()}">${p.cat}</span>
          ${changed ? '<span class="badge">geändert</span>' : ''}
          <h2>${esc(p.name)}${p.artist ? ` <span class="ar">– ${esc(p.artist)}</span>` : ''}</h2>
          ${p.songs ? `<p class="songs">${esc(p.songs)}</p>` : ''}
        </div>
        <div class="info-actions">
          ${changed ? '<button class="btn ghost small" id="btnReset">Zurücksetzen</button>' : ''}
          ${p.own ? '<button class="btn ghost small danger" id="btnDelete">Löschen</button>' : ''}
        </div>
      </div>
      ${p.tip ? `<p class="tip">💡 ${esc(p.tip)}</p>` : ''}
      ${recipe}`;
    infoEl.querySelector('#btnReset')?.addEventListener('click', () => applyPreset(p.id));
    infoEl.querySelector('#btnDelete')?.addEventListener('click', () => {
      if (!confirm(`Preset „${p.name}“ löschen?`)) return;
      userPresets = userPresets.filter(u => u.id !== p.id);
      save(STORE_USER, userPresets);
      state.presetId = null;
      renderAll(); persist();
    });
  }

  // ---------- Speichern ----------
  const dlg = document.getElementById('saveDialog');
  document.getElementById('btnSave').addEventListener('click', () => {
    document.getElementById('saveName').value = '';
    document.getElementById('saveNote').value = '';
    dlg.showModal();
  });
  dlg.addEventListener('close', () => {
    if (dlg.returnValue !== 'ok') return;
    const name = document.getElementById('saveName').value.trim();
    if (!name) return;
    const p = {
      id: 'u' + Date.now(),
      name,
      tip: document.getElementById('saveNote').value.trim(),
      guitar: { ...state.guitar },
      amp: { ...state.amp }
    };
    userPresets.push(p);
    save(STORE_USER, userPresets);
    state.presetId = p.id;
    filter = 'Eigene';
    buildFilter();
    renderAll(); persist();
  });

  // ---------- Sidebar (mobil) ----------
  document.getElementById('btnPresets').addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
  document.querySelector('.main').addEventListener('click', () => document.body.classList.remove('sidebar-open'));

  // ---------- Render ----------
  function renderAll() {
    Object.keys(KNOBS).forEach(renderKnob);
    boostBtn.classList.toggle('on', state.amp.boost);
    boostBtn.setAttribute('aria-pressed', String(state.amp.boost));
    powerBtn.classList.toggle('on', state.power);
    powerBtn.setAttribute('aria-pressed', String(state.power));
    document.body.classList.toggle('power-off', !state.power);
    renderGuitarState();
    renderEq();
    renderList();
    renderInfo();
  }

  function persist() { save(STORE_STATE, state); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- Init ----------
  document.querySelectorAll('.knob-slot').forEach(buildKnob);
  buildSelector();
  buildFilter();
  renderAll();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
