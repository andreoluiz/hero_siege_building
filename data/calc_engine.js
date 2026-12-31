// ==================== MOTOR DE CÁLCULO PoB v8 (REAL SATANIC CRYSTAL STARS + TIERED SOCKET MODAL + INCARNATION SOCKETS) ====================
window.SOCKET_GEMS = {
  none:    { label: "Vazio", stats: {}, kind: "none", tier: 0, sprite: null },
  ruby:    { label: "Ruby (+25 STR / +35% ED)", name: "Ruby", kind: "gem", tier: 3, sprite: "Ruby_spr", stats: { strength_flat: 25, enhanced_dmg_percent: 35 } },
  emerald: { label: "Emerald (+8% IAS / +5% Crit)", name: "Emerald", kind: "gem", tier: 3, sprite: "Emerald_spr", stats: { attack_speed_percent: 8, critical_strike_chance_percent: 5 } },
  diamond: { label: "Diamond (+15% All Res)", name: "Diamond", kind: "gem", tier: 3, sprite: "Diamond_spr", stats: { all_resist_percent: 15 } },
  amethyst:{ label: "Amethyst (+25 VIT / +250 Life)", name: "Amethyst", kind: "gem", tier: 3, sprite: "Amethyst_spr", stats: { vitality_flat: 25, life_flat: 250 } },
  skull:   { label: "Skull (+3% Life Steal / +1% Mana Steal)", name: "Skull", kind: "gem", tier: 3, sprite: "Skull_spr", stats: { life_stolen_per_hit_percent: 3, mana_stolen_per_hit_percent: 1 } },
  onyx:    { label: "Onyx (+4% Phys DR / +200 Def)", name: "Onyx", kind: "gem", tier: 3, sprite: "Skull_spr", stats: { reduced_physical_dmg_taken_percent: 4, defense_base: 200 } },
  topaz:   { label: "Topaz (+25% Magic Find / +15% Crit Dmg)", name: "Topaz", kind: "gem", tier: 3, sprite: "Topaz_spr", stats: { magic_find_percent: 25, critical_strike_dmg_percent: 15 } }
};
if (typeof window !== "undefined" && Array.isArray(window.TIERED_GEMS_DB)) {
  for (const gm of window.TIERED_GEMS_DB) {
    window.SOCKET_GEMS[gm.id] = gm;
  }
}
if (typeof window !== "undefined" && window.SOCKET_ITEMS_DB) {
  const RUNE_SPRITE_ALIAS = {
    Ol: "El", Old: "Eld", Tor: "Tir", Naf: "Nef", Uth: "Ith", Tul: "Tal",
    Rex: "Ral", Ert: "Ort", Thal: "Thul", Ymn: "Amn", Sal: "Sol", Nut: "Shael",
    Del: "Dol", Co: "Ko", Fel: "Fal", Qi: "Ohm", Xo: "Lo", Drax: "Cham", Zed: "Zod"
  };
  for (const r of (window.SOCKET_ITEMS_DB.runes || [])) {
    const sprBase = RUNE_SPRITE_ALIAS[r.name] || r.name;
    window.SOCKET_GEMS[r.id] = {
      id: r.id,
      label: r.label,
      stats: r.stats || {},
      kind: "rune",
      tier: r.tier || 1,
      name: r.name,
      sprite: `Rune_${sprBase}_spr`
    };
  }
  for (const c of (window.SOCKET_ITEMS_DB.crystals || [])) {
    if (c.id === "crystal_add_socket") continue;
    window.SOCKET_GEMS[c.id] = {
      id: c.id,
      label: c.label,
      stats: c.stats || {},
      kind: "crystal",
      tier: c.tier || 1,
      name: c.name,
      sprite: "Satanic_Crystal_spr"
    };
  }
}

window.ENEMY_PRESETS = {
  normal: {
    label: "Normal Mob",
    isEstimate: true,
    physMit: 0.05,
    elemRes: 0,
    resByElem: { arcane: 0, fire: 0, cold: 0, lightning: 0, poison: 0 }
  },
  elite: {
    label: "Elite / Champion",
    isEstimate: true,
    physMit: 0.15,
    elemRes: 20,
    resByElem: { arcane: 20, fire: 20, cold: 20, lightning: 20, poison: 20 }
  },
  boss: {
    label: "Act Boss",
    isEstimate: true,
    physMit: 0.25,
    elemRes: 35,
    resByElem: { arcane: 35, fire: 35, cold: 35, lightning: 35, poison: 35 }
  },
  uber: {
    label: "Uber Boss (Inferno)",
    isEstimate: true,
    physMit: 0.40,
    elemRes: 50,
    resByElem: { arcane: 50, fire: 50, cold: 50, lightning: 50, poison: 50 }
  }
};

window.PoBEngine = (function () {
  const CRIT_CAP_PCT = 95;
  const ELEMENTS = ["arcane", "fire", "cold", "lightning", "poison"];
  const ITEM_CLASS_REQ_BY_KEY = {
    w_melee_nobunagas_battle_slicer: "Samurai",
    helmet_nobunagas_battle_helmet: "Samurai",
    helmet_vikings_sacred_helmet: "Viking",
    armors_pirate_captains_shirt: "Pirate",
    helmet_pirate_captains_hat: "Pirate",
    boots_pirate_captains_boots: "Pirate",
    w_throwing_valkyries_thunder_javelin: "Amazon",
    shields_valkyries_battle_shield: "Amazon",
    w_flask_doctors_potion: "Plague Doctor",
    shields_shield_bearers_wall: "Shield Lancer",
    armors_flame_diviners_sanctum: "Pyromancer",
    helmet_flame_diviners_refuge: "Pyromancer",
    gloves_hands_of_flame: "Pyromancer",
    armors_sand_manipulators_kalasiris: "Nomad",
    helmet_sand_manipulators_mask: "Nomad",
    boots_deserts_storm: "Nomad",
    w_spell_solar_prophets_tablet: "Prophet",
    armors_prophets_shroud: "Prophet",
    w_melee_metal_vocalists_warlock: "Bard",
    helmet_metal_vocalists_leather_mask: "Bard",
    helmet_chronomancers_observance: "Illusionist",
    w_melee_arch_angels_phase_blade: "Paladin",
    armors_sacred_robe: "Paladin",
    w_melee_gladiators_wrecking_ball: "Marauder",
    helmet_wendigo_skull: "Shaman",
    helmet_zealots_guise_of_doom: "Demonspawn"
  };

  const AUGMENT_PCT_STATS = {
    "all resistances": "all_resist_percent",
    "arcane break": "enemy_arcane_resist_percent",
    "poison break": "enemy_poison_resist_percent",
    "armor break": "target_defense_ignored_percent",
    "ignore target defense": "target_defense_ignored_percent",
    "attack damage": "attack_dmg_percent",
    "damage": "combat_damage_percent",
    "attack rating": "attack_rating_percent",
    "attack speed": "attack_speed_percent",
    "faster cast rate": "faster_cast_rate_percent",
    "skill haste": "cooldown_recovery_percent",
    "critical strike chance": "critical_strike_chance_percent",
    "critical strike damage": "critical_strike_dmg_percent",
    "damage reduction": "reduced_all_dmg_taken_percent",
    "dodge chance": "dodge_chance_percent",
    "life": "life_percent",
    "life steal": "life_stolen_per_hit_percent",
    "mana replenish": "mana_replenish_percent",
    "magic find": "magic_find_percent",
    "extra gold from kills": "extra_gold_from_kills_percent",
    "magic skill damage": "magic_skill_dmg_percent",
    "movement speed": "movement_speed_percent",
    "multicast": "multicast_chance_percent",
    "arcane damage": "arcane_skill_dmg_percent",
    "cold damage": "cold_skill_dmg_percent",
    "fire damage": "fire_skill_dmg_percent",
    "lightning damage": "lightning_skill_dmg_percent",
    "poison damage": "poison_skill_dmg_percent"
  };
  const AUGMENT_FLAT_STATS = {
    "attack damage": "additive_physical_dmg_flat",
    "damage": "additive_physical_dmg_flat",
    "attack rating": "attack_rating_flat",
    "life": "life_flat",
    "mana replenish": "mana_per_second_flat",
    "arcane damage": "arcane_skill_dmg_flat",
    "cold damage": "cold_skill_dmg_flat",
    "fire damage": "fire_skill_dmg_flat",
    "lightning damage": "lightning_skill_dmg_flat",
    "poison damage": "poison_skill_dmg_flat"
  };

  // Estrelas do item (0★–5★): comprovado in-game S10 = +3% por estrela (até +15% em 5★, floor); separado de Satanic Crystal Modifiers.
  function isStarScalableStat(st) {
    const sid = st?.sid || "";
    if (!sid) return false;
    if (sid.includes("_skills_flat") || sid === "all_skills_flat" || sid === "all_skills_flat_class") return false;
    if (sid === "attack_dmg_base" || sid === "attacks_per_second_base" || sid === "socketed_flat" || sid === "tinkered_socket") return false;
    if (sid === "critical_strike_chance_percent" || sid === "crit_chance_percent" || sid === "spell_crit_chance_percent") return false;
    if (sid === "enhanced_defense_percent" || sid === "life_stolen_per_hit_percent" || sid === "life_steal_percent" || sid === "mana_stolen_per_hit_percent" || sid === "mana_steal_percent") return false;
    if (sid === "projectile_speed_flat" || sid === "projectile_speed_percent" || sid === "explosion_area_of_effect_percent" || sid === "spell_aoe_radius_percent") return false;
    if (sid === "skill_movement_diminish_percent" || sid === "crushing_blow_stacks_flat" || sid === "grant_spell" || sid === "grant_aura") return false;
    if (sid.startsWith("chance_when_") || sid.startsWith("chance_after_") || sid.endsWith("_none")) return false;
    return true;
  }
  function applyStarScaling(st, val, stars = 0, rarity = "") {
    const n = Number(val) || 0;
    const s = Math.max(0, Math.min(5, Math.floor(Number(stars) || 0)));
    if (!s || rarity === "runeword" || !isStarScalableStat(st)) return n;
    const scaled = n * (1 + s * 0.03);
    return Number.isInteger(n) ? Math.floor(scaled) : Math.round(scaled * 100) / 100;
  }

  function resolveHitsPerUse(mainSkillInfo, manualHitsPerUse) {
    if (manualHitsPerUse !== null && manualHitsPerUse !== undefined && manualHitsPerUse !== "") {
      const parsed = Number(manualHitsPerUse);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return { value: parsed, source: "manual" };
      }
    }
    const doc = mainSkillInfo?.meta?.documentedHitsPerUse;
    if (Number.isFinite(doc) && doc >= 0) {
      return { value: doc, source: "documented" };
    }
    return { value: 1, source: "assumed" };
  }

  function resolveTargetDefenses(cfg) {
    const preset = window.ENEMY_PRESETS[cfg.enemyType] || window.ENEMY_PRESETS.boss;
    const ov = cfg.enemyOverrides || {};
    const hasCustomPhys = Number.isFinite(Number(ov.physMitPct)) && ov.physMitPct !== "" && ov.physMitPct !== null && ov.physMitPct !== undefined;
    const physMitPct = hasCustomPhys
      ? Math.max(0, Math.min(95, Number(ov.physMitPct)))
      : Math.round(preset.physMit * 100);

    const resByElem = {};
    let anyCustomElem = false;
    for (const el of ELEMENTS) {
      const rawOv = ov[el];
      const hasOv = Number.isFinite(Number(rawOv)) && rawOv !== "" && rawOv !== null && rawOv !== undefined;
      if (hasOv) anyCustomElem = true;
      resByElem[el] = hasOv
        ? Math.max(-100, Math.min(95, Number(rawOv)))
        : (preset.resByElem?.[el] ?? preset.elemRes ?? 0);
    }

    return {
      presetKey: cfg.enemyType || "boss",
      presetLabel: preset.label,
      isEstimate: Boolean(preset.isEstimate),
      isCustom: hasCustomPhys || anyCustomElem,
      physMitPct,
      resByElem
    };
  }

  function compute({
    stageId, equipped, relics, diffPenalty, config, mainSkillInfo,
    overrideSwap, overrideSwaps, getRollFn, hasRangeFn, getStarsFn, getStarModsFn, getSocketsFn,
    treeSockets = {},
    characterLevel = 100, characterClass = null, skillWeaponBlocked = false, attributes = {}, buffs = [], passives = [],
    augment = null, augmentLevel = 7, augments = [],
    incarnation = { stats: {}, resCap: 75, points: 0 }
  }) {
    const cfg = Object.assign({
      enemyType: "boss",
      enemyOverrides: null,
      enemyBleeding: true,
      enemyStunned: false,
      enemyFrozen: false,
      enemyFrostbitten: false,
      enemyPoisoned: false,
      enemyBurning: false,
      enemyShadowburned: false,
      enemyStasis: false,
      enemyArmorBreak: true,
      crushingBlowStacks: 5
    }, config || {});

    const inc = incarnation || { stats: {}, resCap: 75, points: 0 };
    const charLvl = characterLevel;
    const LEVEL_SCALING_CAP = 100;
    const levelScaleLvl = Math.min(LEVEL_SCALING_CAP, Math.max(1, Number(charLvl) || 1));

    // Suporte unificado a single overrideSwap e batch overrideSwaps
    const swapMap = new Map();
    if (overrideSwap && overrideSwap.overrideKey) {
      swapMap.set(overrideSwap.overrideKey, overrideSwap);
    }
    if (overrideSwaps && typeof overrideSwaps === "object") {
      for (const [k, v] of Object.entries(overrideSwaps)) {
        if (v) swapMap.set(k, Object.assign({ overrideKey: k }, v));
      }
    }

    const raw = {};
    const sources = {};
    const g = k => Number(raw[k] || 0);
    const add = (k, v, srcType = "Base", srcName = "", originTag = "engine") => {
      if (!v) return;
      raw[k] = (raw[k] || 0) + v;
      if (!sources[k]) sources[k] = [];
      sources[k].push({ value: Math.round(v * 100) / 100, source: srcType, name: srcName, origin: originTag });
    };

    // Base do personagem
    for (const attr of ["strength", "dexterity", "intelligence", "vitality", "energy"]) {
      if (attr !== "strength" && attr !== "vitality") add(`${attr}_flat`, 15, "Base", "Base Character", "assumed");
      add(`${attr}_flat`, attributes[attr] || 0, "Build", "Allocated Attribute Points", "manual");
    }
    add("life_flat", 1000, "Base", "Base Life", "assumed");
    add("mana_flat", 180, "Base", "Base Mana", "assumed");
    add("defense_base", 120, "Base", "Base Armor", "assumed");
    add("attack_dmg_base", 45, "Base", "Base Weapon/Unarmed", "assumed");
    raw.attacks_per_second_base = 1.25;
    add("attack_rating_flat", 250, "Base", "Base Attack Rating", "assumed");
    add("critical_strike_chance_percent", 5, "Base", "Base Crit", "documented");
    add("critical_strike_dmg_percent", 150, "Base", "Base Crit Mult", "documented");
    add("life_per_second_flat", 6, "Base", "Base Regen", "assumed");
    add("mana_per_second_flat", 6, "Base", "Base Regen", "assumed");

    // Incarnation & Ether Trees
    if (inc.points > 0) {
      const incPts = inc.incPoints ?? inc.points;
      const etherPts = inc.etherPoints ?? 0;
      const tName = etherPts > 0
        ? (incPts > 0 ? `Incarnation (${incPts}) + Ether (${etherPts})` : `Ether Tree (${etherPts} pts)`)
        : `Incarnation Tree (${incPts} pts)`;
      for (const [stat, value] of Object.entries(inc.stats || {})) add(stat, value, "Tree", tName, "documented");
    }

    // Construir lista final de equipamentos incluindo slots novos que só existam no swapMap
    const seenKeys = new Set();
    const effectiveEquipped = [];
    for (const entry of (equipped || [])) {
      seenKeys.add(entry.overrideKey);
      effectiveEquipped.push(entry);
    }
    for (const [k, sw] of swapMap.entries()) {
      if (!seenKeys.has(k) && sw.item && !k.startsWith("relic:") && !k.startsWith("augment:")) {
        effectiveEquipped.push({ overrideKey: k, item: sw.item });
      }
    }

    // 1. Equipamentos + Charms (Rolls + Estrelas + Sockets)
    for (const entry of effectiveEquipped) {
      const sw = swapMap.get(entry.overrideKey) || null;
      const isSwapped = Boolean(sw);
      const item = isSwapped ? sw.item : entry.item;
      if (!item || item.rarity === "empty" || item.rarity === "locked") continue;

      const keepEnhancements = !isSwapped || Boolean(sw.preserveEnhancements);
      let stars = 0;
      if (isSwapped && typeof sw.stars === "number") {
        stars = sw.stars;
      } else if (keepEnhancements && typeof getStarsFn === "function") {
        stars = getStarsFn(stageId, entry.overrideKey) || 0;
      }
      const itemLabel = item.name;
      const srcType = entry.overrideKey.startsWith("charm:") ? "Charm" : "Item";

      (item.st || []).forEach((st, idx) => {
        if (!st.sid) return;
        let val;
        if (isSwapped) {
          if (sw.rolls && typeof sw.rolls[idx] === "number") val = sw.rolls[idx];
          else val = hasRangeFn(st) ? Math.round((st.min1 + st.max1) / 2) : (st.min1 ?? 0);
        } else {
          val = Number(getRollFn(stageId, entry.overrideKey, idx, st)) || 0;
        }

        if (st.sid === "all_skills_flat_class") {
          const reqCls = st.classReq || item.classReq || item.cls || (item.k ? ITEM_CLASS_REQ_BY_KEY[item.k] : null) || null;
          if (reqCls && characterClass && String(reqCls).toLowerCase() !== String(characterClass).toLowerCase()) return;
          add(st.sid, val, srcType, itemLabel, reqCls ? "documented" : "assumed");
        } else if (st.sid === "attacks_per_second_base") {
          raw.attacks_per_second_base = Math.max(raw.attacks_per_second_base, val);
          if (!sources.attacks_per_second_base) sources.attacks_per_second_base = [];
          sources.attacks_per_second_base.push({ value: val, source: srcType, name: itemLabel, origin: "documented" });
        } else {
          const starScaled = applyStarScaling(st, val, stars, item.rarity);
          // Nos bancos do catálogo (Hero Siege), stats "*_based_on_level_*" armazenam o valor TOTAL no nível 100 (exceto Rare Jewellery / perLevel).
          const effVal = (st.sid.includes("based_on_level") && !item.rareJewelleryBase && !st.perLevel)
            ? (starScaled / 100)
            : starScaled;
          add(st.sid, effVal, srcType, itemLabel, "documented");
        }
      });

      // Estrelas reais (Satanic Crystal Modifiers)
      let starModsArr = [];
      if (isSwapped && Array.isArray(sw.starMods)) {
        starModsArr = sw.starMods;
      } else if (keepEnhancements && typeof getStarModsFn === "function") {
        starModsArr = getStarModsFn(stageId, entry.overrideKey) || [];
      }
      for (const sm of starModsArr) {
        if (!sm || !sm.modId) continue;
        const def = typeof window !== "undefined" ? window.SATANIC_CRYSTAL_BY_ID?.[sm.modId] : null;
        if (!def || !def.sid || def.sid === "tinkered_socket") continue;
        const mv = Number(sm.value);
        if (Number.isFinite(mv) && mv !== 0) {
          add(def.sid, mv, "Satanic Crystal", `${def.name} ★ · ${item.name}`, "documented");
        }
      }

      let sockArr = [];
      if (isSwapped && Array.isArray(sw.sockets)) {
        sockArr = sw.sockets;
      } else if (keepEnhancements && typeof getSocketsFn === "function") {
        sockArr = getSocketsFn(stageId, entry.overrideKey) || [];
      }
      for (const gemKey of sockArr) {
        const gem = window.SOCKET_GEMS[gemKey];
        if (gem && gem.stats) {
          for (const [sid, v] of Object.entries(gem.stats)) {
            add(sid, v, "Socket", `${gem.name || gem.label.split(" ")[0]} · ${item.name}`, "documented");
          }
        }
      }
    }

    // 1b. Sockets equipados nos nós Jewelry da Incarnation Tree
    if (treeSockets && typeof treeSockets === "object") {
      for (const [nodeId, gemKey] of Object.entries(treeSockets)) {
        const gem = window.SOCKET_GEMS[gemKey];
        if (gem && gem.stats) {
          for (const [sid, v] of Object.entries(gem.stats)) {
            add(sid, v, "Incarnation Socket", `${gem.name || gem.label.split(" ")[0]} · Node #${nodeId}`, "documented");
          }
        }
      }
    }

    // 2. Relíquias (suporta overrideSwap de relic:i)
    const effectiveRelics = (relics || []).map((r, i) => {
      const sw = swapMap.get(`relic:${i}`);
      return sw ? sw.item : r;
    });
    for (const [k, sw] of swapMap.entries()) {
      if (k.startsWith("relic:")) {
        const idx = Number(k.split(":")[1]);
        if (idx >= effectiveRelics.length && sw.item) effectiveRelics[idx] = sw.item;
      }
    }
    for (const rel of effectiveRelics) {
      if (!rel || rel.rarity === "empty" || rel.rarity === "locked") continue;
      for (const line of (rel.stats || [])) {
        const l = line.toLowerCase();
        if (/\bchance\b.*(?:when|on|to cast|to trigger|to summon|to fire|to launch|to release)/.test(l)) continue;
        if (/\bper level\b|\[\s*\+?\d|\bof\s+(?:vitality|energy|strength|dexterity|intelligence|defense)\s+added\s+as\b|\bboost of energy\b|\bmana costs?\b/.test(l)) continue;
        const m = line.match(/([+-]?\d+(?:\.\d+)?)(%?)/);
        if (!m) continue;
        const val = parseFloat(m[1]);
        const isPct = m[2] === "%";
        if (l.includes("life steal") || l.includes("life stolen")) add("life_stolen_per_hit_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("mana steal") || l.includes("mana stolen")) add("mana_stolen_per_hit_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("replenish life")) add("life_replenish_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("replenish mana")) add("mana_replenish_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("crushing blow")) add("crushing_blow_chance_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("deadly blow")) add("deadly_blow_chance_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("attack speed")) add("attack_speed_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("faster cast rate")) add("faster_cast_rate_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("skill haste") || l.includes("cooldown recovery")) add("cooldown_recovery_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("faster hit recovery")) add("faster_hit_recovery_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("movement speed")) add("movement_speed_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("target defense ignored") || l.includes("armor break")) add("target_defense_ignored_percent", val, "Relic", rel.name, "documented");
        else if (/enemy\s+(arcane|fire|cold|lightning|poison)\s+resist/.test(l)) {
          const el = l.match(/enemy\s+(arcane|fire|cold|lightning|poison)\s+resist/)[1];
          add(`enemy_${el}_resist_percent`, Math.abs(val), "Relic", rel.name, "documented");
        }
        else if (l.includes("all resist")) add("all_resist_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("magic") && l.includes("damage taken reduced")) add("reduced_magic_dmg_taken_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("physical") && l.includes("damage taken reduced")) add("reduced_physical_dmg_taken_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("damage reduction")) add("reduced_physical_dmg_taken_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("extra damage to stunned")) add("extra_dmg_to_stunned_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("flat physical damage")) add("additive_physical_dmg_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("attack damage") && isPct) add("attack_dmg_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("physical") && l.includes("damage")) add("enhanced_dmg_percent", val, "Relic", rel.name, "documented");
        else if (/(arcane|fire|cold|lightning|poison|magic)\s+skill\s+damage/.test(l)) {
          const el = l.match(/(arcane|fire|cold|lightning|poison|magic)\s+skill\s+damage/)[1];
          add(`${el}_skill_dmg_${isPct ? "percent" : "flat"}`, val, "Relic", rel.name, "documented");
        }
        else if (/to\s+(arcane|fire|cold|lightning|poison)\s+skills/.test(l)) {
          const el = l.match(/to\s+(arcane|fire|cold|lightning|poison)\s+skills/)[1];
          add(`${el}_skills_flat`, val, "Relic", rel.name, "documented");
        }
        else if (l.includes("critical") && l.includes("chance")) add("critical_strike_chance_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("critical") && l.includes("damage")) add("critical_strike_dmg_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("all attribute")) add(isPct ? "all_attributes_percent" : "all_attributes_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("strength")) add(isPct ? "strength_increase_percent" : "strength_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("dexterity")) add(isPct ? "dexterity_increase_percent" : "dexterity_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("intelligence")) add(isPct ? "intelligence_increase_percent" : "intelligence_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("vitality")) add(isPct ? "vitality_percent" : "vitality_flat", val, "Relic", rel.name, "documented");
        else if (/\benergy\b/.test(l) && !isPct) add("energy_flat", val, "Relic", rel.name, "documented");
        else if (l.includes("armor") && !isPct) add("armor_flat", val, "Relic", rel.name, "documented");
        else if (/(?:maximum\s+life|life\s+increased)/.test(l) && isPct) add("life_percent", val, "Relic", rel.name, "documented");
        else if (/to\s+life\b/.test(l) && !isPct) add("life_flat", val, "Relic", rel.name, "documented");
        else if (/(?:maximum\s+mana|mana\s+increased)/.test(l) && isPct) add("mana_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("magic find")) add("magic_find_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("extra gold")) add("extra_gold_from_kills_percent", val, "Relic", rel.name, "documented");
        else if (l.includes("all skill")) add("all_skills_flat", val, "Relic", rel.name, "documented");
      }
    }

    const auraEffMult = 1 + Math.max(0, g("buffing_aura_effectiveness_increased_percent")) / 100;
    for (const buff of (buffs || [])) {
      const scaled = buff.stats || [];
      const mult = buff.isAura ? auraEffMult : 1;
      for (const { sid, value } of scaled) {
        const effVal = Math.round(value * mult * 100) / 100;
        add(sid, effVal, "Buff", `${buff.name} · ${buff.source}${mult > 1 ? ` (×${mult.toFixed(2)})` : ""}`, "manual");
      }
    }

    for (const passive of (passives || [])) {
      const pName = `${passive.name} (Lv ${passive.level})`;
      for (const { sid, value } of passive.stats) add(sid, value, "Passive", pName, "documented");
    }

    const augList = Array.isArray(augments) && augments.length
      ? augments
      : (augment && Array.isArray(augment.c) ? [{ augment, level: augmentLevel, slotName: "" }] : []);
    const PROC_ONLY_AUG_LABELS = new Set([
      "attack damage", "damage", "attack rating", "life",
      "arcane damage", "cold damage", "fire damage", "lightning damage", "poison damage"
    ]);
    const SUMMON_OR_EXPLOSION_PROC_AUGS = new Set(["grave's grasp", "seed of destruction", "impetus"]);
    for (const augEntry of augList) {
      const aug = augEntry?.augment;
      if (!aug || !Array.isArray(aug.c) || !Array.isArray(aug.l) || !aug.l.length) continue;
      const lvlIdx = Math.max(0, Math.min(aug.l.length - 1, (Number(augEntry.level) || 7) - 1));
      const vals = aug.l[lvlIdx] || [];
      const augName = `${aug.n} (Lv ${lvlIdx + 1})${augEntry.slotName ? ` · ${augEntry.slotName}` : ""}`;
      const augLower = String(aug.n || "").toLowerCase();
      const isProcAttack = Boolean(aug.p && (!aug.p.b || SUMMON_OR_EXPLOSION_PROC_AUGS.has(augLower)));
      aug.c.forEach((label, idx) => {
        const rawStr = String(vals[idx] ?? "").trim();
        if (!rawStr || /s$/i.test(rawStr)) return;
        const val = parseFloat(rawStr.replace(/,/g, ""));
        if (!Number.isFinite(val) || val === 0) return;
        const lbl = label.trim().toLowerCase();
        if (isProcAttack && PROC_ONLY_AUG_LABELS.has(lbl)) return;
        const isPct = rawStr.includes("%");
        let sid = (isPct ? AUGMENT_PCT_STATS : AUGMENT_FLAT_STATS)[lbl];
        if (augLower === "mystic insight") {
          if (lbl === "critical strike chance") sid = "spell_crit_chance_percent";
          else if (lbl === "critical strike damage") sid = "spell_crit_dmg_percent";
        } else if (augLower === "minion mastery" && lbl === "attack speed") {
          sid = "summon_attack_speed_percent";
        }
        if (sid) add(sid, val, "Augment", augName, "documented");
      });
    }

    // 3. Pentagram Sub-Skills da Main Skill
    let subtreeDmgPct = 0;
    let skillMoreIasPct = 0;
    let subskillCooldownAdded = 0;
    let subskillPts = 0;
    const pentagramSources = [];
    if (mainSkillInfo?.subskills?.length) {
      for (const sub of mainSkillInfo.subskills) {
        if (!sub.pts) continue;
        subskillPts += sub.pts;
        const eff = sub.effects;
        const keys = eff ? [...new Set([...Object.keys(eff.base || {}), ...Object.keys(eff.perRank || {})])] : [];
        const parts = [];
        for (const k of keys) {
          const val = Number(eff.base?.[k] || 0) + Number(eff.perRank?.[k] || 0) * sub.pts;
          if (!val) continue;
          const label = `${sub.name} (${sub.pts}/${sub.max})`;
          if (k === "subtree_damage" || k === "weapon_subtree_damage" || k === "elemental_subtree_damage") {
            subtreeDmgPct += val;
            parts.push(`+${val}% Skill Dmg`);
          } else if (k === "physical_skill_damage") {
            add("enhanced_dmg_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Phys Dmg`);
          } else if (/^(arcane|fire|cold|lightning|poison|magic|elemental)_skill_damage$/.test(k)) {
            const el = k.replace("_skill_damage", "");
            if (el === "elemental") {
              for (const t of ["fire", "cold", "lightning", "arcane"]) add(`${t}_skill_dmg_percent`, val, "Pentagram", label, "documented");
            } else {
              add(`${el}_skill_dmg_percent`, val, "Pentagram", label, "documented");
            }
            parts.push(`+${val}% ${el} Dmg`);
          } else if (k === "crit_chance" || k === "skill_crit_chance") {
            add("critical_strike_chance_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Crit`);
          } else if (k === "spell_crit_chance") {
            add("spell_crit_chance_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Spell Crit`);
          } else if (k === "crit_damage" || k === "skill_crit_damage") {
            add("critical_strike_dmg_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Crit Dmg`);
          } else if (k === "spell_crit_damage") {
            add("spell_crit_dmg_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Spell Crit Dmg`);
          } else if (k === "increased_attack_speed") {
            add("attack_speed_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% IAS`);
          } else if (k === "skill_attack_speed_more") {
            skillMoreIasPct += val;
            parts.push(`+${val}% More IAS`);
          } else if (k === "faster_cast_rate") {
            add("faster_cast_rate_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% FCR`);
          } else if (k === "cooldown_reduction_pct" || k === "skill_haste") {
            add("cooldown_recovery_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Skill Haste`);
          } else if (k === "cooldown_added") {
            subskillCooldownAdded += val;
            parts.push(`+${val}s Cooldown`);
          } else if (k === "movement_speed") {
            add("movement_speed_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% MS`);
          } else if (k === "attack_rating_pct") {
            add("attack_rating_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% AR`);
          } else if (k === "all_damage_taken_reduced_pct") {
            add("reduced_all_dmg_taken_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% DR`);
          } else if (k === "life_steal") {
            add("life_stolen_per_hit_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Life Steal`);
          } else if (k === "mana_steal") {
            add("mana_stolen_per_hit_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Mana Steal`);
          } else if (k === "life_replenish_pct") {
            add("life_replenish_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Life Replenish`);
          } else if (k === "mana_replenish_pct") {
            add("mana_replenish_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Mana Replenish`);
          } else if (k === "increased_life") {
            add("life_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Life`);
          } else if (k === "all_resistances") {
            add("all_resist_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% All Res`);
          } else if (k === "increased_armor") {
            add("armor_increase_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Armor`);
          } else if (k === "enhanced_defense") {
            add("enhanced_defense_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Defense`);
          } else if (k === "increased_all_attributes") {
            add("all_attributes_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% All Attr`);
          } else if (k === "enemy_damage_taken_increased") {
            add("combat_damage_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Enemy Dmg Taken`);
          } else if (k === "double_damage_chance") {
            add("double_damage_chance_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Double Dmg`);
          } else if (k === "multicast_chance") {
            add("multicast_chance_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Multicast`);
          } else if (k === "extra_damage_stunned") {
            add("extra_dmg_to_stunned_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Stunned`);
          } else if (k === "extra_damage_bleeding" || k === "skill_extra_damage_bleeding") {
            add("extra_dmg_to_bleeding_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Bleeding`);
          } else if (k === "extra_damage_frozen") {
            add("extra_dmg_to_deep_frozen_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Frozen`);
          } else if (k === "extra_damage_stasis") {
            add("extra_dmg_to_stasis_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Stasis`);
          } else if (k === "extra_damage_burning") {
            add("extra_dmg_to_burning_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Burning`);
          } else if (k === "extra_damage_poisoned") {
            add("extra_dmg_to_poisoned_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Poisoned`);
          } else if (k === "extra_damage_frost_bitten") {
            add("extra_damage_frost_bitten", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Frostbitten`);
          } else if (k === "extra_damage_shadow_burning") {
            add("extra_damage_shadow_burning", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Shadowburned`);
          } else if (k === "extra_damage_bosses" && (cfg.enemyType === "boss" || cfg.enemyType === "uber")) {
            add("combat_damage_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% vs Boss`);
          } else if (k === "armor_break" || k === "physical_break") {
            add("target_defense_ignored_percent", val, "Pentagram", label, "documented");
            parts.push(`+${val}% Armor Break`);
          } else if (/^(arcane|fire|cold|lightning|poison)_break$/.test(k)) {
            const el = k.replace("_break", "");
            add(`enemy_${el}_resist_percent`, val, "Pentagram", label, "documented");
            parts.push(`-${val}% Enemy ${el} Res`);
          } else if (k === "elemental_break") {
            add("enemy_all_resist_percent", val, "Pentagram", label, "documented");
            parts.push(`-${val}% Enemy Elem Res`);
          }
        }
        pentagramSources.push({
          value: parts.length ? parts.join(", ") : `${sub.pts}/${sub.max}`,
          source: "Pentagram",
          name: `${sub.name} (${sub.pts}/${sub.max})`,
          origin: "documented"
        });
      }
    }

    function getSources(sids, extraRows = []) {
      const out = [];
      for (const sid of (sids || [])) {
        if (sources[sid]) {
          for (const s of sources[sid]) out.push(Object.assign({ sid }, s));
        }
      }
      for (const er of (extraRows || [])) {
        if (er && er.value !== undefined && er.value !== null && er.value !== 0) out.push(er);
      }
      return out;
    }

    // 4. Atributos ("Based on Level" trava no nível 100)
    const allAttr = g("all_attributes_flat");
    const allAttrPct = g("all_attributes_percent");
    const totalStr = Math.round((g("strength_flat") + allAttr + (g("strength_based_on_level_flat") + g("strength_based_on_level")) * levelScaleLvl) * (1 + (g("strength_increase_percent") + g("strength_percent") + allAttrPct) / 100));
    const totalDex = Math.round((g("dexterity_flat") + allAttr + g("dexterity_based_on_level_flat") * levelScaleLvl) * (1 + (g("dexterity_increase_percent") + allAttrPct) / 100));
    const totalInt = Math.round((g("intelligence_flat") + allAttr + g("intelligence_based_on_level_flat") * levelScaleLvl) * (1 + (g("intelligence_increase_percent") + allAttrPct) / 100));
    const totalVit = Math.round((g("vitality_flat") + allAttr + (g("vitality_based_on_level_flat") + g("vitality_based_on_level")) * levelScaleLvl) * (1 + (g("vitality_percent") + allAttrPct) / 100));
    const totalEnergy = Math.round((g("energy_flat") + allAttr + g("energy_based_on_level_flat") * levelScaleLvl) * (1 + allAttrPct / 100));

    const defBase = g("defense_base") + g("armor_flat") + (g("defense_based_on_level_flat") + g("armor_based_on_level_flat")) * levelScaleLvl;
    const defPct = g("enhanced_defense_percent") + g("defense_percent") + g("armor_increase_percent") + g("enhanced_defense_based_on_level_percent") * levelScaleLvl;
    const totalArmor = Math.round(defBase * (1 + defPct / 100));
    const totalAR = Math.round((g("attack_rating_flat") + g("attack_rating_based_on_level_flat") * levelScaleLvl + totalDex * 5) * (1 + g("attack_rating_percent") / 100));

    // 5. 5 Resistências
    const baseCap = inc.resCap + g("max_all_resist_percent");
    const allR = g("all_resist_percent") + g("all_resists_percent");
    const clampR = (val, capBonus) => Math.max(-75, Math.min(baseCap + capBonus, Math.round(val + allR + diffPenalty)));

    const effArcane = clampR(g("arcane_resist_percent"), g("max_arcane_resist_percent"));
    const effFire   = clampR(g("fire_resist_percent"), g("max_fire_resist_percent"));
    const effCold   = clampR(g("cold_resist_percent"), g("max_cold_resist_percent"));
    const effLight  = clampR(g("lightning_resist_percent"), g("max_lightning_resist_percent"));
    const effPoison = clampR(g("poison_resist_percent"), g("max_poison_resist_percent"));
    const avgEffRes = Math.round((effArcane + effFire + effCold + effLight + effPoison) / 5);

    // 6. Ofensivos + Cálculo REAL da Main Skill Selecionada (S10 Rules)
    const allSkills = g("all_skills_flat") + g("all_skills_flat_class");
    const physSkills = g("physical_skills_flat");
    const ed = Math.round(g("enhanced_dmg_percent") + (g("enhanced_dmg_based_on_level_percent") + g("enhanced_damage_based_on_level")) * levelScaleLvl + g("physical_dmg_percent") + g("physical_skill_dmg_percent"));
    const convResDmgPct = Math.round(Math.max(0, effArcane + effFire + effCold + effLight + effPoison) * g("damage_from_resist") * 10) / 10;
    const convMagicDmgPct = Math.round((totalInt * (g("intelligence_converted_to_magic_skill_dmg_percent") / 100) + totalVit * (g("vitality_converted_to_magic_skill_dmg_percent") / 100)) * 10) / 10;
    const convElemByType = {
      fire: Math.round(totalInt * (g("intelligence_converted_to_fire_skill_dmg_percent") / 100) * 10) / 10,
      arcane: Math.round(totalInt * (g("intelligence_converted_to_arcane_skill_dmg_percent") / 100) * 10) / 10,
      cold: Math.round(Math.max(0, effCold) * (g("cold_resist_converted_to_cold_skill_dmg_percent") / 100) * 10) / 10,
      poison: Math.round(Math.max(0, effPoison) * (g("poison_resist_converted_to_poison_skill_dmg_percent") / 100) * 10) / 10,
      lightning: 0
    };
    const attackDmgPct = Math.round(g("attack_dmg_percent") + totalVit * (g("vitality_converted_to_attack_dmg_percent") / 100) + convResDmgPct);
    const ias = Math.round(g("attack_speed_percent"));
    const totalIas = Math.round(g("total_attack_speed_percent"));
    const fcr = Math.round(g("faster_cast_rate_percent") + g("total_faster_cast_rate_percent"));
    const cdr = Math.round(g("cooldown_recovery_percent"));
    const moveSpeed = Math.round(g("movement_speed_percent") + fcr * (g("faster_cast_rate_percent_converted_to_movement_speed_percent") / 100));
    const rawCrit = Math.round((g("critical_strike_chance_percent") + g("crit_chance_percent")) * 10) / 10;
    const crit = Math.min(CRIT_CAP_PCT, Math.max(0, rawCrit));
    const critDmg = Math.round(g("critical_strike_dmg_percent") + g("crit_dmg_percent"));
    const spellCrit = Math.min(CRIT_CAP_PCT, Math.max(0, Math.round(g("spell_crit_chance_percent") * 10) / 10));
    const spellCritDmg = Math.round(150 + g("spell_crit_dmg_percent"));
    const deadlyChance = Math.round(g("deadly_blow_chance_percent"));
    const deadlyDmg = 35 + Math.round(g("deadly_blow_dmg_percent") + g("deadly_blow_effect"));
    const crushing = Math.round(g("crushing_blow_chance_percent"));
    const ignoreDef = Math.round(g("target_defense_ignored_percent"));
    const lifeSteal = Math.round((g("life_stolen_per_hit_percent") + g("life_steal_percent")) * 10) / 10;
    const manaSteal = Math.round((g("mana_stolen_per_hit_percent") + g("mana_steal_percent")) * 10) / 10;
    const lifeReplenishPct = Math.round((g("life_replenish_percent") + g("replenish_life_percent")) * 10) / 10;
    const manaReplenishPct = Math.round((g("mana_replenish_percent") + g("replenish_mana_percent")) * 10) / 10;
    const lifeRegen = Math.round(g("life_per_second_flat") * Math.max(0, 1 + lifeReplenishPct / 100) * 10) / 10;
    const manaRegen = Math.round(g("mana_per_second_flat") * Math.max(0, 1 + manaReplenishPct / 100) * 10) / 10;
    const dodge = Math.round(g("dodge_chance_percent") * 10) / 10;

    // Resolver Main Skill
    let skillName = "Basic Attack";
    let skillEffLvl = 1;
    let skillDmgType = "Physical";
    let skillMultPct = 100;
    let skillFlatDmg = 0;
    let skillHasFlatDamage = false;
    let skillDamageKnown = !mainSkillInfo?.name;
    let synergyBonusPct = 0;
    let speedScaler = "aps";
    let orbitalDamagePct = 0;
    let tagDamagePct = 0;
    let baseCooldown = 0;
    let projectilesEmitted = null;
    let dpsCoverage = { hasDot: false, hasSummon: false, hasProc: false };
    let isPhysicalTagged = true; // Basic Attack é sempre Physical
    const skillSources = [];

    if (mainSkillInfo && mainSkillInfo.name) {
      skillName = mainSkillInfo.name;
      const meta = mainSkillInfo.meta;
      skillDmgType = (meta?.damageType && meta.damageType[0]) || "Physical";
      speedScaler = meta?.speedScaler || "aps";
      baseCooldown = Number(meta?.cooldown) || 0;
      const tags = meta?.tags || [];
      const tagsLower = tags.map(t => String(t).toLowerCase());
      isPhysicalTagged = tagsLower.includes("physical") || skillDmgType === "Physical";

      if (tagsLower.includes("orbital")) {
        orbitalDamagePct = g("orbiting_skill_dmg_percent");
        if (tagsLower.includes("spell")) orbitalDamagePct += g("orbital_spell_dmg_percent");
      }
      if (tagsLower.includes("explosion")) {
        tagDamagePct += g("explosion_damage_percent");
      }

      const elemSkillKey = `${skillDmgType.toLowerCase()}_skills_flat`;
      let tagSkillsBonus = 0;
      if (tagsLower.includes("melee")) tagSkillsBonus += g("melee_skills_flat");
      if (tagsLower.includes("ranged")) tagSkillsBonus += g("ranged_skills_flat");
      if (tagsLower.includes("projectile")) tagSkillsBonus += g("projectile_skills_flat");
      if (tagsLower.includes("aoe") || tagsLower.includes("area of effect")) tagSkillsBonus += g("aoe_skills_flat");
      if (tagsLower.includes("explosion")) tagSkillsBonus += g("explosion_skills_flat");
      if (tagsLower.includes("orbital") || tagsLower.includes("orbit")) tagSkillsBonus += g("orbit_skills_flat");
      if (tagsLower.includes("summon")) tagSkillsBonus += g("summon_skills_flat");
      if (tagsLower.includes("sentry")) tagSkillsBonus += g("sentry_skills_flat");

      const extraSk = allSkills + (skillDmgType === "Physical" ? physSkills : g(elemSkillKey)) + tagSkillsBonus;
      skillEffLvl = Math.max(1, (mainSkillInfo.baseLvl || 1) + extraSk);
      skillSources.push({ value: mainSkillInfo.baseLvl || 1, source: "Skill", name: `${skillName} (Allocated)`, origin: "manual" });
      if (extraSk > 0) skillSources.push({ value: extraSk, source: "Gear", name: `+All / ${skillDmgType} / Tag Skills`, origin: "documented" });

      if (window.SkillScaling?.detectCoverage) {
        const cov = window.SkillScaling.detectCoverage(meta);
        dpsCoverage = { hasDot: cov.hasDot, hasSummon: cov.hasSummon, hasProc: cov.hasProc };
        if (cov.projectilesEmitted) {
          const pv = window.SkillScaling.effectValue(cov.projectilesEmitted, skillEffLvl);
          if (Number.isFinite(pv) && pv > 0) projectilesEmitted = Math.round(pv * 10) / 10;
        }
      }

      const damage = window.SkillScaling?.directDamage ? window.SkillScaling.directDamage(meta, skillEffLvl) : null;
      if (damage) {
        skillDamageKnown = true;
        if (damage.multiplier) skillMultPct = damage.multiplier.value;
        if (damage.flat) {
          skillFlatDmg = damage.flat.value;
          skillHasFlatDamage = true;
        }
        for (const component of (damage.components || [damage.multiplier, damage.flat]).filter(Boolean)) {
          skillSources.push({
            value: Math.round(component.value * 10) / 10,
            source: "Main Skill",
            name: `${skillName} Lv ${skillEffLvl} (${component.effect.desc})`,
            origin: "documented"
          });
        }
      }

      if (mainSkillInfo.synergies && mainSkillInfo.synergies.length) {
        for (const sy of mainSkillInfo.synergies) {
          if (sy.pts > 0 && sy.perLvl > 0) {
            const b = Math.round(sy.pts * sy.perLvl);
            synergyBonusPct += b;
            skillSources.push({ value: b, source: "Synergy", name: `${sy.name} (Lv ${sy.pts} × ${sy.perLvl}%)`, origin: "documented" });
          }
        }
      }

      if (subtreeDmgPct > 0) {
        skillSources.push({ value: subtreeDmgPct, source: "Pentagram", name: `Sub-Skill Damage (+${subtreeDmgPct}%)`, origin: "documented" });
      }
    }

    // Hits per Use (ordem: manual -> documentado -> assumido 1)
    const manualHits = mainSkillInfo?.manualHitsPerUse;
    const hitsResolved = resolveHitsPerUse(mainSkillInfo, manualHits);
    const hitsPerUse = hitsResolved.value;
    const hitsPerUseSource = hitsResolved.source;

    // Condições do inimigo (Extra Damage: aditivo entre si, multiplicador separado no dano final)
    const conditions = [
      ["enemyBleeding", "Bleeding", "extra_dmg_to_bleeding_percent"],
      ["enemyBleeding", "Bleeding", "extra_physical_dmg_to_bleeding_percent", "Physical"],
      ["enemyBleeding", "Bleeding", "extra_physical_dmg_to_bleeding", "Physical"],
      ["enemyBleeding", "Bleeding", "skill_extra_damage_bleeding"],
      ["enemyStunned", "Stunned", "extra_dmg_to_stunned_percent"],
      ["enemyFrozen", "Deep Frozen", "extra_dmg_to_deep_frozen_percent"],
      ["enemyFrostbitten", "Frostbitten", "extra_cold_dmg_to_frostbitten_percent", "Cold"],
      ["enemyFrostbitten", "Frostbitten", "extra_damage_frost_bitten"],
      ["enemyPoisoned", "Poisoned", "extra_dmg_to_poisoned_percent"],
      ["enemyPoisoned", "Poisoned", "extra_poison_dmg_to_poisoned_percent", "Poison"],
      ["enemyBurning", "Burning", "extra_dmg_to_burning_percent"],
      ["enemyBurning", "Burning", "extra_fire_dmg_to_burning_percent", "Fire"],
      ["enemyBurning", "Burning", "extra_fire_dmg_to_burning", "Fire"],
      ["enemyShadowburned", "Shadowburned", "extra_arcane_dmg_to_shadowburn_percent", "Arcane"],
      ["enemyShadowburned", "Shadowburned", "extra_damage_shadow_burning"],
      ["enemyStasis", "Stasis", "extra_dmg_to_stasis_percent"],
      ["enemyStasis", "Stasis", "extra_lightning_dmg_to_stasis_percent", "Lightning"]
    ];
    for (const [flag, condition, stat, damageType] of conditions) {
      if (!cfg[flag] || (damageType && damageType.toLowerCase() !== skillDmgType.toLowerCase())) continue;
      for (const source of sources[stat] || []) {
        add("cond_bonus", source.value, source.source, `${source.name} · Enemy ${condition}`, source.origin);
      }
    }
    const anyAilmentActive = Boolean(
      cfg.enemyBleeding || cfg.enemyStunned || cfg.enemyFrozen || cfg.enemyFrostbitten ||
      cfg.enemyPoisoned || cfg.enemyBurning || cfg.enemyShadowburned || cfg.enemyStasis
    );
    if (anyAilmentActive) {
      for (const source of sources["extra_dmg_to_monsters_afflicted_with_ailments_percent"] || []) {
        add("cond_bonus", source.value, source.source, `${source.name} · Enemy Afflicted`, source.origin);
      }
    }
    const condBonusPct = Math.round((g("cond_bonus") + g("combat_damage_percent")) * 10) / 10;

    // Defesas do alvo (presets marcados como estimativa + overrides por elemento)
    const targetDef = resolveTargetDefenses(cfg);
    const isPhysical = skillDmgType === "Physical";
    const weaponAvgBase = g("attack_dmg_base") + (g("min_weapon_damage_flat") + g("max_weapon_damage_flat")) / 2 + g("attack_dmg_based_on_level_flat") * levelScaleLvl;
    const weaponAvg = weaponAvgBase * (1 + g("max_weapon_damage_percent") / 200);
    const flatPhys = g("additive_physical_dmg_flat") + g("physical_dmg_flat");

    // Frequência de uso (APS/FCR + limite de Cooldown com Skill Haste)
    let rate = Math.max(0.4, g("attacks_per_second_base") * (1 + Math.max(-50, ias + totalIas) / 100) * (1 + skillMoreIasPct / 100));
    let rateSource = "aps";
    if (speedScaler === "fcr") {
      rate = Math.max(0.5, 1.4 * (1 + Math.max(0, fcr) / 100));
      rateSource = "fcr";
    }
    const effectiveBaseCooldown = Math.max(0, baseCooldown + subskillCooldownAdded);
    let effCooldown = 0;
    if (effectiveBaseCooldown > 0) {
      effCooldown = Math.round((effectiveBaseCooldown / (1 + Math.max(0, cdr) / 100)) * 100) / 100;
      const cdRate = 1 / Math.max(0.1, effCooldown);
      if (cdRate < rate) {
        rate = cdRate;
        rateSource = "cooldown";
      }
    }

    // Regra S10 de Crítico: 95% cap; padrão só se aplica a Basic Attack ou tag Physical
    const critEligible = isPhysicalTagged;
    const effCritChance = critEligible ? crit : spellCrit;
    const effCritDmg = critEligible ? critDmg : spellCritDmg;
    const critMult = 1 + (effCritChance / 100) * Math.max(0, (effCritDmg / 100) - 1);

    let avgHitBeforeDef = 0;
    let avgHitAfterDef = 0;
    let effTargetMitPct = 0;
    let dpsBreakdown = null;

    const doubleDmgChance = Math.min(100, Math.max(0, Math.round(g("double_damage_chance_percent") * 10) / 10));
    const multicastChance = Math.min(100, Math.max(0, Math.round(g("multicast_chance_percent") * 10) / 10));
    const doubleDmgMult = 1 + doubleDmgChance / 100;
    const multicastMult = 1 + multicastChance / 100;
    const totalDmgDealtMult = Math.max(0.1, 1 + g("total_damage_dealt_percent") / 100);

    // Multiplicadores de Summon / Sentry / Guardian (Onda 3)
    const mainTagsLower = (mainSkillInfo?.meta?.tags || []).map(t => String(t).toLowerCase());
    let summonDmgMult = 1;
    let summonRateMult = 1;
    let summonCountMult = 1;
    if (mainTagsLower.includes("sentry") || mainTagsLower.includes("turret")) {
      summonDmgMult = 1 + g("sentry_damage_percent") / 100;
      summonRateMult = 1 + g("sentry_attack_speed_percent") / 100;
      summonCountMult = 1 + Math.max(0, Math.floor(g("sentry_amount")));
    } else if (mainTagsLower.includes("guardian")) {
      summonDmgMult = 1 + g("guardian_damage_percent") / 100;
      summonRateMult = 1 + g("guardian_attack_speed_percent") / 100;
    } else if (mainTagsLower.includes("summon") || mainTagsLower.includes("minion") || dpsCoverage.hasSummon) {
      summonDmgMult = 1 + g("summon_dmg_percent") / 100;
      summonRateMult = 1 + g("summon_attack_speed_percent") / 100;
      summonCountMult = 1 + Math.max(0, Math.floor(g("summon_amount_flat")));
    }
    const summonDpsMult = Math.round(summonDmgMult * summonRateMult * summonCountMult * 100) / 100;

    const cbMaxStacks = 5 + Math.max(0, Math.floor(g("crushing_blow_stacks_flat")));
    if (isPhysical) {
      // Crushing Blow: até 5 stacks (+ crushing_blow_stacks_flat) x 10% Armor Break (S10)
      const cbStacks = cfg.enemyArmorBreak && crushing > 0 ? Math.max(0, Math.min(cbMaxStacks, Number(cfg.crushingBlowStacks ?? cbMaxStacks))) : 0;
      const cbArmorBreakPct = cbStacks * 10;
      const totalArmorBreakPct = Math.min(100, ignoreDef + cbArmorBreakPct);
      const effPhysMit = Math.max(0, (targetDef.physMitPct / 100) * (1 - totalArmorBreakPct / 100));
      effTargetMitPct = Math.round(effPhysMit * 1000) / 10;

      // Fórmula S10: (Base Weapon * (1 + ED%) + Flat Phys + Skill Flat) * AttackDmg * SkillMult * Synergy * Subtree * STR * Crit * Deadly * Cond * DoubleDmg
      const basePhysWithEd = weaponAvg * (1 + ed / 100) + flatPhys + skillFlatDmg;
      const attackDmgTotal = attackDmgPct + orbitalDamagePct + tagDamagePct;
      const strMult = 1 + totalStr * 0.008;
      const deadlyMult = 1 + Math.min(1, deadlyChance / 100) * (deadlyDmg / 100);
      avgHitBeforeDef =
        basePhysWithEd *
        (skillMultPct / 100) *
        (1 + synergyBonusPct / 100) *
        (1 + subtreeDmgPct / 100) *
        (1 + attackDmgTotal / 100) *
        (1 + condBonusPct / 100) *
        strMult *
        critMult *
        deadlyMult *
        doubleDmgMult *
        totalDmgDealtMult;
      avgHitAfterDef = avgHitBeforeDef * (1 - effPhysMit);
      dpsBreakdown = {
        isPhysical: true, weaponAvgBase, weaponAvg, ed, flatPhys, skillFlatDmg, baseWithEd: basePhysWithEd,
        incBucketPct: attackDmgTotal, condBonusPct, skillMultPct, synergyBonusPct, subtreeDmgPct,
        attrLabel: "STR", attrMult: strMult, critMult, deadlyMult, doubleDmgMult, totalDmgDealtMult,
        multicastMult, summonMult: summonDmgMult * summonRateMult * summonCountMult,
        mitPct: effTargetMitPct, hitsPerUse, rate
      };
    } else {
      const elemKey = skillDmgType.toLowerCase();
      const elemPct = g(`${elemKey}_skill_dmg_percent`) + g("magic_skill_dmg_percent") + convMagicDmgPct + (convElemByType[elemKey] || 0) + convResDmgPct;
      const elemFlat = g(`${elemKey}_skill_dmg_flat`) + g("magic_skill_dmg_flat") + g(`additive_${elemKey}_dmg_flat`);
      const enemyPen = g(`enemy_${elemKey}_resist_percent`) + g("enemy_all_resist_percent");
      const baseTargetRes = targetDef.resByElem[elemKey] ?? targetDef.resByElem.fire ?? 35;
      const effEnemyRes = Math.max(-50, baseTargetRes - enemyPen);
      effTargetMitPct = Math.round(effEnemyRes * 10) / 10;

      const baseElem = (skillHasFlatDamage ? skillFlatDmg : 60) + elemFlat;
      const elemIncTotal = elemPct + orbitalDamagePct + tagDamagePct;
      const intMult = 1 + totalInt * 0.009;
      avgHitBeforeDef =
        baseElem *
        (skillMultPct / 100) *
        (1 + synergyBonusPct / 100) *
        (1 + subtreeDmgPct / 100) *
        (1 + elemIncTotal / 100) *
        (1 + condBonusPct / 100) *
        intMult *
        critMult *
        doubleDmgMult *
        totalDmgDealtMult;
      avgHitAfterDef = avgHitBeforeDef * (1 - effEnemyRes / 100);
      dpsBreakdown = {
        isPhysical: false, elemKey, baseFlat: skillHasFlatDamage ? skillFlatDmg : 60, elemFlat, baseWithEd: baseElem,
        incBucketPct: elemIncTotal, condBonusPct, skillMultPct, synergyBonusPct, subtreeDmgPct,
        attrLabel: "INT", attrMult: intMult, critMult, deadlyMult: 1, doubleDmgMult, totalDmgDealtMult,
        multicastMult, summonMult: summonDmgMult * summonRateMult * summonCountMult,
        mitPct: effTargetMitPct, hitsPerUse, rate
      };
    }

    const dpsAvailable = Boolean(skillDamageKnown) && !skillWeaponBlocked;
    const avgHitBeforeDefRounded = dpsAvailable ? Math.max(0, Math.round(avgHitBeforeDef)) : 0;
    const avgHitRounded = dpsAvailable ? Math.max(0, Math.round(avgHitAfterDef)) : 0;
    // DPS direto = dano médio por acerto × acertos por uso × usos por segundo × Multicast × SummonMult. Zero acertos => 0 DPS!
    const estDps = !dpsAvailable
      ? 0
      : (hitsPerUse === 0 ? 0 : Math.round(avgHitAfterDef * hitsPerUse * rate * multicastMult * summonDmgMult * summonRateMult * summonCountMult));

    // Estimativa de DoT / Ailment DPS (Onda 3)
    let estDotDps = 0;
    let dotType = null;
    const dotInfo = mainSkillInfo?.meta && window.SkillScaling?.dotDamage
      ? window.SkillScaling.dotDamage(mainSkillInfo.meta, skillEffLvl)
      : null;
    if (dotInfo) {
      dotType = dotInfo.dotType;
      const dotTypeStatMap = {
        bleed: "bleed_damage_percent",
        burning: "burning_damage_percent",
        poison: "poison_damage_percent",
        frostbite: "frostbite_damage_percent",
        shadowburn: "shadowburn_damage_percent",
        stasis: "stasis_damage_percent"
      };
      const typeBonus = dotTypeStatMap[dotType] ? g(dotTypeStatMap[dotType]) : 0;
      const ailmentBonus = g("ailment_damage_percent") + typeBonus;
      const ailmentCritChance = Math.min(CRIT_CAP_PCT, Math.max(0, g("ailment_critical_strike_chance_percent")));
      const ailmentCritDmg = 150 + g("ailment_critical_strike_dmg_percent");
      const ailmentCritMult = 1 + (ailmentCritChance / 100) * Math.max(0, ailmentCritDmg / 100 - 1);
      const tickFreqMult = dotType === "poison" ? (1 + g("poison_tick_frequency_percent") / 100) : 1;
      const dotElem = dotType === "burning" ? "fire" : (dotType === "frostbite" ? "cold" : (dotType === "shadowburn" ? "arcane" : (dotType === "stasis" ? "lightning" : dotType)));
      const baseDot = dotInfo.flatDps > 0
        ? dotInfo.flatDps
        : (isPhysical
          ? (weaponAvg * (1 + ed / 100) + flatPhys) * (dotInfo.pctMult / 100)
          : ((skillHasFlatDamage ? skillFlatDmg : 60) + g(`${dotElem}_skill_dmg_flat`) + g("magic_skill_dmg_flat")) * (dotInfo.pctMult / 100));
      const dotMit = dotType === "bleed" || dotType === "physical"
        ? Math.max(0, (targetDef.physMitPct / 100) * (1 - Math.min(100, ignoreDef) / 100))
        : Math.max(-0.5, ((targetDef.resByElem[dotElem] ?? 35) - (g(`enemy_${dotElem}_resist_percent`) + g("enemy_all_resist_percent"))) / 100);
      estDotDps = Math.max(0, Math.round(
        baseDot *
        (1 + ailmentBonus / 100) *
        (1 + synergyBonusPct / 100) *
        (1 + subtreeDmgPct / 100) *
        (1 + condBonusPct / 100) *
        ailmentCritMult *
        tickFreqMult *
        (1 - dotMit)
      ));
    }

    // 7. Vida, Mana e eHP (por tipo de dano, incluindo Absorção Elemental, Phys->Arcane Shift, Spell Suppress e Avoidance eHP)
    const hp = Math.round((g("life_flat") + (g("life_based_on_level_flat") + g("life_based_on_level")) * levelScaleLvl + totalVit * 18) * (1 + g("life_percent") / 100));
    const mana = Math.round((g("mana_flat") + g("mana_based_on_level_flat") * levelScaleLvl + totalEnergy * 6) * (1 + g("mana_percent") / 100));
    const dr = Math.round(g("reduced_physical_dmg_taken_percent") + g("reduced_all_dmg_taken_percent") + g("dmg_reduction_percent"));
    const magicDr = Math.round(g("reduced_magic_dmg_taken_percent") + g("reduced_all_dmg_taken_percent"));
    const armorMit = Math.min(0.75, totalArmor / (totalArmor + 3500));
    const drMit = Math.min(0.75, Math.max(0, dr) / 100);
    const magicDrMit = Math.min(0.75, Math.max(0, magicDr) / 100);
    const suppressSpellPct = Math.min(100, Math.max(0, Math.round(g("suppress_spell_hits"))));
    const suppressMult = 1 - 0.5 * (suppressSpellPct / 100);
    const physToArcaneFrac = Math.min(1, Math.max(0, g("phys_dmg_taken_as_arcane_percent") / 100));
    const magicAbsorb = g("magic_dmg_absorbed_percent");
    const elemAbsorb = {
      arcane: Math.min(40, Math.max(0, Math.round(g("arcane_dmg_absorbed_percent") + magicAbsorb))),
      fire: Math.min(40, Math.max(0, Math.round(g("fire_dmg_absorbed_percent") + magicAbsorb))),
      cold: Math.min(40, Math.max(0, Math.round(g("cold_dmg_absorbed_percent") + magicAbsorb))),
      lightning: Math.min(40, Math.max(0, Math.round(g("lightning_dmg_absorbed_percent") + magicAbsorb))),
      poison: Math.min(40, Math.max(0, Math.round(g("poison_dmg_absorbed_percent") + magicAbsorb)))
    };

    const rawPhysTaken = (1 - armorMit) * (1 - drMit);
    const rawArcaneTaken = (1 - effArcane / 100) * (1 - magicDrMit) * (1 - Math.min(0.4, elemAbsorb.arcane / 100));
    const effPhysTaken = Math.max(0.18, (1 - physToArcaneFrac) * rawPhysTaken + physToArcaneFrac * rawArcaneTaken);
    const physFactor = 1 / effPhysTaken;
    const calcElemEhp = (resVal, absPct = 0) => Math.round(hp / Math.max(0.15, (1 - resVal / 100) * (1 - magicDrMit) * (1 - Math.min(0.4, absPct / 100)) * suppressMult));
    const ehpByType = {
      physical: Math.round(hp * physFactor),
      arcane: calcElemEhp(effArcane, elemAbsorb.arcane),
      fire: calcElemEhp(effFire, elemAbsorb.fire),
      cold: calcElemEhp(effCold, elemAbsorb.cold),
      lightning: calcElemEhp(effLight, elemAbsorb.lightning),
      poison: calcElemEhp(effPoison, elemAbsorb.poison)
    };
    const avgElemEhp = (ehpByType.arcane + ehpByType.fire + ehpByType.cold + ehpByType.lightning + ehpByType.poison) / 5;
    const estEhp = Math.round((ehpByType.physical + avgElemEhp) / 2);
    ehpByType.average = estEhp;
    const block = Math.min(75, Math.max(0, Math.round(g("block_chance_base") + g("block_chance_percent"))));
    const dodgeClamped = Math.min(75, Math.max(0, dodge));
    const hitThroughAvoid = Math.max(0.25, (1 - block / 100) * (1 - dodgeClamped / 100));
    const avoidanceEhp = Math.round(estEhp / hitThroughAvoid);

    return {
      raw, sources, getSources, diffPenalty, charLvl, levelScaleLvl, incPts: inc.points, resCap: baseCap,
      skillName, skillEffLvl, skillDmgType, skillMultPct, skillDamageKnown, dpsAvailable,
      synergyBonusPct, skillSources, subskillPts, pentagramSources,
      hitsPerUse, hitsPerUseSource, projectilesEmitted, dpsCoverage,
      avgHitBeforeDef: avgHitBeforeDefRounded,
      avgHit: avgHitRounded,
      estDps, estDotDps, dotType, summonDpsMult, dpsBreakdown,
      convMagicDmgPct, convElemByType, convResDmgPct,
      rateSource, effCooldown, baseCooldown,
      critEligible, critCapPct: CRIT_CAP_PCT, rawCrit, effCritChance, effCritDmg,
      enemyLabel: targetDef.presetLabel,
      targetDef,
      effTargetMitPct,
      totalStr, totalDex, totalInt, totalVit, totalEnergy, totalArmor, totalAR,
      armorMitPct: Math.round(armorMit * 100),
      aps: Number(rate.toFixed(2)),
      allSkills, physSkills, ed, attackDmgPct, condBonusPct, doubleDmgChance, multicastChance, ias, fcr, cdr,
      moveSpeed, crit, critDmg, deadlyChance, deadlyDmg, crushing, cbMaxStacks, ignoreDef,
      lifeSteal, manaSteal, lifeReplenishPct, manaReplenishPct, lifeRegen, manaRegen, dodge, dr, magicDr, elemAbsorb,
      fhr: Math.round(g("faster_hit_recovery_percent")),
      block,
      mf: Math.round(g("magic_find_percent") + (g("magic_find_based_on_level_percent") + g("magic_find_based_on_level")) * levelScaleLvl),
      gf: Math.round(g("extra_gold_from_kills_percent") + g("gold_find_percent")),
      effArcane, effFire, effCold, effLight, effPoison, avgEffRes,
      hp, mana, estEhp, avoidanceEhp, ehpByType, suppressSpellPct
    };
  }

  return { compute, resolveHitsPerUse, resolveTargetDefenses, isStarScalableStat, applyStarScaling, CRIT_CAP_PCT };
})();
