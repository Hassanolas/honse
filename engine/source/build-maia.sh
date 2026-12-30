#!/bin/sh
# usage: build-maia.sh maia.bin out.wasm
set -e; S=$(stat -c %s "$1")
clang --target=wasm32 -O3 -ffast-math -msimd128 -nostdlib -ffreestanding -fno-builtin -DBIN="\"$1\"" -DSIZE="\"$S\"" -Wl,--no-entry -Wl,-z,stack-size=1048576 -Wl,--strip-all -o "$2" "$(dirname "$0")/maia.c"
