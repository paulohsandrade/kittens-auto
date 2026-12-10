# P2b — storage as chain goals (plan, 2026-12-10; user chose option b)
Facts: GAME_FACTS "Science/culture storage sources (P2b)". Probe: `probes/p2store.js` (y400 s1 _p2base5).

**Where storage stands at y400 (s1).** Science 85.7k = libraries 59x355 (Titanium Mirrors) + academies 48x500 +
observatories 21x1500 (Astrolabe) + temples 18x500 (Scholasticism). All science boosters are already owned.
Culture 5.1k = libraries 59x10 + academies 48x25 + amphitheatres 31x50 + chapels 8x200 + ~40 manuscripts.
**Ziggurat is locked only because the script never crafted a megalith**; Basilica is visible (faith 46k > 10k)
but off by user decision (2026-12-01).

**Cheapest routes**
- Fascism 15k culture: Basilica (750 gold + 1250 faith: +125 culture per temple = +2.25k, and +0.2 culture/tick
  per temple) then ziggurats (+8% of all culture storage each, price x1.25) plus a few chapels. E.g. 8 ziggurats
  (~1000 megaliths = 50k slab + 75k beam incl. scaffolds + 5k plate) + ~10 chapels. Without Basilica: ~20 more
  chapels (~630k minerals, 78k parchment) - likely out of reach. Manuscripts: useless (+9.5k culture needs ~110k).
- Science 115k/125k: no new lever. Observatories (~1.8k each, scaffolds rise x1.10) and temples (+500, gold-bound).
  Compendiums never pay (9000 science per +10). Biolab (Biology + plastic/oil) not before y500.

**Script changes (worker, kittens-auto.js, behind new flag `storageBoosters`, default false)**
1. storageFor: ratio buildings - option add = `<res>MaxRatio` x pre-ratio cap (ziggurat). Additive options
   x (1 + current ratio).
2. storageFor: locked ziggurat counts if Construction is done; its first step is "craft 1 megalith" (unlockRatio
   0.01). Megalith is already in CRAFTED, so later megaliths come through craftFor. No compendium/manuscript change.
3. storageFor: one-time upgrade option Basilica (culture, add 125 x temples) only if `S.religion.buyBasilica`;
   the step is the religion buy.
4. Chain: storage is a step placed just before the step that needs it (Fascism's culture after the factory),
   not bought at chain start (run 1 bought it too early and lost mansions). Storage cost stays subtracted from
   chain dT (fc196ec). New knob `chainStorageMaxSec` (default = storageMaxSec) if the probe says the mix is
   50-80 y.
**Step 0 (go/no-go, before code):** extend `probes/p2chain.js` to price culture-to-15k with ziggurats (+Basilica
on/off) using `kgAuto.dbg.costWS` and `game.bld.getPrices(name,k)` on _p2base5 y400/y450/y500. Go if the mix is
< ~60 y of village work at y450 and Fascism dT stays > 0. Otherwise stop: report, Fascism dropped for good.

**Expected (rough):** Mechanization y460-480 (science only; run 2 got y485-525); Concrete Huts y490-510;
Fascism y470-500 with Basilica, not before y550 without it.

**Bench (PC runner).** Run 2's tag `_p2b` is taken: use `_p2s`.
1) `bash tools/runner/run.sh p2s "python tools/harness/ka.py long --load y300 --seeds 1 2 3 --segments 5
   --ticks 200000 --set chainPlanner=true,storageBoosters=true --tag _p2s"` vs existing `_p2base5` (flags off =
   identical play). If the user allows Basilica, also `_p2sb` with Basilica on (check `--set` takes the nested key).
2) If y550 >= 119.0 and y500 >= 114: fresh `long --seeds 1 2 3 --segments 6 --tag _p2sfresh`.
Targets: Mechanization < y470, Concrete Huts < y500, Fascism < y500 (Basilica run); 0 deaths. Stop after 2
failed runs. Gate + default on only with the user.

**Risks.** Megalith/slab sink competes with mansions and concrete (275k slabs) - watch mansions y450. Gold:
Basilica 750 and temples compete with ships/titanium. Ziggurat x1.25 price grows fast - the greedy mix must stop
early. Science side may still miss: storage there is simply expensive.

**Safe for `quick`:** step 0 probe run, bench job start/one-line results. **`worker`:** step 0 probe edit,
changes 1-4, EXPERIMENTS entry.
**User decides:** allow Basilica in the chain (reverses 2026-12-01 skip); keep Fascism if step 0 says > 60 y.
