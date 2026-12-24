// The rocket and its tower, one file per module. Same bones, pivots, clips and grid as concept 5; bones called mv_* are new and only add life.
import { base } from './c6_kit.mjs';
import { meta, aim, prune, flood, guides } from './c5_model.mjs';
import { ground } from './c6_ground.mjs';
import { FARM_Z } from './c6_ground_spec.mjs';
import { PAD, RS, RB, TOWER, GZ, GM } from './c5_spec.mjs';
import { legs } from './c6_legs.mjs';
import { deck } from './c6_deck.mjs';
import { tower, waitColumn } from './c6_tower.mjs';
import { head, crane } from './c6_crane.mjs';
import { ship } from './c6_ship.mjs';
import { booster } from './c6_booster.mjs';
import { approvedFeet } from './r2_feet.mjs';
import { way, pennant } from './c6_team.mjs';
import { arms } from './c6_arms.mjs';
import { umbilicals } from './c6_umbilicals.mjs';

export { meta };
export function build(b) {
  const mine = /^(deck|bay|core|line_|roof|rail_|cart_|dock_(stop|rail|tie|bed|post)|fpod|q)/;
  const T = base(b, { drop: mine }); prune(b, /^(cargo|freight|cart|deck|bay|core|line_.*)$/); meta.anchors.floods.length = 0;
  approvedFeet(b, T); legs(b); deck(b); tower(b); arms(b); b.group('tw_top', [0, TOWER, GZ], () => { head(b, flood, T); waitColumn(b); crane(b); if (way.pennant) pennant(b); }); umbilicals(b); for (const s of [-1, 1]) flood(b, T, `g${s > 0 ? 'r' : 'l'}`, s * (GM + 38), 712, GZ + 22, s * -14, 24); guides(b, T); ship(b); for (const s of [-1, 1]) booster(b, s);
  meta.anchors.ground = b.elements.length; ground(b); for (const s of [-1, 1]) meta.anchors.floods.push(aim(null, [s * 144, 149, 182], s * -141.6, -68));
  Object.assign(meta.anchors, { vents: { ship: [[RS * 0.7, PAD + 196, RS * 0.7], [-RS * 0.7, PAD + 197, RS * 0.7]], boost: [0, PAD + 214, RB], tank: [[92, 178, FARM_Z], [-92, 178, FARM_Z]] } });
}
