// The rocket and its tower, one file per module. Same bones, pivots, clips and grid as concept 5; bones called mv_* are new and only add life.
import { base } from './c6_kit.mjs';
import { meta, aim, prune, flood, guides } from './c5_model.mjs';
import { ground } from './c6_ground.mjs';
import { FARM_Z } from './c6_ground_spec.mjs';
import { BASE, UP, LOOK, FORM, FORM3, PAD, RS, RB, TOWER, GZ, GM } from './c5_spec.mjs';
import { legs } from './c6_legs.mjs';
import { deck } from './c6_deck.mjs';
import { tower, waitColumn } from './c6_tower.mjs';
import { head, crane } from './c6_crane.mjs';
import { ship } from './c6_ship.mjs';
import { booster } from './c6_booster.mjs';
import { lookShip, lookBooster } from './look_ship.mjs';
import { formShip, formBooster } from './r2_ship.mjs';
import { blockShip, blockBooster } from './r3_ship.mjs';
import { approvedFeet } from './r2_feet.mjs';
import { pad, raise } from './look_pad.mjs';
import { arms } from './c6_arms.mjs';
import { umbilicals } from './c6_umbilicals.mjs';

export { meta };
export function build(b) {
  const mine = FORM ? /^(deck|bay|core|line_|roof|rail_|cart_|dock_(stop|rail|tie|bed|post)|fpod|q)/ : /^(leg_|deck|bay|core|line_|roof|foot_|gbeam|rail_|cart_|dock_(stop|rail|tie|bed|post)|fpod|q)/;
  const T = base(b, { drop: mine }); prune(b, FORM ? /^(cargo|freight|cart|deck|bay|core|line_.*)$/ : /^(cargo|freight|cart|leg_.*|deck|bay|core|line_.*)$/); meta.anchors.floods.length = 0;
  // the old footings are poured after the drop filter, so they go here
  if (!FORM) { const gone = new Set(b.elements.filter((e) => /^(foot_|gbeam|dock_stop)/.test(e.name)).map((e) => e.uuid)); b.elements = b.elements.filter((e) => !gone.has(e.uuid)); b.root.splice(0, b.root.length, ...b.root.filter((g) => !gone.has(g))); }
  if (FORM) approvedFeet(b, T); if (!BASE) legs(b, FORM); deck(b); tower(b); if (BASE) pad(b); arms(b); b.group('tw_top', [0, TOWER, GZ], () => { head(b, flood, T); waitColumn(b); crane(b); }); umbilicals(b); for (const s of [-1, 1]) flood(b, T, `g${s > 0 ? 'r' : 'l'}`, s * (GM + 38), 712, GZ + 22, s * -14, 24); guides(b, T); (FORM3 ? blockShip : FORM ? formShip : LOOK ? lookShip : ship)(b); for (const s of [-1, 1]) (FORM3 ? blockBooster : FORM ? formBooster : LOOK ? lookBooster : booster)(b, s);
  meta.anchors.ground = b.elements.length; ground(b); if (BASE) raise(b, meta.anchors.ground); for (const s of [-1, 1]) meta.anchors.floods.push(aim(null, [s * 144, 149 + UP, 182], s * -141.6, -68));
  Object.assign(meta.anchors, { vents: { ship: [[RS * 0.7, PAD + 196, RS * 0.7], [-RS * 0.7, PAD + 197, RS * 0.7]], boost: [0, PAD + 214, RB], tank: [[92, 178, FARM_Z], [-92, 178, FARM_Z]] } });
}
