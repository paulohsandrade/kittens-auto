# Tools Reference

- **CLI:** `python tools/harness/ka.py <sub>` (prints ≤ ~10 lines; full logs in `tools/harness/out/`, git-ignored):
  - `status` — versions, git state, last gate result, fixtures, runner heartbeat.
  - `gate` — release check (never run `gate --update` on PC; edit `tools/harness/baselines.json` by hand after `PASS`).
  - `bench [START] [--ticks N] [--seeds K] base name:k=v,k=v 'n={json}'` — prints 1 summary line per variant.
  - `long [START] [--seeds 1 2] [--segments 4]` — multi-segment benchmark.
  - `probe NAME|'JS' [START] [--ticks N]` — inspects state (`probes/*.js`: `storage`, `jobs`, `goals`, `research_chain`, `techs_later`).
  - `ledger [--res wood]` | `run [START] [--set k=v] [--log N]` | `fixture [y50 y100 y200 y300]` | `speed` | `profile`.
  - `simdiff [START] [--seeds ..] [--jump N]` — real vs `--sim` on one save, 1 year, no script; lists means >1% off (events >10%; use 10+ seeds).
  - `START` = `--load SAVE` | `--load y300` (`saves/local/long-s1/y300.txt`) | `--fixture y300[:seed]`.
- **Fixtures:** Cached per seed in `saves/local/fix/s<seed>/`; auto-rebuilds (~5 min/seed) only when `kittens-auto.js`, `kg.py`, or `scenarios/fresh.js` changes.
- **PC Runner:** `bash tools/runner/run.sh NAME "python tools/harness/ka.py ..." [max_s] [lines]` (waits ≤170 s; `max_s 0` = queue only). Use `bash tools/runner/wait.sh N1 N2 ... [--max S]` to wait on queued jobs. Max 2 concurrent jobs; `"RUNNER CLOSED"` = ask user to start `tools\runner\start_runner.bat`.
- **Runner Window Options:** Always pass `--desc "plain words"` and `--base EARLIERJOB` (when comparing). Before queueing 2+ jobs, run `bash tools/runner/batch.sh "what and why" N1 N2 ...`.
- **Night Tuner:** `ka.py tune --hours N | --until HH:MM [--mode settings|path|both] [--summary]`. Resumable in `saves/local/tune/<fingerprint>/` (`summary.txt`, `best.json`). Stops cleanly at end time or when runner closes (~45 variants/h).
- **T(130) tuner:** `ka.py tune --t130` = CMA-ES on the `pw` weights, state in `saves/local/tune/cma-<fp>-p<pop>s<seeds>/`, result in `out/tune-summary.txt`. User starts it by double-click: `tools/runner/night_t130.bat` (no runner, until 07:00).
- **Typical Runtimes:** `gate` ≈ 87 s; 2 seeds × 400k ticks from save ≈ 110 s; `long` (4×100 y) ≈ 450 s.
