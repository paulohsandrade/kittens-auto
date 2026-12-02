// ==UserScript==
// @name         Kittens Auto (v0.1)
// @namespace    kittens-auto
// @version      0.1.2
// @description  Automation with a control panel for Kittens Game (early game modules)
// @homepageURL  https://github.com/paulohsandrade/kittens-auto
// @updateURL    https://raw.githubusercontent.com/paulohsandrade/kittens-auto/main/kittens-auto.user.js
// @downloadURL  https://raw.githubusercontent.com/paulohsandrade/kittens-auto/main/kittens-auto.user.js
// @match        https://kittensgame.com/web/*
// @match        https://kittensgame.com/beta/*
// @match        https://kittensgame.com/alpha/*
// @match        http://localhost/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Settings (persisted in localStorage)
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = 'kgAuto.settings.v1';

  const DEFAULTS = {
    enabled: false,          // master switch — starts OFF so nothing happens until you turn it on
    intervalMs: 2000,
    modules: {
      observe: true,         // click astronomical events
      gather: true,          // click "Gather catnip" while catnip production is tiny
      food: true,            // keep catnip positive (assign farmers)
      jobs: true,            // assign free kittens by ratio
      build: true,           // buy bonfire buildings
      craft: true,           // craft before storage caps
      research: true,        // research affordable techs
      upgrades: true,        // buy affordable workshop upgrades
      hunt: true,            // hunt when catpower is near cap
      praise: true,          // praise the sun when faith is near cap
    },
    capTrigger: 0.95,        // "near cap" threshold for craft/hunt/praise
    craftShare: 0.5,         // share of craftable amount to use per craft action
    jobRatios: { farmer: 0, woodcutter: 3, miner: 2, scholar: 2, hunter: 1, priest: 1, geologist: 1 },
    buildings: {             // name: max count (0 = disabled, -1 = no limit)
      field: -1, pasture: -1, aqueduct: -1, hut: -1, logHouse: -1, library: -1,
      academy: -1, barn: -1, warehouse: -1, mine: -1, workshop: -1, smelter: -1,
      lumberMill: -1, tradepost: -1, amphitheatre: -1, temple: -1, unicornPasture: -1,
    },
    crafts: { wood: false, beam: true, slab: true, plate: true, steel: true, parchment: true, manuscript: true, compedium: true, blueprint: false },
  };

  function deepMerge(base, over) {
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    for (const k in over) {
      if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object') {
        out[k] = deepMerge(base[k], over[k]);
      } else {
        out[k] = over[k];
      }
    }
    return out;
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? deepMerge(DEFAULTS, JSON.parse(raw)) : deepMerge(DEFAULTS, {});
    } catch (e) {
      return deepMerge(DEFAULTS, {});
    }
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }

  let S = loadSettings();
  let game = null;
  let timer = null;

  // ---------------------------------------------------------------------------
  // Logging
  // ---------------------------------------------------------------------------
  const logLines = [];
  function log(msg) {
    const t = new Date().toLocaleTimeString();
    logLines.unshift(`[${t}] ${msg}`);
    if (logLines.length > 60) logLines.pop();
    console.log('[KG Auto]', msg);
    renderLog();
  }

  // ---------------------------------------------------------------------------
  // Game helpers
  // ---------------------------------------------------------------------------
  const res = (name) => game.resPool.get(name);
  const perTick = (name) => game.getResourcePerTick(name, true);

  function canAfford(prices) {
    return prices.every((p) => res(p.name) && res(p.name).value >= p.val);
  }

  // Resolve a constructor by trying several dotted paths on window.
  function resolveClass(paths) {
    for (const path of paths) {
      let obj = window;
      for (const part of path.split('.')) {
        obj = obj ? obj[part] : undefined;
      }
      if (typeof obj === 'function') return obj;
    }
    return null;
  }

  const STAGED = new Set(['pasture', 'aqueduct', 'library', 'warehouse', 'amphitheatre']);

  function getBuildingController(name) {
    const Cls = STAGED.has(name)
      ? resolveClass(['classes.ui.btn.StagingBldBtnController', 'com.nuclearunicorn.game.ui.StagingBldBtnController'])
      : resolveClass(['classes.ui.btn.BuildingBtnModernController', 'com.nuclearunicorn.game.ui.BuildingBtnModernController']);
    return Cls ? new Cls(game) : null;
  }

  // Try to buy one building. Returns true if the count went up.
  function buyBuilding(name) {
    const bld = game.bld.get(name);
    if (!bld) return false;
    const before = bld.val;

    // Path 1: construct a controller and build through it (what the UI does).
    try {
      const ctrl = getBuildingController(name);
      if (ctrl) {
        const model = ctrl.fetchModel({ building: name, key: name });
        if (model && model.enabled) {
          if (typeof ctrl.build === 'function') ctrl.build(model, 1);
          else ctrl.buyItem(model, {}, function () {});
        }
      }
    } catch (e) { console.warn('[KG Auto] controller build failed', name, e); }

    // Path 2: use the live Bonfire tab button, if it exists.
    if (bld.val === before && game.bldTab && game.bldTab.children) {
      try {
        const btn = game.bldTab.children.find((b) => b.model && b.model.metadata && b.model.metadata.name === name);
        if (btn && btn.model.enabled) btn.controller.buyItem(btn.model, {}, function () {});
      } catch (e) { console.warn('[KG Auto] tab button build failed', name, e); }
    }
    return bld.val > before;
  }

  function buyResearchLike(kind, name) {
    // kind: 'tech' | 'upgrade'
    const meta = kind === 'tech' ? game.science.get(name) : game.workshop.get(name);
    if (!meta || meta.researched) return false;
    const Cls = kind === 'tech'
      ? resolveClass(['com.nuclearunicorn.game.ui.TechButtonController', 'classes.ui.btn.TechButtonController'])
      : resolveClass(['com.nuclearunicorn.game.ui.UpgradeButtonController', 'classes.ui.btn.UpgradeButtonController']);
    if (!Cls) return false;
    try {
      const ctrl = new Cls(game);
      const model = ctrl.fetchModel({ id: name });
      if (model && model.enabled) ctrl.buyItem(model, {}, function () {});
    } catch (e) { console.warn('[KG Auto] buy failed', kind, name, e); }
    return !!meta.researched;
  }

  function getJob(name) {
    if (typeof game.village.getJob === 'function') return game.village.getJob(name);
    return game.village.jobs.find((j) => j.name === name);
  }

  // Season catnip multiplier (spring 1.5, summer 1, autumn 1, winter 0.25).
  function seasonCatnipMod() {
    try {
      if (typeof game.calendar.getWeatherMod === 'function') return game.calendar.getWeatherMod({ name: 'catnip' });
    } catch (e) { /* fall through */ }
    return [1.5, 1, 1, 0.25][game.calendar.season] || 1;
  }

  // Rough estimate of catnip per tick in winter, optionally with extra kittens.
  function winterCatnipEstimate(extraKittens) {
    const kittens = game.village.getKittens ? game.village.getKittens() : game.village.sim.kittens.length;
    const consumption = kittens * 0.85;
    const production = perTick('catnip') + consumption;
    const winterProd = production * (0.25 / Math.max(seasonCatnipMod(), 0.01));
    return winterProd - consumption - (extraKittens || 0) * 0.85;
  }

  const KITTEN_BUILDINGS = { hut: 2, logHouse: 1, mansion: 1 };

  // ---------------------------------------------------------------------------
  // Modules
  // ---------------------------------------------------------------------------
  const Modules = {
    observe() {
      const cal = game.calendar;
      if (cal.observeBtn || cal.observeRemainingTime > 0) {
        try { cal.observeHandler(); log('Observed the sky'); } catch (e) { /* ignore */ }
      }
    },

    gather() {
      // Only useful very early, before fields carry the economy.
      if (perTick('catnip') > 1) return;
      const btn = Array.from(document.querySelectorAll('.btn .btnContent, .btn'))
        .find((el) => /gather catnip/i.test(el.textContent));
      if (btn) for (let i = 0; i < 10; i++) btn.click();
    },

    food() {
      const farmer = getJob('farmer');
      if (!farmer || !farmer.unlocked) return;
      const catnip = res('catnip');
      const tick = perTick('catnip');
      const risky = tick < 0 || (game.calendar.season >= 2 && winterCatnipEstimate(0) < 0 && catnip.value < catnip.maxValue * 0.5);
      if (!risky) return;

      if (game.village.getFreeKittens() > 0) {
        game.village.assignJob(farmer, 1);
        log('Food: assigned a free kitten to farmer');
        return;
      }
      // Pull one kitten from the most crowded non-farmer job.
      const kittens = game.village.sim.kittens;
      const counts = {};
      kittens.forEach((k) => { if (k.job && k.job !== 'farmer') counts[k.job] = (counts[k.job] || 0) + 1; });
      const from = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
      if (!from) return;
      const kitten = kittens.find((k) => k.job === from);
      game.village.unassignJob(kitten);
      game.village.assignJob(farmer, 1);
      log(`Food: moved a kitten from ${from} to farmer`);
    },

    jobs() {
      let free = game.village.getFreeKittens();
      if (free <= 0) return;
      const jobs = Object.keys(S.jobRatios)
        .map((n) => ({ name: n, job: getJob(n), w: Number(S.jobRatios[n]) || 0 }))
        .filter((j) => j.job && j.job.unlocked && j.w > 0);
      if (!jobs.length) return;
      const totalW = jobs.reduce((a, j) => a + j.w, 0);
      while (free > 0) {
        const total = jobs.reduce((a, j) => a + j.job.value, 0) + 1;
        // Pick the job furthest below its target share.
        jobs.sort((a, b) => (a.job.value / total - a.w / totalW) - (b.job.value / total - b.w / totalW));
        const pick = jobs[0];
        game.village.assignJob(pick.job, 1);
        log(`Jobs: assigned a kitten to ${pick.name}`);
        free--;
      }
    },

    build() {
      let bought = false;
      for (const name of Object.keys(S.buildings)) {
        const limit = Number(S.buildings[name]);
        if (limit === 0) continue;
        const bld = game.bld.get(name);
        if (!bld || !bld.unlocked) continue;
        if (limit > 0 && bld.val >= limit) continue;
        if (!canAfford(game.bld.getPrices(name))) continue;
        // Food guard: don't add kittens we can't feed through winter.
        if (KITTEN_BUILDINGS[name] && winterCatnipEstimate(KITTEN_BUILDINGS[name]) < 0) continue;
        if (buyBuilding(name)) {
          log(`Built ${bld.label || name} (#${bld.val})`);
          bought = true;
        }
      }
      return bought;
    },

    craft() {
      for (const name of Object.keys(S.crafts)) {
        if (!S.crafts[name]) continue;
        const craft = game.workshop.getCraft(name);
        if (!craft || !craft.unlocked) continue;
        // Trigger when any capped input is near its cap.
        const nearCap = craft.prices.some((p) => {
          const r = res(p.name);
          return r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger;
        });
        if (!nearCap) continue;
        const amt = Math.floor(game.workshop.getCraftAllCount(name) * S.craftShare);
        if (amt < 1) continue;
        if (game.workshop.craft(name, amt)) log(`Crafted ${amt} ${name}`);
      }
    },

    research() {
      let bought = false;
      for (const tech of game.science.techs) {
        if (!tech.unlocked || tech.researched) continue;
        if (!canAfford(game.science.getPrices(tech))) continue;
        if (buyResearchLike('tech', tech.name)) { log(`Researched ${tech.label || tech.name}`); bought = true; }
      }
      return bought;
    },

    upgrades() {
      let bought = false;
      for (const up of game.workshop.upgrades) {
        if (!up.unlocked || up.researched) continue;
        const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
        if (!canAfford(prices)) continue;
        if (buyResearchLike('upgrade', up.name)) { log(`Upgrade: ${up.label || up.name}`); bought = true; }
      }
      return bought;
    },

    hunt() {
      const mp = res('manpower');
      if (!mp || mp.maxValue <= 0 || mp.value < mp.maxValue * S.capTrigger) return;
      if (!getJob('hunter') || !getJob('hunter').unlocked) return;
      game.village.huntAll();
      log('Sent hunters');
    },

    praise() {
      const faith = res('faith');
      if (!faith || faith.maxValue <= 0 || faith.value < faith.maxValue * S.capTrigger) return;
      game.religion.praise();
      log('Praised the sun');
    },
  };

  const ORDER = ['observe', 'gather', 'food', 'jobs', 'craft', 'research', 'upgrades', 'build', 'hunt', 'praise'];

  function cycle() {
    if (!S.enabled || !game) return;
    let changed = false;
    for (const key of ORDER) {
      if (!S.modules[key]) continue;
      try {
        if (Modules[key]() === true) changed = true;
      } catch (e) {
        console.error('[KG Auto] module error:', key, e);
        log(`Error in ${key}: ${e.message}`);
      }
    }
    if (changed && typeof game.render === 'function') game.render();
  }

  function restartTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(cycle, Math.max(250, Number(S.intervalMs) || 2000));
  }

  // ---------------------------------------------------------------------------
  // Diagnostics — checks which game APIs this script relies on actually exist.
  // ---------------------------------------------------------------------------
  function diagnostics() {
    const checks = {
      'gamePage': !!window.gamePage,
      'resPool.get': typeof game.resPool.get === 'function',
      'getResourcePerTick': typeof game.getResourcePerTick === 'function',
      'bld.get / getPrices': typeof game.bld.get === 'function' && typeof game.bld.getPrices === 'function',
      'Building controller': !!resolveClass(['classes.ui.btn.BuildingBtnModernController', 'com.nuclearunicorn.game.ui.BuildingBtnModernController']),
      'Staged building controller': !!resolveClass(['classes.ui.btn.StagingBldBtnController', 'com.nuclearunicorn.game.ui.StagingBldBtnController']),
      'Tech controller': !!resolveClass(['com.nuclearunicorn.game.ui.TechButtonController', 'classes.ui.btn.TechButtonController']),
      'Upgrade controller': !!resolveClass(['com.nuclearunicorn.game.ui.UpgradeButtonController', 'classes.ui.btn.UpgradeButtonController']),
      'science.techs / getPrices': Array.isArray(game.science.techs) && typeof game.science.getPrices === 'function',
      'workshop.craft / getCraftAllCount': typeof game.workshop.craft === 'function' && typeof game.workshop.getCraftAllCount === 'function',
      'workshop.upgrades': Array.isArray(game.workshop.upgrades),
      'village.assignJob / unassignJob': typeof game.village.assignJob === 'function' && typeof game.village.unassignJob === 'function',
      'village.getFreeKittens': typeof game.village.getFreeKittens === 'function',
      'village.huntAll': typeof game.village.huntAll === 'function',
      'religion.praise': typeof game.religion.praise === 'function',
      'calendar.observeHandler': typeof game.calendar.observeHandler === 'function',
    };
    const lines = Object.keys(checks).map((k) => `${checks[k] ? 'OK  ' : 'MISSING'}  ${k}`);
    console.log('[KG Auto] Diagnostics\n' + lines.join('\n'));
    log('Diagnostics: ' + Object.values(checks).filter(Boolean).length + '/' + lines.length + ' OK (details in console)');
    lines.filter((l) => l.startsWith('MISSING')).forEach((l) => log(l));
  }

  // ---------------------------------------------------------------------------
  // Control panel
  // ---------------------------------------------------------------------------
  let panel, logBox;

  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    Object.assign(e, attrs || {});
    (children || []).forEach((c) => e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return e;
  }

  function checkbox(label, get, set) {
    const input = el('input', { type: 'checkbox', checked: get() });
    input.addEventListener('change', () => { set(input.checked); saveSettings(); });
    return el('label', { className: 'kga-row' }, [input, ' ' + label]);
  }

  function numberField(label, get, set, step) {
    const input = el('input', { type: 'number', value: get(), step: step || 1, className: 'kga-num' });
    input.addEventListener('change', () => { set(Number(input.value)); saveSettings(); });
    return el('label', { className: 'kga-row' }, [label + ' ', input]);
  }

  function section(title, body) {
    const content = el('div', { className: 'kga-body' }, body);
    content.style.display = 'none';
    const head = el('div', { className: 'kga-head', textContent: '▸ ' + title });
    head.addEventListener('click', () => {
      const open = content.style.display === 'none';
      content.style.display = open ? 'block' : 'none';
      head.textContent = (open ? '▾ ' : '▸ ') + title;
    });
    return el('div', { className: 'kga-section' }, [head, content]);
  }

  function renderLog() {
    if (logBox) logBox.textContent = logLines.join('\n');
  }

  function buildPanel() {
    const style = el('style', { textContent: `
      #kga-panel{position:fixed;bottom:10px;right:10px;width:300px;max-height:80vh;overflow:auto;z-index:99999;
        background:#fafafa;color:#222;border:1px solid #999;border-radius:6px;font:12px sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)}
      #kga-panel .kga-title{display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#333;color:#fff;cursor:pointer}
      #kga-panel .kga-row{display:block;padding:2px 8px}
      #kga-panel .kga-num{width:60px}
      #kga-panel .kga-head{padding:4px 8px;background:#e6e6e6;cursor:pointer;font-weight:bold}
      #kga-panel .kga-log{white-space:pre-wrap;font:11px monospace;max-height:160px;overflow:auto;padding:4px 8px;background:#fff;border-top:1px solid #ccc}
      #kga-panel button{margin:4px 8px}
      #kga-panel.kga-min .kga-content{display:none}
    ` });
    document.head.appendChild(style);

    const masterBtn = el('button', { textContent: S.enabled ? 'Stop' : 'Start' });
    masterBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      S.enabled = !S.enabled;
      masterBtn.textContent = S.enabled ? 'Stop' : 'Start';
      saveSettings();
      log(S.enabled ? 'Automation started' : 'Automation stopped');
    });

    const title = el('div', { className: 'kga-title' }, [el('span', { textContent: 'Kittens Auto v' + (typeof GM_info !== 'undefined' ? GM_info.script.version : '?') }), masterBtn]);
    title.addEventListener('click', () => panel.classList.toggle('kga-min'));

    const moduleRows = ORDER.map((m) => checkbox(m, () => S.modules[m], (v) => { S.modules[m] = v; }));
    const general = [
      numberField('Interval (ms)', () => S.intervalMs, (v) => { S.intervalMs = v; restartTimer(); }, 250),
      numberField('Near-cap trigger (0–1)', () => S.capTrigger, (v) => { S.capTrigger = v; }, 0.05),
      numberField('Craft share (0–1)', () => S.craftShare, (v) => { S.craftShare = v; }, 0.05),
    ];
    const jobRows = Object.keys(S.jobRatios).map((j) => numberField(j, () => S.jobRatios[j], (v) => { S.jobRatios[j] = v; }));
    const bldRows = Object.keys(S.buildings).map((b) => numberField(b + ' (max, -1 = ∞)', () => S.buildings[b], (v) => { S.buildings[b] = v; }));
    const craftRows = Object.keys(S.crafts).map((c) => checkbox(c, () => S.crafts[c], (v) => { S.crafts[c] = v; }));

    const diagBtn = el('button', { textContent: 'Run diagnostics' });
    diagBtn.addEventListener('click', diagnostics);
    const resetBtn = el('button', { textContent: 'Reset settings' });
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      log('Settings reset — reload the page to apply defaults');
    });

    logBox = el('div', { className: 'kga-log' });

    const content = el('div', { className: 'kga-content' }, [
      section('Modules', moduleRows),
      section('General', general),
      section('Job ratios (farmers handled by Food)', jobRows),
      section('Buildings', bldRows),
      section('Crafts', craftRows),
      el('div', {}, [diagBtn, resetBtn]),
      logBox,
    ]);

    panel = el('div', { id: 'kga-panel' }, [title, content]);
    document.body.appendChild(panel);
    renderLog();
  }

  // ---------------------------------------------------------------------------
  // Boot: wait for the game to finish loading
  // ---------------------------------------------------------------------------
  let tries = 0;
  const waitForGame = setInterval(() => {
    tries++;
    const g = window.gamePage || window.game;
    if (g && g.resPool && g.bld && g.village && g.science) {
      clearInterval(waitForGame);
      game = g;
      buildPanel();
      restartTimer();
      log('Loaded. Press Start to begin. Run diagnostics first if this is a new game version.');
    } else if (tries > 240) {
      clearInterval(waitForGame);
      console.warn('[KG Auto] Kittens Game not detected after 2 minutes');
    }
  }, 500);
})();
