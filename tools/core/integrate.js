// P3b integrator (docs/plans/native-sim-p3.md): same result as n x game.tick(), with the expensive
// cache refresh done only when something that feeds it changed (or after `maxGap` ticks).
// Per tick it runs only the cheap arithmetic with the game's own functions, in the game's order.
// No formula is copied here except resPool adds, kitten arrival and building unlock flags.
function createIntegrator(game, opts) {
  const maxGap = (opts && opts.maxGap) || Number(process.env.KG_GAP) || 20;
  const resPool = game.resPool, village = game.village, sim = village.sim, bld = game.bld, cal = game.calendar;
  const stats = { ticks: 0, refreshes: 0, realTicks: 0 };
  let fresh = true;                 // caches changed: next resPool step must be the game's own (caps, energy)
  let xpTicks = 0;                  // skill XP owed to the kittens
  let lastRefresh = -Infinity, lastSig = null;
  let convSum = 0, convCount = 0;   // converter efficiency in the last tick

  const origCaches = game.updateCaches, origAmt = resPool.getAmtDependsOnStock;
  game.updateCaches = function () { origCaches.apply(this, arguments); fresh = true; stats.refreshes++; };
  resPool.getAmtDependsOnStock = function (from, amt) {
    const r = origAmt.call(this, from, amt); convSum += r; convCount++; return r;
  };

  // Skills, job limits and happiness, as village.update would have left them.
  function settle() {
    if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
    for (const job of village.jobs) {
      const limit = village.getJobLimit(job.name);
      if (job.value > limit) sim.removeJob(job.name, job.value - limit);
    }
    if (village.getFreeKittens() < 0) village.clearJobs(true);
    village.updateHappines();
    game.workshop.fastforward(0);   // workshop caps from crafted resources
    for (const b of bld.buildingsData) {
      if (!b.unlocked) { if (bld.isUnlocked(b)) b.unlocked = true; }
      else if (!bld.isUnlockable(b)) b.unlocked = false;
    }
  }

  function signature() {
    let on = 0;
    for (const b of bld.buildingsData) if (b.on) on += b.on;
    return [village.getKittens(), game.deadKittens, cal.season, cal.year, cal.festivalDays > 0, cal.weather,
      Math.floor(resPool.get('compedium').value * 10), Math.floor(resPool.get('manuscript').value),
      resPool.get('tanker').value, convSum, convCount, bld.get('steamworks').jammed, on,
      bld.getPollutionLevel()].join();
  }

  // The calendar's daily "policy hack" (upgrade authocracy) refreshes every cache once per game day;
  // skip that refresh under the same rule as the periodic one. Other upgrades always refresh.
  const origUpgrade = game.upgrade;
  game.upgrade = function (list) {
    const daily = list && list.policies && list.policies.length === 1 && list.policies[0] === 'authocracy';
    if (!daily || signature() !== lastSig || game.ticks - lastRefresh >= maxGap) return origUpgrade.apply(this, arguments);
    const wrapped = this.updateCaches;
    this.updateCaches = () => {};
    try { return origUpgrade.apply(this, arguments); } finally { this.updateCaches = wrapped; }
  };

  const handlers = game.timer.handlers;
  const production = handlers[0], caches = handlers[1];
  if (production.frequency !== 10 || caches.frequency !== 5) throw new Error('timer handlers moved');
  const origProduction = production.handler, origRefresh = caches.handler;
  production.handler = () => { settle(); origProduction(); };
  caches.handler = () => {
    const sig = signature();
    if (sig === lastSig && game.ticks - lastRefresh < maxGap) return;
    settle();
    origRefresh();
    lastSig = sig; lastRefresh = game.ticks;
  };

  function resStep() {
    if (fresh) { fresh = false; resPool.update(); return; }
    for (const res of resPool.resources) {
      if (res.name === 'sorrow') continue;
      if (!res.unlocked && res.value > 0) res.unlocked = true;
      else if (res.unlocked && res.value === 0 && (res.name === 'zebras' || res.name === 'paragon' || res.name === 'elderBox')) res.unlocked = false;
      if (res.calculatePerTick && res.perTickCached) resPool.addRes(res, res.perTickCached);
    }
  }

  function villageStep() {
    const kpt = village.calculateKittensPerTick();
    sim.maxKittens = village.calculateSimMaxKittens();
    const resDiff = resPool.get('catnip').value + game.getResourcePerTick('catnip', true);
    const n = sim.getKittens();
    if (n > 0 && (resDiff < 0 || game.challenges.isActive('winterIsComing') && n > sim.maxKittens && cal.weather === 'cold')) {
      if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
      village.update();             // starvation: the game's own path
      stats.realTicks++;
      return;
    }
    if (sim.kittens.length < sim.maxKittens) {
      sim.nextKittenProgress += kpt;
      if (sim.nextKittenProgress >= 1) {
        const add = Math.floor(sim.nextKittenProgress);
        sim.nextKittenProgress -= add;
        for (let i = 0; i < add && sim.kittens.length < sim.maxKittens; i++) sim.addKitten();
        if (sim.kittens.length >= sim.maxKittens) sim.nextKittenProgress = 0;
      }
    }
    const k = sim.kittens.length, freq = k > 100 ? 5 : 1;   // sim.update's own frequency rule
    if (game.ticks % freq === 0) xpTicks += freq;
    village.actionAmbassadors(1);
    village.map.update();
  }

  function tick() {
    convSum = 0; convCount = 0;
    resStep();
    for (const b of bld.buildingsData) {
      if (b.action && (b.on > 0 || b.name === 'biolab' || b.name === 'aiCore')) {
        const amt = b.action(b, game);
        if (amt !== undefined) b.lackResConvert = amt !== 1 && b.on !== 0;
      }
    }
    bld.calculatePollutionEffects();
    village.maxKittens = Math.floor(game.getEffect('maxKittens'));
    villageStep();
    if (game.workshop.crafts.some(c => c.value > 0)) game.workshop.craftByEngineers(1);
    game.diplomacy.update();
    game.religion.update();
    game.space.update();
    game.challenges.update();
    resPool.resConsHackForResTable();
    bld.cathPollution = Math.max(bld.cathPollution + bld.cathPollutionPerTick, 0);
    const kittens = resPool.get('kittens');
    kittens.value = village.getKittens(); kittens.maxValue = sim.maxKittens;
    game.timer.update();
    game.time.update();
    // season change refreshes caches inside calendar.tick: happiness must be current
    if (cal.day + 0.15 >= cal.daysPerSeason) settle();
    cal.tick();
    game.ticks++;
    stats.ticks++;
  }

  return {
    stats,
    run(n) {
      for (let i = 0; i < n; i++) tick();
      if (xpTicks > 0) { sim.update(0, xpTicks); xpTicks = 0; }
    },
    dispose() {
      game.updateCaches = origCaches; resPool.getAmtDependsOnStock = origAmt; game.upgrade = origUpgrade;
      production.handler = origProduction; caches.handler = origRefresh;
    },
  };
}

module.exports = { createIntegrator };
