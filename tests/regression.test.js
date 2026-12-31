// ==================== REGRESSION TESTS — HERO SIEGE BUILDING v1.6.0 ====================
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");

function createSandbox() {
  const storage = new Map();
  const sandbox = {
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    Map,
    Set,
    JSON,
    Date,
    RegExp,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k)
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const loadScript = rel => {
    const code = fs.readFileSync(path.join(root, rel), "utf8");
    vm.runInContext(code, sandbox, { filename: rel });
  };

  loadScript("data/i18n.js");
  loadScript("data/skills_meta_db.js");
  loadScript("data/skill_scaling.js");
  loadScript("data/satanic_crystal_db.js");
  loadScript("data/sockets_db.js");
  loadScript("data/items_atlas.js");
  loadScript("data/calc_engine.js");
  return sandbox;
}

const sb = createSandbox();
const Engine = sb.PoBEngine;
const I18N = sb.HS_I18N;

let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

const physSkillMeta = {
  id: "testPhysSkill",
  display: "Test Slash",
  type: "active",
  damageType: ["Physical"],
  tags: ["Active", "Melee", "Physical"],
  speedScaler: "aps",
  effects: [{ desc: "Attack Damage", startingValue: 200, perLevelValue: 10, mark: "%" }]
};

const elemSkillMeta = {
  id: "testFireSkill",
  display: "Test Fireball",
  type: "active",
  damageType: ["Fire"],
  tags: ["Active", "Spell", "Projectile", "Fire"],
  speedScaler: "fcr",
  effects: [
    { desc: "Fire Damage", startingValue: 500, perLevelValue: 50, mark: "" },
    { desc: "Projectiles", startingValue: 5, perLevelValue: 0, mark: "" }
  ]
};

const unavailableSkillMeta = {
  id: "testBuffSkill",
  display: "Test Aura",
  type: "active",
  damageType: ["Physical"],
  tags: ["Active", "Buff"],
  effects: [{ desc: "Movement Speed", startingValue: 20, perLevelValue: 1, mark: "%" }]
};

const baseArgs = {
  stageId: "gear-5",
  equipped: [{
    overrideKey: "slot:weapon",
    item: {
      name: "Test Axe",
      rarity: "satanic",
      st: [
        { sid: "attack_dmg_base", min1: 100, max1: 100 },
        { sid: "enhanced_dmg_percent", min1: 100, max1: 100 },
        { sid: "critical_strike_chance_percent", min1: 120, max1: 120 },
        { sid: "critical_strike_dmg_percent", min1: 100, max1: 100 }
      ]
    }
  }],
  relics: [],
  diffPenalty: -50,
  config: { enemyType: "boss", enemyArmorBreak: false },
  getRollFn: (_, __, ___, st) => st.min1,
  hasRangeFn: st => st.max1 > st.min1,
  getStarsFn: () => 0,
  getSocketsFn: () => []
};

console.log("Running Hero Siege Building v1.6.0 Regression Tests...");

test("1. Default hitsPerUse resolves to 1 (assumed) and computes direct DPS = avgHit * hits * rate", () => {
  const res = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(res.hitsPerUse, 1);
  assert.strictEqual(res.hitsPerUseSource, "assumed");
  assert.strictEqual(res.dpsAvailable, true);
  assert.ok(res.avgHitBeforeDef > res.avgHit, "Before-defense hit should exceed after-defense hit against Act Boss");
  assert.ok(res.estDps > 0);
});

test("2. Fractional manual hitsPerUse (1.5) scales direct DPS proportionally", () => {
  const r1 = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [], manualHitsPerUse: 1 }
  });
  const r15 = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [], manualHitsPerUse: 1.5 }
  });
  assert.strictEqual(r15.hitsPerUse, 1.5);
  assert.strictEqual(r15.hitsPerUseSource, "manual");
  assert.ok(Math.abs(r15.estDps - Math.round(r1.estDps * 1.5)) <= 2, `Expected ~1.5x DPS, got ${r15.estDps} vs ${r1.estDps}`);
});

test("3. Explicit zero hitsPerUse yields exact 0 direct DPS (no floor of 1)", () => {
  const r0 = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [], manualHitsPerUse: 0 }
  });
  assert.strictEqual(r0.hitsPerUse, 0);
  assert.strictEqual(r0.hitsPerUseSource, "manual");
  assert.strictEqual(r0.estDps, 0);
});

test("4. Unavailable direct damage skill preserves dpsAvailable = false", () => {
  const r = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testBuffSkill", name: "Test Aura", baseLvl: 10, meta: unavailableSkillMeta, synergies: [] }
  });
  assert.strictEqual(r.dpsAvailable, false);
  assert.strictEqual(r.skillDamageKnown, false);
});

test("5. Projectiles emitted is informational and does NOT auto-multiply single-target hits", () => {
  const r = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 10, meta: elemSkillMeta, synergies: [] }
  });
  assert.strictEqual(r.projectilesEmitted, 5);
  assert.strictEqual(r.hitsPerUse, 1);
  assert.strictEqual(r.hitsPerUseSource, "assumed");
});

test("6. S10 Critical Strike rule: 95% cap on Physical skills and ineligible on non-Physical skills", () => {
  const phys = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(phys.critEligible, true);
  assert.strictEqual(phys.effCritChance, 95, "Physical crit must be capped at 95%");
  assert.ok(phys.rawCrit > 95);

  const fire = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 10, meta: elemSkillMeta, synergies: [] }
  });
  assert.strictEqual(fire.critEligible, false, "Fire spell without Physical tag should not use standard attack crit");
  assert.strictEqual(fire.effCritChance, 0);
});

test("7. Target defense override per element alters elemental hit damage accurately", () => {
  const r0 = Engine.compute({
    ...baseArgs,
    config: { enemyType: "boss", enemyOverrides: { fire: 0 } },
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 10, meta: elemSkillMeta, synergies: [] }
  });
  const r50 = Engine.compute({
    ...baseArgs,
    config: { enemyType: "boss", enemyOverrides: { fire: 50 } },
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 10, meta: elemSkillMeta, synergies: [] }
  });
  assert.strictEqual(r0.effTargetMitPct, 0);
  assert.strictEqual(r50.effTargetMitPct, 50);
  assert.ok(Math.abs(r50.avgHit - Math.round(r0.avgHit * 0.5)) <= 1, "50% fire res should halve fire hit damage");
});

test("8. Multi-slot batch overrideSwaps computes combined interaction (not isolated sum)", () => {
  const base = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  const batch = Engine.compute({
    ...baseArgs,
    overrideSwaps: {
      "slot:ring1": { item: { name: "Ring A", rarity: "satanic", st: [{ sid: "fire_resist_percent", min1: 60, max1: 60 }] }, rolls: {}, stars: 0 },
      "slot:ring2": { item: { name: "Ring B", rarity: "satanic", st: [{ sid: "fire_resist_percent", min1: 60, max1: 60 }] }, rolls: {}, stars: 0 }
    },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(base.effFire, -50);
  assert.strictEqual(batch.effFire, 70, "-50 + 60 + 60 = 70% Fire Res combined");
});

test("9. Preferences (theme and language) persist in localStorage and translate keys", () => {
  I18N.setTheme("light");
  I18N.setLang("en");
  assert.strictEqual(I18N.getTheme(), "light");
  assert.strictEqual(I18N.getLang(), "en");
  assert.strictEqual(I18N.t("items.addToBuild"), "Add to Build");
  assert.strictEqual(I18N.t("side.dpsUnavailable"), "Unavailable");
  I18N.setLang("pt-BR");
  assert.strictEqual(I18N.t("side.dpsUnavailable"), "Indisponível");
});

test("10. documentedHitsPerUse precedence: manual > documented > assumed (1)", () => {
  const docMeta = { ...physSkillMeta, documentedHitsPerUse: 2 };
  const rDoc = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: docMeta, synergies: [] }
  });
  assert.strictEqual(rDoc.hitsPerUse, 2);
  assert.strictEqual(rDoc.hitsPerUseSource, "documented");

  const rMan = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: docMeta, synergies: [], manualHitsPerUse: 3 }
  });
  assert.strictEqual(rMan.hitsPerUse, 3);
  assert.strictEqual(rMan.hitsPerUseSource, "manual");
});

test("11. projectilesEmitted scales with skillEffLvl (not hardcoded Lv 1)", () => {
  const scalingProjMeta = {
    ...elemSkillMeta,
    effects: [
      { desc: "Fire Damage", startingValue: 500, perLevelValue: 50, mark: "" },
      { desc: "Projectiles", startingValue: 1, perLevelValue: 0.5, mark: "" }
    ]
  };
  const r = Engine.compute({
    ...baseArgs,
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 10, meta: scalingProjMeta, synergies: [] }
  });
  assert.strictEqual(r.projectilesEmitted, 6, "1 + 0.5 * 10 = 6 projectiles at Lv 10");
});

test("12. Enhanced Damage applies to base weapon damage before Flat Physical", () => {
  const baseNoFlat = Engine.compute({
    ...baseArgs,
    equipped: [{
      overrideKey: "slot:weapon",
      item: {
        name: "ED Weapon",
        rarity: "satanic",
        st: [
          { sid: "attack_dmg_base", min1: 100, max1: 100 },
          { sid: "enhanced_dmg_percent", min1: 200, max1: 200 }
        ]
      }
    }],
    config: { enemyType: "normal", enemyOverrides: { physMitPct: 0 }, enemyArmorBreak: false },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  const withFlat = Engine.compute({
    ...baseArgs,
    equipped: [{
      overrideKey: "slot:weapon",
      item: {
        name: "ED Weapon",
        rarity: "satanic",
        st: [
          { sid: "attack_dmg_base", min1: 100, max1: 100 },
          { sid: "enhanced_dmg_percent", min1: 200, max1: 200 },
          { sid: "additive_physical_dmg_flat", min1: 100, max1: 100 }
        ]
      }
    }],
    config: { enemyType: "normal", enemyOverrides: { physMitPct: 0 }, enemyArmorBreak: false },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  // weaponAvg = 145; with 200% ED => 435; adding 100 flat => 535 (ratio 535/435 ≈ 1.23, NOT 3x)
  const ratio = withFlat.avgHitBeforeDef / baseNoFlat.avgHitBeforeDef;
  assert.ok(ratio > 1.18 && ratio < 1.28, `Expected flat phys added after ED (~1.23x), got ${ratio}`);
});

test("13. Crushing Blow stacks (0..5 x 10% Armor Break) reduce effective physical mitigation", () => {
  const cbItem = [{
    overrideKey: "slot:weapon",
    item: {
      name: "CB Mace",
      rarity: "satanic",
      st: [
        { sid: "attack_dmg_base", min1: 100, max1: 100 },
        { sid: "crushing_blow_chance_percent", min1: 40, max1: 40 }
      ]
    }
  }];
  const s0 = Engine.compute({
    ...baseArgs, equipped: cbItem,
    config: { enemyType: "uber", enemyArmorBreak: true, crushingBlowStacks: 0 },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  const s5 = Engine.compute({
    ...baseArgs, equipped: cbItem,
    config: { enemyType: "uber", enemyArmorBreak: true, crushingBlowStacks: 5 },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 10, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(s0.effTargetMitPct, 40);
  assert.strictEqual(s5.effTargetMitPct, 20, "5 stacks = 50% Armor Break => 40% * 0.5 = 20% effective phys mitigation");
  assert.ok(s5.avgHit > s0.avgHit);
});

test("14. eHP breakdown by damage type and preset isEstimate + physMitPct override", () => {
  const rPreset = Engine.compute({
    ...baseArgs,
    config: { enemyType: "boss", enemyArmorBreak: false },
    mainSkillInfo: null // Basic Attack
  });
  assert.strictEqual(rPreset.targetDef.isEstimate, true);
  assert.strictEqual(rPreset.targetDef.isCustom, false);
  assert.strictEqual(rPreset.critEligible, true, "Basic Attack must be eligible for Critical Strike");
  assert.ok(rPreset.ehpByType.physical > 0 && rPreset.ehpByType.fire > 0 && rPreset.ehpByType.arcane > 0);

  const rCustom = Engine.compute({
    ...baseArgs,
    config: { enemyType: "boss", enemyOverrides: { physMitPct: 60 }, enemyArmorBreak: false },
    mainSkillInfo: null
  });
  assert.strictEqual(rCustom.targetDef.isCustom, true);
  assert.strictEqual(rCustom.effTargetMitPct, 60);
  assert.ok(rCustom.avgHit < rPreset.avgHit);
});

test("15. Separated Item Stars (0-5★ = +3%/★ in-game S10, floor) and Satanic Crystal modifiers work independently", () => {
  const stEd = { sid: "enhanced_dmg_percent", min1: 900, max1: 950 };
  const stExp = { sid: "explosion_damage_percent", min1: 75, max1: 150 };
  const stBase = { sid: "attack_dmg_base", min1: 130, max1: 140 };
  const stCrit = { sid: "critical_strike_chance_percent", min1: 50, max1: 50 };
  const stSk = { sid: "all_skills_flat", min1: 3, max1: 5 };
  assert.strictEqual(Engine.applyStarScaling(stEd, 900, 5, "heroic"), 1035, "Eternity 5★ ED min: floor(900 * 1.15) = 1035");
  assert.strictEqual(Engine.applyStarScaling(stEd, 950, 5, "heroic"), 1092, "Eternity 5★ ED max: floor(950 * 1.15) = 1092");
  assert.strictEqual(Engine.applyStarScaling(stExp, 75, 5, "heroic"), 86, "Eternity 5★ Explosion min: floor(75 * 1.15) = 86");
  assert.strictEqual(Engine.applyStarScaling(stExp, 150, 5, "heroic"), 172, "Eternity 5★ Explosion max: floor(150 * 1.15) = 172");
  assert.strictEqual(Engine.applyStarScaling(stBase, 135, 5, "heroic"), 135, "attack_dmg_base must NOT scale with stars");
  assert.strictEqual(Engine.applyStarScaling(stCrit, 50, 5, "heroic"), 50, "crit chance must NOT scale with stars");
  assert.strictEqual(Engine.applyStarScaling(stSk, 4, 5, "satanic"), 4, "+All Skills must NOT scale with stars");
  assert.strictEqual(Engine.applyStarScaling(stEd, 900, 5, "runeword"), 900, "Runewords must NOT scale with stars");
  const rNoStar = Engine.compute({ ...baseArgs, mainSkillInfo: null });
  const rWithBoth = Engine.compute({
    ...baseArgs,
    mainSkillInfo: null,
    getStarsFn: (_, key) => key === "slot:weapon" ? 5 : 0,
    getStarModsFn: (_, key) => key === "slot:weapon"
      ? [{ modId: "sc_phys_sk", value: 3 }, { modId: "sc_all_res", value: 20 }, { modId: "sc_tinkered_socket", value: 1 }]
      : []
  });
  assert.ok(rWithBoth.ed > rNoStar.ed, "5★ must scale Enhanced Damage (+15%)");
  assert.strictEqual(rWithBoth.physSkills - rNoStar.physSkills, 3, "Satanic Crystal +3 Physical Skills must apply");
  assert.strictEqual(rWithBoth.effFire - rNoStar.effFire, 20, "Satanic Crystal +20 All Res must apply");
  const physSkillSrc = (rWithBoth.sources?.physical_skills_flat || []).find(x => x.source === "Satanic Crystal");
  assert.ok(physSkillSrc && physSkillSrc.value === 3, "Must record Satanic Crystal as breakdown source");
});

test("16. Incarnation Tree socketed gems/runes/crystals apply stats as Incarnation Socket", () => {
  const rBase = Engine.compute({ ...baseArgs, mainSkillInfo: null });
  const rSock = Engine.compute({
    ...baseArgs,
    mainSkillInfo: null,
    treeSockets: { "node_jewel_1": "gem_t5_ruby", "node_jewel_2": "gem_t5_diamond" }
  });
  assert.strictEqual(rSock.totalStr - rBase.totalStr, 25, "Perfect Ruby in Incarnation socket must add +25 Strength");
  assert.strictEqual(rSock.effFire - rBase.effFire, 35, "Perfect Ruby (+20% Fire) + Perfect Diamond (+15% All) must add +35% Fire Res");
  const strSrc = (rSock.sources?.strength_flat || []).find(x => x.source === "Incarnation Socket");
  assert.ok(strSrc && strSrc.value === 25, "Must record Incarnation Socket as breakdown source");
});

test("17. Tiered Gems (35 across T1-T5), Satanic Crystal DB (62 mods), and all 37 Rune sprites resolve in ITEMS_ATLAS", () => {
  assert.strictEqual(sb.TIERED_GEMS_DB.length, 35, "Expected 35 tiered gems (5 tiers x 7 families)");
  assert.ok(sb.SATANIC_CRYSTAL_MODS.length >= 60, "Expected >= 60 Satanic Crystal modifiers");
  assert.ok(sb.SATANIC_CRYSTAL_BY_ID["sc_tinkered_socket"], "Expected Tinkered Socket star modifier");
  assert.ok(sb.SOCKET_GEMS["gem_t1_ruby"] && sb.SOCKET_GEMS["gem_t5_skull"], "Expected tiered gems registered in SOCKET_GEMS");
  assert.strictEqual(sb.SOCKET_GEMS["crystal_add_socket"], undefined, "No-op crystal_add_socket must not be in SOCKET_GEMS");
  const missingSprites = Object.values(sb.SOCKET_GEMS)
    .filter(g => g && g.sprite && !sb.ITEMS_ATLAS[g.sprite])
    .map(g => `${g.id}:${g.sprite}`);
  assert.deepStrictEqual(missingSprites, [], `Missing socket sprites in ITEMS_ATLAS: ${missingSprites.join(", ")}`);
});

test("18. All based_on_level modifiers cap at level 100 and normalize catalog Lv100 totals (no 100x inflation)", () => {
  const lvlItem = [{
    overrideKey: "slot:weapon",
    item: {
      name: "The Light of Dawn",
      rarity: "heroic",
      st: [
        { sid: "strength_based_on_level_flat", min1: 35, max1: 35 },
        { sid: "vitality_based_on_level_flat", min1: 65, max1: 65 },
        { sid: "life_based_on_level_flat", min1: 500, max1: 500 },
        { sid: "enhanced_dmg_based_on_level_percent", min1: 200, max1: 200 },
        { sid: "attack_dmg_based_on_level_flat", min1: 150, max1: 150 },
        { sid: "magic_find_based_on_level_percent", min1: 50, max1: 50 }
      ]
    }
  }];
  const r50 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 50, mainSkillInfo: null });
  const r100 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 100, mainSkillInfo: null });
  const r250 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 250, mainSkillInfo: null });
  assert.strictEqual(r100.totalVit, 65, "Catalog vitality_based_on_level_flat: 65 must yield +65 Vitality at Lv 100 (NOT 6500!)");
  assert.strictEqual(r100.totalStr, 35, "Catalog strength_based_on_level_flat: 35 must yield +35 Strength at Lv 100");
  assert.ok(r100.totalStr > r50.totalStr, "Should scale up from Lv 50 to Lv 100");
  assert.strictEqual(r250.totalStr, r100.totalStr, "Strength based on level must cap at Lv 100");
  assert.strictEqual(r250.hp, r100.hp, "Life based on level must cap at Lv 100");
  assert.strictEqual(r250.ed, r100.ed, "ED based on level must cap at Lv 100");
  assert.strictEqual(r250.mf, r100.mf, "MF based on level must cap at Lv 100");
  assert.strictEqual(r250.avgHit, r100.avgHit, "Attack damage based on level must cap at Lv 100");
  assert.strictEqual(r250.levelScaleLvl, 100);
});

test("19. Extra Damage vs ailments sums additively and multiplies separately (incl. Shadowburn, Stasis, Afflicted)", () => {
  const condItem = [{
    overrideKey: "slot:weapon",
    item: {
      name: "Ailment Executioner",
      rarity: "satanic",
      st: [
        { sid: "attack_dmg_base", min1: 100, max1: 100 },
        { sid: "attack_dmg_percent", min1: 300, max1: 300 },
        { sid: "extra_dmg_to_bleeding_percent", min1: 20, max1: 20 },
        { sid: "extra_dmg_to_stunned_percent", min1: 30, max1: 30 },
        { sid: "extra_dmg_to_stasis_percent", min1: 25, max1: 25 },
        { sid: "extra_dmg_to_monsters_afflicted_with_ailments_percent", min1: 25, max1: 25 }
      ]
    }
  }];
  const base = Engine.compute({
    ...baseArgs, equipped: condItem,
    config: { enemyType: "normal", enemyOverrides: { physMitPct: 0 }, enemyBleeding: false, enemyStunned: false, enemyStasis: false },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  const active = Engine.compute({
    ...baseArgs, equipped: condItem,
    config: { enemyType: "normal", enemyOverrides: { physMitPct: 0 }, enemyBleeding: true, enemyStunned: true, enemyStasis: true },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(base.condBonusPct, 0, "No ailments checked => 0% extra damage");
  assert.strictEqual(active.condBonusPct, 100, "20% Bleed + 30% Stun + 25% Stasis + 25% Afflicted = 100%");
  // Multiplicador separado: 1 + 100% = exato 2.0x mesmo com +300% Attack Damage!
  const ratio = active.avgHitBeforeDef / base.avgHitBeforeDef;
  assert.ok(Math.abs(ratio - 2.0) < 0.01, `Expected separate 2.0x multiplier (not diluted by 300% Attack Dmg), got ${ratio}`);
});

test("20. Wave 1 fixes: proc augments do not inflate player stats, Mystic Insight = spell crit, Dirge relic = flat phys", () => {
  const procAug = { n: "Supershot", p: { t: "OnStrike", c: "33%" }, c: ["Attack Damage"], l: [["1820%"]] };
  const mysticAug = { n: "Mystic Insight", c: ["Critical Strike Chance", "Critical Strike Damage"], l: [["12%", "30%"]] };
  const rBase = Engine.compute({ ...baseArgs, mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 1, meta: elemSkillMeta, synergies: [] } });
  const rProc = Engine.compute({ ...baseArgs, augments: [{ augment: procAug, level: 1 }, { augment: mysticAug, level: 1 }], mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 1, meta: elemSkillMeta, synergies: [] } });
  assert.strictEqual(rProc.attackDmgPct, rBase.attackDmgPct, "Proc augment Supershot must NOT add +1820% permanent Attack Damage");
  assert.strictEqual(rProc.effCritChance - rBase.effCritChance, 12, "Mystic Insight must add +12% Spell Crit Chance");

  const dirge = { name: "Dirge", rarity: "satanic", stats: ["+40 to Flat Physical Damage"] };
  const rRelic = Engine.compute({ ...baseArgs, relics: [dirge], mainSkillInfo: null });
  assert.strictEqual(rRelic.ed, rBase.ed, "Dirge flat physical damage must NOT inflate Enhanced Damage %");
  assert.strictEqual(rRelic.raw.additive_physical_dmg_flat, 40, "Dirge must add +40 additive_physical_dmg_flat");
});

test("21. Wave 1 A1 aliases: deadly_blow_effect, crushing_blow_stacks_flat, extra_lightning_dmg_to_stasis_percent", () => {
  const it = [{
    overrideKey: "slot:weapon",
    item: {
      name: "Sundering Fury",
      rarity: "satanic",
      st: [
        { sid: "attack_dmg_base", min1: 100, max1: 100 },
        { sid: "deadly_blow_effect", min1: 100, max1: 100 },
        { sid: "crushing_blow_chance_percent", min1: 50, max1: 50 },
        { sid: "crushing_blow_stacks_flat", min1: 1, max1: 1 }
      ]
    }
  }];
  const r = Engine.compute({
    ...baseArgs, equipped: it,
    config: { enemyType: "uber", enemyArmorBreak: true, crushingBlowStacks: 6 },
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(r.deadlyDmg, 135, "35 base + 100 deadly_blow_effect = 135%");
  assert.strictEqual(r.cbMaxStacks, 6, "crushing_blow_stacks_flat must raise cbMaxStacks to 6");
  assert.strictEqual(r.effTargetMitPct, 16, "6 stacks = 60% Armor Break on 40% uber phys mit => 16%");

  const lightSkillMeta = { ...elemSkillMeta, id: "testLightSkill", display: "Test Arc", damageType: ["Lightning"], tags: ["Active", "Spell", "Lightning"], effects: [{ desc: "Lightning Damage", startingValue: 500, perLevelValue: 50, mark: "" }] };
  const stasisBoots = [{ overrideKey: "slot:boots", item: { name: "Thunder Roamers", rarity: "satanic", st: [{ sid: "extra_lightning_dmg_to_stasis_percent", min1: 25, max1: 25 }] } }];
  const rStasis = Engine.compute({ ...baseArgs, equipped: stasisBoots, config: { enemyType: "normal", enemyStasis: true }, mainSkillInfo: { id: "testLightSkill", name: "Test Arc", baseLvl: 1, meta: lightSkillMeta, synergies: [] } });
  assert.strictEqual(rStasis.condBonusPct, 25, "extra_lightning_dmg_to_stasis_percent must apply +25% on Lightning skill when enemyStasis is active");
});

test("22. Wave 2: Stat conversions (INT->Fire, ColdRes->Cold, Lucifer damage_from_resist)", () => {
  const convItem = [{
    overrideKey: "slot:helm",
    item: {
      name: "Flame Diviner Crown",
      rarity: "satanic",
      st: [
        { sid: "intelligence_flat", min1: 500, max1: 500 },
        { sid: "intelligence_converted_to_fire_skill_dmg_percent", min1: 10, max1: 10 },
        { sid: "all_resist_percent", min1: 100, max1: 100 },
        { sid: "damage_from_resist", min1: 0.4, max1: 0.4 }
      ]
    }
  }];
  const baseNoConv = Engine.compute({
    ...baseArgs,
    equipped: [{ overrideKey: "slot:helm", item: { name: "Plain", rarity: "satanic", st: [{ sid: "intelligence_flat", min1: 500, max1: 500 }, { sid: "all_resist_percent", min1: 100, max1: 100 }] } }],
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 1, meta: elemSkillMeta, synergies: [] }
  });
  const withConv = Engine.compute({
    ...baseArgs,
    equipped: convItem,
    mainSkillInfo: { id: "testFireSkill", name: "Test Fireball", baseLvl: 1, meta: elemSkillMeta, synergies: [] }
  });
  assert.ok(withConv.avgHitBeforeDef > baseNoConv.avgHitBeforeDef * 1.5, "INT->Fire + damage_from_resist must boost Fireball damage significantly");

  const coldMeta = { ...elemSkillMeta, id: "testCold", display: "Test Ice", damageType: ["Cold"], tags: ["Active", "Spell", "Cold"], effects: [{ desc: "Cold Damage", startingValue: 500, perLevelValue: 50, mark: "" }] };
  const coldItem = [{ overrideKey: "slot:weapon", item: { name: "Peg Leg", rarity: "satanic", st: [{ sid: "cold_resist_percent", min1: 120, max1: 120 }, { sid: "cold_resist_converted_to_cold_skill_dmg_percent", min1: 20, max1: 20 }] } }];
  const rCold = Engine.compute({ ...baseArgs, equipped: coldItem, mainSkillInfo: { id: "testCold", name: "Test Ice", baseLvl: 1, meta: coldMeta, synergies: [] } });
  assert.ok(rCold.convElemByType.cold > 0, "ColdRes->Cold conversion must produce positive convElemByType.cold");
});

test("23. Wave 2: Tag-gated +Skills (melee_skills_flat excluded on Ranged, Area of Effect triggers aoe_skills_flat)", () => {
  const rangedMeta = { ...physSkillMeta, id: "testBow", display: "Test Arrow", tags: ["Active", "Ranged", "Projectile", "Area of Effect", "Physical"] };
  const gear = [{
    overrideKey: "slot:body",
    item: {
      name: "Tag Chest",
      rarity: "satanic",
      st: [
        { sid: "melee_skills_flat", min1: 5, max1: 5 },
        { sid: "ranged_skills_flat", min1: 3, max1: 3 },
        { sid: "projectile_skills_flat", min1: 2, max1: 2 },
        { sid: "aoe_skills_flat", min1: 4, max1: 4 }
      ]
    }
  }];
  const rMelee = Engine.compute({ ...baseArgs, equipped: gear, mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] } });
  const rRanged = Engine.compute({ ...baseArgs, equipped: gear, mainSkillInfo: { id: "testBow", name: "Test Arrow", baseLvl: 1, meta: rangedMeta, synergies: [] } });
  assert.strictEqual(rMelee.skillEffLvl, 6, "Melee skill gets +5 melee_skills_flat (Lv 6)");
  assert.strictEqual(rRanged.skillEffLvl, 10, "Ranged+Projectile+Area of Effect gets +3 +2 +4 (NOT melee_skills_flat) => Lv 10");
});

test("24. Wave 2: Elemental Absorb increases Fire eHP & Double Damage / Multicast multiply DPS", () => {
  const absGear = [{
    overrideKey: "slot:body",
    item: { name: "Fire Absorb Robe", rarity: "satanic", st: [{ sid: "fire_dmg_absorbed_percent", min1: 20, max1: 20 }] }
  }];
  const rBase = Engine.compute({ ...baseArgs, mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] } });
  const rAbs = Engine.compute({ ...baseArgs, equipped: [...baseArgs.equipped, ...absGear], mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] } });
  assert.strictEqual(rAbs.elemAbsorb.fire, 20);
  assert.ok(rAbs.ehpByType.fire > rBase.ehpByType.fire * 1.2, "20% Fire Absorb must boost Fire eHP by 25%");

  const rMult = Engine.compute({
    ...baseArgs,
    augments: [{ augment: { n: "Tinkerer", c: ["Multicast"], l: [["25%"]] }, level: 1 }],
    mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] }
  });
  assert.strictEqual(rMult.multicastChance, 25);
  assert.ok(Math.abs(rMult.estDps / rBase.estDps - 1.25) < 0.02, "25% Multicast must scale DPS by ~1.25x");
});

test("25. Wave 3: DoT/Ailment DPS estimation scales with ailment_damage_percent & poison_tick_frequency_percent", () => {
  const poisonDotMeta = {
    id: "testPlague", display: "Test Plague", type: "active", damageType: ["Poison"],
    tags: ["Active", "Spell", "Poison", "DoT"], speedScaler: "fcr",
    effects: [{ desc: "Poison Damage", startingValue: 200, perLevelValue: 20, mark: "" }, { desc: "Poisoned Damage", startingValue: 1000, perLevelValue: 100, mark: "" }]
  };
  const rBase = Engine.compute({ ...baseArgs, equipped: [], mainSkillInfo: { id: "testPlague", name: "Test Plague", baseLvl: 1, meta: poisonDotMeta, synergies: [] } });
  const rBoosted = Engine.compute({
    ...baseArgs,
    equipped: [{ overrideKey: "slot:weapon", item: { name: "Wormclaw", rarity: "satanic", st: [{ sid: "ailment_damage_percent", min1: 50, max1: 50 }, { sid: "poison_damage_percent", min1: 50, max1: 50 }, { sid: "poison_tick_frequency_percent", min1: 20, max1: 20 }] } }],
    mainSkillInfo: { id: "testPlague", name: "Test Plague", baseLvl: 1, meta: poisonDotMeta, synergies: [] }
  });
  assert.strictEqual(rBase.dotType, "poison");
  // Poisoned Damage Lv1 = 1000 + 100 = 1100; Boss poison res = 35% => 1100 * 0.65 = 715 (direct Poison Damage 220 must NOT be double-counted!)
  assert.strictEqual(rBase.estDotDps, 715, `Direct Poison Damage must not be double-counted into estDotDps (expected 715, got ${rBase.estDotDps})`);
  assert.ok(Math.abs(rBoosted.estDotDps / rBase.estDotDps - 2.4) < 0.05, `Expected 2.0x dmg * 1.2x tick freq = 2.4x DoT DPS, got ${rBoosted.estDotDps / rBase.estDotDps}`);

  const bleedMeta = { id: "testRupture", display: "Test Rupture", type: "active", damageType: ["Physical"], tags: ["Active", "Melee", "Physical"], effects: [{ desc: "Bleeding Damage", startingValue: 500, perLevelValue: 50, mark: "" }] };
  const rBleed = Engine.compute({ ...baseArgs, equipped: [], mainSkillInfo: { id: "testRupture", name: "Test Rupture", baseLvl: 1, meta: bleedMeta, synergies: [] } });
  assert.strictEqual(rBleed.dotType, "bleed", "Bleeding Damage label must be detected as bleed DoT");
  assert.ok(rBleed.estDotDps > 0);
});

test("26. Wave 3: Summon/Sentry DPS multipliers & class-restricted all_skills_flat_class", () => {
  const sentryMeta = {
    id: "testSentry", display: "Test Turret", type: "active", damageType: ["Physical"],
    tags: ["Active", "Sentry", "Physical"], speedScaler: "aps",
    effects: [{ desc: "Attack Damage", startingValue: 150, perLevelValue: 10, mark: "%" }]
  };
  const rBase = Engine.compute({ ...baseArgs, mainSkillInfo: { id: "testSentry", name: "Test Turret", baseLvl: 1, meta: sentryMeta, synergies: [] } });
  const rSentry = Engine.compute({
    ...baseArgs,
    equipped: [...baseArgs.equipped, { overrideKey: "slot:helm", item: { name: "Sentry Helm", rarity: "satanic", st: [{ sid: "sentry_damage_percent", min1: 50, max1: 50 }, { sid: "sentry_amount", min1: 1, max1: 1 }] } }],
    mainSkillInfo: { id: "testSentry", name: "Test Turret", baseLvl: 1, meta: sentryMeta, synergies: [] }
  });
  assert.strictEqual(rSentry.summonDpsMult, 3, "1.5x sentry dmg * 2 sentries = 3.0x");
  assert.ok(Math.abs(rSentry.estDps / rBase.estDps - 3.0) < 0.03);

  const clsGear = [{ overrideKey: "slot:helm", item: { name: "Viking Helm", rarity: "satanic", classReq: "Viking", st: [{ sid: "all_skills_flat_class", min1: 3, max1: 3 }] } }];
  const rMatch = Engine.compute({ ...baseArgs, equipped: clsGear, characterClass: "Viking", mainSkillInfo: null });
  const rMismatch = Engine.compute({ ...baseArgs, equipped: clsGear, characterClass: "Butcher", mainSkillInfo: null });
  assert.strictEqual(rMatch.allSkills, 3, "Matching class must receive +3 all_skills_flat_class");
  assert.strictEqual(rMismatch.allSkills, 0, "Non-matching class must NOT receive class-restricted all_skills_flat_class");
});

test("27. Built-in ITEM_CLASS_REQ_BY_KEY filters class items & Leviathan defenses / Avoidance eHP / Aura Eff", () => {
  const vikingHelm = [{ overrideKey: "slot:helm", item: { k: "helmet_vikings_sacred_helmet", name: "Viking's Sacred Helmet", rarity: "satanic", st: [{ sid: "all_skills_flat_class", min1: 4, max1: 4 }] } }];
  const rVik = Engine.compute({ ...baseArgs, equipped: vikingHelm, characterClass: "Viking", mainSkillInfo: null });
  const rBut = Engine.compute({ ...baseArgs, equipped: vikingHelm, characterClass: "Butcher", mainSkillInfo: null });
  assert.strictEqual(rVik.allSkills, 4, "Viking must get +4 from helmet_vikings_sacred_helmet");
  assert.strictEqual(rBut.allSkills, 0, "Butcher must NOT get +4 from helmet_vikings_sacred_helmet");

  const defBase = Engine.compute({ ...baseArgs, equipped: [{ overrideKey: "slot:body", item: { name: "Plain", rarity: "satanic", st: [{ sid: "all_resist_percent", min1: 120, max1: 120 }] } }], mainSkillInfo: null });
  const defLev = Engine.compute({
    ...baseArgs,
    equipped: [{ overrideKey: "slot:body", item: { name: "Leviathan's Spine", rarity: "satanic", st: [{ sid: "all_resist_percent", min1: 120, max1: 120 }, { sid: "phys_dmg_taken_as_arcane_percent", min1: 25, max1: 25 }, { sid: "suppress_spell_hits", min1: 25, max1: 25 }, { sid: "block_chance_base", min1: 50, max1: 50 }] } }],
    mainSkillInfo: null
  });
  assert.ok(defLev.ehpByType.physical > defBase.ehpByType.physical, "Phys->Arcane shift with capped Arcane Res must raise Physical eHP");
  assert.ok(defLev.ehpByType.fire > defBase.ehpByType.fire, "25% Spell Suppress must raise Elemental eHP");
  assert.ok(defLev.avoidanceEhp > defLev.estEhp * 1.9, "50% Block must ~double Avoidance eHP vs raw estEhp");

  const auraItem = [{ overrideKey: "slot:helm", item: { name: "Celestial Mask", rarity: "satanic", st: [{ sid: "buffing_aura_effectiveness_increased_percent", min1: 100, max1: 100 }] } }];
  const buffs = [
    { name: "Test Aura", source: "Skill", isAura: true, stats: [{ sid: "attack_speed_percent", value: 20 }] },
    { name: "Test Potion", source: "Potion", isAura: false, stats: [{ sid: "movement_speed_percent", value: 15 }] }
  ];
  const rAura = Engine.compute({ ...baseArgs, equipped: auraItem, buffs, mainSkillInfo: null });
  assert.strictEqual(rAura.ias, 40, "100% Aura Effectiveness must double 20% IAS aura to 40%");
  assert.strictEqual(rAura.moveSpeed, 15, "Non-aura buff/potion must NOT be scaled by Aura Effectiveness");
});

test("28. Preview overrideSwap supports Satanic Crystal starMods and sockets simultaneously", () => {
  const base = Engine.compute({ ...baseArgs, mainSkillInfo: null });
  const sim = Engine.compute({
    ...baseArgs,
    mainSkillInfo: null,
    overrideSwap: {
      overrideKey: "slot:weapon",
      item: baseArgs.equipped[0].item,
      starMods: [{ modId: "sc_all_res", value: 20 }],
      sockets: ["gem_t5_ruby"],
      preserveEnhancements: false
    }
  });
  assert.strictEqual(sim.effFire - base.effFire, 40, "+20 All Res star + +20 Fire Res Perfect Ruby = +40 Fire Res");
  assert.strictEqual(sim.totalStr - base.totalStr, 25, "Perfect Ruby in preview swap must add +25 Strength");
});

test("29. skillWeaponBlocked disables direct DPS calculation (returns dpsAvailable=false, estDps=0)", () => {
  const rOk = Engine.compute({ ...baseArgs, mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] } });
  const rBlocked = Engine.compute({ ...baseArgs, skillWeaponBlocked: true, mainSkillInfo: { id: "testPhysSkill", name: "Test Slash", baseLvl: 1, meta: physSkillMeta, synergies: [] } });
  assert.ok(rOk.dpsAvailable && rOk.estDps > 0);
  assert.strictEqual(rBlocked.dpsAvailable, false);
  assert.strictEqual(rBlocked.estDps, 0);
});

console.log(`\nCompleted: ${passed} tests passed.`);
