"""What the mod needs besides the files: sounds.json, the two languages, and which moment plays each sound.

python3 catalogue.py     -> sounds/sounds.json, sounds/lang/*.json, sounds/events.json
"""
from __future__ import annotations

import json
from dataclasses import dataclass

from build import OUT, RECIPES

NEAR, TOWER, SKY, FAR = 16, 64, 320, 400


@dataclass(frozen=True)
class Event:
    distance: int
    trigger: str
    en: str = ""
    fr: str = ""
    varied: bool = False


ROCKET = {
    "delivery_clunk": Event(32, "each stack that lands on a quay or that the crane sets in the hold; pitch 0.7 when the rocket sits on its pad (down[1]), 1.2 when the hoses are back (hoses[1])", "Something heavy is set down", "Quelque chose de lourd se pose", True),
    "pump_loop": Event(48, "loop from fuel[0] to fuel[1]; pitch 0.9 + 0.2 x fill", "Pumps fill the rocket", "Les pompes remplissent la fusée"),
    "vent": Event(48, "hoses let go (I - 2.6 s, or I - 1.2 s for an ordinary launch); water curtain at I - 2.2 s with pitch 0.7; full tank (fuel[1]); every 8 to 15 s while the rocket waits, volume = fill", "Pressure escapes", "La pression s'échappe", True),
    "countdown_tick": Event(TOWER, "each whole second before lift-off, until ignition; pitch 1.12 for the last three", "Countdown ticks", "Compte à rebours"),
    "horn": Event(160, "0.25 s after the lever; again at 3.1 s with pitch 1.335 when a stage opens; ready again (end - 0.4 s) with volume 0.35 and pitch 1.5", "Launch horn sounds", "La corne de lancement sonne"),
    "ignition": Event(192, "I (engines light)", "Engines ignite", "Les moteurs s'allument"),
    "roar_near": Event(128, "loop that follows the ship, and one that follows the boosters after separation; volume = engine power of launchPose().sig.flames x 0.7, 0.9 or 1 by launch", "Engines roar", "Les moteurs grondent"),
    "roar_deep": Event(160, "same loop and same power, laid on top for a hard goal and a stage"),
    "roar_crackle": Event(128, "same loop and same power, laid on top for a stage only"),
    "roar_far": Event(FAR, "same moments as roar_near for whoever is far: volume x smoothstep(40, 110, distance)", "Distant rumble", "Grondement au loin"),
    "separation": Event(SKY, "Ts (boosters leave)", "Boosters separate", "Les propulseurs se détachent"),
    "sonic_knock": Event(SKY, "C - 11.6 s for the boosters, S - 11 s for the ship", "Double boom from the sky", "Double détonation dans le ciel"),
    "relight": Event(SKY, "Ts + 2 s (volume 0.5), C - 11 s, S - 10.4 s", "Engines relight", "Les moteurs se rallument"),
    "arms_move": Event(TOWER, "loop from hug[0] to hug[1] - 1.8 s, and from down[0] to down[1] with pitch 0.84 (winch)", "Tower arms move", "Les bras de la tour bougent"),
    "arms_close": Event(TOWER, "F - 3.6 s (arms swing away), hug[1] - 1.8 s (its last knock falls on hug[1])", "Tower arms clunk into place", "Les bras de la tour se calent"),
    "metal_catch": Event(160, "C, C + 0.45 s and S (catches); F with volume 0.45 and pitch 1.25 (clamps let go)", "Heavy clamps slam", "De grosses pinces claquent", True),
    "cooldown_ticks": Event(32, "2.5 s after the boosters are caught, 1.6 s after the ship", "Hot metal ticks", "Le métal chaud craque"),
}
MACHINES = {
    "great_wheel": ("Great wheel", "Grande roue", ("creaks", "grince"), ("turns and presses", "tourne et presse"), ("starts turning", "se met à tourner"), ("slows to a stop", "ralentit et s'arrête"), 6.0, 9.0),
    "bell_vat": ("Bell vat", "Cuve à cloche", ("drips", "goutte"), ("bubbles and rings", "bouillonne et sonne"), ("heats up", "se met à chauffer"), ("lets off its steam", "lâche sa vapeur"), 8.0, 4.0),
    "smelter": ("Smelter", "Fonderie", ("draws a cold breath", "souffle à froid"), ("breathes fire", "souffle le feu"), ("lights up", "s'allume"), ("dies down", "s'éteint"), 6.0, 3.0),
    "assembler": ("Assembler", "Assembleuse", ("leaks a little steam", "fuit un peu"), ("moves and stamps", "avance et frappe"), ("gets up steam", "monte en pression"), ("runs down", "s'arrête"), 5.0, 2.5),
}


def events() -> dict[str, Event]:
    out = {f"rocket.{k}": v for k, v in ROCKET.items()}
    for key, (en, fr, idle, working, start, stop, clip, rise) in MACHINES.items():
        texts = {"idle": idle, "working": working, "start": start, "stop": stop}
        triggers = {
            "idle": "loop while the machine is built and waits; fade in over 1 s",
            "working": f"loop started with the `working` clip ({clip:g} s), at the same moment, so that each knock falls on its movement",
            "start": f"the machine begins to work; the loop takes over after {rise:g} s, the last 0.3 s of this file is only there to fade",
            "stop": "the machine runs out or is switched off, at the end of the current clip; the loop fades out in 0.25 s",
        }
        for part, (a, b) in texts.items():
            out[f"machine.{key}_{part}"] = Event(8 if part == "idle" else NEAR, triggers[part], f"{en} {a}", f"{fr} : {b}")
    return out


def write(name: str, data: object) -> None:
    path = OUT / name
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> None:
    all_events = events()
    assert [k.replace(".", "/") for k in all_events] == list(RECIPES), "a sound without an event, or the reverse"
    facts = json.loads((OUT / "facts.json").read_text())
    fragment, listing = {}, {}
    for key, e in all_events.items():
        file = key.replace(".", "/")
        entry = {"name": f"arffornia:{file}", "attenuation_distance": e.distance}
        fragment[key] = {**({"subtitle": f"subtitles.arffornia.{key}"} if e.en else {}), "sounds": [entry, {**entry, "pitch": 0.95}, {**entry, "pitch": 1.05}] if e.varied else [entry]}
        listing[key] = {"file": f"{file}.ogg", "loop": facts[file]["loop"], "category": "blocks", "attenuation_distance": e.distance, "trigger": e.trigger}
    write("sounds.json", fragment)
    write("events.json", listing)
    for lang in ("en", "fr"):
        write(f"lang/{'en_us' if lang == 'en' else 'fr_fr'}.json", {f"subtitles.arffornia.{k}": getattr(e, lang) for k, e in all_events.items() if e.en})


if __name__ == "__main__":
    main()
