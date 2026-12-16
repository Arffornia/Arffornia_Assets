# Assembler (tier 1, spec 028, candidate C3 walking beam): process sheet

A small 1800s parts shop: one part at a time, one craft = 200 ticks = 10 s, five stops of 2 s left to right
along the front, one camshaft along the back that turns once per stop. Footprint 3 x 2, front I K O, back D F C.
Owner pick 2026-12-16 (C3, concept round 2, `concepts/spec028/v2/brief.md`). The animation follows a steel gear.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | the drive cell D (back left, drawn as the coal firebox) turns the camshaft | line-shaft workshop, Newcomen story of spec 028 | brick firebox, iron fire door (fuel port, west), chimney stub | camshaft turns, 1 rev per stop |
| Drive | one low camshaft along the back carries every cam: a timber tappet log (hammer), a grooved face disk (press), a long program drum (beam, pots, pusher). Each tool's follower is engaged only while the part is at its stop; the others stay latched up | Brown and Sharpe automatics (1870s): one camshaft, one turn per operation; tilt-hammer tappet shafts | shaft in three bearing posts, log with two tappets, press disk, drum | all cams turn together |
| Transport | a walking beam under the line lifts the part off its two rails, steps it 9 px right, sets it down and returns low | walking-beam transfer (reheating furnaces, transfer presses) | central beam bar between split rails; its tail pin runs in the drum groove | lift, step, lower, return |
| 0 Load | a bar billet drops from the input hopper onto the load rails; the cold second part (cogwheel) goes by a chute under the deck into the press magazine, never through the fire | gravity feed | hopper with stock showing, throat, load rails | billet drops |
| 1 Heat | the billet sits in a brick hearth tunnel whose back opens onto the firebox: beside the fire, never in it | muffle, rivet hearth | brick tunnel open at the front between two piers, ember back wall and ledges (painted, no light) | billet turns orange (paint) |
| 2 Hammer | the latch lets the timber helve fall on the hot billet; a tappet lifts it and drops it again; the second tappet lifts it back onto the latch | belly-helve tilt hammer, 18th-19th c. forges | anvil with a slot for the beam, helve on its pin between two posts, iron head | two blows, billet flattens |
| 3 Press | the press yoke, pulled down by the grooved disk, squeezes the hot ring onto the cogwheel set from the closed magazine | shrink fit (railway tyres), Scotch-yoke press | orange press frame, steel ram, closed iron magazine at its front foot, crosshead, back rod | ram down, up; the gear appears |
| 4 Bath | the tar tank rises out of its brick-lined pit around the part, then sinks; the rails dip with the part | Stockholm tar dipping | iron tank on a lifting yoke, rails through slots in its wall | tank up, down |
| Out | the sweep arm swings and pushes the part off the rails into the front chute; hot parts cool on the way out | kicker arm | pusher arm on a vertical pin, out chute, port O | arm sweeps, part slides out |
| Byproduct | smoke from the firebox chimney | | chimney stub | |

Recipe routes (stop numbers): plank 0-4, bushed hub 0-2-3-4, steel gear 0-1-2-3, waxed wire 0-1-3-4 (wire drawn
on the press stroke), crusher jaw 0-1-2-3, thermopile and detector 0-3. A stop the recipe skips keeps its
follower latched: the hammer stays up, the press and the tank do not move. Tar comes from F by a copper pipe;
the wax pot is swapped in on the same yoke for wax recipes (not animated).

Checks:
1. Readable: the part moves one way along the front, left to right, each stop has one chunky tool of its own
   colour family (brick hearth, timber hammer, orange press, copper-and-iron tank); the camshaft and its
   followers are seen from the back.
2. Power through a port: one drive cell, one camshaft, every moving part has a follower on it.
3. Plausible: fire only inside brick; at least 16 px from the hearth mouth to the tar (x -6.5 to x 13).
   Hot metal is painted, never lit. No belts.
4. Tier 1, one line: timber, wrought iron, brick, copper; nothing above 36 px but the chimney stub.

Loop 1: the C3 concept stepped the beam with a crank turning in the y-z plane, which cannot move it along x.
Replaced by the drum (a barrel cam), so no bevel pair is needed. Loop 2: a tank rising round a part that sits on
two beam bars hits the bars; the beam became one central bar between split rails, and the bath stop lies
beyond the beam's rest reach, so the tank only rises when the beam is back. Loop 3: an eccentric tied to the
press yoke would stroke at every stop; the yoke now follows a grooved disk through a pin that engages only at
stop 3, like the other followers. Loop 4 (after the first renders): the hearth front wall hid the hot
billet, so the tunnel opens between two piers; the magazine stood as tall as the press and read as one block, so
it is now a low closed box at the press foot; the cold billet is its own bone so the orange state reads at once.
Idle animation: no part, the camshaft still, every follower latched.
Loop 5 (first independent review, 4/10): the plinth is now dark slate with a copper edge as on L1; the billet is
one bar, not three strips that read as planks, and the hammer flattens it to half; the hammer head is plain dark
iron and the press ram bright steel, so the two tools no longer share a texture; the magazine is a shut iron box
with a sight slit; the gear is textured like the rest.
