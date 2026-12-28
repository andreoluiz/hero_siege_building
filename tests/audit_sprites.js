const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const sb = { console, Math, Number, String, Array, Object, Map, Set, JSON, RegExp };
sb.window = sb;
sb.globalThis = sb;
vm.createContext(sb);

const scripts = [
  "data/classes_db.js", "data/skills_meta_db.js", "data/trees_db.js",
  "data/catalog_db.js", "data/item_weapon_details.js", "data/amulets_db.js",
  "data/rings_db.js", "data/potions_db.js", "data/items_db.js",
  "data/charms_db.js", "data/rare_charms_db.js", "data/rare_jewellery_db.js",
  "data/sprites_map.js", "data/runewords_db.js", "data/runeword_sprites.js",
  "data/keys_db.js", "data/codex_extra_db.js", "data/bosses_db.js",
  "data/items_atlas.js"
];
for (const s of scripts) {
  vm.runInContext(fs.readFileSync(path.join(root, s), "utf8"), sb, { filename: s });
}

const data = vm.runInContext(`({
  FULL_CATALOG: typeof FULL_CATALOG !== "undefined" ? FULL_CATALOG : [],
  EXTRA_AMULETS: typeof EXTRA_AMULETS !== "undefined" ? EXTRA_AMULETS : [],
  EXTRA_RINGS: typeof EXTRA_RINGS !== "undefined" ? EXTRA_RINGS : [],
  EXTRA_POTIONS: typeof EXTRA_POTIONS !== "undefined" ? EXTRA_POTIONS : [],
  CHARM_CATALOG_EXTRA: typeof CHARM_CATALOG_EXTRA !== "undefined" ? CHARM_CATALOG_EXTRA : [],
  HS_ITEMS_DB: typeof HS_ITEMS_DB !== "undefined" ? HS_ITEMS_DB : {},
  FULL_RELICS: typeof FULL_RELICS !== "undefined" ? FULL_RELICS : [],
  RUNEWORD_SPRITES: typeof RUNEWORD_SPRITES !== "undefined" ? RUNEWORD_SPRITES : {},
  FULL_KEYS: typeof FULL_KEYS !== "undefined" ? FULL_KEYS : [],
  BOSSES_DB: typeof BOSSES_DB !== "undefined" ? BOSSES_DB : [],
  ITEMS_ATLAS: typeof ITEMS_ATLAS !== "undefined" ? ITEMS_ATLAS : {},
  ITEM_SPRITES: typeof ITEM_SPRITES !== "undefined" ? ITEM_SPRITES : {},
  CHARM_SPRITES: typeof CHARM_SPRITES !== "undefined" ? CHARM_SPRITES : {}
})`, sb);

const atlas = data.ITEMS_ATLAS;
const localSprites = data.ITEM_SPRITES;
const charmSprites = data.CHARM_SPRITES;

function hasSprite(k, s) {
  if (typeof s === "string" && s.startsWith("sprite:")) return Boolean(atlas[s.slice(7)]);
  if (k && localSprites[k]) return fs.existsSync(path.join(root, localSprites[k]));
  const name = s || charmSprites[k];
  if (!name) return false;
  if (name.startsWith("assets/")) return fs.existsSync(path.join(root, name));
  return Boolean(atlas[name]);
}

function report(title, list, fn) {
  const missing = [];
  for (const item of list) {
    const res = fn(item);
    if (!res.ok) missing.push(res.label);
  }
  console.log(`${title}: ${list.length - missing.length}/${list.length} OK (${missing.length} missing)`);
  if (missing.length) console.log("  Sample missing:", missing.slice(0, 12));
}

report("FULL_CATALOG (non-runeword)", data.FULL_CATALOG.filter(x => x.r !== "runeword"), x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (r=${x.r}, s=${x.s})` }));
report("FULL_KEYS icons", data.FULL_KEYS, x => ({ ok: hasSprite(null, x.icon), label: `${x.name} (${x.icon})` }));
report("EXTRA_AMULETS", data.EXTRA_AMULETS, x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (s=${x.s})` }));
report("EXTRA_RINGS", data.EXTRA_RINGS, x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (s=${x.s})` }));
report("EXTRA_POTIONS", data.EXTRA_POTIONS, x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (s=${x.s})` }));
report("CHARM_CATALOG_EXTRA", data.CHARM_CATALOG_EXTRA, x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (charmMap=${charmSprites[x.k]})` }));
report("HS_ITEMS_DB Charms", Object.values(data.HS_ITEMS_DB).filter(x => x.metadata?.type === "Charm" && !x.hidden), x => ({ ok: hasSprite(x.metadata.tkey, null), label: `${x.metadata.tkey} (charmMap=${charmSprites[x.metadata.tkey]})` }));
report("FULL_RELICS", data.FULL_RELICS, x => ({ ok: hasSprite(x.k, x.s), label: `${x.k} (s=${x.s})` }));

const rwRunes = [];
for (const [rwk, arr] of Object.entries(data.RUNEWORD_SPRITES)) {
  for (const r of arr) rwRunes.push({ rwk, name: r.name, sprite: r.sprite });
}
report("RUNEWORD_SPRITES (runes)", rwRunes, x => ({ ok: hasSprite(null, x.sprite), label: `${x.rwk}:${x.name} (${x.sprite})` }));

report("FULL_KEYS icons", data.FULL_KEYS, x => ({ ok: x.icon ? fs.existsSync(path.join(root, x.icon)) : false, label: `${x.name} (${x.icon})` }));
const keyIngs = [];
for (const k of data.FULL_KEYS) {
  for (const c of (k.craftedFrom || [])) {
    for (const ing of (c.in || [])) keyIngs.push(ing);
  }
}
report("KEY_CRAFT_INGREDIENTS", keyIngs, x => ({ ok: hasSprite(null, x.s), label: `${x.name} (s=${x.s})` }));
report("BOSSES_DB portraits", data.BOSSES_DB, x => ({ ok: hasSprite(null, x.img), label: `${x.name} (img=${x.img})` }));
