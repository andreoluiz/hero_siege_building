window.SkillScaling = (() => {
  const normalize = value => (value || "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
  const byClassAndName = new Map();
  for (const skill of Object.values(SKILLS_META_BY_ID)) {
    const key = `${normalize(skill.source)}:${normalize(skill.display)}`;
    byClassAndName.set(key, byClassAndName.has(key) ? null : skill);
  }

  function metadata(node, className) {
    return SKILLS_META_BY_ID[node.key]
      || byClassAndName.get(`${normalize(className)}:${normalize(node.n)}`)
      || null;
  }

  function effectValue(effect, level) {
    if (!Number.isFinite(effect.startingValue)) return null;
    const perLevel = effect.perLevelValue ?? 0;
    return Number.isFinite(perLevel) ? effect.startingValue + perLevel * level : null;
  }

  function directDamage(meta, level) {
    if (meta?.type !== "active" || meta.tags?.includes("Buff") || meta.damageType?.length !== 1) return null;
    const type = meta.damageType[0].toLowerCase();
    const relevant = (meta.effects || []).filter(effect => {
      const label = effect.desc.trim().toLowerCase();
      const expected = type === "physical" ? "attack damage" : `${type} damage`;
      return label === expected || (type === "physical" && label === "physical damage");
    });
    let flat = null;
    let multiplier = null;
    for (const effect of relevant) {
      const value = effectValue(effect, level);
      if (value === null || value < 0) continue;
      if (effect.mark === "%" && multiplier === null) multiplier = { value, effect };
      if (!effect.mark && flat === null) flat = { value, effect };
    }
    return flat || (type === "physical" && multiplier) ? { flat, multiplier } : null;
  }

  return { metadata, effectValue, directDamage };
})();
