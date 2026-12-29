#!/bin/bash
# Bakes scenes into scenes/*.json. Usage: tools/build.sh [scene ...]   (no names: all seventeen, about ten minutes on four cores)
# A quick look at one scene without baking: build/bake karvon p karvon.ppm 640   (karvon-t for the upright layout)
# baho (12:20) also needs build/savdo.bin, made from the FBX model by tools/fbx-prep/prep.py; without it that scene stops the script
set -e
cd "$(dirname "$0")/.."
mkdir -p build scenes
g++ -O3 -march=native -ffast-math -std=c++17 -pthread tools/scenes.cpp -o build/bake
# the model of the woman in 12:25 lives in index.html; here it only blocks light
python3 -c "import re,base64;b=re.search(r\"const ROOM='([^']+)'\",open('index.html').read()).group(1);open('build/room.bin','wb').write(base64.b64decode(b+'='*(-len(b)%4)))"
[ $# -eq 0 ] && set -- tush bori qon karvon baho eshik yirtiq zindon yillar podshoh hosil akalar idish soginch kechirim koz royob
for s in "$@"; do build/bake "$s" b "scenes/$s.json" 200000; build/bake "$s-t" b "scenes/$s-t.json" 100000; done
