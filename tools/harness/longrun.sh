#!/bin/sh
# Long run in 100-year segments with a save at each boundary.
# Usage: tools/harness/longrun.sh SEED SEGMENTS [TICKS_PER_SEGMENT]
SEED=${1:-1}; SEGS=${2:-4}; T=${3:-400000}
DIR="$(dirname "$0")"; OUT="$DIR/saves/long-s$SEED"; mkdir -p "$OUT"
PREV=""
for i in $(seq 1 "$SEGS"); do
  Y=$((i*100))
  LOAD=""; [ -n "$PREV" ] && LOAD="--load $PREV"
  python3 "$DIR/kg.py" $LOAD --seed "$SEED" --ticks "$T" --log 0 --save-out "$OUT/y$Y.txt" \
    --eval "(()=>{const b=game.bld; const sp=window.kgAuto.state; return {kittens:game.village.getKittens(), max:game.village.maxKittens, happy:Math.round(game.village.happiness*100)/100, huts:b.get('hut').val, logH:b.get('logHouse').val, mansion:b.get('mansion').val, techs:game.science.techs.filter(t=>t.researched).length, pol:game.science.policies.filter(p=>p.researched).map(p=>p.name).join(','), ru:game.religion.religionUpgrades.filter(r=>r.on).map(r=>r.name).join(','), ups:game.workshop.upgrades.filter(u=>u.researched).length, target:sp.target&&sp.target.name, why:sp.target&&sp.target.why, goals:(sp.goalCands||[]).map(c=>c.name+':'+Math.round(c.eta)).join(' '), econ:(sp.economy||[]).slice(0,4).map(o=>o.name+':'+Math.round(o.payback)).join(' ')}})()" \
    2>&1 | grep -E "EVAL|ERR" | sed "s/^/seed$SEED y$Y /"
  PREV="$OUT/y$Y.txt"
done
