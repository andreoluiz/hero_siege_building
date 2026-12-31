// ==================== HERO SIEGE BUILDING (PoB Desktop App) ====================
(function () {
  const RUNEWORD_BASE_SLOTS = {
    "Body Armor": "body", Helmet: "helm", Shield: "offhand", Boots: "boots",
    Axe: "weapon", Book: "weapon", Bow: "weapon", Cane: "weapon",
    Chainsaw: "weapon", Claw: "weapon", Dagger: "weapon", Flask: "weapon",
    Gun: "weapon", Mace: "weapon", Polearm: "weapon", Spellblade: "weapon",
    Staff: "weapon", Sword: "weapon", Throwing: "weapon", Wand: "weapon"
  };
  const EQUIPMENT_CATALOG = FULL_CATALOG.filter(item => item.r !== "runeword")
    .concat(FULL_AMULETS, FULL_RINGS, FULL_POTIONS, FULL_RUNEWORDS.map(runeword => {
      const previous = FULL_CATALOG.find(item => item.r === "runeword" && item.k === runeword.id);
      return {
        ...previous,
        k: runeword.id,
        n: `${runeword.name} (Runeword)`,
        r: "runeword",
        lvl: runeword.lvl,
        tier: `${runeword.sockets}s`,
        st: BOOT_RUNEWORD_STATS[runeword.id] || (previous?.st?.length ? previous.st : runeword.st),
        slots: [...new Set(runeword.bases.map(base => RUNEWORD_BASE_SLOTS[base]).filter(Boolean))]
      };
    }));
  const SAVE_KEY = "hs_building_state_v1";
  const LIBRARY_KEY = "hs_building_library_v1";
  const SEEDED_KEY = "hs_building_seeded_v1";
  const ATTRIBUTE_BUDGET = 400;
  const ATTRIBUTES = ["strength", "dexterity", "intelligence", "vitality", "energy"];
  const BUFF_STATS = {
    "damage": "combat_damage_percent",
    "attack damage": "attack_dmg_percent",
    "attack rating": "attack_rating_percent",
    "attack speed": "attack_speed_percent",
    "cast speed": "faster_cast_rate_percent",
    "faster cast rate": "faster_cast_rate_percent",
    "movement speed": "movement_speed_percent",
    "physical damage reduction": "reduced_physical_dmg_taken_percent",
    "damage reduction": "reduced_all_dmg_taken_percent",
    "magic damage reduction": "reduced_magic_dmg_taken_percent",
    "all resistances": "all_resist_percent",
    "defense": "defense_percent",
    "life": "life_percent",
    "mana": "mana_percent",
    "magic skill damage": "magic_skill_dmg_percent",
    "arcane skill damage": "arcane_skill_dmg_percent",
    "arcane damage": "arcane_skill_dmg_percent",
    "fire skill damage": "fire_skill_dmg_percent",
    "fire damage": "fire_skill_dmg_percent",
    "cold skill damage": "cold_skill_dmg_percent",
    "cold damage": "cold_skill_dmg_percent",
    "lightning skill damage": "lightning_skill_dmg_percent",
    "lightning damage": "lightning_skill_dmg_percent",
    "poison skill damage": "poison_skill_dmg_percent",
    "poison damage": "poison_skill_dmg_percent",
    "critical strike chance": "critical_strike_chance_percent",
    "critical strike damage": "critical_strike_dmg_percent",
    "spell critical chance": "spell_crit_chance_percent",
    "spell critical damage": "spell_crit_dmg_percent",
    "increased orbiting skill damage": "orbiting_skill_dmg_percent",
    "increased orbital spell damage": "orbital_spell_dmg_percent",
    "life replenish": "life_replenish_percent",
    "life replenish by": "life_replenish_percent",
    "mana replenish": "mana_replenish_percent",
    "life steal": "life_steal_percent",
    "magic find": "magic_find_percent",
    "reduction": "reduced_physical_dmg_taken_percent"
  };
  const BUFF_FLAT_STATS = {
    "fire damage": "fire_skill_dmg_flat",
    "lightning damage": "lightning_skill_dmg_flat",
    "arcane damage": "arcane_skill_dmg_flat",
    "cold damage": "cold_skill_dmg_flat",
    "physical damage": "additive_physical_dmg_flat",
    "energy": "energy_flat",
    "arcane break": "enemy_arcane_resist_percent",
    "gold amount": "extra_gold_from_kills_percent"
  };
  const POTION_BUFF_STATS = {
    ...BUFF_STATS,
    "attack damage": "attack_dmg_percent",
    "attack rating": "attack_rating_percent",
    "critical strike damage": "critical_strike_dmg_percent",
    "defense": "defense_percent",
    "magic skill damage": "magic_skill_dmg_percent",
    "magic find": "magic_find_percent",
    "gold amount": "extra_gold_from_kills_percent",
    "all resistances": "all_resist_percent",
    "damage to burning targets increased by": "extra_dmg_to_burning_percent",
    "strength increased by": "strength_flat",
    "vitality increased by": "vitality_flat",
    "all skills increased by": "all_skills_flat"
  };

  const PASSIVE_PCT_STATS = {
    "all resistances": "all_resist_percent",
    "arcane break": "enemy_arcane_resist_percent",
    "cold break": "enemy_cold_resist_percent",
    "armor break": "target_defense_ignored_percent",
    "attack damage": "attack_dmg_percent",
    "attack rating": "attack_rating_percent",
    "attack speed": "attack_speed_percent",
    "critical strike chance": "critical_strike_chance_percent",
    "critical strike damage": "critical_strike_dmg_percent",
    "damage": "combat_damage_percent",
    "damage reduction": "reduced_all_dmg_taken_percent",
    "defense": "defense_percent",
    "dodge chance": "dodge_chance_percent",
    "faster cast rate": "faster_cast_rate_percent",
    "skill haste": "cooldown_recovery_percent",
    "burning damage": "ailment_damage_percent",
    "bleeding damage": "ailment_damage_percent",
    "poisoned damage": "ailment_damage_percent",
    "reduction": "reduced_physical_dmg_taken_percent",
    "life": "life_percent",
    "life replenish": "life_replenish_percent",
    "life steal": "life_stolen_per_hit_percent",
    "magic find": "magic_find_percent",
    "magic skill damage": "magic_skill_dmg_percent",
    "mana": "mana_percent",
    "mana replenish": "mana_replenish_percent",
    "mana steal": "mana_stolen_per_hit_percent",
    "movement speed": "movement_speed_percent",
    "physical damage reduction": "reduced_physical_dmg_taken_percent",
    "arcane damage": "arcane_skill_dmg_percent",
    "arcane skill damage": "arcane_skill_dmg_percent",
    "cold damage": "cold_skill_dmg_percent",
    "cold skill damage": "cold_skill_dmg_percent",
    "fire damage": "fire_skill_dmg_percent",
    "fire skill damage": "fire_skill_dmg_percent",
    "lightning damage": "lightning_skill_dmg_percent",
    "lightning skill damage": "lightning_skill_dmg_percent",
    "poison damage": "poison_skill_dmg_percent",
    "poison skill damage": "poison_skill_dmg_percent"
  };
  const PASSIVE_FLAT_STATS = {
    "attack rating": "attack_rating_flat",
    "damage": "additive_physical_dmg_flat",
    "physical damage": "additive_physical_dmg_flat",
    "energy": "energy_flat",
    "vitality increased by": "vitality_flat",
    "faster cast rate": "faster_cast_rate_percent",
    "life": "life_flat",
    "mana": "mana_flat",
    "mana replenish": "mana_per_second_flat",
    "arcane damage": "arcane_skill_dmg_flat",
    "cold damage": "cold_skill_dmg_flat",
    "fire damage": "fire_skill_dmg_flat",
    "lightning damage": "lightning_skill_dmg_flat",
    "poison damage": "poison_skill_dmg_flat",
    "all skills": "all_skills_flat",
    "all skills increased by": "all_skills_flat",
    "arcane break": "enemy_arcane_resist_percent",
    "armor increased by": "armor_flat",
    "gold amount": "extra_gold_from_kills_percent",
    "life after kill": "life_after_kill_flat",
    "mana after kill": "mana_after_kill_flat",
    "strength increased by": "strength_flat"
  };

  const SLOT_KEYS = [
    ["weapon", "WEAPON"], ["offhand", "OFF-HAND"], ["helm", "HELM"],
    ["body", "BODY ARMOR"], ["gloves", "GLOVES"], ["boots", "BOOTS"],
    ["belt", "BELT"], ["amulet", "AMULET"], ["ring1", "RING I"], ["ring2", "RING II"]
  ];

  const SLOT_POS = {
    helm:    { x: 42.7, y: 14.3, w: 13.0, h: 17.5 },
    amulet:  { x: 55.8, y: 11.4, w: 6.8,  h: 9.6 },
    weapon:  { x: 22.9, y: 41.4, w: 19.4, h: 34.0 },
    body:    { x: 42.7, y: 42.8, w: 13.0, h: 26.5 },
    offhand: { x: 62.7, y: 41.4, w: 19.4, h: 34.0 },
    ring1:   { x: 29.3, y: 66.0, w: 6.8,  h: 9.5 },
    belt:    { x: 42.7, y: 66.0, w: 13.0, h: 9.5 },
    ring2:   { x: 56.1, y: 66.0, w: 6.8,  h: 9.5 },
    gloves:  { x: 19.6, y: 81.5, w: 13.0, h: 17.5 },
    boots:   { x: 65.8, y: 81.5, w: 13.0, h: 17.5 }
  };

  const RELIC_POS = [
    { x: 8.2, y: 24.0, w: 6.4, h: 9.5 },
    { x: 8.2, y: 36.2, w: 6.4, h: 9.5 },
    { x: 8.2, y: 48.5, w: 6.4, h: 9.5 },
    { x: 8.2, y: 60.8, w: 6.4, h: 9.5 },
    { x: 8.2, y: 73.0, w: 6.4, h: 9.5 }
  ];

  const POTION_POS = [
    { x: 31.6, y: 82.0, w: 6.3, h: 16.5 },
    { x: 39.0, y: 82.0, w: 6.3, h: 16.5 },
    { x: 46.4, y: 82.0, w: 6.3, h: 16.5 },
    { x: 53.8, y: 82.0, w: 6.3, h: 16.5 }
  ];

  const CHARM_SLOTS = [
    { col: 0, row: 0, cw: 2, ch: 2 },
    { col: 2, row: 0, cw: 1, ch: 2 },
    { col: 2, row: 2, cw: 1, ch: 1 },
    { col: 0, row: 4, cw: 1, ch: 2 },
    { col: 1, row: 4, cw: 1, ch: 1 },
    { col: 2, row: 4, cw: 1, ch: 2 },
    { col: 0, row: 8, cw: 1, ch: 3 }
  ];
  const CHARM_GRID = { x0: 79.6, y0: 0.7, cellW: 6.55, cellH: 8.9 };
  const CHARM_CELLS = [...CHARM_SLOTS];
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 3; col++) {
      if ((row === 3 || row === 7) && col !== 1) continue;
      if (!CHARM_CELLS.some(cell => cell.col === col && cell.row === row)) {
        CHARM_CELLS.push({ col, row, cw: 1, ch: 1 });
      }
    }
  }

  const CHARM_CELL_MASK = CHARM_CELLS.reduce((mask, cell) => mask | (1n << BigInt(cell.row * 3 + cell.col)), 0n);

  function charmSize(item, index) {
    const meta = HS_ITEMS_DB[item.k]?.metadata;
    const legacy = CHARM_CELLS[index];
    return { cw: item.width || meta?.Width || legacy.cw, ch: item.height || meta?.Height || legacy.ch };
  }

  function charmMask(cell, { cw, ch }) {
    if (cell.col + cw > 3 || cell.row + ch > 11) return 0n;
    let mask = 0n;
    for (let y = cell.row; y < cell.row + ch; y++) {
      for (let x = cell.col; x < cell.col + cw; x++) mask |= 1n << BigInt(y * 3 + x);
    }
    return (mask & CHARM_CELL_MASK) === mask ? mask : 0n;
  }

  function findCharmPlacement(key, entry, occupied) {
    const clicked = CHARM_CELLS[Number(key.split(":")[1])];
    const size = { cw: entry.width, ch: entry.height };
    const clickedMask = charmMask(clicked, { cw: 1, ch: 1 });
    if (!clickedMask) return null;

    // Prefer the clicked cell as the anchor when possible. Otherwise shift
    // the anchor up and left until the charm fits while covering that cell.
    for (let row = clicked.row; row >= Math.max(0, clicked.row - size.ch + 1); row--) {
      for (let col = clicked.col; col >= Math.max(0, clicked.col - size.cw + 1); col--) {
        const index = CHARM_CELLS.findIndex(cell => cell.row === row && cell.col === col);
        if (index < 0) continue;
        const mask = charmMask(CHARM_CELLS[index], size);
        if ((mask & clickedMask) && !(mask & occupied)) return `charm:${index}`;
      }
    }
    return null;
  }

  function equippedCharms() {
    return CHARM_CELLS.flatMap((cell, index) => {
      const key = `charm:${index}`;
      const item = state.gear[key];
      if (!item) return [];
      const size = charmSize(item, index);
      return [{ key, index, item, size, mask: charmMask(cell, size) }];
    });
  }

  function organizeCharms() {
    const charms = equippedCharms().sort((a, b) => b.size.cw * b.size.ch - a.size.cw * a.size.ch);
    if (!charms.length) return false;
    const occupied = charms.reduce((mask, charm) => mask | charm.mask, 0n);
    const rectangles = [];
    for (const cell of CHARM_CELLS) {
      for (let cw = 1; cw <= 3 - cell.col; cw++) {
        for (let ch = 1; ch <= 11 - cell.row; ch++) {
          const mask = charmMask(cell, { cw, ch });
          if (mask) rectangles.push({ mask, area: cw * ch });
        }
      }
    }
    rectangles.sort((a, b) => b.area - a.area);
    const currentArea = rectangles.find(rect => !(rect.mask & occupied))?.area || 0;
    const availableArea = CHARM_CELLS.length - charms.reduce((sum, charm) => sum + charm.size.cw * charm.size.ch, 0);
    const placements = charms.map(charm => CHARM_CELLS.map((cell, index) => ({
      index, mask: charmMask(cell, charm.size)
    })).filter(place => place.mask));
    const chosen = [];
    let attempts = 50000;
    function fit(depth, mask) {
      if (depth === charms.length) return true;
      if (--attempts <= 0) return false;
      for (const place of placements[depth]) {
        if (place.mask & mask) continue;
        chosen[depth] = place.index;
        if (fit(depth + 1, mask | place.mask)) return true;
        if (attempts <= 0) return false;
      }
      return false;
    }
    for (const rect of rectangles) {
      if (rect.area > availableArea) continue;
      if (rect.area <= currentArea || attempts <= 0) break;
      if (!fit(0, rect.mask)) continue;
      const fields = ["gear", "rolls", "stars", "sockets"];
      const snapshots = charms.map(charm => fields.map(field => state[field][charm.key]));
      for (const charm of charms) for (const field of fields) delete state[field][charm.key];
      charms.forEach((charm, index) => {
        const key = `charm:${chosen[index]}`;
        fields.forEach((field, i) => {
          if (snapshots[index][i] !== undefined) state[field][key] = snapshots[index][i];
        });
        state.gear[key] = { ...charm.item, width: charm.size.cw, height: charm.size.ch };
      });
      const inspected = charms.findIndex(charm => charm.key === inspectedKey);
      if (inspected !== -1) inspectedKey = `charm:${chosen[inspected]}`;
      return true;
    }
    return false;
  }


  // ==================== I18N & PREFERENCES HELPER ====================
  const T = (key, vars) => (window.HS_I18N ? window.HS_I18N.t(key, vars) : key);

  // ==================== STATE & BUILD LIBRARY ====================
  // Conjuntos de equipamento: guardam peças, rolls, estrelas, sockets e augments.
  // Classe, skills, subskills e árvores (Incarnation/Ether) são compartilhadas na build!
  const SETUP_KEYS = [
    "gear", "rolls", "stars", "starMods", "socketCounts", "sockets", "augments", "augment", "augmentLevel"
  ];

  function createDefaultEncounterProfiles(cfg = {}, diffPenalty = -50, skillHits = {}) {
    const baseCfg = {
      activeBuffs: Object.assign({}, cfg.activeBuffs || {}),
      enemyBleeding: Boolean(cfg.enemyBleeding),
      enemyStunned: Boolean(cfg.enemyStunned),
      enemyFrozen: Boolean(cfg.enemyFrozen),
      enemyFrostbitten: Boolean(cfg.enemyFrostbitten),
      enemyPoisoned: Boolean(cfg.enemyPoisoned),
      enemyBurning: Boolean(cfg.enemyBurning),
      enemyShadowburned: Boolean(cfg.enemyShadowburned),
      enemyStasis: Boolean(cfg.enemyStasis),
      enemyArmorBreak: Boolean(cfg.enemyArmorBreak),
      crushingBlowStacks: Number.isFinite(Number(cfg.crushingBlowStacks)) ? Number(cfg.crushingBlowStacks) : 5
    };
    return [
      { id: "enc_farm", name: "Farm", diffPenalty, enemyType: "normal", enemyOverrides: {}, ...baseCfg, skillHits: Object.assign({}, skillHits) },
      { id: "enc_boss", name: "Chefe", diffPenalty, enemyType: "boss", enemyOverrides: {}, ...baseCfg, skillHits: Object.assign({}, skillHits) },
      { id: "enc_uber", name: "Uber", diffPenalty: -75, enemyType: "uber", enemyOverrides: {}, ...baseCfg, skillHits: Object.assign({}, skillHits) }
    ];
  }

  function extractSetupData(src) {
    const out = {};
    for (const k of SETUP_KEYS) {
      out[k] = src[k] === undefined ? undefined : JSON.parse(JSON.stringify(src[k]));
    }
    return out;
  }

  function applySetupData(target, data) {
    for (const k of SETUP_KEYS) {
      target[k] = data[k] === undefined ? undefined : JSON.parse(JSON.stringify(data[k]));
    }
  }

  function syncActiveSetupSnapshot() {
    if (!Array.isArray(state?.setups) || !state.setups.length) return;
    const active = state.setups.find(s => s.id === state.activeSetupId) || state.setups[0];
    state.activeSetupId = active.id;
    active.data = extractSetupData(state);
  }

  let buildsLibrary = loadLibrary();
  let currentBuildId = null;
  let selectedHomeId = null;
  let state = defaultState();
  let activeView = "view-tree";
  let treeMode = "incarnation"; // "incarnation" | "ether"
  let calcsMode = "pob"; // "pob" | "sheet"
  let activeCodexTab = "cx-rw";
  let inspectedKey = "slot:weapon";

  function defaultState() {
    const firstClass = (typeof ALL_CLASSES !== "undefined" && ALL_CLASSES[0]) ? ALL_CLASSES[0].id : "class_0_viking";
    const base = {
      name: "Unnamed build",
      classId: firstClass,
      level: 100,
      diffPenalty: -50,
      mainSkillKey: "",
      skillHits: {}, // { [skillId]: number }
      attributes: {},
      config: {
        enemyType: "boss",
        enemyOverrides: {},
        activeBuffs: {},
        enemyFrostbitten: false,
        enemyBleeding: false,
        enemyStunned: false,
        enemyFrozen: false,
        enemyPoisoned: false,
        enemyBurning: false,
        enemyShadowburned: false,
        enemyStasis: false,
        enemyArmorBreak: false,
        crushingBlowStacks: 5
      },
      skills: {}, // { skillId: pts }
      subskills: {}, // { "skillId:subIdx": pts }
      incarnation: [],
      ether: [],
      treeSockets: {}, // { [incarnationNodeId]: gemKey }
      notes: "",
      gear: {}, // { "slot:weapon": itemObj, "relic:0": ..., "charm:0": ... }
      rolls: {}, // { "slot:weapon": { statIdx: val } }
      stars: {}, // legado (mantido p/ compatibilidade)
      starMods: {}, // { "slot:weapon": [{ modId, value }, ...] } — Satanic Crystal Modifiers reais
      socketCounts: {}, // { "slot:weapon": count } — ajustável entre min..max do item
      sockets: {}, // { "slot:weapon": ["gem_t5_ruby", ...] }
      augments: {}, // { "slot:weapon": { augment, level } }
      augment: null,
      augmentLevel: 7
    };
    base.activeEncounterId = "enc_boss";
    base.encounterProfiles = createDefaultEncounterProfiles(base.config, base.diffPenalty, base.skillHits);
    base.activeSetupId = "setup_1";
    base.setups = [{ id: "setup_1", name: "Atual", data: extractSetupData(base) }];
    return base;
  }

  function hydrateSetupFields(raw) {
    const def = defaultState();
    const merged = Object.assign({}, def, raw || {});
    merged.skillHits = Object.assign({}, raw?.skillHits || {});
    merged.treeSockets = Object.assign({}, raw?.treeSockets || {});
    merged.starMods = Object.assign({}, raw?.starMods || {});
    merged.socketCounts = Object.assign({}, raw?.socketCounts || {});
    merged.augments = Object.assign({}, raw?.augments || {});
    if (raw?.augment && !Object.keys(merged.augments).length) {
      merged.augments["slot:weapon"] = { augment: raw.augment, level: Math.max(1, Math.min(7, Number(raw.augmentLevel) || 7)) };
    }
    const boots = merged.gear?.["slot:boots"];
    if (boots?.rarity === "runeword" && !boots.st?.length && BOOT_RUNEWORD_STATS[boots.k]) {
      merged.gear = { ...merged.gear, "slot:boots": { ...boots, st: BOOT_RUNEWORD_STATS[boots.k] } };
    }
    merged.config = Object.assign({}, def.config, raw?.config || {});
    merged.config.enemyOverrides = Object.assign({}, raw?.config?.enemyOverrides || {});
    if (raw?.config?.enemyFrostbitten === undefined) merged.config.enemyFrostbitten = !!raw?.config?.enemyFrozen;
    if (raw?.config?.activeBuffs === undefined && raw?.config?.unholyForm) merged.config.activeBuffs = { "skill:unholyForm": true };
    if (merged.config.crushingBlowStacks === undefined) merged.config.crushingBlowStacks = 5;
    const previous = merged.level >= 90 ? { strength: 400 } : merged.level >= 40
      ? { strength: 200, vitality: 200 } : { strength: 55, vitality: 25 };
    const source = raw?.attributes || previous;
    let remaining = ATTRIBUTE_BUDGET;
    merged.attributes = Object.fromEntries(ATTRIBUTES.map(attr => {
      const value = Math.max(0, Math.min(remaining, Math.floor(Number(source[attr]) || 0)));
      remaining -= value;
      return [attr, value];
    }));
    return merged;
  }

  function hydrateState(raw) {
    const def = defaultState();
    if (!raw || !raw.classId) return def;
    const merged = hydrateSetupFields(raw);
    if (Array.isArray(raw.encounterProfiles) && raw.encounterProfiles.length) {
      merged.encounterProfiles = JSON.parse(JSON.stringify(raw.encounterProfiles));
      merged.activeEncounterId = merged.encounterProfiles.some(p => p.id === raw.activeEncounterId)
        ? raw.activeEncounterId
        : merged.encounterProfiles[0].id;
    } else {
      merged.encounterProfiles = createDefaultEncounterProfiles(merged.config, merged.diffPenalty, merged.skillHits);
      const match = merged.encounterProfiles.find(p => p.enemyType === merged.config.enemyType) || merged.encounterProfiles[1];
      merged.activeEncounterId = match.id;
    }
    if (Array.isArray(raw.setups) && raw.setups.length) {
      merged.setups = raw.setups.map((s, idx) => ({
        id: s?.id || `setup_${idx + 1}`,
        name: (s?.name || `Conjunto ${idx + 1}`).trim() || `Conjunto ${idx + 1}`,
        data: extractSetupData(hydrateSetupFields(s?.data || raw))
      }));
      const active = merged.setups.find(s => s.id === raw.activeSetupId) || merged.setups[0];
      merged.activeSetupId = active.id;
      applySetupData(merged, active.data);
    } else {
      merged.activeSetupId = "setup_1";
      merged.setups = [{ id: "setup_1", name: "Atual", data: extractSetupData(merged) }];
    }
    return merged;
  }

  function buildGearFromBlueprint(setupBp) {
    const gear = {};
    const equipByKey = new Map(EQUIPMENT_CATALOG.map(e => [e.k, e]));
    const relicByKey = new Map((typeof FULL_RELICS !== "undefined" ? FULL_RELICS : []).map(r => [r.k, r]));
    const spriteOf = key => (typeof ITEM_SPRITES !== "undefined" && ITEM_SPRITES[key]) || null;

    for (const [slot, itemKey] of Object.entries(setupBp.slots || {})) {
      const entry = equipByKey.get(itemKey);
      if (!entry) continue;
      gear[`slot:${slot}`] = {
        k: entry.k, name: entry.n, rarity: entry.r || "satanic",
        tier: entry.tier || "", lvl: entry.lvl || null, drop: entry.drop || "",
        s: entry.s || null, sprite: spriteOf(entry.k), st: entry.st || []
      };
    }

    (setupBp.potions || []).forEach((itemKey, idx) => {
      const entry = equipByKey.get(itemKey);
      if (!entry) return;
      gear[`potion:${idx}`] = {
        k: entry.k, name: entry.n, rarity: entry.r || "satanic",
        tier: entry.tier || "", lvl: entry.lvl || null, drop: entry.drop || "",
        s: entry.s || null, sprite: spriteOf(entry.k), st: entry.st || []
      };
    });

    (setupBp.relics || []).forEach((itemKey, idx) => {
      const entry = relicByKey.get(itemKey);
      if (!entry) return;
      const stats = [];
      if (entry.tn) stats.push(`${entry.tn}: ${entry.td || ""}`.trim());
      if (entry.ln) stats.push(...entry.ln);
      gear[`relic:${idx}`] = {
        k: entry.k, name: entry.n, rarity: "satanic",
        s: entry.s || null, sprite: spriteOf(entry.k), stats, st: []
      };
    });

    for (const ch of (setupBp.charms || [])) {
      const dbEntry = typeof HS_ITEMS_DB !== "undefined" ? HS_ITEMS_DB[ch.key] : null;
      if (!dbEntry?.metadata) continue;
      const m = dbEntry.metadata;
      const cellIdx = CHARM_CELLS.findIndex(c => c.col === ch.col && c.row === ch.row);
      if (cellIdx < 0) continue;
      gear[`charm:${cellIdx}`] = {
        k: m.tkey || ch.key,
        name: m.name,
        rarity: m.rarity === "Satanic Set" ? "set" : (m.rarity || "satanic").toLowerCase(),
        tier: m.tier || "",
        lvl: m.lvlreq || null,
        sprite: spriteOf(m.tkey || ch.key),
        st: dbEntry.stats || [],
        width: m.Width || 1,
        height: m.Height || 1
      };
    }
    return gear;
  }

  function materializeStarterBuild(bp) {
    const setups = (bp.setups || []).map(s => ({
      id: s.id,
      name: s.name,
      data: {
        gear: buildGearFromBlueprint(s),
        rolls: {},
        stars: {},
        sockets: {},
        augments: {},
        augment: null,
        augmentLevel: 7
      }
    }));
    const activeSetup = setups.find(s => s.id === bp.activeSetupId) || setups[0];
    const raw = {
      name: bp.name,
      classId: bp.classId,
      level: bp.level ?? 100,
      diffPenalty: bp.diffPenalty ?? -50,
      mainSkillKey: bp.mainSkillKey || "",
      attributes: bp.attributes || {},
      config: bp.config || {},
      skills: bp.skills || {},
      subskills: bp.subskills || {},
      incarnation: bp.incarnation || [],
      ether: bp.ether || [],
      gear: activeSetup ? activeSetup.data.gear : {},
      activeSetupId: activeSetup ? activeSetup.id : "setup_1",
      setups
    };
    return {
      id: bp.id,
      name: bp.name,
      updatedAt: Date.now(),
      data: hydrateState(raw)
    };
  }

  function seedStarterBuilds(list) {
    if (typeof STARTER_BUILD_BLUEPRINTS === "undefined" || !Array.isArray(STARTER_BUILD_BLUEPRINTS)) {
      return list;
    }
    let seededIds = [];
    try {
      const raw = JSON.parse(localStorage.getItem(SEEDED_KEY) || "[]");
      if (Array.isArray(raw)) seededIds = raw;
    } catch {}
    const seededSet = new Set(seededIds);
    let changed = false;
    for (const bp of STARTER_BUILD_BLUEPRINTS) {
      const existing = list.find(b => b.id === bp.id);
      if (existing) {
        const hasSkills = Object.keys(existing.data?.skills || {}).length > 0;
        const hasInc = (existing.data?.incarnation || []).length > 0;
        if (!hasSkills && !hasInc) {
          const fresh = materializeStarterBuild(bp);
          existing.data = fresh.data;
          existing.updatedAt = Date.now();
          changed = true;
        }
        seededSet.add(bp.id);
        continue;
      }
      if (seededSet.has(bp.id)) continue;
      list.push(materializeStarterBuild(bp));
      changed = true;
      seededSet.add(bp.id);
    }
    if (changed || seededSet.size !== seededIds.length) {
      try {
        localStorage.setItem(SEEDED_KEY, JSON.stringify([...seededSet]));
        if (changed) localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
      } catch {}
    }
    return list;
  }

  function loadLibrary() {
    let list = [];
    try {
      const raw = localStorage.getItem(LIBRARY_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) list = arr;
      }
    } catch {}
    // Migrar build antiga de v1.0–v1.2 se o usuário já tinha editado algo
    if (!list.length) {
      try {
        const legacy = JSON.parse(localStorage.getItem(SAVE_KEY));
        if (legacy && legacy.classId) {
          const hasWork = Object.keys(legacy.gear || {}).length > 0 || Object.keys(legacy.skills || {}).length > 0;
          if (hasWork) {
            list = [{
              id: "b_" + Date.now(),
              name: legacy.name || "Imported Build",
              updatedAt: Date.now(),
              data: hydrateState(legacy)
            }];
            localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
          }
        }
      } catch {}
    }
    return seedStarterBuilds(list);
  }

  function debounce(fn, waitMs = 140) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), waitMs);
    };
  }

  function persistLibrary() {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(buildsLibrary));
  }

  let saveTimer = null;
  function flushSaveState() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    syncActiveSetupSnapshot();
    syncActiveEncounterSnapshot();
    if (!currentBuildId) return;
    const idx = buildsLibrary.findIndex(b => b.id === currentBuildId);
    if (idx !== -1) {
      buildsLibrary[idx].name = state.name || "Unnamed build";
      buildsLibrary[idx].updatedAt = Date.now();
      buildsLibrary[idx].data = JSON.parse(JSON.stringify(state));
      persistLibrary();
    }
  }

  function saveState() {
    syncActiveSetupSnapshot();
    if (!currentBuildId) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSaveState, 250);
  }
  window.addEventListener("beforeunload", flushSaveState);

  // ==================== HELPERS (100% OFFLINE LOCAL GAME ATLAS) ====================
  const itemsAtlasImg = new Image();
  let itemsAtlasReady = false;
  const spriteDataUrlCache = new Map();
  itemsAtlasImg.onload = () => {
    itemsAtlasReady = true;
    if (editorScreen.classList.contains("active")) {
      if (activeView === "view-tree") drawTreeNow();
      if (activeView === "view-items") renderItemsView();
      if (activeView === "view-codex") renderCodexView();
      if (pickerModal?.classList.contains("open")) {
        renderPickerList();
        renderPickerPreview();
      }
      if (socketModal?.classList.contains("open")) {
        renderSocketPickerGrid();
      }
    }
  };
  itemsAtlasImg.src = "assets/atlases/atlas_items.webp";

  const catalogSpriteByKey = new Map();
  if (typeof EQUIPMENT_CATALOG !== "undefined") {
    for (const c of EQUIPMENT_CATALOG) if (c.k && c.s) catalogSpriteByKey.set(c.k, c.s);
  }
  if (typeof FULL_RELICS !== "undefined") {
    for (const r of FULL_RELICS) if (r.k && r.s) catalogSpriteByKey.set(r.k, r.s);
  }

  function resolveItemSprite(it) {
    if (!it) return null;
    if (typeof it.sprite === "string" && (it.sprite.startsWith("assets/") || it.sprite.startsWith("data:"))) {
      return it.sprite;
    }
    return getSpriteUrl(it.k, it.s || catalogSpriteByKey.get(it.k));
  }

  function sliceAtlasSprite(spriteName) {
    if (!spriteName) return null;
    if (spriteDataUrlCache.has(spriteName)) return spriteDataUrlCache.get(spriteName);
    const rect = typeof window.ITEMS_ATLAS !== "undefined" ? window.ITEMS_ATLAS[spriteName] : null;
    if (!rect || !itemsAtlasReady) return null;
    const [sx, sy, sw, sh] = rect;
    const c = document.createElement("canvas");
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(itemsAtlasImg, sx, sy, sw, sh, 0, 0, sw, sh);
    const url = c.toDataURL("image/png");
    spriteDataUrlCache.set(spriteName, url);
    return url;
  }

  function getSpriteUrl(k, s) {
    if (typeof s === "string" && s.startsWith("sprite:")) {
      return sliceAtlasSprite(s.slice(7));
    }
    if (k && typeof ITEM_SPRITES !== "undefined" && ITEM_SPRITES[k]) return ITEM_SPRITES[k];
    const sprite = s || (typeof CHARM_SPRITES !== "undefined" ? CHARM_SPRITES[k] : null);
    if (!sprite) return null;
    if (sprite.startsWith("assets/") || sprite.startsWith("data:")) return sprite;
    return sliceAtlasSprite(sprite);
  }

  function runeGridCols(runesCount, bases = []) {
    if (runesCount <= 1) return 1;
    const isLineWeapon = bases.length > 0 && bases.every(b => /^(Sword|Dagger|Wand|Cane|Staff|Polearm|Mace|Axe|Flail|Throwing|Book|Flask)$/i.test(b));
    if (runesCount === 2) return isLineWeapon ? 1 : 2;
    if (runesCount === 3) return isLineWeapon ? 3 : 2;
    return 2; // 4s = 2x2, 5s/6s = 2x3
  }

  function renderRuneSequence(key, showNames = false, layout = null) {
    const runes = RUNEWORD_SPRITES[key];
    if (!runes?.length) return "";
    if (layout) {
      const cols = runeGridCols(runes.length, layout.bases || []);
      return `<div class="runeword-socket-grid" style="grid-template-columns:repeat(${cols}, minmax(54px, auto));">${runes.map((rune, idx) => {
        const sp = getSpriteUrl(null, rune.sprite);
        return `<span class="rw-socket-cell" title="#${idx + 1}: ${rune.name}">
          <span class="rw-socket-idx">${idx + 1}</span>
          ${sp ? `<img src="${sp}" alt="${rune.name}" loading="lazy">` : `<code>${rune.name}</code>`}
          ${showNames ? `<code>${rune.name}</code>` : ""}
        </span>`;
      }).join("")}</div>`;
    }
    return `<span class="runeword-icons">${runes.map(rune => {
      const sp = getSpriteUrl(null, rune.sprite);
      return `<span class="runeword-rune">${sp ? `<img src="${sp}" alt="${rune.name}" title="${rune.name}" loading="lazy">` : `<code>${rune.name}</code>`}${showNames ? `<code>${rune.name}</code>` : ""}</span>`;
    }).join("")}</span>`;
  }

  function hasRange(st) {
    return st && typeof st.min1 === "number" && typeof st.max1 === "number" && st.max1 > st.min1;
  }

  function getRoll(stageId, overrideKey, idx, st) {
    const saved = state.rolls[overrideKey]?.[idx];
    if (typeof saved === "number") return saved;
    if (hasRange(st)) return Math.round((st.min1 + st.max1) / 2);
    return st.min1 ?? 0;
  }

  function formatStatLine(st, val) {
    if (st.label) return st.min1 == null ? st.label : `${st.label}: ${val}${st.unit || ""}`;
    if (st.sid === "chance_when_attacking" || st.sid === "chance_when_striking" || st.sid === "chance_when_casting" || st.sid === "chance_when_struck" || st.sid === "chance_after_each_kill" || st.sid === "chance_after_blocking") {
      return `${val}% chance: ${st.spell || "Proc"}`;
    }
    const pretty = (st.sid || "").replace(/_percent$/, " %").replace(/_flat$/, "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    if (pretty.endsWith(" %")) return `+${val}% ${pretty.slice(0, -2)}`;
    return `+${val} ${pretty}`;
  }

  function catalogToItem(entry, isRelic = false) {
    if (isRelic) {
      const stats = [];
      if (entry.tn) stats.push(`${entry.tn}: ${entry.td || ""}`.trim());
      if (entry.ln) stats.push(...entry.ln);
      return { k: entry.k, name: entry.n, rarity: "satanic", sprite: getSpriteUrl(entry.k, entry.s), stats, st: [] };
    }
    return {
      k: entry.k, name: entry.n, rarity: entry.r || "satanic",
      tier: entry.tier || "", lvl: entry.lvl || null, drop: entry.drop || "",
      sprite: getSpriteUrl(entry.k, entry.s), st: entry.st || [],
      width: entry.width, height: entry.height
    };
  }

  function itemRequirementInfo(item, slot) {
    const weapon = ITEM_WEAPON_DETAILS[item.k];
    const requiredLevel = Number(item.lvl ?? weapon?.level) || 0;
    const parts = [];
    if (requiredLevel > 0) {
      const belowLevel = requiredLevel > state.level;
      const label = item.r === "runeword" || item.rarity === "runeword" ? "Recipe level" : "Required level";
      parts.push(`<span class="${belowLevel ? "item-level-warning" : ""}">${label} ${requiredLevel}${belowLevel ? ` (character level ${state.level})` : ""}</span>`);
    }
    if (weapon) {
      parts.push(`<span>${weapon.type} · ${weapon.hands === 1 ? "One-handed" : "Two-handed"}</span>`);
    } else if (slot === "weapon" && (item.r === "runeword" || item.rarity === "runeword")) {
      parts.push("<span>Handedness depends on the base weapon</span>");
    }
    return parts.length ? `<div class="item-requirements">${parts.join("")}</div>` : "";
  }

  function fmtCompact(n) {
    if (!Number.isFinite(n)) return "0";
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs >= 1e12) return sign + (abs / 1e12).toFixed(2) + "T";
    if (abs >= 1e9) return sign + (abs / 1e9).toFixed(2) + "B";
    if (abs >= 1e6) return sign + (abs / 1e6).toFixed(2) + "M";
    if (abs >= 1e3) return sign + (abs / 1e3).toFixed(1) + "k";
    return String(n);
  }

  function getClassName(classId) {
    const c = (typeof ALL_CLASSES !== "undefined") ? ALL_CLASSES.find(x => x.id === classId) : null;
    return c ? c.name : (classId || "Unknown");
  }

  // ==================== BUILD MANAGER (HOME SCREEN & SAVE AS) ====================
  const homeScreen = document.getElementById("home-screen");
  const editorScreen = document.getElementById("editor-screen");

  function showHomeScreen() {
    editorScreen.classList.remove("active");
    homeScreen.classList.add("active");
    renderHomeList();
  }

  function openBuildInEditor(buildObj) {
    gearUndoStack = [];
    gearRedoStack = [];
    stagedBatch = {};
    if (buildObj) {
      currentBuildId = buildObj.id;
      state = hydrateState(JSON.parse(JSON.stringify(buildObj.data)));
      state.name = buildObj.name || state.name;
    } else {
      currentBuildId = null;
      state = defaultState();
    }
    homeScreen.classList.remove("active");
    editorScreen.classList.add("active");
    syncTopUI();
    refreshTreePresets();
    populateMainSkillSelect(true);
    recalcAll();
    switchView("view-tree");
    setTimeout(() => { resizeTreeCanvas(); centerTreeCamera(); }, 30);
  }

  function renderHomeList() {
    const listEl = document.getElementById("bm-list");
    const q = (document.getElementById("bm-search")?.value || "").trim().toLowerCase();
    const sortBy = document.getElementById("bm-sort")?.value || "name";

    let items = buildsLibrary.filter(b => {
      if (!q) return true;
      const clsName = getClassName(b.data?.classId).toLowerCase();
      const lvl = `level ${b.data?.level || 100}`;
      return `${b.name || ""} ${clsName} ${lvl}`.toLowerCase().includes(q);
    });

    items.sort((a, b) => {
      if (sortBy === "edited") return (b.updatedAt || 0) - (a.updatedAt || 0);
      if (sortBy === "level") return (b.data?.level || 0) - (a.data?.level || 0);
      if (sortBy === "class") return getClassName(a.data?.classId).localeCompare(getClassName(b.data?.classId));
      return (a.name || "").localeCompare(b.name || "");
    });

    if (!items.some(b => b.id === selectedHomeId)) {
      selectedHomeId = items.length ? items[0].id : null;
    }

    const hasSel = Boolean(selectedHomeId);
    document.getElementById("bm-open").disabled = !hasSel;
    document.getElementById("bm-copy").disabled = !hasSel;
    document.getElementById("bm-rename").disabled = !hasSel;
    document.getElementById("bm-delete").disabled = !hasSel;

    if (!items.length) {
      listEl.innerHTML = `<div class="bm-empty">Nenhuma build salva ainda.<br/>Clique em <strong>New</strong> lá em cima para criar sua primeira build!</div>`;
      return;
    }

    listEl.innerHTML = items.map(b => {
      const clsName = getClassName(b.data?.classId);
      const lvl = b.data?.level || 100;
      const sel = b.id === selectedHomeId ? "selected" : "";
      return `
        <div class="bm-row ${sel}" data-bid="${b.id}">
          <span class="bm-row-name">${b.name || "Unnamed build"}</span>
          <span class="bm-row-meta">Level ${lvl} ${clsName}</span>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".bm-row").forEach(row => {
      const bid = row.dataset.bid;
      row.addEventListener("click", () => {
        selectedHomeId = bid;
        renderHomeList();
      });
      row.addEventListener("dblclick", () => {
        const found = buildsLibrary.find(x => x.id === bid);
        if (found) openBuildInEditor(found);
      });
    });
  }

  function openSaveModal() {
    const modal = document.getElementById("save-modal");
    const inp = document.getElementById("save-name-input");
    const listEl = document.getElementById("save-existing-list");
    inp.value = state.name || "Unnamed build";
    listEl.innerHTML = buildsLibrary.map(b => `
      <div class="bm-row" data-sname="${(b.name || "").replace(/"/g, "&quot;")}">
        <span class="bm-row-name">${b.name}</span>
        <span class="bm-row-meta">Level ${b.data?.level || 100} ${getClassName(b.data?.classId)}</span>
      </div>
    `).join("") || `<div class="bm-empty" style="padding:18px;">Nenhuma build salva ainda.</div>`;
    listEl.querySelectorAll(".bm-row").forEach(r => {
      r.addEventListener("click", () => { inp.value = r.dataset.sname; inp.focus(); });
    });
    modal.classList.add("open");
    inp.focus();
    inp.select();
  }

  function confirmSaveModal() {
    const inp = document.getElementById("save-name-input");
    const newName = (inp.value || "").trim() || "Unnamed build";
    state.name = newName;
    document.getElementById("build-name-input").value = newName;

    const existing = buildsLibrary.find(b => b.name.toLowerCase() === newName.toLowerCase());
    if (existing) {
      existing.name = newName;
      existing.updatedAt = Date.now();
      existing.data = JSON.parse(JSON.stringify(state));
      currentBuildId = existing.id;
    } else {
      const id = "b_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
      buildsLibrary.push({
        id,
        name: newName,
        updatedAt: Date.now(),
        data: JSON.parse(JSON.stringify(state))
      });
      currentBuildId = id;
    }
    persistLibrary();
    document.getElementById("save-modal").classList.remove("open");
    const btn = document.getElementById("btn-save-build");
    btn.textContent = "Saved ✓";
    setTimeout(() => btn.textContent = "Save", 1200);
  }

  // ==================== INCARNATION & ETHER TREES (CANVAS 60FPS) ====================
  const treeCanvas = document.getElementById("pob-tree-canvas");
  const treeViewport = document.getElementById("tree-viewport");
  const treeCtx = treeCanvas.getContext("2d");
  const atlasImgs = { incarnation: new Image(), ether: new Image() };
  const atlasReady = { incarnation: false, ether: false };
  atlasImgs.incarnation.onload = () => { atlasReady.incarnation = true; drawTree(); };
  atlasImgs.ether.onload = () => { atlasReady.ether = true; drawTree(); };
  atlasImgs.incarnation.src = "assets/atlases/atlas_incarnation.webp";
  atlasImgs.ether.src = "assets/atlases/atlas_ether.webp";

  function prepTree(raw) {
    const byId = new Map();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of raw.nodes) {
      byId.set(n.i, n);
      if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    }
    return { nodes: raw.nodes, edges: raw.edges, atlas: raw.atlas || {}, byId, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
  }

  const TREES = {
    incarnation: prepTree(INCARNATION_TREE),
    ether: prepTree(ETHER_TREE)
  };
  const incarnationNeighbors = new Map(INCARNATION_TREE.nodes.map(n => [n.i, []]));
  function connectIncarnationNodes(a, b) {
    incarnationNeighbors.get(a).push(b);
    incarnationNeighbors.get(b).push(a);
  }
  for (const [a, b] of INCARNATION_TREE.edges) connectIncarnationNodes(a, b);
  // The export lists each Black Hole's local edge. Black Holes link to one another.
  const blackHoles = INCARNATION_TREE.nodes.filter(n => n.t === "warp").map(n => n.i);
  blackHoles.forEach((a, index) => {
    for (const b of blackHoles.slice(index + 1)) connectIncarnationNodes(a, b);
  });

  function reachableIncarnation(allocated) {
    const queue = INCARNATION_TREE.nodes.filter(n => n.t === "root" && allocated.has(n.i)).map(n => n.i);
    const reachable = new Set(queue);
    for (const id of queue) {
      for (const next of incarnationNeighbors.get(id)) {
        if (!allocated.has(next) || reachable.has(next)) continue;
        reachable.add(next);
        queue.push(next);
      }
    }
    return reachable;
  }

  const incarnationRoots = INCARNATION_TREE.nodes.filter(node => node.t === "root").map(node => node.i);

  function planIncarnationChange(nodeId, allocated) {
    const current = new Set(allocated);
    const reachable = reachableIncarnation(current);
    if (current.has(nodeId)) {
      current.delete(nodeId);
      const remaining = reachableIncarnation(current);
      const changed = new Set([nodeId]);
      for (const id of reachable) {
        if (remaining.has(id)) continue;
        current.delete(id);
        changed.add(id);
      }
      return { next: [...current], changed, path: [], removing: true };
    }

    // A linked allocated node costs zero. An unallocated starting point costs one.
    const queue = [...reachable];
    const parent = new Map(queue.map(id => [id, null]));
    for (const id of reachable) {
      for (const neighbor of incarnationNeighbors.get(id)) {
        if (parent.has(neighbor)) continue;
        parent.set(neighbor, id);
        queue.push(neighbor);
      }
    }
    for (const root of incarnationRoots) {
      if (parent.has(root)) continue;
      parent.set(root, null);
      queue.push(root);
    }
    for (const id of queue) {
      if (id === nodeId) break;
      for (const neighbor of incarnationNeighbors.get(id)) {
        if (parent.has(neighbor)) continue;
        parent.set(neighbor, id);
        queue.push(neighbor);
      }
    }
    if (!parent.has(nodeId)) return null;

    const path = [];
    for (let id = nodeId; id !== null; id = parent.get(id)) path.push(id);
    path.reverse();
    const changed = new Set(path.filter(id => !current.has(id)));
    for (const id of changed) current.add(id);
    return { next: [...current], changed, path, removing: false };
  }

  const cams = {
    incarnation: { x: 0, y: 0, zoom: 0.3, inited: false },
    ether: { x: 0, y: 0, zoom: 0.4, inited: false }
  };
  let treeSearch = "";
  let hoveredTreeNode = null;

  let incarnationPreview = null;
  let treeCalcBaseline = null;
  const treeEffects = {
    "to maximum life": "life_flat", "increased maximum life": "life_percent",
    "to maximum mana": "mana_flat", "increased maximum mana": "mana_percent",
    "to strength": "strength_flat", "to dexterity": "dexterity_flat",
    "to intelligence": "intelligence_flat", "to vitality": "vitality_flat", "to energy": "energy_flat",
    "to all attributes": "all_attributes_flat",
    "increased total strength": "strength_increase_percent", "increased strength": "strength_increase_percent",
    "to all resistances": "all_resist_percent", "to total all resistances": "all_resist_percent",
    "to maximum all resistances": "max_all_resist_percent",
    "increased attack speed": "attack_speed_percent", "increased total attack speed": "total_attack_speed_percent",
    "increased movement speed": "movement_speed_percent", "increased total movement speed": "movement_speed_percent",
    "increased faster cast rate": "faster_cast_rate_percent", "increased total faster cast rate": "total_faster_cast_rate_percent",
    "to spell haste": "cooldown_recovery_percent",
    "increased life steal": "life_stolen_per_hit_percent", "increased mana steal": "mana_stolen_per_hit_percent",
    "to mana replenish": "mana_replenish_percent", "life replenished per second": "life_per_second_flat",
    "increased physical damage": "enhanced_dmg_percent", "to physical damage": "additive_physical_dmg_flat",
    "increased critical strike damage": "critical_strike_dmg_percent",
    "chance to critically strike": "critical_strike_chance_percent", "to critical strike chance": "critical_strike_chance_percent",
    "chance to critically hit with spells": "spell_crit_chance_percent",
    "increased spell critical damage": "spell_crit_dmg_percent",
    "chance for a deadly blow": "deadly_blow_chance_percent", "chance for a crushing blow": "crushing_blow_chance_percent",
    "armor break inflicted on hit": "target_defense_ignored_percent",
    "to elemental break": "enemy_all_resist_percent",
    "to armor": "armor_flat", "increased armor": "armor_increase_percent",
    "to defense": "defense_base", "increased defense": "defense_percent",
    "to attack rating": "attack_rating_flat", "increased total attack rating": "attack_rating_percent",
    "physical damage reduction": "reduced_physical_dmg_taken_percent", "to physical damage reduction": "reduced_physical_dmg_taken_percent",
    "magic damage taken reduced": "reduced_magic_dmg_taken_percent",
    "chance to evade incoming damage": "dodge_chance_percent",
    "increased orbiting skill damage": "orbiting_skill_dmg_percent",
    "increased orbital spell damage": "orbital_spell_dmg_percent", "orbital spell damage": "orbital_spell_dmg_percent",
    "increased total magic find": "magic_find_percent",
    "total damage dealt": "total_damage_dealt_percent"
  };
  for (const type of ["arcane", "cold", "fire", "lightning", "magic", "poison"]) {
    treeEffects[`increased ${type} skill damage`] = `${type}_skill_dmg_percent`;
    treeEffects[`to ${type} skill damage`] = `${type}_skill_dmg_flat`;
    treeEffects[`to ${type} resistance`] = `${type}_resist_percent`;
  }

  function getTreeBonuses(incAllocated, etherAllocated = []) {
    const stats = {};
    let resCap = 75;
    const applyTree = (tree, allocated) => {
      for (const id of allocated || []) {
        const node = tree.byId.get(id);
        for (const line of node?.e || []) {
          const parts = line.match(/^([+-]?\d+(?:\.\d+)?)(?:%)?\s+(.+)$/);
          if (parts) {
            const value = Number(parts[1]);
            const effect = parts[2].toLowerCase();
            if (effect === "cap on all resistances") resCap = Math.min(resCap, value);
            const stat = treeEffects[effect];
            if (stat) stats[stat] = (stats[stat] || 0) + value;
          } else if (node?.v != null) {
            const effect = line.trim().toLowerCase();
            const stat = treeEffects[effect];
            if (stat) stats[stat] = (stats[stat] || 0) + Number(node.v);
          }
        }
      }
    };
    applyTree(TREES.incarnation, incAllocated);
    applyTree(TREES.ether, etherAllocated);
    const incPoints = incAllocated?.length || 0;
    const etherPoints = etherAllocated?.length || 0;
    return { stats, resCap, points: incPoints + etherPoints, incPoints, etherPoints };
  }

  function nodeR(n) {
    const t = (n.t || "").toLowerCase();
    if (t === "root") return 26;
    if (t.includes("key") || t.includes("big") || t.includes("major") || t.includes("notable")) return 22;
    return 15;
  }

  function resizeTreeCanvas() {
    const rect = treeViewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    treeCanvas.width = Math.round(rect.width * dpr);
    treeCanvas.height = Math.round(rect.height * dpr);
    treeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!cams[treeMode].inited) centerTreeCamera();
    else drawTree();
  }

  function centerTreeCamera(focusIds = null) {
    const tree = TREES[treeMode];
    const cam = cams[treeMode];
    const rect = treeViewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const ids = focusIds || state[treeMode] || [];
    let tx = tree.cx, ty = tree.cy, tz = treeMode === "incarnation" ? 0.25 : 0.4;
    if (ids.length) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, cnt = 0;
      for (const id of ids) {
        const n = tree.byId.get(id);
        if (!n) continue;
        cnt++;
        if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
      }
      if (cnt) {
        tx = (minX + maxX) / 2; ty = (minY + maxY) / 2;
        tz = Math.max(0.14, Math.min(0.95, Math.min(rect.width / Math.max(420, maxX - minX + 300), rect.height / Math.max(320, maxY - minY + 300))));
      }
    }
    cam.x = rect.width / 2 - tx * tz;
    cam.y = rect.height / 2 - ty * tz;
    cam.zoom = tz;
    cam.inited = true;
    drawTree();
  }

  let drawTreeRaf = 0;
  function drawTree() {
    if (drawTreeRaf) return;
    drawTreeRaf = requestAnimationFrame(() => {
      drawTreeRaf = 0;
      drawTreeNow();
    });
  }

  function drawTreeNow() {
    const rect = treeViewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const tree = TREES[treeMode];
    const cam = cams[treeMode];
    const alloc = new Set(state[treeMode] || []);
    const img = atlasImgs[treeMode];
    const hasImg = atlasReady[treeMode];

    const vMinX = -cam.x / cam.zoom - 60, vMaxX = (rect.width - cam.x) / cam.zoom + 60;
    const vMinY = -cam.y / cam.zoom - 60, vMaxY = (rect.height - cam.y) / cam.zoom + 60;

    const isLight = window.HS_I18N?.getTheme() === "light";
    treeCtx.clearRect(0, 0, rect.width, rect.height);
    if (isLight) {
      treeCtx.fillStyle = "#ebe6d9";
      treeCtx.fillRect(0, 0, rect.width, rect.height);
    }
    treeCtx.save();
    treeCtx.translate(cam.x, cam.y);
    treeCtx.scale(cam.zoom, cam.zoom);

    treeCtx.lineCap = "round";
    for (const [aId, bId] of tree.edges) {
      const a = tree.byId.get(aId), b = tree.byId.get(bId);
      if (!a || !b) continue;
      if ((a.x < vMinX && b.x < vMinX) || (a.x > vMaxX && b.x > vMaxX) || (a.y < vMinY && b.y < vMinY) || (a.y > vMaxY && b.y > vMaxY)) continue;
      const both = alloc.has(aId) && alloc.has(bId);
      treeCtx.beginPath();
      treeCtx.moveTo(a.x, a.y);
      treeCtx.lineTo(b.x, b.y);
      treeCtx.strokeStyle = both
        ? (isLight ? "#dc2626" : "#ef4444")
        : ((alloc.has(aId) || alloc.has(bId)) ? (isLight ? "#b45309" : "#7c2d12") : (isLight ? "#c4b8a1" : "#291f32"));
      treeCtx.lineWidth = both ? 6 : 2.5;
      treeCtx.stroke();
    }

    const preview = treeMode === "incarnation" ? incarnationPreview : null;
    if (preview?.path.length > 1) {
      treeCtx.beginPath();
      preview.path.forEach((id, index) => {
        const node = tree.byId.get(id);
        if (index === 0) treeCtx.moveTo(node.x, node.y);
        else treeCtx.lineTo(node.x, node.y);
      });
      treeCtx.strokeStyle = isLight ? "#0284c7" : "#38bdf8";
      treeCtx.lineWidth = 6;
      treeCtx.stroke();
    }

    treeCtx.imageSmoothingEnabled = false;
    for (const n of tree.nodes) {
      if (n.x < vMinX || n.x > vMaxX || n.y < vMinY || n.y > vMaxY) continue;
      const r = nodeR(n);
      const isAlloc = alloc.has(n.i);
      const isHover = hoveredTreeNode && hoveredTreeNode.i === n.i;
      const previewColor = preview?.changed.has(n.i) ? (preview.removing ? "#e11d48" : (isLight ? "#0284c7" : "#38bdf8")) : null;
      if (n._search === undefined) n._search = `${n.n || ""} ${(n.e || []).join(" ")}`.toLowerCase();
      const isMatch = treeSearch && n._search.includes(treeSearch);
      const isBig = r >= 22;

      treeCtx.beginPath();
      treeCtx.arc(n.x, n.y, r, 0, Math.PI * 2);
      treeCtx.fillStyle = isLight
        ? (isAlloc ? "#fee2e2" : "#faf7f0")
        : (isAlloc ? "#2b0d14" : "#120d16");
      treeCtx.fill();

      const ar = hasImg && n.s ? tree.atlas[n.s] : null;
      const treeGemKey = (treeMode === "incarnation" && isAlloc && n.t === "jewelry") ? state.treeSockets?.[n.i] : null;
      const treeGemObj = treeGemKey ? window.SOCKET_GEMS?.[treeGemKey] : null;
      const treeGemRect = (treeGemObj?.sprite && itemsAtlasReady && window.ITEMS_ATLAS) ? window.ITEMS_ATLAS[treeGemObj.sprite] : null;

      if (treeGemRect) {
        treeCtx.save();
        treeCtx.beginPath();
        treeCtx.arc(n.x, n.y, r - 1.5, 0, Math.PI * 2);
        treeCtx.clip();
        const pad = r * 0.85;
        treeCtx.drawImage(itemsAtlasImg, treeGemRect[0], treeGemRect[1], treeGemRect[2], treeGemRect[3], n.x - pad, n.y - pad, pad * 2, pad * 2);
        treeCtx.restore();
      } else if (ar) {
        treeCtx.save();
        treeCtx.beginPath();
        treeCtx.arc(n.x, n.y, r - 1.5, 0, Math.PI * 2);
        treeCtx.clip();
        treeCtx.globalAlpha = isAlloc || isHover || isMatch || previewColor ? 1 : (isLight ? 0.65 : 0.42);
        const pad = r * 0.92;
        treeCtx.drawImage(img, ar[0], ar[1], ar[2], ar[3], n.x - pad, n.y - pad, pad * 2, pad * 2);
        treeCtx.restore();
      }

      treeCtx.beginPath();
      treeCtx.arc(n.x, n.y, r, 0, Math.PI * 2);
      treeCtx.lineWidth = isHover || previewColor ? 4.5 : (treeGemObj ? 3.8 : (isAlloc || isMatch ? 3.2 : (isBig ? 2.4 : 1.6)));
      treeCtx.strokeStyle = previewColor || (
        treeGemObj ? "#38bdf8"
        : (isHover ? (isLight ? "#d97706" : "#facc15")
        : (isMatch ? (isLight ? "#0284c7" : "#38bdf8")
        : (isAlloc ? (isBig ? (isLight ? "#b45309" : "#fbbf24") : "#dc2626")
        : (isBig ? (isLight ? "#8c7250" : "#7c5e3a") : (isLight ? "#a89d88" : "#3d2e4a")))))
      );
      treeCtx.stroke();
    }
    treeCtx.restore();
  }

  let tDrag = false, tMoved = false, tLX = 0, tLY = 0;
  const treeTip = document.getElementById("tree-hover-tip");

  function treeNodeAtPointer(e) {
    const rect = treeCanvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    if (sx < 0 || sy < 0 || sx > rect.width || sy > rect.height) return null;
    const cam = cams[treeMode];
    const wx = (sx - cam.x) / cam.zoom, wy = (sy - cam.y) / cam.zoom;
    const pad = 6 / Math.max(0.2, cam.zoom);
    let hit = null, best = Infinity;
    for (const node of TREES[treeMode].nodes) {
      const radius = nodeR(node) + pad;
      const distance = (node.x - wx) ** 2 + (node.y - wy) ** 2;
      if (distance <= radius * radius && distance < best) {
        best = distance;
        hit = node;
      }
    }
    return hit;
  }

  function renderTreeImpact(plan) {
    treeCalcBaseline ||= runCalc(null, state.incarnation);
    const next = runCalc(null, plan.next);
    const fields = [
      ["totalStr", "Strength"], ["totalDex", "Dexterity"], ["totalInt", "Intelligence"],
      ["totalVit", "Vitality"], ["totalEnergy", "Energy"],
      ["estEhp", "effective HP"], ["hp", "Life"], ["mana", "Mana"], ["totalArmor", "Armor"],
      ["totalAR", "Attack Rating"], ["aps", "attacks/casts per second"],
      ["effFire", "Fire Res."], ["effCold", "Cold Res."], ["effLight", "Lightning Res."],
      ["effPoison", "Poison Res."], ["effArcane", "Arcane Res."], ["resCap", "Res. Cap"],
      ["moveSpeed", "Movement Speed"], ["lifeSteal", "Life Steal"], ["manaSteal", "Mana Steal"],
      ["crit", "Crit Chance"], ["critDmg", "Crit Damage"], ["dr", "Physical Damage Reduction"]
    ];
    const rows = fields.flatMap(([key, label], i) => {
      const delta = Number((next[key] - treeCalcBaseline[key]).toFixed(2));
      if (!delta) return [];
      const unit = i >= 11 ? " pp" : "";
      return [`<div class="${delta > 0 ? "delta-up" : "delta-down"}">${delta > 0 ? "+" : ""}${delta.toLocaleString()}${unit} ${label}</div>`];
    });
    const dpsDelta = next.estDps - treeCalcBaseline.estDps;
    const deltaClass = dpsDelta > 0 ? "delta-up" : dpsDelta < 0 ? "delta-down" : "muted";
    const action = plan.removing ? (hoveredTreeNode?.t === "jewelry" ? "Shift+Click: Remove" : "Remove") : "Allocate";
    return `<div class="tree-impact"><strong>${action} ${plan.changed.size} ${plan.changed.size === 1 ? "point" : "points"}</strong>
      <div class="tree-skill-impact">
        <strong>${next.skillName} DPS</strong>
        ${next.skillDamageKnown
          ? `<span class="${deltaClass}">${dpsDelta > 0 ? "+" : ""}${dpsDelta.toLocaleString()}</span>
             <div class="muted">${treeCalcBaseline.estDps.toLocaleString()} → ${next.estDps.toLocaleString()}</div>`
          : '<div class="muted">Direct damage scaling unavailable</div>'}
      </div>
      ${rows.join("")}</div>`;
  }

  function updateTreeHover(node, e) {
    if (node !== hoveredTreeNode) {
      hoveredTreeNode = node;
      incarnationPreview = node && treeMode === "incarnation"
        ? planIncarnationChange(node.i, state.incarnation) : null;
      if (node) {
        const allocated = (state[treeMode] || []).includes(node.i);
        let socketHtml = "";
        if (treeMode === "incarnation" && node.t === "jewelry") {
          const gk = state.treeSockets?.[node.i];
          const gObj = gk ? window.SOCKET_GEMS?.[gk] : null;
          socketHtml = gObj
            ? `<div style="margin-top:4px;color:#38bdf8;"><strong>💎 Equipado:</strong> ${gObj.label}</div><div class="muted" style="font-size:10.5px;">Clique para trocar • Shift+Clique para desalocar nó</div>`
            : `<div class="muted" style="margin-top:4px;font-size:10.5px;">${allocated ? "Clique neste socket para equipar Gema / Runa / Cristal (Shift+Clique desaloca)" : "Aloque este nó para abrir o socket"}</div>`;
        }
        treeTip.innerHTML = `<strong>${node.n || "Node"}</strong> <span class="muted">(${allocated ? "Allocated" : "Unallocated"})</span>
          ${(node.e || []).map(effect => `<div>${effect}</div>`).join("")}
          ${socketHtml}
          ${incarnationPreview ? renderTreeImpact(incarnationPreview) : ""}`;
      }
      drawTree();
    }
    treeTip.classList.toggle("visible", !!node);
    if (node) posTip(treeTip, e);
  }

  function clearTreeHover() {
    hoveredTreeNode = null;
    incarnationPreview = null;
    treeTip.classList.remove("visible");
  }

  treeCanvas.addEventListener("mousedown", e => {
    if (e.button !== 0) return;
    tDrag = true;
    tMoved = false;
    tLX = e.clientX;
    tLY = e.clientY;
  });
  treeCanvas.addEventListener("mouseleave", () => {
    clearTreeHover();
    drawTree();
  });
  window.addEventListener("mousemove", e => {
    if (activeView !== "view-tree") return;
    if (tDrag) {
      const dx = e.clientX - tLX, dy = e.clientY - tLY;
      if (!tMoved && Math.hypot(dx, dy) < 4) return;
      tMoved = true;
      clearTreeHover();
      cams[treeMode].x += dx;
      cams[treeMode].y += dy;
      tLX = e.clientX; tLY = e.clientY;
      drawTree();
      return;
    }
    if (e.target === treeCanvas) updateTreeHover(treeNodeAtPointer(e), e);
  });

  window.addEventListener("mouseup", e => {
    if (!tDrag) return;
    tDrag = false;
    if (tMoved || e.target !== treeCanvas) return;
    const node = treeNodeAtPointer(e);
    if (!node) return;
    if (treeMode === "incarnation") {
      const alreadyAlloc = (state.incarnation || []).includes(node.i);
      if (node.t === "jewelry" && alreadyAlloc && !e.shiftKey) {
        openSocketPicker({ mode: "tree", nodeId: node.i, title: `Incarnation Socket (#${node.i})` });
        return;
      }
      const plan = planIncarnationChange(node.i, state.incarnation);
      if (!plan) return;
      state.incarnation = plan.next;
      // Limpar sockets de nós que foram desalocados
      if (state.treeSockets) {
        const nextSet = new Set(plan.next);
        for (const nid of Object.keys(state.treeSockets)) {
          if (!nextSet.has(Number(nid))) delete state.treeSockets[nid];
        }
      }
    } else {
      const allocated = new Set(state.ether || []);
      if (allocated.has(node.i)) allocated.delete(node.i);
      else allocated.add(node.i);
      state.ether = [...allocated];
    }
    saveState();
    recalcAll();
    updateTreeHover(node, e);
  });

  treeCanvas.addEventListener("wheel", e => {
    e.preventDefault();
    const rect = treeCanvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const cam = cams[treeMode];
    const nextZ = Math.max(0.1, Math.min(1.6, cam.zoom * (e.deltaY < 0 ? 1.15 : 0.87)));
    const wx = (sx - cam.x) / cam.zoom, wy = (sy - cam.y) / cam.zoom;
    cam.zoom = nextZ; cam.x = sx - wx * nextZ; cam.y = sy - wy * nextZ;
    updateTreeHover(treeNodeAtPointer(e), e);
    drawTree();
  }, { passive: false });

  // ==================== SKILLS VIEW (ALL 24 CLASSES — PRINT 6) ====================
  const skillTip = document.getElementById("skill-hover-tip");

  function renderSkillsView() {
    const cls = CLASS_TREES[state.classId];
    if (!cls) return;
    document.getElementById("skills-class-title").textContent = `${cls.name} — Skill Trees`;

    const spent = Object.values(state.skills).reduce((a, b) => a + b, 0);
    const maxPts = Math.min(100, state.level);
    document.getElementById("skills-spent-lbl").textContent = `${spent} SPENT`;
    document.getElementById("skills-left-lbl").textContent = `${Math.max(0, maxPts - spent)} POINTS LEFT`;

    const headers = document.getElementById("skills-spec-headers");
    headers.innerHTML = (cls.specs || []).map(sp =>
      `<div class="spec-banner" style="background:${sp.color || "#7f1d1d"}">${sp.name}</div>`
    ).join("");

    const nodes = cls.nodes.filter(n => n.spec !== null);
    const byId = Object.fromEntries(nodes.map(n => [n.i, n]));
    const minX = Math.min(...nodes.map(n => n.x)), maxX = Math.max(...nodes.map(n => n.x));
    const minY = Math.min(...nodes.map(n => n.y)), maxY = Math.max(...nodes.map(n => n.y));
    const toPctX = x => 8 + ((x - minX) / Math.max(1, maxX - minX)) * 84;
    const toPctY = y => 12 + ((y - minY) / Math.max(1, maxY - minY)) * 76;

    const svg = document.getElementById("skills-lines-svg");
    svg.innerHTML = (cls.edges || []).map(([aId, bId]) => {
      const a = byId[aId], b = byId[bId];
      if (!a || !b) return "";
      const lit = (state.skills[aId] || 0) > 0 && (state.skills[bId] || 0) > 0;
      return `<line x1="${toPctX(a.x)}%" y1="${toPctY(a.y)}%" x2="${toPctX(b.x)}%" y2="${toPctY(b.y)}%" class="${lit ? "lit" : ""}" />`;
    }).join("");

    const layer = document.getElementById("skills-nodes-layer");
    const atlasMeta = SKILLS_ATLAS._meta || [1536, 1536];
    layer.innerHTML = nodes.map(n => {
      const pts = state.skills[n.i] || 0;
      const max = n.max || 20;
      const ar = n.s ? SKILLS_ATLAS[n.s] : null;
      const scale = ar ? 46 / ar[2] : 1;
      const bgStyle = ar
        ? `background-image:url('assets/atlases/atlas_skills.webp');background-position:-${ar[0]*scale}px -${ar[1]*scale}px;background-size:${atlasMeta[0]*scale}px ${atlasMeta[1]*scale}px;`
        : "";
      const clsBtn = pts >= max ? "maxed" : pts > 0 ? "has-pts" : "";
      const hasSubs = n.subs && n.subs.length > 0;
      const subSpent = hasSubs ? n.subs.reduce((sum, sub) => sum + (state.subskills[`${n.i}:${sub.si}`] || 0), 0) : 0;
      return `
        <div class="sk-node ${pts > 0 ? "lit" : ""}" style="left:${toPctX(n.x)}%;top:${toPctY(n.y)}%;" data-sk-id="${n.i}">
          <button type="button" class="sk-btn ${clsBtn}" data-sk-id="${n.i}">
            <div class="sk-sprite" style="${bgStyle}"></div>
            ${hasSubs ? `<span class="sk-plus ${subSpent > 0 ? "has-sub-pts" : ""}" data-sub-sk="${n.i}" title="${subSpent > 0 ? `Sub-Skills: ${subSpent}/20` : "Abrir Sub-Skills"}">${subSpent > 0 ? subSpent : "+"}</span>` : ""}
          </button>
          <span class="sk-count">${pts}/${max}</span>
        </div>
      `;
    }).join("");

    const prereqsById = {};
    const dependentsById = {};
    for (const [aId, bId] of cls.edges || []) {
      if (!byId[aId] || !byId[bId]) continue;
      (prereqsById[bId] ||= []).push(aId);
      (dependentsById[aId] ||= []).push(bId);
    }
    const canAllocateSkill = id => {
      const curSpent = Object.values(state.skills).reduce((a, b) => a + b, 0);
      if (curSpent >= maxPts) return false;
      const sk = byId[id];
      if (!sk) return false;
      const meta = window.SkillScaling?.metadata(sk, cls.name);
      const lvlReq = meta?.lvlReq ?? sk.lvl ?? 1;
      if (state.level < lvlReq) return false;
      const prereqs = prereqsById[id] || [];
      if (prereqs.length > 0 && !prereqs.some(p => (state.skills[p] || 0) > 0)) return false;
      return true;
    };
    const hasDependentAllocation = id => (dependentsById[id] || []).some(dep => {
      if ((state.skills[dep] || 0) <= 0) return false;
      const depPrereqs = prereqsById[dep] || [];
      return depPrereqs.every(p => p === id || (state.skills[p] || 0) === 0);
    });

    layer.querySelectorAll(".sk-btn").forEach(btn => {
      const id = Number(btn.dataset.skId);
      const sk = byId[id];
      btn.addEventListener("click", e => {
        if (e.target.classList.contains("sk-plus")) {
          openSubSkillsModal(sk);
          return;
        }
        if (!canAllocateSkill(id)) return;
        const curSpent = Object.values(state.skills).reduce((a, b) => a + b, 0);
        const remaining = Math.max(0, maxPts - curSpent);
        const delta = Math.min(e.shiftKey ? 5 : 1, remaining);
        if (delta <= 0) return;
        state.skills[id] = Math.min(sk.max || 20, (state.skills[id] || 0) + delta);
        saveState();
        populateMainSkillSelect();
        recalcAll();
        renderSkillsView();
      });
      btn.addEventListener("contextmenu", e => {
        e.preventDefault();
        const cur = state.skills[id] || 0;
        if (cur <= 0) return;
        const delta = e.shiftKey ? 5 : 1;
        const minPts = hasDependentAllocation(id) ? 1 : 0;
        const next = Math.max(minPts, cur - delta);
        if (next === cur) return;
        state.skills[id] = next;
        if (state.skills[id] === 0 && sk.subs) {
          for (const sub of sk.subs) delete state.subskills[`${id}:${sub.si}`];
        }
        saveState();
        populateMainSkillSelect();
        recalcAll();
        renderSkillsView();
      });
      btn.addEventListener("mouseenter", e => {
        skillTip.classList.add("hs-skill-tip");
        skillTip.innerHTML = buildRichSkillTooltip(sk, state.skills[id] || 0);
        skillTip.classList.add("visible");
        posTip(skillTip, e);
      });
      btn.addEventListener("mousemove", e => posTip(skillTip, e));
      btn.addEventListener("mouseleave", () => {
        skillTip.classList.remove("visible");
        skillTip.classList.remove("hs-skill-tip");
      });
    });
  }

  function skillSpriteBg(spriteKey, boxPx) {
    const ar = spriteKey && SKILLS_ATLAS[spriteKey] ? SKILLS_ATLAS[spriteKey] : null;
    if (!ar) return "";
    const meta = SKILLS_ATLAS._meta || [1536, 1536];
    const scale = boxPx / ar[2];
    return `background-image:url('assets/atlases/atlas_skills.webp');background-position:-${ar[0]*scale}px -${ar[1]*scale}px;background-size:${meta[0]*scale}px ${meta[1]*scale}px;`;
  }

  function renderSkillEffects(meta, level) {
    const rows = (meta?.effects || []).flatMap(effect => {
      const base = window.SkillScaling.effectValue(effect, 1);
      const current = window.SkillScaling.effectValue(effect, level);
      const gain = effect.perLevelValue ?? 0;
      if (base === null || current === null) return [];
      const unit = effect.mark === "x" ? "×" : effect.mark || "";
      const format = value => `${Number(value.toFixed(2)).toLocaleString()}${unit}`;
      return [`<tr><th scope="row">${effect.desc}</th><td>${format(base)}</td><td>${gain > 0 ? "+" : ""}${format(gain)}</td><td>${format(current)}</td></tr>`];
    });
    return rows.length ? `<table class="skill-effect-table">
      <thead><tr><th scope="col">Effect</th><th scope="col">Lv 1</th><th scope="col">Per level</th><th scope="col">Lv ${level}</th></tr></thead>
      <tbody>${rows.join("")}</tbody></table>`
      : '<p class="muted">No numeric scaling data available.</p>';
  }

  function buildRichSkillTooltip(sk, curLvl) {
    const meta = window.SkillScaling.metadata(sk, CLASS_TREES[state.classId]?.name);
    const lvl = Math.max(1, curLvl);
    const dmgTypes = meta?.damageType?.length ? `[${meta.damageType.join(", ")}]` : "";
    const typeLbl = meta?.type ? `[${meta.type.charAt(0).toUpperCase() + meta.type.slice(1)}]` : (sk.t ? `[${sk.t}]` : "");

    const rightBits = [];
    if (meta && meta.baseManaCost != null) {
      const mana = Math.round(meta.baseManaCost + (meta.manaCostPerLevel || 0) * lvl);
      rightBits.push(`💧 ${mana}`);
    }
    if (meta && meta.cooldown != null) rightBits.push(`⏱️ ${meta.cooldown}s`);
    if (meta && meta.movementModifier != null) rightBits.push(`🏃 ${Math.round(meta.movementModifier * 100)}%`);
    if (meta && meta.range != null) rightBits.push(`📏 ${meta.range}`);

    const tagsHtml = meta?.tags?.length ? `<div class="hst-tags">${meta.tags.join(", ")}</div>` : "";
    const scalerHtml = meta?.speedScaler ? `<div class="hst-scaler">⚔️ ${meta.speedScaler === "aps" ? "Attack Speed" : "Faster Cast Rate"}</div>` : "";

    let synHtml = "";
    if (meta?.synergy?.length) {
      synHtml = `<div class="hst-syn-title">${sk.n} Receives Bonuses From:</div>` + meta.synergy.map(sy => {
        const ref = SKILLS_META_BY_ID[sy.skill];
        const refName = ref?.display || sy.skill.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());
        const v = Array.isArray(sy.value) ? sy.value[0] : sy.value;
        return `<div class="hst-syn-row"><span>${refName}:</span><span>+${v}% per ${sy.per || "level"}</span></div>`;
      }).join("");
    }

    return `
      <div class="hst-top">
        <div class="hst-left">
          <div class="hst-icon" style="${skillSpriteBg(sk.s, 46)}"></div>
          <div>
            <div class="hst-name">${sk.n} <span class="muted" style="font-size:11px;">(${curLvl}/${sk.max || 20})</span></div>
            ${dmgTypes ? `<div class="hst-el">${dmgTypes}</div>` : ""}
            ${typeLbl ? `<div class="hst-type">${typeLbl}</div>` : ""}
          </div>
        </div>
        <div class="hst-right">${rightBits.join("<br/>")}</div>
      </div>
      <div class="hst-desc">${sk.d || ""}</div>
      ${tagsHtml}
      ${scalerHtml}
      ${renderSkillEffects(meta, lvl)}
      ${synHtml}
    `;
  }

  let activePentagramSkill = null;
  let inspectedSubskill = null;

  function openSubSkillsModal(skill) {
    activePentagramSkill = skill;
    inspectedSubskill = null;
    skillTip.classList.remove("visible");
    const modal = document.getElementById("subskill-modal");
    document.getElementById("subskill-title").textContent = skill.n;
    renderPentagramModal();
    modal.classList.add("open");
    document.getElementById("subskill-close").focus();
  }

  const PENTAGRAM_POINT_CAP = 20;
  const PENTAGRAM_LINK_RANK = 2;

  function pentagramEdges(skill) {
    const subs = skill.subs || [];
    const toSi = idx => (idx === -1 ? -1 : subs[idx]?.si);
    return (skill.se || [])
      .map(([a, b]) => [toSi(a), toSi(b)])
      .filter(([a, b]) => a !== undefined && b !== undefined);
  }

  function pentagramAdjacency(skill) {
    const adj = new Map();
    const connect = (a, b) => {
      if (!adj.has(a)) adj.set(a, new Set());
      adj.get(a).add(b);
    };
    for (const [a, b] of pentagramEdges(skill)) {
      connect(a, b);
      connect(b, a);
    }
    return adj;
  }

  function pentagramUnlockedSet(skill, scoreFn) {
    const unlocked = new Set();
    if ((state.skills[skill.i] || 0) < 1) return unlocked;
    const adj = pentagramAdjacency(skill);
    const queue = [-1];
    const visited = new Set([-1]);
    while (queue.length) {
      const curr = queue.shift();
      for (const next of (adj.get(curr) || [])) {
        if (next === -1) continue;
        unlocked.add(next);
        if (!visited.has(next) && scoreFn(next) >= PENTAGRAM_LINK_RANK) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    return unlocked;
  }

  function canRemovePentagramPoint(skill, nodeId, scoreFn) {
    const cur = scoreFn(nodeId);
    if (cur <= 0) return false;
    const simulatedScore = id => (id === nodeId ? cur - 1 : scoreFn(id));
    const unlockedAfter = pentagramUnlockedSet(skill, simulatedScore);
    for (const sub of (skill.subs || [])) {
      if (simulatedScore(sub.si) > 0 && !unlockedAfter.has(sub.si)) return false;
    }
    return true;
  }

  const SUBSKILL_EFFECT_LABELS = {
    subtree_damage: ["Skill Damage", "%"],
    weapon_subtree_damage: ["Weapon Skill Damage", "%"],
    elemental_subtree_damage: ["Elemental Skill Damage", "%"],
    physical_skill_damage: ["Physical Skill Damage", "%"],
    arcane_skill_damage: ["Arcane Skill Damage", "%"],
    fire_skill_damage: ["Fire Skill Damage", "%"],
    cold_skill_damage: ["Cold Skill Damage", "%"],
    lightning_skill_damage: ["Lightning Skill Damage", "%"],
    poison_skill_damage: ["Poison Skill Damage", "%"],
    magic_skill_damage: ["Magic Skill Damage", "%"],
    elemental_skill_damage: ["Elemental Skill Damage", "%"],
    crit_chance: ["Crit Chance", "%"],
    crit_damage: ["Crit Damage", "%"],
    spell_crit_chance: ["Spell Crit Chance", "%"],
    spell_crit_damage: ["Spell Crit Damage", "%"],
    increased_attack_speed: ["Attack Speed", "%"],
    skill_attack_speed_more: ["More Attack Speed", "%"],
    faster_cast_rate: ["Faster Cast Rate", "%"],
    cooldown_reduction_pct: ["Cooldown Recovery", "%"],
    cooldown_added: ["Cooldown", "s"],
    skill_duration: ["Skill Duration", "%"],
    area_of_effect: ["Area of Effect", "%"],
    skill_range: ["Skill Range", ""],
    projectile_count: ["Projectiles", ""],
    projectile_speed_pct: ["Projectile Speed", "%"],
    projectile_size: ["Projectile Size", "%"],
    projectile_bounces: ["Bounces", ""],
    movement_speed: ["Movement Speed", "%"],
    attack_rating_pct: ["Attack Rating", "%"],
    mana_cost_reduction: ["Mana Cost Reduction", "%"],
    all_damage_taken_reduced_pct: ["All Damage Taken Reduced", "%"],
    extra_damage_stunned: ["Dmg vs Stunned", "%"],
    extra_damage_bleeding: ["Dmg vs Bleeding", "%"],
    extra_damage_burning: ["Dmg vs Burning", "%"],
    extra_damage_poisoned: ["Dmg vs Poisoned", "%"],
    extra_damage_bosses: ["Dmg vs Bosses", "%"],
    armor_break: ["Armor Break", "%"],
    physical_break: ["Physical Break", "%"],
    arcane_break: ["Arcane Break", "%"],
    fire_break: ["Fire Break", "%"],
    cold_break: ["Cold Break", "%"],
    lightning_break: ["Lightning Break", "%"],
    poison_break: ["Poison Break", "%"],
    elemental_break: ["Elemental Break", "%"],
    of_total_damage: ["Of Total Damage", "%"]
  };

  function renderSubskillEffects(subId, rank, maxRank) {
    const eff = window.SUBSKILL_EFFECTS_DB?.[subId];
    if (!eff) return '<p class="muted">No numeric scaling data available for this node.</p>';
    const keys = [...new Set([...Object.keys(eff.base || {}), ...Object.keys(eff.perRank || {})])];
    if (!keys.length) return '<p class="muted">No numeric scaling data available for this node.</p>';
    const fmt = (val, unit) => `${val > 0 ? "+" : ""}${Number(val.toFixed(2)).toLocaleString()}${unit}`;
    const rows = keys.map(k => {
      const meta = SUBSKILL_EFFECT_LABELS[k];
      const label = meta ? meta[0] : k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      const unit = meta ? meta[1] : (k.endsWith("_pct") || k.endsWith("_damage") || k.endsWith("_speed") || k.endsWith("_break") || k.endsWith("_chance") ? "%" : "");
      const base = Number(eff.base?.[k] || 0);
      const per = Number(eff.perRank?.[k] || 0);
      const curVal = rank > 0 ? base + per * rank : 0;
      const maxVal = base + per * maxRank;
      return `<tr><th scope="row">${label}</th><td>${fmt(per, unit)}</td><td>${rank > 0 ? fmt(curVal, unit) : "—"}</td><td>${fmt(maxVal, unit)}</td></tr>`;
    }).join("");
    return `<table class="skill-effect-table">
      <thead><tr><th scope="col">Effect</th><th scope="col">Per rank</th><th scope="col">Rank ${rank}</th><th scope="col">Max (${maxRank})</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  function renderPentagramModal(focusId, statusNote = "") {
    const skill = activePentagramSkill;
    if (!skill) return;
    const subs = skill.subs || [];
    const byId = new Map(subs.map(node => [node.si, node]));
    const parentRank = state.skills[skill.i] || 0;
    const score = id => (parentRank > 0 ? (state.subskills[`${skill.i}:${id}`] || 0) : 0);
    const spent = subs.reduce((sum, node) => sum + score(node.si), 0);
    const unlocked = pentagramUnlockedSet(skill, score);
    const position = id => {
      if (id === -1) return { x: 50, y: 84 };
      const node = byId.get(id);
      return node ? { x: 5 + node.x * 90, y: 4 + node.y * 88 } : null;
    };
    const place = id => {
      const { x, y } = position(id);
      return `left:${x}%;top:${y}%`;
    };

    document.getElementById("pentagram-spent").textContent = `${spent} / ${PENTAGRAM_POINT_CAP} points allocated`;
    document.getElementById("pentagram-left").textContent = `${Math.max(0, PENTAGRAM_POINT_CAP - spent)} LEFT`;
    document.getElementById("pentagram-svg").innerHTML = pentagramEdges(skill).map(([a, b]) => {
      const start = position(a), end = position(b);
      if (!start || !end) return "";
      const lit = (a === -1 ? parentRank > 0 : score(a) > 0) && (b === -1 ? parentRank > 0 : score(b) > 0);
      return `<line x1="${start.x}%" y1="${start.y}%" x2="${end.x}%" y2="${end.y}%" class="${lit ? "lit" : ""}" />`;
    }).join("");

    const layer = document.getElementById("pentagram-nodes");
    layer.innerHTML = subs.map(node => {
      const points = score(node.si), max = node.max || 5;
      const major = node.nb === 1;
      const isUnlocked = unlocked.has(node.si);
      const status = points >= max ? "maxed" : points > 0 ? "lit" : !isUnlocked ? "locked" : "";
      return `
        <button type="button" class="pg-node pg-btn ${major ? "big" : ""} ${status}"
          style="${place(node.si)}" aria-label="${node.n}, rank ${points} of ${max}${isUnlocked ? "" : " (locked)"}" data-pg-si="${node.si}">
          <span class="pg-sprite" style="${skillSpriteBg(node.s, major ? 40 : 28)}"></span>
          <span class="pg-cnt" aria-hidden="true">${points}/${max}</span>
        </button>`;
    }).join("") + `
      <button type="button" class="pg-node pg-center-box" style="${place(-1)}" aria-label="${skill.n} skill details">
        <span class="pg-sprite" style="${skillSpriteBg(skill.s, 44)}"></span>
        <span class="pg-center-lbl" aria-hidden="true">${skill.n}</span>
      </button>`;

    function showDetails(node, note = "") {
      inspectedSubskill = node?.si ?? null;
      layer.querySelectorAll("[data-pg-si]").forEach(button => {
        button.classList.toggle("inspected", button.dataset.pgSi === String(inspectedSubskill));
      });
      const panel = document.getElementById("pentagram-details");
      if (node) {
        const isUnlocked = unlocked.has(node.si);
        const reqText = parentRank < 1
          ? `Locked: allocate at least 1 point in ${skill.n} first.`
          : !isUnlocked
            ? `Locked: requires ${PENTAGRAM_LINK_RANK} ranks in a connected node.`
            : "";
        const noteHtml = note ? `<p class="c-bad">${note}</p>` : (reqText ? `<p class="c-bad">${reqText}</p>` : "");
        panel.innerHTML = `<h3>${node.n}</h3><p class="muted">${score(node.si)} / ${node.max || 5} ranks</p>
          <p>${node.d || "No effect description available."}</p>
          ${renderSubskillEffects(node.id, score(node.si), node.max || 5)}
          ${noteHtml}
          <p class="muted">Click to add · Right-click to remove.</p>`;
      } else {
        const level = Math.max(1, parentRank);
        const meta = window.SkillScaling.metadata(skill, CLASS_TREES[state.classId]?.name);
        panel.innerHTML = `<h3>${skill.n}</h3><p>${skill.d || ""}</p>${renderSkillEffects(meta, level)}`;
      }
    }

    layer.querySelector(".pg-center-box").addEventListener("click", () => showDetails(null));
    layer.querySelectorAll("[data-pg-si]").forEach(button => {
      const id = Number(button.dataset.pgSi);
      const node = byId.get(id);
      function changeRank(amount) {
        const points = score(id);
        if (amount > 0) {
          if (parentRank < 1 || !unlocked.has(id) || spent >= PENTAGRAM_POINT_CAP) return;
        } else if (amount < 0) {
          if (!canRemovePentagramPoint(skill, id, score)) {
            if (points > 0) showDetails(node, `Cannot reduce below ${PENTAGRAM_LINK_RANK} while connected sub-skills are allocated.`);
            return;
          }
        }
        const next = Math.max(0, Math.min(node.max || 5, points + amount));
        if (next === points) return;
        state.subskills[`${skill.i}:${id}`] = next;
        inspectedSubskill = id;
        saveState();
        recalcAll();
        renderSkillsView();
        renderPentagramModal(id);
      }
      button.addEventListener("click", () => changeRank(1));
      button.addEventListener("contextmenu", event => {
        event.preventDefault();
        changeRank(-1);
      });
      button.addEventListener("mouseenter", () => showDetails(node));
      button.addEventListener("focus", () => showDetails(node));
      button.addEventListener("keydown", event => {
        if (event.key !== "-") return;
        event.preventDefault();
        changeRank(-1);
      });
    });
    showDetails(byId.get(inspectedSubskill), statusNote);
    if (focusId !== undefined) layer.querySelector(`[data-pg-si="${focusId}"]`)?.focus();
  }

  // ==================== ITEMS VIEW (PRINT 2) ====================
  const globalTip = document.getElementById("global-tooltip");

  function renderItemsView() {
    const pd = document.getElementById("pob-paperdoll");
    const listEl = document.getElementById("pob-slot-list");
    let pdHtml = "";

    const makeBox = (key, label, pos, filterSlot) => {
      const it = state.gear[key];
      const rCls = it ? `r-${it.rarity}` : "r-empty";
      const sprite = resolveItemSprite(it);
      const runes = it?.rarity === "runeword" ? renderRuneSequence(it.k) : "";
      const img = runes || (sprite ? `<img src="${sprite}" alt="${it.name}" />`
        : it ? `<span class="pd-item-name">${it.name}</span>` : "");
      return `<button type="button" aria-label="${label}" class="pd-slot ${rCls} ${inspectedKey === key ? "selected" : ""}" style="left:${pos.x}%;top:${pos.y}%;width:${pos.w}%;height:${pos.h}%;" data-key="${key}" data-label="${label}" data-fslot="${filterSlot}">${img}</button>`;
    };

    for (const [k, lbl] of SLOT_KEYS) {
      const fslot = (k === "ring1" || k === "ring2") ? "ring" : k;
      pdHtml += makeBox(`slot:${k}`, lbl, SLOT_POS[k], fslot);
    }
    RELIC_POS.forEach((p, i) => { pdHtml += makeBox(`relic:${i}`, `RELIC ${i + 1}`, p, "relic"); });
    POTION_POS.forEach((p, i) => { pdHtml += makeBox(`potion:${i}`, `POTION ${i + 1}`, p, "potion"); });
    const charms = equippedCharms();
    const occupied = charms.reduce((mask, charm) => mask | charm.mask, 0n);
    CHARM_CELLS.forEach((g, i) => {
      const item = state.gear[`charm:${i}`];
      if (!item && (occupied & charmMask(g, { cw: 1, ch: 1 }))) return;
      const size = item ? charmSize(item, i) : { cw: 1, ch: 1 };
      const w = size.cw * CHARM_GRID.cellW, h = size.ch * CHARM_GRID.cellH;
      const pos = { x: CHARM_GRID.x0 + g.col * CHARM_GRID.cellW + w / 2, y: CHARM_GRID.y0 + g.row * CHARM_GRID.cellH + h / 2, w: w - 0.5, h: h - 0.5 };
      pdHtml += makeBox(`charm:${i}`, `CHARM ${i + 1}`, pos, "charm");
    });
    pd.innerHTML = pdHtml;

    // Lista vertical de slots à direita (exatamente como Print 2)
    const rows = [
      ...SLOT_KEYS.map(([k, lbl]) => ({ key: `slot:${k}`, lbl, fslot: (k === "ring1" || k === "ring2") ? "ring" : k })),
      ...[0, 1, 2, 3].map(i => ({ key: `potion:${i}`, lbl: `POTION ${i + 1}`, fslot: "potion" })),
      ...[0, 1, 2, 3, 4].map(i => ({ key: `relic:${i}`, lbl: `RELIC ${i + 1}`, fslot: "relic" }))
    ];
    listEl.innerHTML = rows.map(r => {
      const it = state.gear[r.key];
      const rCls = it ? `r-${it.rarity}` : "r-empty";
      return `<div class="slot-list-row" data-key="${r.key}" data-label="${r.lbl}" data-fslot="${r.fslot}"><span class="sl-key">${r.lbl}</span><span class="sl-val ${rCls}">${it ? it.name : r.lbl}</span></div>`;
    }).join("");

    const bindSlotEl = el => {
      const key = el.dataset.key, lbl = el.dataset.label, fslot = el.dataset.fslot;
      el.addEventListener("mouseenter", e => {
        const it = state.gear[key];
        if (it) {
          const lines = (it.st && it.st.length)
            ? it.st.map((st, idx) => `<div>• ${formatStatLine(st, getRoll("gear-5", key, idx, st))}</div>`).join("")
            : (it.stats || []).map(s => `<div>• ${s}</div>`).join("");
          globalTip.innerHTML = `<strong class="sl-val r-${it.rarity}">${it.name}</strong><div style="margin-top:4px;color:#93c5fd">${lines}</div>`;
          globalTip.classList.add("visible");
          posTip(globalTip, e);
        }
      });
      el.addEventListener("mousemove", e => posTip(globalTip, e));
      el.addEventListener("mouseleave", () => globalTip.classList.remove("visible"));
      el.addEventListener("click", () => {
        globalTip.classList.remove("visible");
        if (state.gear[key] && inspectedKey !== key) {
          inspectedKey = key;
          renderItemsView();
          return;
        }
        openPicker(key, lbl, fslot);
      });
      el.addEventListener("contextmenu", e => {
        e.preventDefault();
        if (!state.gear[key]) return;
        pushGearHistory(`Clear ${key}`);
        delete state.gear[key];
        delete state.rolls[key];
        delete state.stars[key];
        if (state.starMods) delete state.starMods[key];
        delete state.sockets[key];
        if (state.socketCounts) delete state.socketCounts[key];
        if (state.augments) delete state.augments[key];
        syncActiveSetupSnapshot();
        saveState();
        recalcAll();
        renderItemsView();
      });
    };

    pd.querySelectorAll(".pd-slot").forEach(bindSlotEl);
    listEl.querySelectorAll(".slot-list-row").forEach(bindSlotEl);
    if (lastCalc?.restrictions) renderBuildWarnings(lastCalc.restrictions);
    renderItemInspector(inspectedKey, inspectedKey.split(":")[1].toUpperCase());
  }

  function getItemSocketBounds(item, key, starModsArr = []) {
    if (!item || !key || !key.startsWith("slot:") || item.rarity === "runeword") return { minS: 0, maxS: 0 };
    const sockSt = (item.st || []).find(s => s.sid === "socketed_flat");
    let minS = 0;
    let maxS = 0;
    if (sockSt) {
      minS = Math.max(0, Math.min(6, Number(sockSt.min1) || 0));
      maxS = Math.max(minS, Math.min(6, Number(sockSt.max1 ?? sockSt.min1) || 0));
    } else if (key === "slot:weapon") {
      minS = 0;
      maxS = 6;
    } else if (key === "slot:offhand" || key === "slot:body" || key === "slot:helm") {
      minS = 0;
      maxS = 4;
    }
    const tinkeredCount = (starModsArr || []).filter(m => m && m.modId === "sc_tinkered_socket").length;
    if (tinkeredCount > 0) {
      minS = Math.min(6, minS + tinkeredCount);
      maxS = Math.min(6, maxS + tinkeredCount);
    }
    return { minS, maxS };
  }

  function getActiveSocketCount(item, key, starModsArr = [], targetState = null) {
    const st = targetState || state;
    const { minS, maxS } = getItemSocketBounds(item, key, starModsArr);
    if (maxS <= 0) return 0;
    const saved = st.socketCounts?.[key];
    if (typeof saved === "number" && Number.isFinite(saved)) {
      return Math.max(minS, Math.min(maxS, Math.floor(saved)));
    }
    return maxS;
  }

  function clampItemSockets(it, key) {
    const sm = Array.isArray(state.starMods?.[key]) ? state.starMods[key] : [];
    const { minS, maxS } = getItemSocketBounds(it, key, sm);
    if (state.socketCounts && typeof state.socketCounts[key] === "number") {
      state.socketCounts[key] = Math.max(minS, Math.min(maxS, Math.floor(state.socketCounts[key])));
    }
    const active = getActiveSocketCount(it, key, sm);
    if (Array.isArray(state.sockets?.[key]) && state.sockets[key].length > active) {
      state.sockets[key] = state.sockets[key].slice(0, active);
    }
  }

  function renderItemInspector(key, lbl) {
    const box = document.getElementById("pob-item-inspector");
    const it = state.gear[key];
    if (!it) {
      box.innerHTML = `<p class="muted">Slot <strong>${lbl}</strong> vazio.<br/>Clique no slot para equipar um item.</p>`;
      return;
    }
    const isEquip = key.startsWith("slot:");
    const curStars = isEquip ? Math.max(0, Math.min(5, Number(state.stars?.[key]) || 0)) : 0;
    const starMods = Array.isArray(state.starMods?.[key]) ? state.starMods[key] : [];
    const scCount = starMods.length;
    const sprite = resolveItemSprite(it);
    const runes = it.rarity === "runeword" ? renderRuneSequence(it.k) : "";
    const thumb = runes || (sprite ? `<img src="${sprite}" alt="${it.name}" />` : `<span>⚔️</span>`);

    let rollHtml = "";
    const activeSocketsForRoll = isEquip ? getActiveSocketCount(it, key, starMods) : 0;
    if (it.st && it.st.length) {
      rollHtml = it.st.map((st, idx) => {
        if (isEquip && st.sid === "socketed_flat") {
          return `<li class="roll-row">• ${formatStatLine(st, activeSocketsForRoll)}</li>`;
        }
        const baseVal = getRoll("gear-5", key, idx, st);
        const effVal = isEquip && window.PoBEngine?.applyStarScaling
          ? window.PoBEngine.applyStarScaling(st, baseVal, curStars, it.rarity)
          : baseVal;
        const starMark = effVal !== baseVal ? ` <span style="color:var(--gold);font-size:10px;">★</span>` : "";
        const rng = hasRange(st);
        const isEditableNum = Boolean(st.sid && !st.sid.endsWith("_none") && !st.sid.startsWith("chance_") && st.sid !== "grant_spell" && st.sid !== "grant_aura");
        const step = Number.isInteger(st.min1) && Number.isInteger(st.max1) ? 1 : it.rareJewelleryBase ? "any" : 0.1;
        if (!rng) {
          if (!isEditableNum) return `<li class="roll-row">• ${formatStatLine(st, effVal)}${starMark}</li>`;
          return `
            <li class="roll-row roll-fixed-edit" data-ridx="${idx}">
              <div class="roll-top">
                <span class="r-txt">• ${formatStatLine(st, effVal)}${starMark}</span>
                <input type="number" step="any" class="roll-num-input" data-ridx="${idx}" value="${effVal}" title="Digite o valor exato do item no jogo" />
              </div>
            </li>
          `;
        }
        return `
          <li class="roll-row ranged" data-ridx="${idx}">
            <div class="roll-top">
              <span class="r-txt">• ${formatStatLine(st, effVal)}${starMark}</span>
              <span class="roll-rng">🎛️ ${st.min1}–${st.max1}</span>
            </div>
            <div class="roll-slider-box">
              <input type="range" class="roll-slider" min="${st.min1}" max="${st.max1}" step="${step}" value="${Math.max(st.min1, Math.min(st.max1, baseVal))}" data-ridx="${idx}" />
              <input type="number" step="any" class="roll-num-input r-val" data-ridx="${idx}" value="${effVal}" title="Digite o valor exato do item no jogo" />
            </div>
          </li>
        `;
      }).join("");
    } else {
      rollHtml = (it.stats || []).map(s => `<li class="roll-row">• ${s}</li>`).join("");
      if (!rollHtml && it.rarity === "runeword") {
        rollHtml = '<li class="muted">No stat data available for this runeword.</li>';
      }
    }

    let extraHtml = "";
    if (isEquip) {
      // 1. Estrelas reais (Satanic Crystal Modifiers)
      const allScMods = window.SATANIC_CRYSTAL_MODS || [];
      const cats = [...new Set(allScMods.map(m => m.cat))];
      const buildModOptions = selectedId => cats.map(cat => {
        const opts = allScMods.filter(m => m.cat === cat).map(m =>
          `<option value="${m.id}" ${m.id === selectedId ? "selected" : ""}>${m.name} (${m.min === m.max ? m.min : `${m.min}–${m.max}`}${m.unit})</option>`
        ).join("");
        return `<optgroup label="${cat}">${opts}</optgroup>`;
      }).join("");

      const starRowsHtml = starMods.map((sm, idx) => {
        const def = window.SATANIC_CRYSTAL_BY_ID?.[sm.modId] || allScMods[0];
        const curVal = Number.isFinite(Number(sm.value)) ? Number(sm.value) : (def ? Math.round((def.min + def.max) / 2) : 0);
        const hasRng = def && def.max > def.min;
        return `
          <div class="star-mod-row" data-sm-idx="${idx}">
            <div class="star-mod-top">
              <span style="color:var(--gold);font-weight:700;">★${idx + 1}</span>
              <select class="pob-select sm-mod-sel" data-sm-idx="${idx}">${buildModOptions(def?.id)}</select>
              <button type="button" class="pob-btn mini danger sm-mod-del" data-sm-idx="${idx}" title="Remover estrela">✕</button>
            </div>
            ${hasRng ? `
              <div class="star-mod-slider-row">
                <input type="range" class="sm-mod-sl" data-sm-idx="${idx}" min="${def.min}" max="${def.max}" step="1" value="${curVal}" />
                <span class="roll-rng sm-mod-val" data-sm-idx="${idx}">+${curVal}${def.unit}</span>
              </div>
            ` : `<div class="muted" style="font-size:10.5px;">${def?.name || ""}</div>`}
          </div>
        `;
      }).join("");

      const canAddStar = it.rarity !== "runeword" && starMods.length < 5;
      const itemStarsBar = it.rarity === "runeword" ? "" : `
        <div class="stars-bar">
          <span>★ Stars (${curStars}★ = +${curStars * 3}%):</span>
          <div>${[0, 1, 2, 3, 4, 5].map(n => `<button type="button" class="star-btn insp-star-btn ${n <= curStars && n > 0 ? "lit" : (n === 0 && curStars === 0 ? "lit" : "")}" data-st="${n}">${n === 0 ? "0★" : "★"}</button>`).join("")}</div>
        </div>
      `;
      const starModsHtml = it.rarity === "runeword" ? "" : `${itemStarsBar}
        <div class="star-mods-box">
          <div class="star-mods-head">
            <span>💎 Satanic Crystal (${scCount}/5)</span>
            <button type="button" id="insp-add-star" class="pob-btn mini gold" ${canAddStar ? "" : "disabled"}>+ 💎 Crystal</button>
          </div>
          ${starRowsHtml || `<div class="muted" style="font-size:11px;">Nenhum Satanic Crystal adicionado. Clique em <strong>+ 💎 Crystal</strong> para escolher um modificador extra.</div>`}
        </div>
      `;

      // 2. Sockets (controle Min..Max + Slots visuais que abrem Modal)
      const { minS, maxS } = getItemSocketBounds(it, key, starMods);
      const activeSockets = getActiveSocketCount(it, key, starMods);
      const curS = state.sockets[key] || [];
      let sockHtml = "";
      if (maxS > 0 && window.SOCKET_GEMS) {
        const slotsHtml = Array.from({ length: activeSockets }, (_, i) => {
          const gk = curS[i] || "none";
          const gv = gk !== "none" ? window.SOCKET_GEMS[gk] : null;
          const sp = gv?.sprite ? getSpriteUrl(null, gv.sprite) : null;
          const titleTxt = gv ? gv.label : "Clique para equipar Gema / Runa / Cristal";
          return `
            <button type="button" class="socket-slot-btn ${gv ? "filled" : ""}" data-open-sock="${i}" title="${titleTxt.replace(/"/g, "&quot;")}">
              <span class="socket-slot-icon">${sp ? `<img src="${sp}" alt="" />` : (gv ? "💎" : "○")}</span>
              <span style="min-width:0;flex:1;">
                <div class="socket-slot-name">${gv ? (gv.name || gv.label.split(" ")[0]) : `Socket ${i + 1}`}</div>
                <div class="muted" style="font-size:10px;">${gv ? (gv.tier ? `T${gv.tier} ${gv.kind || ""}` : (gv.kind || "Gem")) : "Vazio"}</div>
              </span>
            </button>
          `;
        }).join("");
        sockHtml = `
          <div class="socket-section-box">
            <div class="socket-count-bar">
              <span><strong>Sockets:</strong> ${activeSockets} <span class="muted">(min ${minS} – max ${maxS})</span></span>
              <div style="display:flex;gap:4px;align-items:center;">
                <button type="button" id="insp-sock-minus" class="pob-btn mini" ${activeSockets <= minS ? "disabled" : ""}>−</button>
                <button type="button" id="insp-sock-plus" class="pob-btn mini" ${activeSockets >= maxS ? "disabled" : ""}>+</button>
              </div>
            </div>
            ${activeSockets > 0 ? `<div class="socket-slots-grid">${slotsHtml}</div>` : `<div class="muted" style="font-size:11px;">0 sockets ativos. Clique em + para adicionar.</div>`}
          </div>
        `;
      }

      // 3. Augment por item
      const augEntry = state.augments?.[key];
      const augObj = augEntry?.augment;
      const augLv = Math.max(1, Math.min(7, Number(augEntry?.level) || 7));
      const augStatSummary = augObj
        ? (augObj.c || []).map((c, idx) => `${augObj.l?.[augLv - 1]?.[idx] ?? ""} ${c}`.trim()).join(" · ")
        : "";
      const augHtml = `
        <div class="insp-augment-box">
          <div class="insp-augment-row">
            <span class="aug-lbl">AUGMENT</span>
            <button type="button" id="insp-pick-augment" class="pob-btn mini">${augObj ? `✨ ${augObj.n}` : "Add Augment"}</button>
            ${augObj ? `
              <select id="insp-augment-lvl" class="pob-select" style="width:auto;">
                ${[1, 2, 3, 4, 5, 6, 7].map(lv => `<option value="${lv}" ${lv === augLv ? "selected" : ""}>Lv ${lv}</option>`).join("")}
              </select>
              <button type="button" id="insp-clear-augment" class="pob-btn mini danger" title="Remover Augment">✕</button>
            ` : ""}
          </div>
          ${augObj ? `<div class="muted" style="font-size:11px;">${augStatSummary ? `${augStatSummary} — ` : ""}${augObj.d || ""}</div>` : ""}
        </div>`;
      extraHtml = `${starModsHtml}${sockHtml}${augHtml}`;
    }

    box.innerHTML = `
      <div class="insp-hero">
        <div class="insp-thumb">${thumb}</div>
        <div>
          <div class="insp-title sl-val r-${it.rarity}">${it.name}${curStars > 0 ? " " + "★".repeat(curStars) : ""}${scCount > 0 ? ` <span style="color:#c084fc;font-size:11px;">💎${scCount}</span>` : ""}</div>
          <div class="insp-sub">${lbl}${it.tier ? " • Tier " + it.tier : ""}${it.drop ? " • " + it.drop : ""}</div>
          ${itemRequirementInfo(it, key.startsWith("slot:") ? key.slice(5) : key)}
        </div>
      </div>
      <ul class="roll-list">${rollHtml}</ul>
      ${extraHtml}
    `;

    box.querySelectorAll(".roll-row.ranged").forEach(li => {
      li.addEventListener("click", e => {
        if (!e.target.classList.contains("roll-slider") && !e.target.classList.contains("roll-num-input")) li.classList.toggle("open");
      });
    });
    box.querySelectorAll(".roll-slider").forEach(sl => {
      sl.addEventListener("input", () => {
        const idx = Number(sl.dataset.ridx), v = Number(sl.value);
        if (!state.rolls[key]) state.rolls[key] = {};
        state.rolls[key][idx] = v;
        saveState();
        const li = sl.closest(".roll-row");
        const effV = isEquip && window.PoBEngine?.applyStarScaling
          ? window.PoBEngine.applyStarScaling(it.st[idx], v, curStars, it.rarity)
          : v;
        const sMark = effV !== v ? ` <span style="color:var(--gold);font-size:10px;">★</span>` : "";
        li.querySelector(".r-txt").innerHTML = `• ${formatStatLine(it.st[idx], effV)}${sMark}`;
        const numEl = li.querySelector(".roll-num-input");
        if (numEl) numEl.value = effV;
        recalcAll();
      });
    });
    box.querySelectorAll(".roll-num-input").forEach(inp => {
      inp.addEventListener("click", e => e.stopPropagation());
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.ridx);
        const typed = parseFloat(inp.value);
        if (!Number.isFinite(typed)) return;
        const stObj = it.st[idx];
        const scalable = isEquip && curStars > 0 && it.rarity !== "runeword" && window.PoBEngine?.isStarScalableStat?.(stObj);
        const storedBase = scalable ? (typed / (1 + curStars * 0.03)) : typed;
        if (!state.rolls[key]) state.rolls[key] = {};
        state.rolls[key][idx] = storedBase;
        saveState();
        const li = inp.closest(".roll-row");
        const effV = isEquip && window.PoBEngine?.applyStarScaling
          ? window.PoBEngine.applyStarScaling(stObj, storedBase, curStars, it.rarity)
          : storedBase;
        const sMark = scalable ? ` <span style="color:var(--gold);font-size:10px;">★</span>` : "";
        const txtEl = li?.querySelector(".r-txt");
        if (txtEl) txtEl.innerHTML = `• ${formatStatLine(stObj, effV)}${sMark}`;
        const slEl = li?.querySelector(".roll-slider");
        if (slEl && hasRange(stObj)) slEl.value = Math.max(stObj.min1, Math.min(stObj.max1, storedBase));
        recalcAll();
      });
    });

    // Eventos das Estrelas de Upgrade (0★–5★ = +8% por estrela)
    box.querySelectorAll(".insp-star-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        pushGearHistory(`Stars ${key}`);
        const n = Number(btn.dataset.st);
        if (n > 0) state.stars[key] = n;
        else delete state.stars[key];
        syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
      });
    });

    // Eventos das Estrelas reais (Satanic Crystal Modifiers)
    document.getElementById("insp-add-star")?.addEventListener("click", () => {
      pushGearHistory(`Add Star ${key}`);
      state.starMods ||= {};
      state.starMods[key] ||= [];
      if (state.starMods[key].length < 5) {
        const def = window.SATANIC_CRYSTAL_MODS?.[1] || window.SATANIC_CRYSTAL_MODS?.[0];
        state.starMods[key].push({ modId: def.id, value: Math.round((def.min + def.max) / 2) });
      }
      syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
    });
    box.querySelectorAll(".sm-mod-sel").forEach(sel => {
      sel.addEventListener("change", () => {
        pushGearHistory(`Star Mod ${key}`);
        const idx = Number(sel.dataset.smIdx);
        const def = window.SATANIC_CRYSTAL_BY_ID?.[sel.value];
        if (!def || !state.starMods?.[key]?.[idx]) return;
        state.starMods[key][idx] = { modId: def.id, value: Math.round((def.min + def.max) / 2) };
        clampItemSockets(it, key);
        syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
      });
    });
    box.querySelectorAll(".sm-mod-sl").forEach(sl => {
      sl.addEventListener("input", () => {
        const idx = Number(sl.dataset.smIdx);
        const val = Number(sl.value);
        const entry = state.starMods?.[key]?.[idx];
        if (!entry) return;
        entry.value = val;
        const def = window.SATANIC_CRYSTAL_BY_ID?.[entry.modId];
        const vEl = box.querySelector(`.sm-mod-val[data-sm-idx="${idx}"]`);
        if (vEl && def) vEl.textContent = `+${val}${def.unit}`;
        syncActiveSetupSnapshot(); saveState(); recalcAll();
      });
    });
    box.querySelectorAll(".sm-mod-del").forEach(btn => {
      btn.addEventListener("click", () => {
        pushGearHistory(`Remove Star ${key}`);
        const idx = Number(btn.dataset.smIdx);
        if (Array.isArray(state.starMods?.[key])) state.starMods[key].splice(idx, 1);
        clampItemSockets(it, key);
        syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
      });
    });

    // Eventos de quantidade de Sockets (Min..Max) e abertura do Modal Visual de Sockets
    document.getElementById("insp-sock-minus")?.addEventListener("click", () => {
      const { minS } = getItemSocketBounds(it, key, state.starMods?.[key] || []);
      const cur = getActiveSocketCount(it, key, state.starMods?.[key] || []);
      if (cur <= minS) return;
      pushGearHistory(`Sockets ${key}`);
      state.socketCounts ||= {};
      state.socketCounts[key] = cur - 1;
      clampItemSockets(it, key);
      syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
    });
    document.getElementById("insp-sock-plus")?.addEventListener("click", () => {
      const { maxS } = getItemSocketBounds(it, key, state.starMods?.[key] || []);
      const cur = getActiveSocketCount(it, key, state.starMods?.[key] || []);
      if (cur >= maxS) return;
      pushGearHistory(`Sockets ${key}`);
      state.socketCounts ||= {};
      state.socketCounts[key] = cur + 1;
      syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemInspector(key, lbl);
    });
    box.querySelectorAll("[data-open-sock]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sidx = Number(btn.dataset.openSock);
        openSocketPicker({ mode: "item", key, lbl, slotIdx: sidx, title: `${it.name} — Socket ${sidx + 1}` });
      });
    });
    const inspPickAug = document.getElementById("insp-pick-augment");
    if (inspPickAug) inspPickAug.addEventListener("click", () => openPicker(key, lbl, "augment"));
    const inspAugLvl = document.getElementById("insp-augment-lvl");
    if (inspAugLvl) {
      inspAugLvl.addEventListener("change", () => {
        if (!state.augments) state.augments = {};
        if (state.augments[key]) {
          pushGearHistory(`Augment Level ${key}`);
          state.augments[key].level = Math.max(1, Math.min(7, Number(inspAugLvl.value) || 7));
          syncActiveSetupSnapshot();
          saveState(); recalcAll(); renderItemInspector(key, lbl);
        }
      });
    }
    const inspClearAug = document.getElementById("insp-clear-augment");
    if (inspClearAug) {
      inspClearAug.addEventListener("click", () => {
        if (!state.augments?.[key]) return;
        pushGearHistory(`Clear Augment ${key}`);
        delete state.augments[key];
        syncActiveSetupSnapshot();
        saveState(); recalcAll(); renderItemInspector(key, lbl);
      });
    }
  }

  // ==================== ITEM / AUGMENT PICKER MODAL ====================
  const pickerModal = document.getElementById("picker-modal");
  const pickerSearch = document.getElementById("picker-search");
  const pickerGrid = document.getElementById("picker-grid");
  const pickerRarities = document.getElementById("picker-rarities");
  let pickerCtx = null, pickerRarity = "";

  // ==================== GEAR HISTORY (UNDO/REDO) & BATCH SWAPS ====================
  let gearUndoStack = [];
  let gearRedoStack = [];
  let batchMode = false;
  let stagedBatch = {}; // { [overrideKey]: { item, rolls, stars, sockets, augmentEntry, label, kind } }
  let pickerPostFilters = []; // [{ metric, min }]
  let pickerPreviewState = null; // { candidate, isRelic, isAugment, targetKey, rolls, stars, augLevel }

  function captureGearSnapshot() {
    return JSON.parse(JSON.stringify({
      gear: state.gear || {},
      rolls: state.rolls || {},
      stars: state.stars || {},
      starMods: state.starMods || {},
      socketCounts: state.socketCounts || {},
      sockets: state.sockets || {},
      augments: state.augments || {},
      augment: state.augment || null,
      augmentLevel: state.augmentLevel || 7
    }));
  }

  function restoreGearSnapshot(snap) {
    if (!snap) return;
    const copy = JSON.parse(JSON.stringify(snap));
    state.gear = copy.gear || {};
    state.rolls = copy.rolls || {};
    state.stars = copy.stars || {};
    state.starMods = copy.starMods || {};
    state.socketCounts = copy.socketCounts || {};
    state.sockets = copy.sockets || {};
    state.augments = copy.augments || {};
    state.augment = copy.augment || null;
    state.augmentLevel = copy.augmentLevel || 7;
    syncActiveSetupSnapshot();
    saveState();
    recalcAll();
    if (activeView === "view-items") renderItemsView();
    updateUndoRedoButtons();
  }

  // ==================== MODAL VISUAL DE SOCKETS (GEMAS / CRISTAIS / RUNAS) ====================
  const socketModal = document.getElementById("socket-picker-modal");
  const socketSearch = document.getElementById("socket-picker-search");
  const socketGrid = document.getElementById("socket-picker-grid");
  let socketPickerCtx = null;
  let socketFilterKind = "";
  let socketFilterTier = "";

  function openSocketPicker(ctx) {
    socketPickerCtx = ctx;
    socketFilterKind = "";
    socketFilterTier = "";
    if (socketSearch) socketSearch.value = "";
    const titleEl = document.getElementById("socket-picker-title");
    if (titleEl) titleEl.textContent = ctx.title || "Select Gem / Rune / Crystal";
    document.querySelectorAll("#socket-kind-tabs .pob-btn").forEach(b => b.classList.toggle("active", b.dataset.skind === ""));
    document.querySelectorAll("#socket-tier-tabs .pob-btn").forEach(b => b.classList.toggle("active", b.dataset.stier === ""));
    renderSocketPickerGrid();
    socketModal?.classList.add("open");
    socketSearch?.focus();
  }

  function renderSocketPickerGrid() {
    if (!socketGrid || !window.SOCKET_GEMS) return;
    const q = (socketSearch?.value || "").trim().toLowerCase();
    // Lista unificada (excluindo "none" e chaves legadas sem id próprio quando TIERED_GEMS_DB já existe)
    const legacyKeys = new Set(["ruby", "emerald", "diamond", "amethyst", "skull", "onyx", "topaz"]);
    const entries = Object.entries(window.SOCKET_GEMS).filter(([id, g]) => {
      if (id === "none" || legacyKeys.has(id)) return false;
      if (socketFilterKind && g.kind !== socketFilterKind) return false;
      if (socketFilterTier && String(g.tier || "") !== socketFilterTier) return false;
      if (q && !`${g.name || ""} ${g.label || ""} ${g.kind || ""} T${g.tier || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

    entries.sort((a, b) => {
      const order = { gem: 0, rune: 1, crystal: 2 };
      const oa = order[a[1].kind] ?? 3, ob = order[b[1].kind] ?? 3;
      if (oa !== ob) return oa - ob;
      if ((b[1].tier || 0) !== (a[1].tier || 0)) return (b[1].tier || 0) - (a[1].tier || 0);
      return (a[1].name || "").localeCompare(b[1].name || "");
    });

    socketGrid.innerHTML = entries.map(([id, g]) => {
      const sp = g.sprite ? getSpriteUrl(null, g.sprite) : null;
      const tierBadge = g.tier ? `T${g.tier}${g.tierLabel ? ` · ${g.tierLabel}` : ""}` : (g.kind || "");
      return `
        <button type="button" class="pick-card" data-sock-id="${id}">
          <div class="pick-thumb">${sp ? `<img src="${sp}" loading="lazy" />` : `<span>💎</span>`}</div>
          <div class="pick-meta">
            <div class="pick-name" style="color:${g.kind === "rune" ? "#fb923c" : (g.kind === "crystal" ? "#c084fc" : "#38bdf8")};">${g.name || id}</div>
            <div class="pick-sub">${tierBadge} · ${g.label}</div>
          </div>
        </button>
      `;
    }).join("") || `<div class="muted" style="padding:14px;">Nenhuma gema, runa ou cristal encontrado para esse filtro.</div>`;

    socketGrid.querySelectorAll(".pick-card").forEach(btn => {
      btn.addEventListener("click", () => applySocketSelection(btn.dataset.sockId));
    });
  }

  function applySocketSelection(gemId) {
    if (!socketPickerCtx) return;
    if (socketPickerCtx.mode === "tree") {
      state.treeSockets ||= {};
      if (!gemId || gemId === "none") delete state.treeSockets[socketPickerCtx.nodeId];
      else state.treeSockets[socketPickerCtx.nodeId] = gemId;
      saveState();
      recalcAll();
      drawTreeNow();
    } else if (socketPickerCtx.mode === "preview") {
      if (pickerPreviewState) {
        pickerPreviewState.sockets ||= [];
        pickerPreviewState.sockets[socketPickerCtx.slotIdx] = gemId || "none";
        renderPickerPreview();
      }
    } else if (socketPickerCtx.mode === "item") {
      const { key, lbl, slotIdx } = socketPickerCtx;
      pushGearHistory(`Socket ${key}`);
      state.sockets ||= {};
      state.sockets[key] ||= [];
      state.sockets[key][slotIdx] = gemId || "none";
      syncActiveSetupSnapshot();
      saveState();
      recalcAll();
      renderItemInspector(key, lbl);
    }
    socketModal?.classList.remove("open");
  }

  document.getElementById("socket-picker-close")?.addEventListener("click", () => socketModal?.classList.remove("open"));
  socketModal?.addEventListener("click", e => { if (e.target === socketModal) socketModal.classList.remove("open"); });
  socketSearch?.addEventListener("input", renderSocketPickerGrid);
  document.getElementById("socket-picker-clear")?.addEventListener("click", () => applySocketSelection("none"));
  document.querySelectorAll("#socket-kind-tabs .pob-btn").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#socket-kind-tabs .pob-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      socketFilterKind = b.dataset.skind || "";
      if (socketFilterKind === "crystal" && socketFilterTier) {
        socketFilterTier = "";
        document.querySelectorAll("#socket-tier-tabs .pob-btn").forEach(x => x.classList.toggle("active", x.dataset.stier === ""));
      }
      renderSocketPickerGrid();
    });
  });
  document.querySelectorAll("#socket-tier-tabs .pob-btn").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#socket-tier-tabs .pob-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      socketFilterTier = b.dataset.stier || "";
      renderSocketPickerGrid();
    });
  });

  function pushGearHistory(label = "") {
    gearUndoStack.push({ label, snap: captureGearSnapshot() });
    if (gearUndoStack.length > 40) gearUndoStack.shift();
    gearRedoStack = [];
    updateUndoRedoButtons();
  }

  function undoGear() {
    if (!gearUndoStack.length) return;
    const prev = gearUndoStack.pop();
    gearRedoStack.push({ label: prev.label, snap: captureGearSnapshot() });
    restoreGearSnapshot(prev.snap);
  }

  function redoGear() {
    if (!gearRedoStack.length) return;
    const next = gearRedoStack.pop();
    gearUndoStack.push({ label: next.label, snap: captureGearSnapshot() });
    restoreGearSnapshot(next.snap);
  }

  function updateUndoRedoButtons() {
    const u = document.getElementById("btn-gear-undo");
    const r = document.getElementById("btn-gear-redo");
    if (u) u.disabled = gearUndoStack.length === 0;
    if (r) r.disabled = gearRedoStack.length === 0;
  }

  function renderBatchBar() {
    const bar = document.getElementById("batch-staging-bar");
    const toggleBtn = document.getElementById("btn-batch-toggle");
    if (toggleBtn) toggleBtn.classList.toggle("active", batchMode);
    if (!bar) return;
    const keys = Object.keys(stagedBatch);
    if (!batchMode && !keys.length) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    if (!keys.length) {
      bar.innerHTML = `<span>📦 <strong>${T("items.batchMode")}</strong> — Clique em slots para preparar múltiplas trocas (incluindo augments) e simular o efeito combinado.</span>`;
      return;
    }
    const base = runCalc();
    const sim = runCalc(null, null, stagedBatch);
    const dpsDiff = base.dpsAvailable && sim.dpsAvailable ? sim.estDps - base.estDps : null;
    const hpDiff = sim.hp - base.hp;
    const fmtD = (v, suffix = "") => v === null ? T("side.dpsUnavailable") : `${v > 0 ? "+" : ""}${fmtCompact(v)}${suffix}`;
    const listTags = keys.map(k => `<span class="pf-chip">${stagedBatch[k].label || k} <button type="button" data-rm-batch="${k}">×</button></span>`).join("");
    bar.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;flex:1;">
        <strong>${keys.length}×:</strong> ${listTags}
        <span class="muted">|</span>
        <span>DPS: <strong class="${dpsDiff > 0 ? "delta-up" : (dpsDiff < 0 ? "delta-down" : "")}">${fmtD(dpsDiff)}</strong></span>
        <span>Life: <strong class="${hpDiff > 0 ? "delta-up" : (hpDiff < 0 ? "delta-down" : "")}">${fmtD(hpDiff)}</strong></span>
        <span>Fire/Cold/Light: <strong>${sim.effFire}/${sim.effCold}/${sim.effLight}%</strong></span>
      </div>
      <button type="button" id="btn-batch-apply" class="pob-btn mini gold">${T("items.batchApply", { n: keys.length })}</button>
      <button type="button" id="btn-batch-clear" class="pob-btn mini danger">${T("items.batchClear")}</button>
    `;
    bar.querySelectorAll("[data-rm-batch]").forEach(b => {
      b.addEventListener("click", () => { delete stagedBatch[b.dataset.rmBatch]; renderBatchBar(); });
    });
    document.getElementById("btn-batch-apply")?.addEventListener("click", applyBatchChanges);
    document.getElementById("btn-batch-clear")?.addEventListener("click", () => { stagedBatch = {}; renderBatchBar(); });
  }

  function applyBatchChanges() {
    const entries = Object.entries(stagedBatch);
    if (!entries.length) return;
    pushGearHistory(`Batch (${entries.length})`);
    for (const [k, entry] of entries) {
      if (k.startsWith("augment:")) {
        const slotKey = k.slice("augment:".length);
        state.augments ||= {};
        if (entry.augmentEntry?.augment) state.augments[slotKey] = entry.augmentEntry;
        else delete state.augments[slotKey];
      } else {
        if (entry.item && entry.item.rarity !== "empty") {
          state.gear[k] = entry.item;
          if (entry.rolls && Object.keys(entry.rolls).length) state.rolls[k] = { ...entry.rolls };
          else delete state.rolls[k];
          if (typeof entry.stars === "number") state.stars[k] = entry.stars;
          else delete state.stars[k];
          if (Array.isArray(entry.starMods) && entry.starMods.length) {
            state.starMods ||= {};
            state.starMods[k] = entry.starMods.map(m => ({ ...m }));
          } else if (state.starMods) delete state.starMods[k];
          if (Array.isArray(entry.sockets) && entry.sockets.length) state.sockets[k] = [...entry.sockets];
          else delete state.sockets[k];
          if (typeof entry.socketCount === "number") { state.socketCounts ||= {}; state.socketCounts[k] = entry.socketCount; }
          else if (state.socketCounts) delete state.socketCounts[k];
        } else {
          delete state.gear[k];
          delete state.rolls[k];
          delete state.stars[k];
          if (state.starMods) delete state.starMods[k];
          delete state.sockets[k];
          if (state.socketCounts) delete state.socketCounts[k];
        }
      }
    }
    stagedBatch = {};
    syncActiveSetupSnapshot();
    saveState();
    recalcAll();
    renderItemsView();
  }

  function getCalcMetric(calc, metric) {
    if (!calc) return 0;
    switch (metric) {
      case "dps": return calc.dpsAvailable ? calc.estDps : null;
      case "dotDps": return calc.estDotDps || 0;
      case "hp": return calc.hp;
      case "ehp": return calc.estEhp;
      case "ehpPhys": return calc.ehpByType?.physical ?? calc.estEhp;
      case "avoidEhp": return calc.avoidanceEhp ?? calc.estEhp;
      case "armor": return calc.totalArmor;
      case "avgRes": return calc.avgEffRes;
      case "fire": return calc.effFire;
      case "cold": return calc.effCold;
      case "light": return calc.effLight;
      case "arcane": return calc.effArcane;
      case "poison": return calc.effPoison;
      case "crit": return calc.effCritChance;
      case "ias": return calc.ias;
      case "fcr": return calc.fcr;
      case "lifeSteal": return calc.lifeSteal;
      case "moveSpeed": return calc.moveSpeed;
      case "mf": return calc.mf;
      case "str": return calc.totalStr;
      case "dex": return calc.totalDex;
      case "int": return calc.totalInt;
      case "vit": return calc.totalVit;
      case "skillLvl": return calc.skillEffLvl;
      default: return calc.estDps;
    }
  }

  function validDestinationsForSlot(key, fslot) {
    if (fslot === "ring") return [["slot:ring1", "RING I"], ["slot:ring2", "RING II"]];
    if (fslot === "weapon" || fslot === "offhand") return [["slot:weapon", "WEAPON"], ["slot:offhand", "OFF-HAND"]];
    if (fslot === "relic") return [0, 1, 2, 3, 4].map(i => [`relic:${i}`, `RELIC ${i + 1}`]);
    if (fslot === "potion") return [0, 1, 2, 3].map(i => [`potion:${i}`, `POTION ${i + 1}`]);
    return [[key, pickerCtx?.lbl || key]];
  }

  function openPicker(key, lbl, fslot) {
    pickerCtx = { key, lbl, fslot };
    pickerRarity = "";
    pickerPreviewState = null;
    pickerSearch.value = "";
    const rareButton = document.getElementById("picker-create-rare-charm");
    rareButton.hidden = !rareBasesForSlot(fslot);
    const rareType = { charm: "Charm", amulet: "Amulet", ring: "Ring", belt: "Belt" }[fslot];
    const existingRare = state.gear[key]?.rareCharmBase || state.gear[key]?.rareJewelleryBase;
    if (rareType) rareButton.textContent = `${existingRare ? "Edit" : "Create"} Rare ${rareType}`;
    pickerSearch.placeholder = fslot === "charm" ? "Search name or size (e.g. 3×3)" : "Search item name...";
    document.getElementById("picker-title").textContent = fslot === "augment" ? `Augment — ${lbl}` : `Equip — ${lbl}`;
    pickerRarities.style.display = (fslot === "relic" || fslot === "augment") ? "none" : "flex";
    pickerRarities.querySelectorAll(".pob-btn").forEach(b => b.classList.toggle("active", b.dataset.r === ""));
    const previewPane = document.getElementById("picker-preview-pane");
    if (previewPane) previewPane.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Selecione um candidato à esquerda para ver a prévia completa de impacto na build.</div>`;
    renderPostFilterChips();
    renderPickerList();
    pickerModal.classList.add("open");
    pickerSearch.focus();
  }

  function renderPostFilterChips() {
    const box = document.getElementById("pf-chips");
    const clr = document.getElementById("pf-clear");
    if (!box) return;
    if (clr) clr.hidden = pickerPostFilters.length === 0;
    box.innerHTML = pickerPostFilters.map((f, idx) =>
      `<span class="pf-chip">${T(`items.metric.${f.metric}`)} ≥ ${f.min} <button type="button" data-rm-pf="${idx}">×</button></span>`
    ).join("");
    box.querySelectorAll("[data-rm-pf]").forEach(b => {
      b.addEventListener("click", () => {
        pickerPostFilters.splice(Number(b.dataset.rmPf), 1);
        renderPostFilterChips();
        renderPickerList();
      });
    });
  }

  function renderPickerList() {
    if (!pickerCtx) return;
    const q = pickerSearch.value.trim().toLowerCase();
    const { key, fslot } = pickerCtx;
    const charmSizeQuery = fslot === "charm" ? /^(\d+)\s*[x×]\s*(\d+)$/.exec(q) : null;
    const sortMode = document.getElementById("picker-sort")?.value || "name";
    const impactMetric = document.getElementById("picker-impact-metric")?.value || "dps";
    const impactWrap = document.getElementById("picker-impact-wrap");
    if (impactWrap) impactWrap.hidden = sortMode !== "impact";

    const baseCalc = runCalc();

    if (fslot === "augment") {
      const list = FULL_AUGMENTS.filter(a => !q || a.n.toLowerCase().includes(q) || (a.d || "").toLowerCase().includes(q));
      const rows = list.map(a => {
        const sim = runCalc(null, null, { [`augment:${key}`]: { augmentEntry: { augment: a, level: state.augments?.[key]?.level || 7 } } });
        const bVal = getCalcMetric(baseCalc, impactMetric);
        const sVal = getCalcMetric(sim, impactMetric);
        const diff = (bVal !== null && sVal !== null) ? (sVal - bVal) : 0;
        return { entry: a, sim, diff };
      }).filter(r => pickerPostFilters.every(f => {
        const v = getCalcMetric(r.sim, f.metric);
        return v !== null && v >= f.min;
      }));

      if (sortMode === "impact") {
        rows.sort((a, b) => b.diff - a.diff || a.entry.n.localeCompare(b.entry.n));
      } else {
        rows.sort((a, b) => a.entry.n.localeCompare(b.entry.n));
      }

      pickerGrid.innerHTML = rows.map((r, idx) => `
        <button type="button" class="pick-card ${pickerPreviewState?.candidate === r.entry ? "selected" : ""}" data-pidx="${idx}">
          <div class="pick-meta">
            <div class="pick-name" style="color:var(--purple);">✨ ${r.entry.n}</div>
            <div class="pick-sub">${r.entry.d || ""}</div>
            ${r.diff !== 0 ? `<div class="${r.diff > 0 ? "delta-up" : "delta-down"}">${r.diff > 0 ? "+" : ""}${fmtCompact(r.diff)} ${T(`items.metric.${impactMetric}`)}</div>` : ""}
          </div>
        </button>
      `).join("") || `<div class="muted" style="padding:14px;">Nenhum augment compatível encontrado.</div>`;

      pickerGrid.querySelectorAll(".pick-card").forEach(b => {
        b.addEventListener("click", () => {
          const entry = rows[Number(b.dataset.pidx)].entry;
          pickerPreviewState = {
            candidate: entry,
            isAugment: true,
            isRelic: false,
            targetKey: key,
            augLevel: state.augments?.[key]?.level || 7,
            rolls: {},
            stars: 0
          };
          pickerGrid.querySelectorAll(".pick-card").forEach(x => x.classList.remove("selected"));
          b.classList.add("selected");
          renderPickerPreview();
        });
      });
      return;
    }

    const isRelic = fslot === "relic";
    const charmCandidates = fslot === "charm" ? Object.values(HS_ITEMS_DB)
      .filter(({ metadata, hidden }) => metadata.type === "Charm" && !hidden)
      .map(({ metadata: m, stats }) => ({
        k: m.tkey, n: m.name, slot: "charm", r: m.rarity === "Satanic Set" ? "set" : m.rarity.toLowerCase(),
        tier: m.tier, lvl: m.lvlreq, width: m.Width, height: m.Height, st: stats
      })).concat(CHARM_CATALOG_EXTRA) : null;
    const charmOccupied = charmCandidates
      ? equippedCharms().filter(charm => charm.key !== key).reduce((mask, charm) => mask | charm.mask, 0n)
      : 0n;
    const hasWargod = (state.incarnation || []).includes(737);
    const activeMainSkill = resolveMainSkillInfo();
    const mainTagsL = (activeMainSkill?.meta?.tags || []).map(t => String(t).toLowerCase());
    const skillReqMelee = !hasWargod && mainTagsL.includes("melee") && !mainTagsL.includes("ranged");
    const skillReqRanged = !hasWargod && mainTagsL.includes("ranged") && !mainTagsL.includes("melee");
    const MELEE_WEP_TOKENS = ["melee", "claw", "polearm", "chainsaw", "universal", "sword", "axe", "mace", "dagger", "flail", "hammer", "spear", "spellblade"];
    const RANGED_WEP_TOKENS = ["bow", "crossbow", "gun", "throwing", "universal"];
    const isWeaponCompatibleWithSkill = it => {
      if (!skillReqMelee && !skillReqRanged) return true;
      const isShield = it.sub === "shield";
      if (isShield) return true;
      const wepInfo = ITEM_WEAPON_DETAILS?.[it.k];
      const combined = `${it.sub || ""} ${wepInfo?.type || ""}`.toLowerCase();
      if (skillReqMelee) return MELEE_WEP_TOKENS.some(tok => combined.includes(tok));
      if (skillReqRanged) return RANGED_WEP_TOKENS.some(tok => combined.includes(tok));
      return true;
    };

    const rawList = isRelic
      ? FULL_RELICS.filter(r => !q || r.n.toLowerCase().includes(q) || (r.td || "").toLowerCase().includes(q))
      : (charmCandidates || EQUIPMENT_CATALOG).filter(it => {
          const slot = it.slot === "body"
            ? ({ gloves: "gloves", boots: "boots", helm: "helm", belt: "belt", shield: "offhand" }[it.sub] || it.slot)
            : it.slot;
          const slots = it.slots || [slot];
          const sm = slots.includes(fslot) || (fslot === "offhand" && slots.includes("weapon"));
          if (!sm) return false;
          if (pickerRarity && it.r !== pickerRarity) return false;
          if (charmSizeQuery) {
            return it.width === Number(charmSizeQuery[1]) && it.height === Number(charmSizeQuery[2]);
          }
          if (q && !it.n.toLowerCase().includes(q)) return false;
          return true;
        });

    const placements = charmCandidates
      ? new Map(rawList.map(item => [item, findCharmPlacement(key, item, charmOccupied)]))
      : null;

    const needSimAll = sortMode === "impact" || pickerPostFilters.length > 0;
    const bMetric = getCalcMetric(baseCalc, impactMetric);

    let enriched = rawList.map(e => {
      const fits = !placements || !!placements.get(e);
      const wepOk = (fslot !== "weapon" && fslot !== "offhand") || isWeaponCompatibleWithSkill(e);
      const usable = fits && wepOk;
      const dest = placements ? placements.get(e) : key;
      let sim = null;
      let diff = 0;
      if (usable && (needSimAll || (!isRelic && e.st?.length))) {
        sim = runCalc({ overrideKey: dest || key, item: catalogToItem(e, isRelic) });
        const sVal = getCalcMetric(sim, impactMetric);
        if (bMetric !== null && sVal !== null) diff = sVal - bMetric;
      }
      return { entry: e, fits, wepOk, usable, dest, sim, diff };
    });

    if (pickerPostFilters.length > 0) {
      enriched = enriched.filter(r => r.usable && r.sim && pickerPostFilters.every(f => {
        const v = getCalcMetric(r.sim, f.metric);
        return v !== null && v >= f.min;
      }));
    }

    if (sortMode === "impact") {
      // Compatíveis primeiro (maiores ganhos -> neutros -> perdas), depois incompatíveis apagadas
      enriched.sort((a, b) => Number(b.usable) - Number(a.usable) || b.diff - a.diff || a.entry.n.localeCompare(b.entry.n));
    } else if (sortMode === "level") {
      enriched.sort((a, b) => Number(b.usable) - Number(a.usable) || (Number(a.entry.lvl) || 0) - (Number(b.entry.lvl) || 0) || a.entry.n.localeCompare(b.entry.n));
    } else {
      enriched.sort((a, b) => Number(b.usable) - Number(a.usable) || a.entry.n.localeCompare(b.entry.n));
    }

    const sliced = enriched.slice(0, 120);
    pickerGrid.innerHTML = sliced.map((r, idx) => {
      const e = r.entry;
      const sp = getSpriteUrl(e.k, e.s);
      const runes = e.r === "runeword" ? renderRuneSequence(e.k) : "";
      const th = runes || (sp ? `<img src="${sp}" loading="lazy" />` : `<span>${isRelic ? "🩸" : "⚔️"}</span>`);
      let delta = "";
      if (r.fits && r.sim) {
        const badges = [];
        const ppMetrics = new Set(["avgRes", "fire", "cold", "light", "arcane", "poison", "crit", "ias", "fcr", "lifeSteal", "moveSpeed", "mf"]);
        if (sortMode === "impact" && r.diff !== 0) {
          const isPp = ppMetrics.has(impactMetric);
          badges.push(`<span class="pick-badge ${r.diff > 0 ? "pos" : "neg"}">${r.diff > 0 ? "+" : ""}${fmtCompact(r.diff)}${isPp ? "pp" : ""} ${T(`items.metric.${impactMetric}`)}</span>`);
        }
        if (baseCalc.dpsAvailable && baseCalc.estDps > 0 && r.sim.dpsAvailable && !(sortMode === "impact" && impactMetric === "dps")) {
          const pct = Math.round(((r.sim.estDps - baseCalc.estDps) / baseCalc.estDps) * 100);
          if (pct !== 0) badges.push(`<span class="pick-badge ${pct > 0 ? "pos" : "neg"}">${pct > 0 ? "+" : ""}${pct}% DPS</span>`);
        }
        if (baseCalc.estEhp > 0 && !(sortMode === "impact" && impactMetric === "ehp")) {
          const ehpPct = Math.round(((r.sim.estEhp - baseCalc.estEhp) / baseCalc.estEhp) * 100);
          if (ehpPct !== 0) badges.push(`<span class="pick-badge ${ehpPct > 0 ? "pos" : "neg"}">${ehpPct > 0 ? "+" : ""}${ehpPct}% eHP</span>`);
        }
        if (badges.length) delta = `<div class="pick-sub-badges">${badges.join("")}</div>`;
      }
      const isSel = pickerPreviewState?.candidate === e;
      const incompatNote = !r.wepOk ? `<div class="pick-incompat-note">⚠️ Incompatível com ${activeMainSkill?.name || "skill"} (requer Wargod)</div>` : "";
      return `
        <button type="button" class="pick-card ${isSel ? "selected" : ""} ${!r.wepOk ? "pick-incompat" : ""}" data-pidx="${idx}" ${r.usable ? "" : "disabled"}>
          <div class="pick-thumb">${th}</div>
          <div class="pick-meta">
            <div class="pick-name sl-val r-${e.r || "satanic"}">${e.n}</div>
            <div class="pick-sub">${isRelic ? (e.tn || "Relic") : `${e.r || ""}${e.tier ? " • " + e.tier : ""}${e.lvl ? " • Lv " + e.lvl : ""}`}</div>
            ${charmCandidates ? `<div class="pick-sub">${e.width}×${e.height}${r.fits ? "" : " · Choose another cell"}</div>` : ""}
            ${itemRequirementInfo(e, fslot)}
            ${incompatNote}
            ${delta}
          </div>
        </button>
      `;
    }).join("");

    if (!sliced.length) {
      pickerGrid.textContent = fslot === "gloves" && pickerRarity === "runeword"
        ? "No glove runewords are listed in the Season 10 recipe catalog."
        : "No compatible items found.";
    }

    pickerGrid.querySelectorAll(".pick-card").forEach(b => {
      b.addEventListener("click", () => {
        const rec = sliced[Number(b.dataset.pidx)];
        if (!rec || !rec.usable) return;
        const itemObj = catalogToItem(rec.entry, isRelic);
        const initRolls = {};
        (itemObj.st || []).forEach((st, i) => {
          if (hasRange(st)) initRolls[i] = Math.round((st.min1 + st.max1) / 2);
        });
        const initBounds = getItemSocketBounds(itemObj, rec.dest || key, []);
        pickerPreviewState = {
          candidate: rec.entry,
          itemObj,
          isRelic,
          isAugment: false,
          targetKey: rec.dest || key,
          rolls: initRolls,
          stars: 0,
          starMods: [],
          sockets: [],
          socketCount: initBounds.maxS
        };
        pickerGrid.querySelectorAll(".pick-card").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        renderPickerPreview();
      });
    });
  }

  function renderPickerPreview() {
    const pane = document.getElementById("picker-preview-pane");
    if (!pane || !pickerPreviewState || !pickerCtx) return;
    const ps = pickerPreviewState;
    const { fslot } = pickerCtx;
    const destOptions = validDestinationsForSlot(ps.targetKey, fslot);
    const curItem = ps.isAugment ? state.augments?.[ps.targetKey]?.augment : state.gear[ps.targetKey];

    const baseCalc = runCalc();
    function getPreviewActiveSockets() {
      const { minS, maxS } = getItemSocketBounds(ps.itemObj, ps.targetKey, ps.starMods || []);
      if (maxS <= 0) return { minS: 0, maxS: 0, active: 0 };
      const cur = typeof ps.socketCount === "number" ? ps.socketCount : maxS;
      const active = Math.max(minS, Math.min(maxS, Math.floor(cur)));
      return { minS, maxS, active };
    }
    let simCalc;
    if (ps.isAugment) {
      simCalc = runCalc(null, null, { [`augment:${ps.targetKey}`]: { augmentEntry: { augment: ps.candidate, level: ps.augLevel } } });
    } else {
      const { active } = getPreviewActiveSockets();
      simCalc = runCalc({
        overrideKey: ps.targetKey,
        item: ps.itemObj,
        rolls: ps.rolls,
        stars: ps.stars || 0,
        starMods: ps.starMods || [],
        sockets: (ps.sockets || []).slice(0, active),
        preserveEnhancements: false
      });
    }

    const destSelectHtml = destOptions.length > 1
      ? `<select id="pv-dest-slot" class="pob-select">${destOptions.map(([k, l]) => `<option value="${k}" ${k === ps.targetKey ? "selected" : ""}>${l}</option>`).join("")}</select>`
      : `<strong>${destOptions[0]?.[1] || ps.targetKey}</strong>`;

    // Validação de Runeword se aplicável (match por id ou nome sem sufixo " (Runeword)")
    let rwInfoHtml = "";
    if (!ps.isAugment && ps.itemObj?.rarity === "runeword") {
      const cleanName = String(ps.itemObj.name || "").replace(/\s*\(Runeword\)\s*$/i, "").toLowerCase();
      const rw = (typeof FULL_RUNEWORDS !== "undefined")
        ? FULL_RUNEWORDS.find(x => x.id === ps.itemObj.k || x.name.toLowerCase() === cleanName)
        : null;
      if (rw) {
        rwInfoHtml = `<div class="preview-source-box" style="border-color:#ea580c;"><strong>🔮 Runeword (${rw.sockets}s):</strong> ${rw.runes.map(r => `<code>${r}</code>`).join(" ")}<br/><span class="muted">Bases válidas: ${rw.bases.join(", ")}</span></div>`;
      }
    }

    // Controles de Rolls e Estrelas na prévia
    function buildAugmentDetailHtml(aug, lv) {
      if (!aug) return "";
      const lvlIdx = Math.max(0, Math.min((aug.l?.length || 1) - 1, (Number(lv) || 1) - 1));
      const vals = aug.l?.[lvlIdx] || [];
      const badges = [];
      if (aug.p) {
        if (aug.p.t) badges.push(`⚡ ${aug.p.t}`);
        if (aug.p.c) badges.push(`🎲 ${aug.p.c}`);
        if (aug.p.b) badges.push(`⏱️ Buff ${aug.p.b}`);
      } else {
        badges.push("✨ Passivo");
      }
      const pills = (aug.c || []).map((col, i) => `<span class="aug-stat-pill">${col}: <strong>${vals[i] ?? "—"}</strong></span>`).join("");
      return `
        <div class="aug-meta-badges">${badges.map(b => `<span class="aug-badge">${b}</span>`).join("")}</div>
        <div class="muted" style="font-size:11.5px;line-height:1.45;">${aug.d || ""}</div>
        ${pills ? `<div class="aug-stat-pills">${pills}</div>` : ""}
      `;
    }
    let controlsHtml = "";
    if (ps.isAugment) {
      const maxLv = Math.max(1, ps.candidate.l?.length || 7);
      controlsHtml = `
        <div class="stars-bar">
          <span>Augment Level: <strong id="pv-aug-lvl-lbl">Lv ${ps.augLevel}</strong></span>
          <input type="range" id="pv-aug-lvl" min="1" max="${maxLv}" step="1" value="${ps.augLevel}" style="width:140px;accent-color:var(--gold);" />
        </div>
        <div id="pv-aug-details">${buildAugmentDetailHtml(ps.candidate, ps.augLevel)}</div>
      `;
    } else {
      const isEquipPreview = ps.targetKey.startsWith("slot:");
      const { minS: pvMinS, maxS: pvMaxS, active: pvActiveS } = getPreviewActiveSockets();
      const rangedHtml = (ps.itemObj.st || []).map((st, idx) => {
        if (isEquipPreview && st.sid === "socketed_flat") {
          return `<div class="roll-row">• ${formatStatLine(st, pvActiveS)}</div>`;
        }
        const baseVal = typeof ps.rolls[idx] === "number" ? ps.rolls[idx] : (st.min1 ?? 0);
        const effVal = isEquipPreview && window.PoBEngine?.applyStarScaling
          ? window.PoBEngine.applyStarScaling(st, baseVal, ps.stars || 0, ps.itemObj.rarity)
          : baseVal;
        const starMark = effVal !== baseVal ? ` <span style="color:var(--gold);font-size:10px;">★</span>` : "";
        if (!hasRange(st)) return `<div class="roll-row">• ${formatStatLine(st, effVal)}${starMark}</div>`;
        const step = Number.isInteger(st.min1) && Number.isInteger(st.max1) ? 1 : 0.1;
        return `
          <div class="roll-row ranged open" style="margin-bottom:3px;">
            <div class="roll-top"><span class="pv-r-txt" data-ridx="${idx}">• ${formatStatLine(st, effVal)}${starMark}</span><span class="roll-rng">${st.min1}–${st.max1}</span></div>
            <div class="roll-slider-box"><input type="range" class="roll-slider pv-roll-sl" data-ridx="${idx}" min="${st.min1}" max="${st.max1}" step="${step}" value="${baseVal}" /><span class="roll-rng pv-r-val" data-ridx="${idx}">${effVal}</span></div>
          </div>
        `;
      }).join("") || (ps.itemObj.stats || []).map(s => `<div class="roll-row">• ${s}</div>`).join("");

      let pvEnhHtml = "";
      if (isEquipPreview && ps.itemObj.rarity !== "runeword") {
        const allScMods = window.SATANIC_CRYSTAL_MODS || [];
        const cats = [...new Set(allScMods.map(m => m.cat))];
        const buildOpts = selId => cats.map(cat => `<optgroup label="${cat}">${allScMods.filter(m => m.cat === cat).map(m => `<option value="${m.id}" ${m.id === selId ? "selected" : ""}>${m.name} (${m.min === m.max ? m.min : `${m.min}–${m.max}`}${m.unit})</option>`).join("")}</optgroup>`).join("");
        const pvStars = ps.starMods || [];
        const starRows = pvStars.map((sm, idx) => {
          const def = window.SATANIC_CRYSTAL_BY_ID?.[sm.modId] || allScMods[0];
          const curVal = Number.isFinite(Number(sm.value)) ? Number(sm.value) : (def ? Math.round((def.min + def.max) / 2) : 0);
          return `
            <div class="star-mod-row">
              <div class="star-mod-top">
                <span style="color:var(--gold);font-weight:700;">★${idx + 1}</span>
                <select class="pob-select pv-sm-sel" data-pv-sm="${idx}">${buildOpts(def?.id)}</select>
                <button type="button" class="pob-btn mini danger pv-sm-del" data-pv-sm="${idx}">✕</button>
              </div>
              ${def && def.max > def.min ? `<div class="star-mod-slider-row"><input type="range" class="pv-sm-sl" data-pv-sm="${idx}" min="${def.min}" max="${def.max}" step="1" value="${curVal}" /><span class="roll-rng pv-sm-val" data-pv-sm="${idx}">+${curVal}${def.unit}</span></div>` : ""}
            </div>
          `;
        }).join("");
        pvEnhHtml += `
          <div class="stars-bar" style="margin-top:6px;">
            <span>★ Stars (${ps.stars || 0}★ = +${(ps.stars || 0) * 3}%):</span>
            <div>${[0, 1, 2, 3, 4, 5].map(n => `<button type="button" class="star-btn pv-star-btn ${n <= (ps.stars || 0) && n > 0 ? "lit" : (n === 0 && !(ps.stars || 0) ? "lit" : "")}" data-st="${n}">${n === 0 ? "0★" : "★"}</button>`).join("")}</div>
          </div>
          <div class="star-mods-box" style="margin-top:6px;">
            <div class="star-mods-head">
              <span>💎 Satanic Crystal (${pvStars.length}/5)</span>
              <button type="button" id="pv-add-star" class="pob-btn mini gold" ${pvStars.length < 5 ? "" : "disabled"}>+ 💎 Crystal</button>
            </div>
            ${starRows}
          </div>
        `;
      }
      if (isEquipPreview && pvMaxS > 0 && window.SOCKET_GEMS) {
        const pvSocks = ps.sockets || [];
        const slotsHtml = Array.from({ length: pvActiveS }, (_, i) => {
          const gk = pvSocks[i] || "none";
          const gv = gk !== "none" ? window.SOCKET_GEMS[gk] : null;
          const sp = gv?.sprite ? getSpriteUrl(null, gv.sprite) : null;
          return `
            <button type="button" class="socket-slot-btn ${gv ? "filled" : ""}" data-pv-sock="${i}" title="${(gv ? gv.label : T("sockets.clickToEquip")).replace(/"/g, "&quot;")}">
              <span class="socket-slot-icon">${sp ? `<img src="${sp}" alt="" />` : (gv ? "💎" : "○")}</span>
              <span style="min-width:0;flex:1;"><div class="socket-slot-name">${gv ? (gv.name || gv.label.split(" ")[0]) : `S${i + 1}`}</div></span>
            </button>
          `;
        }).join("");
        pvEnhHtml += `
          <div class="socket-section-box" style="margin-top:6px;">
            <div class="socket-count-bar">
              <span><strong>Sockets:</strong> ${pvActiveS} <span class="muted">(${pvMinS}–${pvMaxS})</span></span>
              <div style="display:flex;gap:4px;">
                <button type="button" id="pv-sock-minus" class="pob-btn mini" ${pvActiveS <= pvMinS ? "disabled" : ""}>−</button>
                <button type="button" id="pv-sock-plus" class="pob-btn mini" ${pvActiveS >= pvMaxS ? "disabled" : ""}>+</button>
              </div>
            </div>
            ${pvActiveS > 0 ? `<div class="socket-slots-grid">${slotsHtml}</div>` : ""}
          </div>
        `;
      }

      controlsHtml = `<div style="flex:1 1 auto;min-height:210px;max-height:42vh;overflow-y:auto;margin-top:8px;padding-right:4px;">${rangedHtml}${pvEnhHtml}</div>`;
    }

    function buildCompareRows(bCalc, sCalc) {
      return [
        { id: "dps", label: T("items.metric.dps"), cur: bCalc.dpsAvailable ? bCalc.estDps : null, nxt: sCalc.dpsAvailable ? sCalc.estDps : null, fmt: v => v === null ? T("side.dpsUnavailable") : fmtCompact(v), unit: "", sids: ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "all_skills_flat", "fire_skill_dmg_percent", "cold_skill_dmg_percent", "lightning_skill_dmg_percent", "arcane_skill_dmg_percent", "poison_skill_dmg_percent", "magic_skill_dmg_percent"] },
        { id: "skillLvl", label: T("items.metric.skillLvl"), cur: bCalc.skillEffLvl, nxt: sCalc.skillEffLvl, fmt: v => `Lv ${v}`, unit: "", sids: ["all_skills_flat", "all_skills_flat_class", "physical_skills_flat"] },
        { id: "hp", label: T("items.metric.hp"), cur: bCalc.hp, nxt: sCalc.hp, fmt: fmtCompact, unit: "", sids: ["life_flat", "life_percent", "vitality_flat"] },
        { id: "ehp", label: T("items.metric.ehp"), cur: bCalc.estEhp, nxt: sCalc.estEhp, fmt: fmtCompact, unit: "", sids: ["life_flat", "defense_base", "reduced_physical_dmg_taken_percent", "all_resist_percent"] },
        { id: "fire", label: T("items.metric.fire"), cur: bCalc.effFire, nxt: sCalc.effFire, fmt: v => `${v}%`, unit: "pp", sids: ["fire_resist_percent", "all_resist_percent"] },
        { id: "cold", label: T("items.metric.cold"), cur: bCalc.effCold, nxt: sCalc.effCold, fmt: v => `${v}%`, unit: "pp", sids: ["cold_resist_percent", "all_resist_percent"] },
        { id: "light", label: T("items.metric.light"), cur: bCalc.effLight, nxt: sCalc.effLight, fmt: v => `${v}%`, unit: "pp", sids: ["lightning_resist_percent", "all_resist_percent"] },
        { id: "arcane", label: T("items.metric.arcane"), cur: bCalc.effArcane, nxt: sCalc.effArcane, fmt: v => `${v}%`, unit: "pp", sids: ["arcane_resist_percent", "all_resist_percent"] },
        { id: "poison", label: T("items.metric.poison"), cur: bCalc.effPoison, nxt: sCalc.effPoison, fmt: v => `${v}%`, unit: "pp", sids: ["poison_resist_percent", "all_resist_percent"] },
        { id: "armor", label: "Armor", cur: bCalc.totalArmor, nxt: sCalc.totalArmor, fmt: fmtCompact, unit: "", sids: ["defense_base", "enhanced_defense_percent", "armor_flat"] },
        { id: "crit", label: "Crit Chance", cur: bCalc.effCritChance, nxt: sCalc.effCritChance, fmt: v => `${v}%`, unit: "pp", sids: ["critical_strike_chance_percent", "crit_chance_percent"] },
        { id: "ias", label: "Attack Speed", cur: bCalc.ias, nxt: sCalc.ias, fmt: v => `+${v}%`, unit: "pp", sids: ["attack_speed_percent", "total_attack_speed_percent"] },
        { id: "ls", label: "Life Steal", cur: bCalc.lifeSteal, nxt: sCalc.lifeSteal, fmt: v => `${v}%`, unit: "pp", sids: ["life_stolen_per_hit_percent"] }
      ];
    }

    function computePreviewSim() {
      if (ps.isAugment) {
        return runCalc(null, null, { [`augment:${ps.targetKey}`]: { augmentEntry: { augment: ps.candidate, level: ps.augLevel } } });
      }
      const { active } = getPreviewActiveSockets();
      return runCalc({
        overrideKey: ps.targetKey,
        item: ps.itemObj,
        rolls: ps.rolls,
        stars: ps.stars || 0,
        starMods: ps.starMods || [],
        sockets: (ps.sockets || []).slice(0, active),
        preserveEnhancements: false
      });
    }

    function renderDiffTableOnly(sCalc) {
      const rows = buildCompareRows(baseCalc, sCalc);
      const tbody = document.getElementById("pv-diff-tbody");
      if (!tbody) return;
      const html = rows
        .filter(r => r.id === "dps" || r.id === "hp" || (r.cur !== null && r.nxt !== null && r.nxt !== r.cur))
        .map((r, idx) => {
          const diff = (r.cur !== null && r.nxt !== null) ? Math.round((r.nxt - r.cur) * 10) / 10 : null;
          const diffStr = diff === null ? "—" : (diff === 0 ? "0" : `${diff > 0 ? "+" : ""}${r.unit === "pp" ? diff + "pp" : fmtCompact(diff)}`);
          const cls = diff > 0 ? "delta-up" : (diff < 0 ? "delta-down" : "muted");
          return `<tr class="diff-clickable" data-diff-idx="${idx}" data-row-id="${r.id}"><td>${r.label}</td><td>${r.fmt(r.cur)}</td><td>${r.fmt(r.nxt)}</td><td class="${cls}">${diffStr}</td></tr>`;
        }).join("");
      tbody.innerHTML = html || `<tr><td colspan="4" class="muted">${T("items.noImpact")}</td></tr>`;

      tbody.querySelectorAll("tr.diff-clickable").forEach(tr => {
        tr.addEventListener("click", () => {
          const row = rows.find(x => x.id === tr.dataset.rowId);
          const box = document.getElementById("pv-source-diff");
          if (!row || !box) return;
          const agg = list => {
            const m = new Map();
            for (const s of list) {
              const k = `${s.source}|${s.name}`;
              const prev = m.get(k);
              if (prev) prev.value = Math.round((prev.value + Number(s.value || 0)) * 100) / 100;
              else m.set(k, { source: s.source, name: s.name, value: Number(s.value || 0) });
            }
            return m;
          };
          const bMap = agg(baseCalc.getSources(row.sids));
          const aMap = agg(sCalc.getSources(row.sids));
          const lines = [];
          for (const [k, s] of aMap.entries()) {
            if (!bMap.has(k)) lines.push(`<div class="delta-up">+ Entrou: [${s.source}] ${s.name} (${s.value > 0 ? "+" : ""}${s.value})</div>`);
            else if (bMap.get(k).value !== s.value) lines.push(`<div style="color:var(--gold);">~ Mudou: [${s.source}] ${s.name} (${bMap.get(k).value} → ${s.value})</div>`);
          }
          for (const [k, s] of bMap.entries()) {
            if (!aMap.has(k)) lines.push(`<div class="delta-down">− Saiu: [${s.source}] ${s.name} (${s.value > 0 ? "+" : ""}${s.value})</div>`);
          }
          if (!lines.length) lines.push(`<div class="muted">Alteração indireta por interação combinada (ex: multiplicadores de atributos, cap de resistência/crítico ou escalonamento da skill).</div>`);
          else lines.push(`<div class="muted" style="margin-top:4px;font-size:10.5px;">Nota: o total final também inclui interações combinadas (caps, multiplicadores e conversão de atributos).</div>`);
          box.innerHTML = `<strong>${row.label}</strong>${lines.join("")}`;
          box.hidden = false;
        });
      });
    }

    pane.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <strong style="color:var(--gold);font-size:12px;">${T("items.previewTitle")}</strong>
        <span class="sl-val r-${ps.isAugment ? "angelic" : (ps.itemObj.rarity || "satanic")}">${ps.isAugment ? ps.candidate.n : ps.itemObj.name}</span>
      </div>
      <div style="font-size:11.5px;display:flex;flex-direction:column;gap:4px;">
        <div><span class="muted">${T("items.targetSlot")}</span> ${destSelectHtml}</div>
        <div><span class="muted">${T("items.replacing")}</span> <strong>${curItem ? (curItem.name || curItem.n) : T("items.empty")}</strong></div>
      </div>
      ${rwInfoHtml}
      ${controlsHtml}
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
        <table class="preview-diff-table">
          <thead><tr><th>${T("items.col.stat")}</th><th>${T("items.col.current")}</th><th>${T("items.col.after")}</th><th>${T("items.col.diff")}</th></tr></thead>
          <tbody id="pv-diff-tbody"></tbody>
        </table>
        <div class="muted" style="font-size:10.5px;">${T("items.clickDiffHint")}</div>
        <div id="pv-source-diff" class="preview-source-box" hidden></div>
      </div>
      <div style="display:flex;gap:6px;margin-top:8px;padding-top:6px;">
        <button type="button" id="pv-add-build" class="pob-btn gold" style="flex:1;">✅ ${T("items.addToBuild")}</button>
        ${batchMode ? `<button type="button" id="pv-stage-batch" class="pob-btn">${T("items.queueBatch")}</button>` : ""}
      </div>
    `;

    renderDiffTableOnly(simCalc);

    document.getElementById("pv-dest-slot")?.addEventListener("change", e => {
      ps.targetKey = e.target.value;
      const { minS, maxS } = getItemSocketBounds(ps.itemObj, ps.targetKey, ps.starMods || []);
      ps.socketCount = Math.max(minS, Math.min(maxS, ps.socketCount ?? maxS));
      if (Array.isArray(ps.sockets) && ps.sockets.length > ps.socketCount) ps.sockets = ps.sockets.slice(0, ps.socketCount);
      renderPickerPreview();
    });
    document.getElementById("pv-aug-lvl")?.addEventListener("input", e => {
      ps.augLevel = Number(e.target.value);
      const lbl = document.getElementById("pv-aug-lvl-lbl");
      if (lbl) lbl.textContent = `Lv ${ps.augLevel}`;
      const det = document.getElementById("pv-aug-details");
      if (det) det.innerHTML = buildAugmentDetailHtml(ps.candidate, ps.augLevel);
      renderDiffTableOnly(computePreviewSim());
    });
    pane.querySelectorAll(".pv-roll-sl").forEach(sl => {
      sl.addEventListener("input", () => {
        const idx = Number(sl.dataset.ridx);
        const val = Number(sl.value);
        ps.rolls[idx] = val;
        const stObj = ps.itemObj.st?.[idx];
        const effVal = stObj && ps.targetKey.startsWith("slot:") && window.PoBEngine?.applyStarScaling
          ? window.PoBEngine.applyStarScaling(stObj, val, ps.stars, ps.itemObj.rarity)
          : val;
        const starMark = effVal !== val ? ` <span style="color:var(--gold);font-size:10px;">★</span>` : "";
        const txt = pane.querySelector(`.pv-r-txt[data-ridx="${idx}"]`);
        const vEl = pane.querySelector(`.pv-r-val[data-ridx="${idx}"]`);
        if (txt && stObj) txt.innerHTML = `• ${formatStatLine(stObj, effVal)}${starMark}`;
        if (vEl) vEl.textContent = String(effVal);
        renderDiffTableOnly(computePreviewSim());
      });
    });

    // Eventos de Estrelas (0★–5★), Satanic Crystal e Sockets na Prévia
    pane.querySelectorAll(".pv-star-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        ps.stars = Number(btn.dataset.st);
        renderPickerPreview();
      });
    });
    document.getElementById("pv-add-star")?.addEventListener("click", () => {
      ps.starMods ||= [];
      if (ps.starMods.length < 5) {
        const def = window.SATANIC_CRYSTAL_MODS?.[1] || window.SATANIC_CRYSTAL_MODS?.[0];
        ps.starMods.push({ modId: def.id, value: Math.round((def.min + def.max) / 2) });
        renderPickerPreview();
      }
    });
    pane.querySelectorAll(".pv-sm-sel").forEach(sel => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.pvSm);
        const def = window.SATANIC_CRYSTAL_BY_ID?.[sel.value];
        if (!def || !ps.starMods?.[idx]) return;
        ps.starMods[idx] = { modId: def.id, value: Math.round((def.min + def.max) / 2) };
        const { minS, maxS } = getItemSocketBounds(ps.itemObj, ps.targetKey, ps.starMods);
        ps.socketCount = Math.max(minS, Math.min(maxS, ps.socketCount ?? maxS));
        if (Array.isArray(ps.sockets) && ps.sockets.length > ps.socketCount) ps.sockets = ps.sockets.slice(0, ps.socketCount);
        renderPickerPreview();
      });
    });
    pane.querySelectorAll(".pv-sm-sl").forEach(sl => {
      sl.addEventListener("input", () => {
        const idx = Number(sl.dataset.pvSm);
        const val = Number(sl.value);
        if (!ps.starMods?.[idx]) return;
        ps.starMods[idx].value = val;
        const def = window.SATANIC_CRYSTAL_BY_ID?.[ps.starMods[idx].modId];
        const vEl = pane.querySelector(`.pv-sm-val[data-pv-sm="${idx}"]`);
        if (vEl && def) vEl.textContent = `+${val}${def.unit}`;
        renderDiffTableOnly(computePreviewSim());
      });
    });
    pane.querySelectorAll(".pv-sm-del").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.pvSm);
        if (Array.isArray(ps.starMods)) ps.starMods.splice(idx, 1);
        const { minS, maxS } = getItemSocketBounds(ps.itemObj, ps.targetKey, ps.starMods || []);
        ps.socketCount = Math.max(minS, Math.min(maxS, ps.socketCount ?? maxS));
        if (Array.isArray(ps.sockets) && ps.sockets.length > ps.socketCount) ps.sockets = ps.sockets.slice(0, ps.socketCount);
        renderPickerPreview();
      });
    });
    document.getElementById("pv-sock-minus")?.addEventListener("click", () => {
      const { minS, active } = getPreviewActiveSockets();
      if (active <= minS) return;
      ps.socketCount = active - 1;
      if (Array.isArray(ps.sockets) && ps.sockets.length > ps.socketCount) ps.sockets = ps.sockets.slice(0, ps.socketCount);
      renderPickerPreview();
    });
    document.getElementById("pv-sock-plus")?.addEventListener("click", () => {
      const { maxS, active } = getPreviewActiveSockets();
      if (active >= maxS) return;
      ps.socketCount = active + 1;
      renderPickerPreview();
    });
    pane.querySelectorAll("[data-pv-sock]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sidx = Number(btn.dataset.pvSock);
        openSocketPicker({ mode: "preview", slotIdx: sidx, title: `${ps.itemObj.name} (Preview) — Socket ${sidx + 1}` });
      });
    });

    // Add to Build
    document.getElementById("pv-add-build")?.addEventListener("click", () => {
      if (ps.isAugment) {
        pushGearHistory(`Augment ${ps.candidate.n}`);
        state.augments ||= {};
        state.augments[ps.targetKey] = { augment: ps.candidate, level: ps.augLevel };
        syncActiveSetupSnapshot();
        saveState();
        pickerModal.classList.remove("open");
        recalcAll();
        renderItemsView();
      } else {
        const { active } = getPreviewActiveSockets();
        equipPickerItem(pickerCtx.key, ps.targetKey, ps.itemObj, ps.rolls, false, ps.stars || 0, {
          starMods: ps.starMods || [],
          sockets: (ps.sockets || []).slice(0, active),
          socketCount: active
        });
      }
    });

    // Stage in Batch
    document.getElementById("pv-stage-batch")?.addEventListener("click", () => {
      if (ps.isAugment) {
        stagedBatch[`augment:${ps.targetKey}`] = {
          augmentEntry: { augment: ps.candidate, level: ps.augLevel },
          label: `Aug: ${ps.candidate.n}`
        };
      } else {
        const { active } = getPreviewActiveSockets();
        stagedBatch[ps.targetKey] = {
          item: ps.itemObj,
          rolls: { ...ps.rolls },
          stars: ps.stars || 0,
          starMods: (ps.starMods || []).map(m => ({ ...m })),
          sockets: (ps.sockets || []).slice(0, active),
          socketCount: active,
          label: `${ps.itemObj.name}`
        };
      }
      pickerModal.classList.remove("open");
      renderBatchBar();
    });
  }

  function equipPickerItem(key, destination, item, rolls, preserveEnhancements = false, starsOverride = null, previewEnh = null) {
    pushGearHistory(`Equip ${item?.name || destination}`);
    // Só remove o slot original se for um charm que mudou de célula; para anéis/armas/relíquias trocadas via seletor de destino, preserva o outro slot!
    const movedCharm = key !== destination && key.startsWith("charm:");
    if (movedCharm) {
      delete state.gear[key];
      delete state.rolls[key];
      delete state.stars[key];
      if (state.starMods) delete state.starMods[key];
      delete state.sockets[key];
      if (state.socketCounts) delete state.socketCounts[key];
    }
    delete state.rolls[destination];
    if (!preserveEnhancements) {
      delete state.stars[destination];
      if (state.starMods) delete state.starMods[destination];
      delete state.sockets[destination];
      if (state.socketCounts) delete state.socketCounts[destination];
    }
    state.gear[destination] = item;
    if (rolls && Object.keys(rolls).length) state.rolls[destination] = { ...rolls };
    if (typeof starsOverride === "number" && starsOverride > 0) state.stars[destination] = starsOverride;
    if (previewEnh) {
      if (Array.isArray(previewEnh.starMods) && previewEnh.starMods.length) {
        state.starMods ||= {};
        state.starMods[destination] = previewEnh.starMods.map(m => ({ ...m }));
      }
      if (Array.isArray(previewEnh.sockets) && previewEnh.sockets.some(s => s && s !== "none")) {
        state.sockets ||= {};
        state.sockets[destination] = [...previewEnh.sockets];
      }
      if (typeof previewEnh.socketCount === "number") {
        state.socketCounts ||= {};
        state.socketCounts[destination] = previewEnh.socketCount;
      }
    }
    inspectedKey = destination;
    syncActiveSetupSnapshot();
    saveState();
    pickerModal.classList.remove("open");
    rareCharmModal.classList.remove("open");
    recalcAll();
    renderItemsView();
  }

  const rareCharmModal = document.getElementById("rare-charm-modal");
  const rareCharmBaseSelect = document.getElementById("rare-charm-base");
  const rareCharmAdd = document.getElementById("rare-charm-add");
  const rareCharmRows = document.getElementById("rare-charm-affixes");
  const rareCharmEquip = document.getElementById("rare-charm-equip");
  const rareItemImplicit = document.getElementById("rare-item-implicit");
  let rareCharmDraft = null;

  function rareBasesForSlot(slot) {
    if (slot === "charm") return RARE_CHARM_BASES;
    const base = RARE_JEWELLERY_BASES[slot];
    return base ? { [slot]: base } : null;
  }

  function rareCharmDestination(base) {
    const key = pickerCtx.key;
    if (pickerCtx.fslot !== "charm") return key;
    const occupied = equippedCharms().filter(charm => charm.key !== key)
      .reduce((mask, charm) => mask | charm.mask, 0n);
    return findCharmPlacement(key, base, occupied);
  }

  function rareCharmItem() {
    const base = rareCharmDraft.bases[rareCharmDraft.base];
    const st = rareCharmDraft.affixes.map(({ sid, tier }) => {
      const { label, tiers } = base.affixes[sid];
      const [min1, max1] = tiers[tier];
      return { sid, tier, min1, max1, label: `${label} (${tier})`, unit: sid.endsWith("_percent") ? "%" : "" };
    });
    if (base.implicit) st.push({ ...base.implicit, implicit: true });
    const baseField = pickerCtx.fslot === "charm" ? "rareCharmBase" : "rareJewelleryBase";
    return {
      ...catalogToItem({ ...base, k: base.key, s: base.sprite, n: `Rare ${base.name}`, r: "rare", tier: "S", st }),
      [baseField]: rareCharmDraft.base
    };
  }

  function rareItemRolls() {
    const { bases, base, affixes, implicitRoll } = rareCharmDraft;
    const values = affixes.map(affix => affix.value);
    if (bases[base].implicit) values.push(implicitRoll);
    return values;
  }

  function updateRareCharmPreview() {
    const base = rareCharmDraft.bases[rareCharmDraft.base];
    const count = rareCharmDraft.affixes.length;
    const dest = rareCharmDestination(base);
    document.getElementById("rare-charm-count").textContent = `${count} / ${base.limit} affixes · Requires at least 2`;
    rareCharmEquip.disabled = count < 2 || !dest;

    const before = rareCharmDraft.before;
    const after = runCalc({
      overrideKey: pickerCtx.key,
      item: rareCharmItem(),
      rolls: rareItemRolls(),
      preserveEnhancements: rareCharmDraft.keepEnhancements
    });
    const fields = [
      ["estDps", `${after.skillName} DPS`], ["totalArmor", "Armor"],
      ["estEhp", "Effective HP"], ["hp", "Life"], ["mana", "Mana"],
      ["mf", "Magic Find"], ["dr", "Physical Damage Reduction"],
      ["effFire", "Fire Res."], ["effCold", "Cold Res."], ["effLight", "Lightning Res."],
      ["effArcane", "Arcane Res."], ["effPoison", "Poison Res."]
    ];
    document.getElementById("rare-charm-preview").innerHTML = `
      <strong>Build preview</strong>
      <div class="rare-charm-deltas">${fields.map(([key, label]) => {
        if (key === "estDps" && !after.skillDamageKnown) return `<div>${label} <span class="muted">Unavailable</span></div>`;
        const change = after[key] - before[key];
        const color = change > 0 ? "delta-up" : change < 0 ? "delta-down" : "muted";
        return `<div>${label} <span class="${color}" data-rare-preview="${key}">${change > 0 ? "+" : ""}${change.toLocaleString()}</span></div>`;
      }).join("")}</div>
      ${dest ? "" : '<div class="delta-down">This base needs more free space around the selected cell.</div>'}`;
  }

  function renderRareCharmEditor() {
    const base = rareCharmDraft.bases[rareCharmDraft.base];
    const affixes = rareCharmDraft.affixes;
    const added = new Set(affixes.map(affix => affix.sid));
    rareCharmBaseSelect.innerHTML = Object.entries(rareCharmDraft.bases).map(([id, choice]) =>
      `<option value="${id}" ${id === rareCharmDraft.base ? "selected" : ""}>${choice.name}${choice.width ? ` (${choice.width}×${choice.height})` : ""}${rareCharmDestination(choice) ? "" : " · No space"}</option>`
    ).join("");
    rareItemImplicit.innerHTML = base.implicit ? `<label>${base.implicit.label} (${base.implicit.min1}–${base.implicit.max1})
      <input class="pob-input" type="number" id="rare-item-base-roll" min="${base.implicit.min1}" max="${base.implicit.max1}" step="1" value="${rareCharmDraft.implicitRoll}">
    </label>` : "";
    rareCharmAdd.disabled = affixes.length >= base.limit;
    rareCharmAdd.innerHTML = '<option value="">Select a mod…</option>' + Object.entries(base.affixes)
      .filter(([sid]) => !added.has(sid))
      .map(([sid, mod]) => `<option value="${sid}">${mod.label}</option>`).join("");

    rareCharmRows.innerHTML = affixes.map(({ sid, tier, value }, i) => {
      const mod = base.affixes[sid];
      const [min, max] = mod.tiers[tier];
      return `<div class="rare-charm-affix" data-rare-row="${i}">
        <strong>${mod.label}</strong>
        <label>Tier <select class="pob-select" data-rare-tier>${Object.entries(mod.tiers).map(([id, range]) =>
          `<option value="${id}" ${id === tier ? "selected" : ""}>${id} (${range[0]}–${range[1]})</option>`
        ).join("")}</select></label>
        <label>Roll <input class="pob-input" type="number" data-rare-roll min="${min}" max="${max}" step="${Number.isInteger(min) && Number.isInteger(max) ? 1 : "any"}" value="${value}"></label>
        <button type="button" class="pob-btn mini" data-rare-remove aria-label="Remove ${mod.label}">Remove</button>
      </div>`;
    }).join("");
    updateRareCharmPreview();
  }

  function openRareCharmEditor() {
    const bases = rareBasesForSlot(pickerCtx?.fslot);
    if (!bases) return;
    const key = pickerCtx.key;
    const existing = state.gear[key];
    const previousBase = existing?.rareCharmBase || existing?.rareJewelleryBase;
    const base = bases[previousBase] ? previousBase : Object.keys(bases)[0];
    const valid = bases[base];
    const editing = previousBase === base;
    const affixes = editing ? (existing.st || []).flatMap((stat, i) => {
      const bounds = valid.affixes[stat.sid]?.tiers[stat.tier];
      if (!bounds || stat.implicit) return [];
      const [min, max] = bounds;
      return [{ sid: stat.sid, tier: stat.tier, value: Math.min(max, Math.max(min, getRoll("", key, i, stat))) }];
    }).slice(0, valid.limit) : [];
    let implicitRoll;
    if (valid.implicit) {
      const { min1, max1 } = valid.implicit;
      const index = editing ? existing.st?.findIndex(stat => stat.implicit) ?? -1 : -1;
      implicitRoll = index >= 0
        ? Math.min(max1, Math.max(min1, getRoll("", key, index, existing.st[index])))
        : Math.round((min1 + max1) / 2);
    }
    rareCharmDraft = {
      bases, base, affixes, implicitRoll, before: runCalc(),
      keepEnhancements: editing && pickerCtx.fslot !== "charm"
    };
    const type = { charm: "Charm", amulet: "Amulet", ring: "Ring", belt: "Belt" }[pickerCtx.fslot];
    document.getElementById("rare-charm-title").textContent = `Rare ${type}`;
    rareCharmEquip.textContent = `Equip Rare ${type}`;
    renderRareCharmEditor();
    pickerModal.classList.remove("open");
    rareCharmModal.classList.add("open");
    rareCharmBaseSelect.focus();
  }

  function closeRareCharmEditor() {
    rareCharmDraft = null;
    rareCharmModal.classList.remove("open");
    pickerModal.classList.add("open");
    document.getElementById("picker-create-rare-charm").focus();
  }

  document.getElementById("picker-create-rare-charm").addEventListener("click", openRareCharmEditor);
  document.getElementById("rare-charm-close").addEventListener("click", closeRareCharmEditor);
  rareCharmModal.addEventListener("click", event => {
    if (event.target === rareCharmModal) closeRareCharmEditor();
  });
  rareCharmBaseSelect.addEventListener("change", () => {
    const base = rareCharmDraft.bases[rareCharmBaseSelect.value];
    if (!base) return;
    rareCharmDraft.base = rareCharmBaseSelect.value;
    rareCharmDraft.affixes = rareCharmDraft.affixes.flatMap(affix => {
      const bounds = base.affixes[affix.sid]?.tiers[affix.tier];
      if (!bounds) return [];
      return [{ ...affix, value: Math.min(bounds[1], Math.max(bounds[0], affix.value)) }];
    }).slice(0, base.limit);
    renderRareCharmEditor();
  });
  rareCharmAdd.addEventListener("change", () => {
    const base = rareCharmDraft.bases[rareCharmDraft.base];
    const sid = rareCharmAdd.value;
    const mod = base.affixes[sid];
    if (!mod || rareCharmDraft.affixes.length >= base.limit || rareCharmDraft.affixes.some(affix => affix.sid === sid)) return;
    const tier = Object.keys(mod.tiers).at(-1);
    const [min, max] = mod.tiers[tier];
    const average = (min + max) / 2;
    const value = Number.isInteger(min) && Number.isInteger(max) ? Math.round(average) : Number(average.toFixed(3));
    rareCharmDraft.affixes.push({ sid, tier, value });
    renderRareCharmEditor();
  });
  rareCharmRows.addEventListener("change", event => {
    const row = event.target.closest("[data-rare-row]");
    if (!row) return;
    const affix = rareCharmDraft.affixes[Number(row.dataset.rareRow)];
    if (event.target.matches("[data-rare-tier]")) {
      affix.tier = event.target.value;
      const [min, max] = rareCharmDraft.bases[rareCharmDraft.base].affixes[affix.sid].tiers[affix.tier];
      affix.value = Math.min(max, Math.max(min, affix.value));
      renderRareCharmEditor();
    } else if (event.target.matches("[data-rare-roll]")) {
      event.target.value = affix.value;
    }
  });
  rareCharmRows.addEventListener("input", event => {
    if (!event.target.matches("[data-rare-roll]")) return;
    const row = event.target.closest("[data-rare-row]");
    const affix = rareCharmDraft.affixes[Number(row.dataset.rareRow)];
    const [min, max] = rareCharmDraft.bases[rareCharmDraft.base].affixes[affix.sid].tiers[affix.tier];
    const number = event.target.valueAsNumber;
    const value = Number.isFinite(number) ? number : min;
    affix.value = Math.min(max, Math.max(min, event.target.step === "1" ? Math.round(value) : value));
    updateRareCharmPreview();
  });
  rareCharmRows.addEventListener("click", event => {
    if (!event.target.matches("[data-rare-remove]")) return;
    rareCharmDraft.affixes.splice(Number(event.target.closest("[data-rare-row]").dataset.rareRow), 1);
    renderRareCharmEditor();
  });
  rareItemImplicit.addEventListener("input", event => {
    const { min1, max1 } = rareCharmDraft.bases[rareCharmDraft.base].implicit;
    rareCharmDraft.implicitRoll = Math.min(max1, Math.max(min1, Math.round(event.target.valueAsNumber || min1)));
    updateRareCharmPreview();
  });
  rareItemImplicit.addEventListener("change", event => { event.target.value = rareCharmDraft.implicitRoll; });
  rareCharmEquip.addEventListener("click", () => {
    if (rareCharmEquip.disabled) return;
    const base = rareCharmDraft.bases[rareCharmDraft.base];
    const dest = rareCharmDestination(base);
    if (!dest) return;
    const rolls = Object.fromEntries(rareItemRolls().entries());
    equipPickerItem(pickerCtx.key, dest, rareCharmItem(), rolls, rareCharmDraft.keepEnhancements);
    rareCharmDraft = null;
  });

  // ==================== MAIN SKILL RESOLVER & CALC ENGINE ====================
  function getClassActiveSkills() {
    const cls = CLASS_TREES[state.classId];
    if (!cls || !cls.nodes) return [];
    const nonRoot = cls.nodes.filter(n => n.spec !== null && n.n);
    const actives = nonRoot.filter(n => {
      const meta = window.SkillScaling.metadata(n, cls.name);
      const type = (meta?.type || n.t || "").toLowerCase();
      return ["active", "attack", "spell"].includes(type)
        && !meta?.tags?.includes("Buff")
        && (!meta || meta.damageType?.length);
    });
    return actives.length ? actives : nonRoot;
  }

  function populateMainSkillSelect(forceBest = false) {
    const sel = document.getElementById("main-skill-select");
    if (!sel) return;
    const list = getClassActiveSkills();
    if (!list.length) {
      sel.innerHTML = `<option value="">Basic Attack</option>`;
      state.mainSkillKey = "";
      return;
    }

    const exists = list.some(n => String(n.i) === String(state.mainSkillKey));
    if (forceBest || !state.mainSkillKey || !exists) {
      const cls = CLASS_TREES[state.classId];
      let best = list.find(node => window.SkillScaling.directDamage(window.SkillScaling.metadata(node, cls.name), 1)) || list[0];
      let bestPts = state.skills[best.i] || 0;
      for (const n of list) {
        const p = state.skills[n.i] || 0;
        if (p > bestPts) { bestPts = p; best = n; }
      }
      state.mainSkillKey = String(best.i);
    }

    sel.innerHTML = list.map(n => {
      const pts = state.skills[n.i] || 0;
      const lbl = pts > 0 ? `${n.n} (Lv ${pts})` : n.n;
      return `<option value="${n.i}" ${String(n.i) === String(state.mainSkillKey) ? "selected" : ""}>${lbl}</option>`;
    }).join("");
  }

  function resolveMainSkillInfo() {
    const cls = CLASS_TREES[state.classId];
    if (!cls || !cls.nodes) return null;
    const sk = cls.nodes.find(n => String(n.i) === String(state.mainSkillKey));
    if (!sk) return null;
    const meta = window.SkillScaling.metadata(sk, cls.name);
    const synergies = [];
    if (meta && Array.isArray(meta.synergy)) {
      for (const sy of meta.synergy) {
        const refNode = cls.nodes.find(n => window.SkillScaling.metadata(n, cls.name)?.id === sy.skill);
        const refMeta = SKILLS_META_BY_ID[sy.skill];
        const perLvl = Number(Array.isArray(sy.value) ? sy.value[0] : sy.value) || 0;
        const pts = refNode ? (state.skills[refNode.i] || 0) : 0;
        synergies.push({
          name: refNode?.n || refMeta?.display || sy.skill,
          pts,
          perLvl
        });
      }
    }
    const parentRank = state.skills[sk.i] || 0;
    const subskills = parentRank > 0
      ? (sk.subs || [])
        .map(sub => ({
          id: sub.id,
          name: sub.n,
          desc: sub.d || "",
          pts: state.subskills[`${sk.i}:${sub.si}`] || 0,
          max: sub.max || 5,
          effects: window.SUBSKILL_EFFECTS_DB?.[sub.id] || null
        }))
        .filter(sub => sub.pts > 0)
      : [];
    const skillId = meta?.id || sk.key || String(sk.i);
    const manualHitsPerUse = state.skillHits?.[skillId];
    return {
      id: skillId,
      name: sk.n,
      baseLvl: Math.max(1, parentRank || 1),
      meta,
      synergies,
      subskills,
      manualHitsPerUse
    };
  }

  function combatBuffs(equipped, overrideSwap, targetState = null) {
    const st = targetState || state;
    const cls = CLASS_TREES[st.classId];
    const buffs = [];
    const EXTRA_BUFF_SKILL_IDS = new Set(["unholyForm", "holyForm", "demonForm"]);
    const buildBuff = (id, meta, level, source, isPotion = false) => {
      if (!isPotion && meta.type !== "aura" && !meta.tags?.includes("Buff") && !meta.tags?.includes("Aura") && !EXTRA_BUFF_SKILL_IDS.has(meta.id)) return;
      const stats = (meta.effects || []).flatMap(effect => {
        const key = effect.desc.trim().toLowerCase();
        const isPct = effect.mark === "%";
        const sid = isPotion
          ? POTION_BUFF_STATS[key]
          : (isPct ? BUFF_STATS[key] : BUFF_FLAT_STATS[key]);
        if (!sid) return [];
        if (isPotion && !isPct && !sid.endsWith("_flat")) return [];
        const value = Number(effect.startingValue) + (level - (isPotion ? 0 : 1)) * Number(effect.perLevelValue ?? 0);
        return Number.isFinite(value) ? [{ sid, value }] : [];
      });
      if (stats.length || (!isPotion && id.startsWith("skill:"))) {
        const isAura = meta.type === "aura" || meta.tags?.includes("Aura");
        const isClassBuff = !isPotion && id.startsWith("skill:") && !isAura;
        if (!isPotion && id.startsWith("skill:") && st.config?.activeBuffs?.[id] === undefined) {
          st.config.activeBuffs ||= {};
          const hasOtherClassBuff = isClassBuff && buffs.some(b => b.isClassBuff && st.config.activeBuffs[b.id]);
          st.config.activeBuffs[id] = !hasOtherClassBuff;
        }
        buffs.push({ id, name: meta.display, source, stats, isClassBuff, isAura });
      }
    };
    for (const node of cls?.nodes || []) {
      const meta = window.SkillScaling.metadata(node, cls.name);
      const level = Number(st.skills?.[node.i]) || 0;
      if (meta && level > 0) buildBuff(`skill:${meta.id}`, meta, level, cls.name);
    }
    const normalizeSkillName = name => name.toLowerCase().replace(/[´’]/g, "'");
    for (const { overrideKey, item } of equipped) {
      const isPotion = overrideKey.startsWith("potion:");
      (item.st || []).forEach((stat, index) => {
        if (!stat.spell) return;
        const savedRoll = st.rolls?.[overrideKey]?.[index];
        const roll = overrideKey === overrideSwap?.overrideKey
          ? (overrideSwap.rolls?.[index] ?? (hasRange(stat) ? Math.round((stat.min1 + stat.max1) / 2) : stat.min1))
          : (typeof savedRoll === "number" ? savedRoll : (hasRange(stat) ? Math.round((stat.min1 + stat.max1) / 2) : (stat.min1 ?? 0)));
        const grantsSkill = stat.sid === "grant_spell" || stat.sid === "grant_aura";
        const triggersSkill = stat.sid?.startsWith("chance_when_") || stat.sid === "chance_after_each_kill" || stat.sid === "chance_after_blocking";
        if ((!grantsSkill && !triggersSkill) || !(roll > 0)) return;
        const meta = SKILLS_META_BY_ID[stat.spell] || Object.values(SKILLS_META_BY_ID)
          .find(skill => normalizeSkillName(skill.display) === normalizeSkillName(stat.spell));
        const procLevel = stat.min2 == null ? 0 : Math.round((stat.min2 + (stat.max2 ?? stat.min2)) / 2);
        const level = grantsSkill ? roll : procLevel;
        if (meta && level > 0) buildBuff(`item:${overrideKey}:${item.k}:${meta.id}`, meta, level, item.name, isPotion);
      });
    }
    return buffs;
  }

  function renderCombatBuffs(buffs) {
    const box = document.getElementById("combat-buffs");
    box.replaceChildren();
    if (!buffs.length) box.textContent = "No supported combat buffs available for this build.";
    for (const buff of buffs) {
      const label = document.createElement("label");
      label.className = "cfg-chk";
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = !!state.config.activeBuffs?.[buff.id];
      check.addEventListener("change", () => {
        state.config.activeBuffs ||= {};
        if (check.checked && buff.isClassBuff) {
          for (const other of buffs) {
            if (other.isClassBuff && other.id !== buff.id) state.config.activeBuffs[other.id] = false;
          }
        }
        state.config.activeBuffs[buff.id] = check.checked;
        saveState();
        recalcAll();
      });
      const kindHint = buff.isClassBuff ? " [Buff: 1 ativo]" : "";
      label.append(check, document.createTextNode(` ${buff.name} · ${buff.source}${kindHint}`));
      box.append(label);
    }
  }

  function passiveSkillStats(targetState = null) {
    const st = targetState || state;
    const cls = CLASS_TREES[st.classId];
    const passives = [];
    for (const node of cls?.nodes || []) {
      const level = Number(st.skills?.[node.i]) || 0;
      if (level <= 0) continue;
      const meta = window.SkillScaling.metadata(node, cls.name);
      if (!meta || meta.type !== "passive") continue;
      if (meta.tags?.includes("Buff") || meta.tags?.includes("Aura") || meta.id === "unholyForm") continue;
      const stats = (meta.effects || []).flatMap(effect => {
        const key = effect.desc.trim().toLowerCase();
        const sid = (effect.mark === "%" ? PASSIVE_PCT_STATS : PASSIVE_FLAT_STATS)[key];
        if (!sid) return [];
        const value = Number(effect.startingValue) + (level - 1) * Number(effect.perLevelValue ?? 0);
        return Number.isFinite(value) && value !== 0 ? [{ sid, value }] : [];
      });
      if (stats.length) passives.push({ id: meta.id, name: meta.display, level, stats });
    }
    return passives;
  }

  function evaluateEquipmentRestrictions(st, activeIncSet, mainSkillInfo, effectiveGearMap) {
    const disabledSlots = new Set();
    const warnings = [];
    const hasHercules = activeIncSet.has(731);
    const hasWargod = activeIncSet.has(737);
    const HERCULES_TYPES = new Set(["Sword", "Mace", "Axe"]);
    const MELEE_WEP_TOKENS = ["melee", "claw", "polearm", "chainsaw", "universal", "sword", "axe", "mace", "dagger", "flail", "hammer", "spear", "spellblade"];
    const RANGED_WEP_TOKENS = ["bow", "crossbow", "gun", "throwing", "universal"];
    const charLvl = Number(st.level) || 100;

    // 1. Checar Required Level em cada slot equipado
    for (const [key, item] of effectiveGearMap.entries()) {
      if (!item || item.rarity === "empty" || item.rarity === "locked") continue;
      const wep = ITEM_WEAPON_DETAILS?.[item.k];
      const reqLvl = Number(item.lvl ?? wep?.level) || 0;
      if (reqLvl > charLvl) {
        disabledSlots.add(key);
        warnings.push({
          slotKey: key,
          title: `${item.name} — Nível insuficiente`,
          detail: `Requer nível ${reqLvl} (personagem está no nível ${charLvl}). Item ignorado no cálculo.`
        });
      }
    }

    // 2. Checar Two-Handed + Off-hand sem Hercules Grip (nó 731)
    const mainWep = !disabledSlots.has("slot:weapon") ? effectiveGearMap.get("slot:weapon") : null;
    const offItem = !disabledSlots.has("slot:offhand") ? effectiveGearMap.get("slot:offhand") : null;
    const mainInfo = mainWep ? ITEM_WEAPON_DETAILS?.[mainWep.k] : null;
    const offInfo = offItem ? ITEM_WEAPON_DETAILS?.[offItem.k] : null;
    const mainIs2H = mainInfo?.hands === 2;
    const offIs2H = offInfo?.hands === 2;

    if (offItem && offItem.rarity !== "empty" && (mainIs2H || offIs2H)) {
      if (mainIs2H && offIs2H) {
        const bothHerculesValid = HERCULES_TYPES.has(mainInfo?.type) && HERCULES_TYPES.has(offInfo?.type);
        if (!hasHercules) {
          disabledSlots.add("slot:offhand");
          warnings.push({
            slotKey: "slot:offhand",
            title: `Off-hand ignorada (${offItem.name})`,
            detail: `Equipar duas armas de 2 mãos requer o nó "Hercules Grip" na Incarnation Tree. A Off-hand não está sendo somada no DPS/status.`
          });
        } else if (!bothHerculesValid) {
          disabledSlots.add("slot:offhand");
          warnings.push({
            slotKey: "slot:offhand",
            title: `Off-hand ignorada (${offItem.name})`,
            detail: `"Hercules Grip" permite dual wield apenas de Swords, Maces e Axes de 2 mãos (${mainInfo?.type || "?"} + ${offInfo?.type || "?"}).`
          });
        }
      } else if (mainIs2H) {
        disabledSlots.add("slot:offhand");
        warnings.push({
          slotKey: "slot:offhand",
          title: `Off-hand ignorada (${offItem.name})`,
          detail: `A arma principal (${mainWep.name}) é de 2 mãos — a Off-hand não pode ser usada junto sem remover a arma 2H.`
        });
      } else if (offIs2H && !hasHercules) {
        disabledSlots.add("slot:offhand");
        warnings.push({
          slotKey: "slot:offhand",
          title: `Off-hand ignorada (${offItem.name})`,
          detail: `Equipar uma arma de 2 mãos na Off-hand requer o nó "Hercules Grip" na Incarnation Tree.`
        });
      }
    }

    // 3. Checar incompatibilidade da arma principal com a Main Skill sem Wargod (nó 737)
    let skillWeaponBlocked = false;
    if (mainWep && mainWep.rarity !== "empty" && mainSkillInfo?.meta && !hasWargod) {
      const tagsL = (mainSkillInfo.meta.tags || []).map(t => String(t).toLowerCase());
      const reqMelee = tagsL.includes("melee") && !tagsL.includes("ranged");
      const reqRanged = tagsL.includes("ranged") && !tagsL.includes("melee");
      const combined = `${mainWep.sub || ""} ${mainInfo?.type || ""}`.toLowerCase();
      if (reqMelee && !MELEE_WEP_TOKENS.some(tok => combined.includes(tok))) {
        skillWeaponBlocked = true;
        warnings.push({
          slotKey: "slot:weapon",
          title: `Arma incompatível com ${mainSkillInfo.name}`,
          detail: `"${mainSkillInfo.name}" exige arma Melee, mas "${mainWep.name}" é ${mainInfo?.type || "Ranged/Spell"}. Aloque "Wargod" na Incarnation Tree ou troque a arma — DPS pausado.`
        });
      } else if (reqRanged && !RANGED_WEP_TOKENS.some(tok => combined.includes(tok))) {
        skillWeaponBlocked = true;
        warnings.push({
          slotKey: "slot:weapon",
          title: `Arma incompatível com ${mainSkillInfo.name}`,
          detail: `"${mainSkillInfo.name}" exige arma Ranged, mas "${mainWep.name}" é ${mainInfo?.type || "Melee/Spell"}. Aloque "Wargod" na Incarnation Tree ou troque a arma — DPS pausado.`
        });
      }
    }

    return { disabledSlots, skillWeaponBlocked, warnings };
  }

  function renderBuildWarnings(restrictions) {
    const warns = restrictions?.warnings || [];
    const disabledSlots = restrictions?.disabledSlots || new Set();

    // 1. Painel abaixo do inventário (aba Items)
    const invBox = document.getElementById("gear-warnings-box");
    if (invBox) {
      invBox.hidden = warns.length === 0;
      if (warns.length) {
        invBox.innerHTML = `<div class="gear-warn-title">⚠️ Condições pendentes (${warns.length}) — itens inválidos estão sendo ignorados no cálculo:</div>` +
          warns.map(w => `<div class="gear-warn-item">• <strong>${w.title}:</strong> ${w.detail}</div>`).join("");
      }
    }

    // 2. Exclamação vermelha global no canto inferior direito (todas as telas)
    const fab = document.getElementById("global-warning-fab");
    const cnt = document.getElementById("global-warning-count");
    const pop = document.getElementById("global-warning-pop");
    if (fab && cnt && pop) {
      fab.hidden = warns.length === 0;
      cnt.textContent = String(warns.length);
      if (warns.length) {
        pop.innerHTML = `<div class="gear-warn-title" style="margin-bottom:5px;">⚠️ Alertas da Build (${warns.length})</div>` +
          warns.map(w => `<div class="gear-warn-item" style="margin-bottom:4px;">• <strong>${w.title}:</strong> ${w.detail}</div>`).join("");
      }
    }

    // 3. Destaque visual no paperdoll
    document.querySelectorAll("#pob-paperdoll .pd-slot").forEach(el => {
      const k = el.dataset.skey;
      el.classList.toggle("slot-invalid", Boolean(k && disabledSlots.has(k)));
    });
  }

  function runCalc(overrideSwap = null, previewIncarnation = null, overrideSwaps = null, customState = null) {
    const st = customState || state;
    const isPreview = Boolean(overrideSwap || overrideSwaps || previewIncarnation !== null || customState);
    const swapMap = new Map();
    if (overrideSwap && overrideSwap.overrideKey) swapMap.set(overrideSwap.overrideKey, overrideSwap);
    if (overrideSwaps && typeof overrideSwaps === "object") {
      for (const [k, v] of Object.entries(overrideSwaps)) {
        if (v) swapMap.set(k, Object.assign({ overrideKey: k }, v));
      }
    }

    const activeIncSet = new Set(previewIncarnation ?? st.incarnation ?? []);
    const effectiveGearMap = new Map();
    for (const [k] of SLOT_KEYS) {
      const key = `slot:${k}`;
      const sw = swapMap.get(key);
      const it = sw ? sw.item : st.gear[key];
      if (it && it.rarity !== "empty") effectiveGearMap.set(key, it);
    }
    CHARM_CELLS.forEach((_, i) => {
      const key = `charm:${i}`;
      const sw = swapMap.get(key);
      const it = sw ? sw.item : st.gear[key];
      if (it && it.rarity !== "empty") effectiveGearMap.set(key, it);
    });

    const resolveSkillForStateEarly = () => {
      const cls = CLASS_TREES[st.classId];
      if (!cls || !st.mainSkill) return null;
      const sk = cls.nodes.find(n => String(n.i) === String(st.mainSkill));
      if (!sk) return null;
      const meta = window.SkillScaling.metadata(sk, cls.name);
      return { name: sk.n, meta };
    };
    const restrictions = evaluateEquipmentRestrictions(st, activeIncSet, resolveSkillForStateEarly(), effectiveGearMap);
    const disabledSlots = restrictions.disabledSlots;

    const equipped = [];
    for (const [k] of SLOT_KEYS) {
      const key = `slot:${k}`;
      if (disabledSlots.has(key)) continue;
      if (st.gear[key] || swapMap.has(key)) {
        equipped.push({ overrideKey: key, item: st.gear[key] || { rarity: "empty", st: [] } });
      }
    }
    CHARM_CELLS.forEach((_, i) => {
      const key = `charm:${i}`;
      if (disabledSlots.has(key)) return;
      if (st.gear[key] || swapMap.has(key)) {
        equipped.push({ overrideKey: key, item: st.gear[key] || swapMap.get(key)?.item });
      }
    });
    const filteredOverrideSwap = (overrideSwap && disabledSlots.has(overrideSwap.overrideKey)) ? null : overrideSwap;
    let filteredOverrideSwaps = overrideSwaps;
    if (overrideSwaps && typeof overrideSwaps === "object" && disabledSlots.size > 0) {
      filteredOverrideSwaps = {};
      for (const [k, v] of Object.entries(overrideSwaps)) {
        if (!disabledSlots.has(k)) filteredOverrideSwaps[k] = v;
      }
    }
    const relics = [0, 1, 2, 3, 4].map(i => {
      const sw = swapMap.get(`relic:${i}`);
      return sw ? sw.item : st.gear[`relic:${i}`];
    }).filter(Boolean);

    const buffItems = equipped.map(entry => {
      const sw = swapMap.get(entry.overrideKey);
      return sw && sw.item ? { ...entry, item: sw.item } : entry;
    });
    POTION_POS.forEach((_, i) => {
      const overrideKey = `potion:${i}`;
      const sw = swapMap.get(overrideKey);
      const item = sw ? sw.item : st.gear[overrideKey];
      if (item) buffItems.push({ overrideKey, item });
    });
    const buffs = combatBuffs(buffItems, overrideSwap, st);
    if (!isPreview) renderCombatBuffs(buffs);

    const itemAugments = [];
    for (const [k, lbl] of SLOT_KEYS) {
      const slotKey = `slot:${k}`;
      if (disabledSlots.has(slotKey)) continue;
      const sw = swapMap.get(slotKey);
      const hasItem = sw ? (sw.item && sw.item.rarity !== "empty") : Boolean(st.gear[slotKey]);
      if (!hasItem) continue;
      const augSw = swapMap.get(`augment:${slotKey}`);
      const entry = augSw ? augSw.augmentEntry : st.augments?.[slotKey];
      if (entry?.augment) itemAugments.push({ slotName: lbl, augment: entry.augment, level: entry.level || 7 });
    }

    const getRollForState = (stageId, overrideKey, idx, stat) => {
      const saved = st.rolls?.[overrideKey]?.[idx];
      if (typeof saved === "number") return saved;
      if (hasRange(stat)) return Math.round((stat.min1 + stat.max1) / 2);
      return stat.min1 ?? 0;
    };

    const resolveSkillForState = () => {
      if (!customState) return resolveMainSkillInfo();
      const cls = CLASS_TREES[st.classId];
      if (!cls || !cls.nodes) return null;
      const sk = cls.nodes.find(n => String(n.i) === String(st.mainSkillKey));
      if (!sk) return null;
      const meta = window.SkillScaling.metadata(sk, cls.name);
      const synergies = [];
      if (meta && Array.isArray(meta.synergy)) {
        for (const sy of meta.synergy) {
          const refNode = cls.nodes.find(n => window.SkillScaling.metadata(n, cls.name)?.id === sy.skill);
          const refMeta = SKILLS_META_BY_ID[sy.skill];
          const perLvl = Number(Array.isArray(sy.value) ? sy.value[0] : sy.value) || 0;
          const pts = refNode ? (st.skills?.[refNode.i] || 0) : 0;
          synergies.push({ name: refNode?.n || refMeta?.display || sy.skill, pts, perLvl });
        }
      }
      const parentRank = st.skills?.[sk.i] || 0;
      const subskills = parentRank > 0
        ? (sk.subs || []).map(sub => ({
          id: sub.id, name: sub.n, desc: sub.d || "",
          pts: st.subskills?.[`${sk.i}:${sub.si}`] || 0, max: sub.max || 5,
          effects: window.SUBSKILL_EFFECTS_DB?.[sub.id] || null
        })).filter(sub => sub.pts > 0)
        : [];
      const skillId = meta?.id || sk.key || String(sk.i);
      return { id: skillId, name: sk.n, baseLvl: Math.max(1, parentRank || 1), meta, synergies, subskills, manualHitsPerUse: st.skillHits?.[skillId] };
    };

    const activeTreeSockets = {};
    for (const [nid, gk] of Object.entries(st.treeSockets || {})) {
      if (activeIncSet.has(Number(nid)) && gk && gk !== "none") activeTreeSockets[nid] = gk;
    }

    const calcRes = window.PoBEngine.compute({
      incarnation: getTreeBonuses(previewIncarnation ?? st.incarnation, st.ether),
      treeSockets: activeTreeSockets,
      augments: itemAugments,
      augment: st.augment,
      augmentLevel: st.augmentLevel || 7,
      passives: passiveSkillStats(st),
      stageId: st.level >= 90 ? "gear-5" : (st.level >= 40 ? "gear-3" : "gear-1"),
      equipped,
      relics,
      diffPenalty: st.diffPenalty,
      config: st.config,
      characterLevel: st.level,
      characterClass: getClassName(st.classId),
      skillWeaponBlocked: restrictions.skillWeaponBlocked,
      attributes: st.attributes,
      buffs: buffs.filter(buff => st.config.activeBuffs?.[buff.id]),
      mainSkillInfo: resolveSkillForState(),
      overrideSwap: filteredOverrideSwap,
      overrideSwaps: filteredOverrideSwaps,
      getRollFn: getRollForState,
      hasRangeFn: hasRange,
      getStarsFn: (_, k) => st.stars?.[k] || 0,
      getStarModsFn: (_, k) => st.starMods?.[k] || [],
      getSocketsFn: (_, k) => {
        const it = st.gear?.[k];
        const maxActive = getActiveSocketCount(it, k, st.starMods?.[k] || [], st);
        return (st.sockets?.[k] || []).slice(0, maxActive);
      }
    });
    calcRes.restrictions = restrictions;
    return calcRes;
  }

  function formatOriginBadge(origin) {
    const key = origin === "manual" ? "calcs.origin.manual" : (origin === "documented" ? "calcs.origin.documented" : "calcs.origin.assumed");
    const cls = origin === "manual" ? "origin-manual" : (origin === "documented" ? "origin-documented" : "origin-assumed");
    return `<span class="origin-badge ${cls}">${T(key)}</span>`;
  }

  let lastCalc = null;

  function recalcAll() {
    treeCalcBaseline = null;
    clearTreeHover();
    const spent = ATTRIBUTES.reduce((sum, attr) => sum + (state.attributes[attr] || 0), 0);
    document.getElementById("attribute-points-left").textContent = `${ATTRIBUTE_BUDGET - spent} / ${ATTRIBUTE_BUDGET} points left`;
    document.querySelectorAll("[data-attribute]").forEach(input => {
      const current = state.attributes[input.dataset.attribute] || 0;
      input.value = current;
      input.max = ATTRIBUTE_BUDGET - spent + current;
    });
    const t = runCalc();
    lastCalc = t;
    renderBuildWarnings(t.restrictions);
    const cbStacksEl = document.getElementById("cfg-cb-stacks");
    if (cbStacksEl) {
      const maxCb = t.cbMaxStacks || 5;
      cbStacksEl.max = String(maxCb);
      if (document.activeElement !== cbStacksEl) {
        const clamped = Math.max(0, Math.min(maxCb, Number(state.config.crushingBlowStacks ?? 5)));
        cbStacksEl.value = String(clamped);
      }
    }

    // Sincronizar inputs de Hits/uso e alvo efetivo
    const mainInfo = resolveMainSkillInfo();
    const skId = mainInfo?.id || "";
    const manualVal = skId && state.skillHits?.[skId] !== undefined ? state.skillHits[skId] : "";
    const sideHitsEl = document.getElementById("side-hits-input");
    const cfgHitsEl = document.getElementById("cfg-hits-input");
    if (sideHitsEl && document.activeElement !== sideHitsEl) {
      sideHitsEl.value = manualVal === "" ? "" : String(manualVal);
      sideHitsEl.placeholder = String(t.hitsPerUse);
    }
    if (cfgHitsEl && document.activeElement !== cfgHitsEl) {
      cfgHitsEl.value = manualVal === "" ? "" : String(manualVal);
      cfgHitsEl.placeholder = String(t.hitsPerUse);
    }
    const hitsOriginEl = document.getElementById("cfg-hits-origin");
    if (hitsOriginEl) {
      hitsOriginEl.innerHTML = `${t.hitsPerUse}× ${formatOriginBadge(t.hitsPerUseSource)}`;
    }
    const targetEffEl = document.getElementById("cfg-target-effective");
    if (targetEffEl && t.targetDef) {
      const td = t.targetDef;
      const tag = td.isCustom ? T("calcs.origin.manual") : `${td.presetLabel} (${T("calcs.origin.assumed")})`;
      targetEffEl.textContent = `${tag}: Phys ${td.physMitPct}% · F${td.resByElem.fire}/C${td.resByElem.cold}/L${td.resByElem.lightning}/A${td.resByElem.arcane}/P${td.resByElem.poison}%`;
    }

    if (activeView === "view-items") {
      const inspected = state.gear[inspectedKey];
      const requirements = document.querySelector("#pob-item-inspector .item-requirements");
      if (requirements && inspected) {
        const slot = inspectedKey.startsWith("slot:") ? inspectedKey.slice(5) : inspectedKey;
        requirements.outerHTML = itemRequirementInfo(inspected, slot);
      }
      renderBatchBar();
    }
    const spentSk = Object.values(state.skills).reduce((a, b) => a + b, 0);
    document.getElementById("top-skill-pts").textContent = `Skills: ${spentSk} / ${Math.min(100, state.level)}`;
    document.getElementById("top-inc-pts").textContent = `Inc: ${(state.incarnation || []).length}`;

    const resCls = v => v >= t.resCap ? "c-ok" : "c-bad";
    const unavail = T("side.dpsUnavailable");
    document.getElementById("sidebar-stats").innerHTML = `
      <div class="sf-row"><span class="sf-lbl">Skill (${t.skillDmgType}):</span><span class="sf-val" style="color:var(--gold)">Lv ${t.skillEffLvl}</span></div>
      <div class="sf-row"><span class="sf-lbl">${T("side.avgHit")}</span><span class="sf-val">${t.dpsAvailable ? fmtCompact(t.avgHit) : unavail}</span></div>
      <div class="sf-row"><span class="sf-lbl">${T("side.hitsLabel")}</span><span class="sf-val">${t.hitsPerUse}×</span></div>
      <div class="sf-row"><span class="sf-lbl">${T("side.usesPerSec")}</span><span class="sf-val">${t.aps}/s</span></div>
      <div class="sf-row"><span class="sf-lbl">${T("side.skillDps")}</span><span class="sf-val c-gold">${t.dpsAvailable ? fmtCompact(t.estDps) : unavail}</span></div>
      <div class="sf-row"><span class="sf-lbl">${T("side.target")}</span><span class="sf-val muted">${t.enemyLabel}${t.targetDef?.isCustom ? "*" : ""} (${t.effTargetMitPct}%)</span></div>
      <div class="sf-row"><span class="sf-lbl">Crit Chance:</span><span class="sf-val">${t.critEligible ? `${t.effCritChance}% (${t.effCritDmg}%)` : `${t.effCritChance}% (N/A)`}</span></div>
      <div class="sf-row"><span class="sf-lbl">Deadly / Crush:</span><span class="sf-val">${t.deadlyChance}% / ${t.crushing}%</span></div>
      <div class="sf-row"><span class="sf-lbl">+All / Phys Sk:</span><span class="sf-val">+${t.allSkills} / +${t.physSkills}</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl c-str">Strength:</span><span class="sf-val">${t.totalStr}</span></div>
      <div class="sf-row"><span class="sf-lbl c-dex">Dexterity:</span><span class="sf-val">${t.totalDex}</span></div>
      <div class="sf-row"><span class="sf-lbl c-int">Intelligence:</span><span class="sf-val">${t.totalInt}</span></div>
      <div class="sf-row"><span class="sf-lbl c-vit">Vitality:</span><span class="sf-val">${t.totalVit}</span></div>
      <div class="sf-row"><span class="sf-lbl">Energy:</span><span class="sf-val">${t.totalEnergy}</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl">Effective Hit Pool:</span><span class="sf-val c-ok">${fmtCompact(t.estEhp)}</span></div>
      <div class="sf-row"><span class="sf-lbl c-life">Total Life:</span><span class="sf-val">${fmtCompact(t.hp)}</span></div>
      <div class="sf-row"><span class="sf-lbl c-mana">Total Mana:</span><span class="sf-val">${fmtCompact(t.mana)}</span></div>
      <div class="sf-row"><span class="sf-lbl">Armor (Mit):</span><span class="sf-val">${fmtCompact(t.totalArmor)} (${t.armorMitPct}%)</span></div>
      <div class="sf-row"><span class="sf-lbl">Phys. Dmg Red.:</span><span class="sf-val">${t.dr}%</span></div>
      <div class="sf-row"><span class="sf-lbl">Block Chance:</span><span class="sf-val">${t.block}%</span></div>
      <div class="sf-row"><span class="sf-lbl">Dodge Chance:</span><span class="sf-val">${t.dodge}%</span></div>
      <div class="sf-row"><span class="sf-lbl">Faster Hit Rec.:</span><span class="sf-val">${t.fhr}%</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl c-arc">Arcane Res:</span><span class="sf-val ${resCls(t.effArcane)}">${t.effArcane}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-fire">Fire Res:</span><span class="sf-val ${resCls(t.effFire)}">${t.effFire}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-cold">Cold Res:</span><span class="sf-val ${resCls(t.effCold)}">${t.effCold}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-light">Lightning Res:</span><span class="sf-val ${resCls(t.effLight)}">${t.effLight}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-pois">Poison Res:</span><span class="sf-val ${resCls(t.effPoison)}">${t.effPoison}%</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl">Life Steal:</span><span class="sf-val ${t.lifeSteal >= 20 ? "c-ok" : "c-bad"}">${t.lifeSteal}% / 20%</span></div>
      <div class="sf-row"><span class="sf-lbl">Mana Steal:</span><span class="sf-val ${t.manaSteal >= 2 ? "c-ok" : "c-bad"}">${t.manaSteal}% / 2%</span></div>
      <div class="sf-row"><span class="sf-lbl">Life Replenish:</span><span class="sf-val">${t.lifeReplenishPct}% (${t.lifeRegen}/s)</span></div>
      <div class="sf-row"><span class="sf-lbl">Mana Replenish:</span><span class="sf-val">${t.manaReplenishPct}% (${t.manaRegen}/s)</span></div>
      <div class="sf-row"><span class="sf-lbl">Cooldown Rec.:</span><span class="sf-val">+${t.cdr}%</span></div>
      <div class="sf-row"><span class="sf-lbl">Move Speed:</span><span class="sf-val">+${t.moveSpeed}%</span></div>
      <div class="sf-row"><span class="sf-lbl">Magic Find:</span><span class="sf-val">${t.mf}%</span></div>
    `;

    if (activeView === "view-calcs") renderCalcsView(t);
  }

  function renderCalcsView(preCalc = null) {
    const t = preCalc || runCalc();
    const r = k => Math.round((t.raw[k] || 0) * 10) / 10;
    const onlyNz = document.getElementById("calcs-only-nonzero").checked;
    const q = (document.getElementById("calcs-search")?.value || "").trim().toLowerCase();
    const unavail = T("side.dpsUnavailable");

    const covExtras = [];
    if (t.dpsCoverage?.hasDot) covExtras.push("DoT");
    if (t.dpsCoverage?.hasSummon) covExtras.push("Summons");
    if (t.dpsCoverage?.hasProc) covExtras.push("Procs");
    const covLabel = covExtras.length ? T("calcs.coverageExtra", { extras: covExtras.join(", ") }) : T("calcs.coverageDirect");

    const td = t.targetDef;
    const targetDefLabel = td
      ? `${t.effTargetMitPct}% (${td.isCustom ? T("calcs.origin.manual") : `${td.presetLabel} · ${T("calcs.origin.assumed")}`})`
      : `${t.effTargetMitPct}%`;

    const allBoxes = [
      { title: `Skill Hit Damage — ${t.skillName}`, cls: "c-off", rows: [
        ["Main Skill (Effective Lv)", `${t.skillName} (Lv ${t.skillEffLvl})`, false, ["all_skills_flat", "all_skills_flat_class", "physical_skills_flat"], t.skillSources],
        ["Skill Multiplier / Synergy", t.dpsAvailable ? `${t.skillMultPct}% / +${t.synergyBonusPct}%` : unavail, false, [], t.skillSources],
        ["Pentagram Sub-Skills", `${t.subskillPts} / 20`, t.subskillPts === 0, [], t.pentagramSources],
        [T("calcs.beforeDef"), t.dpsAvailable ? fmtCompact(t.avgHitBeforeDef) : unavail, false, ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "combat_damage_percent", "cond_bonus"], t.skillSources],
        [T("calcs.targetDefUsed"), targetDefLabel, false, ["target_defense_ignored_percent", "enemy_all_resist_percent"], [{ value: t.effTargetMitPct, source: td?.isCustom ? "Manual" : "Preset (Est.)", name: `${t.enemyLabel} (${t.skillDmgType})`, origin: td?.isCustom ? "manual" : "assumed" }]],
        [T("calcs.afterDef"), t.dpsAvailable ? fmtCompact(t.avgHit) : unavail, false, ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "combat_damage_percent", "cond_bonus"], t.skillSources],
        [T("calcs.hitsPerUse"), `${t.hitsPerUse}× ${formatOriginBadge(t.hitsPerUseSource)}`, false, [], [{ value: t.hitsPerUse, source: T(`calcs.origin.${t.hitsPerUseSource}`), name: t.skillName, origin: t.hitsPerUseSource }]],
        [T("calcs.usesPerSec"), `${t.aps}/s (${t.rateSource.toUpperCase()}${t.effCooldown ? ` · CD ${t.effCooldown}s` : ""})`, false, ["attacks_per_second_base", "attack_speed_percent", "faster_cast_rate_percent", "cooldown_recovery_percent"]],
        [T("calcs.directDps"), t.dpsAvailable ? fmtCompact(t.estDps) : unavail, false, ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "combat_damage_percent", "cond_bonus"], t.skillSources],
        ["Estimated DoT DPS", t.estDotDps > 0 ? `${fmtCompact(t.estDotDps)} (${t.dotType || "ailment"}) ${formatOriginBadge("assumed")}` : `0 <span class="muted" style="font-size:10.5px;">(sem DoT nesta skill)</span>`, t.estDotDps === 0, ["ailment_damage_percent", "bleed_damage_percent", "burning_damage_percent", "poison_damage_percent", "frostbite_damage_percent", "shadowburn_damage_percent", "stasis_damage_percent", "ailment_critical_strike_chance_percent", "ailment_critical_strike_dmg_percent", "poison_tick_frequency_percent"]],
        ...(t.summonDpsMult > 1 ? [["Summon / Sentry DPS Mult", `×${t.summonDpsMult.toFixed(2)}`, false, ["summon_dmg_percent", "summon_attack_speed_percent", "summon_amount_flat", "sentry_damage_percent", "sentry_attack_speed_percent", "sentry_amount", "guardian_damage_percent", "guardian_attack_speed_percent"]]] : []),
        [T("calcs.coverage"), covLabel, false, [], []],
        ...(t.projectilesEmitted ? [[T("calcs.projectiles"), `${t.projectilesEmitted}`, false, [], [{ value: t.projectilesEmitted, source: "Skill", name: "Emitted count (does not auto-multiply single-target hits)", origin: "documented" }]]] : []),
        ["Enhanced Damage %", `+${t.ed}%`, t.ed === 0, ["enhanced_dmg_percent", "physical_dmg_percent", "physical_skill_dmg_percent"]],
        ["Attack Damage %", `+${t.attackDmgPct}%`, t.attackDmgPct === 0, ["attack_dmg_percent", "vitality_converted_to_attack_dmg_percent", "damage_from_resist"]],
        ["Additive Physical", r("additive_physical_dmg_flat"), r("additive_physical_dmg_flat") === 0, ["additive_physical_dmg_flat"]],
        ["Ignore Target Defense", `${t.ignoreDef}%`, t.ignoreDef === 0, ["target_defense_ignored_percent"]],
        ["+All / Phys Skills", `+${t.allSkills} / +${t.physSkills}`, (t.allSkills + t.physSkills) === 0, ["all_skills_flat", "all_skills_flat_class", "physical_skills_flat"]]
      ]},
      { title: "Attack / Cast Rate & Sustain", cls: "c-off", rows: [
        ["Uses per Second", `${t.aps}/s`, false, ["attacks_per_second_base", "attack_speed_percent", "total_attack_speed_percent"]],
        ["Attack Speed %", `+${t.ias}%`, t.ias === 0, ["attack_speed_percent", "total_attack_speed_percent"]],
        ["Faster Cast Rate", `+${t.fcr}%`, t.fcr === 0, ["faster_cast_rate_percent", "total_faster_cast_rate_percent"]],
        ["Cooldown Recovery", `+${t.cdr}%`, t.cdr === 0, ["cooldown_recovery_percent"]],
        ["Life Steal / Kill", `${t.lifeSteal}% / ${r("life_after_kill_flat")}`, t.lifeSteal === 0 && r("life_after_kill_flat") === 0, ["life_stolen_per_hit_percent", "life_after_kill_flat"]],
        ["Mana Steal / Kill", `${t.manaSteal}% / ${r("mana_after_kill_flat")}`, t.manaSteal === 0 && r("mana_after_kill_flat") === 0, ["mana_stolen_per_hit_percent", "mana_after_kill_flat"]],
        ["Life Replenish / Regen", `${t.lifeReplenishPct}% (${t.lifeRegen}/s)`, t.lifeReplenishPct === 0 && t.lifeRegen <= 6, ["life_replenish_percent", "replenish_life_percent", "life_per_second_flat"]],
        ["Mana Replenish / Regen", `${t.manaReplenishPct}% (${t.manaRegen}/s)`, t.manaReplenishPct === 0 && t.manaRegen <= 6, ["mana_replenish_percent", "replenish_mana_percent", "mana_per_second_flat"]]
      ]},
      { title: "Crits, Blows & Ailments", cls: "c-off", rows: [
        [T("calcs.critEligibility"), t.critEligible ? `${t.effCritChance}% (raw ${t.rawCrit}%, cap ${t.critCapPct}%)` : `${T("calcs.critIneligible")} (Spell: ${t.effCritChance}%)`, false, ["critical_strike_chance_percent", "crit_chance_percent", "spell_crit_chance_percent"]],
        ["Critical Strike Damage", `${t.effCritDmg}%`, false, ["critical_strike_dmg_percent", "crit_dmg_percent"]],
        ["Deadly Blow Chance", `${t.deadlyChance}%`, t.deadlyChance === 0, ["deadly_blow_chance_percent"]],
        ["Crushing Blow Chance", `${t.crushing}%`, t.crushing === 0, ["crushing_blow_chance_percent"]],
        ["Open Wounds", `${r("open_wound_chance_percent")}%`, r("open_wound_chance_percent") === 0, ["open_wound_chance_percent"]],
        ["Ailment Dmg / Crit", `${r("ailment_damage_percent")}% / ${r("ailment_critical_strike_chance_percent")}%`, r("ailment_damage_percent") === 0 && r("ailment_critical_strike_chance_percent") === 0, ["ailment_damage_percent", "ailment_critical_strike_chance_percent"]],
        ["Extra Dmg Multiplier (Active)", `+${t.condBonusPct}% (×${(1 + t.condBonusPct / 100).toFixed(2)})`, t.condBonusPct === 0, ["cond_bonus", "combat_damage_percent"]],
        ["Double Dmg / Multicast", `${t.doubleDmgChance || 0}% / ${t.multicastChance || 0}%`, (t.doubleDmgChance || 0) === 0 && (t.multicastChance || 0) === 0, ["double_damage_chance_percent", "multicast_chance_percent"]],
        ["Extra Dmg Stunned / Bleed", `${r("extra_dmg_to_stunned_percent")}% / ${r("extra_dmg_to_bleeding_percent")}%`, (r("extra_dmg_to_stunned_percent") + r("extra_dmg_to_bleeding_percent")) === 0, ["extra_dmg_to_stunned_percent", "extra_dmg_to_bleeding_percent"]]
      ]},
      { title: "Attributes & Economy", cls: "c-attr", rows: [
        ["Strength", t.totalStr, false, ["strength_flat", "all_attributes_flat", "strength_increase_percent"]],
        ["Dexterity", t.totalDex, false, ["dexterity_flat", "all_attributes_flat"]],
        ["Intelligence", t.totalInt, false, ["intelligence_flat", "all_attributes_flat"]],
        ["Vitality", t.totalVit, false, ["vitality_flat", "all_attributes_flat"]],
        ["Energy", t.totalEnergy, false, ["energy_flat", "all_attributes_flat"]],
        ["Attack Rating", t.totalAR, false, ["attack_rating_flat", "attack_rating_percent"]],
        ["Movement Speed", `+${t.moveSpeed}%`, t.moveSpeed === 0, ["movement_speed_percent"]],
        ["Magic Find / Gold", `${t.mf}% / ${t.gf}%`, (t.mf + t.gf) === 0, ["magic_find_percent", "extra_gold_from_kills_percent"]]
      ]},
      { title: "Life, Mana, Armour & eHP", cls: "c-def", rows: [
        ["Effective Hit Pool (Avg)", `${fmtCompact(t.estEhp)} ${formatOriginBadge("assumed")}`, false, ["life_flat", "vitality_flat", "defense_base", "reduced_physical_dmg_taken_percent"]],
        ["eHP — c/ Avoidance (Block/Dodge)", `${fmtCompact(t.avoidanceEhp || t.estEhp)} ${formatOriginBadge("assumed")}`, (t.block + t.dodge) === 0, ["block_chance_base", "block_chance_percent", "dodge_chance_percent"]],
        ["eHP — Physical", fmtCompact(t.ehpByType?.physical || t.estEhp), false, ["life_flat", "defense_base", "reduced_physical_dmg_taken_percent", "phys_dmg_taken_as_arcane_percent"]],
        ["eHP — Fire / Cold / Light", `${fmtCompact(t.ehpByType?.fire || 0)} / ${fmtCompact(t.ehpByType?.cold || 0)} / ${fmtCompact(t.ehpByType?.lightning || 0)}`, false, ["fire_resist_percent", "cold_resist_percent", "lightning_resist_percent", "all_resist_percent"]],
        ["eHP — Arcane / Poison", `${fmtCompact(t.ehpByType?.arcane || 0)} / ${fmtCompact(t.ehpByType?.poison || 0)}`, false, ["arcane_resist_percent", "poison_resist_percent", "all_resist_percent"]],
        ["Total Life", t.hp, false, ["life_flat", "life_percent", "vitality_flat"]],
        ["Total Mana", t.mana, false, ["mana_flat", "mana_percent", "energy_flat"]],
        ["Armor (Defense)", `${t.totalArmor} (${t.armorMitPct}%)`, false, ["defense_base", "enhanced_defense_percent", "armor_flat"]],
        ["Physical Dmg Reduction", `${t.dr}%`, t.dr === 0, ["reduced_physical_dmg_taken_percent", "reduced_all_dmg_taken_percent"]],
        ["Magic Dmg Reduction", `${t.magicDr}%`, t.magicDr === 0, ["reduced_magic_dmg_taken_percent", "reduced_all_dmg_taken_percent"]],
        ["Elem Absorb (F/C/L/A/P)", `${t.elemAbsorb?.fire || 0}%/${t.elemAbsorb?.cold || 0}%/${t.elemAbsorb?.lightning || 0}%/${t.elemAbsorb?.arcane || 0}%/${t.elemAbsorb?.poison || 0}%`, ((t.elemAbsorb?.fire || 0) + (t.elemAbsorb?.cold || 0) + (t.elemAbsorb?.lightning || 0) + (t.elemAbsorb?.arcane || 0) + (t.elemAbsorb?.poison || 0)) === 0, ["fire_dmg_absorbed_percent", "cold_dmg_absorbed_percent", "lightning_dmg_absorbed_percent", "arcane_dmg_absorbed_percent", "poison_dmg_absorbed_percent", "magic_dmg_absorbed_percent"]],
        ["Flat Dmg Reduced", r("reduced_dmg_taken_flat"), r("reduced_dmg_taken_flat") === 0, ["reduced_dmg_taken_flat"]]
      ]},
      { title: "5 Resistances & Avoidance", cls: "c-def", rows: [
        ["Arcane Resistance", `${t.effArcane}% (Cap ${t.resCap}%)`, false, ["arcane_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty", origin: "documented" }]],
        ["Fire Resistance", `${t.effFire}% (Cap ${t.resCap}%)`, false, ["fire_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty", origin: "documented" }]],
        ["Cold Resistance", `${t.effCold}% (Cap ${t.resCap}%)`, false, ["cold_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty", origin: "documented" }]],
        ["Lightning Resistance", `${t.effLight}% (Cap ${t.resCap}%)`, false, ["lightning_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty", origin: "documented" }]],
        ["Poison Resistance", `${t.effPoison}% (Cap ${t.resCap}%)`, false, ["poison_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty", origin: "documented" }]],
        ["Block / FHR", `${t.block}% / ${t.fhr}%`, (t.block + t.fhr) === 0, ["block_chance_base", "faster_hit_recovery_percent"]],
        ["Spell Suppression", `${r("suppress_spell_hits")}%`, r("suppress_spell_hits") === 0, ["suppress_spell_hits"]],
        ["Cannot Be Frozen", r("cannot_be_frozen_none") > 0 ? "Yes" : "No", r("cannot_be_frozen_none") === 0, ["cannot_be_frozen_none"]]
      ]},
      { title: "Elemental & Magic Skills", cls: "c-off", rows: [
        ["Magic Skill Dmg", `${Math.round((r("magic_skill_dmg_percent") + (t.convMagicDmgPct || 0) + (t.convResDmgPct || 0)) * 10) / 10}%`, (r("magic_skill_dmg_percent") + (t.convMagicDmgPct || 0) + (t.convResDmgPct || 0)) === 0, ["magic_skill_dmg_percent", "intelligence_converted_to_magic_skill_dmg_percent", "vitality_converted_to_magic_skill_dmg_percent", "damage_from_resist"]],
        ["Arcane / Cold Skill Dmg", `${Math.round((r("arcane_skill_dmg_percent") + (t.convElemByType?.arcane || 0)) * 10) / 10}% / ${Math.round((r("cold_skill_dmg_percent") + (t.convElemByType?.cold || 0)) * 10) / 10}%`, (r("arcane_skill_dmg_percent") + r("cold_skill_dmg_percent") + (t.convElemByType?.arcane || 0) + (t.convElemByType?.cold || 0)) === 0, ["arcane_skill_dmg_percent", "cold_skill_dmg_percent", "intelligence_converted_to_arcane_skill_dmg_percent", "cold_resist_converted_to_cold_skill_dmg_percent"]],
        ["Fire / Poison Skill Dmg", `${Math.round((r("fire_skill_dmg_percent") + (t.convElemByType?.fire || 0)) * 10) / 10}% / ${Math.round((r("poison_skill_dmg_percent") + (t.convElemByType?.poison || 0)) * 10) / 10}%`, (r("fire_skill_dmg_percent") + r("poison_skill_dmg_percent") + (t.convElemByType?.fire || 0) + (t.convElemByType?.poison || 0)) === 0, ["fire_skill_dmg_percent", "poison_skill_dmg_percent", "intelligence_converted_to_fire_skill_dmg_percent", "poison_resist_converted_to_poison_skill_dmg_percent"]],
        ["Lightning Skill Dmg", `${r("lightning_skill_dmg_percent")}%`, r("lightning_skill_dmg_percent") === 0, ["lightning_skill_dmg_percent"]],
        ["Ignore All Enemy Res", `${r("enemy_all_resist_percent")}%`, r("enemy_all_resist_percent") === 0, ["enemy_all_resist_percent"]]
      ]},
      { title: "Summoned (Summons / Sentries / Guardians)", cls: "c-sum", rows: [
        ["Summon Damage / Life", `${r("summon_dmg_percent")}% / ${r("summon_life_percent")}%`, (r("summon_dmg_percent") + r("summon_life_percent")) === 0, ["summon_dmg_percent", "summon_life_percent"]],
        ["Summon Res / DR", `${r("summon_all_resist_percent")}% / ${r("summon_reduced_dmg_taken_percent")}%`, (r("summon_all_resist_percent") + r("summon_reduced_dmg_taken_percent")) === 0, ["summon_all_resist_percent", "summon_reduced_dmg_taken_percent"]],
        ["Summon Amount / IAS", `+${r("summon_amount_flat")} / ${r("summon_attack_speed_percent")}%`, (r("summon_amount_flat") + r("summon_attack_speed_percent")) === 0, ["summon_amount_flat", "summon_attack_speed_percent"]],
        ["Sentry Dmg / Amount", `${r("sentry_damage_percent")}% / +${r("sentry_amount")}`, (r("sentry_damage_percent") + r("sentry_amount")) === 0, ["sentry_damage_percent", "sentry_amount"]],
        ["Guardian Dmg / IAS", `${r("guardian_damage_percent")}% / ${r("guardian_attack_speed_percent")}%`, (r("guardian_damage_percent") + r("guardian_attack_speed_percent")) === 0, ["guardian_damage_percent", "guardian_attack_speed_percent"]]
      ]}
    ];

    const rowDataMap = [];
    const container = document.getElementById("calcs-content");
    container.innerHTML = allBoxes.map(b => {
      const list = onlyNz ? b.rows.filter(x => !x[2]) : b.rows;
      const rowsHtml = list.map(row => {
        const [label, val, isZero, sids, extra] = row;
        const matched = q && label.toLowerCase().includes(q);
        const rid = rowDataMap.length;
        rowDataMap.push({ label, val, sids: sids || [], extra: extra || [] });
        return `<div class="calc-row ${isZero ? "zero" : ""} ${matched ? "matched" : ""}" data-calc-rid="${rid}"><span>${label}</span><strong>${val}</strong></div>`;
      }).join("");
      return `<div class="calc-box ${b.cls}"><div class="calc-box-head"><span>${b.title}</span></div><div class="calc-rows">${rowsHtml || `<span class="muted">Nenhum ativo</span>`}</div></div>`;
    }).join("");

    // Hover + Click-to-Pin Source Breakdown estilo PoB (com rótulo claro de Stat e unidade)
    const STAT_SHORT_LABELS = {
      attack_dmg_base: "Base Weapon Dmg",
      enhanced_dmg_percent: "Enhanced Dmg",
      enhanced_dmg_based_on_level_percent: "ED / Lv",
      attack_dmg_percent: "Attack Dmg",
      additive_physical_dmg_flat: "Flat Phys Dmg",
      physical_dmg_percent: "Physical Dmg",
      physical_skill_dmg_percent: "Phys Skill Dmg",
      combat_damage_percent: "Combat Dmg",
      cond_bonus: "Extra Dmg vs Ailment",
      all_skills_flat: "+All Skills",
      all_skills_flat_class: "+Class Skills",
      physical_skills_flat: "+Phys Skills",
      melee_skills_flat: "+Melee Skills",
      attacks_per_second_base: "Base APS",
      attack_speed_percent: "Attack Speed",
      total_attack_speed_percent: "Total IAS",
      faster_cast_rate_percent: "Cast Rate",
      cooldown_recovery_percent: "Skill Haste",
      critical_strike_chance_percent: "Crit Chance",
      critical_strike_dmg_percent: "Crit Dmg",
      spell_crit_chance_percent: "Spell Crit",
      spell_crit_dmg_percent: "Spell Crit Dmg",
      target_defense_ignored_percent: "Ignore Def",
      life_flat: "Flat Life",
      life_percent: "Max Life",
      vitality_flat: "Vitality",
      strength_flat: "Strength",
      dexterity_flat: "Dexterity",
      intelligence_flat: "Intelligence",
      all_attributes_flat: "All Attr",
      all_resist_percent: "All Res",
      fire_resist_percent: "Fire Res",
      cold_resist_percent: "Cold Res",
      lightning_resist_percent: "Light Res",
      arcane_resist_percent: "Arcane Res",
      poison_resist_percent: "Poison Res",
      defense_base: "Base Def",
      armor_flat: "Flat Armor",
      reduced_physical_dmg_taken_percent: "Phys DR",
      reduced_magic_dmg_taken_percent: "Magic DR",
      reduced_all_dmg_taken_percent: "All DR"
    };
    const formatSrcStatLabel = s => {
      if (!s.sid) {
        if (s.source === "Main Skill") return "Skill Mult";
        if (s.source === "Synergy") return "Synergy";
        if (s.source === "Skill") return "Base Lv";
        if (s.source === "Gear" && /\+All/.test(s.name || "")) return "+Skills";
        return s.source || "Stat";
      }
      if (STAT_SHORT_LABELS[s.sid]) return STAT_SHORT_LABELS[s.sid];
      return s.sid.replace(/_percent$/, "").replace(/_flat$/, "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    };
    const formatSrcValue = s => {
      const isPct = Boolean(s.sid && (s.sid.endsWith("_percent") || s.sid === "cond_bonus")) || s.source === "Synergy" || (s.source === "Main Skill" && /\(Attack Damage\)/i.test(s.name || ""));
      const sign = s.value > 0 ? "+" : "";
      return `${sign}${s.value}${isPct ? "%" : ""}`;
    };

    const unpinCalcTip = () => {
      document.querySelectorAll(".calc-row.pinned-row").forEach(r => r.classList.remove("pinned-row"));
      window._pinnedCalcRowEl = null;
      globalTip.classList.remove("pinned", "visible", "calc-tip-wide");
      globalTip.style.borderColor = "#8a642c";
    };
    const estimateSourceFlatDps = (s, bd, targetTotal) => {
      if (!bd || !targetTotal || !Number.isFinite(Number(s.value))) return null;
      const v = Number(s.value);
      if (v === 0) return null;
      if (bd.isPhysical) {
        if (s.sid === "attack_dmg_base" && bd.weaponAvgBase > 0 && bd.baseWithEd > 0) {
          const share = (v * (1 + bd.ed / 100)) / bd.baseWithEd;
          return Math.round(targetTotal * share);
        }
        if ((s.sid === "enhanced_dmg_percent" || s.sid === "physical_dmg_percent" || s.sid === "physical_skill_dmg_percent") && bd.baseWithEd > 0) {
          const share = (bd.weaponAvg * (v / 100)) / bd.baseWithEd;
          return Math.round(targetTotal * share);
        }
        if ((s.sid === "additive_physical_dmg_flat" || s.sid === "physical_dmg_flat") && bd.baseWithEd > 0) {
          return Math.round(targetTotal * (v / bd.baseWithEd));
        }
      } else {
        if (s.sid && s.sid.endsWith("_flat") && bd.baseWithEd > 0) {
          return Math.round(targetTotal * (v / bd.baseWithEd));
        }
      }
      if (s.sid === "attack_dmg_percent" || (s.sid && s.sid.endsWith("_skill_dmg_percent"))) {
        const denom = 1 + bd.incBucketPct / 100;
        if (denom > 0) return Math.round(targetTotal * ((v / 100) / denom));
      }
      if (s.sid === "cond_bonus" || s.sid === "combat_damage_percent") {
        const denom = 1 + bd.condBonusPct / 100;
        if (denom > 0) return Math.round(targetTotal * ((v / 100) / denom));
      }
      if (s.source === "Synergy") {
        const denom = 1 + bd.synergyBonusPct / 100;
        if (denom > 0) return Math.round(targetTotal * ((v / 100) / denom));
      }
      return null;
    };
    const buildFormulaSummaryHtml = (info) => {
      const bd = t.dpsBreakdown;
      if (!bd || !t.dpsAvailable) return "";
      const isDpsRow = info.label === T("calcs.directDps") || info.label === T("calcs.beforeDef") || info.label === T("calcs.afterDef");
      if (!isDpsRow) return "";
      const baseLine = bd.isPhysical
        ? `<span class="pf-lbl">Base:</span> Weapon ${fmtCompact(Math.round(bd.weaponAvg))} × ED (×${(1 + bd.ed / 100).toFixed(2)}) + Flat ${fmtCompact(Math.round(bd.flatPhys + bd.skillFlatDmg))} = <span class="pf-eq">${fmtCompact(Math.round(bd.baseWithEd))}</span>`
        : `<span class="pf-lbl">Base:</span> Skill ${fmtCompact(Math.round(bd.baseFlat))} + Flat ${fmtCompact(Math.round(bd.elemFlat))} = <span class="pf-eq">${fmtCompact(Math.round(bd.baseWithEd))}</span>`;
      const multParts = [
        `Skill ${(bd.skillMultPct / 100).toFixed(2)}×`,
        bd.synergyBonusPct ? `Synergy ${(1 + bd.synergyBonusPct / 100).toFixed(2)}×` : null,
        bd.subtreeDmgPct ? `Pentagram ${(1 + bd.subtreeDmgPct / 100).toFixed(2)}×` : null,
        bd.incBucketPct ? `Inc Dmg ${(1 + bd.incBucketPct / 100).toFixed(2)}×` : null,
        bd.condBonusPct ? `Extra Dmg ${(1 + bd.condBonusPct / 100).toFixed(2)}×` : null,
        `${bd.attrLabel} ${bd.attrMult.toFixed(2)}×`,
        bd.critMult > 1 ? `Crit ${bd.critMult.toFixed(2)}×` : null,
        bd.deadlyMult > 1 ? `Deadly ${bd.deadlyMult.toFixed(2)}×` : null,
        bd.doubleDmgMult > 1 ? `Double ${bd.doubleDmgMult.toFixed(2)}×` : null,
        bd.totalDmgDealtMult !== 1 ? `Wargod ${bd.totalDmgDealtMult.toFixed(2)}×` : null
      ].filter(Boolean).join(" · ");
      const hitLine = `<span class="pf-lbl">Hit:</span> ${fmtCompact(t.avgHitBeforeDef)} (before def) → Def ${bd.mitPct}% → <span class="pf-eq">${fmtCompact(t.avgHit)}</span>`;
      const dpsLine = `<span class="pf-lbl">Direct DPS:</span> ${fmtCompact(t.avgHit)} × ${bd.hitsPerUse} hit × ${bd.rate.toFixed(2)}/s${bd.multicastMult > 1 ? ` × Multicast ${bd.multicastMult.toFixed(2)}×` : ""}${bd.summonMult > 1 ? ` × Summon ${bd.summonMult.toFixed(2)}×` : ""} = <span class="pf-eq">${fmtCompact(t.estDps)}</span>`;
      return `<div class="pob-formula-box"><div>${baseLine}</div><div><span class="pf-lbl">Mults:</span> ${multParts}</div><div>${hitLine}</div><div>${dpsLine}</div></div>`;
    };
    const buildCalcTipHtml = (info, isPinned) => {
      const srcs = t.getSources(info.sids, info.extra);
      const isDpsRow = info.label === T("calcs.directDps") || info.label === T("calcs.beforeDef") || info.label === T("calcs.afterDef");
      const targetNum = info.label === T("calcs.directDps") ? t.estDps : (info.label === T("calcs.beforeDef") ? t.avgHitBeforeDef : t.avgHit);
      const formulaHtml = buildFormulaSummaryHtml(info);
      let bodyHtml = "";
      if (!srcs.length) {
        bodyHtml = `<div class="muted" style="margin-top:4px;">Nenhuma fonte ativa (0)</div>`;
      } else {
        const showFlatCol = isDpsRow && t.dpsAvailable && targetNum > 0;
        const flatColTitle = info.label === T("calcs.directDps") ? "DPS Flat" : "Hit Flat";
        const trs = srcs.map(s => {
          const flatEst = showFlatCol ? estimateSourceFlatDps(s, t.dpsBreakdown, targetNum) : null;
          const flatTd = showFlatCol ? `<td class="dps-contrib">${flatEst ? `${flatEst > 0 ? "+" : ""}${fmtCompact(flatEst)}` : "—"}</td>` : "";
          return `<tr><td>${formatSrcValue(s)}</td><td><span class="calc-stat-pill">${formatSrcStatLabel(s)}</span></td>${flatTd}<td>${s.source}</td><td class="src-name-col">${s.name}</td><td>${formatOriginBadge(s.origin || "documented")}</td></tr>`;
        }).join("");
        bodyHtml = `<table class="pob-breakdown-table"><thead><tr><th>Value</th><th>Stat</th>${showFlatCol ? `<th>${flatColTitle}</th>` : ""}<th>Source</th><th>Source Name</th><th>Origin</th></tr></thead><tbody>${trs}</tbody></table>`;
      }
      const closeBtn = isPinned
        ? `<button type="button" id="calc-tip-close" class="pob-btn mini danger" title="Fechar">✕</button>`
        : `<span class="muted" style="font-size:10px;">Clique p/ fixar</span>`;
      return `<div class="calc-tip-head"><strong style="color:#4ade80">${info.label}: ${info.val}</strong>${closeBtn}</div>${formulaHtml}${bodyHtml}`;
    };

    container.querySelectorAll(".calc-row").forEach(el => {
      const info = rowDataMap[Number(el.dataset.calcRid)];
      el.addEventListener("mouseenter", e => {
        if (globalTip.classList.contains("pinned")) return;
        globalTip.style.borderColor = "#22c55e";
        globalTip.innerHTML = buildCalcTipHtml(info, false);
        globalTip.classList.add("visible", "calc-tip-wide");
        posTip(globalTip, e);
      });
      el.addEventListener("mousemove", e => {
        if (!globalTip.classList.contains("pinned")) posTip(globalTip, e);
      });
      el.addEventListener("mouseleave", () => {
        if (globalTip.classList.contains("pinned")) return;
        globalTip.classList.remove("visible", "calc-tip-wide");
        globalTip.style.borderColor = "#8a642c";
      });
      el.addEventListener("click", e => {
        e.stopPropagation();
        if (window._pinnedCalcRowEl === el && globalTip.classList.contains("pinned")) {
          unpinCalcTip();
          return;
        }
        document.querySelectorAll(".calc-row.pinned-row").forEach(r => r.classList.remove("pinned-row"));
        window._pinnedCalcRowEl = el;
        el.classList.add("pinned-row");
        globalTip.style.borderColor = "#facc15";
        globalTip.innerHTML = buildCalcTipHtml(info, true);
        globalTip.classList.add("visible", "pinned", "calc-tip-wide");
        posTip(globalTip, e);
        document.getElementById("calc-tip-close")?.addEventListener("click", ev => {
          ev.stopPropagation();
          unpinCalcTip();
        });
      });
    });
    if (!window._calcPinDismissBound) {
      window._calcPinDismissBound = true;
      document.addEventListener("click", e => {
        if (globalTip.classList.contains("pinned") && !globalTip.contains(e.target) && !e.target.closest?.(".calc-row")) {
          unpinCalcTip();
        }
      });
      window.addEventListener("keydown", e => {
        if (e.key === "Escape" && globalTip.classList.contains("pinned")) {
          unpinCalcTip();
        }
      });
    }
  }

  // ==================== CODEX VIEW ====================
  function matchesMultiSearch(haystack, rawQuery) {
    const terms = (rawQuery || "").toLowerCase().split("|").map(t => t.trim()).filter(Boolean);
    if (!terms.length) return true;
    const text = (haystack || "").toLowerCase();
    return terms.every(t => text.includes(t));
  }

  const CODEX_CAT_BY_KEY = new Map(EQUIPMENT_CATALOG.map(item => [item.k, item]));
  const formatCodexRangeStat = st => hasRange(st) ? formatStatLine(st, `${st.min1}–${st.max1}`) : formatStatLine(st, st.min1 ?? 0);

  function resolveCodexItemInfo(it, bossName, bossMeta = null, dropChanceOverride = undefined) {
    const cat = CODEX_CAT_BY_KEY.get(it.k);
    const hs = HS_ITEMS_DB[it.k];
    const rawRarity = (cat?.r || hs?.metadata?.rarity || it.r || "heroic").toLowerCase();
    const rCls = rawRarity === "satanic set" ? "set" : rawRarity.split(" ")[0];
    const tier = cat?.tier || hs?.metadata?.tier || it.t || "";
    const lvl = cat?.lvl ?? hs?.metadata?.lvlreq ?? null;
    const dropSrc = cat?.drop || `Drop: ${bossName}`;
    const dropChance = dropChanceOverride !== undefined
      ? dropChanceOverride
      : (bossMeta?.drops?.[it.k] || cat?.dropRate || cat?.chance || hs?.metadata?.drop?.[0]?.chance || null);
    const rawStats = cat?.st?.length ? cat.st : (hs?.stats || []);
    const itemObj = {
      k: it.k,
      name: it.n || cat?.n || hs?.metadata?.name || it.k,
      rarity: rCls,
      tier,
      lvl,
      drop: dropSrc,
      st: rawStats
    };
    const slot = cat?.slot === "body"
      ? ({ gloves: "gloves", boots: "boots", helm: "helm", belt: "belt", shield: "offhand" }[cat.sub] || cat.slot)
      : (cat?.slot || (hs?.metadata?.type === "Charm" ? "charm" : ""));
    return {
      k: it.k,
      name: itemObj.name,
      rawRarity,
      rCls,
      tier,
      type: it.ty || hs?.metadata?.type || cat?.sub || "",
      lvl,
      slot,
      itemObj,
      sprite: getSpriteUrl(it.k, cat?.s),
      dropSrc,
      dropChance,
      rawStats,
      stats: rawStats.map(formatCodexRangeStat)
    };
  }

  function bindCodexDropHover(root, infoMap) {
    const hideTip = () => {
      globalTip.classList.remove("visible", "codex-item-card");
    };
    root.querySelectorAll(".cx-drop-item[data-boss-key]").forEach(btn => {
      const showTip = e => {
        const info = infoMap.get(btn.dataset.bossKey);
        if (!info) return;
        const subBits = [
          info.rawRarity.toUpperCase(),
          info.tier ? `Tier ${info.tier}` : "",
          info.type || info.slot.toUpperCase()
        ].filter(Boolean).join(" • ");
        const reqHtml = itemRequirementInfo(info.itemObj, info.slot);
        const dropHtml = info.dropChance ? `${info.dropSrc} (${info.dropChance})` : info.dropSrc;
        const rollHtml = info.rawStats.length
          ? info.rawStats.map(st => {
              if (!hasRange(st)) return `<li class="roll-row">• ${formatStatLine(st, st.min1 ?? 0)}</li>`;
              return `<li class="roll-row ranged">
                <div class="roll-top">
                  <span class="r-txt">• ${formatStatLine(st, `${st.min1}–${st.max1}`)}</span>
                  <span class="roll-rng">🎛️ ${st.min1}–${st.max1}</span>
                </div>
              </li>`;
            }).join("")
          : `<li class="muted">Stats detalhados indisponíveis no catálogo.</li>`;
        globalTip.innerHTML = `
          <div class="insp-hero">
            <div class="insp-thumb">${info.sprite ? `<img src="${info.sprite}" alt="${info.name}" />` : `<span>⚔️</span>`}</div>
            <div>
              <div class="insp-title sl-val r-${info.rCls}">${info.name}</div>
              <div class="insp-sub">${subBits}</div>
              ${reqHtml}
            </div>
          </div>
          <div class="cx-tip-drop">${dropHtml}</div>
          <ul class="roll-list">${rollHtml}</ul>
        `;
        globalTip.classList.add("codex-item-card", "visible");
        posTip(globalTip, e);
      };
      btn.addEventListener("mouseenter", showTip);
      btn.addEventListener("focus", showTip);
      btn.addEventListener("mousemove", e => posTip(globalTip, e));
      btn.addEventListener("mouseleave", hideTip);
      btn.addEventListener("blur", hideTip);
    });
  }

  function renderCodexView() {
    const body = document.getElementById("codex-body");
    const q = (document.getElementById("codex-search").value || "").trim().toLowerCase();

    if (activeCodexTab === "cx-rw") {
      const rwStatsDb = window.RUNEWORD_STATS_DB || {};
      const rwBasesDb = window.RUNEWORD_BASES_DB || [];
      const catRwMap = new Map(FULL_CATALOG.filter(i => i.r === "runeword").map(i => [i.k, i]));
      const fmtHsStat = (k, v) => {
        const pretty = k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        const valStr = Array.isArray(v) ? `${v[0]}–${v[1]}` : `${v}`;
        const isPct = /damage|speed|chance|res|steal|leech|break|ignored|reduction|rating|find|recovery|fcr|cdr|crit|wound|blow|block|dodge|regen|replenish|armor|defense_pct/i.test(k);
        return isPct && !/flat|rating|multi|enemies|skills|sockets/i.test(k) ? `+${valStr}% ${pretty}` : `+${valStr} ${pretty}`;
      };
      const getRwStatLines = rw => {
        const catSt = BOOT_RUNEWORD_STATS[rw.id] || (rw.st?.length ? rw.st : catRwMap.get(rw.id)?.st);
        if (catSt?.length) {
          return catSt.map(st => hasRange(st) ? formatStatLine(st, `${st.min1}–${st.max1}`) : formatStatLine(st, st.min1 ?? 0));
        }
        const hs = rwStatsDb[(rw.name || "").toLowerCase().trim()];
        if (hs?.stats) return Object.entries(hs.stats).map(([k, v]) => fmtHsStat(k, v));
        return [];
      };

      if (!window._codexRwCache) {
        window._codexRwCache = FULL_RUNEWORDS.map(rw => {
          const lines = getRwStatLines(rw);
          const haystack = `${rw.name} ${rw.sockets}s lv ${rw.lvl ?? ""} ${rw.runes.join(" ")} ${RUNEWORD_SPRITES[rw.id]?.map(rune => rune.name).join(" ") || ""} ${rw.bases.join(" ")} ${lines.join(" ")}`.toLowerCase();
          return { rw, lines, haystack };
        });
      }
      const list = q
        ? window._codexRwCache.filter(entry => matchesMultiSearch(entry.haystack, q))
        : window._codexRwCache;

      const rwMap = new Map();
      body.innerHTML = list.map(({ rw, lines }) => {
        rwMap.set(rw.id, { rw, lines });
        return `
          <div class="cx-card cx-rw-card" data-rw-id="${rw.id}" tabindex="0" role="button">
            <div class="cx-head"><span class="cx-title" style="color:#fb923c">${rw.name}</span><span class="cx-sub" style="margin-left:auto">${rw.sockets}s • Lv ${rw.lvl ?? "?"}</span></div>
            <div>${renderRuneSequence(rw.id, true, { bases: rw.bases }) || rw.runes.map(x => `<code>${x}</code>`).join(" ")}</div>
            <div class="cx-sub">Bases: ${rw.bases.join(", ")}</div>
            ${lines.length ? `<ul class="cx-stats">${lines.map(l => `<li>• ${l}</li>`).join("")}</ul>` : `<div class="muted" style="font-size:11px;">Sem status registrados.</div>`}
            <div class="cx-rw-hint">Clique para ver bases recomendadas</div>
          </div>
        `;
      }).join("");

      const openRwModal = rwId => {
        const item = rwMap.get(rwId);
        if (!item) return;
        const { rw, lines } = item;
        document.getElementById("rw-detail-title").textContent = `${rw.name} (${rw.sockets}s · Lv ${rw.lvl ?? "?"})`;
        const allowed = new Set((rw.bases || []).map(b => b.toLowerCase()));
        const candidates = rwBasesDb
          .filter(b => allowed.has((b.baseType || "").toLowerCase()) && b.maxSockets >= rw.sockets)
          .map(b => {
            const avgDmg = b.damageMin != null ? ((b.damageMin + (b.damageMax ?? b.damageMin)) / 2) * (b.attackSpeed || 1) : 0;
            const avgDef = b.defenseMin != null ? (b.defenseMin + (b.defenseMax ?? b.defenseMin)) / 2 : 0;
            const exactSock = b.maxSockets === rw.sockets ? 1 : 0;
            const score = (avgDmg * 10 + avgDef) + exactSock * 5;
            return { ...b, score, exactSock };
          })
          .sort((a, b) => b.score - a.score);

        const topByType = new Set();
        for (const c of candidates) {
          if (!topByType.has(c.baseType)) {
            topByType.add(c.baseType);
            c.isTop = true;
          }
        }

        const basesHtml = candidates.length
          ? `<div class="rw-base-grid">${candidates.map(b => {
              const dmgLine = b.damageMin != null ? `Dano: ${b.damageMin}–${b.damageMax} · ${b.attackSpeed}/s` : "";
              const defLine = b.defenseMin != null ? `Defesa: ${b.defenseMin}–${b.defenseMax}` : "";
              const impLine = b.implicit ? Object.entries(b.implicit).map(([k, v]) => fmtHsStat(k, v)).join(", ") : "";
              return `<div class="rw-base-card ${b.isTop ? "top-pick" : ""}">
                <div class="rw-base-top">
                  <span>${b.name}</span>
                  ${b.isTop ? `<span class="rw-top-badge">★ Top Pick</span>` : ""}
                </div>
                <div class="rw-base-meta">${b.baseType}${b.description ? ` · ${b.description}` : ""} · Max ${b.maxSockets}s ${b.exactSock ? "(Exato)" : ""}</div>
                ${dmgLine ? `<div class="rw-base-stat">${dmgLine}</div>` : ""}
                ${defLine ? `<div class="rw-base-stat">${defLine}</div>` : ""}
                ${impLine ? `<div class="rw-base-stat">${impLine}</div>` : ""}
              </div>`;
            }).join("")}</div>`
          : `<div class="muted">Nenhuma base compatível encontrada no catálogo para ${rw.bases.join(", ")} (${rw.sockets}+ sockets).</div>`;

        document.getElementById("rw-detail-body").innerHTML = `
          <div>
            <div>${renderRuneSequence(rw.id, true, { bases: rw.bases }) || rw.runes.map(x => `<code>${x}</code>`).join(" ")}</div>
            <div class="cx-sub" style="margin-top:6px;">Bases permitidas: <strong>${rw.bases.join(", ")}</strong></div>
          </div>
          <div>
            <div class="bd-section-lbl">Status da Runeword</div>
            ${lines.length ? `<ul class="cx-stats">${lines.map(l => `<li>• ${l}</li>`).join("")}</ul>` : `<div class="muted">Sem status registrados.</div>`}
          </div>
          <div>
            <div class="bd-section-lbl">Bases Mais Recomendadas (${candidates.length} compatíveis com ${rw.sockets}+ sockets)</div>
            ${basesHtml}
          </div>
        `;
        document.getElementById("runeword-detail-modal").classList.add("open");
      };

      body.querySelectorAll(".cx-rw-card").forEach(card => {
        card.addEventListener("click", () => openRwModal(card.dataset.rwId));
        card.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openRwModal(card.dataset.rwId);
          }
        });
      });
    } else if (activeCodexTab === "cx-keys") {
      const list = FULL_KEYS.filter(k => matchesMultiSearch(`${k.name} ${k.where} ${k.opens} ${k.info || ""}`, q));
      const keyMap = new Map();
      body.innerHTML = list.map((k, idx) => {
        const keyId = `key_${idx}`;
        keyMap.set(keyId, k);
        const keyIcon = k.icon ? (k.icon.startsWith("sprite:") ? getSpriteUrl(null, k.icon) : k.icon) : null;
        return `
        <div class="cx-card cx-key-card" data-key-id="${keyId}" tabindex="0" role="button">
          <div class="cx-head">
            ${keyIcon ? `<img class="cx-icon" src="${keyIcon}" loading="lazy" />` : `<span class="cx-icon" style="display:flex;align-items:center;justify-content:center;">🗝️</span>`}
            <span class="cx-title">${k.name}</span>
            <span class="cx-sub" style="margin-left:auto;text-transform:uppercase;font-size:10px;">${k.cat || "key"}</span>
          </div>
          <div class="cx-sub"><strong>Onde:</strong> ${k.where}</div>
          <div class="cx-sub"><strong>Abre:</strong> ${k.opens}</div>
          ${k.info ? `<div class="cx-sub muted" style="font-style:italic;">${k.info}</div>` : ""}
          <div class="cx-rw-hint">Clique para ver detalhes, receitas e drops</div>
        </div>`;
      }).join("");

      const KEY_BOSS_HINTS = {
        "Key of Terror": ["Uber Damien"],
        "Dimensional Shard": ["Uber Reaper (Inferno Difficulty)"],
        "Battle Fragment": ["Sung Lee", "Sung Lee (Inferno Difficulty)"],
        "Colosseum Fragment": ["King Rakhul", "King Rakhul (Inferno Only)"],
        "Ruby Key": ["Ruby Chests"],
        "Tablet of Armada": ["Captain Grimtide"],
        "Tablet of Leviathan": ["Phantom Leviathan"],
        "Tablet of Parasite": ["Blood Maiden"],
        "Anubis' Ankh": ["Anubis (Inferno Difficulty)"],
        "Damien's Eye": ["Damien (Inferno Difficulty)"],
        "Gurag's Soul": ["Gurag (Inferno Difficulty)"],
        "Karp King's Bellybutton": ["Karp King (Inferno Difficulty)"],
        "Satan's Horn": ["Satan (Inferno Difficulty)"],
        "Death's Sigil": ["Grim Reaper (Inferno Difficulty)"],
        "Scroll of Ra": ["Amun Ra", "Amun Ra (Inferno Difficulty)"],
        "Tower Key": ["Chaos Tower", "Rogue Chaos Tower"],
        "Angelic Key": ["Ruby Chests", "The Circle of Hatred"]
      };

      const openKeyModal = keyId => {
        const k = keyMap.get(keyId);
        if (!k) return;
        document.getElementById("key-detail-title").textContent = k.name;

        const craftHtml = k.craftedFrom?.length
          ? `<div>
              <div class="bd-section-lbl">Receita de Crafting</div>
              ${k.craftedFrom.map(c => `
                <div class="cx-sub" style="margin-bottom:6px;">${c.desc || c.name}</div>
                <div class="kd-craft-list">
                  ${(c.in || []).map(ing => {
                    const sp = ing.s ? getSpriteUrl(null, ing.s) : null;
                    return `<span class="kd-ing">${sp ? `<img src="${sp}" alt="" loading="lazy">` : ""}<strong>${ing.amount}x</strong> ${ing.name}</span>`;
                  }).join("")}
                </div>
              `).join("")}
            </div>`
          : "";

        const usedHtml = k.usedIn?.length
          ? `<div>
              <div class="bd-section-lbl">Usada para Craftar</div>
              <div class="kd-craft-list">${k.usedIn.map(u => `<span class="kd-ing">🔨 ${u.name}</span>`).join("")}</div>
            </div>`
          : "";

        const rewardHtml = k.rewardOf?.length
          ? `<div class="cx-sub"><strong>Recompensa de Quest:</strong> ${k.rewardOf.join(", ")}</div>`
          : "";

        const bossNames = KEY_BOSS_HINTS[k.name] || [];
        const matchedBosses = FULL_BOSS_DROPS.filter(b => bossNames.includes(b.boss));
        const keyInfoMap = new Map();
        const dropsHtml = matchedBosses.length
          ? `<div>
              <div class="bd-section-lbl">Drops Relacionados (${matchedBosses.map(b => b.boss).join(", ")})</div>
              <div class="cx-drop-list">
                ${matchedBosses.flatMap(b => b.items.map(it => {
                  const info = resolveCodexItemInfo(it, b.boss);
                  const mapKey = `key_${b.boss}::${it.k}`;
                  keyInfoMap.set(mapKey, info);
                  return `<button type="button" class="cx-drop-item r-${info.rCls}" data-boss-key="${mapKey}">
                    ${info.sprite ? `<img class="cx-drop-icon" src="${info.sprite}" alt="" loading="lazy" />` : ""}
                    <span>${info.name}</span>
                    ${info.tier ? `<span class="cx-drop-tier">${info.tier}</span>` : ""}
                  </button>`;
                })).join("")}
              </div>
            </div>`
          : "";

        const keyDetailBody = document.getElementById("key-detail-body");
        keyDetailBody.innerHTML = `
          <div class="bd-hero">
            <div class="bd-portrait" style="width:96px;height:96px;">
              ${k.icon ? `<img src="${k.icon}" alt="${k.name}" style="max-width:64px;max-height:64px;" />` : `<span class="cx-boss-fallback">🗝️</span>`}
            </div>
            <div>
              <div class="muted" style="font-size:11px;text-transform:uppercase;">${k.cat || "Key"}</div>
              <h2 class="bd-title">${k.name}</h2>
              ${k.info ? `<div class="cx-sub" style="font-style:italic;color:#fde68a;">"${k.info}"</div>` : ""}
            </div>
          </div>
          <div>
            <div class="bd-section-lbl">Onde Conseguir &amp; Para que Serve</div>
            <div class="cx-sub"><strong>Onde:</strong> ${k.where}</div>
            <div class="cx-sub" style="margin-top:4px;"><strong>Abre / Uso:</strong> ${k.opens}</div>
            ${rewardHtml}
          </div>
          ${craftHtml}
          ${usedHtml}
          ${dropsHtml}
        `;
        bindCodexDropHover(keyDetailBody, keyInfoMap);
        document.getElementById("key-detail-modal").classList.add("open");
      };

      body.querySelectorAll(".cx-key-card").forEach(card => {
        card.addEventListener("click", () => openKeyModal(card.dataset.keyId));
        card.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openKeyModal(card.dataset.keyId);
          }
        });
      });
    } else if (activeCodexTab === "cx-relics") {
      const list = FULL_RELICS.filter(r => matchesMultiSearch(`${r.n} ${r.td || ""} ${(r.ln || []).join(" ")}`, q)).slice(0, 90);
      body.innerHTML = list.map(r => {
        const sp = getSpriteUrl(r.k, r.s);
        return `
          <div class="cx-card">
            <div class="cx-head">
              ${sp ? `<img class="cx-icon" src="${sp}" loading="lazy" />` : ""}
              <span class="cx-title" style="color:#f87171">${r.n}</span>
            </div>
            <div class="cx-sub">${r.td || r.d || ""}</div>
            <ul class="cx-stats">${(r.ln || []).map(l => `<li>• ${l}</li>`).join("")}</ul>
          </div>
        `;
      }).join("");
    } else if (activeCodexTab === "cx-aug") {
      const list = FULL_AUGMENTS.filter(a => matchesMultiSearch(`${a.n} ${a.d || ""} ${(a.c || []).join(" ")} ${a.p?.t || "passive"}`, q));
      body.innerHTML = list.map(a => {
        const badges = [];
        if (a.p) {
          if (a.p.t) badges.push(`⚡ ${a.p.t}`);
          if (a.p.c) badges.push(`🎲 ${a.p.c}`);
          if (a.p.b) badges.push(`⏱️ Buff ${a.p.b}`);
        } else {
          badges.push("✨ Passivo");
        }
        const cols = a.c || [];
        const lvls = a.l || [];
        const tableHtml = (cols.length && lvls.length)
          ? `<table class="aug-lv-table"><thead><tr><th>Stat</th>${lvls.map((_, i) => `<th>Lv${i + 1}</th>`).join("")}</tr></thead><tbody>${cols.map((col, ci) => `<tr><td style="text-align:left;color:var(--gold);">${col}</td>${lvls.map(row => `<td>${row[ci] ?? "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`
          : "";
        return `
          <div class="cx-card">
            <div class="cx-title" style="color:#c084fc">✨ ${a.n}</div>
            <div class="aug-meta-badges">${badges.map(b => `<span class="aug-badge">${b}</span>`).join("")}</div>
            <div class="cx-sub">${a.d || ""}</div>
            ${tableHtml}
          </div>
        `;
      }).join("");
    } else if (activeCodexTab === "cx-boss") {
      const catByKey = new Map(EQUIPMENT_CATALOG.map(item => [item.k, item]));
      const normBoss = s => (s || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
      const bossDbList = window.BOSSES_DB || [];
      const findBossMeta = bossName => {
        const clean = normBoss(bossName);
        if (clean === "sheeponia") return bossDbList.find(b => b.id === "sheep_king");
        if (clean === "uberdamien") return bossDbList.find(b => b.id === "uberDamien");
        if (clean === "uberreaper") return bossDbList.find(b => b.id === "reaper");
        if (clean === "mimic" || clean === "chaospillarmimic") return bossDbList.find(b => b.id === "mimicColossus");
        if (clean === "sonoflucifer") return bossDbList.find(b => b.id === "damien");
        return bossDbList.find(b => normBoss(b.name) === clean || normBoss(b.name).includes(clean) || clean.includes(normBoss(b.name)));
      };
      const SOURCE_IMG_MAP = {
        "Common Chest, Golden Chest, Crystal Chest": "sprite:Mimic_spr",
        "Colossal Chest": "sprite:Mimic_spr",
        "Ruby Chests": "assets/keys/ruby_key.png",
        "Chaos Pillar": "sprite:Soul_Pillar_spr",
        "Gamba Machine": "sprite:Goblin_Treasure_Down_spr",
        "Unstable Rift": "assets/keys/dimensional_shard.png",
        "Dungeons": "assets/keys/golden_key.png",
        "Boss Dungeons": "assets/keys/hellflame_key.png",
        "Dungeons, Boss Dungeons": "assets/keys/ancient_key.png",
        "Challenge Dungeon (Inferno Only)": "assets/keys/key_of_terror.png",
        "Eternal Battlefield": "assets/keys/battle_key.png",
        "Dev Command": "sprite:Boots_Developer_Boots_spr",
        "The Circle of Hatred": "sprite:Vengeful_Sentinel_Walk_Down_spr"
      };
      const resolveDropInfo = resolveCodexItemInfo;
      const bindDropHover = root => bindCodexDropHover(root, infoMap);

      const list = FULL_BOSS_DROPS.filter(b => matchesMultiSearch(`${b.boss} ${b.items.map(i => i.n).join(" ")}`, q));
      const infoMap = new Map();
      const bossEntryMap = new Map();

      body.innerHTML = list.map((b, idx) => {
        const meta = findBossMeta(b.boss);
        const rawPortrait = meta?.img || SOURCE_IMG_MAP[b.boss] || null;
        const portraitImg = rawPortrait ? (rawPortrait.startsWith("sprite:") ? getSpriteUrl(null, rawPortrait) : rawPortrait) : null;
        const bKey = `boss_${idx}`;
        bossEntryMap.set(bKey, { entry: b, meta, portraitImg });
        const ssTier = meta?.tiers?.find(t => t.tier === "SS");
        const metaLine = [
          meta?.life ? `${meta.life} life` : "",
          `${b.items.length} drops`,
          ssTier ? `SS ${ssTier.pct}` : ""
        ].filter(Boolean).join(" · ");
        return `
          <button type="button" class="cx-boss-card" data-boss-idx="${bKey}">
            <div class="cx-boss-portrait">
              ${portraitImg ? `<img src="${portraitImg}" alt="${b.boss}" loading="lazy" />` : `<span class="cx-boss-fallback">👹</span>`}
            </div>
            <div class="cx-boss-name">${b.boss}</div>
            <div class="cx-boss-meta">${metaLine}</div>
          </button>`;
      }).join("");

      const openBossDetail = bKey => {
        const pair = bossEntryMap.get(bKey);
        if (!pair) return;
        const { entry: b, meta, portraitImg } = pair;
        document.getElementById("boss-detail-title").textContent = b.boss;
        const oddsList = meta?.odds || [];
        const hasDynamic = oddsList.length > 0 && !!meta?.tierShares;
        const tierOrder = ["SS", "S", "A", "B", "C", "D"];
        const fmtTierPct = val => (Math.round(val * 10) / 10).toString().replace(/\.0$/, "") + "%";
        const fmtDropPct = val => {
          if (val >= 10) return val.toFixed(1).replace(/\.0$/, "") + "%";
          if (val >= 1) return val.toFixed(1) + "%";
          if (val >= 0.01) return val.toFixed(2) + "%";
          return val.toFixed(3) + "%";
        };
        const getLvlLabel = idx => {
          const o = oddsList[idx];
          if (!o) return "200+";
          return idx === 0 ? `${o.min}+` : `${o.min}–${oddsList[idx - 1].min - 1}`;
        };

        const renderChip = (it, bossKeyPrefix, dropOverride = undefined) => {
          const info = resolveDropInfo(it, b.boss, meta, dropOverride);
          const mapKey = `${bossKeyPrefix}::${it.k}`;
          infoMap.set(mapKey, info);
          const shortPct = info.dropChance ? info.dropChance.replace(/\s*of drops/i, "") : "";
          const filterText = [info.name, info.rawRarity, info.tier ? `${info.tier} tier ${info.tier}` : "", info.type].filter(Boolean).join(" ").toLowerCase().replace(/"/g, "&quot;");
          return `<button type="button" class="cx-drop-item r-${info.rCls}" data-boss-key="${mapKey}" data-filter="${filterText}">
            ${info.sprite ? `<img class="cx-drop-icon" src="${info.sprite}" alt="" loading="lazy" />` : ""}
            <span>${info.name}</span>
            ${shortPct ? `<span class="cx-drop-tier">${shortPct}</span>` : (info.tier ? `<span class="cx-drop-tier">${info.tier}</span>` : "")}
          </button>`;
        };

        const lvlPillsHtml = hasDynamic
          ? `<div>
              <div class="bd-section-lbl">Level Range</div>
              <div class="bd-lvl-bar">
                ${oddsList.map((_, idx) => `<button type="button" class="bd-lvl-pill${idx === 0 ? " active" : ""}" data-lvl-idx="${idx}">${getLvlLabel(idx)}</button>`).join("")}
              </div>
            </div>`
          : "";

        const detailBody = document.getElementById("boss-detail-body");
        detailBody.innerHTML = `
          <div class="bd-hero">
            <div class="bd-portrait">
              ${portraitImg ? `<img src="${portraitImg}" alt="${b.boss}" />` : `<span class="cx-boss-fallback">👹</span>`}
            </div>
            <div>
              <div class="muted" style="font-size:11px;">Boss / Drop Source</div>
              <h2 class="bd-title">${b.boss}</h2>
              ${meta?.life ? `<div class="muted">Base Life: <strong>${meta.life}</strong></div>` : ""}
              <div class="muted">Exclusive Drops: <strong>${b.items.length}</strong></div>
            </div>
          </div>
          <div id="bd-exclusive-container" data-bd-section="exclusive"></div>
          <div id="bd-pool-container" data-bd-section="pool"></div>
          <div id="boss-detail-empty" class="muted" style="display:none; font-size:12px;">Nenhum item encontrado para este filtro.</div>
        `;

        const exclusiveKeys = new Set(b.items.map(it => it.k));
        const renderLevelSlice = lvlIdx => {
          const odd = hasDynamic ? oddsList[lvlIdx] : null;
          const activeTiers = odd
            ? tierOrder.filter(t => (odd.p?.[t] || 0) > 0).map(t => ({ tier: t, pctNum: odd.p[t], pct: fmtTierPct(odd.p[t]) }))
            : (meta?.tiers || []).map(t => ({ tier: t.tier, pctNum: parseFloat(t.pct) || 5, pct: t.pct }));

          const tierContainer = document.getElementById("bd-tier-container");
          if (tierContainer) {
            tierContainer.innerHTML = activeTiers.length
              ? `<div class="bd-section-lbl">Loot Tier Chances (Level ${hasDynamic ? getLvlLabel(lvlIdx) : "200+"})</div>
                 <div class="bd-tier-bar">
                   ${activeTiers.map(t => `<div class="bd-tier-seg bd-tier-${t.tier}" style="flex:${Math.max(4, t.pctNum)}" title="Tier ${t.tier}: ${t.pct}">${t.pctNum >= 10 ? `${t.tier} ${t.pct}` : t.tier}</div>`).join("")}
                 </div>`
              : "";
          }

          const dynamicDrops = new Map();
          if (odd && meta?.tierShares) {
            for (const [tier, tierPct] of Object.entries(odd.p || {})) {
              if (!tierPct) continue;
              const shares = meta.tierShares[tier];
              if (!shares) continue;
              for (const [k, sh] of Object.entries(shares)) {
                const prev = dynamicDrops.get(k) || 0;
                dynamicDrops.set(k, prev + tierPct * sh);
              }
            }
          }

          const exclContainer = document.getElementById("bd-exclusive-container");
          if (exclContainer) {
            const chips = b.items.map(it => {
              const ov = hasDynamic ? (dynamicDrops.has(it.k) ? `${fmtDropPct(dynamicDrops.get(it.k))} of drops` : null) : undefined;
              return renderChip(it, b.boss, ov);
            }).join("");
            exclContainer.innerHTML = `
              <div class="bd-section-lbl">Exclusive Drops (passe o mouse para ver o card)</div>
              <div class="cx-drop-list">${chips}</div>
            `;
          }

          const poolContainer = document.getElementById("bd-pool-container");
          if (poolContainer) {
            let poolEntries = [];
            if (hasDynamic) {
              poolEntries = [...dynamicDrops.entries()]
                .filter(([k]) => !exclusiveKeys.has(k) && (catByKey.has(k) || HS_ITEMS_DB[k]))
                .sort((a, b2) => b2[1] - a[1])
                .map(([k, pctNum]) => [k, `${fmtDropPct(pctNum)} of drops`]);
            } else {
              poolEntries = Object.entries(meta?.drops || {})
                .filter(([k]) => !exclusiveKeys.has(k) && (catByKey.has(k) || HS_ITEMS_DB[k]))
                .sort((a, b2) => (parseFloat(b2[1]) || 0) - (parseFloat(a[1]) || 0));
            }
            poolContainer.innerHTML = poolEntries.length
              ? `<div class="bd-section-lbl">Boss Loot Pool (${poolEntries.length} itens — ordenado por % de drop)</div>
                 <div class="cx-drop-list">${poolEntries.slice(0, 80).map(([k, pctStr]) => renderChip({ k }, `${b.boss}_pool`, pctStr)).join("")}</div>`
              : "";
          }

          bindDropHover(detailBody);
          filterBossDetailItems();
        };

        if (hasDynamic) {
          detailBody.querySelectorAll(".bd-lvl-pill").forEach(pill => {
            pill.addEventListener("click", () => {
              detailBody.querySelectorAll(".bd-lvl-pill").forEach(p => p.classList.remove("active"));
              pill.classList.add("active");
              renderLevelSlice(Number(pill.dataset.lvlIdx));
            });
          });
        }

        const detailSearchEl = document.getElementById("boss-detail-search");
        if (detailSearchEl) detailSearchEl.value = "";
        renderLevelSlice(0);
        document.getElementById("boss-detail-modal").classList.add("open");
      };

      body.querySelectorAll(".cx-boss-card").forEach(card => {
        card.addEventListener("click", () => openBossDetail(card.dataset.bossIdx));
      });
    } else if (activeCodexTab === "cx-filters") {
      const USER_FILTERS_KEY = "hs_building_user_filters_v1";
      let userFilters = [];
      try { userFilters = JSON.parse(localStorage.getItem(USER_FILTERS_KEY) || "[]"); } catch { userFilters = []; }
      if (!Array.isArray(userFilters)) userFilters = [];

      const filtered = userFilters.filter(f => !q || `${f.name} ${f.desc}`.toLowerCase().includes(q));
      body.innerHTML = `
        <div class="cx-card" style="grid-column:1 / -1;">
          <div class="cx-title">📋 Meus Loot Filters (Local)</div>
          <div class="cx-sub">Salve seus próprios códigos de Loot Filter do Hero Siege para copiar rapidamente no jogo.</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
            <input type="text" id="uf-name" class="pob-input" placeholder="Nome do filtro (ex: Endgame Physical)" style="flex:1;min-width:160px;" />
            <input type="text" id="uf-desc" class="pob-input" placeholder="Descrição curta (opcional)" style="flex:1;min-width:160px;" />
          </div>
          <textarea id="uf-code" class="io-textarea" rows="2" placeholder="Cole aqui a string do Loot Filter do jogo..." style="margin-top:6px;"></textarea>
          <button type="button" id="uf-save" class="pob-btn gold" style="margin-top:6px;align-self:flex-start;">+ Salvar Filtro</button>
        </div>
        ${filtered.map(f => `
          <div class="cx-card">
            <div class="cx-title">${f.name}</div>
            <div class="cx-sub">${f.desc || ""}</div>
            <div style="display:flex;gap:6px;margin-top:6px;">
              <button type="button" class="pob-btn gold cx-copy-f" data-fid="${f.id}">📋 Copiar</button>
              <button type="button" class="pob-btn danger cx-del-f" data-fid="${f.id}">Excluir</button>
            </div>
          </div>
        `).join("")}
      `;
      document.getElementById("uf-save")?.addEventListener("click", () => {
        const name = (document.getElementById("uf-name").value || "").trim();
        const desc = (document.getElementById("uf-desc").value || "").trim();
        const code = (document.getElementById("uf-code").value || "").trim();
        if (!name || !code) return;
        userFilters.push({ id: "uf_" + Date.now(), name, desc, code });
        localStorage.setItem(USER_FILTERS_KEY, JSON.stringify(userFilters));
        renderCodexView();
      });
      body.querySelectorAll(".cx-copy-f").forEach(b => {
        b.addEventListener("click", async () => {
          const f = userFilters.find(x => x.id === b.dataset.fid);
          if (f?.code) {
            await copySafe(f.code);
            b.textContent = "✓ Copiado!";
            setTimeout(() => b.textContent = "📋 Copiar", 1400);
          }
        });
      });
      body.querySelectorAll(".cx-del-f").forEach(b => {
        b.addEventListener("click", () => {
          userFilters = userFilters.filter(x => x.id !== b.dataset.fid);
          localStorage.setItem(USER_FILTERS_KEY, JSON.stringify(userFilters));
          renderCodexView();
        });
      });
    }
  }

  async function copySafe(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
  }

  function posTip(el, e) {
    const pad = 14, w = el.offsetWidth || 260, h = el.offsetHeight || 120;
    let l = e.clientX + pad, t = e.clientY + pad;
    if (l + w > window.innerWidth - 10) l = e.clientX - w - pad;
    if (t + h > window.innerHeight - 10) t = window.innerHeight - h - 10;
    el.style.left = Math.max(8, l) + "px";
    el.style.top = Math.max(8, t) + "px";
  }

  // ==================== WIRE UP EVENTS ====================
  function syncTopUI() {
    document.getElementById("build-name-input").value = state.name;
    const notesEl = document.getElementById("build-notes-area");
    const notesCnt = document.getElementById("notes-char-count");
    if (notesEl && document.activeElement !== notesEl) {
      notesEl.value = state.notes || "";
    }
    if (notesCnt) notesCnt.textContent = `${(state.notes || "").length} chars`;
    document.getElementById("char-level").value = state.level;
    document.getElementById("class-select").value = state.classId;
    document.getElementById("diff-select").value = String(state.diffPenalty);
    const cfgDiff = document.getElementById("cfg-diff");
    if (cfgDiff) cfgDiff.value = String(state.diffPenalty);
    const cfgEnemy = document.getElementById("cfg-enemy");
    if (cfgEnemy) cfgEnemy.value = state.config?.enemyType || "boss";
    document.querySelectorAll("input[data-cfg]").forEach(chk => {
      const k = chk.dataset.cfg;
      chk.checked = Boolean(state.config && state.config[k]);
    });
    const cbStacksEl = document.getElementById("cfg-cb-stacks");
    if (cbStacksEl) cbStacksEl.value = String(state.config?.crushingBlowStacks ?? 5);
    document.querySelectorAll("input[data-enemy-ov]").forEach(inp => {
      const k = inp.dataset.enemyOv;
      const v = state.config?.enemyOverrides?.[k];
      inp.value = (v === undefined || v === null || v === "") ? "" : String(v);
    });
    populateEncounterSelects();
    populateSetupSelect();
    updateUndoRedoButtons();
  }

  function populateEncounterSelects() {
    if (!Array.isArray(state.encounterProfiles) || !state.encounterProfiles.length) {
      state.encounterProfiles = createDefaultEncounterProfiles(state.config, state.diffPenalty, state.skillHits);
      state.activeEncounterId = state.encounterProfiles[1].id;
    }
    const opts = state.encounterProfiles.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
    for (const id of ["side-encounter-select", "cfg-encounter-select"]) {
      const el = document.getElementById(id);
      if (el) { el.innerHTML = opts; el.value = state.activeEncounterId; }
    }
  }

  function syncActiveEncounterSnapshot() {
    if (!Array.isArray(state.encounterProfiles)) return;
    const p = state.encounterProfiles.find(x => x.id === state.activeEncounterId);
    if (!p) return;
    p.diffPenalty = state.diffPenalty;
    p.enemyType = state.config.enemyType;
    p.enemyOverrides = Object.assign({}, state.config.enemyOverrides || {});
    p.activeBuffs = Object.assign({}, state.config.activeBuffs || {});
    p.enemyBleeding = Boolean(state.config.enemyBleeding);
    p.enemyStunned = Boolean(state.config.enemyStunned);
    p.enemyFrozen = Boolean(state.config.enemyFrozen);
    p.enemyFrostbitten = Boolean(state.config.enemyFrostbitten);
    p.enemyPoisoned = Boolean(state.config.enemyPoisoned);
    p.enemyBurning = Boolean(state.config.enemyBurning);
    p.enemyShadowburned = Boolean(state.config.enemyShadowburned);
    p.enemyStasis = Boolean(state.config.enemyStasis);
    p.enemyArmorBreak = Boolean(state.config.enemyArmorBreak);
    p.crushingBlowStacks = Number(state.config.crushingBlowStacks ?? 5);
    p.skillHits = Object.assign({}, state.skillHits || {});
  }

  function switchEncounterProfile(profileId) {
    if (!Array.isArray(state.encounterProfiles)) return;
    syncActiveEncounterSnapshot();
    const target = state.encounterProfiles.find(x => x.id === profileId);
    if (!target) return;
    state.activeEncounterId = target.id;
    state.diffPenalty = target.diffPenalty ?? state.diffPenalty;
    state.config.enemyType = target.enemyType || "boss";
    state.config.enemyOverrides = Object.assign({}, target.enemyOverrides || {});
    state.config.activeBuffs = Object.assign({}, target.activeBuffs || {});
    state.config.enemyBleeding = Boolean(target.enemyBleeding);
    state.config.enemyStunned = Boolean(target.enemyStunned);
    state.config.enemyFrozen = Boolean(target.enemyFrozen);
    state.config.enemyFrostbitten = Boolean(target.enemyFrostbitten);
    state.config.enemyPoisoned = Boolean(target.enemyPoisoned);
    state.config.enemyBurning = Boolean(target.enemyBurning);
    state.config.enemyShadowburned = Boolean(target.enemyShadowburned);
    state.config.enemyStasis = Boolean(target.enemyStasis);
    state.config.enemyArmorBreak = Boolean(target.enemyArmorBreak);
    state.config.crushingBlowStacks = Number(target.crushingBlowStacks ?? 5);
    state.skillHits = Object.assign({}, target.skillHits || {});
    saveState();
    syncTopUI();
    recalcAll();
  }

  function populateSetupSelect() {
    const sel = document.getElementById("setup-select");
    if (!sel) return;
    if (!Array.isArray(state.setups) || !state.setups.length) {
      state.activeSetupId = "setup_1";
      state.setups = [{ id: "setup_1", name: "Setup 1", data: extractSetupData(state) }];
    }
    sel.innerHTML = state.setups.map(s =>
      `<option value="${s.id}">${s.name} (Lv ${s.data?.level ?? state.level})</option>`
    ).join("");
    sel.value = state.activeSetupId;
  }

  function refreshActiveSetupUI() {
    syncTopUI();
    populateMainSkillSelect(!state.mainSkillKey);
    recalcAll();
    if (activeView === "view-tree") drawTree();
    else switchView(activeView);
  }

  function switchSetup(nextId) {
    if (!Array.isArray(state.setups) || nextId === state.activeSetupId) return;
    syncActiveSetupSnapshot();
    const target = state.setups.find(s => s.id === nextId);
    if (!target) return;
    gearUndoStack = [];
    gearRedoStack = [];
    stagedBatch = {};
    state.activeSetupId = target.id;
    applySetupData(state, target.data);
    saveState();
    refreshActiveSetupUI();
  }

  let selectedManageSetupId = null;

  function renderSetupManageModal() {
    syncActiveSetupSnapshot();
    const listEl = document.getElementById("setup-manage-list");
    if (!listEl) return;
    if (!selectedManageSetupId || !state.setups.some(s => s.id === selectedManageSetupId)) {
      selectedManageSetupId = state.activeSetupId;
    }
    listEl.innerHTML = state.setups.map(s => {
      const d = s.data || {};
      const gearKeys = Object.keys(d.gear || {});
      const equipCnt = gearKeys.filter(k => k.startsWith("slot:")).length;
      const charmCnt = gearKeys.filter(k => k.startsWith("charm:")).length;
      const relicCnt = gearKeys.filter(k => k.startsWith("relic:")).length;
      const augCnt = Object.keys(d.augments || {}).length;
      const isAct = s.id === state.activeSetupId;
      const isSel = s.id === selectedManageSetupId;
      return `
        <div class="sm-item ${isSel ? "selected" : ""}" data-sm-id="${s.id}">
          <div class="sm-item-top">
            <span>${s.name}</span>
            ${isAct ? `<span class="sm-active-tag">ACTIVE</span>` : ""}
          </div>
          <div class="sm-item-meta">${equipCnt} Gear · ${charmCnt} Charms · ${relicCnt} Relics · ${augCnt} Augments</div>
        </div>`;
    }).join("");
    listEl.querySelectorAll(".sm-item").forEach(el => {
      el.addEventListener("click", () => {
        selectedManageSetupId = el.dataset.smId;
        renderSetupManageModal();
      });
      el.addEventListener("dblclick", () => {
        switchSetup(el.dataset.smId);
        document.getElementById("setup-manage-modal").classList.remove("open");
      });
    });
    const idx = state.setups.findIndex(s => s.id === selectedManageSetupId);
    document.getElementById("sm-switch").disabled = idx === -1 || selectedManageSetupId === state.activeSetupId;
    document.getElementById("sm-up").disabled = idx <= 0;
    document.getElementById("sm-down").disabled = idx === -1 || idx >= state.setups.length - 1;
    document.getElementById("sm-delete").disabled = state.setups.length <= 1 || idx === -1;
  }

  // Populate 24 classes
  const classSel = document.getElementById("class-select");
  classSel.innerHTML = ALL_CLASSES.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  classSel.addEventListener("change", () => {
    state.classId = classSel.value;
    state.skills = {};
    state.subskills = {};
    state.mainSkillKey = "";
    saveState();
    refreshTreePresets();
    populateMainSkillSelect(true);
    recalcAll();
    if (activeView === "view-skills") renderSkillsView();
  });

  // Presets de Incarnation (oculto por padrão — cada usuário gerencia suas próprias builds)
  const presetSel = document.getElementById("tree-preset-select");
  function refreshTreePresets() {
    if (!presetSel) return;
    presetSel.style.display = "none";
  }

  // View Switching
  function switchView(viewId) {
    clearTreeHover();
    activeView = viewId;
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.view === viewId));
    document.querySelectorAll(".ws-view").forEach(v => v.classList.toggle("active", v.id === viewId));
    if (viewId === "view-tree") setTimeout(resizeTreeCanvas, 20);
    if (viewId === "view-skills") renderSkillsView();
    if (viewId === "view-items") renderItemsView();
    if (viewId === "view-calcs") renderCalcsView();
    if (viewId === "view-codex") renderCodexView();
  }

  document.querySelectorAll(".nav-tab").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));

  document.getElementById("btn-toggle-ether").addEventListener("click", () => {
    treeMode = treeMode === "incarnation" ? "ether" : "incarnation";
    document.getElementById("tree-mode-label").textContent = treeMode === "incarnation" ? "Incarnation Tree" : "Ether Tree";
    document.getElementById("btn-toggle-ether").textContent = treeMode === "incarnation" ? "🌌 Ether Tree" : "🌳 Incarnation";
    switchView("view-tree");
    centerTreeCamera();
  });

  document.getElementById("build-name-input").addEventListener("input", e => { state.name = e.target.value; saveState(); });
  document.getElementById("btn-back-builds").addEventListener("click", () => { flushSaveState(); showHomeScreen(); });
  document.getElementById("btn-save-build").addEventListener("click", () => {
    if (!currentBuildId) { openSaveModal(); return; }
    flushSaveState();
    const b = document.getElementById("btn-save-build");
    b.textContent = "Saved ✓";
    setTimeout(() => b.textContent = "Save", 1200);
  });
  document.getElementById("btn-save-as").addEventListener("click", openSaveModal);

  // Save As modal events
  document.getElementById("save-confirm-btn").addEventListener("click", confirmSaveModal);
  document.getElementById("save-cancel-btn").addEventListener("click", () => document.getElementById("save-modal").classList.remove("open"));
  document.getElementById("save-modal").addEventListener("click", e => { if (e.target.id === "save-modal") e.target.classList.remove("open"); });
  document.getElementById("save-name-input").addEventListener("keydown", e => { if (e.key === "Enter") confirmSaveModal(); });

  // Home Build Manager events
  document.getElementById("bm-new").addEventListener("click", () => openBuildInEditor(null));
  document.getElementById("bm-open").addEventListener("click", () => {
    const found = buildsLibrary.find(b => b.id === selectedHomeId);
    if (found) openBuildInEditor(found);
  });
  document.getElementById("bm-copy").addEventListener("click", () => {
    const found = buildsLibrary.find(b => b.id === selectedHomeId);
    if (!found) return;
    const copy = {
      id: "b_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name: `${found.name} (Copy)`,
      updatedAt: Date.now(),
      data: JSON.parse(JSON.stringify(found.data))
    };
    copy.data.name = copy.name;
    buildsLibrary.push(copy);
    selectedHomeId = copy.id;
    persistLibrary();
    renderHomeList();
  });
  document.getElementById("bm-delete").addEventListener("click", () => {
    if (!selectedHomeId) return;
    buildsLibrary = buildsLibrary.filter(b => b.id !== selectedHomeId);
    selectedHomeId = null;
    persistLibrary();
    renderHomeList();
  });
  const renameModal = document.getElementById("rename-modal");
  const renameInput = document.getElementById("rename-input");
  let renameTarget = "build";
  document.getElementById("bm-rename").addEventListener("click", () => {
    const found = buildsLibrary.find(b => b.id === selectedHomeId);
    if (!found) return;
    renameTarget = "build";
    renameInput.value = found.name || "";
    renameModal.classList.add("open");
    renameInput.focus();
    renameInput.select();
  });
  const applyRename = () => {
    const val = (renameInput.value || "").trim();
    if (renameTarget === "setup") {
      const target = state.setups?.find(s => s.id === (selectedManageSetupId || state.activeSetupId));
      if (target && val) {
        target.name = val;
        saveState();
        populateSetupSelect();
        if (setupManageModal.classList.contains("open")) renderSetupManageModal();
      }
    } else {
      const found = buildsLibrary.find(b => b.id === selectedHomeId);
      if (found && val) {
        found.name = val;
        if (found.data) found.data.name = val;
        found.updatedAt = Date.now();
        persistLibrary();
        renderHomeList();
      }
    }
    renameModal.classList.remove("open");
  };
  const setupManageModal = document.getElementById("setup-manage-modal");
  document.getElementById("setup-select").addEventListener("change", e => switchSetup(e.target.value));
  document.getElementById("setup-manage-btn").addEventListener("click", () => {
    selectedManageSetupId = state.activeSetupId;
    renderSetupManageModal();
    setupManageModal.classList.add("open");
  });
  document.getElementById("setup-manage-close").addEventListener("click", () => setupManageModal.classList.remove("open"));
  setupManageModal.addEventListener("click", e => { if (e.target === setupManageModal) setupManageModal.classList.remove("open"); });
  document.getElementById("sm-switch").addEventListener("click", () => {
    if (selectedManageSetupId) switchSetup(selectedManageSetupId);
    setupManageModal.classList.remove("open");
  });
  document.getElementById("sm-new").addEventListener("click", () => {
    syncActiveSetupSnapshot();
    const idx = state.setups.length + 1;
    const id = `setup_${Date.now()}_${idx}`;
    const data = extractSetupData({ ...defaultState(), classId: state.classId });
    state.setups.push({ id, name: `Setup ${idx}`, data });
    selectedManageSetupId = id;
    switchSetup(id);
    renderSetupManageModal();
  });
  document.getElementById("sm-copy").addEventListener("click", () => {
    syncActiveSetupSnapshot();
    const src = state.setups.find(s => s.id === selectedManageSetupId) || state.setups[0];
    if (!src) return;
    const id = `setup_${Date.now()}_${state.setups.length + 1}`;
    state.setups.push({ id, name: `${src.name} (Copy)`, data: JSON.parse(JSON.stringify(src.data)) });
    selectedManageSetupId = id;
    switchSetup(id);
    renderSetupManageModal();
  });
  document.getElementById("sm-rename").addEventListener("click", () => {
    const target = state.setups?.find(s => s.id === selectedManageSetupId);
    if (!target) return;
    renameTarget = "setup";
    renameInput.value = target.name || "";
    renameModal.classList.add("open");
    renameInput.focus();
    renameInput.select();
  });
  document.getElementById("sm-up").addEventListener("click", () => {
    const idx = state.setups.findIndex(s => s.id === selectedManageSetupId);
    if (idx <= 0) return;
    [state.setups[idx - 1], state.setups[idx]] = [state.setups[idx], state.setups[idx - 1]];
    saveState();
    populateSetupSelect();
    renderSetupManageModal();
  });
  document.getElementById("sm-down").addEventListener("click", () => {
    const idx = state.setups.findIndex(s => s.id === selectedManageSetupId);
    if (idx === -1 || idx >= state.setups.length - 1) return;
    [state.setups[idx], state.setups[idx + 1]] = [state.setups[idx + 1], state.setups[idx]];
    saveState();
    populateSetupSelect();
    renderSetupManageModal();
  });
  document.getElementById("sm-delete").addEventListener("click", () => {
    if (state.setups.length <= 1) return;
    const idx = state.setups.findIndex(s => s.id === selectedManageSetupId);
    if (idx === -1) return;
    const wasActive = selectedManageSetupId === state.activeSetupId;
    state.setups.splice(idx, 1);
    const next = state.setups[Math.max(0, idx - 1)];
    selectedManageSetupId = next.id;
    if (wasActive) {
      state.activeSetupId = next.id;
      applySetupData(state, next.data);
      saveState();
      refreshActiveSetupUI();
    } else {
      saveState();
      populateSetupSelect();
    }
    renderSetupManageModal();
  });
  document.getElementById("rename-confirm-btn").addEventListener("click", applyRename);
  document.getElementById("rename-cancel-btn").addEventListener("click", () => renameModal.classList.remove("open"));
  renameModal.addEventListener("click", e => { if (e.target === renameModal) renameModal.classList.remove("open"); });
  renameInput.addEventListener("keydown", e => { if (e.key === "Enter") applyRename(); });
  document.getElementById("bm-search").addEventListener("input", renderHomeList);
  document.getElementById("bm-sort").addEventListener("change", renderHomeList);

  document.getElementById("char-level").addEventListener("change", e => { state.level = Math.max(1, Math.min(100, Number(e.target.value) || 100)); e.target.value = state.level; saveState(); recalcAll(); });
  document.getElementById("lvl-plus").addEventListener("click", () => { state.level = Math.min(100, state.level + 1); syncTopUI(); saveState(); recalcAll(); });
  document.getElementById("lvl-minus").addEventListener("click", () => { state.level = Math.max(1, state.level - 1); syncTopUI(); saveState(); recalcAll(); });
  document.getElementById("diff-select").addEventListener("change", e => {
    state.diffPenalty = Number(e.target.value);
    const cfgDiff = document.getElementById("cfg-diff");
    if (cfgDiff) cfgDiff.value = String(state.diffPenalty);
    saveState(); recalcAll();
  });

  // Main Skill & Configuration Tab events
  const mainSkSel = document.getElementById("main-skill-select");
  if (mainSkSel) {
    mainSkSel.addEventListener("change", () => {
      state.mainSkillKey = mainSkSel.value;
      saveState();
      recalcAll();
    });
  }
  const cfgDiffEl = document.getElementById("cfg-diff");
  if (cfgDiffEl) {
    cfgDiffEl.addEventListener("change", () => {
      state.diffPenalty = Number(cfgDiffEl.value);
      document.getElementById("diff-select").value = String(state.diffPenalty);
      saveState();
      recalcAll();
    });
  }
  const cfgEnemyEl = document.getElementById("cfg-enemy");
  if (cfgEnemyEl) {
    cfgEnemyEl.addEventListener("change", () => {
      if (!state.config) state.config = defaultState().config;
      state.config.enemyType = cfgEnemyEl.value;
      saveState();
      recalcAll();
    });
  }
  document.querySelectorAll("input[data-cfg]").forEach(chk => {
    chk.addEventListener("change", () => {
      if (!state.config) state.config = defaultState().config;
      state.config[chk.dataset.cfg] = chk.checked;
      saveState();
      recalcAll();
    });
  });

  document.querySelectorAll("[data-attribute]").forEach(input => {
    input.addEventListener("change", () => {
      const attr = input.dataset.attribute;
      state.attributes[attr] = Math.max(0, Math.min(Number(input.max), Math.floor(Number(input.value) || 0)));
      saveState();
      recalcAll();
    });
  });

  // Tree bottom controls
  document.getElementById("tree-reset-btn").addEventListener("click", () => {
    state[treeMode] = [];
    if (treeMode === "incarnation") state.treeSockets = {};
    saveState(); recalcAll(); drawTree();
  });
  document.getElementById("tree-center-btn").addEventListener("click", () => centerTreeCamera());
  document.getElementById("tree-zoom-in").addEventListener("click", () => { cams[treeMode].zoom = Math.min(1.6, cams[treeMode].zoom * 1.25); drawTree(); });
  document.getElementById("tree-zoom-out").addEventListener("click", () => { cams[treeMode].zoom = Math.max(0.1, cams[treeMode].zoom * 0.8); drawTree(); });
  const tSearch = document.getElementById("tree-search-input");
  tSearch.addEventListener("input", debounce(() => { treeSearch = tSearch.value.trim().toLowerCase(); drawTree(); }, 100));
  tSearch.addEventListener("keydown", e => {
    if (e.key === "Enter" && treeSearch) {
      const m = TREES[treeMode].nodes.find(n => `${n.n || ""} ${(n.e || []).join(" ")}`.toLowerCase().includes(treeSearch));
      if (m) centerTreeCamera([m.i]);
    }
  });

  // Skills & Items buttons
  document.getElementById("skills-reset-btn").addEventListener("click", () => { state.skills = {}; state.subskills = {}; saveState(); populateMainSkillSelect(); recalcAll(); renderSkillsView(); });
  document.getElementById("items-clear-all").addEventListener("click", () => {
    pushGearHistory("Clear All");
    state.gear = {}; state.rolls = {}; state.stars = {}; state.starMods = {}; state.sockets = {}; state.socketCounts = {}; state.augments = {}; state.augment = null;
    syncActiveSetupSnapshot(); saveState(); recalcAll(); renderItemsView();
  });
  document.getElementById("btn-gear-undo")?.addEventListener("click", undoGear);
  document.getElementById("btn-gear-redo")?.addEventListener("click", redoGear);
  document.getElementById("btn-batch-toggle")?.addEventListener("click", () => {
    batchMode = !batchMode;
    renderBatchBar();
  });
  window.addEventListener("keydown", e => {
    if (!editorScreen.classList.contains("active") || activeView !== "view-items") return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.ctrlKey && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undoGear(); }
    else if ((e.ctrlKey && e.key.toLowerCase() === "y") || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "z")) { e.preventDefault(); redoGear(); }
  });
  document.getElementById("btn-organize-charms").addEventListener("click", () => {
    const snap = captureGearSnapshot();
    const changed = organizeCharms();
    if (changed) {
      gearUndoStack.push({ label: "Organize Charms", snap });
      gearRedoStack = [];
      updateUndoRedoButtons();
      syncActiveSetupSnapshot();
      saveState();
      recalcAll();
      renderItemsView();
    }
    document.getElementById("charm-layout-status").textContent = changed
      ? "Charms organized." : "No better layout found.";
  });

  // Build Notes auto-save
  document.getElementById("build-notes-area")?.addEventListener("input", e => {
    state.notes = e.target.value;
    const cnt = document.getElementById("notes-char-count");
    if (cnt) cnt.textContent = `${state.notes.length} chars`;
    saveState();
  });

  // Picker modal + Sort + Post-swap Filters
  document.getElementById("picker-close").addEventListener("click", () => { pickerPreviewState = null; pickerModal.classList.remove("open"); });
  pickerModal.addEventListener("click", e => { if (e.target === pickerModal) { pickerPreviewState = null; pickerModal.classList.remove("open"); } });
  pickerSearch.addEventListener("input", debounce(renderPickerList, 120));
  document.getElementById("picker-sort")?.addEventListener("change", renderPickerList);
  document.getElementById("picker-impact-metric")?.addEventListener("change", renderPickerList);
  document.getElementById("pf-add")?.addEventListener("click", () => {
    const metric = document.getElementById("pf-metric")?.value;
    const raw = document.getElementById("pf-value")?.value;
    const min = Number(raw);
    if (!metric || raw === "" || !Number.isFinite(min)) return;
    const existing = pickerPostFilters.find(f => f.metric === metric);
    if (existing) existing.min = min;
    else pickerPostFilters.push({ metric, min });
    document.getElementById("pf-value").value = "";
    renderPostFilterChips();
    renderPickerList();
  });
  document.getElementById("pf-clear")?.addEventListener("click", () => {
    pickerPostFilters = [];
    renderPostFilterChips();
    renderPickerList();
  });
  document.getElementById("picker-clear-slot").addEventListener("click", () => {
    if (!pickerCtx) return;
    pushGearHistory(`Clear ${pickerCtx.key}`);
    if (pickerCtx.fslot === "augment") {
      if (state.augments) delete state.augments[pickerCtx.key];
      state.augment = null;
    } else {
      delete state.gear[pickerCtx.key]; delete state.rolls[pickerCtx.key]; delete state.stars[pickerCtx.key]; if (state.starMods) delete state.starMods[pickerCtx.key]; delete state.sockets[pickerCtx.key]; if (state.socketCounts) delete state.socketCounts[pickerCtx.key];
      if (state.augments) delete state.augments[pickerCtx.key];
    }
    syncActiveSetupSnapshot();
    saveState(); pickerModal.classList.remove("open"); recalcAll(); renderItemsView();
  });

  // Encounter Profiles, Hits per Use & Target Defense Overrides
  function setManualHits(rawVal) {
    const mainInfo = resolveMainSkillInfo();
    const skId = mainInfo?.id;
    if (!skId) return;
    state.skillHits ||= {};
    if (rawVal === "" || rawVal === null || rawVal === undefined) {
      delete state.skillHits[skId];
    } else {
      const n = Number(rawVal);
      if (Number.isFinite(n) && n >= 0) state.skillHits[skId] = n;
    }
    syncActiveEncounterSnapshot();
    saveState();
    recalcAll();
  }
  document.getElementById("side-hits-input")?.addEventListener("input", e => setManualHits(e.target.value));
  document.getElementById("cfg-hits-input")?.addEventListener("input", e => setManualHits(e.target.value));
  document.getElementById("side-hits-reset")?.addEventListener("click", () => setManualHits(""));
  document.getElementById("cfg-hits-reset")?.addEventListener("click", () => setManualHits(""));

  document.getElementById("side-encounter-select")?.addEventListener("change", e => switchEncounterProfile(e.target.value));
  document.getElementById("cfg-encounter-select")?.addEventListener("change", e => switchEncounterProfile(e.target.value));
  document.getElementById("cfg-encounter-save")?.addEventListener("click", () => {
    syncActiveEncounterSnapshot();
    const nameInp = document.getElementById("cfg-encounter-name");
    const customName = (nameInp?.value || "").trim();
    if (customName) {
      const id = "enc_" + Date.now();
      const cur = state.encounterProfiles.find(x => x.id === state.activeEncounterId) || {};
      state.encounterProfiles.push({ ...JSON.parse(JSON.stringify(cur)), id, name: customName });
      state.activeEncounterId = id;
      nameInp.value = "";
    }
    saveState();
    populateEncounterSelects();
  });
  document.getElementById("cfg-encounter-del")?.addEventListener("click", () => {
    if ((state.encounterProfiles?.length || 0) <= 1) return;
    state.encounterProfiles = state.encounterProfiles.filter(x => x.id !== state.activeEncounterId);
    const target = state.encounterProfiles[0];
    state.activeEncounterId = target.id;
    // Aplica diretamente sem sobrescrever o perfil sobrevivente com os dados do perfil excluído
    state.diffPenalty = target.diffPenalty ?? state.diffPenalty;
    state.config.enemyType = target.enemyType || "boss";
    state.config.enemyOverrides = Object.assign({}, target.enemyOverrides || {});
    state.config.activeBuffs = Object.assign({}, target.activeBuffs || {});
    state.config.enemyBleeding = Boolean(target.enemyBleeding);
    state.config.enemyStunned = Boolean(target.enemyStunned);
    state.config.enemyFrozen = Boolean(target.enemyFrozen);
    state.config.enemyFrostbitten = Boolean(target.enemyFrostbitten);
    state.config.enemyPoisoned = Boolean(target.enemyPoisoned);
    state.config.enemyBurning = Boolean(target.enemyBurning);
    state.config.enemyShadowburned = Boolean(target.enemyShadowburned);
    state.config.enemyStasis = Boolean(target.enemyStasis);
    state.config.enemyArmorBreak = Boolean(target.enemyArmorBreak);
    state.config.crushingBlowStacks = Number(target.crushingBlowStacks ?? 5);
    state.skillHits = Object.assign({}, target.skillHits || {});
    saveState();
    syncTopUI();
    recalcAll();
  });

  document.getElementById("cfg-cb-stacks")?.addEventListener("input", e => {
    const maxCb = lastCalc?.cbMaxStacks || 5;
    const v = Math.max(0, Math.min(maxCb, Math.floor(Number(e.target.value) || 0)));
    state.config.crushingBlowStacks = v;
    syncActiveEncounterSnapshot();
    saveState();
    recalcAll();
  });

  document.querySelectorAll("input[data-enemy-ov]").forEach(inp => {
    inp.addEventListener("input", () => {
      state.config.enemyOverrides ||= {};
      const k = inp.dataset.enemyOv;
      if (inp.value === "") delete state.config.enemyOverrides[k];
      else {
        const n = Number(inp.value);
        if (Number.isFinite(n)) state.config.enemyOverrides[k] = n;
      }
      syncActiveEncounterSnapshot();
      saveState();
      recalcAll();
    });
  });
  document.getElementById("cfg-enemy-reset")?.addEventListener("click", () => {
    state.config.enemyOverrides = {};
    syncActiveEncounterSnapshot();
    saveState();
    syncTopUI();
    recalcAll();
  });

  // Compare Two Builds Modal
  const cmpModal = document.getElementById("compare-builds-modal");
  function renderCompareBuilds() {
    const body = document.getElementById("cmp-body");
    if (!body) return;
    if (buildsLibrary.length < 2) {
      body.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">${T("cmp.needTwo")}</div>`;
      return;
    }
    const idA = document.getElementById("cmp-build-a").value;
    const idB = document.getElementById("cmp-build-b").value;
    const enemyType = document.getElementById("cmp-enemy").value;
    const diffPenalty = Number(document.getElementById("cmp-diff").value);
    const bA = buildsLibrary.find(x => x.id === idA);
    const bB = buildsLibrary.find(x => x.id === idB);
    if (!bA || !bB) return;

    const evalBuild = b => {
      const st = hydrateState(JSON.parse(JSON.stringify(b.data)));
      st.diffPenalty = diffPenalty;
      st.config.enemyType = enemyType;
      st.config.enemyOverrides = {};
      return { st, calc: runCalc(null, null, null, st) };
    };
    const rA = evalBuild(bA);
    const rB = evalBuild(bB);
    const rows = [
      ["Class / Level", `${getClassName(rA.st.classId)} Lv ${rA.st.level}`, `${getClassName(rB.st.classId)} Lv ${rB.st.level}`, null],
      ["Main Skill", `${rA.calc.skillName} (Lv ${rA.calc.skillEffLvl})`, `${rB.calc.skillName} (Lv ${rB.calc.skillEffLvl})`, null],
      [T("calcs.directDps"), rA.calc.dpsAvailable ? fmtCompact(rA.calc.estDps) : T("side.dpsUnavailable"), rB.calc.dpsAvailable ? fmtCompact(rB.calc.estDps) : T("side.dpsUnavailable"), rA.calc.dpsAvailable && rB.calc.dpsAvailable ? rB.calc.estDps - rA.calc.estDps : null],
      [T("calcs.afterDef"), rA.calc.dpsAvailable ? fmtCompact(rA.calc.avgHit) : T("side.dpsUnavailable"), rB.calc.dpsAvailable ? fmtCompact(rB.calc.avgHit) : T("side.dpsUnavailable"), rA.calc.dpsAvailable && rB.calc.dpsAvailable ? rB.calc.avgHit - rA.calc.avgHit : null],
      [T("calcs.hitsPerUse"), `${rA.calc.hitsPerUse}×`, `${rB.calc.hitsPerUse}×`, rB.calc.hitsPerUse - rA.calc.hitsPerUse],
      [T("calcs.usesPerSec"), `${rA.calc.aps}/s`, `${rB.calc.aps}/s`, Math.round((rB.calc.aps - rA.calc.aps) * 100) / 100],
      ["Total Life", fmtCompact(rA.calc.hp), fmtCompact(rB.calc.hp), rB.calc.hp - rA.calc.hp],
      ["eHP (Avg)", fmtCompact(rA.calc.estEhp), fmtCompact(rB.calc.estEhp), rB.calc.estEhp - rA.calc.estEhp],
      ["Fire Res", `${rA.calc.effFire}%`, `${rB.calc.effFire}%`, rB.calc.effFire - rA.calc.effFire],
      ["Cold Res", `${rA.calc.effCold}%`, `${rB.calc.effCold}%`, rB.calc.effCold - rA.calc.effCold],
      ["Lightning Res", `${rA.calc.effLight}%`, `${rB.calc.effLight}%`, rB.calc.effLight - rA.calc.effLight],
      ["Arcane Res", `${rA.calc.effArcane}%`, `${rB.calc.effArcane}%`, rB.calc.effArcane - rA.calc.effArcane],
      ["Poison Res", `${rA.calc.effPoison}%`, `${rB.calc.effPoison}%`, rB.calc.effPoison - rA.calc.effPoison]
    ];
    body.innerHTML = `
      <table class="cmp-table">
        <thead><tr><th>Metric</th><th>${bA.name}</th><th>${bB.name}</th><th>B vs A</th></tr></thead>
        <tbody>
          ${rows.map(([lbl, va, vb, d]) => {
            const cls = d === null || d === 0 ? "muted" : (d > 0 ? "delta-up" : "delta-down");
            const dStr = d === null ? "—" : (d === 0 ? "0" : `${d > 0 ? "+" : ""}${fmtCompact(d)}`);
            return `<tr><td>${lbl}</td><td>${va}</td><td>${vb}</td><td class="${cls}">${dStr}</td></tr>`;
          }).join("")}
        </tbody>
      </table>
    `;
  }
  document.getElementById("bm-compare")?.addEventListener("click", () => {
    const selA = document.getElementById("cmp-build-a");
    const selB = document.getElementById("cmp-build-b");
    const opts = buildsLibrary.map(b => `<option value="${b.id}">${b.name}</option>`).join("");
    if (selA) selA.innerHTML = opts;
    if (selB) { selB.innerHTML = opts; if (buildsLibrary.length > 1) selB.value = buildsLibrary[1].id; }
    renderCompareBuilds();
    cmpModal?.classList.add("open");
  });
  document.getElementById("cmp-close")?.addEventListener("click", () => cmpModal?.classList.remove("open"));
  cmpModal?.addEventListener("click", e => { if (e.target === cmpModal) cmpModal.classList.remove("open"); });
  ["cmp-build-a", "cmp-build-b", "cmp-enemy", "cmp-diff"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", renderCompareBuilds);
  });

  // Preferências: Tema (Escuro/Claro) e Idioma (PT-BR/EN)
  function applyPreferencesUI() {
    if (!window.HS_I18N) return;
    const theme = window.HS_I18N.setTheme(window.HS_I18N.getTheme());
    const lang = window.HS_I18N.setLang(window.HS_I18N.getLang());
    document.querySelectorAll(".js-theme-toggle").forEach(b => {
      b.textContent = theme === "light" ? T("pref.theme.light") : T("pref.theme.dark");
    });
    document.querySelectorAll(".js-lang-toggle").forEach(b => {
      b.textContent = lang === "en" ? T("pref.lang.en") : T("pref.lang.pt");
    });
    if (homeScreen.classList.contains("active")) renderHomeList();
    if (editorScreen.classList.contains("active")) {
      recalcAll();
      if (activeView === "view-tree") drawTreeNow();
      if (activeView === "view-items") renderItemsView();
      if (activeView === "view-calcs") renderCalcsView();
    }
  }
  document.querySelectorAll(".js-theme-toggle").forEach(b => {
    b.addEventListener("click", () => {
      window.HS_I18N.setTheme(window.HS_I18N.getTheme() === "light" ? "dark" : "light");
      applyPreferencesUI();
    });
  });
  document.querySelectorAll(".js-lang-toggle").forEach(b => {
    b.addEventListener("click", () => {
      window.HS_I18N.setLang(window.HS_I18N.getLang() === "en" ? "pt-BR" : "en");
      applyPreferencesUI();
    });
  });
  pickerRarities.querySelectorAll(".pob-btn").forEach(b => b.addEventListener("click", () => {
    pickerRarities.querySelectorAll(".pob-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); pickerRarity = b.dataset.r; renderPickerList();
  }));

  // Sub-skills pentagram modal
  const subModal = document.getElementById("subskill-modal");
  document.getElementById("subskill-close").addEventListener("click", () => subModal.classList.remove("open"));
  subModal.addEventListener("click", e => { if (e.target === subModal) subModal.classList.remove("open"); });
  document.getElementById("pentagram-reset").addEventListener("click", () => {
    if (!activePentagramSkill) return;
    for (const sub of (activePentagramSkill.subs || [])) delete state.subskills[`${activePentagramSkill.i}:${sub.si}`];
    saveState();
    recalcAll();
    renderSkillsView();
    renderPentagramModal();
  });

  // Key detail modal
  const keyDetailModal = document.getElementById("key-detail-modal");
  document.getElementById("key-detail-close").addEventListener("click", () => {
    keyDetailModal.classList.remove("open");
    globalTip.classList.remove("visible");
  });
  keyDetailModal.addEventListener("click", e => {
    if (e.target === keyDetailModal) {
      keyDetailModal.classList.remove("open");
      globalTip.classList.remove("visible");
    }
  });

  // Runeword detail modal
  const rwDetailModal = document.getElementById("runeword-detail-modal");
  document.getElementById("rw-detail-close").addEventListener("click", () => rwDetailModal.classList.remove("open"));
  rwDetailModal.addEventListener("click", e => { if (e.target === rwDetailModal) rwDetailModal.classList.remove("open"); });

  // Boss detail modal
  const filterBossDetailItems = () => {
    const q = (document.getElementById("boss-detail-search")?.value || "").trim().toLowerCase();
    const detailBody = document.getElementById("boss-detail-body");
    if (!detailBody) return;
    let totalVisible = 0;
    detailBody.querySelectorAll("[data-bd-section]").forEach(sec => {
      let secVisible = 0;
      sec.querySelectorAll(".cx-drop-item").forEach(btn => {
        const match = matchesMultiSearch(btn.dataset.filter || "", q);
        btn.style.display = match ? "" : "none";
        if (match) secVisible++;
      });
      sec.style.display = secVisible > 0 ? "" : "none";
      totalVisible += secVisible;
    });
    const emptyEl = document.getElementById("boss-detail-empty");
    if (emptyEl) emptyEl.style.display = totalVisible === 0 ? "" : "none";
  };
  const bossDetailModal = document.getElementById("boss-detail-modal");
  const bossDetailSearchEl = document.getElementById("boss-detail-search");
  if (bossDetailSearchEl) bossDetailSearchEl.addEventListener("input", filterBossDetailItems);
  document.getElementById("boss-detail-close").addEventListener("click", () => {
    bossDetailModal.classList.remove("open");
    globalTip.classList.remove("visible");
  });
  bossDetailModal.addEventListener("click", e => {
    if (e.target === bossDetailModal) {
      bossDetailModal.classList.remove("open");
      globalTip.classList.remove("visible");
    }
  });

  // Calcs & Codex
  document.getElementById("calcs-only-nonzero").addEventListener("change", () => renderCalcsView());
  const calcsSearchEl = document.getElementById("calcs-search");
  if (calcsSearchEl) calcsSearchEl.addEventListener("input", debounce(() => renderCalcsView(), 120));
  document.querySelectorAll("#codex-nav .pob-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#codex-nav .pob-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); activeCodexTab = b.dataset.cx; renderCodexView();
  }));
  document.getElementById("codex-search").addEventListener("input", debounce(renderCodexView, 140));

  // Import / Export Modal
  const ioModal = document.getElementById("io-modal");
  const ioText = document.getElementById("io-text");
  const ioMsg = document.getElementById("io-msg");
  document.getElementById("btn-io-open").addEventListener("click", () => { ioMsg.textContent = ""; ioModal.classList.add("open"); });
  document.getElementById("io-close").addEventListener("click", () => ioModal.classList.remove("open"));
  ioModal.addEventListener("click", e => { if (e.target === ioModal) ioModal.classList.remove("open"); });
  document.getElementById("io-export").addEventListener("click", async () => {
    const code = "HSB2:" + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    ioText.value = code;
    try { await copySafe(code); ioMsg.textContent = "✅ Código copiado!"; } catch { ioMsg.textContent = "✅ Código gerado!"; }
  });
  document.getElementById("io-import").addEventListener("click", () => {
    const raw = ioText.value.trim();
    if (!raw) return;
    try {
      if (raw.startsWith("HSB2:")) {
        state = hydrateState(JSON.parse(decodeURIComponent(escape(atob(raw.slice(5))))));
      } else {
        let b64 = raw.includes("#") ? raw.split("#").pop() : raw;
        while (b64.length % 4 !== 0) b64 += "=";
        const arr = JSON.parse(atob(b64));
        if (!Array.isArray(arr)) throw new Error("Invalid");
        if (Array.isArray(arr[3])) {
          const inc = [];
          for (let i = 0; i < arr[3].length; i += 3) {
            if (arr[3][i] === 0) state.skills[arr[3][i + 1]] = (state.skills[arr[3][i + 1]] || 0) + arr[3][i + 2];
            if (arr[3][i] === 2) inc.push(arr[3][i + 1]);
          }
          if (inc.length) state.incarnation = inc;
        }
        if (Array.isArray(arr[4])) {
          for (const [sl, tk] of arr[4]) {
            const f = EQUIPMENT_CATALOG.find(c => c.k === tk);
            if (f) state.gear[`slot:${sl}`] = catalogToItem(f, false);
          }
        }
      }
      saveState(); syncTopUI(); populateMainSkillSelect(true); recalcAll();
      if (activeView === "view-tree") centerTreeCamera();
      if (activeView === "view-skills") renderSkillsView();
      if (activeView === "view-items") renderItemsView();
      ioMsg.textContent = "✅ Build importada com sucesso!";
    } catch { ioMsg.textContent = "❌ Código inválido."; }
  });

  // ==================== CHECK UPDATE (GITHUB RELEASES) ====================
  function bindCheckUpdate(btnEl, msgEl, verEl) {
    if (window.hsUpdater && verEl) {
      window.hsUpdater.getVersion().then(v => { verEl.textContent = `v${v}`; });
    }
    if (!btnEl) return;
    btnEl.addEventListener("click", async () => {
      msgEl.className = "update-msg";
      msgEl.textContent = "Verificando GitHub...";
      btnEl.disabled = true;
      try {
        let res;
        if (window.hsUpdater) {
          res = await window.hsUpdater.checkUpdate();
        } else {
          const r = await fetch("https://api.github.com/repos/andreoluiz/hero_siege_building/releases/latest");
          if (r.status === 404) {
            res = { ok: true, current: "1.6.0", latest: "1.6.0", hasUpdate: false, noReleaseYet: true };
          } else {
            const rel = await r.json();
            const latest = String(rel.tag_name || "1.6.0").replace(/^v/i, "");
            const exe = (rel.assets || []).find(a => /\.exe$/i.test(a.name));
            res = { ok: true, current: "1.6.0", latest, hasUpdate: latest !== "1.6.0", releaseUrl: rel.html_url, downloadUrl: exe?.browser_download_url, filename: exe?.name };
          }
        }

        if (!res.ok) {
          msgEl.textContent = `⚠️ Erro ao checar: ${res.error || "sem conexão"}`;
        } else if (res.hasUpdate) {
          msgEl.className = "update-msg ready";
          msgEl.innerHTML = `✨ Nova versão v${res.latest} disponível!<button type="button" class="btn-install-update"></button>`;
          const updateButton = msgEl.querySelector(".btn-install-update");
          updateButton.textContent = window.hsUpdater && res.downloadUrl ? "⬇️ Baixar e Atualizar" : "Ver versões no GitHub";
          updateButton.addEventListener("click", async e => {
            const b = e.currentTarget;
            if (window.hsUpdater && res.downloadUrl) {
              b.disabled = true;
              b.textContent = "Baixando 0%...";
              const removeProgressListener = window.hsUpdater.onProgress(pct => { b.textContent = `Baixando ${pct}%...`; });
              try {
                const result = await window.hsUpdater.downloadAndInstall();
                msgEl.textContent = result.ok
                  ? "Instalador aberto. Confirme a instalação e reabra o aplicativo."
                  : `Pacote baixado. Abra o arquivo manualmente: ${result.dest}`;
              } catch (err) {
                b.textContent = "Tentar baixar novamente";
                b.disabled = false;
                const status = document.createElement("span");
                status.textContent = ` Erro ao baixar: ${err.message}`;
                msgEl.querySelector(".update-error")?.remove();
                status.className = "update-error";
                msgEl.append(status);
              } finally {
                removeProgressListener();
              }
            } else if (window.hsUpdater && res.releaseUrl) {
              window.hsUpdater.openExternal(res.releaseUrl);
            } else if (res.releaseUrl) {
              window.open(res.releaseUrl, "_blank");
            }
          });
        } else {
          msgEl.textContent = res.noReleaseYet
            ? `✓ v${res.current} (nenhuma Release publicada ainda)`
            : `✓ Você já está na última versão (v${res.current})`;
        }
      } catch (err) {
        msgEl.textContent = "⚠️ Não foi possível conectar ao GitHub.";
      } finally {
        btnEl.disabled = false;
      }
    });
  }

  bindCheckUpdate(
    document.getElementById("btn-check-update"),
    document.getElementById("update-status-msg"),
    document.getElementById("app-version-lbl")
  );
  bindCheckUpdate(
    document.getElementById("home-check-update"),
    document.getElementById("home-update-msg"),
    document.getElementById("home-version-lbl")
  );

  window.addEventListener("resize", () => { if (editorScreen.classList.contains("active") && activeView === "view-tree") resizeTreeCanvas(); });

  // Init: aplica preferências (tema/idioma) e abre na tela inicial de Builds (estilo PoB!)
  applyPreferencesUI();
  showHomeScreen();
})();
