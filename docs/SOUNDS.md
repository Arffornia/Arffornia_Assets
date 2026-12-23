# Sounds: the rocket launch and four machines

33 files made by computation in `tools/sounds/`, no recording and no downloaded sample, so nothing to license beyond this repo.
**Nobody has listened to them yet.** The agent that made them cannot hear: everything below is measured, and an ear has to judge.

| Path | Content |
|---|---|
| `sounds/rocket/*.ogg`, `sounds/machine/*.ogg` | mono Ogg Vorbis, 44.1 kHz, ready for `assets/arffornia/sounds/` |
| `sounds/sounds.json` | fragment for the mod's `sounds.json`: subtitle keys, attenuation distances, pitch variants |
| `sounds/lang/en_us.json`, `fr_fr.json` | the subtitles |
| `sounds/events.json` | which moment plays each sound |
| `sounds/rocket_timeline.json` | the three launches: every cue, loop and engine power, computed from `c5_motion.mjs` |
| `sounds/facts.json` | loudness, peak, colour and loop seams, measured on the encoded files |

```sh
nix-shell -p 'python3.withPackages (p: [ p.numpy p.scipy p.matplotlib ])' ffmpeg
python3 tools/sounds/build.py [name...]            # the files and facts.json; the same bytes each time with the same ffmpeg
python3 tools/sounds/catalogue.py                  # sounds.json, lang, events.json
node tools/sounds/timeline.mjs <concepts/space-elevator-2>   # rocket_timeline.json, from the branch of the rocket
python3 -m unittest discover -s tools/sounds       # loudness, peak, mono, harshness, seams, knocks on time, total size
MC_LIBS=<client>/libraries tools/sounds/game_check.sh        # the same files read by the game's own decoder
python3 tools/sounds/vanilla.py                    # the same measures on the game's sounds, from a local copy
```

## Playing them in the mod
- **Loops**: `looping = true`, `delay = 0`, and never `"stream": true`: the game then repeats the decoded buffer to the sample.
- **Working loops** last exactly as long as the `working` clip of the model (great wheel 6 s, bell vat 8 s, Smelter 6 s, Assembler 5 s; the
  Assembler's clip is two repeats). Start both together. The knock times come from the `working` clips: `press_wheel.mjs`, `bell.mjs`,
  `smelter_beehive_s3.mjs`, `assembler.mjs`. If a clip changes, change the time in `machines.py` and in `test_sounds.py`.
- **Start** then loop: start the loop 9 s (great wheel), 4 s (bell vat), 3 s (Smelter) or 2.5 s (Assembler) after the start sound. The file goes on 0.3 s
  more, to cover the change. The Smelter and the Assembler have no start or stop clip yet: these two lengths are proposals.
- **Three launches, one set**: ordinary = `roar_near`; hard goal = + `roar_deep`; stage opened = + `roar_crackle`, and a second horn a fourth higher.
- **Far away**: the game fades a sound in a straight line, from full at 0 to nothing at `attenuation_distance`. Fade `roar_far` in between 40 and 110 blocks,
  otherwise it doubles the near roar at the foot of the tower.
- **Delay**: the page and the timeline use 90 blocks a second, as `c5_page/sound.js` does. `ops/fusee-elevator-technique.md` says 60. To settle in game.
- The server only tells players within the range of the `SoundEvent`: play these on the client, from its own clock, as `RocketSounds` does.
- `sonic_knock` also announces the ship. The page of the rocket only has it for the boosters.
- `arms_move` was not asked for: without it the 44 s descent is silent.

## Measured
Loudness is the loudest 400 ms (ITU-R BS.1770), so that a knock and a roar compare. Peaks stay under -1 dBTP.

| Family | Ours | The game's own, same measure |
|---|---|---|
| engines, ignition, double boom | -13 to -19 LUFS | explosion -10, thunder -12 and -18, minecart -11, firework launch -21 |
| big metal | -14 | anvil -9 |
| horn | -17 | goat horn -13 to -21, raid horn -13 |
| machines at work | -21 to -22 | piston -20 to -23, grindstone -19, stonecutter -23 |
| machines at rest | -40 | furnace crackle -45 to -49, blast furnace -40 |

Not harsh: at most 20 % of what the ear gets lies between 2.5 and 6 kHz, against 57 % for the game's anvil and 42 % for its firework. The other
side of it: ours are darker than most of the game's sounds, and may lack bite.
