# Arffornia wiki and site design benchmark

Six references fetched live on 2026-11-29, ranked by how much Arffornia should borrow from each; visual traits that text extraction cannot show are marked "not verified".

## 1. AE2 guide: https://guide.appliedenergistics.org/1.21.1/items-blocks-machines/inscriber

Why it is strong:
- Static site generated from the in-game GuideME book, so the web and in-game guide share one source.
- `img.game-scene` tags carry a PNG fallback plus `data-scene-src="...scene.gz"` with width, height, zoom, interactive flag and in-world/overlay annotation arrays, so a 3D scene loads over a still image.
- Every item reference is an `item-icon` plus `minecraft-tooltip` span whose `<template>` holds the item name with a `data-rarity` attribute, giving Minecraft-style hover tooltips coloured by rarity.
- Recipes render in a `minecraft-frame` with `ingredient-box`, `empty-ingredient-box` and `recipe-arrow`, sized by a CSS `--gui-scale` variable to keep pixel art crisp.
- Left sidebar tree grouped into Mechanics, Example Setups and Items/Blocks/Machines, with an icon on nearly every entry.
- URLs are pinned to a Minecraft version, with a `version-picker` labelled "Minecraft 1.21.1 [change]".
- GUI diagrams use lettered callouts A to D to explain slots.
- Search: only a `search-slot` element was seen in the markup, so how search behaves is not verified.

Steal this: one Markdown source rendered as both the web page and the in-game page, with 3D scenes that fall back to a PNG and tooltips coloured by rarity.

## 2. Minecraft Wiki: https://minecraft.wiki/w/Crafting_table

Why it is strong:
- Crafting UI is real markup, not an image: `mcui mcui-Crafting_Table pixel-image` with `mcui-input`, `mcui-arrow`, `mcui-output` and `invslot` cells.
- `invslot animated` cells cycle through tag alternatives such as any plank, with `animated-active` marking the frame on show.
- Hover tooltips styled like the game's, via `data-minetip-title`.
- "Crafting ingredient" usage table with Name, Ingredients, Crafting recipe and Notes columns.
- Infobox with block stats and a "View all renders" link to render variants.
- Per-version history split by edition, with a data history subsection.
- Has a light/dark theme hook, `theme-light` in the markup.

Steal this: HTML slot grids where tagged ingredients cycle, so any recipe can be rendered from data and is never a screenshot.

## 3. Factorio wiki: https://wiki.factorio.com/Assembling_machine_2

Why it is strong:
- Dense infobox: recipe strip showing ingredients, time and output, plus a "Total raw" breakdown into base resources.
- "Produced by" and "Ingredient of" icon rows sit in the infobox, so cross-links are one click away.
- "Required technology" shows the research icon, which is the closest analogue to Arffornia's stage gating.
- Stats per quality tier, energy use and drain, pollution, module slots, internal name and a link to the Lua API.
- History lists changes per version, each linked to its version page.
- The main page is an icon grid of every item grouped by item group, and the header shows the game version the wiki is based on.

Steal this: an infobox with "Total raw" and "Required technology", plus a main page that is an icon grid of all items.

## 4. Satisfactory wiki: https://satisfactory.wiki.gg/wiki/Constructor

Why it is strong:
- Recipe table columns: Recipe, Ingredients, Duration, Products, Unlocked by.
- Shows a per-minute rate under every ingredient and product, such as "30 / min".
- "Unlocked by" names the tier or milestone, with OR separators when there are several unlock paths and Alternate recipe tags.
- Building infobox: power use, overclockable flag, conveyor inputs and outputs, footprint area and class name.
- Overclock table mapping clock speed from 25 to 250 percent to MW.
- Footer navbox of every building by category, with 20px icons. Icons appear at four fixed sizes: 20, 32, 40 and 48px.
- Theme-aware footer badges. The dark wiki.gg skin itself is not verified because the curl fetch returned an empty body.

Steal this: rates per minute next to every recipe, with an "Unlocked by" column that maps directly to Arffornia stages and milestones.

## 5. Modrinth: https://modrinth.com/mod/create

Why it is strong:
- Project hero: icon, title, tagline and one main Download button, with downloads and followers counters next to them.
- Description, Changelog and Versions tabs, with compatibility listed as Minecraft versions, loaders and environment.
- Category chips, and a metadata sidebar with license, created and updated dates as relative time, creators and external links.
- Theme switch in a settings menu, with dark variants of the assets.
- Not verified: the visual traits, such as the dense card grid, the rounded panels and the single accent colour, could not be confirmed from the text capture.

Steal this: the hero layout with stat counters and chips, reused for the Arffornia home page, player profiles and shop items.

## 6. Oritech docs on moddedmc.wiki: https://moddedmc.wiki/en/project/oritech/latest/docs

Why it is strong:
- The same docs are readable in-game through the Oracle Index client mod, so one source has two front ends.
- Sidebar tree: Getting Started, Multiblocks, Addons, Particle Accelerator, Nuclear Reactors.
- `latest` in the URL path pins the docs version, and there are translations in more than ten languages.
- Points to EMI for recipes instead of duplicating them.
- Not verified: recipe rendering and how search works were not visible in the fetch.

Steal this: confirms that the web wiki and the in-game WebGUI should render one set of pages.

## Not picked and why

- wiki.createmod.net: clean VitePress-style docs with a sidebar, an "On this page" outline, prev/next links, an Appearance toggle and GitHub edit links, but it only covers ComputerCraft, with no recipes or ponders.
- create.fandom.com: returned HTTP 402 to automated fetches, so not verified, and Fandom ads hurt density anyway.
- Mekanism wiki at wiki.aidancbrady.com: has a 3x3 grid, a GUI screenshot with 13 numbered callouts and an icon navbox, but also TODO banners and ads.
- ftbwiki.org: per-mod navbox with 16px icons and a "You can craft it on" station row, but the recipes are static PNGs and the multiblock is described in text only.
- wiki.gtnewhorizons.com: good "Details" infobox and a tier table, but multiblocks are prose and recipes are deferred to NEI.
- hypixel.net: useful only for the server-site hero, with a copyable IP, a live player count and news cards; it is a XenForo forum skin and Dark mode is still Beta.
- factorio.com: not fetched, so its dark panels with orange buttons are not verified, though they are the closest orange-on-black reference if they hold.

## Visual traits worth borrowing

- Pixel-true slots: render item icons at integer multiples of 16 through a `--gui-scale` variable, using `image-rendering: pixelated` for sprites, as AE2 and the Minecraft Wiki do. Arffornia's 3D renders can be shown smoothly inside pixel-style slot frames.
- Density: Factorio and Satisfactory pack stats into one right-hand infobox and keep prose short. Use the same layout: 2 columns, with a 320px infobox.
- Fixed icon size ladder: 16 inline, 32 in lists, 48 in recipe slots, 64 or more in the hero, following Satisfactory's four-size ladder.
- Colour: black and near-black surfaces in two or three steps. Use orange only for the accent, links, the active nav item and the progress bar, as Modrinth does with its single accent, which is not verified. Colour item names by rarity, as AE2 does with `data-rarity`.
- Type: a clean sans for body text, with an optional pixel display font only for tooltips and item names, to keep the Minecraft feel without hurting readability.

## Arffornia wiki must-haves

1. P0: Recipe slot grid rendered from recipe data in HTML, covering crafting, Smelter and Create processing, with cycling for tag ingredients.
2. P0: Item hover tooltip on every item reference, with name coloured by rarity, mod, stage, and the recipe in the tooltip.
3. P0: Gating badge on every item and machine page showing "Unlocked at stage X / milestone Y" and linking into the progression graph, the Arffornia version of Factorio's "Required technology".
4. P0: "Made by" and "Used in" tables generated from recipe data, with icons and the machine for each recipe.
5. P0: One page source for the web wiki and the in-game WebGUI, using a compact layout and a version pinned to the pack release, like GuideME and Oracle Index.
6. P0: Search with item icons and fuzzy match over display names, opened from a keyboard shortcut, `/` or Ctrl+K, reusing the 3D renders that are already named by display name.
7. P0: Sidebar tree grouped by stage, then by category, with an icon on every entry.
8. P1: Smelter page with a multiblock layer viewer that steps through each Y layer and can switch to a rotatable 3D scene, falling back to the existing PNG render.
9. P1: Infobox for machines and items showing energy use, speed, footprint, stack size, internal ID and a "Total raw" breakdown.
10. P1: Rates per minute next to Smelter and machine recipes, plus a small chain calculator for target output per minute.
11. P1: Dark orange-and-black theme as the default, with a light option, and per-page history tied to pack versions.
12. P1: Main page icon grid of every item grouped by stage, as Factorio does it.
