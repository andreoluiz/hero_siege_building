window.SkillScaling = (() => {
  const normalize = value => (value || "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
  const byClassAndName = new Map();
  if (typeof SKILLS_META_BY_ID !== "undefined") {
    for (const skill of Object.values(SKILLS_META_BY_ID)) {
      const key = `${normalize(skill.source)}:${normalize(skill.display)}`;
      byClassAndName.set(key, byClassAndName.has(key) ? null : skill);
    }
  }

  function metadata(node, className) {
    if (!node) return null;
    const byId = typeof SKILLS_META_BY_ID !== "undefined" ? SKILLS_META_BY_ID[node.key] : null;
    return byId
      || byClassAndName.get(`${normalize(className)}:${normalize(node.n)}`)
      || null;
  }

  function effectValue(effect, level) {
    if (!effect || !Number.isFinite(effect.startingValue)) return null;
    const perLevel = effect.perLevelValue ?? 0;
    return Number.isFinite(perLevel) ? effect.startingValue + perLevel * level : null;
  }

  function detectCoverage(meta) {
    const tags = (meta?.tags || []).map(t => String(t).toLowerCase());
    const effText = (meta?.effects || []).map(e => String(e.desc || "").toLowerCase()).join(" | ");
    const hasDot = tags.some(t => /dot|bleed|burn|poison|damage over time/.test(t))
      || /per second|over time|bleed damage|burn damage|poison damage|damage per tick/.test(effText);
    const hasSummon = tags.some(t => /summon|minion|sentry|turret|totem|guardian/.test(t))
      || /summon|sentry|guardian|minion/.test(effText);
    const hasProc = tags.some(t => /proc|trigger/.test(t))
      || /chance to|on hit|when attacking|when struck|triggers/.test(effText);
    let projectilesEmitted = null;
    for (const ef of (meta?.effects || [])) {
      const lbl = String(ef.desc || "").trim().toLowerCase();
      if (/^(projectiles?|arrows?|bolts?|axes?|knives|blades)$/.test(lbl) || /projectiles?$/.test(lbl)) {
        if (Number.isFinite(ef.startingValue) && ef.startingValue > 0) {
          projectilesEmitted = ef;
          break;
        }
      }
    }
    return { hasDot, hasSummon, hasProc, projectilesEmitted };
  }

  function directDamage(meta, level) {
    if (!meta || meta.type !== "active" || meta.tags?.includes("Buff") || !meta.damageType?.length) return null;
    const dmgTypes = meta.damageType.map(d => String(d).toLowerCase());
    const components = [];
    let flatTotal = 0;
    let hasFlat = false;
    let multTotal = 0;
    let hasMult = false;

    for (const effect of (meta.effects || [])) {
      const label = String(effect.desc || "").trim().toLowerCase();
      if (/per second|over time|bleed|burn|poisoned|duration|radius|range|chance|cost|cooldown/.test(label)) continue;
      let matchedType = null;
      for (const type of dmgTypes) {
        const expected = type === "physical" ? "attack damage" : `${type} damage`;
        if (label === expected || (type === "physical" && label === "physical damage") || label === "weapon damage") {
          matchedType = type;
          break;
        }
      }
      if (!matchedType) continue;
      const value = effectValue(effect, level);
      if (value === null || value < 0) continue;
      if (effect.mark === "%") {
        multTotal += value;
        hasMult = true;
        components.push({ kind: "multiplier", type: matchedType, value, effect });
      } else {
        flatTotal += value;
        hasFlat = true;
        components.push({ kind: "flat", type: matchedType, value, effect });
      }
    }

    const primaryType = dmgTypes[0];
    if (!hasFlat && !(primaryType === "physical" && hasMult)) return null;
    return {
      flat: hasFlat ? { value: flatTotal, effect: components.find(c => c.kind === "flat").effect } : null,
      multiplier: hasMult ? { value: multTotal, effect: components.find(c => c.kind === "multiplier").effect } : null,
      components
    };
  }

  function dotDamage(meta, level) {
    if (!meta || meta.type !== "active" || meta.tags?.includes("Buff")) return null;
    const components = [];
    let flatDps = 0;
    let pctMult = 0;
    let dotType = null;
    for (const effect of (meta.effects || [])) {
      const label = String(effect.desc || "").trim().toLowerCase();
      const isDot = /bleed(?:ing)?\s*damage|burn(?:ing)?\s*damage|poisoned\s*damage|frostbit(?:e|ten)\s*damage|shadowburn(?:ing|ed)?\s*damage|damage\s+per\s+second|damage\s+over\s+time|damage\s+per\s+tick/.test(label);
      if (!isDot || /chance|duration|radius|range|reduced|resist/.test(label)) continue;
      const val = effectValue(effect, level);
      if (val === null || val <= 0) continue;
      if (!dotType) {
        if (label.includes("bleed")) dotType = "bleed";
        else if (label.includes("shadowburn")) dotType = "shadowburn";
        else if (label.includes("burn")) dotType = "burning";
        else if (label.includes("poisoned")) dotType = "poison";
        else if (label.includes("frostbit")) dotType = "frostbite";
        else dotType = ((meta.damageType && meta.damageType[0]) || "physical").toLowerCase();
      }
      if (effect.mark === "%") pctMult += val;
      else flatDps += val;
      components.push({ value: val, isPct: effect.mark === "%", effect });
    }
    if (!components.length) return null;
    return { flatDps, pctMult, dotType, components };
  }

  return { metadata, effectValue, directDamage, dotDamage, detectCoverage };
})();
