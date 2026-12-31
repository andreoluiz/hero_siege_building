// ==================== SATANIC CRYSTAL MODIFIERS (ESTRELAS ★) & TIERED GEMS ====================
// Fonte: Hero Siege Helper (/data/crystal) + sprites oficiais extraídos do Hero Siege local.

window.SATANIC_CRYSTAL_MODS = [
  // Tinkered Socket
  { id: "sc_tinkered_socket", cat: "Socket", name: "+1 Socket (Tinkered)", sid: "tinkered_socket", min: 1, max: 1, unit: "" },
  // Attributes
  { id: "sc_str", cat: "Attributes", name: "Strength", sid: "strength_flat", min: 20, max: 40, unit: "" },
  { id: "sc_dex", cat: "Attributes", name: "Dexterity", sid: "dexterity_flat", min: 20, max: 40, unit: "" },
  { id: "sc_int", cat: "Attributes", name: "Intelligence", sid: "intelligence_flat", min: 20, max: 40, unit: "" },
  { id: "sc_ene", cat: "Attributes", name: "Energy", sid: "energy_flat", min: 20, max: 40, unit: "" },
  { id: "sc_vit", cat: "Attributes", name: "Vitality", sid: "vitality_flat", min: 20, max: 40, unit: "" },
  { id: "sc_arm", cat: "Attributes", name: "Armor", sid: "armor_flat", min: 20, max: 40, unit: "" },
  { id: "sc_all_attr", cat: "Attributes", name: "All Attributes", sid: "all_attributes_flat", min: 10, max: 25, unit: "" },
  // Resist / Absorb
  { id: "sc_all_res", cat: "Resist/Absorb", name: "All Resistances", sid: "all_resist_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_fire_res", cat: "Resist/Absorb", name: "Fire Resistance", sid: "fire_resist_percent", min: 50, max: 75, unit: "%" },
  { id: "sc_cold_res", cat: "Resist/Absorb", name: "Cold Resistance", sid: "cold_resist_percent", min: 50, max: 75, unit: "%" },
  { id: "sc_light_res", cat: "Resist/Absorb", name: "Lightning Resistance", sid: "lightning_resist_percent", min: 50, max: 75, unit: "%" },
  { id: "sc_pois_res", cat: "Resist/Absorb", name: "Poison Resistance", sid: "poison_resist_percent", min: 50, max: 75, unit: "%" },
  { id: "sc_arc_res", cat: "Resist/Absorb", name: "Arcane Resistance", sid: "arcane_resist_percent", min: 50, max: 75, unit: "%" },
  // Enemy Resistances (Break)
  { id: "sc_en_fire", cat: "Enemy Resistances", name: "Ignore Enemy Fire Res", sid: "enemy_fire_resist_percent", min: 15, max: 25, unit: "%" },
  { id: "sc_en_cold", cat: "Enemy Resistances", name: "Ignore Enemy Cold Res", sid: "enemy_cold_resist_percent", min: 15, max: 25, unit: "%" },
  { id: "sc_en_light", cat: "Enemy Resistances", name: "Ignore Enemy Lightning Res", sid: "enemy_lightning_resist_percent", min: 15, max: 25, unit: "%" },
  { id: "sc_en_pois", cat: "Enemy Resistances", name: "Ignore Enemy Poison Res", sid: "enemy_poison_resist_percent", min: 15, max: 25, unit: "%" },
  { id: "sc_en_arc", cat: "Enemy Resistances", name: "Ignore Enemy Arcane Res", sid: "enemy_arcane_resist_percent", min: 15, max: 25, unit: "%" },
  // Recovery
  { id: "sc_lak", cat: "Recovery", name: "Life After Kill", sid: "life_after_kill_flat", min: 15, max: 30, unit: "" },
  { id: "sc_mak", cat: "Recovery", name: "Mana After Kill", sid: "mana_after_kill_flat", min: 15, max: 30, unit: "" },
  { id: "sc_lps", cat: "Recovery", name: "Life per Second", sid: "life_per_second_flat", min: 6, max: 12, unit: "" },
  { id: "sc_mps", cat: "Recovery", name: "Mana per Second", sid: "mana_per_second_flat", min: 6, max: 12, unit: "" },
  { id: "sc_ls", cat: "Recovery", name: "Life Stolen per Hit", sid: "life_stolen_per_hit_percent", min: 6, max: 12, unit: "%" },
  { id: "sc_lrep", cat: "Recovery", name: "Replenish Life", sid: "life_replenish_percent", min: 20, max: 50, unit: "%" },
  { id: "sc_mrep", cat: "Recovery", name: "Replenish Mana", sid: "mana_replenish_percent", min: 20, max: 50, unit: "%" },
  // Elemental Damage
  { id: "sc_arc_flat", cat: "Elemental Damage", name: "Flat Arcane Skill Damage", sid: "arcane_skill_dmg_flat", min: 22, max: 50, unit: "" },
  { id: "sc_arc_pct", cat: "Elemental Damage", name: "Arcane Skill Damage", sid: "arcane_skill_dmg_percent", min: 15, max: 40, unit: "%" },
  { id: "sc_arc_sk", cat: "Elemental Damage", name: "Arcane Skills", sid: "arcane_skills_flat", min: 2, max: 4, unit: "" },
  { id: "sc_cold_flat", cat: "Elemental Damage", name: "Flat Cold Skill Damage", sid: "cold_skill_dmg_flat", min: 22, max: 50, unit: "" },
  { id: "sc_cold_pct", cat: "Elemental Damage", name: "Cold Skill Damage", sid: "cold_skill_dmg_percent", min: 15, max: 40, unit: "%" },
  { id: "sc_cold_sk", cat: "Elemental Damage", name: "Cold Skills", sid: "cold_skills_flat", min: 2, max: 4, unit: "" },
  { id: "sc_fire_flat", cat: "Elemental Damage", name: "Flat Fire Skill Damage", sid: "fire_skill_dmg_flat", min: 22, max: 50, unit: "" },
  { id: "sc_fire_pct", cat: "Elemental Damage", name: "Fire Skill Damage", sid: "fire_skill_dmg_percent", min: 15, max: 40, unit: "%" },
  { id: "sc_fire_sk", cat: "Elemental Damage", name: "Fire Skills", sid: "fire_skills_flat", min: 2, max: 4, unit: "" },
  { id: "sc_light_flat", cat: "Elemental Damage", name: "Flat Lightning Skill Damage", sid: "lightning_skill_dmg_flat", min: 22, max: 50, unit: "" },
  { id: "sc_light_pct", cat: "Elemental Damage", name: "Lightning Skill Damage", sid: "lightning_skill_dmg_percent", min: 15, max: 40, unit: "%" },
  { id: "sc_light_sk", cat: "Elemental Damage", name: "Lightning Skills", sid: "lightning_skills_flat", min: 2, max: 4, unit: "" },
  { id: "sc_pois_flat", cat: "Elemental Damage", name: "Flat Poison Skill Damage", sid: "poison_skill_dmg_flat", min: 22, max: 50, unit: "" },
  { id: "sc_pois_pct", cat: "Elemental Damage", name: "Poison Skill Damage", sid: "poison_skill_dmg_percent", min: 15, max: 40, unit: "%" },
  { id: "sc_pois_sk", cat: "Elemental Damage", name: "Poison Skills", sid: "poison_skills_flat", min: 2, max: 4, unit: "" },
  // Based on Level
  { id: "sc_life_lvl", cat: "Based on Level", name: "Life (Based on Level)", sid: "life_based_on_level_flat", min: 4, max: 8, unit: "/lv" },
  { id: "sc_mana_lvl", cat: "Based on Level", name: "Mana (Based on Level)", sid: "mana_based_on_level_flat", min: 4, max: 8, unit: "/lv" },
  { id: "sc_ar_lvl", cat: "Based on Level", name: "Attack Rating (Based on Level)", sid: "attack_rating_based_on_level_flat", min: 3, max: 5, unit: "/lv" },
  // Extra Damage
  { id: "sc_vs_stun", cat: "Extra Damage", name: "Extra Dmg to Stunned", sid: "extra_dmg_to_stunned_percent", min: 8, max: 20, unit: "%" },
  { id: "sc_vs_bleed", cat: "Extra Damage", name: "Extra Dmg to Bleeding", sid: "extra_dmg_to_bleeding_percent", min: 8, max: 20, unit: "%" },
  // Physical Modifiers
  { id: "sc_atk_dmg", cat: "Physical", name: "Attack Damage", sid: "attack_dmg_percent", min: 15, max: 50, unit: "%" },
  { id: "sc_ar_pct", cat: "Physical", name: "Increased Attack Rating", sid: "attack_rating_percent", min: 15, max: 25, unit: "%" },
  { id: "sc_flat_phys", cat: "Physical", name: "Flat Physical Damage", sid: "additive_physical_dmg_flat", min: 18, max: 38, unit: "" },
  { id: "sc_ow", cat: "Physical", name: "Open Wounds Chance", sid: "open_wound_chance_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_cb", cat: "Physical", name: "Crushing Blow Chance", sid: "crushing_blow_chance_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_db", cat: "Physical", name: "Deadly Blow Chance", sid: "deadly_blow_chance_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_phys_sk", cat: "Physical", name: "Physical Skills", sid: "physical_skills_flat", min: 1, max: 3, unit: "" },
  // Speed
  { id: "sc_ias", cat: "Speed", name: "Increased Attack Speed", sid: "attack_speed_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_fcr", cat: "Speed", name: "Faster Cast Rate", sid: "faster_cast_rate_percent", min: 10, max: 20, unit: "%" },
  { id: "sc_ms", cat: "Speed", name: "Increased Movement Speed", sid: "movement_speed_percent", min: 10, max: 20, unit: "%" },
  // Critical & Cooldown
  { id: "sc_cdr", cat: "Critical & Cooldown", name: "Skill Haste", sid: "cooldown_recovery_percent", min: 6, max: 15, unit: "%" },
  { id: "sc_crit", cat: "Critical & Cooldown", name: "Critical Strike Chance", sid: "critical_strike_chance_percent", min: 4, max: 10, unit: "%" },
  { id: "sc_crit_dmg", cat: "Critical & Cooldown", name: "Critical Strike Damage", sid: "critical_strike_dmg_percent", min: 10, max: 30, unit: "%" },
  // Defensive
  { id: "sc_mdr", cat: "Defensive", name: "Magic Damage Taken Reduced", sid: "reduced_magic_dmg_taken_percent", min: 3, max: 6, unit: "%" },
  { id: "sc_pdr", cat: "Defensive", name: "Physical Damage Taken Reduced", sid: "reduced_physical_dmg_taken_percent", min: 3, max: 6, unit: "%" },
  { id: "sc_flat_dr", cat: "Defensive", name: "Damage Taken Reduced (Flat)", sid: "reduced_dmg_taken_flat", min: 50, max: 100, unit: "" },
  { id: "sc_def_pct", cat: "Defensive", name: "Increased Defense", sid: "enhanced_defense_percent", min: 10, max: 20, unit: "%" }
];

window.SATANIC_CRYSTAL_BY_ID = Object.fromEntries(window.SATANIC_CRYSTAL_MODS.map(m => [m.id, m]));

// 35 Gemas oficiais em 5 Tiers (Chipped T1 -> Flawed T2 -> Normal T3 -> Flawless T4 -> Perfect T5)
window.TIERED_GEMS_DB = (function () {
  const TIERS = [
    { tier: 1, prefix: "Chipped", mult: 0.35 },
    { tier: 2, prefix: "Flawed", mult: 0.55 },
    { tier: 3, prefix: "", mult: 0.75 },
    { tier: 4, prefix: "Flawless", mult: 0.90 },
    { tier: 5, prefix: "Perfect", mult: 1.0 }
  ];
  const FAMILIES = [
    { key: "ruby", name: "Ruby", baseStats: { strength_flat: 25, enhanced_dmg_percent: 35, fire_resist_percent: 20 } },
    { key: "emerald", name: "Emerald", baseStats: { dexterity_flat: 25, attack_speed_percent: 8, critical_strike_chance_percent: 5 } },
    { key: "sapphire", name: "Sapphire", baseStats: { intelligence_flat: 25, faster_cast_rate_percent: 10, cold_resist_percent: 20 } },
    { key: "diamond", name: "Diamond", baseStats: { all_resist_percent: 15, attack_rating_flat: 150 } },
    { key: "amethyst", name: "Amethyst", baseStats: { vitality_flat: 25, life_flat: 250, arcane_resist_percent: 20 } },
    { key: "topaz", name: "Topaz", baseStats: { magic_find_percent: 25, critical_strike_dmg_percent: 15, lightning_resist_percent: 20 } },
    { key: "skull", name: "Skull", baseStats: { life_stolen_per_hit_percent: 4, mana_stolen_per_hit_percent: 2, life_per_second_flat: 12 } }
  ];
  const out = [];
  for (const fam of FAMILIES) {
    for (const t of TIERS) {
      const fullName = t.prefix ? `${t.prefix} ${fam.name}` : fam.name;
      const sprite = t.prefix ? `${t.prefix}_${fam.name}_spr` : `${fam.name}_spr`;
      const id = `gem_t${t.tier}_${fam.key}`;
      const stats = {};
      const parts = [];
      for (const [sid, val] of Object.entries(fam.baseStats)) {
        const sv = Math.max(1, Math.round(val * t.mult));
        stats[sid] = sv;
        const short = sid.replace(/_percent$/, "%").replace(/_flat$/, "").replace(/_/g, " ");
        parts.push(`+${sv}${short.endsWith("%") ? "%" : ""} ${short.replace(/%$/, "")}`);
      }
      out.push({
        id,
        name: fullName,
        kind: "gem",
        tier: t.tier,
        tierLabel: t.prefix || "Normal",
        sprite,
        stats,
        label: `${fullName} (${parts.join(", ")})`
      });
    }
  }
  return out;
})();
