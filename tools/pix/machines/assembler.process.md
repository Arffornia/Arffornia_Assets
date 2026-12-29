# Assembler (tier 1, spec 028, direction C3 walking beam), version 9: process sheet

A small 1800s parts shop laid out as one line: five stops, 16 px (one block) apart, left (west) to right (east)
along the front. One camshaft along the back turns once per beam step; every tool hangs off it.
Footprint 5 x 2 x 4 (version 1: 3 x 2 x 3; the fourth block, owner 2026-12-19,
holds only the two stacks), widened so the line reads as a chain and holds two or three parts
at once (owner, 2026-12-16). The animation follows a steel gear: ingot in, finished gear out.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | the firebox is the boiler of a single-cylinder steam engine on its shoulder: the piston rod ends in a Scotch yoke (a brass fork) on the crank pin of a disk on the pinion shaft; the 6-tooth pinion drives the 12-tooth gear on the camshaft (2:1) | line-shaft workshop; Scotch-yoke steam engines | brick firebox (fuel port west), chimney, steam pipe, brass cylinder on a bracket, yoke `piston`, crank disk and pinion `drive`, gear on `line_shaft` | piston and yoke pump, crank disk, pinion and camshaft turn, exhaust puffs from the cylinder's straight exhaust pipe |
| Drive | one camshaft along the back, in bearing pedestals at the two bay frames and at the east end, carries two bevel pairs (to the cranks), a timber wiper log (hammer), a grooved disk (press), a face cam (pusher) and a lobe cam (tank lever) | Brown and Sharpe automatics; tilt-hammer tappet shafts | `line_shaft` | turns once per beam step |
| Transfer | two parallel cranks, each turned by a bevel pair off the camshaft, carry an orange walking beam on crank pins: the beam rises between the back rail and the front seats, lifts every part, carries it 16 px east, sets it down and returns below them (circular translation, radius 8) | walking-beam transfer (reheating furnaces, transfer presses) | `crank_a`, `crank_b`, `beam`; the back rail on the rail wall, the stop faces on the front apron (load and hearth saddles, the anvil, the press bolster, the bath rail), the beam in the slot between them | one circle per step |
| 0 Load | an ingot drops from the hopper throat onto the load rails | gravity feed | the item input port of the kit (top west) over a closed throat | a bright cold ingot appears in the throat and falls |
| 1 Heat | the part waits in a brick hearth whose back opens onto the firebox flue | rivet hearth | low brick hearth crown, its stack straight up through a flashed opening in the roof, glowing back wall, glowing fire doors on the firebox | the part comes out cherry red (`item_slot_1` stand-in: crimson with yellow-white scale, never the orange livery) |
| 2 Hammer | the latch lets the timber helve fall on the part (blow 1); wiper 1 lifts it by the iron cleat under its belly and slips off (blow 2); wiper 2 lifts it back onto the latch | belly-helve tilt hammer | helve on its pin in two brackets on the back columns, iron head, cleat, anvil face on the lower body | two blows, part flattens to 0.8 then 0.65 of its height and lengthens |
| 3 Press | the grooved disk pulls the yoke and ram down onto the flattened part on the bolster; under the ram it becomes the gear | grooved-cam press | iron press head under the roof, orange crown above the roof line, orange crosshead guided by its yoke against a guide block in the bay (nothing runs up through the head), bolster face on the lower body | ram down, hold, up, every step (idle on an empty step) |
| 4 Bath | a lever off the east cam lifts the tar tank out of its pit around the gear (the rails pass through slots in its walls), then lowers it | Stockholm tar dipping | tank, lever on its post, pit, tar-stained bath rail | tank up until the tar covers the gear, hold, down, every step; the gear comes out with a dark tar coat and drips |
| Out | the face cam swings the pusher arm, which pushes the gear off the front rail; it tips upright over the edge and drops onto the tray of the open exit | kicker arm | `pusher`, orange mouth with a tray, a back and two cheeks (low, south east) | arm sweeps every step, gear tips upright over the edge, drops at full size onto the tray, waits 1 s and goes |
| Byproduct | smoke from the firebox chimney; the hearth fumes leave by their own stack | | two brick chimneys of the kit through the roof | smoke from both mouths |

Timing: the machine repeats every 5 s = two camshaft turns (A and B); the `working` clip is 10 s, two repeats, because the two input locators take turns. Each turn the beam carries every part one stop
east during its first half and returns under the rails during its second half. Parts sit on every other stop,
so a turn moves two parts and the tools on the other stops work while the beam is down:
- turn 1 (0-2.5 s): beam carries hearth -> hammer and press -> bath; the hopper drops the next ingot; the hammer
  strikes twice; the tank dips the gear.
- turn 2 (2.5-5 s): beam carries load -> hearth and hammer -> press; the pusher sends the gear out; the press
  forms the next gear.
The camshaft turns once per step, so every cam strokes its tool once per step: the press, the tank and the pusher
work every step, idle when their stop is empty, and each cam lobe points at its follower when it acts. The hammer
alone has a latch: on an empty step it stays up on the latch while the wipers pass under it. Idle animation: no
part, the camshaft still, every follower at rest.

## Item locators (for the mod's block entity renderer)

The model holds no item geometry for the game. Empty bones mark where the renderer draws real ItemStacks; their
tracks in `working` move them with the beam, the hammer, the tank and the chute. `item_slot_0..2` each have a
review stand-in in a child group `preview_<bone>` (an 8 x 11 px ingot or an 8 px gear), dropped by the GeckoLib
export; `item_out` has none.

| Bone | Recipe stage it shows | Path in `working` |
|---|---|---|
| `item_slot_0` | input stack | one whole trip in 10 s: appears at full size inside the closed throat under the input port, falls on the load rails, hearth, hammer (two blows), vanishes inside the closed press die |
| `item_slot_1` | input stack | the same trip, 5 s later |
| `item_slot_2` | result stack | every 5 s: appears inside the closed press die, bath, pushed off the rail, tips upright, drops onto the tray of the open exit, waits 1 s in view, goes |
| `item_out` | output slot contents | static, on the tray of the exit, where the working part comes to rest: do not draw it while `item_slot_2` is below the rail |

The renderer draws `item_slot_0..2` only while a recipe runs, at about 8 px across (the stand-ins' size), and
`item_out` whenever the output slot holds items. It draws nothing for an empty slot. Scale tracks are part of the
motion: a stack at 2% is hidden. The stand-ins' colours (cold steel, red hot, finished gear) exist only in the
review renders: in game the stack is drawn as is, and the heat reads from the hearth glow, unless the mod tints it.

## Checks

1. Readable: the part moves one way along the front, west to east, on two rails; each stop has one tool of its
   own colour family (brick hearth, timber hammer, orange press, iron and tar tank); the beam is orange.
2. Power through a port: one drive cell, one camshaft; every moving part is on it or follows a cam on it
   (`meta.gears`, `meta.drives` for the two bevel pairs, ratio -1, measured by the lint).
3. Plausible: fire only inside brick; the tar is three stops from the hearth. Hot metal is painted, never lit.
   No belts. The hammer's lift is solved from the real geometry (wiper ends against the cleat), and each blow
   falls only by gravity, at a capped speed.
4. Tier 1: timber, wrought iron, brick, copper; nothing above 3 blocks but the two straight stacks (to 58 px) and their smoke.

## Version 2 loop notes

From the version 1 review (4/10 from two evaluators) and the owner's notes (good base, may widen, several
parts at once, keep the station count and the animation):
- Transfer between stations was not visible: now an orange walking beam on two cranks, between the rails, with
  every part carried a full block.
- The shaft had no visible drive: the firebox pinion drives the camshaft gear; bevel pairs drive the cranks.
- Hammer and press merged visually: hammer at stop 2 (timber, dark head), press at stop 3 (orange frame, steel
  ram), one block apart.
- The cam drum replaced bevel gears: the drum is gone; brass bevel pairs drive both cranks.
- The wax pot was not animated: one tar tank, animated (wax recipes use the same bath).
- The second blow missed its target: blows are solved from the wiper-and-cleat contact and land on the part.

## Version 3 loop notes

From the round-3 review (6/10) and the owner's pick "open the front" (2026-12-16):
- The front rail and its posts hid the anvil, the press bed, the cranks and the work: the front is open; each stop
  has its own front seat (saddles at load and hearth, the anvil, the press bolster, a short tar-stained bath rail).
- The hot part read as the orange paint: it is cherry red with yellow-white scale (`cherry` ramp), another hue and
  value than the livery.
- Nothing visibly drove the pinion: a Scotch-yoke steam engine on the firebox (its boiler) pumps and turns it.
- The cams turned twice per loop but acted once: every cam now strokes its tool once per step (idle when the stop
  is empty), with lobes pointed at their followers when they act. A 2:1 cam gear was tried and rejected: at half
  speed the hammer's wipers cannot give two blows in the half step the part spends under it.
- The exit was not seen: the gear tips upright over the front edge and drops full size into an out slot between the
  bath rail and the port plate; it shrinks only below the slot lip, out of sight. (A chute was tried: a tipped 8 px
  gear cannot reach a south-face port on a chute without leaving the block grid.)
- Evaluator round 1 (6/10): the anvil and the press bed are a steel face on a slim column, so the beam, the cranks and
  the drive behind show; brass marks the drive links (press yoke, hammer wipers, engine yoke, swing-arm tail); the hot
  part glows.
- The tar left no mark: the gear stand-in gets a tar coat with drips when the bath covers it (`preview_item_slot_2_tar`,
  review only; in game the result stack is what the renderer draws, see the spec).

## Version 4 loop notes

From the owner's review of v3 (2026-12-18): too many legs, the press rod through the crown, too dense.
- **Faired**: no posts left under the line or the upper parts. A closed lower body (front apron, rail wall) carries the
  rails and the stop faces; the walking beam and its cranks work in the slot between them. The back is a closed wall
  with a camshaft cover; two bay walls carry the camshaft bearings. One roof, carried by the back wall, the bay walls,
  the west end wall and an east tower, covers the whole line. Each station keeps its own shape at the roof edge:
  hopper box (load), brick hearth hood and flue stack (heat), press head and orange crown (press). The bath end has an
  end wall and the east tower, which holds the fluid port.
- **Press**: the rod through the crown is gone. The ram is guided at the back, where its yoke slides against a guide
  block in the bay; the head and crown are closed. The lint now catches this class of fault (`clip`, MODEL-RULES).
- **Width**: kept at 2 blocks. The density came from the posts and loose parts, not from the depth; the closed body
  removes them. 3 wide would add 15 casing blocks (25 -> 40) at tier 1 and move the drive and fluid ports, for room
  the mechanism does not need. Footprint, ports and item locators are unchanged: no change in the mod or in docs#191.
- Evaluator (renders only): round 1 5/10, round 2 5/10. Open points for the owner: see the PR.

## Version 5 loop notes

From the owner's review of v4 (2026-12-18): likes it, one more pass (option A). The two full walls were opaque and flat.
- **Open frames**: the back wall, camshaft cover, bay walls, end walls and east tower are gone. The roof sits on iron
  portal frames: four back columns under one girder, a cross frame at each bay and at each end, with knee braces, base
  plates and caps. The camshaft turns in pedestals at the bay frames. The lower body stays closed at the front; its west
  end has two guard rails. The fluid port sits on a low tar feed box at the back.
- **Relief**: raised service panels and a top flange on the apron, girder stiffeners, roof corbels on both long faces.
- **Pass A**: stepped roof with a louvred lantern over the hammer and the press; flat orange paint (no weathering
  clusters); a forged iron hammer head with bright edges and an orange band; glossy tar (reflected streak, lit rim).
- Footprint, ports, item locators and station order unchanged; one clip waiver removed (bay walls), none added.

## Version 9 loop notes

Owner, 2026-12-23: "plutôt fan", change only the ports (K2), the black brick (K4) and the chimney top (K5).
- **From the kit** (`docs/KIT.md`): item input, firebox at the drive cell, fluid input, all brick, floor, both chimneys, steam and
  tar pipes. The firebox is a whole block, so the gears and the engine moved 8.5 px east, clear of its cell.
- **Fluid port cut to 7 px** (`depth`): the camshaft runs through the back of its cell. Its cams are smaller for the same reason.
- **Shallow kit exit**: the tar tank, which has to enclose the rails, leaves 3 px, so the exit is the kit's `shallow` form.
  The part drops through its open top and rests on its tray.
- **Nothing grows in view**: the part appears in a closed throat, changes inside a die that closes round it, and leaves by the
  exit. This took a 10 s clip and no new bone.
- **Living fire**: the kit's three flame bones move while the machine works and stand down in `idle`. Bones follow the limit of
  spec 032 (48), not a count of animated bones.
- **Dark floor and base**, as in v8. The wall behind the hearth is a cast fireback: the big gear leaves no room for brick.
- 400 exported cubes, the limit of spec 032: anything added has to replace something.
