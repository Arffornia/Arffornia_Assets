// The rocket and its tower, one file per module. Same bones, pivots, clips and grid as concept 5; bones called mv_* are new and only add life.
import { base } from './c6_kit.mjs';
import { meta, farm, lamps, dockExtras, stands, prune, flood } from './c5_model.mjs';
import { site } from './c5_site.mjs';
import { PAD, RS, RB, TOWER, GZ } from './c5_spec.mjs';
import { legs } from './c6_legs.mjs';
import { deck } from './c6_deck.mjs';
import { tower, waitColumn } from './c6_tower.mjs';
import { head, crane } from './c6_crane.mjs';
import { ship } from './c6_ship.mjs';
import { booster } from './c6_booster.mjs';
import { arms } from './c6_arms.mjs';
import { umbilicals } from './c6_umbilicals.mjs';

export { meta };
export function build(b) {
  const mine = /^(leg_|deck|bay|core|line_|roof|foot_|gbeam|rail_|cart_|dock_(stop|rail|tie|bed|post)|fpod|q)/;
  const T = base(b, { drop: mine }); prune(b, /^(cargo|freight|cart|leg_.*|deck|bay|core|line_.*)$/); meta.anchors.floods.length = 0;
  // the old footings are poured after the drop filter, so they go here
  { const gone = new Set(b.elements.filter((e) => /^(foot_|gbeam)/.test(e.name)).map((e) => e.uuid)); b.elements = b.elements.filter((e) => !gone.has(e.uuid)); b.root.splice(0, b.root.length, ...b.root.filter((g) => !gone.has(g))); }
  legs(b); deck(b); tower(b); arms(b); b.group('tw_top', [0, TOWER, GZ], () => { head(b, flood, T); waitColumn(b); crane(b); }); umbilicals(b); farm(b, T); lamps(b, T); dockExtras(b, T); stands(b, T); site(b, T); ship(b); for (const s of [-1, 1]) booster(b, s);
  Object.assign(meta.anchors, { vents: { ship: [[RS * 0.7, PAD + 196, RS * 0.7], [-RS * 0.7, PAD + 197, RS * 0.7]], boost: [0, PAD + 214, RB], tank: [[92, 178, -150], [-92, 178, -150]] } });
}
