#!/usr/bin/env python3
"""Job progress for the PC runner (2026-12-10). No gameplay effect.

job.py sets KA_PROGRESS = tools/runner/progress/<job name>/ for each runner job (and removes it when the job ends).
- kg.py writes <pid>.json there between tick chunks (atomic: temp file + rename, at most every ~3 s):
  {seed, part, ticks, done, year, start, updated}.
- ka.py may write plan.json {"games": N, "start": t} so the bar shows overall progress over all N games; without a
  plan only the running games are shown (and kg.py removes its file when its game ends).
`python tools/harness/progress.py` prints one line per running job (used by the runner window and `ka.py status`).
Every reader tolerates missing or broken files."""
import json, os, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
PDIR = ROOT / 'tools' / 'runner' / 'progress'
RESULTS = ROOT / 'tools' / 'runner' / 'results'


def _write(path, data):
    tmp = path.with_suffix(f'.tmp{os.getpid()}')
    try:
        tmp.write_text(json.dumps(data), encoding='utf-8')
        os.replace(tmp, path)
    except OSError:
        try: tmp.unlink()
        except OSError: pass


def plan(games):
    """ka.py: announce how many kg.py games this job will run (overall bar)."""
    d = os.environ.get('KA_PROGRESS')
    if d and games:
        Path(d).mkdir(parents=True, exist_ok=True)
        _write(Path(d) / 'plan.json', {'games': int(games), 'start': time.time()})


class Writer:
    """kg.py: report(done, year) between chunks; cheap no-op when not under the runner."""
    def __init__(self, seed, ticks):
        d = os.environ.get('KA_PROGRESS')
        self.path = Path(d) / f'{os.getpid()}.json' if d else None
        self.last = 0.0
        self.data = {'seed': seed, 'part': os.environ.get('KA_PART', ''), 'ticks': ticks, 'done': 0, 'year': None,
                     'start': time.time(), 'updated': time.time()}
        if self.path:
            try: self.path.parent.mkdir(parents=True, exist_ok=True)
            except OSError: self.path = None

    def report(self, done, year=None, force=False):
        if not self.path: return
        now = time.time()
        if not force and now - self.last < 3: return
        self.last = now
        self.data.update(done=done, year=year, updated=now)
        _write(self.path, self.data)

    def end(self, year=None):
        if not self.path: return
        if (self.path.parent / 'plan.json').exists():
            self.report(self.data['ticks'], year, force=True)
        else:
            try: self.path.unlink()
            except OSError: pass


def _load(f):
    try: return json.loads(f.read_text(encoding='utf-8'))
    except (OSError, ValueError): return None


def _dur(s):
    s = max(0, int(s))
    return f'{s}s' if s < 60 else f'{s // 60}m' if s < 3600 else f'{s // 3600}h{s % 3600 // 60:02d}m'


def job_line(d, now=None):
    now = now or time.time()
    pl = _load(d / 'plan.json') or {}
    games = [g for g in (_load(f) for f in d.glob('*.json') if f.name != 'plan.json')
             if isinstance(g, dict) and g.get('ticks')]
    frac = lambda g: min(1.0, max(0.0, g.get('done', 0) / g['ticks']))
    running = [g for g in games if frac(g) < 1]
    n = int(pl.get('games') or 0)
    if n:
        p = min(1.0, sum(frac(g) for g in games) / n)
        t0 = pl.get('start') or min((g['start'] for g in games), default=now)
        head = f"game {min(n, sum(1 for g in games if frac(g) >= 1) + 1)}/{n}"
    else:
        if not running: return f'{d.name} starting...'
        p = sum(frac(g) for g in running) / len(running)
        t0 = min(g['start'] for g in running)
        head = f'{len(running)} running'
    eta = (now - t0) * (1 - p) / p if p > 0.01 else None
    bar = '#' * round(p * 10) + '-' * (10 - round(p * 10))
    parts = ', '.join(f"s{g.get('seed')}{' ' + g['part'] if g.get('part') else ''} y{g.get('year')}"
                      for g in sorted(running, key=lambda g: (str(g.get('part')), g.get('seed') or 0))[:4])
    return (f"{d.name} [{bar}] {p * 100:3.0f}% {head}" + (f' | {parts}' if parts else '')
            + f" | ETA {_dur(eta) if eta is not None else '?'}")


def lines(now=None):
    """One line per running job; [] if none. Folders of finished/stale jobs are skipped."""
    out = []
    try: dirs = sorted(x for x in PDIR.iterdir() if x.is_dir())
    except OSError: return out
    for d in dirs:
        try:
            if (RESULTS / f'{d.name}.txt.done').exists(): continue
            if time.time() - max((f.stat().st_mtime for f in d.iterdir()), default=d.stat().st_mtime) > 900: continue
            out.append(job_line(d, now))
        except Exception as e:  # never break the runner or status
            out.append(f'{d.name} progress unreadable ({type(e).__name__})')
    return out


if __name__ == '__main__':
    for l in lines(): print(l)
    sys.exit(0)
