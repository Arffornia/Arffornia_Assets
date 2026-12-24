#!/usr/bin/env bash
# Decodes every file with the game's own class and checks length and seams on what it returns.
# MC_LIBS: the `libraries` folder of an installed NeoForge 1.21.1 client. Nothing of the game is copied.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
libs=${MC_LIBS:?set MC_LIBS to the libraries folder of a NeoForge 1.21.1 client}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
classpath=$({ find "$libs/net/minecraft/client" -name '*-srg.jar'; find "$libs" -name 'jorbis*.jar' -o -name 'jogg*.jar' -o -name 'fastutil*.jar' -o -name 'lwjgl*.jar' -o -name 'slf4j*.jar' -o -name 'log4j*.jar' -o -name 'logging-1*.jar' -o -name 'guava-3*.jar' -o -name 'joml-*.jar' -o -name 'datafixer*.jar' -o -name 'commons-lang3*.jar'; } | paste -sd:)
mkdir "$work/classes" "$work/pcm"
javac -proc:none -cp "$classpath" -d "$work/classes" "$here/GameDecode.java"
java -cp "$work/classes:$classpath" GameDecode "$work/pcm" "$here"/../../sounds/*/*.ogg > "$work/list"
PYTHONPATH=$here python3 - "$work" <<'PY'
import sys
from pathlib import Path

import numpy as np

from build import OUT, RECIPES
from measure import RATE, seam

work, worst = Path(sys.argv[1]), 0
assert all("44100.0 Hz, 16 bit, mono" in line for line in (work / "list").read_text().splitlines())
for name, (recipe, _) in RECIPES.items():
    x = np.frombuffer((work / "pcm" / f"{Path(name).name}.ogg.s16").read_bytes(), "<i2") / 32768
    tape = recipe()
    assert len(x) == tape.n, f"{name}: the game reads {len(x)} samples of {tape.n}"
    if tape.loop:
        s = seam(x)
        print(f"{name:32s} exact length, step at the seam bigger than {s['jump_rank']:.0f} % of the others, burst there {-s['click_db']:.0f} dB under the loop's level")
        assert s["jump_rank"] < 99.5 and (s["click_vs_median"] < 6 or s["click_db"] < -50), s
print(f"{len(RECIPES)} files read by the game, all at their exact length")
PY
