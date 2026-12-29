"""The sounds of the rocket. Times inside a sound are its own; when each one plays is in events.json."""
from __future__ import annotations

import numpy as np

from synth import RATE, Tape, band, bubble, contact, drift, moving_noise, noise, points, puff, reed, rng, strike, thud, times, tooth

IRON = [(118, 1.1, 0.8), (176, 1.3, 1.0), (271, 1.0, 0.75), (397, 0.75, 0.5), (588, 0.55, 0.36), (871, 0.36, 0.22), (1290, 0.22, 0.12), (1870, 0.12, 0.05)]


def iron(r: np.random.Generator, size: float = 1.0, life: float = 1.0, seconds: float = 1.8) -> np.ndarray:
    return contact(strike([(hz / size, d * life, a) for hz, d, a in IRON], r, seconds, 0.002), r, 0.35)


def delivery_clunk() -> Tape:
    r, p = rng("delivery_clunk"), Tape(1.0)
    p.put(0.01, thud(170, 82, 0.28), 1.0)
    p.put(0.01, strike([(310, 0.12, 1), (520, 0.08, 0.6), (840, 0.05, 0.3)], r, 0.2), 0.7)
    p.put(0.13, iron(r, 0.75, 0.35, 0.7), 0.55)
    p.put(0.13, puff(r, 0.09, 1500, 700, 0.002), 0.18)
    p.put(0.27, tooth(r, 620, 0.09), 0.45)
    p.room(r, 0.35, 0.22)
    return p


def pump_loop() -> Tape:
    r, p = rng("pump_loop"), Tape(4.0, loop=True)
    beat = 1.5
    push = np.maximum(0, np.sin(2 * np.pi * beat * p.t)) ** 1.3
    draw = np.maximum(0, -np.sin(2 * np.pi * beat * p.t)) ** 1.3
    p.bed(noise(p.n, r, band(420, 1.6, 12)), 0.03 + 0.13 * push)
    p.bed(noise(p.n, r, band(900, 1.4, 12)), 0.01 + 0.06 * draw)
    p.bed(reed(p.t, 82.5, 1.3, 8), 0.10 + 0.13 * push)
    for k in range(6):
        p.put(k / beat, thud(130, 74, 0.2), 0.55)
        p.put(k / beat + 0.33, tooth(r, 430, 0.07), 0.28)
        for _ in range(5):
            p.put(k / beat + r.uniform(0.02, 0.4), bubble(r, r.uniform(260, 620)), r.uniform(0.05, 0.16))
    p.room(r, 0.3, 0.2)
    return p


def vent() -> Tape:
    r, p = rng("vent"), Tape(2.4)
    p.put(0.0, tooth(r, 480, 0.08), 0.5)
    p.put(0.02, puff(r, 2.3, 1500, 560, 0.07, 1.8), 0.8)
    p.put(0.02, puff(r, 1.6, 420, 240, 0.1, 1.4), 0.5)
    p.x *= 1 + 0.12 * np.sin(2 * np.pi * 13 * p.t) * np.exp(-p.t * 1.5)
    p.room(r, 0.5, 0.25)
    return p


def countdown_tick() -> Tape:
    r, p = rng("countdown_tick"), Tape(0.4)
    p.put(0.004, strike([(587, 0.16, 1), (1174, 0.11, 0.4), (1580, 0.06, 0.18)], r, 0.3, 0.0015, 0.001), 1)
    p.put(0.004, thud(260, 150, 0.09), 0.5)
    p.put(0.06, tooth(r, 390, 0.05), 0.25)
    p.room(r, 0.25, 0.2)
    return p


def horn() -> Tape:
    r, p = rng("horn"), Tape(3.0)
    t = p.t
    env = points(t, (0, 0), (0.22, 1), (1.7, 0.92), (2.5, 0.0), (3.0, 0))
    bend = points(t, (0, 0.95), (0.3, 1), (1.8, 1), (2.6, 0.94), (3.0, 0.94)) * (1 + 0.004 * np.sin(2 * np.pi * 4.6 * t) * points(t, (0, 0), (0.7, 0), (1.3, 1), (3, 1)))
    # a fifth on two pipes, and the octave below: a ship, not an alarm
    for ratio, gain in ((1, 1.0), (1.5, 0.62), (0.5, 0.5)):
        p.bed(reed(t, 196 * ratio * bend, 1.55 + 0.25 * (ratio > 1), 10), env * gain)
    p.bed(noise(p.n, r, band(700, 2.2, 10)), env * 0.16)
    p.room(r, 1.2, 0.35)
    return p


def ignition() -> Tape:
    r, p = rng("ignition"), Tape(3.0)
    t = p.t
    for at in np.cumsum(r.uniform(0.02, 0.05, 8)):
        p.put(at, tooth(r, r.uniform(700, 1100), 0.035), r.uniform(0.12, 0.25))
    p.put(0.27, thud(125, 46, 1.1), 1.3)
    p.put(0.27, thud(210, 92, 0.5), 0.7)
    centre = points(t, (0, 200), (0.27, 220), (0.42, 1100), (1.2, 520), (3.0, 260))
    p.bed(moving_noise(t, r, centre, 2.4, 9), points(t, (0, 0), (0.24, 0.0), (0.36, 0.85), (1.1, 0.5), (3.0, 0)))
    p.bed(noise(p.n, r, band(95, 1.6, 12)), points(t, (0, 0), (0.25, 0), (0.45, 0.6), (1.6, 0.4), (3.0, 0)))
    p.warm(1.3)
    p.room(r, 0.9, 0.3, 1200)
    return p


def _flutter(n: int, r: np.random.Generator, hz: float, depth: float) -> np.ndarray:
    return drift(n, r, hz, depth) * drift(n, r, 0.8, 0.10)


def roar_near() -> Tape:
    r, p = rng("roar_near"), Tape(6.0, loop=True)
    p.bed(noise(p.n, r, [(20, -30), (60, -4), (110, 0), (300, -1), (700, -7), (1500, -15), (4000, -30), (12000, -60)]), _flutter(p.n, r, 18, 0.20))
    p.bed(noise(p.n, r, band(480, 1.0, 12)), 0.34 * _flutter(p.n, r, 30, 0.35))
    p.warm(1.1)
    return p


def roar_deep() -> Tape:
    r, p = rng("roar_deep"), Tape(5.0, loop=True)
    p.bed(noise(p.n, r, [(15, -40), (38, -3), (55, 0), (95, -1), (160, -9), (400, -34), (2000, -80)]), _flutter(p.n, r, 7, 0.16))
    # saturation gives the deep part overtones that a small speaker can play
    p.warm(2.2)
    p.x = p.x + 0.35 * noise(p.n, r, band(210, 0.8, 16)) * _flutter(p.n, r, 11, 0.3) * np.sqrt((p.x**2).mean())
    return p


def roar_crackle() -> Tape:
    r, p = rng("roar_crackle"), Tape(4.0, loop=True)
    for _ in range(150):
        life = r.uniform(0.015, 0.06)
        t = times(life * 1.5)
        hz = r.uniform(260, 1100)
        # a pop is a steep push then a long pull: that lopsided shape is what makes an engine crackle
        pop = np.exp(-6 * t / life) * np.clip(t / 0.0012, 0, 1) * np.cos(2 * np.pi * hz * t * (1 - 0.3 * t / life))
        p.put(r.uniform(0, 4), pop, r.lognormal(-1.2, 0.6))
    p.bed(noise(p.n, r, band(620, 1.6, 12)), 0.02 * _flutter(p.n, r, 24, 0.5))
    p.room(r, 0.25, 0.18, 1400)
    return p


def roar_far() -> Tape:
    r, p = rng("roar_far"), Tape(8.0, loop=True)
    roll = drift(p.n, r, 1.1, 0.34)
    p.bed(noise(p.n, r, [(20, -30), (50, -3), (90, 0), (190, -1), (330, -10), (700, -28), (2000, -60)]), roll * drift(p.n, r, 6, 0.12))
    p.bed(noise(p.n, r, band(260, 0.7, 20)), 0.22 * drift(p.n, r, 1.6, 0.5))
    p.room(r, 1.8, 0.6, 500)
    return p


def separation() -> Tape:
    r, p = rng("separation"), Tape(1.8)
    for k, at in enumerate((0.0, 0.028, 0.047, 0.081)):
        p.put(at, iron(r, 0.55 + 0.05 * k, 0.22, 0.4), 0.42)
        p.put(at, thud(240, 105, 0.16), 0.5)
    p.put(0.03, thud(110, 52, 0.7), 0.9)
    p.put(0.09, puff(r, 0.9, 1300, 420, 0.03, 1.8), 0.42)
    p.room(r, 1.3, 0.5, 900)
    return p


def sonic_knock() -> Tape:
    r, p = rng("sonic_knock"), Tape(2.2)
    for at, gain in ((0.005, 1.0), (0.195, 0.9)):
        p.put(at, thud(190, 58, 0.42), 1.1 * gain)
        p.put(at, strike([(230, 0.12, 1), (345, 0.08, 0.6), (560, 0.05, 0.3)], r, 0.16, 0.001), 0.75 * gain)
        p.put(at, puff(r, 0.10, 1700, 420, 0.001, 2.2), 0.55 * gain)
    p.warm(1.4)
    p.room(r, 1.9, 0.5, 520)
    return p


def relight() -> Tape:
    r, p = rng("relight"), Tape(2.2)
    for at, gain in ((0.0, 0.35), (0.17, 0.5), (0.33, 1.0)):
        p.put(at, puff(r, 0.35 if gain < 1 else 1.8, 420 + 500 * gain, 260, 0.02, 2.0), 0.7 * gain)
        p.put(at, thud(150, 62, 0.25 + 0.5 * gain), 0.8 * gain)
    p.warm(1.2)
    p.room(r, 0.9, 0.35, 1100)
    return p


def _drive(p: Tape, r: np.random.Generator, speed: np.ndarray, gain: float) -> None:
    """A geared motor: a warm hum and the teeth of its rack, both following the speed (1 is full)."""
    p.bed(reed(p.t, 55 + 77 * speed, 1.35, 9) * speed**0.8, 0.20 * gain)
    p.bed(noise(p.n, r, band(360, 1.4, 12)) * speed, 0.03 * gain)
    turns = np.cumsum(speed) / RATE * 11
    for k in range(1, int(turns[-1]) + 1):
        at = float(p.t[np.searchsorted(turns, k)])
        p.put(at, tooth(r, r.uniform(330, 380), 0.06), 0.5 * gain * float(np.interp(at, p.t, speed)))


def arms_move() -> Tape:
    r, p = rng("arms_move"), Tape(4.0, loop=True)
    p.bed(reed(p.t, 132, 1.35, 9), 0.17 * (1 + 0.12 * np.sin(2 * np.pi * 2.75 * p.t)))
    p.bed(noise(p.n, r, band(360, 1.4, 12)), 0.025 * drift(p.n, r, 3, 0.2))
    for k in range(44):
        p.put(k / 11 + r.uniform(-0.004, 0.004), tooth(r, r.uniform(330, 380), 0.06), 0.42 if k % 4 else 0.62)
    p.room(r, 0.5, 0.3)
    return p


def arms_close() -> Tape:
    r, p = rng("arms_close"), Tape(2.8)
    _drive(p, r, points(p.t, (0, 0), (0.35, 1), (1.25, 1), (1.75, 0.0), (2.8, 0)), 1.0)
    p.put(1.8, iron(r, 1.05, 0.55, 1.0), 0.75)
    p.put(1.8, thud(140, 66, 0.35), 0.9)
    p.put(1.98, tooth(r, 520, 0.1), 0.4)
    p.put(1.86, puff(r, 0.7, 1300, 600, 0.03), 0.18)
    p.room(r, 0.6, 0.3)
    return p


def metal_catch() -> Tape:
    r, p = rng("metal_catch"), Tape(3.0)
    p.put(0.004, thud(120, 47, 0.8), 1.2)
    p.put(0.004, iron(r, 1.25, 1.5, 2.8), 1.1)
    p.put(0.004, puff(r, 0.12, 2000, 700, 0.001, 2.2), 0.7)
    p.put(0.16, iron(r, 0.95, 0.8, 1.8), 0.45)
    for k in range(7):
        p.put(0.28 + 0.09 * k + r.uniform(0, 0.03), tooth(r, r.uniform(560, 900), 0.12), 0.30 * 0.78**k)
    p.warm(1.1)
    p.room(r, 1.3, 0.35, 1300)
    return p


def cooldown_ticks() -> Tape:
    r, p = rng("cooldown_ticks"), Tape(7.0)
    at, gap = 0.05, 0.10
    while at < 6.6:
        hz = r.choice([740, 830, 990, 1110, 1320]) * r.uniform(0.98, 1.02)
        p.put(at, strike([(hz, 0.16, 1), (hz * 1.51, 0.1, 0.35), (hz * 0.5, 0.08, 0.5)], r, 0.24, 0.001), r.uniform(0.35, 1.0) * (1 - 0.06 * at))
        at += gap * r.uniform(0.5, 1.6)
        gap *= 1.09
    p.bed(noise(p.n, r, band(520, 1.6, 10)), 0.05 * np.exp(-p.t * 0.7) * np.clip(p.t / 0.1, 0, 1))
    p.room(r, 0.4, 0.3)
    return p


# name: (recipe, loudness target in LUFS over the loudest 400 ms)
SOUNDS = {
    "rocket/delivery_clunk": (delivery_clunk, -20), "rocket/pump_loop": (pump_loop, -23), "rocket/vent": (vent, -21),
    "rocket/countdown_tick": (countdown_tick, -24), "rocket/horn": (horn, -17), "rocket/ignition": (ignition, -13),
    "rocket/roar_near": (roar_near, -14), "rocket/roar_deep": (roar_deep, -17), "rocket/roar_crackle": (roar_crackle, -19),
    "rocket/roar_far": (roar_far, -18), "rocket/separation": (separation, -15), "rocket/sonic_knock": (sonic_knock, -13),
    "rocket/relight": (relight, -15), "rocket/arms_move": (arms_move, -23), "rocket/arms_close": (arms_close, -19),
    "rocket/metal_catch": (metal_catch, -14), "rocket/cooldown_ticks": (cooldown_ticks, -26),
}
