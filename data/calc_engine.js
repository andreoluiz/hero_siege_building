// ==================== MOTOR DE CÁLCULO PoB v5 (218 STATUS + SOURCE BREAKDOWN POR FONTE) ====================
window.SOCKET_GEMS = {
  none:    { label: "Vazio", stats: {} },
  ruby:    { label: "Ruby (+25 STR / +35% ED)", stats: { strength_flat: 25, enhanced_dmg_percent: 35 } },
  emerald: { label: "Emerald (+8% IAS / +5% Crit)", stats: { attack_speed_percent: 8, critical_strike_chance_percent: 5 } },
  diamond: { label: "Diamond (+15% All Res)", stats: { all_resist_percent: 15 } },
  amethyst:{ label: "Amethyst (+25 VIT / +250 Life)", stats: { vitality_flat: 25, life_flat: 250 } },
  skull:   { label: "Skull (+3% Life Steal / +1% Mana Steal)", stats: { life_stolen_per_hit_percent: 3, mana_stolen_per_hit_percent: 1 } },
  onyx:    { label: "Onyx (+4% Phys DR / +200 Def)", stats: { reduced_physical_dmg_taken_percent: 4, defense_base: 200 } },
  topaz:   { label: "Topaz (+25% Magic Find / +15% Crit Dmg)", stats: { magic_find_percent: 25, critical_strike_dmg_percent: 15 } }
};

window.PoBEngine = (function () {
  function compute({ stageId, equipped, relics, diffPenalty, buffsActive, overrideSwap, getRollFn, hasRangeFn, getStarsFn, getSocketsFn }) {
    const inc = typeof window.getIncarnationBonuses === "function"
      ? window.getIncarnationBonuses()
      : { str: 0, vit: 0, life: 0, allRes: 0, resCap: 75, ias: 0, moveSpeed: 0, lifeSteal: 0, physDmg: 0, crit: 0, critDmg: 0, armor: 0, dr: 0, points: 0 };

    let charLvl = 100, baseStr = 200, baseVit = 200;
    if (stageId === "gear-1") { charLvl = 20; baseStr = 55; baseVit = 25; }
    else if (stageId === "gear-2") { charLvl = 40; baseStr = 95; baseVit = 65; }
    else if (stageId === "gear-5") { charLvl = 100; baseStr = 400; baseVit = 0; }

    const raw = {};
    const sources = {}; // sid -> [{ value, source, name }]
    const g = k => Number(raw[k] || 0);
    const add = (k, v, srcType = "Base", srcName = "") => {
      if (!v) return;
      raw[k] = (raw[k] || 0) + v;
      if (!sources[k]) sources[k] = [];
      sources[k].push({ value: Math.round(v * 100) / 100, source: srcType, name: srcName });
    };

    // Base do personagem
    add("strength_flat", baseStr, "Base", `Attributes (Lv ${charLvl})`);
    add("vitality_flat", baseVit, "Base", `Attributes (Lv ${charLvl})`);
    add("dexterity_flat", 15, "Base", "Base Character");
    add("intelligence_flat", 15, "Base", "Base Character");
    add("energy_flat", 15, "Base", "Base Character");
    add("life_flat", 1000, "Base", "Base Life");
    add("mana_flat", 180, "Base", "Base Mana");
    add("defense_base", 120, "Base", "Base Armor");
    add("attack_dmg_base", 45, "Base", "Base Unarmed/Weapon");
    raw.attacks_per_second_base = 1.25;
    add("attack_rating_flat", 250, "Base", "Base Attack Rating");
    add("critical_strike_chance_percent", 5, "Base", "Base Crit");
    add("critical_strike_dmg_percent", 150, "Base", "Base Crit Mult");
    add("life_per_second_flat", 6, "Base", "Base Regen");
    add("mana_per_second_flat", 6, "Base", "Base Regen");

    // Incarnation Tree
    if (inc.points > 0) {
      const tName = `Incarnation Tree (${inc.points} pts)`;
      add("strength_flat", inc.str, "Tree", tName);
      add("vitality_flat", inc.vit, "Tree", tName);
      add("life_flat", inc.life, "Tree", tName);
      add("all_resist_percent", inc.allRes, "Tree", tName);
      add("attack_speed_percent", inc.ias, "Tree", tName);
      add("movement_speed_percent", inc.moveSpeed, "Tree", tName);
      add("life_stolen_per_hit_percent", inc.lifeSteal, "Tree", tName);
      add("enhanced_dmg_percent", inc.physDmg, "Tree", tName);
      add("critical_strike_chance_percent", inc.crit, "Tree", tName);
      add("critical_strike_dmg_percent", inc.critDmg, "Tree", tName);
      add("defense_base", inc.armor, "Tree", tName);
      add("reduced_physical_dmg_taken_percent", inc.dr, "Tree", tName);
    }

    // 1. Equipamentos + Charms (com Rolls + Estrelas + Sockets)
    for (const entry of equipped) {
      const isSwapped = overrideSwap && entry.overrideKey === overrideSwap.overrideKey;
      const item = isSwapped ? overrideSwap.item : entry.item;
      if (!item || item.rarity === "empty" || item.rarity === "locked") continue;

      const stars = !isSwapped && typeof getStarsFn === "function" ? getStarsFn(stageId, entry.overrideKey) : 0;
      const starMult = item.rarity === "runeword" ? 1 : (1 + stars * 0.1);
      const itemLabel = stars > 0 ? `${item.name} (${stars}★)` : item.name;
      const srcType = entry.overrideKey.startsWith("charm:") ? "Charm" : "Item";

      (item.st || []).forEach((st, idx) => {
        if (!st.sid) return;
        let val = isSwapped
          ? (hasRangeFn(st) ? Math.round((st.min1 + st.max1) / 2) : (st.min1 ?? 0))
          : (Number(getRollFn(stageId, entry.overrideKey, idx, st)) || 0);

        if (stars > 0 && st.sid !== "all_skills_flat" && st.sid !== "socketed_flat" && st.sid !== "attacks_per_second_base") {
          val = Math.round(val * starMult * 10) / 10;
        }
        if (st.sid === "attacks_per_second_base") {
          raw.attacks_per_second_base = Math.max(raw.attacks_per_second_base, val);
          if (!sources.attacks_per_second_base) sources.attacks_per_second_base = [];
          sources.attacks_per_second_base.push({ value: val, source: srcType, name: itemLabel });
        } else {
          add(st.sid, val, srcType, itemLabel);
        }
      });

      if (!isSwapped && typeof getSocketsFn === "function") {
        const sockArr = getSocketsFn(stageId, entry.overrideKey) || [];
        for (const gemKey of sockArr) {
          const gem = window.SOCKET_GEMS[gemKey];
          if (gem && gem.stats) {
            for (const [sid, v] of Object.entries(gem.stats)) {
              add(sid, v, "Socket", `${gem.label.split(" ")[0]} em ${item.name}`);
            }
          }
        }
      }
    }

    // 2. Relíquias
    for (const rel of (relics || [])) {
      if (!rel || rel.rarity === "empty" || rel.rarity === "locked") continue;
      for (const line of (rel.stats || [])) {
        const l = line.toLowerCase();
        const m = line.match(/([+-]?\d+(?:\.\d+)?)(%?)/);
        if (!m) continue;
        const val = parseFloat(m[1]);
        if (l.includes("life steal") || l.includes("life stolen")) add("life_stolen_per_hit_percent", val, "Relic", rel.name);
        else if (l.includes("mana steal") || l.includes("mana stolen")) add("mana_stolen_per_hit_percent", val, "Relic", rel.name);
        else if (l.includes("crushing blow")) add("crushing_blow_chance_percent", val, "Relic", rel.name);
        else if (l.includes("deadly blow")) add("deadly_blow_chance_percent", val, "Relic", rel.name);
        else if (l.includes("attack speed")) add("attack_speed_percent", val, "Relic", rel.name);
        else if (l.includes("movement speed")) add("movement_speed_percent", val, "Relic", rel.name);
        else if (l.includes("all resist")) add("all_resist_percent", val, "Relic", rel.name);
        else if (l.includes("damage reduction")) add("reduced_physical_dmg_taken_percent", val, "Relic", rel.name);
        else if (l.includes("physical") && l.includes("damage")) add("enhanced_dmg_percent", val, "Relic", rel.name);
        else if (l.includes("critical") && l.includes("chance")) add("critical_strike_chance_percent", val, "Relic", rel.name);
        else if (l.includes("critical") && l.includes("damage")) add("critical_strike_dmg_percent", val, "Relic", rel.name);
        else if (l.includes("strength")) add("strength_flat", val, "Relic", rel.name);
        else if (l.includes("vitality")) add("vitality_flat", val, "Relic", rel.name);
        else if (l.includes("all skill")) add("all_skills_flat", val, "Relic", rel.name);
      }
    }

    // 3. Buffs Ativos
    if (buffsActive) {
      const skBoost = 1 + (g("all_skills_flat") + g("all_skills_flat_class") + g("physical_skills_flat")) * 0.04;
      add("enhanced_dmg_percent", Math.round(140 * skBoost), "Buff", "Unholy Form + Passivas");
      add("attack_speed_percent", Math.round(35 * skBoost), "Buff", "Unholy Form / Rage");
      add("life_stolen_per_hit_percent", 4, "Buff", "Hunger For Blood");
      add("reduced_physical_dmg_taken_percent", 15, "Buff", "Chain Rip / Boss DR");
    }

    // Helper para juntar fontes de vários sids (usado no hover breakdown de Calcs!)
    function getSources(sids, extraRows = []) {
      const out = [];
      for (const sid of sids) {
        if (sources[sid]) out.push(...sources[sid]);
      }
      for (const er of extraRows) {
        if (er.value) out.push(er);
      }
      return out;
    }

    // 4. Resolver totais
    const allAttr = g("all_attributes_flat");
    const allAttrPct = g("all_attributes_percent");
    const totalStr = Math.round((g("strength_flat") + allAttr + g("strength_based_on_level_flat") * charLvl) * (1 + (g("strength_increase_percent") + g("strength_percent") + allAttrPct) / 100));
    const totalDex = Math.round((g("dexterity_flat") + allAttr + g("dexterity_based_on_level_flat") * charLvl) * (1 + (g("dexterity_increase_percent") + allAttrPct) / 100));
    const totalInt = Math.round((g("intelligence_flat") + allAttr + g("intelligence_based_on_level_flat") * charLvl) * (1 + (g("intelligence_increase_percent") + allAttrPct) / 100));
    const totalVit = Math.round((g("vitality_flat") + allAttr + g("vitality_based_on_level_flat") * charLvl) * (1 + (g("vitality_percent") + allAttrPct) / 100));
    const totalEnergy = Math.round((g("energy_flat") + allAttr + g("energy_based_on_level_flat") * charLvl) * (1 + allAttrPct / 100));

    const defBase = g("defense_base") + g("armor_flat") + (g("defense_based_on_level_flat") + g("armor_based_on_level_flat")) * charLvl;
    const defPct = g("enhanced_defense_percent") + g("defense_percent") + g("armor_increase_percent") + g("enhanced_defense_based_on_level_percent") * charLvl;
    const totalArmor = Math.round(defBase * (1 + defPct / 100));
    const totalAR = Math.round((g("attack_rating_flat") + g("attack_rating_based_on_level_flat") * charLvl + totalDex * 5) * (1 + g("attack_rating_percent") / 100));

    const baseCap = inc.resCap + g("max_all_resist_percent");
    const allR = g("all_resist_percent") + g("all_resists_percent");
    const clampR = (val, capBonus) => Math.max(-75, Math.min(baseCap + capBonus, Math.round(val + allR + diffPenalty)));

    const effArcane = clampR(g("arcane_resist_percent"), g("max_arcane_resist_percent"));
    const effFire   = clampR(g("fire_resist_percent"), g("max_fire_resist_percent"));
    const effCold   = clampR(g("cold_resist_percent"), g("max_cold_resist_percent"));
    const effLight  = clampR(g("lightning_resist_percent"), g("max_lightning_resist_percent"));
    const effPoison = clampR(g("poison_resist_percent"), g("max_poison_resist_percent"));
    const avgEffRes = Math.round((effArcane + effFire + effCold + effLight + effPoison) / 5);

    const allSkills = g("all_skills_flat") + g("all_skills_flat_class");
    const physSkills = g("physical_skills_flat") + g("melee_skills_flat");
    const ed = Math.round(g("enhanced_dmg_percent") + g("enhanced_dmg_based_on_level_percent") * charLvl + g("physical_dmg_percent") + g("physical_skill_dmg_percent"));
    const attackDmgPct = Math.round(g("attack_dmg_percent") + totalVit * (g("vitality_converted_to_attack_dmg_percent") / 100));
    const ias = Math.round(g("attack_speed_percent"));
    const totalIas = Math.round(g("total_attack_speed_percent"));
    const fcr = Math.round(g("faster_cast_rate_percent") + g("total_faster_cast_rate_percent"));
    const moveSpeed = Math.round(g("movement_speed_percent") + fcr * (g("faster_cast_rate_percent_converted_to_movement_speed_percent") / 100));
    const crit = Math.round(g("critical_strike_chance_percent") + g("crit_chance_percent"));
    const critDmg = Math.round(g("critical_strike_dmg_percent") + g("crit_dmg_percent"));
    const deadlyChance = Math.round(g("deadly_blow_chance_percent"));
    const deadlyDmg = 35 + Math.round(g("deadly_blow_dmg_percent"));
    const crushing = Math.round(g("crushing_blow_chance_percent"));
    const ignoreDef = Math.round(g("target_defense_ignored_percent"));
    const lifeSteal = Math.round((g("life_stolen_per_hit_percent") + g("life_steal_percent")) * 10) / 10;
    const manaSteal = Math.round((g("mana_stolen_per_hit_percent") + g("mana_steal_percent")) * 10) / 10;

    const weaponAvg = g("attack_dmg_base") + (g("min_weapon_damage_flat") + g("max_weapon_damage_flat")) / 2 + g("attack_dmg_based_on_level_flat") * charLvl;
    const flatPhys = g("additive_physical_dmg_flat") + g("physical_dmg_flat");
    const aps = Math.max(0.4, g("attacks_per_second_base") * (1 + Math.max(-50, ias + totalIas) / 100));
    const estDps = Math.round(
      (weaponAvg + flatPhys) *
      (1 + (ed + attackDmgPct) / 100) *
      (1 + totalStr * 0.008) *
      (1 + (allSkills + physSkills) * 0.085) *
      (1 + Math.min(1, crit / 100) * (Math.max(100, critDmg) / 100 - 1)) *
      (1 + Math.min(1, deadlyChance / 100) * (deadlyDmg / 100)) *
      (crushing >= 5 ? 1.25 : 1 + crushing * 0.045) *
      (1 + Math.min(100, ignoreDef) * 0.0035) *
      aps * 12
    );

    const hp = Math.round((g("life_flat") + g("life_based_on_level_flat") * charLvl + totalVit * 18) * (1 + g("life_percent") / 100));
    const mana = Math.round((g("mana_flat") + g("mana_based_on_level_flat") * charLvl + totalEnergy * 6) * (1 + g("mana_percent") / 100));
    const dr = Math.round(g("reduced_physical_dmg_taken_percent") + g("reduced_all_dmg_taken_percent") + g("dmg_reduction_percent"));
    const magicDr = Math.round(g("reduced_magic_dmg_taken_percent") + g("reduced_all_dmg_taken_percent"));
    const armorMit = Math.min(0.75, totalArmor / (totalArmor + 3500));
    const drMit = Math.min(0.75, Math.max(0, dr) / 100);
    const physFactor = 1 / Math.max(0.18, (1 - armorMit) * (1 - drMit));
    const elemFactor = 1 / Math.max(0.2, (1 - avgEffRes / 100) * (1 - Math.min(0.75, magicDr / 100)));
    const estEhp = Math.round(hp * ((physFactor + elemFactor) / 2));

    return {
      raw, sources, getSources, diffPenalty, charLvl, incPts: inc.points, resCap: baseCap,
      totalStr, totalDex, totalInt, totalVit, totalEnergy, totalArmor, totalAR,
      armorMitPct: Math.round(armorMit * 100),
      aps: Number(aps.toFixed(2)),
      allSkills, physSkills, ed, attackDmgPct, ias, fcr, cdr: Math.round(g("cooldown_recovery_percent")),
      moveSpeed, crit, critDmg, deadlyChance, deadlyDmg, crushing, ignoreDef,
      lifeSteal, manaSteal, dr, magicDr,
      fhr: Math.round(g("faster_hit_recovery_percent")),
      block: Math.round(g("block_chance_base") + g("block_chance_percent")),
      mf: Math.round(g("magic_find_percent") + g("magic_find_based_on_level_percent") * charLvl),
      gf: Math.round(g("extra_gold_from_kills_percent") + g("gold_find_percent")),
      effArcane, effFire, effCold, effLight, effPoison, avgEffRes,
      hp, mana, estDps, estEhp
    };
  }

  return { compute };
})();
