// Fast simulator, Phase 0 spike (docs/SIMULATOR_PLAN.md). Sim-only: injected by `kg.py --sim`, never by the real game.
// window.__kgJump(N) advances the game N ticks with ONE model update instead of N:
//  - per-tick resource adds (production and converter consumption, both go through resPool.addResPerTick) are scaled xN;
//  - kitten arrival/skills: village.sim.update(kpt, times) gets times xN (same path as the game's own fastforward);
//  - game timer handlers (caches, job production...) advance their phase by N and fire at most once;
//  - calendar.tick() runs N times (days, seasons, festivals, observe windows stay exact); game.ticks += N.
// Exact fallback: if catnip could run out inside the jump (or N <= 1), it runs N real game.tick() calls instead,
// so starvation stays on the game's own path.
window.__kgJump = (N) => {
  const g = window.gamePage, rp = g.resPool;
  const st = window.__kgJumpStats || (window.__kgJumpStats = { jumps: 0, realTicks: 0 });
  const cat = rp.get('catnip');
  const cpt = g.getResourcePerTick('catnip', true);
  if (N <= 1 || (cpt < 0 && cat.value + cpt * N * 2 <= 0)) {
    for (let i = 0; i < N; i++) g.tick();
    st.realTicks += N;
    return N;
  }
  const origAdd = rp.addResPerTick, sim = g.village.sim, origSim = sim.update, timer = g.timer, origTimer = timer.update;
  rp.addResPerTick = function (name, v) { return origAdd.call(this, name, v * N); };
  sim.update = function (kpt, times) { return origSim.call(this, kpt, (times || 1) * N); };
  timer.update = function () {
    for (const h of this.handlers) { h.phase -= N; if (h.phase <= 0) { h.phase = h.frequency; h.handler(); } }
  };
  try {
    timer.updateScheduledEvents();
    g.update();
  } finally {
    rp.addResPerTick = origAdd; sim.update = origSim; timer.update = origTimer;
  }
  for (let i = 0; i < N; i++) g.calendar.tick();
  g.ticks += N;
  st.jumps++;
  return N;
};
