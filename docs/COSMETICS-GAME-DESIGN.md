# Cosmetics and pets in the mod and on the website: design note

Status: design only, nothing implemented. It says how the items built by `docs/COSMETICS-PIPELINE.md` reach
players. Names in `code` are proposals unless they exist today (marked "exists").

## 1. What travels where

| Data | Source of truth | Copy |
|---|---|---|
| Catalogue: key, kind (cosmetic or pet), slot, en/fr names and texts, how it is earned, supporter or event flag, ability | Arffornia_Assets: the item's `meta` (`tools/pix/cosmetics/*.mjs`, `tools/pix/pets/*.mjs`), exported as `out/wardrobe/catalogue.json` (to add to the build) | website table `cosmetics`, seeded from that file; the mod reads ability parameters from its own data file of the same origin |
| Ownership: who owns which key, since when, from what | website table `cosmetic_entitlements` (user, key, source, granted_at), written only through the reward ledger | player attachment `COSMETICS.owned` in the mod |
| Loadout: what is equipped per slot | website column `users.cosmetic_loadout` (JSON: head, back, aura, pet) | player attachment `COSMETICS.equipped`, synced to tracking clients |
| Models, textures, animations | the mod jar (`assets/arffornia/geo/cosmetic/<key>.geo.json`...), copied from `out/wardrobe/<id>/geckolib/` | every client has the same jar through the launcher |

Keys are `arffornia:<kind>/<id>`, for example `arffornia:pet/capsule_pup`, `arffornia:head/tether_crown`.

## 2. Website

- **Tables**: `cosmetics` (catalogue above, `active` flag), `cosmetic_entitlements` (unique user + key), a
  `cosmetic_loadout` JSON column on `users`.
- **Granting**: a new reward entry type `cosmetic` in `App\Rewards\RewardCatalog`, `{"type": "cosmetic", "key":
  "arffornia:pet/capsule_pup"}`, used by achievements, crates, stage kits, events and the shop. Granting twice is a
  no-op. Every grant goes through the existing pending-reward flow (`PendingReward`, exists), so it is audited and
  shown on the profile.
- **Shop and economy** (Brian, 14h10): every cosmetic can be earned free to play, by farming points or by luck
  rewards; the shop sells the same points. Supporters get a few exclusives (role cosmetics, a kit, stylish pets),
  also given at events. The catalogue therefore carries `earn` (the free route) for every item and an optional
  `exclusive: supporter|event` flag.
- **Catalogue page**: a "Wardrobe" page on the site and in the launcher: every item with its turntable GIF and
  French text from the catalogue, owned ones first, the free route to get the others, the pet's ability in one
  line. The launcher and site already ship skinview3d; the owned-item preview on the player's own skin can reuse
  `tools/wardrobe/wardrobe3d.js` (same rig, same mounting) or attach the GeckoLib geometry to skinview3d's head and
  body bones.
- **API**: `GET /api/players/{uuid}/cosmetics` (owned + loadout, for the mod at login), `PUT
  /api/players/{uuid}/cosmetics/loadout` (from the launcher; server-to-server from the mod), both rejecting keys the
  player does not own.

## 3. Mod

### 3.1 Ownership and sync

- Attachment `COSMETICS` (`ModAttachments`, exists, gets one more entry): `{ owned: Set<key>, equipped: Map<slot,
  key> }`, serialised, `copyOnDeath`. Filled at login from the website, refreshed when a `cosmetic` reward is
  delivered (`RewardEntry` gets a `Cosmetic(String key)` record next to `Item`, `Permission`... which exist).
- Equipping: a wardrobe screen on a key (and the launcher page). Client sends `EquipCosmeticPayload(slot, key)`;
  the server checks ownership, rate-limits (4 per second), updates the attachment, writes the loadout to the
  website in the background, and broadcasts.
- Sync to others: only equipped keys travel. On start tracking a player, and on change, the server sends
  `CosmeticLoadoutPayload(entityId, head, back, aura, pet)` to every tracking client (NeoForge 21.1 attachments do
  not sync by themselves to other players; a custom payload is the reliable route).

### 3.2 Rendering

- **Worn items**: a `RenderLayer` added to both player renderers (wide and slim) in `EntityRenderersEvent.AddLayers`.
  For each equipped worn key it takes the anchor `ModelPart` (head or body), applies its pose (`translateAndRotate`),
  translates by minus the root pivot (24 px up for head and back, as the lint fixes it) and renders the GeckoLib
  model with a `GeoObjectRenderer` over a per-player `GeoAnimatable` (one instance per player and slot, cached by
  entity id, dropped when the player stops being tracked). Head items declaring `fit.helmet: hide` skip the helmet
  layer for that player.
- **Animations**: the `idle` loop always plays; one-shots (a capsule docking when the player uses the real
  elevator) are GeckoLib triggerable animations fired server-side.
- **Dangles**: bones listed in `meta.dangles` are set every frame in `setCustomAnimations` from a small simulation
  per player and dangle: the same pendulum as `tools/wardrobe/dangle.mjs` (fixed 60 Hz step, semi-implicit Euler,
  hard stops with restitution), driven by the anchor's acceleration computed from the player's interpolated
  position and body yaw. Same parameters, same behaviour as the lint proved.
- **Pets**: client-side followers (no server entity, decided in docs#34): one steering state per visible player
  with a pet, drawn in the level render stage. Walkers play `walk` with playback speed = actual speed /
  `gait.speed`, which keeps planted feet planted; fliers hold shoulder height. Distance 2 to 3 blocks behind,
  teleport past 16, sit after 10 s idle. The steering class gets plain Java unit tests on scripted owner paths.
- **Costs**: no worn item beyond 32 blocks, no pet beyond 24; client options "hide others' cosmetics" and
  "hide pets". Budgets per slot come from the lint.

### 3.3 Pet abilities

- **Server-side only.** The server knows each player's equipped pet from the attachment and applies its ability
  in a player tick handler; the client draws the pet but decides nothing.
- **Effects** (`speed`, `jump_boost`, `night_vision`, `water_breathing`, `haste`, `slow_falling`): a short
  `MobEffectInstance` (amplifier from the catalogue, capped at 0, 6 s, ambient, no particles, icon shown) refreshed
  every 5 s while the pet is equipped, so unequipping ends it within seconds and nothing persists.
- **Cooldown abilities** (`soft_landing`): `LivingFallEvent`; if the pet is equipped and the cooldown is over and
  the fall is within `maxBlocks`, cancel the damage and start the cooldown (`cooldownS`), stored in the
  attachment so relogging does not reset it. A small HUD pip shows the cooldown.
- **Magnet**: every `intervalS`, item entities within `radius` blocks that the player could pick up (not thrown
  by another player in the last 2 s, pickup delay over) get a velocity towards the player; never through blocks.
- **Caps**: the allowlist and its caps live in one data file shared with the lint (`tools/wardrobe/rules.json`
  `abilities`, copied into the mod at build time); the server re-checks them, so a wrong catalogue cannot ship a
  Speed II pet. A server config switch disables all pet abilities (events, PvP arenas).
- **Tests** (GameTests): equipping a pet without owning it is refused; the speed pet gives Speed I and it is gone
  6 s after unequipping; soft landing cancels one fall then respects the cooldown; the magnet does not pull items
  through a wall.

### 3.4 Emotes

Add Emotecraft (NeoForge 1.21.1, GPL-3.0) instead of building emotes; see `docs/COSMETICS-PIPELINE.md` section 1.
Our cosmetics fit check already includes the emote worst cases (arms up, arms back). Gameplay poses of our own
(the launch salute) can be playerAnimator clips later.

## 4. Order of work

1. Catalogue export from Arffornia_Assets; website tables, reward type, API.
2. Mod: attachment, payloads, the render layer for head and back items, in-game preview scene under xvfb.
3. Pets: follower and render, then abilities with their GameTests.
4. Wardrobe screen in game and in the launcher; the website catalogue page.
