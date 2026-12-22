// L2 (native-sim plan §2, P3a): live reference in Node = one game.tick() per tick, no script, events off.
// Today it self-tests the reference (the integrator, P3b, is compared against it next):
//   - same state in two fresh processes must give identical snapshots
//   - loading another save first (used game) must give the same snapshots as a fresh process
// Usage: node tools/core/l2.js            (parent: 24 states, parallel)
//        node tools/core/l2.js child SAVE|- [PREVSAVE]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const SNAPS = [10, 1000, 4000];

function child(save, prev) {
  const { game, LCstorage } = require('./loadgame');
  const KEY = 'com.nuclearunicorn.kittengame.savedata';
  Math.random = () => 0.999999;                               // events off
  game.time.calculateRedshift = () => {};                     // offline progress depends on the wall clock
  game.msg = () => ({});
  const load = file => {
    if (file && file !== '-') { LCstorage[KEY] = fs.readFileSync(file, 'utf8').trim(); if (game.load() === false) throw new Error('load failed: ' + file); }
    else { game.resetState(); game.calculateAllEffects(); }
    for (const b of game.bld.buildingsData) game.bld.getBuildingExt(b.name)._metaCache = null;
    game.workshop.fastforward(0);                             // recompute workshop caps left over from the previous save
    for (let i = 0; i < 2; i++) { game.village.updateHappines(); game.village.updateResourceProduction(); game.updateCaches(); }
    game.ticks = 0;
    game.timer.handlers = game.timer.handlers.filter(h => h.frequency < 300);   // network/heartbeat
    for (const h of game.timer.handlers) h.phase = 0;
    game.ticksBeforeSave = Infinity;
  };
  const run = n => { for (let i = 0; i < n; i++) game.tick(); };
  const snap = () => {
    const res = {}; for (const r of game.resPool.resources) res[r.name] = r.value;
    return { res, misc: { kittens: game.village.getKittens(), deaths: game.deadKittens, day: game.calendar.day,
      season: game.calendar.season, year: game.calendar.year, pollution: game.bld.cathPollution } };
  };
  const log = console.log; console.log = console.warn = () => {};
  if (prev) { load(prev); run(1000); }
  load(save);
  const snaps = {}; const t0 = process.hrtime.bigint();
  let done = 0;
  for (const s of SNAPS) { run(s - done); done = s; snaps[s] = snap(); }
  const tps = done / (Number(process.hrtime.bigint() - t0) / 1e9);
  log(JSON.stringify({ snaps, tps }));
}

function diff(a, b) {
  for (const t of SNAPS) for (const g of ['res', 'misc']) for (const k in a.snaps[t][g])
    if (!Object.is(a.snaps[t][g][k], b.snaps[t][g][k])) return `tick ${t} ${k}: ${a.snaps[t][g][k]} vs ${b.snaps[t][g][k]}`;
  return null;
}

async function main() {
  const states = [];
  for (const s of [1, 2, 3]) for (const y of [0, 50, 100, 200, 300, 400, 500, 600]) {
    const f = y ? path.join(ROOT, 'tools/harness/saves/local', `long-s${s}`, `y${y}.txt`) : '-';
    if (y && !fs.existsSync(f)) throw new Error('missing save ' + f);
    states.push({ id: `s${s}y${y}`, file: f, y });
  }
  const spawn = args => new Promise((res, rej) => cp.execFile(process.execPath, [__filename, 'child', ...args], { maxBuffer: 1 << 26 },
    (e, out, err) => e ? rej(new Error((err || e.message).slice(-400))) : res(JSON.parse(out.trim().split('\n').pop()))));
  const jobs = [];
  states.forEach((st, i) => {
    const other = states[(i + 11) % states.length].file;     // another year and seed
    jobs.push([st, 'a', [st.file]], [st, 'b', [st.file]], [st, 'used', [st.file, other]]);
  });
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 2) }, async () => {
    while (next < jobs.length) {
      const [st, key, args] = jobs[next++];
      try { st[key] = await spawn(args); } catch (e) { st.err = e.message; }
    }
  }));
  let same = 0, used = 0; const bad = [];
  for (const st of states) {
    if (st.err) { bad.push(`${st.id} CRASH ${st.err.replace(/\s+/g, ' ')}`); continue; }
    const d1 = diff(st.a, st.b), d2 = diff(st.a, st.used);
    if (d1) bad.push(`${st.id} repeat: ${d1}`); else same++;
    if (d2) bad.push(`${st.id} used-game: ${d2}`); else used++;
  }
  const tps = states.filter(s => s.a).map(s => s.a.tps).sort((a, b) => a - b);
  const n = states.length;
  console.log(`L2 REF ${same === n && used === n ? 'PASS' : 'FAIL'}: repeat identical ${same}/${n}, used-game identical ${used}/${n};` +
    ` real ticks/s median ${Math.round(tps[tps.length >> 1])}, slowest ${Math.round(tps[0])}`);
  bad.slice(0, 15).forEach(l => console.log('  ' + l.slice(0, 200)));
  process.exit(bad.length ? 1 : 0);
}

if (process.argv[2] === 'child') child(process.argv[3], process.argv[4]); else main();
