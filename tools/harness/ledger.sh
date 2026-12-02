#!/bin/sh
# Where did each resource go? Usage: tools/harness/ledger.sh [ticks] [resource]
T=${1:-40000}; R=${2:-wood}
python3 "$(dirname "$0")/kg.py" --ticks "$T" --log 0 --eval "Object.entries(window.kgAuto.state.spent).map(([k,v])=>[k,Math.round(v['$R']||0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])" | grep EVAL
