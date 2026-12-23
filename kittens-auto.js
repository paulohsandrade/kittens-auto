// Kittens Auto — main script.
// Loaded at runtime by loader.user.js (installed in Tampermonkey). Do not install this file directly.
//
// Architecture (v0.3):
//   Goal     — hardcoded for now: run 1 = 130 kittens (+ religion steps in a later stage).
//   Planner  — housing mix toward the goal, winter food forecast, farmer target.
//   Executor — picks ONE target at a time, reserves its resources, refines catnip into wood
//              and moves workers toward what the target is missing. Other spending only
//              uses surplus (resources not reserved, or resources about to hit their cap).

(function () {
  'use strict';

  const VERSION = '0.10.10';
  if (window.__kgAutoLoaded) { console.warn('[KG Auto] already loaded, skipping'); return; }
  window.__kgAutoLoaded = VERSION;

  // ===========================================================================
  // Settings
  // ===========================================================================
  const STORAGE_KEY = 'kgAuto.settings.v2';

  const DEFAULTS = {
    enabled: false,
    priceCache: false,             // EXP: memoise building prices inside one cycle; same decisions, but no speed gain measured
    intervalMs: 4000,  // = 20 ticks at 5 ticks/s (user decision 2026-12-04)
    modules: {
      observe: true,   // click astronomical events
      gather: true,    // click "Gather catnip" very early
      food: true,      // winter forecast -> farmer target
      jobs: true,      // rebalance workers toward the current target
      planner: true,   // housing / food / support buildings via the executor
      refine: true,    // catnip -> wood when the target needs wood and food is safe
      craft: true,     // craft surplus near the storage cap
      research: true,  // research affordable techs (surplus science only)
      upgrades: true,  // workshop upgrades (surplus only)
      surplus: true,   // buy other buildings with resources about to hit their cap
      policies: true,
      trade: true,     // explore for races, trade for what goals need
      switch: true,    // run smelters etc. only when goals need their products
      reset: true,     // follows "Reset automation" (none by default)
      hunt: true,
      praise: true,
    },
    goal: { targetKittens: 130 },
    resetMode: 'none',             // 'none' | 'religion' | 'full'  (used in stage 3)
    religion: {
      buyStainedGlass: false, buyBasilica: false,
      // User's guide: buy as they unlock; Transcendence at 125k worship; then Solar Chant, Golden Spire, Sun Altar first.
      order: ['solarRevolution', 'solarchant', 'scholasticism', 'goldenSpire', 'sunAltar', 'stainedGlass', 'basilica',
        'templars', 'apocripha', 'transcendence', 'frescoes'],
      praiseWhenBlocked: true, // praise even if the next upgrade's faith fits, when a non-faith price (gold) is short
      minPraiseBonusAfterTranscend: 0.10, // first runs: keep ~10% praise bonus after transcending (~15% to do it twice)
      weight: 2,
    },
    resetWhen: { kittensAtLeast: 130, requireApocrypha: true, requireFullHousing: true },
    capTrigger: 0.95,
    foodShareMax: 0.5,             // max share of kittens that may be farmers before we prefer food buildings
    foodMargin: 0.05,              // keep at least this share of catnip storage through winter
    rebalanceEverySec: 10,
    minStaySec: 100,               // a kitten keeps its job at least this long (one season) unless food needs it
    jobDeadband: 2,                // move non-farmers only when a job is off target by at least this (or 10%)
    baseJobWeights: { woodcutter: 2, miner: 1, scholar: 1, hunter: 0.5, priest: 0.5, geologist: 0.5 },
    demandBoost: 6,
    sideBoost: 1,                  // smaller boost for the other goal-level candidates
    planJobs: false,               // P5: job boosts from the raw resource mix of the next planJobsCount planned purchases
                                   // (worker-seconds each job still owes); jobs whose resource sits at its cap get no boost
                                   // and planCapCut x their base weight (their output is lost). Off until benchmarked.
    planJobsCount: 3,
    planJobsBoost: 7,              // total boost shared by the plan's jobs (old: demandBoost 6 + sideBoost 1)
    planCapCut: 0.25,
    // Learned priority weights (docs/plans/ml-pivot.md): score (and economy payback) x 2^-sum. 0 = neutral; +1 = twice
    // as preferred. By candidate kind, by building, and by feature (eta, milestone chain, costs science / crafted).
    pw: {
      kind_housing: -0.154, kind_invest: -0.66, kind_tech: 2.3, kind_upgrade: -0.399, kind_policy: 1.471, kind_religion: 0.105, kind_craft: -1.091, kind_storage: 1.481,
      hut: 0.397, logHouse: 2.729, mansion: -1.257, field: -0.696, pasture: 2.686, aqueduct: 1.213, library: 1.201, academy: 0.184,
      observatory: -2.35, mine: 2.534, lumberMill: 2.311, workshop: 0.24, smelter: -2.289, calciner: 0.667, factory: -1.946, temple: -2.846,
      tradepost: -1.622, amphitheatre: 1.955, barn: -1.228, warehouse: 2.501, harbor: -1.582, feat_eta: -2.025, feat_chain: -0.688, feat_science: -0.159,
      feat_crafted: 0.735,
    },
    valueMode: 't130',            // 'eta' (score = time to afford / weight) | 't130' (score scaled by delta time-to-130, ERA_PLAN P1)
    t130K: 4,                      // t130: score x 2^(-t130K * rel), rel = dT / t130ScaleYears, clipped to [-1, 1]
    t130ScaleYears: 10,
    t130EveryDays: 20,
    openingWoodFirst: false,       // BACKLOG 1 (A): in the opening, library/academy payback x openingSciPenalty
    openingSciPenalty: 3,
    constructionEarly: false,      // BACKLOG 1 (B): construction before animal; lumberMill/workshop payback x openingWoodBonus
    openingWoodBonus: 0.5,
    openingFoodCap: false,         // BACKLOG 1 (C): in the opening, field/aqueduct/pasture payback x4 once food covers kittens+2
    t130MinKittens: 40,           // t130: active from this many kittens (it slows the opening: y50 29 vs 33 kittens)             // t130: recompute delta-T per goal at most every N game days
    // P2 milestone chain planner (ERA_PLAN §8; needs t130): a milestone's whole chain (prerequisite techs, buildings,
    // the goal) is valued by one delta-T, so steps that pay only together (Industrialization > Mechanization >
    // factory > Fascism) are researched in order. On by default (user 2026-12-11; T(130) -20 y avg on 0.10.4 defaults).
    chainPlanner: true,
    storageBoosters: true,         // P2b: storage mixes also use ratio buildings (ziggurat: +8% of the culture cap, unlocked
                                   // by crafting 1 megalith/scaffold/blueprint) and Basilica (+125 culture per temple)
    chainSplitDT: true,            // P2: a chain step gets chain dT / steps left; false = the full chain dT (P2b run 2)
    firstFactory: true,            // BACKLOG 3b: after Mechanization build exactly 1 factory (tier 1, ahead of mansions/ships;
                                   // only as the key to Fascism, not for crafting); Fascism then gets the research storage budget
    ffSaveHuts: true,              // BACKLOG 3c (only with firstFactory): Concrete Pillars -> Concrete Huts also tier 1 (saved
                                   // next to the factory, research storage budget) so the factory doesn't delay Concrete Huts
    leaderTrait: 'wise',           // BACKLOG 1 (ON 'wise' by user 2026-12-11; sim -20 y avg): '' = off | scientist | merchant | metallurgist | wise | engineer | chemist | manager:
                                   // after Civil Service make the best kitten with that trait the leader (Monarchy: bonus x1.95)
    storageBasilica: true,         // P2b (only with storageBoosters): Basilica may be bought as culture storage (user 2026-12-10)
    cultureGoalDT: false,          // BACKLOG 10 (t130): culture storage taken for a goal (Fascism) carries that goal's delta-T
                                   // minus the storage mix's village time; else it is scored as a plain building (dT ~0)
    msTier1: [],                   // EXP (user 2026-12-22): milestone ids whose next chain step is tier 1 (ahead of economy), e.g. ['concreteHuts','fascism']
    msSlackYears: 0,               // EXP: extra slack (years) for the msTier1 milestones' delta-T test
    shipBatchMin: 0,               // EXP: >0 = t130 ships only as one committed batch up to this many ships (no partial investing); 0 = old per-ship scoring
    chainSlackYears: 0,            // a chain is pursued while its delta-T >= -this many years (0 = must pay before 130)
    milestones: [
      { id: 'fascism', goal: { type: 'pol', name: 'fascism' }, also: [{ type: 'bld', name: 'factory', n: 1 }] },
      { id: 'concreteHuts', goal: { type: 'upg', name: 'concreteHuts' } },
    ],
    economyMode: 'payback',        // 'payback' (worker-time economy) | 'legacy' (old housing plan + support weights)
    paybackMaxSec: 14400,          // investments must pay back within this many game seconds
    usefulFloor: 0.4,              // value of a resource goals don't currently lack (bottleneck = 1)
    housingWeight: 8,              // tie-break weight of the next planned house
    maxWaitSec: 300,
    investAfterSec: 900,           // consider production investments for goals further away than this
    supportShareMax: 0.15,         // a support building may jump ahead only if it costs < this share of the goal target's shared resources
    skipTechs: ['drama', 'biology'],
    // Run-1 research path (goal-level targets, in order). Others are researched with spare science.
    techPath: ['calendar', 'agriculture', 'mining', 'animal', 'construction', 'archery', 'math', 'civil',
      'engineering', 'currency', 'writing', 'philosophy', 'theology', 'steel', 'astronomy', 'navigation', 'architecture',
      'archeology',
      // Mid game (added 2026-12-03; the path used to end here → research stopped at ~y200):
      // storage/saws/blueprints, culture for manuscripts (chapel), electricity, alloy storage, industry,
      // concrete (Concrete Huts), metallurgy, biolabs, electronics (library/amphitheatre stage 2), space.
      'physics', 'acoustics', 'electricity', 'chemistry', 'industrialization', 'mechanization', 'metalurgy',
      'biology', 'combustion', 'electronics', 'robotics', 'rocketry', 'sattelites', 'orbitalEngineering',
      'nuclearFission', 'ecology'],
    techWeight: 3,
    researchShare: 0.3,
    luxuryHunterMaxShare: 0.12,
    maxTradesPerCycle: 20,
    storageMaxSec: 40000,          // storage for a goal may cost at most this many game seconds of the whole village's work
                                   // (worker-seconds / kittens; scales with income). Replaces the old 15-building cap.
    storageOtherShare: 0.06,       // goals that are not research-path techs get this share of storageMaxSec
    craftStorage: true,            // crafted items count as storage options (ships→harbors, tankers→oil, compendiums→science, manuscripts→culture)
    nonJobShare: 0.2,              // >0: non-job resources priced at income-seconds × this × kittens (see nonJobFactor)
    maxShips: 60,                  // legacy cap (shipInvest off): ships crafted from spare plates/scaffolds while titanium is wanted
    fullValue: false,              // P4: invest options valued on all resources + happiness + global ratios (valueFull)
    fullValueFloor: 0.1,           // P4: usefulness floor for resources outside wood/minerals/science/catnip
    fullValueHappyK: 1,            // P4: weight of the happiness term
    fullValueGlobalK: 1,           // P4: weight of magnetoRatio/productionRatio terms
    fullValueT130Needs: true,      // P4: needTimes also counts the T130 housing-to-130 bill
    shipInvest: false,             // P3: ships and Geodesy as payback investments (shipPlan); off = old behaviour (maxShips)
    shipCap: 400,                  // P3 safety cap on ships (Ti chance hits 100% at 243 ships)
    shipGainFactor: 6,             // P3: a ship batch / Geodesy must save this many times its cost (1.5 and 3 overbuilt ships, mansions 13)
    shipBatches: [5, 10, 25, 50],
    shipTiHorizon: 10000,          // P3: titanium still needed is at least this much (next ~15 mansions)
    shipRecheckSec: 800,           // P3: re-check ship batches once per game year (game seconds)
    geoShare: 0.1,                 // P3: share of kittens assumed to become geologists after Geodesy
    goldValue: false,              // gold: value calciner/smelter/oil output + boost geologists when gold starved (off = old behaviour)
    goldGeoBoost: 4,               // goldValue: geologist weight multiplier while gold < 20% of cap after Geodesy
    consumerBudget: 0.5,          // switchable buildings may burn at most this share of wood/minerals income while goals need them
    upgradeWeight: 3,
    valueHousingUpgrades: true,    // value hut/log house/mansion price cuts by plan savings (Ironwood, Concrete Huts…)
    skipUpgrades: [],
    // Policies (permanent for the run). Order = priority; conflicting ones are never both bought.
    // Reasons are in docs/NOTES.md ("Policy plan").
    policyWeight: 3,
    policyMode: 'auto',            // 'auto' | 'off'
    policyPlan: ['tradition', 'monarchy', 'diplomacy', 'stoicism', 'clearCutting', 'mysticism', 'culturalExchange',
      'zebraRelationsAppeasement', 'fascism', 'sustainability', 'openWoodlands'],
    feedFromSurplus: true,
    craftTowardGoals: true,
    compendiumCapCredit: true,     // held compendiums count as science storage for prices that need them (Electricity)
    storageChain: true,            // storage for a storage building's own price (wood storage → libraries)
    craftMissingFix: true,         // job boost: count only the crafted units still missing (not the full price)        // craft a goal's crafted price from full/spare inputs (compendiums for techs)
    potentialSources: true,        // housing priced even before its resource has income (log houses before mines)         // housing payback: surplus catnip feeds new kittens for free
    bootstrapFieldPayback: 120,    // bootstrap: buy a field while it pays for itself within this many seconds
    // Support buildings the executor may choose as targets. Weight > 1 = more important.
    support: {
      workshop: 1.2, library: 0.8, academy: 0.3, mine: 0.8, lumberMill: 0.6, smelter: 0,
      barn: 0.4, warehouse: 0.4, temple: 0.5, tradepost: 0.4, amphitheatre: 0.5, observatory: 0.4,
    },
    // Max counts for surplus buying (-1 = unlimited, 0 = never). Housing and food are planner-only.
    surplusMax: {
      library: -1, academy: -1, mine: -1, workshop: -1, smelter: 0, lumberMill: -1, barn: -1,
      warehouse: -1, tradepost: -1, amphitheatre: -1, temple: -1, unicornPasture: -1, observatory: -1,
      chapel: -1, harbor: -1, quarry: -1,
    },
    crafts: { beam: true, slab: true, plate: true, steel: true, parchment: true, manuscript: true, compedium: true, blueprint: false, scaffold: false, gear: false },
  };

  function deepMerge(base, over) {
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    for (const k in over) {
      if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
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
      return deepMerge(DEFAULTS, raw ? JSON.parse(raw) : {});
    } catch (e) { return deepMerge(DEFAULTS, {}); }
  }
  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }

  let S = loadSettings();
  let game = null;
  let timer = null;
  const state = { plan: null, target: null, reserve: {}, lastRebalance: 0, lastTargetKey: '' };

  // ===========================================================================
  // Logging
  // ===========================================================================
  const logLines = [];
  function log(msg) {
    const t = new Date().toLocaleTimeString();
    logLines.unshift(`[${t}] ${msg}`);
    if (logLines.length > 80) logLines.pop();
    console.log('[KG Auto]', msg);
    renderLog();
  }

  // ===========================================================================
  // Game helpers
  // ===========================================================================
  const res = (name) => game.resPool.get(name);
  const perTick = (name) => game.getResourcePerTick(name, true) || 0;
  const tps = () => game.ticksPerSecond || 5;
  // Game-time clock (ms). Keeps throttles correct when the game runs fast (offline catch-up, test harness).
  const gameNow = () => (game.ticks || 0) * 1000 / tps();
  const eff = (name) => { try { return game.getEffect(name) || 0; } catch (e) { return 0; } };
  // Building prices, memoised inside one cycle (cleared by cycle()). Valid while the effect table is the same object
  // (updateCaches builds a new one) and the building count/stage did not change. Callers must not modify the result.
  const priceMemo = { effects: null, map: new Map() };
  function bldPrices(name, extra) {
    if (S.priceCache === false) return game.bld.getPrices(name, extra);
    if (priceMemo.effects !== game.globalEffectsCached) { priceMemo.effects = game.globalEffectsCached; priceMemo.map.clear(); }
    const b = game.bld.get(name);
    const key = name + '|' + (extra || 0) + '|' + b.val + '|' + (b.stage || 0);
    let p = priceMemo.map.get(key);
    if (!p) { p = game.bld.getPrices(name, extra); priceMemo.map.set(key, p); }
    return p;
  }
  const fmt = (n) => (!isFinite(n) ? '∞' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : n.toFixed(n < 10 ? 1 : 0));
  const fmtTime = (s) => (!isFinite(s) ? 'never' : s < 60 ? Math.ceil(s) + 's' : s < 3600 ? Math.round(s / 60) + 'm' : (s / 3600).toFixed(1) + 'h');

  function kittenCount() { return game.village.getKittens ? game.village.getKittens() : game.village.sim.kittens.length; }
  function maxKittens() { return game.village.maxKittens || kittenCount(); }

  function getJob(name) {
    if (typeof game.village.getJob === 'function') return game.village.getJob(name);
    return game.village.jobs.find((j) => j.name === name);
  }

  function resolveClass(paths) {
    for (const path of paths) {
      let obj = window;
      for (const part of path.split('.')) obj = obj ? obj[part] : undefined;
      if (typeof obj === 'function') return obj;
    }
    return null;
  }

  // Effective amount still free to spend after the current target's reservation.
  function spendable(name) {
    const r = res(name);
    if (!r) return 0;
    const reserved = state.reserve[name] || 0;
    // Near the cap: if the reservation fits in storage, keep all of it (a goal priced at 98% of the cap must be
    // able to fill up — 431k wood went to beams at year 300 this way). Only an unreachable reservation (above the
    // cap) is relaxed, since that goal needs more storage first anyway.
    if (r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger && reserved > r.maxValue) return r.value - r.value * 0.5;
    return r.value - reserved;
  }
  function canAffordSurplus(prices) { return prices.every((p) => spendable(p.name) >= p.val); }
  function canAfford(prices) { return prices.every((p) => res(p.name) && res(p.name).value >= p.val); }

  // Crafted resources: expand into base inputs (per 1 unit of output).
  const CRAFTED = new Set(['beam', 'slab', 'plate', 'steel', 'gear', 'scaffold', 'parchment', 'manuscript', 'compedium', 'blueprint', 'alloy', 'concrate', 'megalith', 'ship', 'tanker']);
  function craftRatio(name) {
    try { return game.getResCraftRatio ? game.getResCraftRatio(name) : eff('craftRatio'); } catch (e) { return 0; }
  }

  // Seconds until `amount` of resource `name` is available (Infinity if no income or over the cap).
  function secondsFor(name, amount, depth) {
    depth = depth || 0;
    const r = res(name);
    if (!r) return Infinity;
    const missing = amount - r.value;
    if (missing <= 0) return 0;
    if (CRAFTED.has(name) && depth < 3) {
      const craft = game.workshop.getCraft(name);
      if (!craft || !craft.unlocked) return Infinity;
      // Crafts can be made in batches as inputs arrive: only ONE unit's inputs must fit in storage.
      const units = missing / (1 + craftRatio(name));
      let worst = 0;
      for (const p of craft.prices) {
        const ir = res(p.name);
        if (ir && ir.maxValue > 0 && p.val > ir.maxValue && !CRAFTED.has(p.name)) return Infinity;
        const need = p.val * units - (ir ? ir.value : 0);
        if (need <= 0) continue;
        if (CRAFTED.has(p.name)) { worst = Math.max(worst, secondsFor(p.name, p.val * units, depth + 1)); continue; }
        const rate = ratePerSec(p.name);
        worst = Math.max(worst, rate > 0 ? need / rate : Infinity);
      }
      return worst;
    }
    if (r.maxValue > 0 && amount > r.maxValue) return Infinity; // storage-blocked
    const rate = ratePerSec(name);
    return rate > 0 ? missing / rate : Infinity;
  }
  // Output of one extra worker for a job-produced resource (per second, approximate).
  const JOB_BASE = { wood: ['woodcutter', 0.018], minerals: ['miner', 0.05], science: ['scholar', 0.035], manpower: ['hunter', 0.06], faith: ['priest', 0.0015] };
  // potential: also count a job that is still locked but whose unlocking building can be built now
  // (miners before the first mine) — used to price housing whose resource has no income yet.
  const JOB_UNLOCK = { miner: 'mine' };
  function perWorkerSec(name, potential) {
    const jb = JOB_BASE[name];
    const j = jb && getJob(jb[0]);
    if (!j) return 0;
    if (!j.unlocked) {
      const ub = potential && JOB_UNLOCK[jb[0]] && game.bld.get(JOB_UNLOCK[jb[0]]);
      if (!ub || !ub.unlocked) return 0;
    }
    return jb[1] * (1 + eff(name + 'JobRatio')) * (1 + eff(name + 'Ratio')) * (game.village.happiness || 1) * tps();
  }

  // Income per second, counting catnip that can be refined into wood.
  // Expected titanium per second from zebra trades (game: 15% + 0.35%/ship chance, (1.5 + 0.03×ships) × volume),
  // limited by gold, slabs and catpower; zebras' standing −0.3 → ~70% of trades succeed.
  // opts (P3 what-ifs): { ships: ship count, goldAdd: extra gold per second }.
  function zebraTitaniumRate(opts) {
    opts = opts || {};
    const dip = game.diplomacy, z = dip && dip.get && dip.get('zebras');
    if (!z || !z.unlocked || !dip.getGoldCost) return 0;
    const ships = opts.ships !== undefined ? opts.ships : (res('ship') ? res('ship').value : 0);
    const vol = dip.getTradeVolume ? dip.getTradeVolume() : 1;
    const goldRate = Math.max(0, perTick('gold')) * tps() + (opts.goldAdd || 0);
    const slabRate = Math.max(0, perTick('minerals')) * tps() / 250 * (1 + craftRatio('slab'));
    const mpRate = Math.max(0, perTick('manpower')) * tps();
    const tradesPerSec = Math.min(goldRate / Math.max(1, dip.getGoldCost()), slabRate / (50 * vol), mpRate / Math.max(1, dip.getManpowerCost()));
    return tradesPerSec * 0.7 * Math.min(1, 0.15 + 0.0035 * ships) * (1.5 + 0.03 * ships) * vol;
  }

  function ratePerSec(name) {
    let rate = perTick(name) * tps();
    if (name === 'titanium') rate += zebraTitaniumRate();
    // Hunts turn catpower into furs/ivory in bursts; count them as income.
    if (name === 'furs' || name === 'ivory') {
      rate = Math.max(0, rate); // luxury upkeep only drains furs that sit in stock; hunts can be crafted right away
      const hr = eff('hunterRatio');
      const cp = Math.max(0, perTick('manpower')) * tps();
      rate += name === 'furs' ? cp * (0.40 + 0.325 * hr) : cp * (0.45 + 0.02 * hr) * (0.25 + 0.2 * hr);
    }
    if (name === 'wood') rate += Math.max(0, perTick('catnip') * tps()) / 100 * (1 + craftRatio('wood'));
    return rate;
  }
  function etaFor(prices) {
    return prices.reduce((m, p) => {
      const r = res(p.name);
      // Over storage now, but fits once the compendiums in the same price are held (capCredit): plain income time.
      if (r && r.maxValue > 0 && p.val > r.maxValue && capCredit(p.name, prices) > 0) {
        const rate = ratePerSec(p.name);
        return Math.max(m, rate > 0 ? Math.max(0, p.val - r.value) / rate : Infinity);
      }
      return Math.max(m, secondsFor(p.name, p.val));
    }, 0);
  }

  // Which capped resource blocks these prices (price above storage)?
  function storageBlock(prices) {
    for (const p of prices) {
      const r = res(p.name);
      if (r && r.maxValue > 0 && p.val > r.maxValue + capCredit(p.name, prices) && !CRAFTED.has(p.name)) return p.name;
    }
    return null;
  }
  // Held compendiums raise science storage by 10 each, up to the buildings' science storage (workshop.js
  // update: scienceMax += min(compendia×10, bld scienceMax)). A price that also needs compendiums (Electricity:
  // 75k science + 85 compendiums) gets that storage once they are crafted, so it is not storage-blocked.
  function capCredit(name, prices) {
    if (!S.compendiumCapCredit || name !== 'science') return 0;
    const cp = prices.find((q) => q.name === 'compedium');
    if (!cp) return 0;
    const have = res('compedium') ? res('compedium').value : 0;
    const cap = game.bld.getEffect('scienceMax') || 0;
    return Math.max(0, Math.min(cp.val * 10, cap) - Math.min(have * 10, cap));
  }

  // ===========================================================================
  // Buying
  // ===========================================================================
  // Spending ledger: what every resource was spent on (for tuning / the panel).
  state.spent = {};
  function record(what, prices) {
    const e = state.spent[what] = state.spent[what] || {};
    for (const p of prices) e[p.name] = (e[p.name] || 0) + p.val;
  }

  const STAGED = new Set(['pasture', 'aqueduct', 'library', 'warehouse', 'amphitheatre']);
  function buyBuilding(name) {
    const bld = game.bld.get(name);
    if (!bld) return false;
    const before = bld.val;
    const pricesBefore = bldPrices(name);
    try {
      const Cls = STAGED.has(name)
        ? resolveClass(['classes.ui.btn.StagingBldBtnController', 'com.nuclearunicorn.game.ui.StagingBldBtnController'])
        : resolveClass(['classes.ui.btn.BuildingBtnModernController', 'com.nuclearunicorn.game.ui.BuildingBtnModernController']);
      if (Cls) {
        const ctrl = new Cls(game);
        const model = ctrl.fetchModel({ building: name, key: name });
        if (model && model.enabled) {
          if (typeof ctrl.build === 'function') ctrl.build(model, 1);
          else ctrl.buyItem(model, {}, function () {});
        }
      }
    } catch (e) { console.warn('[KG Auto] controller build failed', name, e); }
    if (bld.val === before && game.bldTab && game.bldTab.children) {
      try {
        const btn = game.bldTab.children.find((b) => b.model && b.model.metadata && b.model.metadata.name === name);
        if (btn && btn.model.enabled) btn.controller.buyItem(btn.model, {}, function () {});
      } catch (e) { /* ignore */ }
    }
    if (bld.val > before) record('bld:' + name, pricesBefore);
    return bld.val > before;
  }

  function buyResearchLike(kind, name) {
    const meta = kind === 'tech' ? game.science.get(name) : game.workshop.get(name);
    if (!meta || meta.researched) return false;
    const pricesBefore = kind === 'tech' ? game.science.getPrices(meta) : (game.workshop.getPrices ? game.workshop.getPrices(meta) : meta.prices);
    const Cls = kind === 'tech'
      ? resolveClass(['com.nuclearunicorn.game.ui.TechButtonController', 'classes.ui.btn.TechButtonController'])
      : resolveClass(['com.nuclearunicorn.game.ui.UpgradeButtonController', 'classes.ui.btn.UpgradeButtonController']);
    if (!Cls) return false;
    try {
      const ctrl = new Cls(game);
      const model = ctrl.fetchModel({ id: name });
      if (model && model.enabled) ctrl.buyItem(model, {}, function () {});
    } catch (e) { console.warn('[KG Auto] buy failed', kind, name, e); }
    if (meta.researched) record(kind + ':' + name, pricesBefore);
    return !!meta.researched;
  }

  // ===========================================================================
  // Food model
  // ===========================================================================
  const SEASON_MOD = [1.5, 1, 1, 0.25];

  function catnipModel() {
    const kittens = kittenCount();
    const demand = 0.85 * Math.max(0, 1 + eff('catnipDemandRatio'));
    const consumption = kittens * demand;
    let modNow = SEASON_MOD[game.calendar.season] || 1;
    try { if (game.calendar.getWeatherMod) modNow = game.calendar.getWeatherMod({ name: 'catnip' }) || modNow; } catch (e) { /* keep */ }
    modNow = Math.max(modNow, 0.05);
    // Game formula: production = (fields × season modifier + farmers' output) × global ratios.
    // Only the FIELDS part changes with the season; farmers work at full strength all year.
    let para = 0;
    try { para = game.prestige.getParagonProductionRatio() || 0; } catch (e) { /* none */ }
    const M = (1 + eff('catnipGlobalRatio')) * (1 + eff('catnipRatio')) * (1 + eff('catnipRatioReligion')) * (1 + eff('catnipSuperRatio')) * (1 + para);
    const fields = eff('catnipPerTickBase') * M; // season-neutral field output
    const farmer = getJob('farmer');
    const farmers = farmer ? farmer.value : 0;
    let jobProd = 0;
    try { jobProd = (game.village.getResProduction() || {}).catnip || 0; } catch (e) { /* none */ }
    const happiness = game.village.happiness || 1;
    const perFarmer = (farmers > 0 && jobProd > 0 ? jobProd / farmers : happiness) * (1 + eff('catnipJobRatio')) * M;
    // Everything that is not fields (farmers included), from the real current income.
    const other = perTick('catnip') + consumption - fields * modNow;
    const base = fields + other; // legacy (season-average-ish), kept for callers that only need a rough size
    return { kittens, demand, base, fields, other, perFarmer, farmers, farmerUnlocked: !!(farmer && farmer.unlocked) };
  }

  // Catnip production per tick in a season, with optional changes (farmers, extra field output, extra other output).
  function prodAt(m, season, farmerDelta, extraField, extraOther) {
    return (m.fields + (extraField || 0)) * SEASON_MOD[season] + m.other + (farmerDelta || 0) * m.perFarmer + (extraOther || 0);
  }

  // Simulate catnip stock until the end of the next winter. Returns the lowest stock reached.
  function forecastMinStock(m, opts) {
    const extraKittens = opts.extraKittens || 0;
    const farmerDelta = opts.farmerDelta || 0;
    const extraBase = opts.extraBase || 0;
    const fill = opts.fillToCapacity !== false; // kittens grow to max capacity on their own
    const kittens = Math.max(m.kittens, fill ? maxKittens() : m.kittens) + extraKittens;
    const cons = kittens * m.demand;
    const extraOther = opts.extraOther || 0;
    const cap = (res('catnip').maxValue || Infinity) + (opts.extraCap || 0);
    let stock = res('catnip').value;
    let minStock = stock;
    let season = game.calendar.season;
    let daysLeft = 100 - (game.calendar.day || 0);
    let wintersSeen = 0;
    for (let i = 0; i < 9 && wintersSeen < (season === 3 ? 2 : 1); i++) {
      const net = prodAt(m, season, farmerDelta, extraBase, extraOther) - cons;
      const ticks = daysLeft * 10;
      if (net < 0) {
        stock += net * ticks;
        minStock = Math.min(minStock, stock);
      } else {
        stock = Math.min(cap, stock + net * ticks);
      }
      if (season === 3) wintersSeen++;
      season = (season + 1) % 4;
      daysLeft = 100;
    }
    return minStock;
  }

  function foodMargin() { return Math.max(50, (res('catnip').maxValue || 0) * S.foodMargin); }

  // Farmers, per season (user's rule): the fewest farmers that keep catnip income slightly above 0.
  // Winter can't be positive early on, so the stock carries it: before winter, enough farmers that the
  // stock at winter start covers the winter shortfall; in winter, enough to last until spring.
  function farmersNeeded(m, opts) {
    opts = opts || {};
    if (!m.farmerUnlocked) return 0;
    const total = Math.max(m.kittens, maxKittens()) + (opts.extraKittens || 0);
    const cons = total * m.demand;
    const net = (f, season) => prodAt(m, season, f - m.farmers) - cons;
    const cap = res('catnip').maxValue || Infinity;
    const stock = res('catnip').value;
    const season = game.calendar.season;
    const daysLeft = 100 - (game.calendar.day || 0);
    const eps = cons * 0.02; // "slightly above 0" (user's rule)
    const minPositive = (s2) => { let f = 0; while (f < total && net(f, s2) < eps) f++; return f; };
    let f = minPositive(season);
    if (net(f, season) >= eps) {
      // Positive this season. If winter can't be positive within the allowed share, fill the stock before it.
      if (season !== 3 && minPositive(3) > Math.floor(total * S.foodShareMax)) {
        const winterF = Math.floor(total * S.foodShareMax);
        const stockAtWinter = (ff) => {
          let st = stock;
          for (let s2 = season; s2 < 3; s2++) st = Math.min(cap, st + net(ff, s2) * (s2 === season ? daysLeft : 100) * 10);
          return st;
        };
        while (f < total && stockAtWinter(f) + net(winterF, 3) * 1000 < foodMargin() && stockAtWinter(f) < cap * 0.99) f++;
      }
      return f;
    }
    // Can't be positive even with everyone farming: enough to last until the season ends.
    for (let g = 0; g <= total; g++) if (stock + net(g, season) * daysLeft * 10 >= foodMargin()) return g;
    return total;
  }

  // Steady-state food check used for housing decisions (independent of the current stock):
  // with the max farmer share, a full year must produce what the village eats, and the
  // winter deficit must fit in catnip storage. Returns the shortfall in catnip (0 = sustainable).
  function foodShortfall(m, opts) {
    opts = opts || {};
    const kittens = Math.max(m.kittens, maxKittens()) + (opts.extraKittens || 0);
    const farmers = m.farmerUnlocked ? Math.max(1, Math.floor(kittens * S.foodShareMax)) : 0;
    const cons = kittens * m.demand;
    const cap = (res('catnip').maxValue || 0) + (opts.extraCap || 0);
    const p = (s2) => prodAt(m, s2, farmers - m.farmers, opts.extraBase || 0, opts.extraOther || 0);
    const yearly = (p(0) + p(1) + p(2) + p(3)) * 1000 - cons * 4000;
    const winterDeficit = Math.max(0, cons - p(3)) * 1000;
    return Math.max(0, -yearly) + Math.max(0, winterDeficit - cap * (1 - S.foodMargin));
  }

  function foodSafeWith(m, extraKittens) { return foodShortfall(m, { extraKittens }) <= 0; }

  // Best food building = biggest reduction of the shortfall per second of waiting.
  // Barns count too: when the winter deficit is bigger than catnip storage, more fields can't help.
  function bestFoodBuilding(m, extraKittens) {
    extraKittens = extraKittens || 0;
    const kittens = Math.max(m.kittens, maxKittens()) + extraKittens;
    const before = foodShortfall(m, { extraKittens });
    const options = [];
    const add = (name, extra) => {
      const b = game.bld.get(name);
      if (!b || !b.unlocked) return;
      const gain = before - foodShortfall(m, Object.assign({ extraKittens }, extra));
      if (gain <= 1) return;
      const prices = bldPrices(name);
      if (storageBlock(prices)) return;
      const eta = Math.max(1, etaFor(prices));
      options.push({ name, prices, eta, score: gain / eta });
    };
    add('field', { extraBase: 0.125 * (1 + eff('catnipRatio')) });
    add('aqueduct', { extraBase: 0.03 * m.fields, extraOther: 0.03 * Math.max(0, m.other) });
    add('pasture', { extraOther: 0.005 * kittens * 0.85 });
    add('barn', { extraCap: 5000 * (1 + eff('barnRatio')) });
    options.sort((a, b) => b.score - a.score);
    return options[0] || null;
  }

  // Forecast results are cached and recomputed only when something that matters changes:
  // kittens, capacity, season/year, food/storage buildings, upgrades or techs.
  const foodCache = { key: '', memo: {}, m: null, runs: 0 };
  function foodKey(m) {
    const b = (n) => { const x = game.bld.get(n); return x ? x.val : 0; };
    return [m.kittens, maxKittens(), game.calendar.season, game.calendar.year, b('field'), b('aqueduct'), b('pasture'),
      b('barn'), b('warehouse'), b('harbor'), game.workshop.upgrades.filter((u) => u.researched).length,
      game.science.techs.filter((t) => t.researched).length].join('|');
  }
  function memoFood(m, name, fn) {
    const k = foodKey(m);
    if (k !== foodCache.key) { foodCache.key = k; foodCache.memo = {}; foodCache.m = m; foodCache.runs++; }
    if (!(name in foodCache.memo)) foodCache.memo[name] = fn(foodCache.m);
    return foodCache.memo[name];
  }
  const fcFarmers = (m) => memoFood(m, 'fNeed', (mm) => farmersNeeded(mm));
  const fcSafe = (m, extra) => memoFood(m, 'safe' + extra, (mm) => foodSafeWith(mm, extra));
  const fcBest = (m, extra) => memoFood(m, 'best' + extra, (mm) => bestFoodBuilding(mm, extra));
  const fcMin = (m) => memoFood(m, 'min0', (mm) => forecastMinStock(mm, {}));

  // ===========================================================================
  // Bootstrap phase: fields -> refine catnip into wood -> first huts and woodcutters.
  // Ends (for this page load) once woodcutters out-produce what refining adds.
  // ===========================================================================
  function isBootstrap() {
    if (state.bootstrapDone) return false;
    const hut = game.bld.get('hut');
    const woodRate = perTick('wood');
    const refineRate = Math.max(0, perTick('catnip')) / 100 * (1 + craftRatio('wood'));
    if (hut && hut.val >= 1 && woodRate > 0 && woodRate >= refineRate) {
      state.bootstrapDone = true;
      log('Bootstrap finished: woodcutters out-produce refining');
      return false;
    }
    return true;
  }

  // Catnip that must stay in stock to get through the coming winter: winter deficit minus
  // the net catnip still produced before winter starts, plus the safety margin.
  function winterReserve(m) {
    const kittens = Math.max(m.kittens, maxKittens());
    const cons = kittens * m.demand;
    const season = game.calendar.season;
    const day = game.calendar.day || 0;
    const winterNet = prodAt(m, 3) - cons;
    if (season === 3) return Math.max(0, -winterNet * (100 - day) * 10) + foodMargin();
    let gain = 0;
    for (let s = season; s < 3; s++) gain += (prodAt(m, s) - cons) * (s === season ? 100 - day : 100) * 10;
    const need = Math.max(0, -winterNet * 1000);
    return Math.min(res('catnip').maxValue || Infinity, Math.max(0, need - gain) + foodMargin());
  }

  function bootstrapFields() {
    const b = game.bld.get('field');
    if (!b || !b.unlocked) return false;
    const prices = bldPrices('field');
    const cost = prices[0].val;
    const perSec = 0.125 * (1 + eff('catnipRatio')) * tps();
    if (cost / perSec > S.bootstrapFieldPayback || !canAfford(prices)) return false;
    if (buyBuilding('field')) { log(`Bootstrap: catnip field #${b.val}`); return true; }
    return false;
  }

  // ===========================================================================
  // Housing planner
  // ===========================================================================
  const HOUSING = { hut: 2, logHouse: 1, mansion: 1 };

  // Greedy: add the cheapest next kitten (in seconds of current production) until the goal.
  // Price ratio of a housing building after an extra price-ratio effect (game applies diminishing returns).
  function ratioWith(name, extraEffect) {
    const r = game.bld.getPriceRatio(name);
    if (!extraEffect) return r;
    const base = game.bld.getBuildingExt(name).get('priceRatio');
    const diff = eff(name + 'PriceRatio') + eff('priceRatio') + eff('mapPriceReduction') + extraEffect;
    return base + game.getLimitedDR(diff, base - 1);
  }

  function planHousing(ratioEffects) {
    ratioEffects = ratioEffects || {};
    const target = S.goal.targetKittens;
    let totalSecs = 0;
    let capacity = maxKittens();
    const extra = { hut: 0, logHouse: 0, mansion: 0 };
    const steps = [];
    // Seconds-per-price of each building's next copy: only the chosen building's count moves, the others are reused.
    // Lives for this call only (nothing in the loop changes game state).
    const known = {};
    let guard = 0;
    while (capacity < target && guard++ < 400) {
      let best = null;
      for (const name of Object.keys(HOUSING)) {
        const b = game.bld.get(name);
        if (!b || !b.unlocked) continue;
        let secs = known[name];
        if (secs === undefined) {
          let prices;
          try { prices = bldPrices(name, extra[name]); } catch (e) { continue; }
          if (ratioEffects[name]) {
            const k = Math.pow(ratioWith(name, ratioEffects[name]) / game.bld.getPriceRatio(name), b.val + extra[name]);
            prices = prices.map((p) => ({ name: p.name, val: p.val * k }));
          }
          // Production-seconds per kitten, ignoring what we already hold (plan-level cost).
          secs = 0;
          for (const p of prices) {
            const rate = Math.max(ratePerSec(p.name), 2 * perWorkerSec(p.name));
            const r = res(p.name);
            let s;
            if (CRAFTED.has(p.name)) s = secondsFor(p.name, p.val + (r ? r.value : 0));
            else s = rate > 0 ? p.val / rate : Infinity;
            if (r && r.maxValue > 0 && p.val > r.maxValue) s *= 1.5; // needs storage first
            secs = Math.max(secs, s);
          }
          known[name] = secs;
        }
        const perKitten = secs / HOUSING[name];
        if (!best || perKitten < best.perKitten) best = { name, perKitten };
      }
      if (!best || !isFinite(best.perKitten)) break;
      delete known[best.name];
      totalSecs += best.perKitten * HOUSING[best.name];
      extra[best.name]++;
      capacity += HOUSING[best.name];
      steps.push(best.name);
    }
    const counts = {};
    for (const name of Object.keys(HOUSING)) {
      const b = game.bld.get(name);
      counts[name] = { have: b ? b.val : 0, plan: (b ? b.val : 0) + extra[name] };
    }
    return { counts, steps, reachable: capacity >= target, capacityPlanned: capacity, totalSecs };
  }

  // ===========================================================================
  // Economy in kitten work-time (worker-seconds). Cost = worker-seconds to produce a price;
  // value of a building = worker-seconds it saves per second; payback = cost / value.
  // ===========================================================================
  function wsRate(name, potential) {
    if (name === 'catnip') {
      const f = getJob('farmer');
      if (!f || !f.unlocked) return 0;
      return (1 + eff('catnipJobRatio')) * (1 + eff('catnipRatio')) * (game.village.happiness || 1) * tps() * 0.94;
    }
    return perWorkerSec(name, potential);
  }
  // A resource no job makes (gold, iron from smelters, titanium from trades): its price is seconds of its income.
  // One such second is the whole village's flow of it, not one worker's: scale by nonJobShare × kittens (≥ 1),
  // unless the resource sits at its cap (spare stock is nearly free).
  function nonJobFactor(name) {
    const k = Number(S.nonJobShare) || 0;
    if (!(k > 0) || name === 'furs' || name === 'ivory') return 1; // hunt loot: priced through hunters' catpower
    const r = res(name);
    if (r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger) return 1;
    return Math.max(1, k * kittenCount());
  }
  // Worker-seconds to produce these prices (crafted → inputs; non-job resources → seconds at current income).
  function costWS(prices, depth, potential) {
    depth = depth || 0;
    let total = 0;
    for (const p of prices) {
      if (CRAFTED.has(p.name) && depth < 3) {
        const c = game.workshop.getCraft(p.name);
        if (c) { total += costWS(c.prices.map((q) => ({ name: q.name, val: q.val * p.val / (1 + craftRatio(p.name)) })), depth + 1, potential); continue; }
      }
      const w = wsRate(p.name, potential);
      if (w > 0) { total += p.val / w; continue; }
      const r = ratePerSec(p.name);
      total += r > 0 ? p.val / r * nonJobFactor(p.name) : Infinity;
    }
    return total;
  }
  // How much a resource is worth right now: goals' unmet need measured in seconds of current income.
  // The bottleneck resource counts fully, others in proportion; unneeded or full resources barely count.
  function needTimes() {
    const key = Math.floor(gameNow() / 10000);
    if (state.needTimesKey === key && state.needTimes) return state.needTimes;
    const t = {};
    const needs = state.goalNeedsAll || {};
    const add = (name, amount, depth) => {
      if (CRAFTED.has(name) && depth < 3) {
        const c = game.workshop.getCraft(name);
        if (c) { c.prices.forEach((q) => add(q.name, q.val * amount / (1 + craftRatio(name)), depth + 1)); return; }
      }
      const r = res(name);
      const missing = amount - (r ? r.value : 0);
      if (missing <= 0) return;
      const rate = ratePerSec(name);
      t[name] = Math.max(t[name] || 0, rate > 0 ? missing / rate : 1e7);
    };
    for (const [name, need] of Object.entries(needs)) add(name, need, 0);
    if (S.fullValue && S.fullValueT130Needs && t130On()) {
      try { for (const [name, need] of Object.entries(T130.needs())) add(name, need, 0); } catch (e) { /* no T130 bill */ }
    }
    state.needTimes = t; state.needTimesKey = key;
    return t;
  }
  function usefulness(name, floor) {
    const r = res(name);
    if (r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger) return 0.05;
    const t = needTimes();
    const max = Math.max(1, ...Object.values(t));
    return Math.max(floor === undefined ? S.usefulFloor : floor, (t[name] || 0) / max);
  }
  // Average crafted-input flow in worker-seconds per second (for workshops).
  function craftFlowWS() {
    let ws = 0;
    for (const [k, v] of Object.entries(state.spent || {})) {
      if (!k.startsWith('craft:') || k === 'craft:wood') continue;
      ws += costWS(Object.entries(v).map(([n, val]) => ({ name: n, val })));
    }
    const secs = Math.max(600, gameNow() / 1000);
    return isFinite(ws) ? ws / secs : 0;
  }
  function valueWS(b, wanted) {
    const e = bldEffects(b);
    let v = 0;
    for (const name of ['wood', 'minerals', 'science', 'catnip']) {
      const w = wsRate(name);
      if (!(w > 0)) continue;
      const u = usefulness(name);
      const ratio = e[name + 'Ratio'] || 0;
      if (ratio > 0) {
        const income = name === 'catnip' ? Math.max(0, perTick('catnip') + kittenCount() * 0.85) * tps() : Math.max(0, perTick(name)) * tps();
        v += ratio * income / w * u;
      }
      const base = (e[name + 'PerTickBase'] || 0) + (e[name + 'PerTickAutoprod'] || 0);
      if (base > 0) v += base * tps() * (1 + eff(name + 'Ratio')) / w * u;
      const con = e[name + 'PerTickCon'] || 0;
      if (con < 0) v += con * tps() / w;
    }
    // P3: resources no job makes (smelter/calciner iron, calciner titanium, smelter gold, coal, oil), priced like
    // costWS prices them: income-seconds x nonJobFactor. Skipped while there is no income (no price to compare).
    if ((S.shipInvest || S.goldValue) && !S.fullValue) {
      for (const name of ['iron', 'titanium', 'gold', 'coal', 'oil']) {
        const r = ratePerSec(name);
        if (!(r > 0)) continue;
        const k = nonJobFactor(name) / r;
        const base = (e[name + 'PerTickBase'] || 0) + (e[name + 'PerTickAutoprod'] || 0) + (e[name + 'PerTickProd'] || 0);
        if (base > 0) v += base * tps() * (1 + eff(name + 'Ratio')) * k * usefulness(name);
        const con = e[name + 'PerTickCon'] || 0;
        if (con < 0) v += con * tps() * k;
      }
    }
    if ((e.catnipDemandRatio || 0) < 0 && wsRate('catnip') > 0) v += -e.catnipDemandRatio * kittenCount() * 0.85 * tps() / wsRate('catnip');
    if ((e.craftRatio || 0) > 0) v += e.craftRatio / (1 + eff('craftRatio')) * craftFlowWS();
    return v;
  }
  // P4: happiness gained by one more b (exact game probe, reverted). Cached per building per needTimes window.
  function happyDelta(b) {
    const e = bldEffects(b);
    if (!(e.happiness || e.unhappinessRatio)) return 0;
    const key = Math.floor(gameNow() / 10000);
    state.happyCache = state.happyCache && state.happyCache.key === key ? state.happyCache : { key, v: {} };
    if (b.name in state.happyCache.v) return state.happyCache.v[b.name];
    const h0 = game.village.happiness || 0, val = b.val, on = b.on;
    let h1 = h0;
    try {
      b.val++; if (typeof b.on === 'number') b.on++;
      game.updateCaches(); game.village.updateHappines();
      h1 = game.village.happiness || 0;
    } catch (err) { h1 = h0; }
    finally { b.val = val; b.on = on; game.updateCaches(); game.village.updateHappines(); }
    const d = isFinite(h1 - h0) ? h1 - h0 : 0;
    state.happyCache.v[b.name] = d;
    return d;
  }
  // P4: valueWS + every other resource (priced like costWS, weighted by usefulness), global ratios and happiness.
  function valueFull(b, wanted) {
    const e = bldEffects(b);
    let v = valueWS(b, wanted);
    const prodE = game.resPool.energyProd || 0, consE = game.resPool.energyCons || 0;
    if ((e.energyConsumption || 0) > 0 && prodE - consE < e.energyConsumption) return 0;
    const OLD4 = new Set(['wood', 'minerals', 'science', 'catnip']);
    const priceCache = {};
    const price = (n) => {
      if (!(n in priceCache)) { let p; try { p = costWS([{ name: n, val: 1 }]); } catch (err) { p = Infinity; } priceCache[n] = p; }
      return priceCache[n];
    };
    const fl = Number(S.fullValueFloor) || 0;
    const uOf = (n) => OLD4.has(n) ? usefulness(n) : usefulness(n, fl);
    for (const r of game.resPool.resources) {
      const n = r.name;
      if (OLD4.has(n)) continue;
      const p = price(n);
      if (!(p > 0) || !isFinite(p)) continue;
      const u = uOf(n);
      const prod = (e[n + 'PerTickBase'] || 0) + (e[n + 'PerTickAutoprod'] || 0) + (e[n + 'PerTickProd'] || 0) + (e[n + 'PerTick'] || 0);
      if (prod > 0) v += prod * tps() * (1 + eff(n + 'Ratio')) * p * u;
      const ratio = e[n + 'Ratio'] || 0;
      if (ratio > 0) v += ratio * Math.max(0, perTick(n)) * tps() / (1 + eff(n + 'Ratio')) * p * u;
      const con = e[n + 'PerTickCon'] || 0;
      if (con < 0) v += con * tps() * p;
    }
    const kg = Number(S.fullValueGlobalK) || 0;
    if (kg > 0 && ((e.magnetoRatio || 0) > 0 || (e.productionRatio || 0) > 0)) {
      let inc = 0;
      for (const r of game.resPool.resources) {
        if (r.name === 'catnip') continue;
        const p = price(r.name);
        if (!(p > 0) || !isFinite(p)) continue;
        inc += Math.max(0, perTick(r.name)) * tps() * p * uOf(r.name);
      }
      for (const k of ['magnetoRatio', 'productionRatio']) if ((e[k] || 0) > 0) v += kg * e[k] / (1 + eff(k)) * inc;
    }
    const kh = Number(S.fullValueHappyK) || 0;
    const h = game.village.happiness || 1;
    if (kh > 0) {
      const dh = happyDelta(b);
      if (dh) {
        const resOf = {};
        for (const [rn, jb] of Object.entries(JOB_BASE)) resOf[jb[0]] = rn;
        resOf.farmer = 'catnip';
        let w = 0;
        for (const j of game.village.jobs) if (j.value > 0) w += j.value * (resOf[j.name] ? uOf(resOf[j.name]) : fl);
        v += kh * dh / h * w;
      }
    }
    return isFinite(v) ? v : 0;
  }
  // Payback of one more kitten of housing: cost per kitten / (worker gained − farmer-time to feed it).
  function housingPayback(name) {
    const b = game.bld.get(name);
    if (!b || !b.unlocked) return null;
    const prices = bldPrices(name);
    let feed = wsRate('catnip') > 0 ? 0.85 * tps() / wsRate('catnip') : 0;
    // Food already produced in surplus (fields, year average) feeds new kittens for free; only the
    // uncovered part costs farmer time. (Before: every kitten was charged a farmer → huts looked
    // worse than libraries early while catnip sat at its cap.)
    const m = state.m;
    if (S.feedFromSurplus && m && m.demand > 0) {
      const kits = Math.max(m.kittens, maxKittens());
      let p = 0;
      for (let k = 0; k < 4; k++) p += prodAt(m, k);
      const surplus = p / 4 - kits * m.demand;
      feed *= 1 - Math.min(1, Math.max(0, surplus / (HOUSING[name] * m.demand)));
    }
    const gain = Math.max(0.05, (game.village.happiness || 1) - feed);
    let perKitten = costWS(prices) / HOUSING[name];
    if (!isFinite(perKitten) && S.potentialSources) {
      // A resource has no income yet (minerals before the first mine): price it as if its job ran,
      // plus the building that unlocks the job. The executor then builds that source (missingSource).
      let unlock = 0;
      for (const p of prices) {
        const jb = JOB_BASE[p.name], j = jb && getJob(jb[0]);
        if (j && !j.unlocked && JOB_UNLOCK[jb[0]]) unlock += costWS(bldPrices(JOB_UNLOCK[jb[0]]));
      }
      perKitten = (costWS(prices, 0, true) + unlock) / HOUSING[name];
    }
    return { name, prices, payback: perKitten / gain, perKitten };
  }
  // Priority weights (S.pw): multiplier of a candidate's score / payback. Exactly 1 when all weights are 0.
  function pwMult(c) {
    const w = (k) => Number(S.pw && S.pw[k]) || 0;
    let s = w('kind_' + (c.why && c.why.includes('storage') ? 'storage' : c.kind)) + w(c.name);
    if (c.prices) {
      const eta = isFinite(c.eta) ? Math.max(-1, Math.min(1, Math.log2((c.eta + 5) / 600) / 4)) : 1;
      s += w('feat_eta') * eta;
      if (c.chainKey) s += w('feat_chain');
      if (c.prices.some((p) => p.name === 'science')) s += w('feat_science');
      if (c.prices.some((p) => CRAFTED.has(p.name))) s += w('feat_crafted');
    }
    return Math.pow(2, -s);
  }

  function economyOptions() {
    const wanted = wantedResources();
    const opts = [];
    // Storage the option needs before it fits is part of its cost (huts at 82k wood need warehouses first).
    const storageCost = (prices) => {
      const blk = storageBlock(prices);
      if (!blk) return 0;
      const st = storageFor(blk, (prices.find((x) => x.name === blk) || {}).val);
      return st ? st.total : Infinity;
    };
    for (const name of Object.keys(HOUSING)) {
      const h = housingPayback(name);
      if (!h || !isFinite(h.payback)) continue;
      const extra = storageCost(h.prices);
      if (!isFinite(extra)) continue;
      const payback = h.payback * (1 + extra / (h.perKitten * HOUSING[name]));
      opts.push({ kind: 'housing', name, payback, why: `+${HOUSING[name]} kittens, ${Math.round(h.perKitten + extra / HOUSING[name])} worker-s per kitten${extra ? ' incl. storage' : ''}` });
    }
    // Opening book (BACKLOG 1, flags default OFF): below t130MinKittens, tilt invest payback toward wood/housing.
    const opening = kittenCount() < (Number(S.t130MinKittens) || 0);
    let foodCovered = false;
    if (opening && S.openingFoodCap && state.m && state.m.demand > 0) {
      const m = state.m, kits = Math.max(m.kittens, maxKittens());
      let p = 0;
      for (let k = 0; k < 4; k++) p += prodAt(m, k);
      foodCovered = p / 4 >= (kits + 2) * m.demand;
    }
    for (const b of game.bld.buildingsData) {
      if (!b.unlocked || HOUSING[b.name] || upkeepTooHigh(b)) continue;
      const v = S.fullValue ? valueFull(b, wanted) : valueWS(b, wanted);
      if (!(v > 0)) continue;
      const bp = bldPrices(b.name);
      const cost = costWS(bp) + storageCost(bp);
      let pb = cost / v;
      if (opening) {
        if (S.openingWoodFirst && (b.name === 'library' || b.name === 'academy')) pb *= Number(S.openingSciPenalty) || 3;
        if (S.constructionEarly && (b.name === 'lumberMill' || b.name === 'workshop')) pb *= Number(S.openingWoodBonus) || 0.5;
        if (foodCovered && (b.name === 'field' || b.name === 'aqueduct' || b.name === 'pasture')) pb *= 4;
      }
      if (isFinite(pb) && pb <= S.paybackMaxSec) opts.push({ kind: 'invest', name: b.name, payback: pb, why: `pays back in ${fmtTime(pb)}` });
    }
    opts.sort((a, b) => a.payback * pwMult(a) - b.payback * pwMult(b));
    state.economy = opts.slice(0, 6);
    return opts;
  }

  // ===========================================================================
  // Executor: choose one target
  // ===========================================================================
  // A building whose upkeep would eat more than half of a resource's current income is not affordable to run.
  // Effects of a building, including staged buildings (library, amphitheatre, pasture, aqueduct, warehouse).
  function bldEffects(b) {
    if (b.stages && b.stages.length) {
      const st = b.stages[b.stage || 0];
      if (st && st.effects) return st.effects;
    }
    return b.effects || {};
  }

  function upkeepTooHigh(b) {
    const effects = bldEffects(b);
    for (const key of Object.keys(effects)) {
      if (!key.endsWith('PerTickCon') || !(effects[key] < 0)) continue;
      const resName = key.slice(0, -'PerTickCon'.length);
      if (perTick(resName) < -effects[key] * 2) return resName;
    }
    return null;
  }

  function candidate(kind, name, weight, why) {
    const b = game.bld.get(name);
    if (!b || !b.unlocked) return null;
    if (kind !== 'food' && upkeepTooHigh(b)) return null;
    const prices = bldPrices(name);
    const block = storageBlock(prices);
    const eta = block ? Infinity : etaFor(prices);
    return { kind, name, label: b.label || name, prices, eta, block, weight, why, score: (eta + 5) / weight };
  }

  // Storage for `need` of resName. Greedy mix: every building that raises the cap (and every craftable that
  // does, see craftStorageGain) is an option; each step takes the option whose next unit costs the least per
  // storage point (prices rise with every unit), until the missing storage is covered. The first step returned
  // is the cheapest unit now. No count cap: the whole mix may cost at most storageMaxSec of the village's work
  // (worker-seconds / kittens, so it scales with income); above that the goal is out of reach for now (null).
  // Chain (storageChain): a storage building whose own price doesn't fit another resource's storage (libraries
  // at 95k wood > 90k wood cap) counts with that storage's cost added; the step returned is then the other
  // storage (barns/warehouses). One level deep.
  // Research-path techs get the full budget; other goals (policies, buildings, upgrades, housing) a share of it.
  function storageBudget(forTech) { return (Number(S.storageMaxSec) || 0) * (forTech ? 1 : Number(S.storageOtherShare) || 0) * Math.max(1, kittenCount()); }
  function storageFor(resName, need, depth, forTech) {
    depth = depth || 0;
    const r = res(resName);
    const missing = Math.max(1, (need || 0) - (r ? r.maxValue : 0));
    const budget = storageBudget(forTech);
    const opts = [];
    // P2b boosters: cap = base x (1 + <res>MaxRatio); additive options add x (1 + ratio), ratio options x base.
    const boost = !!S.storageBoosters && depth === 0 && !!r && r.maxValue > 0;
    const ratioKey = resName + 'MaxRatio';
    let ratio = boost ? (game.getEffect(ratioKey) || 0) : 0;
    let base = boost ? r.maxValue / (1 + ratio) : 0;
    if (boost) {
      for (const b of game.bld.buildingsData) {
        const ra = bldEffects(b)[ratioKey] || 0;
        if (!(ra > 0) || HOUSING[b.name]) continue;
        let unlock = null;
        if (!b.unlocked) {
          // Locked by unlockRatio only (ziggurat): the first step is crafting the missing price items.
          const t = unlockBy().bld[b.name];
          if (!(Number(b.unlockRatio) > 0) || (t && !(game.science.get(t) || {}).researched)) continue;
          for (const q of bldPrices(b.name, 0)) {
            const have = res(q.name) ? res(q.name).value : 0;
            if (have >= q.val * b.unlockRatio) continue;
            const cr = game.workshop.getCraft(q.name);
            if (!cr || !cr.unlocked) { unlock = false; break; }
            if (!unlock) unlock = q.name;
          }
          if (unlock === false || !unlock) continue;
        }
        const c = b.unlocked ? candidate('storage', b.name, 3, `raise ${resName} storage`) : null;
        if (b.unlocked && (!c || c.block)) continue;
        opts.push({ b, c, ratio: ra, unlock, k: 0, subPaid: 0 });
      }
      const ru = resName === 'culture' && S.storageBasilica !== false && game.religion && game.religion.getRU && game.religion.getRU('basilica');
      if (ru && !(ru.on > 0) && (game.religion.faith || 0) >= (ru.faith || 0)) {
        let prices = ru.prices;
        try { const m = ruModel('basilica'); if (m && m.model.prices) prices = m.model.prices; } catch (e) { /* keep */ }
        const temples = (game.bld.get('temple') || {}).val || 0;
        const cost = costWS(prices);
        if (temples > 0 && !storageBlock(prices) && isFinite(cost)) opts.push({ ru, prices, basilica: 125 * temples, cost, k: 0 });
      }
    }
    for (const b of game.bld.buildingsData) {
      if (!b.unlocked || HOUSING[b.name]) continue;
      const add = bldEffects(b)[resName + 'Max'] || 0;
      if (!(add > 0)) continue;
      const c = candidate('storage', b.name, 3, `raise ${resName} storage`);
      if (!c) continue;
      if (c.block && (!S.storageChain || depth > 0 || c.block === resName)) continue;
      opts.push({ b, c, add, k: 0, subPaid: 0, sub: null });
    }
    if (S.craftStorage && depth === 0) {
      for (const item of CRAFT_STORAGE) {
        const cr = game.workshop.getCraft(item);
        if (!cr || !cr.unlocked || !(craftStorageGain(item, resName, 1) > 0)) continue;
        const prices = cr.prices.map((q) => ({ name: q.name, val: q.val }));
        if (storageBlock(prices)) continue;
        // A craft that eats the resource it stores (manuscripts from culture, compendiums from science) only when a
        // goal needs the item anyway (Electricity's compendiums): as plain storage it cost kittens (gate late 62 → 59).
        if (prices.some((q) => q.name === resName) && !craftOnPath(item)) continue;
        const cost = costWS(prices);
        if (!isFinite(cost)) continue;
        opts.push({ item, prices, out: 1 + craftRatio(item), cost, k: 0 });
      }
    }
    // Next unit of an option: { cost, add } (cost in worker-seconds incl. chained storage), or null.
    const next = (o) => {
      if (o.ru) return o.k ? null : { cost: o.cost, add: o.basilica };
      if (o.ratio) { const cost = costWS(bldPrices(o.b.name, o.k), -1); return isFinite(cost) ? { cost, add: o.ratio } : null; }
      if (o.item) {
        const add = craftStorageGain(o.item, resName, (o.k + 1) * o.out) - craftStorageGain(o.item, resName, o.k * o.out);
        return add > 0 ? { cost: o.cost, add } : null;
      }
      const pr = bldPrices(o.b.name, o.k);
      let cost = costWS(pr);
      if (o.c.block) {
        const val = (pr.find((x) => x.name === o.c.block) || {}).val;
        const sub = storageFor(o.c.block, val, depth + 1, forTech);
        if (!sub) return null;
        cost += Math.max(0, sub.total - o.subPaid);
        return isFinite(cost) ? { cost, add: o.add, subTotal: sub.total, sub } : null;
      }
      return isFinite(cost) ? { cost, add: o.add } : null;
    };
    for (const o of opts) o.n = next(o);
    let covered = 0, total = 0, steps = 0, first = null;
    const mix = {};
    // Effective cap gain of an option's next unit (boosters: ratio options scale the base, others are scaled by it).
    const gain = (o) => !boost ? o.n.add : (o.ratio ? o.n.add * base : o.n.add * (1 + ratio));
    while (covered < missing) {
      let pick = null, pg = 0;
      for (const o of opts) { if (!o.n) continue; const g = gain(o); if (g > 0 && (!pick || o.n.cost / g < pick.n.cost / pg)) { pick = o; pg = g; } }
      if (!pick) break;
      total += pick.n.cost;
      if (total > budget) break;
      if (boost) { if (pick.ratio) ratio += pick.n.add; else base += pick.n.add; covered = base * (1 + ratio) - r.maxValue; }
      else covered += pick.n.add;
      steps++;
      if (!first) first = { o: pick, n: pick.n };
      const key = pick.ru ? 'basilica' : (pick.item || pick.b.name);
      mix[key] = (mix[key] || 0) + 1;
      if (pick.n.subTotal) pick.subPaid = Math.max(pick.subPaid, pick.n.subTotal);
      pick.k++;
      pick.n = next(pick);
      if (steps > 3000) break;
    }
    let best = null;
    if (first && covered >= missing && total <= budget) {
      const o = first.o, mixTxt = Object.entries(mix).map(([k, v]) => `${v} ${k}`).join(' + ');
      if (o.ru) {
        const eta = etaFor(o.prices);
        best = { kind: 'religion', name: 'basilica', label: o.ru.label || 'Basilica', prices: o.prices, eta, block: null, weight: 3, score: (eta + 5) / 3 };
      } else if (o.unlock) {
        // Locked ratio building: craft one of the missing unlock items (megalith, scaffold, blueprint).
        const cr = game.workshop.getCraft(o.unlock);
        const prices = cr.prices.map((q) => ({ name: q.name, val: q.val }));
        const eta = storageBlock(prices) ? Infinity : etaFor(prices);
        best = { kind: 'craft', name: o.unlock, label: (res(o.unlock) && res(o.unlock).title) || o.unlock, prices, eta, block: null, weight: 3, score: (eta + 5) / 3 };
      } else if (o.item) {
        const label = (res(o.item) && res(o.item).title) || o.item;
        const eta = etaFor(o.prices);
        best = { kind: 'craft', name: o.item, label, prices: o.prices, eta, block: null, weight: 3, score: (eta + 5) / 3 };
      } else if (o.c.block) {
        best = first.n.sub;
        best.why = `${o.c.block} storage for ${o.c.label} (${resName} storage)`;
      } else best = o.c;
      if (!o.c || !o.c.block) best.why = `raise ${resName} storage (${mixTxt})`;
      best.total = total; best.steps = steps; best.mix = mixTxt;
    }
    if (!best && depth === 0) {
      state.unreachable = state.unreachable || {};
      if (!state.unreachable[resName + need]) { state.unreachable[resName + need] = true; log(`Skipping goal: ${resName} storage for ${fmt(need)} would cost more than ${fmtTime(budget / Math.max(1, kittenCount()))} of work`); }
    }
    return best;
  }

  // Crafted items that raise storage (source: workshop.js fastforward, buildings.js harbor; GAME_FACTS "Craftables").
  const CRAFT_STORAGE = ['ship', 'tanker', 'compedium', 'manuscript'];
  // Does a current goal need this crafted item, directly or as an input of a crafted price (manuscript → compendium)?
  function craftOnPath(item) {
    const needs = state.goalNeedsAll || {};
    const uses = (name, depth) => name === item || (depth < 3 && CRAFTED.has(name) && !!game.workshop.getCraft(name) &&
      game.workshop.getCraft(name).prices.some((q) => uses(q.name, depth + 1)));
    return Object.keys(needs).some((k) => needs[k] > (res(k) ? res(k).value : 0) && uses(k, 0));
  }
  // Storage added by holding `n` more of a crafted item (0 if it gives none for this resource).
  function craftStorageGain(item, resName, n) {
    const have = res(item) ? res(item).value : 0;
    if (item === 'tanker') return resName === 'oil' ? 500 * n : 0;
    if (item === 'compedium') {
      if (resName !== 'science') return 0;
      const cap = game.bld.getEffect('scienceMax') || 0;
      return Math.max(0, Math.min((have + n) * 10, cap) - Math.min(have * 10, cap));
    }
    if (item === 'manuscript') {
      if (resName !== 'culture') return 0;
      const udr = (v) => game.getUnlimitedDR(v, 0.01);
      return (udr(Math.floor(have + n)) - udr(Math.floor(have))) * (1 + eff('cultureFromManuscripts'));
    }
    if (item === 'ship') {
      const cs = game.workshop.get('cargoShips'), h = game.bld.get('harbor');
      if (!cs || !cs.researched || !h || !h.val) return 0;
      const per = bldEffects(h)[resName + 'Max'] || 0;
      if (!(per > 0)) return 0;
      const reactor = game.bld.get('reactor');
      const limit = 2.25 + eff('shipLimit') * (reactor ? reactor.on : 0) * (1 + eff('harborLimitRatioPolicy'));
      const ratio = (s) => 1 + game.getLimitedDR((cs.effects.harborRatio || 0) * s, limit);
      const base = per / ratio(have);
      return base * h.val * (ratio(have + n) - ratio(have));
    }
    return 0;
  }



  // Housing-cost upgrades: production-seconds saved on the path to the goal, minus the upgrade's own cost.
  const housingGainCache = {};
  function housingGain(up) {
    const effects = {};
    for (const [k, v] of Object.entries(up.effects || {})) {
      const m = /^(hut|logHouse|mansion)PriceRatio$/.exec(k);
      if (m) effects[m[1]] = v;
    }
    if (!Object.keys(effects).length || !state.plan) return null;
    const key = up.name + '|' + kittenCount() + '|' + Math.floor(gameNow() / 60000);
    if (housingGainCache[up.name] && housingGainCache[up.name].key === key) return housingGainCache[up.name].gain;
    let gain = null;
    try {
      const withUp = planHousing(effects);
      const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
      const cost = prices.reduce((a, p) => { const r = ratePerSec(p.name) || perWorkerSec(p.name); return a + (r > 0 ? p.val / r : 0); }, 0);
      if (isFinite(state.plan.totalSecs) && isFinite(withUp.totalSecs)) gain = state.plan.totalSecs - withUp.totalSecs - cost;
    } catch (e) { gain = null; }
    housingGainCache[up.name] = { key, gain };
    return gain;
  }
  // Upgrades that unlock a paying housing upgrade inherit its priority (Reinforced Warehouses → Ironwood).
  function unlocksPayingHousing(up) {
    const ups = (up.unlocks && up.unlocks.upgrades) || [];
    return ups.some((n) => { const u = game.workshop.get(n); return u && !u.researched && Object.keys(u.effects || {}).some((k) => /^(hut|logHouse|mansion)PriceRatio$/.test(k)); });
  }

  // Value multiplier from an upgrade's effects (production multipliers and housing cost cuts first).
  function upgradeValue(up) {
    const keys = Object.keys(up.effects || {});
    if (geodesyPays(up)) return 6; // P3: gold for zebra trades
    const hg = S.valueHousingUpgrades ? housingGain(up) : null;
    if (hg !== null) return hg > 0 ? 6 : 0.5;
    if (unlocksPayingHousing(up)) return 4;
    if (keys.some((k) => /PriceRatio$/.test(k) && /hut|logHouse|mansion/.test(k))) return 3;
    if (keys.some((k) => /JobRatio$|^hunterRatio$|^lumberMillRatio$|^barnRatio$|^warehouseRatio$|^craftRatio$/.test(k))) return 2;
    return 1;
  }

  function upgradeCandidate(skip) {
    let best = null;
    for (const up of game.workshop.upgrades) {
      if (!up.unlocked || up.researched || S.skipUpgrades.includes(up.name) || up.name === skip) continue;
      const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
      const block = storageBlock(prices);
      const eta = block ? Infinity : etaFor(prices);
      const w = (Number(S.upgradeWeight) || 1) * upgradeValue(up);
      const c = { kind: 'upgrade', name: up.name, label: up.label || up.name, prices, eta, block, weight: w, why: 'workshop upgrade', tier: 2, score: (eta + 5) / w };
      if (!best || c.score < best.score) best = c;
    }
    return best;
  }

  // Cheapest unlocked building that produces resName (e.g. amphitheatre for culture).
  function producerFor(resName) {
    const opts = [];
    for (const b of game.bld.buildingsData) {
      if (!b.unlocked || HOUSING[b.name]) continue;
      const effects = bldEffects(b);
      if (!((effects[resName + 'PerTickBase'] || 0) > 0 || (effects[resName + 'PerTick'] || 0) > 0 || (effects[resName + 'PerTickAutoprod'] || 0) > 0)) continue;
      const c = candidate('producer', b.name, 3, `produce ${resName}`);
      if (c && !c.block && isFinite(c.eta)) opts.push(c);
    }
    opts.sort((a, b) => a.eta - b.eta);
    return opts[0] || null;
  }
  // The base resource behind these prices (following crafts) that nothing produces right now.
  function missingSource(prices, depth) {
    depth = depth || 0;
    for (const p of prices) {
      const r = res(p.name);
      if (!r || r.value >= p.val) continue;
      if (CRAFTED.has(p.name)) {
        const craft = game.workshop.getCraft(p.name);
        if (craft && craft.unlocked && depth < 3) {
          const m = missingSource(craft.prices.map((q) => ({ name: q.name, val: q.val * 1e9 })), depth + 1);
          if (m) return m;
        }
        continue;
      }
      if (ratePerSec(p.name) <= 0) return p.name;
    }
    return null;
  }
  // Best producer building for resName: skips circular ones (their inputs need resName itself),
  // prefers the soonest affordable, then the one whose missing inputs can be resolved.
  function anyProducer(resName) {
    let best = null;
    for (const b of game.bld.buildingsData) {
      if (!b.unlocked || HOUSING[b.name]) continue;
      const effects = bldEffects(b);
      if (!((effects[resName + 'PerTickBase'] || 0) > 0 || (effects[resName + 'PerTickAutoprod'] || 0) > 0)) continue;
      const prices = bldPrices(b.name);
      const inner = missingSource(prices);
      if (inner === resName && ratePerSec(resName) <= 0) continue; // circular only matters with zero income
      const eta = etaFor(prices);
      const score = isFinite(eta) ? eta : 1e9 + prices.reduce((a, p) => a + p.val, 0);
      if (!best || score < best.score) best = { name: b.name, prices, score };
    }
    return best;
  }
  // Resolve a missing source: a job to staff, or a producer building (whose own inputs are resolved too).
  function resolveSource(src, forced, depth) {
    depth = depth || 0;
    const job = RES_TO_JOB[src];
    if (job && getJob(job) && getJob(job).unlocked) { forced[job] = Math.max(forced[job] || 0, 2); return null; }
    const prod = anyProducer(src);
    if (!prod) return null;
    const inner = missingSource(prod.prices);
    if (inner && depth < 3) resolveSource(inner, forced, depth + 1);
    return candidate('producer', prod.name, 3, `produce ${src}`);
  }

  function nextPolicy() {
    if (S.policyMode !== 'auto' || !game.science.getPolicy) return null;
    for (const name of S.policyPlan) {
      const p = game.science.getPolicy(name);
      if (!p || !p.unlocked || p.researched || p.blocked) continue;
      if ((p.blocks || []).some((b) => { const q = game.science.getPolicy(b); return q && q.researched; })) continue;
      return p;
    }
    return null;
  }

  function policyCandidate() {
    const p = nextPolicy();
    if (!p) return null;
    let prices = p.prices;
    try { const Cls = resolveClass(['classes.ui.PolicyBtnController']); prices = new Cls(game).fetchModel({ id: p.name }).prices || prices; } catch (e) { /* keep */ }
    const block = storageBlock(prices);
    const eta = block ? Infinity : etaFor(prices);
    const w = Number(S.policyWeight) || 1;
    const c = { kind: 'policy', name: p.name, label: p.label || p.name, prices, eta, block, weight: w, why: 'policy plan', tier: 2, score: (eta + 5) / w };
    if (S.firstFactory && p.name === 'fascism') { c.bigStorage = true; c.why = 'Fascism: log houses -50%, no per-kitten unhappiness'; }
    return c;
  }

  // BACKLOG 3b: exactly one factory once Mechanization is in, only to unlock Fascism (factory > 0 is its lock,
  // science.js evaluateLocks). Tier 1: its titanium/plates/concrete are saved ahead of mansions and ships.
  function firstFactoryCandidate() {
    if (!S.firstFactory) return null;
    const mech = game.science.get('mechanization');
    const f = game.bld.get('factory');
    if (!mech || !mech.researched || !f || f.val > 0) return null;
    const fas = game.science.getPolicy && game.science.getPolicy('fascism');
    if (!fas || fas.researched || fas.blocked) return null;
    const pol = (n) => { const q = game.science.getPolicy(n); return !!(q && q.researched); };
    if (!pol('monarchy') && !pol('authocracy')) return null; // the other half of Fascism's lock
    if ((fas.blocks || []).some((b) => { const q = game.science.getPolicy(b); return q && q.researched; })) return null;
    const c = candidate('goal', 'factory', 10, 'first factory: unlocks Fascism (not for crafting)');
    if (c) { c.tier = 1; c.bigStorage = true; }
    return c;
  }

  // BACKLOG 3c: with firstFactory, the Concrete Huts chain (Concrete Pillars 50 concrete -> Concrete Huts 3000 titanium
  // + 45 concrete, workshop.js) is tier 1 too, so titanium/concrete go to whichever is sooner instead of factory first.
  function ffHutsCandidate() {
    if (!S.firstFactory || !S.ffSaveHuts) return null;
    const mech = game.science.get('mechanization');
    if (!mech || !mech.researched) return null;
    for (const name of ['strenghtenBuild', 'concreteHuts']) {
      const up = game.workshop.get(name);
      if (!up || up.researched) continue;
      if (!up.unlocked) return null;
      const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
      const block = storageBlock(prices);
      const eta = block ? Infinity : etaFor(prices);
      return { kind: 'upgrade', name, label: up.label || name, prices, eta, block, weight: 10, tier: 1, bigStorage: true,
        why: 'Concrete Huts chain (saved next to the first factory)', score: (eta + 5) / 10 };
    }
    return null;
  }

  function religionAllowed(name) {
    if (name === 'stainedGlass' && !S.religion.buyStainedGlass) return false;
    if (name === 'basilica' && !S.religion.buyBasilica) return false;
    return true;
  }
  const RU_CTRL = ['com.nuclearunicorn.game.ui.ReligionBtnController'];
  function ruModel(name) {
    const Cls = resolveClass(RU_CTRL);
    if (!Cls) return null;
    const ctrl = new Cls(game);
    return { ctrl, model: ctrl.fetchModel({ id: name, building: name }) };
  }
  // Next religion upgrade in the guide's order that is visible (worship >= its threshold) and not owned.
  function nextReligionUpgrade() {
    if (!game.religion || !game.religion.getRU) return null;
    for (const name of S.religion.order) {
      const ru = game.religion.getRU(name);
      if (!ru || !religionAllowed(name) || ru.on > 0) continue;
      if ((game.religion.faith || 0) < (ru.faith || 0)) continue; // not visible yet
      return ru;
    }
    return null;
  }
  function religionCandidate() {
    const ru = nextReligionUpgrade();
    if (!ru) return null;
    let prices = ru.prices;
    try { const m = ruModel(ru.name); if (m && m.model.prices) prices = m.model.prices; } catch (e) { /* keep */ }
    const block = storageBlock(prices);
    const eta = block ? Infinity : etaFor(prices);
    const w = Number(S.religion.weight) || 1;
    return { kind: 'religion', name: ru.name, label: ru.label || ru.name, prices, eta, block, weight: w, why: 'religion guide', tier: 2, score: (eta + 5) / w };
  }
  function buyReligion(name) {
    const ru = game.religion.getRU(name);
    const before = ru.on;
    try {
      const m = ruModel(name);
      if (m && m.model.enabled) {
        const prices = m.model.prices;
        if (typeof m.ctrl.build === 'function') m.ctrl.build(m.model, 1); else m.ctrl.buyItem(m.model, {}, function () {});
        if (ru.on > before) { record('religion:' + name, prices); log(`Religion: ${ru.label || name}`); return true; }
      }
    } catch (e) { console.warn('[KG Auto] religion buy failed', name, e); }
    return false;
  }

  // Run a game action that normally asks "are you sure?" without the dialog.
  function withoutConfirm(fn) {
    const orig = game.ui.confirm;
    game.ui.confirm = function (title, msg, ok) { if (ok) ok.apply(window); };
    try { return fn(); } finally { game.ui.confirm = orig; }
  }

  // Transcend → Adore (→ Praise if staying in the run). Returns a short report.
  function religionRoutine(stayingInRun) {
    const rel = game.religion;
    const report = [];
    if (rel.getRU('transcendence') && rel.getRU('transcendence').on) {
      for (let i = 0; i < 30; i++) {
        const need = rel._getTranscendNextPrice();
        if (!(rel.faithRatio > need)) break;
        const saved = rel.faithRatio;
        rel.faithRatio -= need;
        const after = rel.getApocryphaBonus();
        rel.faithRatio = saved;
        if (after < S.religion.minPraiseBonusAfterTranscend) break;
        withoutConfirm(() => rel.transcend());
        report.push(`transcended to tier ${rel.transcendenceTier}`);
      }
    }
    if (rel.getRU('apocripha') && rel.getRU('apocripha').on && rel.faith > 1) {
      rel.resetFaith(1.01, false);
      report.push('adored the galaxy');
    }
    if (stayingInRun && res('faith').value > 1) { rel.praise(); report.push('praised'); }
    log('Religion routine: ' + (report.join(', ') || 'nothing to do'));
    return report;
  }

  function resetReady() {
    const w = S.resetWhen;
    if (kittenCount() < w.kittensAtLeast) return false;
    if (w.requireFullHousing && kittenCount() < maxKittens()) return false;
    if (w.requireApocrypha && !(game.religion.getRU('apocripha') && game.religion.getRU('apocripha').on)) return false;
    return true;
  }

  function backupSave() {
    try {
      game.save();
      const key = Object.keys(localStorage).find((k) => /kittengame\.savedata$/.test(k)) || 'com.nuclearunicorn.kittengame.savedata';
      localStorage.setItem('kgAuto.backup', localStorage.getItem(key));
      localStorage.setItem('kgAuto.backupAt', new Date().toISOString());
      return true;
    } catch (e) { log('Backup failed: ' + e.message); return false; }
  }

  function resetModule() {
    if (S.resetMode === 'none' || !resetReady()) return false;
    if (state.resetDone) return false;
    if (S.resetMode === 'religion') {
      if (!state.religionPrepared) { religionRoutine(false); state.religionPrepared = true; log('Reset is ready: religion routine done — reset the game when you want.'); }
      return false;
    }
    // full
    if (!backupSave()) return false;
    religionRoutine(false);
    state.resetDone = true;
    log('Resetting the game (full automation). Backup saved to localStorage "kgAuto.backup".');
    withoutConfirm(() => game.reset());
    return true;
  }

  // Invest in production: when a goal is far away, a producer of its bottleneck resource may bring it closer.
  // Gain = goal ETA now − (time to afford the producer + goal ETA with the extra income). Positive → candidate.
  function bottleneck(prices) {
    let worst = null;
    for (const p of prices) {
      const t = secondsFor(p.name, p.val);
      if (!worst || t > worst.t) worst = { name: p.name, t };
    }
    return worst;
  }
  function addedRate(b, resName) {
    const e = bldEffects(b);
    const base = ((e[resName + 'PerTickBase'] || 0) + (e[resName + 'PerTickAutoprod'] || 0)) * tps() * (1 + eff(resName + 'Ratio'));
    const ratio = (e[resName + 'Ratio'] || 0) * Math.max(0, perTick(resName)) * tps();
    return base + ratio;
  }
  // ===========================================================================
  // valueMode 't130' (ERA_PLAN P1 step B): goals ranked by delta-T = how much buying them shortens the estimated
  // time to 130 kittens. Model copied from tools/harness/probes/t130.js (EXPERIMENTS "t130 probe"): T = time until
  // every resource of the cheapest hut/log-house/mansion mix to 130 is made, all in parallel at current income;
  // job-made resources share all non-farmer kittens; titanium from zebra trades. A goal's effect is measured by
  // applying it to the live game for a moment (val/researched/ship count + updateCaches) and reverting it.
  // ===========================================================================
  function t130On() { return S.valueMode === 't130' && kittenCount() >= (Number(S.t130MinKittens) || 0); }
  const T130 = (() => {
    const TARGET = 130;
    const tpsF = () => game.ticksPerSecond || 5;
    const craftOf = (n) => { if (n === 'wood') return null; const c = game.workshop.getCraft(n); return c && c.prices ? c : null; };
    function rateOf(n) {
      const tps = tpsF();
      let r = game.getResourcePerTick(n, true) * tps;
      if (n === 'starchart' && game.science.get('astronomy').researched) {
        const tpd = game.calendar.ticksPerDay || 10;
        r += (0.0025 + game.getEffect('starEventChance')) * (1 + game.getEffect('timeRatio') * 0.25) * tps / tpd;
      }
      return Math.max(0, r || 0);
    }
    function tiPerTrade(s) {
      const zeb = game.diplomacy.get('zebras');
      if (!zeb || !zeb.unlocked) return 0;
      const st = Math.min(0, game.diplomacy.getFinalStanding(zeb));
      const tp = game.bld.getBuildingExt('tradepost').meta.effects;
      const rel = game.getEffect('zebraRelationModifier') * ((tp && tp.tradeRatio) || 0);
      return (1 + st) * (1.5 + 0.03 * s) * (1 + rel) * game.diplomacy.getTradeVolume() * Math.min(1, 0.15 + 0.0035 * s);
    }
    function snap() {
      const rate = {}, stock = {}, cap = {};
      for (const r of game.resPool.resources) { rate[r.name] = rateOf(r.name); stock[r.name] = r.value; cap[r.name] = r.maxValue; }
      const tradeIn = { gold: game.diplomacy.getGoldCost(), manpower: game.diplomacy.getManpowerCost() };
      const zeb = game.diplomacy.get('zebras');
      if (zeb) for (const b of zeb.buys || []) tradeIn[b.name] = (tradeIn[b.name] || 0) + b.val;
      const hr = game.getEffect('hunterRatio') + game.village.getEffectLeader('manager', 0);
      const ws = {};
      for (const j of game.village.jobs) {
        if (!j.unlocked) continue;
        for (const n in (j.modifiers || {})) {
          if (n === 'catnip' || n === 'gold' || ws[n]) continue;
          const w = costWS([{ name: n, val: 1 }]); if (w > 0 && isFinite(w)) ws[n] = w;
        }
      }
      const farmers = (game.village.getJob('farmer') || {}).value || 0;
      return { rate, stock, cap, tpt: tiPerTrade(res('ship') ? res('ship').value : 0), tradeIn, cr: {}, mpPerFur: 100 / (40 + 32.5 * hr), ws,
        pool: Math.max(1, kittenCount() - farmers) };
    }
    // Storage caps only: all addPrices needs before a what-if (a full snap() costs much more).
    function capsNow() {
      const cap = {};
      for (const r of game.resPool.resources) cap[r.name] = r.maxValue;
      return { cap };
    }
    // Expands crafts in `need` into base inputs, in place (the caller passes a throwaway object).
    function expand(sn, need) {
      const used = {};
      for (let g = 0, ch = true; ch && g < 25; g++) {
        ch = false;
        for (const n of Object.keys(need)) {
          const c = n === 'furs' ? { prices: [{ name: 'manpower', val: sn.mpPerFur }] } : craftOf(n); if (!c) continue;
          const have = Math.max(0, (sn.stock[n] || 0) - (used[n] || 0)), take = Math.min(have, need[n]);
          used[n] = (used[n] || 0) + take; const rest = need[n] - take; delete need[n]; ch = true;
          if (!(rest > 0)) continue;
          if (sn.cr[n] === undefined) sn.cr[n] = n === 'furs' ? 0 : game.getResCraftRatio(n);
          const k = rest / (1 + sn.cr[n]);
          for (const p of c.prices) need[p.name] = (need[p.name] || 0) + p.val * k;
        }
      }
      return need;
    }
    function T(sn, top, capRes) {
      const ti = Math.max(0, (top.titanium || 0) - (sn.stock.titanium || 0));
      let out = null, Tt = 0, prevLeft;
      for (let it = 0; it < 3; it++) {
        const left = Math.max(0, ti - (sn.rate.titanium || 0) * Tt);
        if (left === prevLeft) break; // the result depends only on `left`, so `out` is already final
        prevLeft = left;
        const trades = left > 0 ? (sn.tpt > 0 ? left / sn.tpt : Infinity) : 0;
        const nd = {}; // `top` without titanium, same key order (float summation order)
        for (const k in top) if (k !== 'titanium') nd[k] = top[k];
        let tiT = 0;
        if (isFinite(trades)) { if (trades > 0) for (const k in sn.tradeIn) nd[k] = (nd[k] || 0) + trades * sn.tradeIn[k]; }
        else tiT = (sn.rate.titanium > 0) ? ti / sn.rate.titanium : Infinity;
        const base = expand(sn, nd);
        let tmax = tiT, sum = 0, jobWS = 0;
        for (const n in base) {
          const miss = base[n] - (sn.stock[n] || 0); if (!(miss > 0)) continue;
          const cm = (capRes && capRes.has(n)) ? 1.5 : 1;
          if (sn.ws[n]) { const w = miss * sn.ws[n] * cm; jobWS += w; sum += w / sn.pool; continue; }
          const t = (sn.rate[n] > 0 ? miss / sn.rate[n] : Infinity) * cm;
          sum += isFinite(t) ? t : 1e12; if (t > tmax) tmax = t;
        }
        if (jobWS > 0) tmax = Math.max(tmax, jobWS / sn.pool);
        out = { T: tmax, sum };
        if (!(sn.rate.titanium > 0) || !isFinite(tmax)) break; Tt = tmax;
      }
      return out;
    }
    function addPrices(needs, prices, sn, capRes) {
      for (const p of prices || []) { needs[p.name] = (needs[p.name] || 0) + p.val; if (sn.cap[p.name] > 0 && p.val > sn.cap[p.name]) capRes.add(p.name); }
    }
    // Cheapest housing mix from the current cap to 130; returns its T (seconds) or Infinity.
    function plan(sn, baseNeeds, capRes, out) {
      const needs = Object.assign({}, baseNeeds); capRes = new Set(capRes || []);
      let cap = Math.floor(game.getEffect('maxKittens')) || game.village.maxKittens; // effect follows updateCaches
      const extra = { hut: 0, logHouse: 0, mansion: 0 };
      let cur = T(sn, needs, capRes), g = 0;
      while (cap < TARGET && g++ < 200) {
        let best = null;
        for (const n in HOUSING) {
          const b = game.bld.get(n); if (!b || !b.unlocked) continue;
          let pr; try { pr = bldPrices(n, extra[n]); } catch (e) { continue; }
          const nd = Object.assign({}, needs), cr2 = new Set(capRes); addPrices(nd, pr, sn, cr2);
          const r = T(sn, nd, cr2); if (!isFinite(r.T)) continue;
          const sc = ((r.T - cur.T) + 0.001 * (r.sum - cur.sum)) / HOUSING[n];
          if (!best || sc < best.sc) best = { n, sc, nd, cr2, r };
        }
        if (!best) return Infinity;
        Object.assign(needs, best.nd); best.cr2.forEach((x) => capRes.add(x)); cur = best.r; extra[best.n]++; cap += HOUSING[best.n];
      }
      if (out) out.needs = needs; // P4: resource bill of the cheapest housing mix to 130
      return cur.T;
    }
    // What buying candidate c changes in the game: a list of {type,item[,n]}, or [] (cost only, e.g. religion).
    function chainOf(c) {
      if (c.kind === 'tech') { const t = game.science.get(c.name); return t ? [{ type: 'tech', item: t }] : []; }
      if (c.kind === 'upgrade') { const u = game.workshop.get(c.name); return u ? [{ type: 'upg', item: u }] : []; }
      if (c.kind === 'policy') { const p = game.science.getPolicy(c.name); return p ? [{ type: 'pol', item: p }] : []; }
      if (c.kind === 'craft' && c.name === 'ship') return [{ type: 'ship', n: 1 }];
      const b = game.bld.get(c.name);
      return b && game.bld.getBuildingExt ? [{ type: 'bld', item: b }] : [];
    }
    function applyChain(chain) {
      const undo = [];
      for (const c of chain) {
        const it = c.item;
        if (c.type === 'tech' || c.type === 'upg' || c.type === 'pol') {
          const was = it.researched; it.researched = true; undo.push(() => { it.researched = was; });
          if (c.type === 'tech') for (const bn of ((it.unlocks || {}).buildings || [])) { const b = game.bld.get(bn); if (b && !b.unlocked) { b.unlocked = true; undo.push(() => { b.unlocked = false; }); } }
        } else if (c.type === 'bld') {
          const v = it.val, on = it.on, un = it.unlocked, n = c.n || 1; it.val += n; if (typeof it.on === 'number') it.on += n; it.unlocked = true;
          undo.push(() => { it.val = v; it.on = on; it.unlocked = un; });
        } else if (c.type === 'ship') { const r = res('ship'), v = r.value; r.value += c.n; undo.push(() => { r.value = v; }); }
      }
      return () => { for (let i = undo.length - 1; i >= 0; i--) undo[i](); };
    }
    // game.upgrade() starts with updateCaches(), which refresh() has just run: skip that one call (same result, less CPU).
    function upgradeNoRecalc(list) {
      const own = Object.prototype.hasOwnProperty.call(game, 'updateCaches'), real = game.updateCaches;
      const restore = () => { if (own) game.updateCaches = real; else delete game.updateCaches; };
      game.updateCaches = restore;
      try { game.upgrade(list); } finally { restore(); }
    }
    function refresh(chain) {
      game.updateCaches(); game.resPool.updateMaxValueAll();
      for (const c of chain) if (c.item && c.item.upgrades) { try { upgradeNoRecalc(c.item.upgrades); } catch (e) { /* ignore */ } }
    }
    const cache = {};
    let base = null;
    const dayNow = () => game.calendar.year * 400 + game.calendar.day;
    function T0() {
      if (base && dayNow() - base.day < (Number(S.t130EveryDays) || 20)) return base;
      const sn = snap();
      const out = {};
      base = { day: dayNow(), T: plan(sn, {}, [], out) };
      base.needs = out.needs || {};
      return base;
    }
    // delta-T in seconds (positive = reaches 130 sooner), cached per goal for t130EveryDays game days.
    function delta(c) {
      const key = c.kind + ':' + c.name, now = dayNow();
      const hit = cache[key];
      if (hit && now - hit.day < (Number(S.t130EveryDays) || 20)) return hit.d;
      const b0 = T0();
      const chain = chainOf(c);
      const capRes = new Set(); const cost = {};
      addPrices(cost, c.prices, capsNow(), capRes);
      const undo = applyChain(chain);
      let Ta;
      try { refresh(chain); Ta = plan(snap(), cost, capRes); }
      catch (e) { Ta = b0.T; }
      finally { undo(); refresh(chain); }
      const d = isFinite(b0.T) ? (isFinite(Ta) ? b0.T - Ta : -Infinity) : (isFinite(Ta) ? Infinity : 0);
      cache[key] = { day: now, d };
      return d;
    }
    // P2: delta-T of a whole milestone chain (steps [{type,item[,n]}], prices = all steps' prices, as an array or a
    // function returning it, called only on a cache miss), cached by key.
    function chainDelta(key, chain, prices) {
      const now = dayNow(), hit = cache['chain:' + key];
      if (hit && now - hit.day < (Number(S.t130EveryDays) || 20)) return hit.d;
      const b0 = T0();
      const capRes = new Set(), cost = {};
      addPrices(cost, typeof prices === 'function' ? prices() : prices, capsNow(), capRes);
      const undo = applyChain(chain);
      let Ta;
      try { refresh(chain); Ta = plan(snap(), cost, capRes); }
      catch (e) { Ta = b0.T; }
      finally { undo(); refresh(chain); }
      const d = isFinite(b0.T) ? (isFinite(Ta) ? b0.T - Ta : -Infinity) : (isFinite(Ta) ? Infinity : 0);
      cache['chain:' + key] = { day: now, d };
      return d;
    }
    // Re-score candidates: score x 2^(-k * rel), rel = dT / (t130ScaleYears years) clipped to [-1, 1]. Lower score =
    // chosen first. dT already includes the goal's own cost, so rel > 0 means it pays back before 130.
    function rescore(list) {
      const k = Number(S.t130K) || 4;
      const scale = Math.max(1, (Number(S.t130ScaleYears) || 10) * 400 * (game.calendar.ticksPerDay || 10) / tpsF());
      const b0 = T0();
      for (const c of list) {
        if (c.tier > 2 || !c.prices) continue;
        // A milestone step (or its storage/producer) carries its chain's delta-T, shared over the steps left.
        let d; try { d = c.chainDT !== undefined ? c.chainDT / (S.chainSplitDT === false ? 1 : Math.max(1, c.chainLeft || 1)) : delta(c); } catch (e) { continue; }
        let rel = isFinite(b0.T) ? d / scale : (d > 0 ? 1 : (d < 0 ? -1 : 0));
        rel = Math.max(-1, Math.min(1, isFinite(rel) ? rel : Math.sign(rel)));
        c.dT = d; c.score = c.score * Math.pow(2, -k * rel);
      }
    }
    // Extra trade ships (zebras already met): a goal only in t130 mode, valued by its delta-T like any other.
    function shipCandidate() {
      const z = game.diplomacy.get('zebras'), craft = game.workshop.getCraft('ship');
      if (!z || !z.unlocked || !craft || !craft.unlocked) return null;
      if (res('ship') && res('ship').value >= (Number(S.shipCap) || 400)) return null;
      const prices = craft.prices.map((q) => ({ name: q.name, val: q.val }));
      const eta = etaFor(prices), w = Number(S.housingWeight) || 1;
      if (S.shipBatchMin > 0 && res('ship')) {
        // Committed batch: decide once whether going to shipBatchMin pays (batch delta-T), then build until reached.
        const have = res('ship').value, goal = state.shipGoal || 0;
        if (have < 1) return null;
        if (!(goal > have)) {
          state.shipGoal = 0;
          const nowD = dayNow();
          if (state.shipBatchDay && nowD - state.shipBatchDay < 100) return null;
          state.shipBatchDay = nowD;
          const target = Math.min(Number(S.shipCap) || 400, Math.max(Number(S.shipBatchMin), Math.ceil(have)));
          const n = Math.ceil(target - have);
          if (n < 1) return null;
          const units = n / (1 + game.getResCraftRatio('ship')), bp = [];
          for (const q of craft.prices) bp.push({ name: q.name, val: q.val * units });
          let d; try { d = chainDelta('ships' + n, [{ type: 'ship', n }], bp); } catch (e) { return null; }
          if (!(d > 0)) return null;
          state.shipGoal = target;
          log(`Ship batch: +${n} ships to ${target} saves ${Math.round(d)}s of T(130) -> build`);
        }
      }
      return { kind: 'craft', name: 'ship', label: 'Trade ship', prices, eta, block: null, weight: w, why: 'more titanium per zebra trade (t130)', tier: 2, score: (eta + 5) / w };
    }
    return { rescore, delta, chainDelta, shipCandidate, T0: () => T0().T, needs: () => (T0().needs || {}), reset: () => { base = null; for (const k in cache) delete cache[k]; } };
  })();

  function investCandidate(goal) {
    if (!goal || !isFinite(goal.eta) || goal.eta < S.investAfterSec) return null;
    let bn = bottleneck(goal.prices);
    if (!bn) return null;
    // A crafted bottleneck: look at its slowest input.
    for (let d = 0; d < 3 && CRAFTED.has(bn.name); d++) {
      const c = game.workshop.getCraft(bn.name);
      if (!c) break;
      const inner = bottleneck(c.prices.map((q) => ({ name: q.name, val: q.val * 1e3 })));
      if (!inner) break;
      bn = { name: inner.name, t: bn.t };
    }
    const rate = ratePerSec(bn.name);
    // Resources the goal needs (directly or through crafting): a producer must not consume them.
    const goalRes = new Set();
    const addRes = (prices, d) => prices.forEach((p) => {
      goalRes.add(p.name);
      const c = CRAFTED.has(p.name) && d < 3 ? game.workshop.getCraft(p.name) : null;
      if (c) addRes(c.prices, d + 1);
    });
    addRes(goal.prices, 0);
    let best = null;
    for (const b of game.bld.buildingsData) {
      if (!b.unlocked || HOUSING[b.name] || b.name === goal.name) continue;
      const add = addedRate(b, bn.name);
      if (add <= 0) continue;
      const c = candidate('invest', b.name, goal.weight, `more ${bn.name} for ${goal.label}`);
      if (!c || c.block || !isFinite(c.eta)) continue;
      if (c.prices.some((p) => goalRes.has(p.name) && p.name !== 'wood' && p.name !== 'minerals')) continue;
      const newEta = rate > 0 ? bn.t * rate / (rate + add) : Infinity;
      const gain = goal.eta - (c.eta + newEta);
      if (gain > 0 && (!best || gain > best.gain)) { c.gain = gain; c.tier = goal.tier; c.score = goal.score * 0.99; best = c; }
    }
    return best;
  }

  // Titanium strategy: titanium only comes from zebras, and zebras only appear once a trade ship exists.
  function titaniumWanted() {
    const mansion = game.bld.get('mansion');
    if (mansion && mansion.unlocked) return true;
    return game.workshop.upgrades.some((u) => u.unlocked && !u.researched && (u.prices || []).some((p) => p.name === 'titanium'));
  }
  function shipCandidate() {
    const z = game.diplomacy && game.diplomacy.get && game.diplomacy.get('zebras');
    if (!z || z.unlocked || !titaniumWanted()) return null;
    if (res('ship') && res('ship').value >= 1) return null; // explorers will find the zebras
    const craft = game.workshop.getCraft('ship');
    if (!craft || !craft.unlocked) return null; // Navigation first (on the research path)
    const prices = craft.prices.map((q) => ({ name: q.name, val: q.val }));
    const eta = etaFor(prices);
    const w = Number(S.housingWeight) || 1;
    return { kind: 'craft', name: 'ship', label: 'Trade ship', prices, eta, block: null, weight: w, why: 'meet the zebras (titanium for mansions)', tier: 2, score: (eta + 5) / w };
  }

  // ===========================================================================
  // P3 (docs/P3_DESIGN.md): ships and Geodesy as payback investments for titanium. Off in t130 mode, which values
  // extra ships itself (T130.shipCandidate): one owner per decision, no double counting.
  // ===========================================================================
  function p3On() { return !!S.shipInvest && !t130On(); }
  const shipF = (s) => Math.min(1, 0.15 + 0.0035 * s) * (1.5 + 0.03 * s);
  // Titanium the plan still needs: mansions in the housing plan (exact prices) + unmet goal titanium - stock.
  function tiLeft() {
    let ti = 0, k = 0;
    for (const step of (state.plan && state.plan.steps) || []) {
      if (step !== 'mansion') continue;
      try { const p = bldPrices('mansion', k++).find((q) => q.name === 'titanium'); ti += p ? p.val : 0; } catch (e) { break; }
    }
    ti += (state.goalNeedsAll || {}).titanium || 0;
    ti -= res('titanium') ? res('titanium').value : 0;
    return Math.max(Number(S.shipTiHorizon) || 0, ti);
  }
  function villagePool() {
    const f = getJob('farmer');
    return Math.max(1, kittenCount() - (f ? f.value || 0 : 0));
  }
  // Village-seconds to make n ships (inputs priced by costWS; starcharts in stock are idle, so free).
  function shipCostSec(n) {
    const c = game.workshop.getCraft('ship');
    const units = n / (1 + craftRatio('ship'));
    let ws = 0;
    for (const q of c.prices) {
      const need = q.val * units;
      if (q.name === 'starchart') {
        const have = res('starchart') ? res('starchart').value : 0;
        if (need > have) ws += costWS([{ name: 'starchart', val: need - have }]);
        continue;
      }
      ws += costWS([{ name: q.name, val: need }]);
    }
    return ws / villagePool();
  }
  // Saved seconds on the titanium plan if the zebra rate goes from r0 to r1.
  function tiSaved(r0, r1) { return r0 > 0 && r1 > r0 ? tiLeft() / r0 * (1 - r0 / r1) : 0; }
  function shipPlan() {
    if (!p3On()) return null;
    const z = game.diplomacy && game.diplomacy.get && game.diplomacy.get('zebras'), craft = game.workshop.getCraft('ship');
    const ship = res('ship');
    if (!z || !z.unlocked || !craft || !craft.unlocked || !ship) return null;
    const s = ship.value, cap = Number(S.shipCap) || 400;
    if (s >= cap) { state.shipGoal = 0; return null; }
    if (!(state.shipGoal > s)) {
      state.shipGoal = 0;
      const now = gameNow();
      if (state.shipCheckAt && now - state.shipCheckAt < (Number(S.shipRecheckSec) || 800) * 1000) return null;
      state.shipCheckAt = now;
      const r0 = zebraTitaniumRate();
      if (!(r0 > 0)) return null;
      let best = null;
      for (const n0 of S.shipBatches || [5, 10, 25, 50]) {
        const n = Math.min(n0, cap - s);
        if (n < 1) continue;
        const saved = tiSaved(r0, r0 * shipF(s + n) / shipF(s)), cost = shipCostSec(n);
        if (!best || saved - cost > best.saved - best.cost) best = { n, saved, cost };
      }
      if (!best) return null;
      const ok = isFinite(best.cost) && best.saved >= (Number(S.shipGainFactor) || 6) * best.cost;
      state.shipLast = { year: game.calendar.year, ships: s, n: best.n, saved: Math.round(best.saved), cost: Math.round(best.cost), ok };
      log(`Ship plan: +${best.n} ships saves ${fmtTime(best.saved)} of titanium wait, costs ${fmtTime(best.cost)} of work → ${ok ? 'build' : 'skip'}`);
      if (!ok) return null;
      state.shipGoal = s + best.n;
    }
    const prices = craft.prices.map((q) => ({ name: q.name, val: q.val }));
    const eta = etaFor(prices), w = Number(S.housingWeight) || 1;
    return { kind: 'craft', name: 'ship', label: 'Trade ship', prices, eta, block: null, weight: w, why: `more titanium per zebra trade (to ${state.shipGoal})`, tier: 2, score: (eta + 5) / w, shipPlan: true };
  }
  // Geodesy: geologists start making gold, and gold limits zebra trades. Worth it if the saved titanium wait beats
  // its cost (same rule as ships).
  function geodesyPays(up) {
    if (!p3On() || up.name !== 'geodesy') return false;
    const r0 = zebraTitaniumRate();
    if (!(r0 > 0)) return false;
    const g = getJob('geologist');
    const geos = Math.max(g ? g.value || 0 : 0, (Number(S.geoShare) || 0) * kittenCount());
    const goldAdd = geos * 0.0008 * tps() * (1 + eff('geologistJobRatio')) * (1 + eff('goldRatio')) * (game.village.happiness || 1);
    const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
    const saved = tiSaved(r0, zebraTitaniumRate({ goldAdd })), cost = costWS(prices.filter((p) => p.name !== 'starchart')) / villagePool();
    return isFinite(cost) && saved >= (Number(S.shipGainFactor) || 6) * cost;
  }

  // ---------------------------------------------------------------------------
  // P2 milestone chain planner (ERA_PLAN §8): chains built live from the game's unlock data.
  // ---------------------------------------------------------------------------
  let unlockMaps = null;
  function unlockBy() {
    if (unlockMaps) return unlockMaps;
    const tech = {}, upg = {}, bld = {};
    for (const t of game.science.techs) {
      const u = t.unlocks || {};
      (u.tech || []).forEach((x) => { tech[x] = tech[x] || t.name; });
      (u.upgrades || []).forEach((x) => { upg[x] = upg[x] || { type: 'tech', name: t.name }; });
      (u.buildings || []).forEach((x) => { bld[x] = bld[x] || t.name; });
    }
    for (const w of game.workshop.upgrades) ((w.unlocks || {}).upgrades || []).forEach((x) => { upg[x] = upg[x] || { type: 'upg', name: w.name }; });
    unlockMaps = { tech, upg, bld };
    return unlockMaps;
  }
  function techChain(name, out) {
    const t = game.science.get(name);
    if (!t || t.researched || out.some((o) => o.item === t)) return out;
    if (!t.unlocked && unlockBy().tech[name]) techChain(unlockBy().tech[name], out);
    out.push({ type: 'tech', item: t, name });
    return out;
  }
  function upgChain(name, out) {
    const u = game.workshop.get(name);
    if (!u || u.researched || out.some((o) => o.item === u)) return out;
    const p = !u.unlocked && unlockBy().upg[name];
    if (p) { if (p.type === 'tech') techChain(p.name, out); else upgChain(p.name, out); }
    out.push({ type: 'upg', item: u, name });
    return out;
  }
  // Missing steps of milestone m in order, or null when it is done or can no longer be taken (blocked policy).
  function chainSteps(m) {
    const g = m.goal || {};
    if (g.type === 'pol') {
      const p = game.science.getPolicy && game.science.getPolicy(g.name);
      if (!p || p.researched || p.blocked) return null;
      if ((p.blocks || []).some((b) => { const q = game.science.getPolicy(b); return q && q.researched; })) return null;
    } else if (g.type === 'upg') { const u = game.workshop.get(g.name); if (!u || u.researched) return null; }
    else if (g.type === 'tech') { const t = game.science.get(g.name); if (!t || t.researched) return null; }
    const out = [];
    for (const a of m.also || []) {
      if (a.type !== 'bld') continue;
      const b = game.bld.get(a.name);
      if (!b || b.val >= (a.n || 1)) continue;
      if (!b.unlocked && unlockBy().bld[a.name]) techChain(unlockBy().bld[a.name], out);
      out.push({ type: 'bld', item: b, name: a.name, n: (a.n || 1) - b.val });
    }
    if (g.type === 'pol') out.push({ type: 'pol', item: game.science.getPolicy(g.name), name: g.name });
    else if (g.type === 'upg') upgChain(g.name, out);
    else if (g.type === 'tech') techChain(g.name, out);
    return out.length ? out : null;
  }
  function policyPrices(p) {
    let prices = p.prices;
    try { const Cls = resolveClass(['classes.ui.PolicyBtnController']); prices = new Cls(game).fetchModel({ id: p.name }).prices || prices; } catch (e) { /* keep */ }
    return prices;
  }
  function stepPrices(s) {
    if (s.type === 'tech') return game.science.getPrices(s.item);
    if (s.type === 'upg') return typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(s.item) : s.item.prices;
    if (s.type === 'pol') return policyPrices(s.item);
    if (s.type === 'bld') { const out = []; for (let k = 0; k < (s.n || 1); k++) for (const q of bldPrices(s.name, k)) out.push({ name: q.name, val: q.val }); return out; }
    return [];
  }
  // Candidate for the next step of a milestone, or null (step locked, or its storage is out of reach).
  function stepCandidate(m, steps, i, dT) { // i: index of the step (always 0 today)
    const s = steps[i];
    if (!s.item || !s.item.unlocked) return null; // e.g. Fascism waits for the game to unlock it after the factory
    const why = `milestone ${m.id} ${steps.length - i}/${steps.length} left`;
    let c;
    if (s.type === 'bld') c = candidate('invest', s.name, Number(S.housingWeight) || 1, why);
    else {
      const prices = s.type === 'pol' ? policyPrices(s.item) : stepPrices(s);
      const block = storageBlock(prices);
      const eta = block ? Infinity : etaFor(prices);
      const kind = s.type === 'tech' ? 'tech' : (s.type === 'upg' ? 'upgrade' : 'policy');
      const w = s.type === 'tech' ? (Number(S.techWeight) || 1) : (s.type === 'upg' ? (Number(S.upgradeWeight) || 1) * upgradeValue(s.item)
        : (Number(S.policyWeight) || 1));
      c = { kind, name: s.name, label: s.item.label || s.name, prices, eta, block, weight: w, why, score: (eta + 5) / w };
    }
    if (!c) return null;
    if (c.block && !storageFor(c.block, (c.prices.find((x) => x.name === c.block) || {}).val, 0, true)) return null;
    c.tier = 2; c.chainKey = m.id; c.chainDT = dT; c.chainLeft = steps.length - i;
    return c;
  }
  // Year each milestone item was first seen done (bench logging; lost on reload).
  function trackMilestones() {
    const ms = state.msYears = state.msYears || {};
    const y = game.calendar.year;
    const done = {
      industrialization: () => game.science.get('industrialization').researched,
      mechanization: () => game.science.get('mechanization').researched,
      factory: () => game.bld.get('factory').val > 0,
      fascism: () => { const p = game.science.getPolicy && game.science.getPolicy('fascism'); return !!(p && p.researched); },
      concreteHuts: () => game.workshop.get('concreteHuts').researched,
      k130: () => kittenCount() >= 130, // T(130), the main goal (logging only)
    };
    if (!state.msSeen) { state.msSeen = true; for (const k in done) { try { if (done[k]()) ms[k] = 'pre'; } catch (e) { /* ignore */ } } return; }
    for (const k in done) { if (ms[k] !== undefined) continue; try { if (done[k]()) ms[k] = y; } catch (e) { /* ignore */ } }
  }
  const chainStoreCache = {};
  function chainStorage(id, prices) { // prices: array, or a function returning it (called only on a cache miss)
    const day = game.calendar.year * 400 + game.calendar.day, hit = chainStoreCache[id];
    if (hit && day - hit.day < (Number(S.t130EveryDays) || 20)) return hit;
    if (typeof prices === 'function') prices = prices();
    const need = {};
    for (const q of prices) need[q.name] = Math.max(need[q.name] || 0, q.val);
    let sec = 0, ok = true, bad = '';
    for (const n in need) {
      const r = res(n);
      if (!r || !(r.maxValue > 0) || need[n] <= r.maxValue + capCredit(n, prices)) continue;
      const st = storageFor(n, need[n], 0, true);
      if (!st) { ok = false; bad = n; break; }
      sec += (st.total || 0) / Math.max(1, kittenCount());
    }
    return (chainStoreCache[id] = { day, sec, ok, res: bad });
  }
  // The best open milestone (highest chain delta-T, at least -chainSlackYears) whose next step can be worked on.
  function milestoneCandidate() {
    if (!S.chainPlanner || !t130On()) return null;
    const year = 400 * (game.calendar.ticksPerDay || 10) / (game.ticksPerSecond || 5);
    const slack = -(Number(S.chainSlackYears) || 0) * year;
    const opts = [];
    for (const m of S.milestones || []) {
      const steps = chainSteps(m);
      if (!steps) continue;
      let all = null; // every step's prices, built only if a cache below misses
      const allPrices = () => {
        if (!all) { all = []; for (const s of steps) for (const q of stepPrices(s)) all.push({ name: q.name, val: q.val }); }
        return all;
      };
      let dT;
      try { dT = T130.chainDelta(m.id, steps.map((s) => ({ type: s.type, item: s.item, n: s.n })), allPrices); } catch (e) { continue; }
      // Storage the chain needs (science 115k, culture 15k...) is part of its cost: the storage mix's work time;
      // a chain whose storage is out of reach is skipped. Cached like the chain delta.
      const st = chainStorage(m.id, allPrices);
      if (!st.ok) { opts.push({ m, steps, dT: -Infinity, why: 'storage out of reach: ' + st.res }); continue; }
      dT -= st.sec;
      const t1 = (S.msTier1 || []).includes(m.id);
      if (!(dT >= slack - (t1 ? (Number(S.msSlackYears) || 0) * year : 0))) continue;
      opts.push({ m, steps, dT, t1 });
    }
    opts.sort((a, b) => b.dT - a.dT);
    state.milestones = opts.map((o) => `${o.m.id} ${o.why || 'dT ' + (o.dT / year).toFixed(1) + 'y'} next ${o.steps[0].name}`);
    // steps hold only what is missing, in order: step 0 is the next one (prerequisites first)
    for (const o of opts) { if (!isFinite(o.dT)) continue; const c = stepCandidate(o.m, o.steps, 0, o.dT); if (c) { if (o.t1) c.tier = 1; return c; } }
    return null;
  }

  function techCandidate(skip) {
    let path = S.techPath;
    if (S.constructionEarly && path.includes('construction') && path.indexOf('construction') > path.indexOf('animal')) {
      path = path.filter((x) => x !== 'construction');
      path.splice(path.indexOf('animal'), 0, 'construction');
    }
    for (const name of path) {
      const t = game.science.get(name);
      if (!t || t.researched || name === skip) continue;
      if (!t.unlocked) continue; // later techs in the path wait for their prerequisites
      const prices = game.science.getPrices(t);
      const block = storageBlock(prices);
      const eta = block ? Infinity : etaFor(prices);
      const w = Number(S.techWeight) || 1;
      return { kind: 'tech', name, label: t.label || name, prices, eta, block, weight: w, why: 'research path', tier: 2, score: (eta + 5) / w };
    }
    return null;
  }

  // A storage/producer step taken in place of a milestone step is valued with that milestone's chain (P2).
  function inheritChain(dst, c) { if (c.chainKey) { dst.chainKey = c.chainKey; dst.chainDT = c.chainDT; dst.chainLeft = c.chainLeft; } }
  // BACKLOG 10: a culture-storage step for a non-chain goal (Fascism: +13-19 y of T(130) at y500-550) is valued by the
  // goal's delta-T less the whole storage mix's village time, not as a plain building (dT ~0, so it lost to mansions).
  function cultureGoalDT(st, c) {
    if (!S.cultureGoalDT || c.block !== 'culture' || c.chainKey || !t130On()) return;
    let d; try { d = T130.delta(c); } catch (e) { return; }
    if (!isFinite(d)) return;
    st.chainDT = d - (Number(st.total) || 0) / Math.max(1, kittenCount());
    st.chainLeft = 1;
  }

  function chooseTarget(m) {
    const cands = [];
    const plan = state.plan;

    const boot = isBootstrap();
    // 1. Food (skipped during bootstrap): needed when the farmer target is above the allowed share.
    const fNeed = boot ? 0 : fcFarmers(m);
    const total = Math.max(m.kittens, maxKittens());
    const foodUrgent = !boot && (!fcSafe(m, 0) || (!m.farmerUnlocked && fcMin(m) < foodMargin()));
    if (!boot && (foodUrgent || (m.farmerUnlocked && fNeed > total * S.foodShareMax))) {
      const fb = fcBest(m, 0);
      if (fb) {
        const c = candidate('food', fb.name, foodUrgent ? 50 : 3, 'feed the village through winter');
        if (c) { c.tier = foodUrgent ? 1 : 2; cands.push(c); }
      }
    }

    // 2. Economy slot (payback mode): the best-paying house or production building.
    if (S.economyMode === 'payback') {
      // Best option that is reachable (fits storage, or its storage is reachable); else fall back to the next.
      const best = economyOptions().find((o) => {
        const prices = bldPrices(o.name);
        const blk = storageBlock(prices);
        return !blk || !!storageFor(blk, (prices.find((x) => x.name === blk) || {}).val);
      });
      if (best) {
        const isHouse = best.kind === 'housing';
        if (!isHouse || boot || fcSafe(m, HOUSING[best.name])) {
          const c = candidate(best.kind, best.name, Number(S.housingWeight) || 1, best.why);
          if (c) { c.tier = 2; cands.push(c); }
        } else {
          const fb = fcBest(m, HOUSING[best.name]);
          if (fb) { const c = candidate('food', fb.name, 2, `food needed before more ${best.name}s`); if (c) { c.tier = 2; cands.push(c); } }
        }
      }
    }
    // 2 (legacy). Housing: the next unit in the plan, if food allows it.
    if (S.economyMode !== 'payback' && plan && plan.steps.length) {
      const next = plan.steps[0];
      if (boot || fcSafe(m, HOUSING[next])) {
        const c = candidate('housing', next, Number(S.housingWeight) || 1, `+${HOUSING[next]} kittens (goal ${S.goal.targetKittens})`);
        if (c) { c.tier = 2; cands.push(c); }
      } else {
        const fb = fcBest(m, HOUSING[next]);
        if (fb) {
          const c = candidate('food', fb.name, 2, `food needed before more ${next}s`);
          if (c) { c.tier = 2; cands.push(c); }
        }
      }
    }

    const ffc = firstFactoryCandidate();
    if (ffc) cands.push(ffc);
    // 2b. Next tech on the research path.
    // 2a. P2: next step of the best milestone chain (its tech/upgrade is then skipped by the path/upgrade slots).
    try { trackMilestones(); } catch (e) { /* logging only */ }
    let mc = null;
    try { mc = milestoneCandidate(); } catch (e) { log('milestone planner failed: ' + e.message); }
    const tc = techCandidate(mc && mc.kind === 'tech' ? mc.name : null);
    if (tc) cands.push(tc);
    if (mc) cands.push(mc);
    const hc = ffHutsCandidate();
    if (hc) cands.push(hc);
    const uc = upgradeCandidate(mc && mc.kind === 'upgrade' ? mc.name : null);
    if (uc && !(hc && hc.name === uc.name)) cands.push(uc);
    const pc = policyCandidate();
    if (pc) cands.push(pc);
    const rc = religionCandidate();
    if (rc) cands.push(rc);
    const sc = shipCandidate();
    if (sc) cands.push(sc);
    else if (t130On()) { const ts = T130.shipCandidate(); if (ts) cands.push(ts); }
    else {
      // P3: a ship batch that pays back ranks just ahead of the economy slot's best (as investCandidate does).
      const sp = shipPlan();
      if (sp) {
        const econ = cands.filter((c) => c.tier === 2 && (c.kind === 'housing' || c.kind === 'invest') && isFinite(c.score)).sort((a, b) => a.score - b.score)[0];
        if (econ) sp.score = Math.min(sp.score, econ.score * 0.99);
        cands.push(sp);
      }
    }

    // 3. Support buildings (legacy mode only; payback mode values them in the economy slot).
    for (const name of (S.economyMode === 'payback' ? [] : Object.keys(S.support))) {
      const w = Number(S.support[name]) || 0;
      if (w <= 0) continue;
      const max = S.surplusMax[name];
      const b = game.bld.get(name);
      if (!b || (max >= 0 && b.val >= max)) continue;
      const c = candidate('support', name, w, 'support building');
      if (c) { c.tier = 3; cands.push(c); }
    }

    // Storage-blocked candidates get a storage building in their place; candidates with a resource
    // nobody produces get a producer building and/or forced workers (state.forcedJobs).
    const final = [];
    const forced = {};
    for (const c of cands) {
      const noSource = !c.block && !isFinite(c.eta) ? missingSource(c.prices) : null;
      if (noSource) {
        let pr = resolveSource(noSource, forced);
        if (pr && pr.block) {
          const st = storageFor(pr.block, (pr.prices.find((x) => x.name === pr.block) || {}).val, 0, c.kind === 'tech' || !!c.chainKey || !!c.bigStorage);
          if (st) st.why = `${pr.label} (for ${noSource}) needs more ${pr.block} storage`;
          pr = st;
        }
        if (pr) { if (!pr.why.includes('storage')) pr.why = `${c.label} needs ${noSource} income`; pr.weight = c.weight; pr.tier = c.tier; pr.score = (pr.eta + 5) / pr.weight; inheritChain(pr, c); final.push(pr); }
        continue;
      }
      if (c.block) {
        const st = storageFor(c.block, (c.prices.find((x) => x.name === c.block) || {}).val, 0, c.kind === 'tech' || !!c.chainKey || !!c.bigStorage);
        if (st) { st.why = `${c.label} needs more ${c.block} storage`; st.weight = c.weight; st.tier = c.tier; st.score = (st.eta + 5) / st.weight; inheritChain(st, c); cultureGoalDT(st, c); final.push(st); }
      } else final.push(c);
    }
    // Support buildings may not take scarce resources (crafted, culture, science, faith…) a goal is saving.
    const goalNeeds = {};
    for (const c of final) if (c.tier <= 2 && isFinite(c.eta)) for (const p of c.prices) goalNeeds[p.name] = Math.max(goalNeeds[p.name] || 0, p.val);
    const BASIC = new Set(['wood', 'minerals', 'catnip', 'iron', 'coal']);
    for (let i = final.length - 1; i >= 0; i--) {
      const c = final[i];
      if (c.tier === 3 && c.prices.some((p) => !BASIC.has(p.name) && goalNeeds[p.name] > 0)) final.splice(i, 1);
    }
    state.goalNeeds = goalNeeds;
    // Everything goals need, including goals that can't be afforded yet because a source is missing
    // (e.g. Iron Axe with no iron income) — used to decide which producers should run.
    const allNeeds = Object.assign({}, goalNeeds);
    for (const c of cands) if (c.tier <= 2) for (const p of c.prices) allNeeds[p.name] = Math.max(allNeeds[p.name] || 0, p.val);
    state.goalNeedsAll = allNeeds;
    if (t130On()) { try { T130.rescore(final); } catch (e) { log('t130 rescore failed: ' + e.message); } }
    for (const c of final) if (c.tier === 2) c.score *= pwMult(c); // tier 1 (food, factory) is never re-ordered by weights
    final.sort((a, b) => (a.tier - b.tier) || (a.score - b.score));
    let best = final[0] || null;
    // If the chosen goal is far away, investing in its bottleneck may be faster overall.
    const inv = investCandidate(best);
    if (inv) { final.unshift(inv); best = inv; }
    // Support buildings may jump ahead only while the goal target is far away.
    state.goalCands = final.filter((c) => c.tier <= 2);
    state.forcedJobs = forced;
    const cheapNextTo = (c, goal) => c.prices.every((p) => {
      const g = goal.prices.find((q) => q.name === p.name);
      return !g || p.val <= g.val * S.supportShareMax;
    });
    if (best && best.tier === 2 && best.eta > S.maxWaitSec) {
      const sup = final.filter((c) => c.tier === 3 && c.eta < best.eta && cheapNextTo(c, best)).sort((a, b) => a.score - b.score)[0];
      if (sup) { sup.why += ` (goal target ${best.label} is ${fmtTime(best.eta)} away)`; return sup; }
    }
    return best;
  }

  // ===========================================================================
  // Jobs
  // ===========================================================================
  const RES_TO_JOB = {
    wood: 'woodcutter', minerals: 'miner', science: 'scholar', manpower: 'hunter', furs: 'hunter',
    ivory: 'hunter', faith: 'priest', coal: 'geologist', gold: 'geologist', catnip: 'farmer',
  };

  function missingJobs(prices, depth) {
    depth = depth || 0;
    const jobs = new Set();
    for (const p of prices || []) {
      const r = res(p.name);
      if (r && r.value >= p.val) continue;
      if (CRAFTED.has(p.name) && depth < 3) {
        const craft = game.workshop.getCraft(p.name);
        if (craft) missingJobs(craft.prices.map((q) => ({ name: q.name, val: q.val * 1e9 })), depth + 1).forEach((j) => jobs.add(j));
        continue;
      }
      if (p.name === 'iron') { jobs.add('miner'); continue; } // smelters turn minerals into iron
      if (RES_TO_JOB[p.name]) jobs.add(RES_TO_JOB[p.name]);
    }
    return jobs;
  }

  // P5 plan-driven jobs: raw resources the next few planned purchases still need (crafts expanded, crafted stock
  // and craft bonus counted), turned into worker-seconds per job; shares = each job's part of the total.
  // A job whose every product sits at its cap gets no share (its output would be lost) and is listed in `capped`.
  function jobPerWorker(job, resName) {
    const mod = (job.modifiers || {})[resName] || 0;
    return mod * (1 + eff(resName + 'JobRatio')) * (1 + eff(resName + 'Ratio')) * (game.village.happiness || 1) * tps();
  }
  function planJobShares(target) {
    const plan = [];
    if (target) plan.push(target);
    for (const c of state.goalCands || []) {
      if (plan.length >= (Number(S.planJobsCount) || 3)) break;
      if (!plan.includes(c)) plan.push(c);
    }
    const raw = {};
    const add = (name, val, depth) => {
      if (!(val > 0)) return;
      if (CRAFTED.has(name) && depth < 4) {
        const craft = game.workshop.getCraft(name);
        if (craft && craft.unlocked) {
          const units = val / (1 + craftRatio(name));
          for (const q of craft.prices) add(q.name, q.val * units, depth + 1);
          return;
        }
      }
      raw[name] = (raw[name] || 0) + val;
    };
    for (const c of plan) {
      for (const p of c.prices || []) {
        const r = res(p.name);
        // Crafted stock already held covers part of this purchase.
        const val = CRAFTED.has(p.name) ? Math.max(0, p.val - (r ? r.value : 0)) : p.val;
        add(p.name, val, 0);
      }
    }
    const full = (n) => { const r = res(n); return !!r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger; };
    const ws = {}, capped = new Set();
    for (const job of game.village.jobs) {
      if (!job.unlocked || job.name === 'farmer' || S.baseJobWeights[job.name] === undefined) continue;
      const prods = Object.keys(job.modifiers || {}).filter((n) => job.modifiers[n] > 0);
      if (prods.length && prods.every(full)) { capped.add(job.name); continue; }
      let w = 0;
      for (const n of prods) {
        if (full(n)) continue;
        const r = res(n);
        const missing = (raw[n] || 0) - (r ? r.value : 0);
        const pw = jobPerWorker(job, n);
        if (missing > 0 && pw > 0) w += missing / pw;
      }
      if (w > 0) ws[job.name] = w;
    }
    const total = Object.values(ws).reduce((a, b) => a + b, 0);
    const shares = {};
    for (const [j, w] of Object.entries(ws)) shares[j] = w / total;
    return { shares, capped, plan: plan.map((c) => c.name) };
  }

  function jobTargets(m, target) {
    const total = kittenCount();
    let farmersWanted = m.farmers;
    if (m.farmerUnlocked && S.modules.food) {
      // Cap the farmer share; allow more only in a real emergency (negative income and low stock).
      const catnip = res('catnip');
      // Sticky emergency: starts when income is negative with low stock, ends when stock recovers to 40%.
      if (perTick('catnip') < 0 && catnip.value < (catnip.maxValue || 0) * 0.2) state.emergency = true;
      else if (catnip.value > (catnip.maxValue || 0) * 0.4) state.emergency = false;
      const emergency = !!state.emergency;
      const cap = Math.max(1, Math.floor(total * (emergency ? 0.8 : S.foodShareMax)));
      state.lastFNeed = isBootstrap() ? 0 : fcFarmers(m);
      farmersWanted = Math.min(total, cap, state.lastFNeed);
      // Safety net every cycle: catnip runs out before the season ends -> one more farmer.
      const net = perTick('catnip');
      const ticksLeft = (100 - (game.calendar.day || 0)) * 10;
      if (net < 0 && catnip.value / -net < ticksLeft) {
        state.safetyFarmers = Math.min(cap, Math.max(state.safetyFarmers || 0, m.farmers + 1));
      } else if (game.calendar.season !== state.safetySeason) {
        state.safetyFarmers = 0; // reset at each new season
      }
      state.safetySeason = game.calendar.season;
      farmersWanted = Math.max(farmersWanted, Math.min(total, state.safetyFarmers || 0));
      // (moves per rebalance are limited elsewhere, so surplus farmers are released gradually)
    }
    // Boost jobs for every goal-level candidate (next house, next tech, food), not only the chosen target.
    // Focus: the chosen target's missing resources get the big boost, other goal candidates a small one.
    // Only the job behind each goal's BOTTLENECK resource (slowest to collect, following crafts) gets boosted —
    // not every job behind every missing input (minerals at 68/s were boosted because slabs were "missing").
    const bottleneckJob = (c) => {
      let bn = bottleneck(c.prices);
      for (let d = 0; bn && d < 3 && CRAFTED.has(bn.name); d++) {
        const cr = game.workshop.getCraft(bn.name);
        if (!cr) break;
        // Units still to craft: what is missing (not the full price), divided by the craft bonus.
        // (Before: the full price → 65 compendiums' science looked missing while science sat at its cap,
        // so 42 kittens stayed scholars and research stalled from y200 on.)
        const need = (c.prices.find((p) => p.name === bn.name) || { val: 1 }).val;
        const have = res(bn.name) ? res(bn.name).value : 0;
        // Research chain only: for beams/slabs the old over-count happens to favour woodcutters early (+0.5 kitten y50).
        const fix = S.craftMissingFix && ['parchment', 'manuscript', 'compedium', 'blueprint'].includes(bn.name);
        const missing = fix ? Math.max(1, need - have) / (1 + craftRatio(bn.name)) : Math.max(1, need);
        bn = bottleneck(cr.prices.map((q) => ({ name: q.name, val: q.val * missing }))) || bn;
      }
      const set = new Set();
      if (!bn || bn.t <= 0) return set;
      if (bn.name === 'iron') set.add('miner');
      else if (RES_TO_JOB[bn.name]) set.add(RES_TO_JOB[bn.name]);
      return set;
    };
    const focus = target ? bottleneckJob(target) : new Set();
    const side = new Set();
    for (const c of state.goalCands || []) bottleneckJob(c).forEach((j) => side.add(j));
    const plan = S.planJobs ? planJobShares(target) : null;
    state.planJobShares = plan;
    const weights = {};
    for (const name of Object.keys(S.baseJobWeights)) {
      const job = getJob(name);
      if (!job || !job.unlocked) continue;
      if (plan) {
        const base = Number(S.baseJobWeights[name]) || 0;
        weights[name] = base * (plan.capped.has(name) ? S.planCapCut : 1) + S.planJobsBoost * (plan.shares[name] || 0);
        continue;
      }
      weights[name] = (Number(S.baseJobWeights[name]) || 0) + (focus.has(name) ? S.demandBoost : 0) + (side.has(name) ? S.sideBoost : 0);
    }
    // goldValue: after Geodesy, a starved gold stock (zebra/naga/lizard trades) boosts geologists.
    if (S.goldValue && weights.geologist !== undefined) {
      const gd = res('gold'), geo = game.workshop.get('geodesy');
      if (geo && geo.researched && gd.maxValue > 0 && gd.value < gd.maxValue * 0.2) weights.geologist *= Number(S.goldGeoBoost) || 4;
    }
    // Research gets a fixed share of the non-farmer workers while a research-path tech is waiting
    // (otherwise slow research never becomes the target and never gets scholars).
    const sci = res('science');
    if (weights.scholar !== undefined && techCandidate() && !(sci.maxValue > 0 && sci.value >= sci.maxValue * S.capTrigger)) {
      const others = Object.keys(weights).filter((n) => n !== 'scholar').reduce((a, n) => a + weights[n], 0);
      const share = Math.min(0.9, Math.max(0, S.researchShare));
      weights.scholar = Math.max(weights.scholar, others * share / (1 - share));
    }
    // Smooth the weights so a target change doesn't swing the whole workforce at once.
    state.wEma = state.wEma || {};
    for (const n of Object.keys(weights)) {
      const prev = state.wEma[n];
      weights[n] = prev === undefined ? weights[n] : prev * 0.8 + weights[n] * 0.2;
      state.wEma[n] = weights[n];
    }
    const rest = Math.max(0, total - farmersWanted);
    const sumW = Object.values(weights).reduce((a, b) => a + b, 0);
    const targets = { farmer: farmersWanted };
    if (sumW > 0) {
      // Largest remainder allocation.
      const raw = Object.keys(weights).map((n) => ({ n, v: rest * weights[n] / sumW }));
      let used = 0;
      raw.forEach((x) => { targets[x.n] = Math.floor(x.v); used += targets[x.n]; });
      raw.sort((a, b) => (b.v % 1) - (a.v % 1));
      for (let i = 0; used < rest && i < raw.length; i++, used++) targets[raw[i].n]++;
    }
    // Upkeep floor: buildings consume wood/minerals every tick; keep net income >= 0.
    for (const resName of ['wood', 'minerals']) {
      const job = JOB_BASE[resName][0];
      const pw = perWorkerSec(resName) / tps();
      const net = perTick(resName);
      const r = res(resName);
      // An empty stock hides the deficit (consumers just stop), so treat "empty and not growing" as a deficit too.
      const starved = r && r.maxValue > 0 && r.value < r.maxValue * 0.02 && net <= 0;
      if (pw <= 0 || (net >= 0 && !starved) || targets[job] === undefined) continue;
      const current = (getJob(job) || {}).value || 0;
      // Exact need when starved: total building upkeep / one worker's output (no ratchet).
      let upkeep = 0;
      for (const bd of game.bld.buildingsData) {
        const c = bldEffects(bd)[resName + 'PerTickCon'];
        if (c < 0) upkeep += -c * (bd.on !== undefined ? bd.on : bd.val);
      }
      const need = starved ? Math.ceil(upkeep / pw) + 1 : current + Math.ceil(-net / pw);
      state.forcedJobs = Object.assign({}, state.forcedJobs);
      state.forcedJobs[job] = Math.max(state.forcedJobs[job] || 0, need);
    }
    // Explorers need 1000 catpower: keep one hunter while races remain to be met.
    if (state.reserve && state.reserve.manpower >= 1000 && res('manpower').value < 1000) {
      state.forcedJobs = Object.assign({}, state.forcedJobs);
      state.forcedJobs.hunter = Math.max(state.forcedJobs.hunter || 0, 1);
    }
    // Forced workers: a goal needs a resource that only this job produces.
    for (const [job, n] of Object.entries(state.forcedJobs || {})) {
      if (targets[job] === undefined && !(getJob(job) && getJob(job).unlocked)) continue;
      let move = n - (targets[job] || 0);
      while (move-- > 0) {
        const donor = Object.keys(targets).filter((j) => j !== 'farmer' && j !== job && targets[j] > 0).sort((a, b) => targets[b] - targets[a])[0];
        if (!donor) break;
        targets[donor]--; targets[job] = (targets[job] || 0) + 1;
      }
    }
    // Luxury hunters: enough catpower to keep furs (and usually ivory) in stock, if it is cheap enough.
    const hunter = getJob('hunter');
    if (hunter && hunter.unlocked) {
      const hr = eff('hunterRatio');
      const fursPerTick = total * 0.01 * Math.max(0, 1 + eff('fursDemandRatio'));
      const needed = Math.ceil(fursPerTick / (0.06 * (0.40 + 0.325 * hr)) - 0.25);
      state.luxuryHunters = needed;
      if (needed > 0 && needed <= total * S.luxuryHunterMaxShare && (targets.hunter || 0) < needed) {
        let move = needed - (targets.hunter || 0);
        while (move-- > 0) {
          const donor = Object.keys(targets).filter((j) => j !== 'farmer' && j !== 'hunter' && targets[j] > 0).sort((a, b) => targets[b] - targets[a])[0];
          if (!donor) break;
          targets[donor]--; targets.hunter = (targets.hunter || 0) + 1;
        }
      }
    }
    if (!getJob('farmer') || !getJob('farmer').unlocked) delete targets.farmer;
    return targets;
  }

  function currentJobCounts() {
    const counts = {};
    for (const job of game.village.jobs) if (job.unlocked) counts[job.name] = job.value;
    return counts;
  }

  function moveKitten(from, to, urgent) {
    if (from) {
      const now = gameNow();
      const pool = game.village.sim.kittens.filter((k) => k.job === from);
      const settled = pool.filter((k) => !(k.__kgaMoved > 0) || now - k.__kgaMoved >= S.minStaySec * 1000);
      const kitten = (settled.length ? settled : urgent ? pool : [])[0];
      if (!kitten) return false;
      game.village.unassignJob(kitten);
    }
    const job = getJob(to);
    if (!job) return false;
    game.village.assignJob(job, 1);
    // Stamp the kitten that just got the job (assignJob picks a free kitten).
    const k = game.village.sim.kittens.find((x) => x.job === to && !(x.__kgaMoved > 0)) || game.village.sim.kittens.filter((x) => x.job === to).slice(-1)[0];
    if (k) k.__kgaMoved = gameNow();
    return true;
  }

  function rebalanceJobs(m, target, force) {
    const targets = jobTargets(m, target);
    state.jobTargets = targets;
    const counts = currentJobCounts();
    const under = () => Object.keys(targets).filter((j) => (counts[j] || 0) < targets[j]).sort((a, b) => ((counts[a] || 0) - targets[a]) - ((counts[b] || 0) - targets[b]));
    // Free kittens first.
    let free = game.village.getFreeKittens();
    while (free > 0) {
      const u = under();
      const to = u.length ? u[0] : Object.keys(targets)[0];
      if (!to || !moveKitten(null, to)) break;
      counts[to] = (counts[to] || 0) + 1; free--;
    }
    // Then move kittens between jobs (farmers urgent, otherwise throttled).
    const farmerShort = (targets.farmer || 0) - (counts.farmer || 0);
    const now = gameNow();
    if (!force && farmerShort <= 0 && now - state.lastRebalance < S.rebalanceEverySec * 1000) return;
    state.lastRebalance = now;
    let moves = farmerShort > 0 ? Math.min(5, farmerShort) : 2;
    const received = new Set();
    const offBy = (j) => (targets[j] || 0) - (counts[j] || 0);
    const outside = (j) => j === 'farmer' || Math.abs(offBy(j)) >= Math.max(S.jobDeadband, Math.ceil((targets[j] || 0) * 0.1));
    while (moves-- > 0) {
      const overBand = Object.keys(counts).some((j) => (counts[j] || 0) - (targets[j] || 0) >= (j === 'farmer' ? 1 : Math.max(S.jobDeadband, Math.ceil((targets[j] || 0) * 0.1))));
      const u = under().filter((j) => outside(j) || overBand);
      if (!u.length) break;
      const to = farmerShort > 0 && (counts.farmer || 0) < targets.farmer ? 'farmer' : u[0];
      const over = Object.keys(counts).filter((j) => j !== to && !received.has(j) && (counts[j] || 0) > (targets[j] || 0)).sort((a, b) => (counts[b] - (targets[b] || 0)) - (counts[a] - (targets[a] || 0)));
      if (!over.length) break;
      if (!moveKitten(over[0], to, to === 'farmer')) break;
      counts[over[0]]--; counts[to] = (counts[to] || 0) + 1; received.add(to);
      log(`Jobs: ${over[0]} → ${to}`);
    }
  }

  // ===========================================================================
  // Modules
  // ===========================================================================
  function observe() {
    const cal = game.calendar;
    if (cal.observeBtn || cal.observeRemainingTime > 0) {
      try { cal.observeHandler(); log('Observed the sky'); } catch (e) { /* ignore */ }
    }
  }

  function gather() {
    if (!isBootstrap()) return;
    const btn = Array.from(document.querySelectorAll('.btn')).find((el) => /gather catnip/i.test(el.textContent));
    if (btn) for (let i = 0; i < 10; i++) btn.click();
  }

  function refine(m, target) {
    const wood = res('wood');
    const catnip = res('catnip');
    const woodCraft = game.workshop.getCraft('wood');
    if (!woodCraft || !woodCraft.unlocked) return;
    const boot = isBootstrap();
    const wantsWood = !!target && target.prices.some((p) => p.name === 'wood' || p.name === 'beam');
    const overflowing = catnip.maxValue > 0 && catnip.value >= catnip.maxValue * 0.99;
    // Bootstrap: catnip becomes wood for the first huts. Afterwards only catnip that is literally full
    // (it would be lost) — a full catnip stock is what carries the village through winter (user's rule).
    if (!(boot && wantsWood) && !overflowing) return;
    const perUnit = 1 + craftRatio('wood');
    const woodPrice = target && target.prices.find((p) => p.name === 'wood');
    const room = wood.maxValue > 0 ? wood.maxValue - wood.value : Infinity;
    let woodNeed = woodPrice ? woodPrice.val - wood.value : room;
    woodNeed = Math.min(woodNeed, room);
    if (!(woodNeed > 0)) return;
    const reserve = winterReserve(m);
    let spare = boot ? catnip.value - reserve : 0;
    if (overflowing) spare = Math.max(spare, catnip.value - catnip.maxValue * 0.97);
    const units = Math.min(Math.floor(spare / 100), Math.ceil(woodNeed / perUnit));
    if (units >= 1 && game.workshop.craft('wood', units)) {
      record('craft:wood', [{ name: 'catnip', val: units * 100 }]);
      state.refined = (state.refined || 0) + units * 100;
      if (state.refined >= 2000) { log(`Refined ${fmt(state.refined)} catnip into wood`); state.refined = 0; }
    }
  }

  // Craft exactly the crafted items the target is missing, when their inputs are in stock.
  function craftFor(target, depth, spareOnly) {
    depth = depth || 0;
    if (!target || depth > 2) return;
    for (const p of target.prices) {
      if (!CRAFTED.has(p.name)) continue;
      const r = res(p.name);
      const missing = p.val - (r ? r.value : 0);
      if (missing <= 0) continue;
      const c = game.workshop.getCraft(p.name);
      if (!c || !c.unlocked) continue;
      const want = Math.ceil(missing / (1 + craftRatio(p.name)));
      craftFor({ prices: c.prices.map((q) => ({ name: q.name, val: q.val * want })) }, depth + 1, spareOnly); // e.g. compendium needs manuscripts first
      // Craft as many as the inputs allow right now (batches), without exceeding what is missing.
      let units = want;
      for (const q of c.prices) {
        const have = spareOnly ? spendable(q.name) : (res(q.name) ? res(q.name).value : 0);
        units = Math.min(units, Math.floor(have / q.val));
      }
      if (units < 1) continue;
      const inputs = c.prices.map((q) => ({ name: q.name, val: q.val * units }));
      if (game.workshop.craft(p.name, units)) { record('craft:' + p.name, inputs); if (units === want || units >= 5) log(`Crafted ${units} ${p.name} for ${target.label || 'target'}`); }
    }
  }

  function executeTarget(target) {
    craftFor(target);
    if (!target || !isFinite(target.eta) || !canAfford(target.prices)) return false;
    if (target.kind === 'policy') return target.chainKey ? buyPolicy(target.name, true) : policies(true);
    if (target.kind === 'craft') {
      if (game.workshop.craft(target.name, 1)) { record('craft:' + target.name, target.prices); log(`Crafted a ${target.label} — ${target.why}`); return true; }
      return false;
    }
    if (target.kind === 'religion') return buyReligion(target.name);
    if (target.kind === 'upgrade') {
      if (buyResearchLike('upgrade', target.name)) { log(`Upgrade: ${target.label}`); return true; }
      return false;
    }
    if (target.kind === 'tech') {
      if (buyResearchLike('tech', target.name)) { log(`Researched ${target.label} — ${target.why || "research path"}`); return true; }
      return false;
    }
    if (buyBuilding(target.name)) {
      log(`Built ${target.label} (#${game.bld.get(target.name).val}) — ${target.why}`);
      return true;
    }
    return false;
  }

  // Spare-input ship crafting: legacy cap; with P3 in eta mode only up to the accepted batch (shipPlan decides; free
  // crafting to 400 drained iron from steel and cost mansions, EXPERIMENTS P3 round 1); t130 mode values ships itself.
  function moreShipsCap() {
    if (S.shipBatchMin > 0 && t130On()) return Math.max(1, state.shipGoal || 0);
    if (!S.shipInvest) return S.maxShips;
    if (p3On()) return Math.max(S.maxShips, state.shipGoal || 0);
    return Number(S.shipCap) || 400;
  }
  function moreShips() {
    const z = game.diplomacy && game.diplomacy.get && game.diplomacy.get('zebras');
    const ship = res('ship'), c = game.workshop.getCraft('ship');
    if (!z || !z.unlocked || !ship || !c || !c.unlocked || ship.value >= moreShipsCap()) return;
    if (!wantedResources().has('titanium')) return;
    if (c.prices.every((q) => spendable(q.name) >= q.val) && game.workshop.craft('ship', 1)) {
      record('craft:ship', c.prices); log(`Crafted trade ship #${Math.round(ship.value)} (better zebra titanium)`);
    }
  }

  // Craft toward a goal's crafted price (e.g. compendiums for Physics) from inputs that are full (income
  // would be lost) or spare. Reservations can't deadlock it: Physics reserved its 50k science, so spare
  // science never became the compendiums Physics also needs (research stalled at y300, 2026-12-03).
  function craftToward(name, missing, depth) {
    const c = game.workshop.getCraft(name);
    if (!c || !c.unlocked || !S.crafts[name] || !(missing > 0)) return;
    let units = Math.ceil(missing / (1 + craftRatio(name)));
    for (const q of c.prices) {
      const r = res(q.name);
      if (!r) return;
      if (CRAFTED.has(q.name) && depth < 2 && r.value < q.val * units) craftToward(q.name, q.val * units - r.value, depth + 1);
      const full = r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger;
      // Only full inputs (their income is being lost) or crafted stock; spare-but-not-full wood went to
      // beams early and cost ~2 kittens at y50.
      const avail = full ? r.value * 0.5 : (CRAFTED.has(q.name) ? r.value : 0);
      units = Math.min(units, Math.floor(avail / q.val));
    }
    if (units >= 1 && game.workshop.craft(name, units)) {
      record('craft:' + name, c.prices.map((q) => ({ name: q.name, val: q.val * units })));
      log(`Crafted ${units} ${name} toward a goal`);
    }
  }

  function craft(target) {
    moreShips();
    if (S.craftTowardGoals) {
      for (const g of [target].concat(state.goalCands || [])) {
        // Research goals only: for buildings, half of a full wood stock went to beams early (−2 kittens at y50).
        if (!g || !g.prices || g.kind !== 'tech') continue;
        for (const p of g.prices) if (CRAFTED.has(p.name) && p.name !== 'ship') craftToward(p.name, p.val - res(p.name).value, 0);
      }
    }
    for (const name of Object.keys(S.crafts)) {
      if (!S.crafts[name]) continue;
      const c = game.workshop.getCraft(name);
      if (!c || !c.unlocked) continue;
      const nearCap = c.prices.some((p) => { const r = res(p.name); return r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger; });
      if (!nearCap) continue;
      // Never craft away what the target is saving for (unless it's overflowing).
      let units = Infinity;
      for (const p of c.prices) units = Math.min(units, Math.floor(spendable(p.name) / p.val));
      units = Math.floor(units * 0.5);
      if (units >= 1 && game.workshop.craft(name, units)) { record('craft:' + name, c.prices.map((p) => ({ name: p.name, val: p.val * units }))); log(`Crafted ${units} ${name}`); }
    }
  }

  function research() {
    let bought = false;
    for (const tech of game.science.techs) {
      if (!tech.unlocked || tech.researched || S.skipTechs.includes(tech.name)) continue;
      if (!canAffordSurplus(game.science.getPrices(tech))) continue;
      if (buyResearchLike('tech', tech.name)) { log(`Researched ${tech.label || tech.name}`); bought = true; }
    }
    return bought;
  }

  function upgrades() {
    let bought = false;
    for (const up of game.workshop.upgrades) {
      if (!up.unlocked || up.researched) continue;
      const prices = typeof game.workshop.getPrices === 'function' ? game.workshop.getPrices(up) : up.prices;
      if (!canAffordSurplus(prices)) continue;
      if (buyResearchLike('upgrade', up.name)) { log(`Upgrade: ${up.label || up.name}`); bought = true; }
    }
    return bought;
  }

  function surplus() {
    let bought = false;
    for (const name of Object.keys(S.surplusMax)) {
      const max = Number(S.surplusMax[name]);
      if (max === 0) continue;
      const b = game.bld.get(name);
      if (!b || !b.unlocked || (max > 0 && b.val >= max) || upkeepTooHigh(b)) continue;
      const prices = bldPrices(name);
      // Surplus = every price resource is either uncapped-and-unreserved or about to overflow.
      if (!canAffordSurplus(prices)) continue;
      if (buyBuilding(name)) { log(`Built ${b.label || name} with spare resources`); bought = true; }
    }
    return bought;
  }

  const POLICY_WHY = {
    tradition: 'cheaper manuscripts (theology/astronomy/temples)', monarchy: 'leader ×1.95, keeps fascism open',
    diplomacy: 'cheaper trades (zebra titanium for mansions)', stoicism: 'halves luxury use → furs/ivory affordable',
    clearCutting: '+30% wood (the housing bottleneck)', mysticism: '+5% faith/culture (religion goals)',
    culturalExchange: '+5% culture (policies cost culture)', zebraRelationsAppeasement: 'better zebra trades (titanium)',
    fascism: 'log houses −50% and no per-kitten unhappiness', sustainability: '+5% happiness, less pollution',
    openWoodlands: '+12.5% wood and minerals',
  };

  function policies(asTarget) {
    if (S.policyMode !== 'auto') return false;
    const Cls = resolveClass(['classes.ui.PolicyBtnController']);
    if (!Cls || !game.science.getPolicy) return false;
    for (const name of S.policyPlan) if (buyPolicy(name, asTarget, Cls)) return true;
    return false;
  }
  function buyPolicy(name, asTarget, Cls) {
    Cls = Cls || resolveClass(['classes.ui.PolicyBtnController']);
    if (!Cls || !game.science.getPolicy) return false;
    const p = game.science.getPolicy(name);
    if (!p || !p.unlocked || p.researched || p.blocked) return false;
    if ((p.blocks || []).some((b) => { const q = game.science.getPolicy(b); return q && q.researched; })) return false;
    try {
      const ctrl = new Cls(game);
      const model = ctrl.fetchModel({ id: name });
      const prices = model.prices || p.prices;
      if (!(asTarget ? canAfford(prices) : canAffordSurplus(prices))) return false;
      ctrl.buyItem(model, { boughtByQueue: true });
      if (p.researched) {
        record('policy:' + name, prices);
        log(`Policy: ${p.label || name} — ${POLICY_WHY[name] || 'milestone'}`);
        return true;
      }
    } catch (e) { console.warn('[KG Auto] policy failed', name, e); }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Switchable consumers (smelters…): run only as many as current goals need, within a wood/mineral budget.
  // ---------------------------------------------------------------------------
  function switchConsumers() {
    const wanted = wantedResources();
    // (gold is wanted only when a goal needs it — not just because trading exists)
    let changed = false;
    for (const b of game.bld.buildingsData) {
      if (!b.val || b.togglableOnOff || b.stages) continue;
      const e = bldEffects(b);
      const cons = Object.keys(e).filter((k) => k.endsWith('PerTickCon') && e[k] < 0).map((k) => ({ res: k.slice(0, -10), per: -e[k] }));
      const prods = Object.keys(e).filter((k) => k.endsWith('PerTickAutoprod') && e[k] > 0).map((k) => k.slice(0, -15));
      if (!cons.length || !prods.length) continue;
      // Is any product needed (and not already full)?
      const needed = prods.some((p) => { const r = res(p); return wanted.has(p) && !(r && r.maxValue > 0 && r.value >= r.maxValue * S.capTrigger); });
      let want = needed ? b.val : 0;
      for (const c of cons) {
        const r = res(c.res);
        if (!r) continue;
        const gross = perTick(c.res) + c.per * b.on; // income before these buildings
        const share = wanted.has(c.res) ? S.consumerBudget : 1;
        want = Math.min(want, Math.max(0, Math.floor(gross * share / c.per)));
      }
      if (want === b.on) continue;
      try {
        const Cls = resolveClass(['classes.ui.btn.BuildingBtnModernController', 'com.nuclearunicorn.game.ui.BuildingBtnModernController']);
        const ctrl = new Cls(game);
        const model = ctrl.fetchModel({ building: b.name, key: b.name });
        if (want > b.on) ctrl.on(model, want - b.on); else ctrl.off(model, b.on - want);
        changed = true;
        state.lastSwitch = state.lastSwitch || {};
        if (state.lastSwitch[b.name] !== want) log(`${b.label || b.name}: ${want}/${b.val} running (${needed ? 'goals need ' + prods.filter((p) => wanted.has(p)).join('/') : 'nothing needs ' + prods.join('/')})`);
        state.lastSwitch[b.name] = want;
      } catch (e) { console.warn('[KG Auto] switch failed', b.name, e); }
    }
    return changed;
  }

  // ---------------------------------------------------------------------------
  // Trade: explore for races; trade when a goal needs what a race sells, or what it buys would overflow.
  // Pays only with spare resources (the reserve system protects what goals are saving).
  // ---------------------------------------------------------------------------
  function explore() {
    const dip = game.diplomacy;
    if (!dip || !dip.races || !dip.hasUnlockedRaces || !dip.hasUnlockedRaces()) return false;
    const zebrasFindable = dip.get('zebras') && !dip.get('zebras').unlocked && res('ship') && res('ship').value >= 1;
    if (!dip.races.some((r) => !r.unlocked && !r.hidden) && !zebrasFindable) return false;
    if (spendable('manpower') < 1000) return false;
    game.resPool.addResEvent('manpower', -1000);
    const race = dip.unlockRandomRace();
    if (!race) { game.resPool.addResEvent('manpower', 1000); return false; }
    record('explore', [{ name: 'manpower', val: 1000 }]);
    log(`Explorers met the ${race.title || race.name}`);
    return true;
  }

  // Resources goals still lack, including the inputs of crafted ones (beam → wood, plate → iron…).
  function wantedResources() {
    const wanted = new Set();
    const add = (name, depth) => {
      wanted.add(name);
      const c = CRAFTED.has(name) && depth < 3 ? game.workshop.getCraft(name) : null;
      if (c) c.prices.forEach((q) => add(q.name, depth + 1));
    };
    for (const [name, need] of Object.entries(state.goalNeedsAll || state.goalNeeds || {})) {
      const r = res(name);
      if (r && r.value < need) add(name, 0);
    }
    const z = game.diplomacy && game.diplomacy.get && game.diplomacy.get('zebras');
    if (wanted.has('titanium') && z && z.unlocked) { wanted.add('gold'); wanted.add('slab'); wanted.add('minerals'); }
    return wanted;
  }

  function trade() {
    const dip = game.diplomacy;
    if (!dip || !dip.races || !dip.tradeMultiple) return false;
    const mpCost = dip.getManpowerCost(), goldCost = dip.getGoldCost(), vol = dip.getTradeVolume();
    const wanted = wantedResources();
    let did = false;
    // Titanium first: while it is wanted and the zebras are met, gold is kept for zebra trades
    // (gold went to naga/lizard trades before). Zebras trade with all available gold; others only with the rest.
    const z = dip.get('zebras');
    const zebraFirst = z && z.unlocked && wanted.has('titanium');
    const goldKeep = zebraFirst ? goldCost * 5 : 0;
    const races = zebraFirst ? [z].concat(dip.races.filter((r) => r !== z)) : dip.races;
    for (const race of races) {
      if (!race.unlocked || !race.buys || !race.buys.length) continue;
      const buy = race.buys[0];
      const main = (race.sells || []).filter((x) => (x.chance === undefined ? 1 : x.chance) >= 0.5 && !(x.minLevel > 0)).map((x) => x.name);
      if (race.name === 'zebras') main.push('titanium');
      const useful = main.filter((n) => wanted.has(n));
      const br = res(buy.name);
      const overflowing = br && br.maxValue > 0 && br.value >= br.maxValue * S.capTrigger;
      if (!useful.length && !(overflowing && main.some((n) => ['wood', 'catnip', 'iron', 'titanium', 'minerals'].includes(n)))) continue;
      const cost = buy.val * vol;
      const goldAvail = race === z && zebraFirst ? res('gold').value : spendable('gold') - goldKeep;
      const amt = Math.floor(Math.min(spendable(buy.name) / cost, goldCost > 0 ? goldAvail / goldCost : 1e9,
        mpCost > 0 ? spendable('manpower') / mpCost : 1e9, S.maxTradesPerCycle));
      if (amt < 1) continue;
      const before = res(buy.name).value;
      dip.tradeMultiple(race, amt);
      if (res(buy.name).value >= before) continue; // trade did not happen
      record('trade:' + race.name, [{ name: buy.name, val: cost * amt }, { name: 'gold', val: goldCost * amt }, { name: 'manpower', val: mpCost * amt }]);
      log(`Traded ${amt}× with ${race.title || race.name} (${buy.name} → ${(useful.length ? useful : main).join('/')})`);
      did = true;
    }
    return did;
  }

  function hunt() {
    const mp = res('manpower');
    if (!mp || mp.maxValue <= 0 || !getJob('hunter') || !getJob('hunter').unlocked) return;
    const needFurs = (state.forcedJobs && state.forcedJobs.hunter) ||
      (state.goalCands || []).some((c) => missingJobs(c.prices).has('hunter')) || (res('furs').value <= 0 && (state.jobTargets || {}).hunter > 0);
    if (spendable('manpower') < 100 || (mp.value < mp.maxValue * S.capTrigger && !needFurs)) return;
    // Hunt only with spare catpower (explorers may have 1000 reserved).
    const cost = Math.max(1, 100 - eff('huntCatpowerDiscount'));
    const all = Math.floor(mp.value / cost), want = Math.floor(spendable('manpower') / cost);
    if (want < 1 || all < 1) return;
    if (want >= all || !game.village.huntFraction) game.village.huntAll();
    else game.village.huntFraction(all / want);
    log('Sent hunters');
  }

  function praise() {
    const faith = res('faith');
    if (!faith || faith.maxValue <= 0 || faith.value < faith.maxValue * S.capTrigger) return;
    // Save faith for the next visible religion upgrade if it fits in faith storage (user's guide).
    const next = nextReligionUpgrade();
    if (next) {
      let prices = next.prices || [];
      try { const m = ruModel(next.name); if (m && m.model.prices) prices = m.model.prices; } catch (e) { /* keep */ }
      const fp = prices.find((p) => p.name === 'faith');
      // Hold faith only while it is what the upgrade waits for. If another price (e.g. gold for Golden Spire) takes
      // longer than refilling the faith after a praise, praising now loses nothing.
      let otherEta = 0;
      for (const p of prices) if (p.name !== 'faith') otherEta = Math.max(otherEta, secondsFor(p.name, p.val));
      const fr = ratePerSec('faith');
      const refill = fp && fr > 0 ? fp.val / fr : Infinity;
      const blocked = S.religion.praiseWhenBlocked && otherEta > refill;
      if (fp && fp.val <= faith.maxValue && !blocked) return;
    }
    game.religion.praise();
    log('Praised the sun');
  }

  // ===========================================================================
  // Main cycle
  // ===========================================================================
  let lastPlanAt = 0;
  // BACKLOG 1: keep a kitten with the wanted trait as leader (off when S.leaderTrait is empty).
  function leaderRoutine() {
    const want = S.leaderTrait;
    if (!want || !game.village.makeLeader) return false;
    if (!game.science.get('civil') || !game.science.get('civil').researched) return false;
    const th = game.science.getPolicy && game.science.getPolicy('theocracy');
    if (th && th.researched) return false; // leaders must then be priests: not handled
    const cur = game.village.leader;
    if (cur && cur.trait && cur.trait.name === want) return false;
    let best = null;
    for (const k of game.village.sim.kittens) {
      if (!k.trait || k.trait.name !== want) continue;
      if (!best || (k.rank || 0) > (best.rank || 0) || ((k.rank || 0) === (best.rank || 0) && (k.exp || 0) > (best.exp || 0))) best = k;
    }
    if (!best) return false;
    game.village.makeLeader(best);
    if (game.village.leader === best) { log(`Leader: ${best.name} ${best.surname} (${want}, rank ${best.rank || 0})`); return true; }
    return false;
  }

  function step(name, fn) {
    if (!S.modules[name]) return false;
    try { return fn() === true; } catch (e) { console.error('[KG Auto]', name, e); log(`Error in ${name}: ${e.message}`); return false; }
  }

  function cycle() {
    if (!S.enabled || !game) return;
    priceMemo.effects = null; // new cycle: drop the price memo
    let changed = false;
    const m = catnipModel();
    state.m = m;

    if (gameNow() - lastPlanAt > 15000 || !state.plan) {
      try { state.plan = planHousing(); } catch (e) { console.error(e); }
      lastPlanAt = gameNow();
    }

    // Pick the target and reserve its resources.
    let target = null;
    if (S.modules.planner) {
      try { target = chooseTarget(m); } catch (e) { console.error('[KG Auto] chooseTarget', e); }
    }
    state.target = target;
    // Reserve for the target and every other reachable goal-level candidate.
    state.reserve = {};
    const reserveFor = (c) => { if (c && isFinite(c.eta)) for (const p of c.prices) state.reserve[p.name] = Math.max(state.reserve[p.name] || 0, p.val); };
    reserveFor(target);
    (state.goalCands || []).forEach(reserveFor);
    // Save 1000 catpower for explorers while there are races left to meet (and the cap allows it).
    const dip = game.diplomacy;
    if (S.modules.trade && dip && dip.races && dip.hasUnlockedRaces && dip.hasUnlockedRaces() &&
        (dip.races.some((r) => !r.unlocked && !r.hidden) || (dip.get('zebras') && !dip.get('zebras').unlocked && res('ship') && res('ship').value >= 1)) &&
        res('manpower').maxValue >= 1000) {
      state.reserve.manpower = Math.max(state.reserve.manpower || 0, 1000);
    }
    // Keep ~2 minutes of luxury upkeep in stock (happiness), never craft it away.
    const keep = kittenCount() * 0.01 * tps() * 120;
    state.reserve.furs = Math.max(state.reserve.furs || 0, keep);
    state.reserve.ivory = Math.max(state.reserve.ivory || 0, keep * 0.7);
    const key = target ? target.name : '';
    if (key !== state.lastTargetKey) {
      state.lastTargetKey = key;
      if (target) log(`Target: ${target.label} (${target.why}), ETA ${fmtTime(target.eta)}`);
      // (no immediate rebalance on target change: workers move on the normal schedule)
    }

    // Waste meter: share of cycles each resource sits at its cap (production lost).
    state.cycles = (state.cycles || 0) + 1;
    state.capped = state.capped || {};
    for (const n of ['catnip', 'wood', 'minerals', 'science', 'iron', 'coal', 'culture', 'faith', 'gold', 'manpower']) {
      const r = res(n);
      if (r && r.unlocked !== false && r.maxValue > 0 && r.value >= r.maxValue * 0.99) state.capped[n] = (state.capped[n] || 0) + 1;
    }
    // Idle-job meter (P5): non-farmer kittens whose job's every product sits at its cap (their output is lost).
    for (const job of game.village.jobs) {
      if (!job.unlocked || !job.value || job.name === 'farmer') continue;
      state.jobKC = (state.jobKC || 0) + job.value;
      const prods = Object.keys(job.modifiers || {}).filter((n) => job.modifiers[n] > 0);
      if (prods.length && prods.every((n) => { const r = res(n); return r && r.maxValue > 0 && r.value >= r.maxValue * 0.99; })) {
        state.idleKC = (state.idleKC || 0) + job.value;
      }
    }

    step('observe', observe);
    step('gather', gather);
    step('jobs', () => rebalanceJobs(m, target, false));
    if (gameNow() - (state.lastSwitchAt || -1e12) > S.rebalanceEverySec * 1000) { state.lastSwitchAt = gameNow(); step('switch', switchConsumers); }
    step('refine', () => refine(m, target));
    if (S.modules.planner) changed = step('planner', () => executeTarget(target)) || changed;
    // Also craft toward the other goal candidates, with spare inputs only.
    if (S.modules.planner) step('planner', () => { for (const c of state.goalCands || []) if (c !== target) craftFor(c, 0, true); });
    if (S.modules.planner && isBootstrap()) changed = step('planner', bootstrapFields) || changed;
    step('craft', () => craft(target));
    changed = step('research', research) || changed;
    changed = step('upgrades', upgrades) || changed;
    changed = step('policies', policies) || changed;
    changed = step('trade', explore) || changed;
    changed = step('trade', trade) || changed;
    changed = step('reset', resetModule) || changed;
    changed = step('surplus', surplus) || changed;
    step('hunt', hunt);
    step('praise', praise);
    step('hunt', leaderRoutine);

    if (changed) { lastPlanAt = 0; if (typeof game.render === 'function') game.render(); }
    renderPlan(m);
  }

  function restartTimer() {
    if (timer) clearInterval(timer);
    if (window.KGA_MANUAL) return; // test harness drives cycle() itself
    timer = setInterval(cycle, Math.max(250, Number(S.intervalMs) || 4000));
  }

  // ===========================================================================
  // Diagnostics
  // ===========================================================================
  function diagnostics() {
    const checks = {
      'resPool.get': typeof game.resPool.get === 'function',
      'getResourcePerTick': typeof game.getResourcePerTick === 'function',
      'getEffect': typeof game.getEffect === 'function',
      'bld.get / getPrices': typeof game.bld.get === 'function' && typeof game.bld.getPrices === 'function',
      'Building controller': !!resolveClass(['classes.ui.btn.BuildingBtnModernController', 'com.nuclearunicorn.game.ui.BuildingBtnModernController']),
      'Staged building controller': !!resolveClass(['classes.ui.btn.StagingBldBtnController', 'com.nuclearunicorn.game.ui.StagingBldBtnController']),
      'Tech controller': !!resolveClass(['com.nuclearunicorn.game.ui.TechButtonController', 'classes.ui.btn.TechButtonController']),
      'Upgrade controller': !!resolveClass(['com.nuclearunicorn.game.ui.UpgradeButtonController', 'classes.ui.btn.UpgradeButtonController']),
      'workshop.craft / getCraft': typeof game.workshop.craft === 'function' && typeof game.workshop.getCraft === 'function',
      'village.assignJob / unassignJob': typeof game.village.assignJob === 'function' && typeof game.village.unassignJob === 'function',
      'village.sim.kittens': !!(game.village.sim && Array.isArray(game.village.sim.kittens)),
      'village.maxKittens': typeof game.village.maxKittens === 'number',
      'village.happiness': typeof game.village.happiness === 'number',
      'calendar.season / day': typeof game.calendar.season === 'number' && typeof game.calendar.day === 'number',
      'calendar.getWeatherMod': typeof game.calendar.getWeatherMod === 'function',
      'religion.praise': typeof game.religion.praise === 'function',
    };
    const lines = Object.keys(checks).map((k) => `${checks[k] ? 'OK     ' : 'MISSING'}  ${k}`);
    console.log('[KG Auto] Diagnostics\n' + lines.join('\n'));
    log('Diagnostics: ' + Object.values(checks).filter(Boolean).length + '/' + lines.length + ' OK');
    lines.filter((l) => l.startsWith('MISSING')).forEach((l) => log(l));
  }

  // ===========================================================================
  // Panel
  // ===========================================================================
  let panel, logBox, planBox;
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
  function select(label, options, get, set) {
    const s = el('select');
    options.forEach(([v, t]) => s.appendChild(el('option', { value: v, textContent: t, selected: get() === v })));
    s.addEventListener('change', () => { set(s.value); saveSettings(); });
    return el('label', { className: 'kga-row' }, [label + ' ', s]);
  }
  function section(title, body, open) {
    const content = el('div', { className: 'kga-body' }, body);
    content.style.display = open ? 'block' : 'none';
    const head = el('div', { className: 'kga-head', textContent: (open ? '▾ ' : '▸ ') + title });
    head.addEventListener('click', () => {
      const isOpen = content.style.display === 'none';
      content.style.display = isOpen ? 'block' : 'none';
      head.textContent = (isOpen ? '▾ ' : '▸ ') + title;
    });
    return el('div', { className: 'kga-section' }, [head, content]);
  }
  function renderLog() { if (logBox) logBox.textContent = logLines.join('\n'); }

  function renderPlan(m) {
    if (!planBox) return;
    const lines = [];
    lines.push(`Kittens ${kittenCount()} / ${maxKittens()} → goal ${S.goal.targetKittens}`);
    const p = S.economyMode === 'payback' ? null : state.plan;
    if (p) {
      const h = Object.keys(p.counts).filter((n) => game.bld.get(n) && game.bld.get(n).unlocked)
        .map((n) => `${n} ${p.counts[n].have}/${p.counts[n].plan}`).join(', ');
      const onlyHuts = !(game.bld.get('logHouse') && game.bld.get('logHouse').unlocked);
      lines.push(`Housing plan: ${h || '—'}${onlyHuts ? ' (only huts unlocked — plan will change with Construction)' : p.reachable ? '' : ' (not reachable yet)'}`);
      lines.push(`Next housing: ${p.steps.slice(0, 6).join(' → ') || '—'}`);
    }
    if (state.economy && state.economy.length) lines.push('Best paybacks: ' + state.economy.slice(0, 4).map((o) => `${o.name} ${fmtTime(o.payback)}`).join(', '));
    const t = state.target;
    lines.push(t ? `Target: ${t.label} — ${t.why}\n  ETA ${fmtTime(t.eta)} | ${t.prices.map((x) => `${x.name} ${fmt(res(x.name).value)}/${fmt(x.val)}`).join(', ')}` : 'Target: —');
    if (m) {
      const minStock = fcMin(m);
      lines.push(`Phase: ${isBootstrap() ? 'bootstrap (fields → refine → huts)' : 'planner'} | forecast runs: ${foodCache.runs}`);
      lines.push(`Food: lowest winter catnip ≈ ${fmt(minStock)} (margin ${fmt(foodMargin())}), farmers ${m.farmers} → ${state.jobTargets ? state.jobTargets.farmer || 0 : '?'}`);
    }
    if (state.jobTargets) lines.push('Jobs target: ' + Object.keys(state.jobTargets).map((j) => `${j} ${state.jobTargets[j]}`).join(', '));
    planBox.textContent = lines.join('\n');
  }

  function buildPanel() {
    const style = el('style', { textContent: `
      #kga-panel{position:fixed;bottom:10px;right:10px;width:330px;max-height:85vh;overflow:auto;z-index:99999;
        background:#fafafa;color:#222;border:1px solid #999;border-radius:6px;font:12px sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)}
      #kga-panel .kga-title{display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#333;color:#fff;cursor:pointer}
      #kga-panel .kga-row{display:block;padding:2px 8px}
      #kga-panel .kga-num{width:60px}
      #kga-panel .kga-head{padding:4px 8px;background:#e6e6e6;cursor:pointer;font-weight:bold}
      #kga-panel .kga-note{padding:2px 8px;color:#666;font-style:italic}
      #kga-panel .kga-plan{white-space:pre-wrap;font:11px monospace;padding:4px 8px;background:#fff}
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
    const title = el('div', { className: 'kga-title' }, [el('span', { textContent: 'Kittens Auto v' + VERSION }), masterBtn]);
    title.addEventListener('click', () => panel.classList.toggle('kga-min'));

    planBox = el('div', { className: 'kga-plan', textContent: 'Waiting for first cycle…' });

    const modules = Object.keys(S.modules).map((k) => checkbox(k, () => S.modules[k], (v) => { S.modules[k] = v; }));
    const general = [
      numberField('Goal: kittens', () => S.goal.targetKittens, (v) => { S.goal.targetKittens = v; lastPlanAt = 0; }),
      numberField('Interval (ms)', () => S.intervalMs, (v) => { S.intervalMs = v; restartTimer(); }, 250),
      numberField('Near-cap trigger (0–1)', () => S.capTrigger, (v) => { S.capTrigger = v; }, 0.05),
      numberField('Housing priority weight', () => S.housingWeight, (v) => { S.housingWeight = v; }, 0.5),
      numberField('Support may jump ahead if goal is > (s)', () => S.maxWaitSec, (v) => { S.maxWaitSec = v; }, 30),
      numberField('Max farmer share (0–1)', () => S.foodShareMax, (v) => { S.foodShareMax = v; }, 0.05),
      numberField('Winter catnip margin (0–1 of cap)', () => S.foodMargin, (v) => { S.foodMargin = v; }, 0.01),
      numberField('Job rebalance every (s)', () => S.rebalanceEverySec, (v) => { S.rebalanceEverySec = v; }),
    ];
    const jobs = [el('div', { className: 'kga-note', textContent: 'Farmers come from the winter forecast. Jobs producing what the target lacks get +' + S.demandBoost + '.' })]
      .concat(Object.keys(S.baseJobWeights).map((j) => numberField(j, () => S.baseJobWeights[j], (v) => { S.baseJobWeights[j] = v; })));
    const support = [el('div', { className: 'kga-note', textContent: 'Weight as executor target (0 = never). Higher = more important.' })]
      .concat(Object.keys(S.support).map((b) => numberField(b, () => S.support[b], (v) => { S.support[b] = v; }, 0.1)));
    const surplusRows = [el('div', { className: 'kga-note', textContent: 'Bought with resources the target is not saving. Max count (-1 = ∞, 0 = never).' })]
      .concat(Object.keys(S.surplusMax).map((b) => numberField(b, () => S.surplusMax[b], (v) => { S.surplusMax[b] = v; })));
    const crafts = Object.keys(S.crafts).map((c) => checkbox(c, () => S.crafts[c], (v) => { S.crafts[c] = v; }));
    const resetRows = [
      el('div', { className: 'kga-note', textContent: 'None: never acts. Religion only: when ready, Transcend → Adore, then you reset. Fully automatic: backup + religion routine + reset.' }),
      select('Reset automation', [['none', 'None (default)'], ['religion', 'Religion routine only'], ['full', 'Fully automatic']], () => S.resetMode, (v) => { S.resetMode = v; }),
      checkbox('Buy Stained Glass', () => S.religion.buyStainedGlass, (v) => { S.religion.buyStainedGlass = v; }),
      checkbox('Buy Basilica', () => S.religion.buyBasilica, (v) => { S.religion.buyBasilica = v; }),
      numberField('Reset when kittens ≥', () => S.resetWhen.kittensAtLeast, (v) => { S.resetWhen.kittensAtLeast = v; }),
      checkbox('…and Apocrypha bought', () => S.resetWhen.requireApocrypha, (v) => { S.resetWhen.requireApocrypha = v; }),
      checkbox('…and housing full', () => S.resetWhen.requireFullHousing, (v) => { S.resetWhen.requireFullHousing = v; }),
      numberField('Keep praise bonus ≥ (after transcending)', () => S.religion.minPraiseBonusAfterTranscend, (v) => { S.religion.minPraiseBonusAfterTranscend = v; }, 0.01),
    ];
    const prepBtn = el('button', { textContent: 'Prepare reset (Transcend → Adore)' });
    prepBtn.addEventListener('click', () => religionRoutine(false));
    resetRows.push(prepBtn);
    const policyRows = [
      el('div', { className: 'kga-note', textContent: 'Bought in this order when unlocked and affordable with spare resources. Permanent for the run.' }),
      select('Policies', [['auto', 'Automatic (plan below)'], ['off', 'Off (choose yourself)']], () => S.policyMode, (v) => { S.policyMode = v; }),
    ].concat(S.policyPlan.map((n) => el('div', { className: 'kga-note', textContent: `${n}: ${POLICY_WHY[n] || ''}` })));

    const diagBtn = el('button', { textContent: 'Run diagnostics' });
    diagBtn.addEventListener('click', diagnostics);
    const resetBtn = el('button', { textContent: 'Reset settings' });
    resetBtn.addEventListener('click', () => { localStorage.removeItem(STORAGE_KEY); log('Settings reset — reload the page to apply defaults'); });

    logBox = el('div', { className: 'kga-log' });
    const content = el('div', { className: 'kga-content' }, [
      section('Plan', [planBox], true),
      section('Modules', modules),
      section('General', general),
      section('Job weights', jobs),
      section('Support buildings (targets)', support),
      section('Surplus buildings', surplusRows),
      section('Crafts', crafts),
      section('Policies', policyRows),
      section('Reset & religion', resetRows),
      el('div', {}, [diagBtn, resetBtn]),
      logBox,
    ]);
    panel = el('div', { id: 'kga-panel' }, [title, content]);
    document.body.appendChild(panel);
    renderLog();
  }

  // ===========================================================================
  // Boot
  // ===========================================================================
  let tries = 0;
  const waitForGame = setInterval(() => {
    tries++;
    const g = window.gamePage || window.game;
    if (g && g.resPool && g.bld && g.village && g.science) {
      clearInterval(waitForGame);
      game = g;
      buildPanel();
      restartTimer();
      window.kgAuto = { VERSION, cycle, state, get settings() { return S; }, set settings(v) { S = deepMerge(DEFAULTS, v); }, logLines, catnipModel, forecastMinStock, planHousing,
        dbg: { T130, bottleneck, secondsFor: (n,a)=>secondsFor(n,a), economyOptions, costWS, valueWS, valueFull, happyDelta, housingPayback, wantedResources, switchConsumers, housingGain, planHousing, ratioWith, buyReligion, religionRoutine, religionCandidate, nextReligionUpgrade, resetReady, anyProducer, missingSource, resolveSource, nextPolicy, policyCandidate, techCandidate, upgradeCandidate, storageFor, candidate, milestoneCandidate, chainSteps, chainStorage, etaFor, bldEffects } };
      log(`Kittens Auto ${VERSION} loaded. Press Start to begin.`);
    } else if (tries > 240) {
      clearInterval(waitForGame);
      console.warn('[KG Auto] Kittens Game not detected after 2 minutes');
    }
  }, 500);
})();
