# usage: rounds.sh throttle bench [json]; three accepted rounds, sequential, up to 3 tries each
E="{}"
for r in 1 2 3; do for t in 1 2 3; do node run.mjs $2 $1 $r "${3:-$E}" && break; done; done
