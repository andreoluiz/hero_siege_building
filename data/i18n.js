// ==================== I18N (PT-BR / ENGLISH) & PREFERENCES ====================
window.HS_I18N = (function () {
  const LANG_KEY = "hs_building_pref_lang";
  const THEME_KEY = "hs_building_pref_theme";

  const DICT = {
    "pt-BR": {
      // Home / Build Manager
      "bm.new": "Novo",
      "bm.open": "Abrir",
      "bm.copy": "Duplicar",
      "bm.rename": "Renomear",
      "bm.delete": "Excluir",
      "bm.compare": "⚖️ Comparar Builds",
      "bm.sort.name": "Ordenar por Nome",
      "bm.sort.edited": "Ordenar por Edição",
      "bm.sort.level": "Ordenar por Nível",
      "bm.sort.class": "Ordenar por Classe",
      "bm.search.ph": "Buscar: (ex: butcher, amazon, level 100...)",
      "bm.builds": "Builds ▸",
      "bm.empty": "Nenhuma build salva ainda.<br/>Clique em <strong>Novo</strong> lá em cima para criar sua primeira build!",
      // Preferences
      "pref.theme.dark": "🌙 Escuro",
      "pref.theme.light": "☀️ Claro",
      "pref.lang.pt": "🇧🇷 PT-BR",
      "pref.lang.en": "🇺🇸 EN",
      // Topbar
      "top.back": "<< Voltar",
      "top.save": "Salvar",
      "top.saved": "Salvo ✓",
      "top.saveAs": "Salvar Como",
      "top.currentBuild": "Build atual:",
      "top.level": "Nível:",
      "top.diff.normal": "Normal (0% Res)",
      "top.diff.nightmare": "Nightmare (-25%)",
      "top.diff.hell": "Hell (-50%)",
      "top.diff.inferno": "Inferno (-75%)",
      // Sidebar
      "nav.io": "Import/Exp",
      "nav.config": "Config",
      "nav.codex": "Codex",
      "nav.tree": "Árvore",
      "nav.skills": "Skills",
      "nav.items": "Itens",
      "nav.calcs": "Calcs",
      "nav.toEther": "🌌 Alternar p/ Ether Tree",
      "nav.toIncarnation": "🌳 Alternar p/ Incarnation",
      "side.mainSkill": "Skill Principal:",
      "side.hitsPerUse": "Acertos/uso:",
      "side.setup": "Conjunto de Equip.:",
      "side.manage": "Gerenciar...",
      "side.encounter": "Perfil de Encontro:",
      "side.checkUpdate": "🔄 Check Update",
      "side.dpsUnavailable": "Indisponível",
      "side.avgHit": "Dano Médio:",
      "side.skillDps": "DPS Direto:",
      "side.usesPerSec": "Usos/seg:",
      "side.hitsLabel": "Acertos/uso:",
      "side.target": "Alvo:",
      // Tree
      "tree.presets": "Presets (Incarnation)...",
      "tree.reset": "Resetar Árvore",
      "tree.search": "Buscar:",
      "tree.search.ph": "Buscar nó (Enter para ir até ele)...",
      "tree.center": "Centralizar",
      "tree.incarnation": "Incarnation Tree",
      "tree.ether": "Ether Tree",
      // Skills
      "skills.hint": "Clique esquerdo: +1 ponto • Clique direito: −1 ponto • Shift+Clique: +5 • Botão [+] abre Sub-Skills",
      "skills.reset": "Resetar Skills",
      "skills.spent": "{n} GASTOS",
      "skills.left": "{n} RESTANTES",
      // Items & Gear Sets & Batch & Undo/Redo
      "items.title": "GEAR & CHARMS",
      "items.hint": "Clique para selecionar. Clique novamente para equipar/prévia. Clique direito limpa.",
      "items.organizeCharms": "Organizar Charms",
      "items.clearAll": "Limpar Tudo",
      "items.undo": "↩ Desfazer",
      "items.redo": "↪ Refazer",
      "items.batchMode": "📦 Lote",
      "items.batchApply": "✅ Aplicar Lote ({n})",
      "items.batchClear": "Cancelar Lote",
      "items.inspector": "INSPECTOR / PRÉVIA",
      "items.inspectorSub": "Rolls • Estrelas • Sockets • Augments",
      "items.emptySlot": "Slot <strong>{lbl}</strong> vazio.<br/>Clique no slot para abrir o seletor com prévia de impacto.",
      "items.addToBuild": "Add to Build",
      "items.queueBatch": "Adicionar ao Lote",
      "items.cancelPreview": "Fechar Prévia",
      "items.previewTitle": "PRÉVIA DE TROCA",
      "items.targetSlot": "Slot de destino:",
      "items.replacing": "Substituindo:",
      "items.empty": "(vazio)",
      "items.col.stat": "Atributo",
      "items.col.current": "Atual",
      "items.col.after": "Com a troca",
      "items.col.diff": "Diferença",
      "items.noImpact": "Nenhuma alteração nos atributos calculados.",
      "items.clickDiffHint": "Clique em qualquer linha alterada para ver quais fontes entraram ou saíram.",
      "items.sortBy": "Ordenar por:",
      "items.sort.name": "Nome (A–Z)",
      "items.sort.level": "Nível requerido",
      "items.sort.impact": "Impacto na build",
      "items.impactMetric": "Atributo:",
      "items.filterAfter": "Filtro pós-troca:",
      "items.filterAdd": "+ Filtro",
      "items.filterClear": "Limpar Filtros",
      "items.metric.dps": "DPS Direto",
      "items.metric.dotDps": "DoT DPS",
      "items.metric.hp": "Vida Total",
      "items.metric.ehp": "eHP Médio",
      "items.metric.ehpPhys": "eHP Físico",
      "items.metric.avoidEhp": "eHP (c/ Avoidance)",
      "items.metric.armor": "Armor",
      "items.metric.crit": "Crit Chance",
      "items.metric.ias": "Attack Speed",
      "items.metric.fcr": "Faster Cast Rate",
      "items.metric.lifeSteal": "Life Steal",
      "items.metric.moveSpeed": "Move Speed",
      "items.metric.mf": "Magic Find",
      "items.metric.avgRes": "Resist. Média",
      "items.metric.str": "Strength",
      "items.metric.dex": "Dexterity",
      "items.metric.int": "Intelligence",
      "items.metric.vit": "Vitality",
      "items.metric.fire": "Resist. Fogo",
      "items.metric.cold": "Resist. Gelo",
      "items.metric.light": "Resist. Raio",
      "items.metric.arcane": "Resist. Arcano",
      "items.metric.poison": "Resist. Veneno",
      "items.metric.skillLvl": "Nível da Skill",
      // Notes
      "nav.notes": "Notas",
      "notes.title": "Anotações da Build",
      "notes.subtitle": "Salvo automaticamente na build atual e incluído no Import/Export.",
      "notes.placeholder": "Escreva aqui seu guia de leveling, breakpoints, ordem de compras, observações de boss...",
      // Config conditions
      "cfg.cond.bleeding": "Inimigo está Bleeding (Sangrando)?",
      "cfg.cond.armorBreak": "Inimigo com Armor Break (Crushing Blow)?",
      "cfg.cond.stunned": "Inimigo está Stunned (Atordoado)?",
      "cfg.cond.frozen": "Inimigo está Deep Frozen?",
      "cfg.cond.frostbitten": "Inimigo está Frostbitten?",
      "cfg.cond.poisoned": "Inimigo está Poisoned (Envenenado)?",
      "cfg.cond.burning": "Inimigo está Burning (Queimando)?",
      "cfg.cond.shadowburned": "Inimigo está Shadowburned?",
      "cfg.cond.stasis": "Inimigo está em Stasis?",
      // Stars & Sockets
      "stars.add": "+ ★ Estrela",
      "stars.empty": "Nenhuma estrela adicionada. Clique em + ★ Estrela para escolher um modificador de Satanic Crystal.",
      "sockets.empty": "Vazio",
      "sockets.clickToEquip": "Clique para equipar Gema / Runa / Cristal",
      // Config & Encounter Profiles
      "cfg.title": "Configuration — Combate, Buffs, Encontro & Alvo",
      "cfg.subtitle": "Tudo que você ajustar aqui altera o DPS, eHP e Calcs ao vivo",
      "cfg.profiles": "Perfis de Encontro",
      "cfg.profileNew": "Salvar Perfil",
      "cfg.profileDelete": "Excluir",
      "cfg.attrs": "Pontos de Atributo",
      "cfg.general": "Alvo & Defesas (Estimativas Ajustáveis)",
      "cfg.diff": "Dificuldade (Penalidade Res):",
      "cfg.enemy": "Preset do Alvo (Estimativa):",
      "cfg.enemyCustomHint": "Deixe em branco para usar a estimativa do preset. Valores manuais sobrescrevem o preset.",
      "cfg.physMit": "Mitigação Física (%):",
      "cfg.resetTarget": "Usar Estimativa do Preset",
      "cfg.hitsTitle": "Acertos no alvo por uso (Skill Principal)",
      "cfg.hitsPlaceholder": "Padrão (auto)",
      "cfg.hitsClear": "Padrão",
      "cfg.buffs": "Buffs em Combate",
      "cfg.conditions": "Condições no Inimigo (DPS Efetivo)",
      "cfg.cbStacks": "Stacks de Crushing Blow (0–5, 10% Armor Break cada):",
      // Calcs
      "calcs.search": "Buscar Calcs:",
      "calcs.search.ph": "Destacar cálculo (ex: Enhanced Damage, Strength, Fire, Acertos)...",
      "calcs.hoverHint": "Passe o mouse em qualquer linha para ver as fontes e origens (Documentado / Manual / Premissa)",
      "calcs.onlyNonZero": "Mostrar só > 0",
      "calcs.origin.documented": "Documentado",
      "calcs.origin.manual": "Manual",
      "calcs.origin.assumed": "Premissa do motor",
      "calcs.beforeDef": "Dano Médio (antes da defesa)",
      "calcs.afterDef": "Dano Médio (após defesa do alvo)",
      "calcs.hitsPerUse": "Acertos no alvo por uso",
      "calcs.usesPerSec": "Frequência de uso",
      "calcs.directDps": "DPS Direto",
      "calcs.coverage": "Cobertura do DPS",
      "calcs.coverageDirect": "Golpe direto",
      "calcs.coverageExtra": "Golpe direto (skill também possui: {extras})",
      "calcs.projectiles": "Projéteis emitidos (informativo)",
      "calcs.targetDefUsed": "Defesa efetiva usada no alvo",
      "calcs.critEligibility": "Crítico efetivo (teto 95% S10)",
      "calcs.critIneligible": "Inelegível (sem tag Physical)",
      // Compare Builds
      "cmp.title": "Comparar Duas Builds (Mesmo Cenário de Alvo)",
      "cmp.buildA": "Build A:",
      "cmp.buildB": "Build B:",
      "cmp.scenario": "Cenário de Alvo:",
      "cmp.diff": "Dificuldade:",
      "cmp.needTwo": "Salve pelo menos 2 builds para comparar lado a lado.",
      // Modals
      "save.title": "Salvar Build",
      "save.enterName": "Digite o nome da build:",
      "save.cancel": "Cancelar",
      "rename.title": "Renomear Build",
      "rename.newName": "Novo nome:"
    },
    "en": {
      // Home / Build Manager
      "bm.new": "New",
      "bm.open": "Open",
      "bm.copy": "Copy",
      "bm.rename": "Rename",
      "bm.delete": "Delete",
      "bm.compare": "⚖️ Compare Builds",
      "bm.sort.name": "Sort by Name",
      "bm.sort.edited": "Sort by Last Edited",
      "bm.sort.level": "Sort by Level",
      "bm.sort.class": "Sort by Class",
      "bm.search.ph": "Search: (e.g. butcher, amazon, level 100...)",
      "bm.builds": "Builds ▸",
      "bm.empty": "No saved builds yet.<br/>Click <strong>New</strong> above to create your first build!",
      // Preferences
      "pref.theme.dark": "🌙 Dark",
      "pref.theme.light": "☀️ Light",
      "pref.lang.pt": "🇧🇷 PT-BR",
      "pref.lang.en": "🇺🇸 EN",
      // Topbar
      "top.back": "<< Back",
      "top.save": "Save",
      "top.saved": "Saved ✓",
      "top.saveAs": "Save As",
      "top.currentBuild": "Current build:",
      "top.level": "Level:",
      "top.diff.normal": "Normal (0% Res)",
      "top.diff.nightmare": "Nightmare (-25%)",
      "top.diff.hell": "Hell (-50%)",
      "top.diff.inferno": "Inferno (-75%)",
      // Sidebar
      "nav.io": "Import/Exp",
      "nav.config": "Config",
      "nav.codex": "Codex",
      "nav.tree": "Tree",
      "nav.skills": "Skills",
      "nav.items": "Items",
      "nav.calcs": "Calcs",
      "nav.toEther": "🌌 Switch to Ether Tree",
      "nav.toIncarnation": "🌳 Switch to Incarnation",
      "side.mainSkill": "Main Skill:",
      "side.hitsPerUse": "Hits/use:",
      "side.setup": "Equipment Set:",
      "side.manage": "Manage...",
      "side.encounter": "Encounter Profile:",
      "side.checkUpdate": "🔄 Check Update",
      "side.dpsUnavailable": "Unavailable",
      "side.avgHit": "Average Hit:",
      "side.skillDps": "Direct DPS:",
      "side.usesPerSec": "Uses/sec:",
      "side.hitsLabel": "Hits/use:",
      "side.target": "Target:",
      // Tree
      "tree.presets": "Presets (Incarnation)...",
      "tree.reset": "Reset Tree",
      "tree.search": "Search:",
      "tree.search.ph": "Search node (Enter to jump)...",
      "tree.center": "Center",
      "tree.incarnation": "Incarnation Tree",
      "tree.ether": "Ether Tree",
      // Skills
      "skills.hint": "Left-click: +1 pt • Right-click: −1 pt • Shift+Click: +5 • [+] opens Sub-Skills",
      "skills.reset": "Reset Skills",
      "skills.spent": "{n} SPENT",
      "skills.left": "{n} POINTS LEFT",
      // Items & Gear Sets & Batch & Undo/Redo
      "items.title": "GEAR & CHARMS",
      "items.hint": "Click to select. Click again to equip/preview. Right-click clears slot.",
      "items.organizeCharms": "Organize Charms",
      "items.clearAll": "Clear All",
      "items.undo": "↩ Undo",
      "items.redo": "↪ Redo",
      "items.batchMode": "📦 Batch",
      "items.batchApply": "✅ Apply Batch ({n})",
      "items.batchClear": "Cancel Batch",
      "items.inspector": "INSPECTOR / PREVIEW",
      "items.inspectorSub": "Rolls • Stars • Sockets • Augments",
      "items.emptySlot": "Slot <strong>{lbl}</strong> is empty.<br/>Click the slot to browse candidates with live impact preview.",
      "items.addToBuild": "Add to Build",
      "items.queueBatch": "Stage in Batch",
      "items.cancelPreview": "Close Preview",
      "items.previewTitle": "SWAP PREVIEW",
      "items.targetSlot": "Target slot:",
      "items.replacing": "Replacing:",
      "items.empty": "(empty)",
      "items.col.stat": "Stat",
      "items.col.current": "Current",
      "items.col.after": "After swap",
      "items.col.diff": "Diff",
      "items.noImpact": "No change to calculated stats.",
      "items.clickDiffHint": "Click any changed stat row to see which sources were added or removed.",
      "items.sortBy": "Sort by:",
      "items.sort.name": "Name (A–Z)",
      "items.sort.level": "Required Level",
      "items.sort.impact": "Build Impact",
      "items.impactMetric": "Stat:",
      "items.filterAfter": "Post-swap filter:",
      "items.filterAdd": "+ Filter",
      "items.filterClear": "Clear Filters",
      "items.metric.dps": "Direct DPS",
      "items.metric.dotDps": "DoT DPS",
      "items.metric.hp": "Total Life",
      "items.metric.ehp": "Average eHP",
      "items.metric.ehpPhys": "Physical eHP",
      "items.metric.avoidEhp": "Avoidance eHP",
      "items.metric.armor": "Armor",
      "items.metric.crit": "Crit Chance",
      "items.metric.ias": "Attack Speed",
      "items.metric.fcr": "Faster Cast Rate",
      "items.metric.lifeSteal": "Life Steal",
      "items.metric.moveSpeed": "Move Speed",
      "items.metric.mf": "Magic Find",
      "items.metric.avgRes": "Avg Resist",
      "items.metric.str": "Strength",
      "items.metric.dex": "Dexterity",
      "items.metric.int": "Intelligence",
      "items.metric.vit": "Vitality",
      "items.metric.fire": "Fire Res",
      "items.metric.cold": "Cold Res",
      "items.metric.light": "Lightning Res",
      "items.metric.arcane": "Arcane Res",
      "items.metric.poison": "Poison Res",
      "items.metric.skillLvl": "Skill Level",
      // Notes
      "nav.notes": "Notes",
      "notes.title": "Build Notes",
      "notes.subtitle": "Automatically saved with the current build and included in Import/Export.",
      "notes.placeholder": "Write your leveling guide, breakpoints, upgrade priorities, boss notes...",
      // Config conditions
      "cfg.cond.bleeding": "Is enemy Bleeding?",
      "cfg.cond.armorBreak": "Is enemy Armor Broken (Crushing Blow)?",
      "cfg.cond.stunned": "Is enemy Stunned?",
      "cfg.cond.frozen": "Is enemy Deep Frozen?",
      "cfg.cond.frostbitten": "Is enemy Frostbitten?",
      "cfg.cond.poisoned": "Is enemy Poisoned?",
      "cfg.cond.burning": "Is enemy Burning?",
      "cfg.cond.shadowburned": "Is enemy Shadowburned?",
      "cfg.cond.stasis": "Is enemy in Stasis?",
      // Stars & Sockets
      "stars.add": "+ ★ Star",
      "stars.empty": "No stars added. Click + ★ Star to add a Satanic Crystal modifier.",
      "sockets.empty": "Empty",
      "sockets.clickToEquip": "Click to socket Gem / Rune / Crystal",
      // Config & Encounter Profiles
      "cfg.title": "Configuration — Combat, Buffs, Encounter & Target",
      "cfg.subtitle": "Every setting here updates DPS, eHP, and Calcs live",
      "cfg.profiles": "Encounter Profiles",
      "cfg.profileNew": "Save Profile",
      "cfg.profileDelete": "Delete",
      "cfg.attrs": "Attribute Points",
      "cfg.general": "Target & Defenses (Adjustable Estimates)",
      "cfg.diff": "Difficulty (Resist Penalty):",
      "cfg.enemy": "Target Preset (Estimate):",
      "cfg.enemyCustomHint": "Leave blank to use preset estimate. Manual values override the preset.",
      "cfg.physMit": "Physical Mitigation (%):",
      "cfg.resetTarget": "Reset to Preset Estimate",
      "cfg.hitsTitle": "Hits on target per use (Main Skill)",
      "cfg.hitsPlaceholder": "Default (auto)",
      "cfg.hitsClear": "Default",
      "cfg.buffs": "When in Combat (Buffs)",
      "cfg.conditions": "For Effective DPS (Enemy Conditions)",
      "cfg.cbStacks": "Crushing Blow Stacks (0–5, 10% Armor Break each):",
      // Calcs
      "calcs.search": "Search Calcs:",
      "calcs.search.ph": "Highlight stat (e.g. Enhanced Damage, Strength, Fire, Hits)...",
      "calcs.hoverHint": "Hover any row to inspect sources and origins (Documented / Manual / Engine assumption)",
      "calcs.onlyNonZero": "Show > 0 only",
      "calcs.origin.documented": "Documented",
      "calcs.origin.manual": "Manual",
      "calcs.origin.assumed": "Engine assumption",
      "calcs.beforeDef": "Average Hit (before target def)",
      "calcs.afterDef": "Average Hit (after target def)",
      "calcs.hitsPerUse": "Hits on target per use",
      "calcs.usesPerSec": "Uses per second",
      "calcs.directDps": "Direct DPS",
      "calcs.coverage": "DPS Coverage",
      "calcs.coverageDirect": "Direct hit",
      "calcs.coverageExtra": "Direct hit (skill also has: {extras})",
      "calcs.projectiles": "Projectiles emitted (info only)",
      "calcs.targetDefUsed": "Effective target defense used",
      "calcs.critEligibility": "Effective Crit (S10 95% cap)",
      "calcs.critIneligible": "Ineligible (no Physical tag)",
      // Compare Builds
      "cmp.title": "Compare Two Builds (Same Target Scenario)",
      "cmp.buildA": "Build A:",
      "cmp.buildB": "Build B:",
      "cmp.scenario": "Target Scenario:",
      "cmp.diff": "Difficulty:",
      "cmp.needTwo": "Save at least 2 builds to compare side by side.",
      // Modals
      "save.title": "Save Build",
      "save.enterName": "Enter new build name:",
      "save.cancel": "Cancel",
      "rename.title": "Rename Build",
      "rename.newName": "New name:"
    }
  };

  let currentLang = "pt-BR";
  let currentTheme = "dark";
  try {
    const sl = localStorage.getItem(LANG_KEY);
    if (sl === "en" || sl === "pt-BR") currentLang = sl;
    const st = localStorage.getItem(THEME_KEY);
    if (st === "light" || st === "dark") currentTheme = st;
  } catch {}

  function getLang() { return currentLang; }
  function getTheme() { return currentTheme; }

  function setLang(lang) {
    currentLang = lang === "en" ? "en" : "pt-BR";
    try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.lang = currentLang;
      applyStaticTranslations();
    }
    return currentLang;
  }

  function setTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, currentTheme); } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = currentTheme;
    }
    return currentTheme;
  }

  function t(key, vars = null) {
    const table = DICT[currentLang] || DICT["pt-BR"];
    let str = table[key] ?? DICT["pt-BR"][key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return str;
  }

  function applyStaticTranslations() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const k = el.dataset.i18nPh;
      if (k) el.placeholder = t(k);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(el => {
      const k = el.dataset.i18nTitle;
      if (k) el.title = t(k);
    });
  }

  return { getLang, setLang, getTheme, setTheme, t, applyStaticTranslations, DICT };
})();
