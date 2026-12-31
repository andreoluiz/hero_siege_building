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

test("15. Real Satanic Crystal stars apply exact rolled modifiers without legacy +10% inflation", () => {
  const stStr = { sid: "strength_flat", min1: 100, max1: 200 };
  assert.strictEqual(Engine.applyStarScaling(stStr, 150, 5, "satanic"), 150, "Legacy +10% star scaling must be disabled");
  const rNoStar = Engine.compute({ ...baseArgs, mainSkillInfo: null });
  const rWithStar = Engine.compute({
    ...baseArgs,
    mainSkillInfo: null,
    getStarModsFn: (_, key) => key === "slot:weapon"
      ? [{ modId: "sc_phys_sk", value: 3 }, { modId: "sc_all_res", value: 20 }, { modId: "sc_tinkered_socket", value: 1 }]
      : []
  });
  assert.strictEqual(rWithStar.physSkills - rNoStar.physSkills, 3, "Satanic Crystal +3 Physical Skills must apply");
  assert.strictEqual(rWithStar.effFire - rNoStar.effFire, 20, "Satanic Crystal +20 All Res must apply");
  const physSkillSrc = (rWithStar.sources?.physical_skills_flat || []).find(x => x.source === "Satanic Crystal");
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

test("18. All based_on_level modifiers cap scaling at level 100 (Lv 250 === Lv 100)", () => {
  const lvlItem = [{
    overrideKey: "slot:weapon",
    item: {
      name: "Level Scaler",
      rarity: "satanic",
      st: [
        { sid: "strength_based_on_level_flat", min1: 0.35, max1: 0.35 },
        { sid: "life_based_on_level_flat", min1: 5, max1: 5 },
        { sid: "enhanced_dmg_based_on_level_percent", min1: 2, max1: 2 },
        { sid: "attack_dmg_based_on_level_flat", min1: 1.5, max1: 1.5 },
        { sid: "magic_find_based_on_level_percent", min1: 0.5, max1: 0.5 }
      ]
    }
  }];
  const r50 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 50, mainSkillInfo: null });
  const r100 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 100, mainSkillInfo: null });
  const r250 = Engine.compute({ ...baseArgs, equipped: lvlItem, characterLevel: 250, mainSkillInfo: null });
  assert.ok(r100.totalStr > r50.totalStr, "Should scale up from Lv 50 to Lv 100");
  assert.strictEqual(r250.totalStr, r100.totalStr, "Strength based on level must cap at Lv 100");
  assert.strictEqual(r250.hp, r100.hp, "Life based on level must cap at Lv 100");
  assert.strictEqual(r250.ed, r100.ed, "ED based on level must cap at Lv 100");
  assert.strictEqual(r250.mf, r100.mf, "MF based on level must cap at Lv 100");
  assert.strictEqual(r250.avgHit, r100.avgHit, "Attack damage based on level must cap at Lv 100");
  assert.strictEqual(r250.levelScaleLvl, 100);
});

console.log(`\nCompleted: ${passed} tests passed.`);
