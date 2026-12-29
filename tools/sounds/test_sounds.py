"""What must stay true of the files in sounds/. python3 -m unittest discover -s tools/sounds"""
from __future__ import annotations

import json
import unittest
from pathlib import Path

import numpy as np
from scipy import signal

from build import OUT, RECIPES
from measure import RATE, decode, facts, k_weighted, seam

FACTS = json.loads((OUT / "facts.json").read_text())
LOOPS = [name for name, f in FACTS.items() if f["loop"]]
# seconds in the `working` clip of each model at which something is seen to hit something
KNOCKS = {
    "machine/great_wheel_working": {"plate lands in the chute": 0.53, "blank lands between the dies": 2.48, "press blow": 3.93},
    "machine/bell_vat_working": {"weight lifts": 0.925, "bolt is out": 3.33, "bell is down": 7.4, "bolt is in": 7.9},
    "machine/smelter_working": {"steam on the mould": 2.97, "ingot lands": 3.2},
    "machine/assembler_working": {"hammer, first blow": 1.31, "ingot lands": 1.77, "hammer, second blow": 1.96, "gear lands on the tray": 3.5, "stamp": 4.86},
}


def rise(x: np.ndarray, at: float) -> float:
    """How far one octave jumps over its usual level just after `at`, in dB, best octave."""
    best = -99.0
    for centre in (90, 180, 360, 720, 1440, 2880):
        y = signal.sosfiltfilt(signal.butter(3, [centre / 1.41, centre * 1.41], "band", fs=RATE, output="sos"), np.tile(x, 3))[len(x): 2 * len(x)]
        w = int(0.04 * RATE)
        level = 10 * np.log10(np.convolve(np.tile(y, 2) ** 2, np.ones(w) / w, "valid")[: len(x)] + 1e-14)
        i = int(at * RATE)
        best = max(best, float(level[i: i + int(0.03 * RATE)].max() - np.median(level)))
    return best


class Sounds(unittest.TestCase):
    def test_every_recipe_has_its_file_and_its_facts(self) -> None:
        self.assertEqual(list(RECIPES), list(FACTS))
        self.assertEqual({f"{n}.ogg" for n in RECIPES}, {str(p.relative_to(OUT)) for p in OUT.rglob("*.ogg")})

    def test_whole_set_is_under_three_megabytes(self) -> None:
        self.assertLess(sum(p.stat().st_size for p in OUT.rglob("*.ogg")), 3_000_000)

    def test_every_file_is_mono_at_its_loudness_and_never_clips(self) -> None:
        for name, (_, target) in RECIPES.items():
            with self.subTest(name):
                f = facts(OUT / f"{name}.ogg", name in LOOPS)
                self.assertEqual(f["channels"], 1)
                self.assertAlmostEqual(f["lufs"], target, delta=0.6)
                self.assertLessEqual(f["peak"], -1.0)

    def test_no_sound_is_harsh_or_only_bass(self) -> None:
        for name in RECIPES:
            with self.subTest(name):
                f = facts(OUT / f"{name}.ogg", name in LOOPS)
                self.assertLess(f["harsh"], 0.30)
                self.assertLess(f["bright"], 0.10)
                self.assertGreater(f["small"], -8)

    def test_loops_join_like_any_other_place(self) -> None:
        for name in LOOPS:
            with self.subTest(name):
                s = seam(decode(OUT / f"{name}.ogg")[0])
                self.assertLess(s["jump_rank"], 99.5)
                self.assertTrue(s["click_vs_median"] < 6 or s["click_db"] < -50, s)

    def test_each_knock_of_a_working_machine_stands_out_when_the_model_makes_it(self) -> None:
        for name, knocks in KNOCKS.items():
            x, _ = decode(OUT / f"{name}.ogg")
            for what, at in knocks.items():
                with self.subTest(f"{name}: {what}"):
                    self.assertGreater(rise(x, at), 9)

    def test_a_machine_starts_up_to_the_level_of_its_loop(self) -> None:
        for name, seconds in (("great_wheel", 9.0), ("bell_vat", 4.0), ("smelter", 3.0), ("assembler", 2.5)):
            with self.subTest(name):
                start, loop = (k_weighted(decode(OUT / f"machine/{name}_{part}.ogg")[0]) for part in ("start", "working"))
                end = int(seconds * RATE)
                last, first = start[end - RATE: end], loop[:RATE]
                self.assertLess(abs(10 * np.log10((last**2).mean() / (first**2).mean())), 3)


if __name__ == "__main__":
    unittest.main()
