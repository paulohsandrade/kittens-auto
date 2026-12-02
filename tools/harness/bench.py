#!/usr/bin/env python3
"""Compare settings variants on the same scenario. One line per variant.

  python3 tools/harness/bench.py --ticks 40000 --variants '{"base":{}, "noSupport":{"maxWaitSec":1e9}}'
  python3 tools/harness/bench.py --variants-file tools/harness/variants/early.json
"""
import argparse, json, subprocess, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

KG = Path(__file__).resolve().parent / 'kg.py'

def run(name, settings, a):
    cmd = [sys.executable, str(KG), '--scenario', a.scenario, '--ticks', str(a.ticks), '--json', '--settings', json.dumps(settings)]
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=900).stdout.strip().splitlines()
    try:
        s = json.loads(out[-1])
    except Exception:
        return f'{name:14} ERROR {out[-3:] if out else ""}'
    b = s['bld']
    return (f"{name:14} y{s['year']:<3} kittens {s['kittens']:>3}/{s['maxKittens']:<3} dead {s['deaths']:<3} techs {len(s['techs']):<3}"
            f" huts {b.get('hut',0):<2} logH {b.get('logHouse',0):<3} lib {b.get('library',0):<3} fields {b.get('field',0):<3} wood {s['wood']}")

ap = argparse.ArgumentParser()
ap.add_argument('--scenario', default='fresh')
ap.add_argument('--ticks', type=int, default=40000)
ap.add_argument('--variants', default='{"base":{}}')
ap.add_argument('--variants-file')
ap.add_argument('--parallel', type=int, default=3)
a = ap.parse_args()
variants = json.loads(Path(a.variants_file).read_text()) if a.variants_file else json.loads(a.variants)
with ThreadPoolExecutor(a.parallel) as ex:
    for line in ex.map(lambda kv: run(kv[0], kv[1], a), variants.items()):
        print(line, flush=True)
