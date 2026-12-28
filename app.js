// ==================== HERO SIEGE BUILDING (PoB Desktop App) ====================
(function () {
  const SAVE_KEY = "hs_building_state_v1";
  const LIBRARY_KEY = "hs_building_library_v1";
  const ATTRIBUTE_BUDGET = 400;
  const ATTRIBUTES = ["strength", "dexterity", "intelligence", "vitality", "energy"];
  const BUFF_STATS = {
    "damage": "combat_damage_percent",
    "attack speed": "attack_speed_percent",
    "cast speed": "faster_cast_rate_percent",
    "movement speed": "movement_speed_percent",
    "physical damage reduction": "reduced_physical_dmg_taken_percent",
    "life replenish": "life_replenish_percent",
    "life steal": "life_steal_percent"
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


  // ==================== STATE & BUILD LIBRARY ====================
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
    return {
      name: "Unnamed build",
      classId: firstClass,
      level: 100,
      diffPenalty: -50,
      mainSkillKey: "",
      attributes: {},
      config: {
        enemyType: "boss",
        activeBuffs: {},
        enemyFrostbitten: false,
        enemyBleeding: false,
        enemyStunned: false,
        enemyFrozen: false,
        enemyPoisoned: false,
        enemyBurning: false,
        enemyArmorBreak: false
      },
      skills: {}, // { skillId: pts }
      subskills: {}, // { "skillId:subIdx": pts }
      incarnation: [],
      ether: [],
      gear: {}, // { "slot:weapon": itemObj, "relic:0": ..., "charm:0": ... }
      rolls: {}, // { "slot:weapon": { statIdx: val } }
      stars: {}, // { "slot:weapon": 0..5 }
      sockets: {}, // { "slot:weapon": ["ruby", ...] }
      augment: null
    };
  }

  function hydrateState(raw) {
    const def = defaultState();
    if (!raw || !raw.classId) return def;
    const merged = Object.assign(def, raw);
    merged.config = Object.assign({}, defaultState().config, raw.config || {});
    if (raw.config?.enemyFrostbitten === undefined) merged.config.enemyFrostbitten = !!raw.config?.enemyFrozen;
    if (raw.config?.activeBuffs === undefined && raw.config?.unholyForm) merged.config.activeBuffs = { "skill:unholyForm": true };
    // Existing builds had an automatic attribute split in the calculator.
    const previous = merged.level >= 90 ? { strength: 400 } : merged.level >= 40
      ? { strength: 200, vitality: 200 } : { strength: 55, vitality: 25 };
    const source = raw.attributes || previous;
    let remaining = ATTRIBUTE_BUDGET;
    merged.attributes = Object.fromEntries(ATTRIBUTES.map(attr => {
      const value = Math.max(0, Math.min(remaining, Math.floor(Number(source[attr]) || 0)));
      remaining -= value;
      return [attr, value];
    }));
    return merged;
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(LIBRARY_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch {}
    // Migrar build antiga de v1.0–v1.2 se o usuário já tinha editado algo
    try {
      const legacy = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (legacy && legacy.classId) {
        const hasWork = Object.keys(legacy.gear || {}).length > 0 || Object.keys(legacy.skills || {}).length > 0;
        if (hasWork) {
          const migrated = [{
            id: "b_" + Date.now(),
            name: legacy.name || "Imported Build",
            updatedAt: Date.now(),
            data: hydrateState(legacy)
          }];
          localStorage.setItem(LIBRARY_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }
    } catch {}
    return [];
  }

  function persistLibrary() {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(buildsLibrary));
  }

  function saveState() {
    if (!currentBuildId) return;
    const idx = buildsLibrary.findIndex(b => b.id === currentBuildId);
    if (idx !== -1) {
      buildsLibrary[idx].name = state.name || "Unnamed build";
      buildsLibrary[idx].updatedAt = Date.now();
      buildsLibrary[idx].data = JSON.parse(JSON.stringify(state));
      persistLibrary();
    }
  }

  // ==================== HELPERS ====================
  function getSpriteUrl(k, s) {
    if (k && typeof ITEM_SPRITES !== "undefined" && ITEM_SPRITES[k]) return ITEM_SPRITES[k];
    if (s) return `https://mistersleepycat.info/assets/img/planner/s10/items/${s}.webp`;
    return null;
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
    if (st.sid === "chance_when_attacking" || st.sid === "chance_when_casting" || st.sid === "chance_when_struck") {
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

  function fmtCompact(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "k";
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

  function canAllocateIncarnation(node, allocated) {
    if (node.t === "root") return true;
    const reachable = reachableIncarnation(allocated);
    return incarnationNeighbors.get(node.i).some(id => reachable.has(id));
  }

  const cams = {
    incarnation: { x: 0, y: 0, zoom: 0.3, inited: false },
    ether: { x: 0, y: 0, zoom: 0.4, inited: false }
  };
  let treeSearch = "";
  let hoveredTreeNode = null;

  window.getIncarnationBonuses = function () {
    const tree = TREES.incarnation;
    const alloc = state.incarnation || [];
    const out = { str: 0, vit: 0, life: 0, allRes: 0, resCap: 75, ias: 0, moveSpeed: 0, lifeSteal: 0, physDmg: 0, crit: 0, critDmg: 0, armor: 0, dr: 0, points: alloc.length };
    for (const id of alloc) {
      const n = tree.byId.get(id);
      if (!n) continue;
      for (const line of (n.e || [])) {
        const l = line.toLowerCase();
        const m = line.match(/([+-]?\d+(?:\.\d+)?)(%?)/);
        if (!m) continue;
        const val = parseFloat(m[1]);
        if (l.includes("cap on all resistances")) out.resCap = Math.min(out.resCap, val);
        else if (l.includes("all resistances")) out.allRes += val;
        else if (l.includes("all attributes")) { out.str += val; out.vit += val; }
        else if (l.includes("to strength")) out.str += val;
        else if (l.includes("to vitality")) out.vit += val;
        else if (l.includes("maximum life") && !m[2]) out.life += val;
        else if (l.includes("attack speed")) out.ias += val;
        else if (l.includes("movement speed")) out.moveSpeed += val;
        else if (l.includes("life steal")) out.lifeSteal += val;
        else if (l.includes("physical") && l.includes("damage")) out.physDmg += val;
        else if (l.includes("critical") && l.includes("chance")) out.crit += val;
        else if (l.includes("critical") && l.includes("damage")) out.critDmg += val;
        else if (l.includes("armor") || l.includes("defense")) out.armor += val;
        else if (l.includes("damage reduction")) out.dr += val;
      }
    }
    return out;
  };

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

  function drawTree() {
    const rect = treeViewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const tree = TREES[treeMode];
    const cam = cams[treeMode];
    const alloc = new Set(state[treeMode] || []);
    const img = atlasImgs[treeMode];
    const hasImg = atlasReady[treeMode];

    const vMinX = -cam.x / cam.zoom - 60, vMaxX = (rect.width - cam.x) / cam.zoom + 60;
    const vMinY = -cam.y / cam.zoom - 60, vMaxY = (rect.height - cam.y) / cam.zoom + 60;

    treeCtx.clearRect(0, 0, rect.width, rect.height);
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
      treeCtx.strokeStyle = both ? "#ef4444" : ((alloc.has(aId) || alloc.has(bId)) ? "#7c2d12" : "#291f32");
      treeCtx.lineWidth = both ? 6 : 2.5;
      treeCtx.stroke();
    }

    treeCtx.imageSmoothingEnabled = false;
    for (const n of tree.nodes) {
      if (n.x < vMinX || n.x > vMaxX || n.y < vMinY || n.y > vMaxY) continue;
      const r = nodeR(n);
      const isAlloc = alloc.has(n.i);
      const isHover = hoveredTreeNode && hoveredTreeNode.i === n.i;
      const isMatch = treeSearch && `${n.n || ""} ${(n.e || []).join(" ")}`.toLowerCase().includes(treeSearch);
      const isBig = r >= 22;

      treeCtx.beginPath();
      treeCtx.arc(n.x, n.y, r, 0, Math.PI * 2);
      treeCtx.fillStyle = isAlloc ? "#2b0d14" : "#120d16";
      treeCtx.fill();

      const ar = hasImg && n.s ? tree.atlas[n.s] : null;
      if (ar) {
        treeCtx.save();
        treeCtx.beginPath();
        treeCtx.arc(n.x, n.y, r - 1.5, 0, Math.PI * 2);
        treeCtx.clip();
        treeCtx.globalAlpha = isAlloc || isHover || isMatch ? 1 : 0.42;
        const pad = r * 0.92;
        treeCtx.drawImage(img, ar[0], ar[1], ar[2], ar[3], n.x - pad, n.y - pad, pad * 2, pad * 2);
        treeCtx.restore();
      }

      treeCtx.beginPath();
      treeCtx.arc(n.x, n.y, r, 0, Math.PI * 2);
      treeCtx.lineWidth = isHover ? 4.5 : (isAlloc || isMatch ? 3.2 : (isBig ? 2.4 : 1.6));
      treeCtx.strokeStyle = isHover ? "#facc15" : (isMatch ? "#38bdf8" : (isAlloc ? (isBig ? "#fbbf24" : "#ef4444") : (isBig ? "#7c5e3a" : "#3d2e4a")));
      treeCtx.stroke();
    }
    treeCtx.restore();
  }

  let tDrag = false, tMoved = false, tLX = 0, tLY = 0;
  const treeTip = document.getElementById("tree-hover-tip");

  treeCanvas.addEventListener("mousedown", e => {
    if (e.button !== 0) return;
    tDrag = true;
    tMoved = false;
    tLX = e.clientX;
    tLY = e.clientY;
  });
  window.addEventListener("mousemove", e => {
    if (activeView !== "view-tree") return;
    const rect = treeCanvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    if (tDrag) {
      const dx = e.clientX - tLX, dy = e.clientY - tLY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) tMoved = true;
      cams[treeMode].x += dx; cams[treeMode].y += dy;
      tLX = e.clientX; tLY = e.clientY;
      drawTree();
      return;
    }
    if (sx >= 0 && sy >= 0 && sx <= rect.width && sy <= rect.height) {
      const cam = cams[treeMode];
      const wx = (sx - cam.x) / cam.zoom, wy = (sy - cam.y) / cam.zoom;
      const pad = 6 / Math.max(0.2, cam.zoom);
      let hit = null, best = Infinity;
      for (const n of TREES[treeMode].nodes) {
        const r = nodeR(n) + pad;
        const d2 = (n.x - wx) ** 2 + (n.y - wy) ** 2;
        if (d2 <= r * r && d2 < best) { best = d2; hit = n; }
      }
      if (hit !== hoveredTreeNode) {
        hoveredTreeNode = hit;
        drawTree();
      }
      if (hit) {
        const isA = (state[treeMode] || []).includes(hit.i);
        const canAllocate = treeMode !== "incarnation" || canAllocateIncarnation(hit, new Set(state.incarnation));
        const action = isA ? "Allocated" : canAllocate ? "Click to allocate" : "Requires a connected path";
        treeTip.innerHTML = `<strong style="color:${isA ? "#fbbf24" : "#fff"}">${hit.n || "Node"}</strong> <span class="muted">(${action})</span><br/>${(hit.e || []).map(x => `<div style="color:#93c5fd">• ${x}</div>`).join("")}`;
        treeTip.classList.add("visible");
        posTip(treeTip, e);
      } else {
        treeTip.classList.remove("visible");
      }
    } else {
      treeTip.classList.remove("visible");
    }
  });

  window.addEventListener("mouseup", e => {
    if (!tDrag) return;
    tDrag = false;
    if (!tMoved && hoveredTreeNode && treeCanvas.contains(e.target)) {
      const arr = new Set(state[treeMode] || []);
      const node = hoveredTreeNode;
      if (arr.has(node.i)) {
        const reachableBefore = treeMode === "incarnation" ? reachableIncarnation(arr).size : 0;
        arr.delete(node.i);
        if (treeMode === "incarnation" && reachableIncarnation(arr).size < reachableBefore - 1) {
          treeTip.textContent = "Remove dependent nodes first.";
          return;
        }
      } else {
        if (treeMode === "incarnation" && !canAllocateIncarnation(node, arr)) return;
        arr.add(node.i);
      }
      state[treeMode] = Array.from(arr);
      saveState();
      recalcAll();
      drawTree();
    }
  });

  treeCanvas.addEventListener("wheel", e => {
    e.preventDefault();
    const rect = treeCanvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const cam = cams[treeMode];
    const nextZ = Math.max(0.1, Math.min(1.6, cam.zoom * (e.deltaY < 0 ? 1.15 : 0.87)));
    const wx = (sx - cam.x) / cam.zoom, wy = (sy - cam.y) / cam.zoom;
    cam.zoom = nextZ; cam.x = sx - wx * nextZ; cam.y = sy - wy * nextZ;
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
      return `
        <div class="sk-node ${pts > 0 ? "lit" : ""}" style="left:${toPctX(n.x)}%;top:${toPctY(n.y)}%;" data-sk-id="${n.i}">
          <button type="button" class="sk-btn ${clsBtn}" data-sk-id="${n.i}">
            <div class="sk-sprite" style="${bgStyle}"></div>
            ${hasSubs ? `<span class="sk-plus" data-sub-sk="${n.i}" title="Abrir Sub-Skills">+</span>` : ""}
          </button>
          <span class="sk-count">${pts}/${max}</span>
        </div>
      `;
    }).join("");

    layer.querySelectorAll(".sk-btn").forEach(btn => {
      const id = Number(btn.dataset.skId);
      const sk = byId[id];
      btn.addEventListener("click", e => {
        if (e.target.classList.contains("sk-plus")) {
          openSubSkillsModal(sk);
          return;
        }
        const delta = e.shiftKey ? 5 : 1;
        state.skills[id] = Math.min(sk.max || 20, (state.skills[id] || 0) + delta);
        saveState();
        populateMainSkillSelect();
        recalcAll();
        renderSkillsView();
      });
      btn.addEventListener("contextmenu", e => {
        e.preventDefault();
        const delta = e.shiftKey ? 5 : 1;
        state.skills[id] = Math.max(0, (state.skills[id] || 0) - delta);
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

  function buildRichSkillTooltip(sk, curLvl) {
    const meta = (typeof SKILLS_META_BY_ID !== "undefined" && sk.key) ? SKILLS_META_BY_ID[sk.key] : null;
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

    let effHtml = "";
    if (meta?.effects?.length) {
      effHtml = `<div class="hst-effects">` + meta.effects.map(ef => {
        const curV = Math.round((ef.startingValue + (ef.perLevelValue || 0) * lvl) * 10) / 10;
        const nxtV = Math.round((ef.startingValue + (ef.perLevelValue || 0) * (lvl + 1)) * 10) / 10;
        const mk = ef.mark || "";
        return `<div class="hst-eff-row"><span class="hst-eff-lbl">${ef.desc}</span><span class="hst-eff-val">${curV}${mk} <span style="color:#888">⋙</span> ${nxtV}${mk}</span></div>`;
      }).join("") + `</div>`;
    }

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
      ${effHtml}
      ${synHtml}
    `;
  }

  let activePentagramSkill = null;

  function openSubSkillsModal(sk) {
    activePentagramSkill = sk;
    const modal = document.getElementById("subskill-modal");
    document.getElementById("subskill-title").textContent = sk.n.toUpperCase();
    renderPentagramModal();
    modal.classList.add("open");
  }

  function renderPentagramModal() {
    const sk = activePentagramSkill;
    if (!sk) return;
    const subs = sk.subs || [];
    const edges = sk.se || [];
    const bySi = Object.fromEntries(subs.map(s => [s.si, s]));

    // Posição em % no board (o nó -1 é a skill principal embaixo no centro)
    const getPos = si => {
      if (si === -1) return { x: 50, y: 86 };
      const n = bySi[si];
      if (!n) return { x: 50, y: 50 };
      return { x: n.x * 100, y: n.y * 84 + 4 };
    };

    const spent = subs.reduce((acc, s) => acc + (state.subskills[`${sk.i}:${s.si}`] || 0), 0);
    document.getElementById("pentagram-spent").textContent = `${spent} / 20 points in sub-tree`;
    document.getElementById("pentagram-left").textContent = `${Math.max(0, 20 - spent)} LEFT`;

    const svg = document.getElementById("pentagram-svg");
    svg.innerHTML = edges.map(([a, b]) => {
      const pa = getPos(a), pb = getPos(b);
      const ptsA = a === -1 ? 1 : (state.subskills[`${sk.i}:${a}`] || 0);
      const ptsB = b === -1 ? 1 : (state.subskills[`${sk.i}:${b}`] || 0);
      const lit = ptsA > 0 && ptsB > 0;
      return `<line x1="${pa.x}%" y1="${pa.y}%" x2="${pb.x}%" y2="${pb.y}%" class="${lit ? "lit" : ""}" />`;
    }).join("");

    const nodesLayer = document.getElementById("pentagram-nodes");
    nodesLayer.innerHTML = subs.map(sub => {
      const key = `${sk.i}:${sub.si}`;
      const pts = state.subskills[key] || 0;
      const max = sub.max || 5;
      const isBig = sub.nb === 1;
      const pos = getPos(sub.si);
      const btnPx = isBig ? 44 : 32;
      const cls = pts >= max ? "maxed" : (pts > 0 ? "lit" : "");
      return `
        <div class="pg-node ${pts > 0 ? "lit" : ""}" style="left:${pos.x}%;top:${pos.y}%;">
          <button type="button" class="pg-btn ${isBig ? "big" : ""} ${cls}" data-pg-si="${sub.si}">
            <div class="pg-sprite" style="${skillSpriteBg(sub.s, btnPx)}"></div>
          </button>
          <span class="pg-cnt">${pts}/${max}</span>
        </div>
      `;
    }).join("") + `
      <div class="pg-center-skill">
        <div class="pg-center-box">
          <div class="sk-sprite" style="${skillSpriteBg(sk.s, 48)}"></div>
        </div>
        <span class="pg-center-lbl">${sk.n}</span>
      </div>
    `;

    nodesLayer.querySelectorAll(".pg-btn").forEach(btn => {
      const si = Number(btn.dataset.pgSi);
      const sub = bySi[si];
      const key = `${sk.i}:${si}`;
      const max = sub.max || 5;
      btn.addEventListener("click", () => {
        if (spent < 20) {
          state.subskills[key] = Math.min(max, (state.subskills[key] || 0) + 1);
          saveState();
          renderPentagramModal();
        }
      });
      btn.addEventListener("contextmenu", e => {
        e.preventDefault();
        state.subskills[key] = Math.max(0, (state.subskills[key] || 0) - 1);
        saveState();
        renderPentagramModal();
      });
      btn.addEventListener("mouseenter", e => {
        globalTip.innerHTML = `<strong style="color:#fde68a">${sub.n}</strong> <span class="muted">(${state.subskills[key] || 0}/${max})</span><div style="margin-top:4px;color:#cbd5e1">${sub.d || ""}</div>`;
        globalTip.classList.add("visible");
        posTip(globalTip, e);
      });
      btn.addEventListener("mousemove", e => posTip(globalTip, e));
      btn.addEventListener("mouseleave", () => globalTip.classList.remove("visible"));
    });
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
      const img = it && it.sprite ? `<img src="${it.sprite}" alt="${it.name}" />` : "";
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

    // Augment bar
    const augBtn = document.getElementById("btn-pick-augment");
    const augDesc = document.getElementById("active-augment-desc");
    if (state.augment) {
      augBtn.textContent = `✨ ${state.augment.n}`;
      augDesc.textContent = state.augment.d || "";
    } else {
      augBtn.textContent = "Add an augment";
      augDesc.textContent = "";
    }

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
        delete state.gear[key];
        delete state.rolls[key];
        delete state.stars[key];
        delete state.sockets[key];
        saveState();
        recalcAll();
        renderItemsView();
      });
    };

    pd.querySelectorAll(".pd-slot").forEach(bindSlotEl);
    listEl.querySelectorAll(".slot-list-row").forEach(bindSlotEl);
    renderItemInspector(inspectedKey, inspectedKey.split(":")[1].toUpperCase());
  }

  function renderItemInspector(key, lbl) {
    const box = document.getElementById("pob-item-inspector");
    const it = state.gear[key];
    if (!it) {
      box.innerHTML = `<p class="muted">Slot <strong>${lbl}</strong> vazio.<br/>Clique no slot para equipar um item.</p>`;
      return;
    }
    const stars = state.stars[key] || 0;
    const isEquip = key.startsWith("slot:");
    const thumb = it.sprite ? `<img src="${it.sprite}" alt="${it.name}" />` : `<span>⚔️</span>`;

    let rollHtml = "";
    if (it.st && it.st.length) {
      rollHtml = it.st.map((st, idx) => {
        const val = getRoll("gear-5", key, idx, st);
        const rng = hasRange(st);
        const step = Number.isInteger(st.min1) && Number.isInteger(st.max1) ? 1 : 0.1;
        if (!rng) return `<li class="roll-row">• ${formatStatLine(st, val)}</li>`;
        return `
          <li class="roll-row ranged" data-ridx="${idx}">
            <div class="roll-top">
              <span class="r-txt">• ${formatStatLine(st, val)}</span>
              <span class="roll-rng">🎛️ ${st.min1}–${st.max1}</span>
            </div>
            <div class="roll-slider-box">
              <input type="range" class="roll-slider" min="${st.min1}" max="${st.max1}" step="${step}" value="${val}" data-ridx="${idx}" />
              <span class="roll-rng r-val">${val}</span>
            </div>
          </li>
        `;
      }).join("");
    } else {
      rollHtml = (it.stats || []).map(s => `<li class="roll-row">• ${s}</li>`).join("");
    }

    let extraHtml = "";
    if (isEquip) {
      const sBtns = [0, 1, 2, 3, 4, 5].map(n =>
        `<button type="button" class="star-btn ${n <= stars && n > 0 ? "lit" : (n === 0 && stars === 0 ? "lit" : "")}" data-st="${n}">${n === 0 ? "0★" : "★"}</button>`
      ).join("");
      const sockSt = (it.st || []).find(s => s.sid === "socketed_flat");
      const maxS = sockSt ? Math.min(6, Number(sockSt.max1 || sockSt.min1 || 0)) : (key === "slot:weapon" || key === "slot:body" || key === "slot:helm" ? 3 : 0);
      const curS = state.sockets[key] || [];
      let sockHtml = "";
      if (maxS > 0 && window.SOCKET_GEMS) {
        const opts = Object.entries(window.SOCKET_GEMS);
        sockHtml = `<div class="sock-grid">` + Array.from({ length: maxS }, (_, i) => {
          const ch = curS[i] || "none";
          return `<select class="pob-select sock-sel" data-sidx="${i}">` + opts.map(([gk, gv]) => `<option value="${gk}" ${ch === gk ? "selected" : ""}>S${i + 1}: ${gv.label}</option>`).join("") + `</select>`;
        }).join("") + `</div>`;
      }
      extraHtml = `<div class="stars-bar"><span>Stars (${stars}★ = +${stars * 10}%):</span><div>${sBtns}</div></div>${sockHtml}`;
    }

    box.innerHTML = `
      <div class="insp-hero">
        <div class="insp-thumb">${thumb}</div>
        <div>
          <div class="insp-title sl-val r-${it.rarity}">${it.name}${stars > 0 ? " " + "★".repeat(stars) : ""}</div>
          <div class="insp-sub">${lbl}${it.tier ? " • Tier " + it.tier : ""}${it.drop ? " • " + it.drop : ""}</div>
        </div>
      </div>
      <ul class="roll-list">${rollHtml}</ul>
      ${extraHtml}
    `;

    box.querySelectorAll(".roll-row.ranged").forEach(li => {
      li.addEventListener("click", e => { if (!e.target.classList.contains("roll-slider")) li.classList.toggle("open"); });
    });
    box.querySelectorAll(".roll-slider").forEach(sl => {
      sl.addEventListener("input", () => {
        const idx = Number(sl.dataset.ridx), v = Number(sl.value);
        if (!state.rolls[key]) state.rolls[key] = {};
        state.rolls[key][idx] = v;
        saveState();
        const li = sl.closest(".roll-row");
        li.querySelector(".r-txt").textContent = `• ${formatStatLine(it.st[idx], v)}`;
        li.querySelector(".r-val").textContent = v;
        recalcAll();
      });
    });
    box.querySelectorAll(".star-btn").forEach(b => {
      b.addEventListener("click", () => {
        state.stars[key] = Number(b.dataset.st);
        saveState(); recalcAll(); renderItemInspector(key, lbl);
      });
    });
    box.querySelectorAll(".sock-sel").forEach(sel => {
      sel.addEventListener("change", () => {
        const i = Number(sel.dataset.sidx);
        if (!state.sockets[key]) state.sockets[key] = [];
        state.sockets[key][i] = sel.value;
        saveState(); recalcAll();
      });
    });
  }

  // ==================== ITEM / AUGMENT PICKER MODAL ====================
  const pickerModal = document.getElementById("picker-modal");
  const pickerSearch = document.getElementById("picker-search");
  const pickerGrid = document.getElementById("picker-grid");
  const pickerRarities = document.getElementById("picker-rarities");
  let pickerCtx = null, pickerRarity = "";

  function openPicker(key, lbl, fslot) {
    pickerCtx = { key, lbl, fslot };
    pickerRarity = "";
    pickerSearch.value = "";
    document.getElementById("picker-title").textContent = fslot === "augment" ? "Select Augment" : `Equip — ${lbl}`;
    pickerRarities.style.display = (fslot === "relic" || fslot === "augment") ? "none" : "flex";
    pickerRarities.querySelectorAll(".pob-btn").forEach(b => b.classList.toggle("active", b.dataset.r === ""));
    renderPickerList();
    pickerModal.classList.add("open");
    pickerSearch.focus();
  }

  function renderPickerList() {
    if (!pickerCtx) return;
    const q = pickerSearch.value.trim().toLowerCase();
    const { key, fslot } = pickerCtx;

    if (fslot === "augment") {
      const list = FULL_AUGMENTS.filter(a => !q || a.n.toLowerCase().includes(q) || (a.d || "").toLowerCase().includes(q));
      pickerGrid.innerHTML = list.map((a, idx) => `
        <button type="button" class="pick-card" data-pidx="${idx}">
          <div class="pick-meta">
            <div class="pick-name" style="color:#c084fc;">✨ ${a.n}</div>
            <div class="pick-sub">${a.d || ""}</div>
          </div>
        </button>
      `).join("");
      pickerGrid.querySelectorAll(".pick-card").forEach(b => {
        b.addEventListener("click", () => {
          state.augment = list[Number(b.dataset.pidx)];
          saveState(); pickerModal.classList.remove("open"); renderItemsView();
        });
      });
      return;
    }

    const isRelic = fslot === "relic";
    const charmCandidates = fslot === "charm" ? Object.values(HS_ITEMS_DB)
      .filter(({ metadata, hidden }) => metadata.type === "Charm" && !hidden)
      .map(({ metadata: m, stats }) => ({
        k: m.tkey, n: m.name, slot: "charm", r: m.rarity.toLowerCase(),
        tier: m.tier, lvl: m.lvlreq, width: m.Width, height: m.Height, st: stats
      })) : null;
    const charmOccupied = charmCandidates
      ? equippedCharms().filter(charm => charm.key !== key).reduce((mask, charm) => mask | charm.mask, 0n)
      : 0n;
    const list = isRelic
      ? FULL_RELICS.filter(r => !q || r.n.toLowerCase().includes(q) || (r.td || "").toLowerCase().includes(q))
      : (charmCandidates || FULL_CATALOG).filter(it => {
          if (charmCandidates) {
            const mask = charmMask(CHARM_CELLS[Number(key.split(":")[1])], { cw: it.width, ch: it.height });
            if (!mask || (mask & charmOccupied)) return false;
          }
          const slot = it.slot === "body"
            ? ({ gloves: "gloves", boots: "boots", helm: "helm", belt: "belt", shield: "offhand" }[it.sub] || it.slot)
            : it.slot;
          const sm = fslot === "offhand" ? (slot === "offhand" || slot === "weapon") : slot === fslot;
          if (!sm) return false;
          if (pickerRarity && it.r !== pickerRarity) return false;
          if (q && !it.n.toLowerCase().includes(q)) return false;
          return true;
        });

    const sliced = list;
    const baseCalc = !isRelic ? runCalc() : null;
    pickerGrid.innerHTML = sliced.map((e, idx) => {
      const sp = getSpriteUrl(e.k, e.s);
      const th = sp ? `<img src="${sp}" loading="lazy" />` : `<span>${isRelic ? "🩸" : "⚔️"}</span>`;
      let delta = "";
      if (!isRelic && baseCalc && baseCalc.estDps > 0 && e.st && e.st.length) {
        const next = runCalc({ overrideKey: key, item: catalogToItem(e, false) });
        const pct = Math.round(((next.estDps - baseCalc.estDps) / baseCalc.estDps) * 100);
        if (pct !== 0) delta = `<div class="${pct > 0 ? "delta-up" : "delta-down"}">${pct > 0 ? "+" : ""}${pct}% DPS</div>`;
      }
      return `
        <button type="button" class="pick-card" data-pidx="${idx}">
          <div class="pick-thumb">${th}</div>
          <div class="pick-meta">
            <div class="pick-name sl-val r-${e.r || "satanic"}">${e.n}</div>
            <div class="pick-sub">${isRelic ? (e.tn || "Relic") : `${e.r || ""}${e.tier ? " • " + e.tier : ""}`}</div>
            ${delta}
          </div>
        </button>
      `;
    }).join("");

    if (!sliced.length) pickerGrid.textContent = "No compatible items found.";
    pickerGrid.querySelectorAll(".pick-card").forEach(b => {
      b.addEventListener("click", () => {
        state.gear[key] = catalogToItem(sliced[Number(b.dataset.pidx)], isRelic);
        delete state.rolls[key];
        delete state.stars[key];
        delete state.sockets[key];
        inspectedKey = key;
        saveState();
        pickerModal.classList.remove("open");
        recalcAll();
        renderItemsView();
      });
    });
  }

  // ==================== MAIN SKILL RESOLVER & CALC ENGINE ====================
  function getClassActiveSkills() {
    const cls = CLASS_TREES[state.classId];
    if (!cls || !cls.nodes) return [];
    const nonRoot = cls.nodes.filter(n => n.spec !== null && n.n);
    const actives = nonRoot.filter(n => {
      const meta = (typeof SKILLS_META_BY_ID !== "undefined" && n.key) ? SKILLS_META_BY_ID[n.key] : null;
      const type = (meta?.type || n.t || "").toLowerCase();
      return type === "active" || type === "attack" || type === "spell" || (meta?.effects?.some(e => /damage/i.test(e.desc || "")));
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
      let best = list[0];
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
    const meta = (typeof SKILLS_META_BY_ID !== "undefined" && sk.key) ? SKILLS_META_BY_ID[sk.key] : null;
    const synergies = [];
    if (meta && Array.isArray(meta.synergy)) {
      for (const sy of meta.synergy) {
        const refNode = cls.nodes.find(n => n.key === sy.skill);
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
    return {
      name: sk.n,
      baseLvl: Math.max(1, state.skills[sk.i] || 1),
      meta,
      synergies
    };
  }

  function combatBuffs(equipped) {
    const cls = CLASS_TREES[state.classId];
    const buffs = [];
    const buildBuff = (id, meta, level, source) => {
      if (!meta.tags?.includes("Buff") && !meta.tags?.includes("Aura") && meta.id !== "unholyForm") return;
      const stats = meta.effects.flatMap(effect => {
        const sid = BUFF_STATS[effect.desc.trim().toLowerCase()];
        if (!sid || effect.mark !== "%") return [];
        const value = Number(effect.startingValue) + (level - 1) * Number(effect.perLevelValue ?? 0);
        return Number.isFinite(value) ? [{ sid, value }] : [];
      });
      if (stats.length) buffs.push({ id, name: meta.display, source, stats });
    };
    for (const node of cls?.nodes || []) {
      const meta = SKILLS_META_BY_ID[node.key];
      const level = Number(state.skills[node.i]) || 0;
      if (meta && level > 0) buildBuff(`skill:${meta.id}`, meta, level, cls.name);
    }
    for (const { overrideKey, item } of equipped) {
      (item.st || []).forEach((stat, index) => {
        if (!stat.spell) return;
        const roll = getRoll("", overrideKey, index, stat);
        const grantsSkill = stat.sid === "grant_spell";
        const triggersSkill = stat.sid?.startsWith("chance_when_") || stat.sid === "chance_after_each_kill";
        if ((!grantsSkill && !triggersSkill) || !(roll > 0)) return;
        const meta = SKILLS_META_BY_ID[stat.spell] || Object.values(SKILLS_META_BY_ID)
          .find(skill => skill.display.toLowerCase() === stat.spell.toLowerCase());
        const procLevel = stat.min2 == null ? 0 : Math.round((stat.min2 + (stat.max2 ?? stat.min2)) / 2);
        const level = grantsSkill ? roll : procLevel;
        if (meta && level > 0) buildBuff(`item:${overrideKey}:${item.k}:${meta.id}`, meta, level, item.name);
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
        state.config.activeBuffs[buff.id] = check.checked;
        saveState();
        recalcAll();
      });
      label.append(check, document.createTextNode(` ${buff.name} · ${buff.source}`));
      box.append(label);
    }
  }

  function runCalc(overrideSwap = null) {
    const equipped = [];
    for (const [k] of SLOT_KEYS) {
      const key = `slot:${k}`;
      if (state.gear[key] || (overrideSwap && overrideSwap.overrideKey === key)) {
        equipped.push({ overrideKey: key, item: state.gear[key] || { rarity: "empty", st: [] } });
      }
    }
    CHARM_CELLS.forEach((_, i) => {
      const key = `charm:${i}`;
      if (state.gear[key] || overrideSwap?.overrideKey === key) {
        equipped.push({ overrideKey: key, item: state.gear[key] || overrideSwap.item });
      }
    });
    const relics = [0, 1, 2, 3, 4].map(i => state.gear[`relic:${i}`]).filter(Boolean);

    const buffItems = equipped.map(entry => entry.overrideKey === overrideSwap?.overrideKey
      ? { ...entry, item: overrideSwap.item } : entry);
    const buffs = combatBuffs(buffItems);
    if (!overrideSwap) renderCombatBuffs(buffs);
    return window.PoBEngine.compute({
      stageId: state.level >= 90 ? "gear-5" : (state.level >= 40 ? "gear-3" : "gear-1"),
      equipped,
      relics,
      diffPenalty: state.diffPenalty,
      config: state.config,
      characterLevel: state.level,
      attributes: state.attributes,
      buffs: buffs.filter(buff => state.config.activeBuffs?.[buff.id]),
      mainSkillInfo: resolveMainSkillInfo(),
      overrideSwap,
      getRollFn: getRoll,
      hasRangeFn: hasRange,
      getStarsFn: (_, k) => state.stars[k] || 0,
      getSocketsFn: (_, k) => state.sockets[k] || []
    });
  }

  function recalcAll() {
    const spent = ATTRIBUTES.reduce((sum, attr) => sum + (state.attributes[attr] || 0), 0);
    document.getElementById("attribute-points-left").textContent = `${ATTRIBUTE_BUDGET - spent} / ${ATTRIBUTE_BUDGET} points left`;
    document.querySelectorAll("[data-attribute]").forEach(input => {
      const current = state.attributes[input.dataset.attribute] || 0;
      input.value = current;
      input.max = ATTRIBUTE_BUDGET - spent + current;
    });
    const t = runCalc();
    const spentSk = Object.values(state.skills).reduce((a, b) => a + b, 0);
    document.getElementById("top-skill-pts").textContent = `Skills: ${spentSk} / ${Math.min(100, state.level)}`;
    document.getElementById("top-inc-pts").textContent = `Inc: ${(state.incarnation || []).length}`;

    const resCls = v => v >= t.resCap ? "c-ok" : "c-bad";
    document.getElementById("sidebar-stats").innerHTML = `
      <div class="sf-row"><span class="sf-lbl">Skill (${t.skillDmgType}):</span><span class="sf-val" style="color:#fde68a">Lv ${t.skillEffLvl}</span></div>
      <div class="sf-row"><span class="sf-lbl">Average Hit:</span><span class="sf-val">${fmtCompact(t.avgHit)}</span></div>
      <div class="sf-row"><span class="sf-lbl">Skill DPS:</span><span class="sf-val c-gold">${fmtCompact(t.estDps)}</span></div>
      <div class="sf-row"><span class="sf-lbl">Attack / Cast Rate:</span><span class="sf-val">${t.aps}/s</span></div>
      <div class="sf-row"><span class="sf-lbl">Target Enemy:</span><span class="sf-val muted">${t.enemyLabel}</span></div>
      <div class="sf-row"><span class="sf-lbl">Crit Chance:</span><span class="sf-val">${t.crit}% (${t.critDmg}%)</span></div>
      <div class="sf-row"><span class="sf-lbl">Deadly / Crush:</span><span class="sf-val">${t.deadlyChance}% / ${t.crushing}%</span></div>
      <div class="sf-row"><span class="sf-lbl">+All / Phys Sk:</span><span class="sf-val">+${t.allSkills} / +${t.physSkills}</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl c-str">Strength:</span><span class="sf-val">${t.totalStr}</span></div>
      <div class="sf-row"><span class="sf-lbl c-dex">Dexterity:</span><span class="sf-val">${t.totalDex}</span></div>
      <div class="sf-row"><span class="sf-lbl c-int">Intelligence:</span><span class="sf-val">${t.totalInt}</span></div>
      <div class="sf-row"><span class="sf-lbl c-vit">Vitality:</span><span class="sf-val">${t.totalVit}</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl">Effective Hit Pool:</span><span class="sf-val c-ok">${fmtCompact(t.estEhp)}</span></div>
      <div class="sf-row"><span class="sf-lbl c-life">Total Life:</span><span class="sf-val">${fmtCompact(t.hp)}</span></div>
      <div class="sf-row"><span class="sf-lbl c-mana">Total Mana:</span><span class="sf-val">${fmtCompact(t.mana)}</span></div>
      <div class="sf-row"><span class="sf-lbl">Armor (Mit):</span><span class="sf-val">${fmtCompact(t.totalArmor)} (${t.armorMitPct}%)</span></div>
      <div class="sf-row"><span class="sf-lbl">Phys. Dmg Red.:</span><span class="sf-val">${t.dr}%</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl c-arc">Arcane Res:</span><span class="sf-val ${resCls(t.effArcane)}">${t.effArcane}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-fire">Fire Res:</span><span class="sf-val ${resCls(t.effFire)}">${t.effFire}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-cold">Cold Res:</span><span class="sf-val ${resCls(t.effCold)}">${t.effCold}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-light">Lightning Res:</span><span class="sf-val ${resCls(t.effLight)}">${t.effLight}%</span></div>
      <div class="sf-row"><span class="sf-lbl c-pois">Poison Res:</span><span class="sf-val ${resCls(t.effPoison)}">${t.effPoison}%</span></div>
      <div class="sf-sep"></div>
      <div class="sf-row"><span class="sf-lbl">Life Steal:</span><span class="sf-val ${t.lifeSteal >= 20 ? "c-ok" : "c-bad"}">${t.lifeSteal}% / 20%</span></div>
      <div class="sf-row"><span class="sf-lbl">Mana Steal:</span><span class="sf-val ${t.manaSteal >= 2 ? "c-ok" : "c-bad"}">${t.manaSteal}% / 2%</span></div>
      <div class="sf-row"><span class="sf-lbl">Move Speed:</span><span class="sf-val">+${t.moveSpeed}%</span></div>
    `;

    if (activeView === "view-calcs") renderCalcsView(t);
  }

  function renderCalcsView(preCalc = null) {
    const t = preCalc || runCalc();
    const r = k => Math.round((t.raw[k] || 0) * 10) / 10;
    const onlyNz = document.getElementById("calcs-only-nonzero").checked;
    const q = (document.getElementById("calcs-search")?.value || "").trim().toLowerCase();

    // Cada linha: [label, valorExibido, isZero, listaDeSidsParaBreakdown, extraSources?]
    const allBoxes = [
      { title: `Skill Hit Damage — ${t.skillName}`, cls: "c-off", rows: [
        ["Main Skill (Effective Lv)", `${t.skillName} (Lv ${t.skillEffLvl})`, false, ["all_skills_flat", "all_skills_flat_class", "physical_skills_flat"], t.skillSources],
        ["Skill Multiplier / Synergy", `${t.skillMultPct}% / +${t.synergyBonusPct}%`, false, [], t.skillSources],
        ["Average Hit Damage", fmtCompact(t.avgHit), false, ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "combat_damage_percent", "cond_bonus"], t.skillSources],
        ["Estimated Skill DPS", fmtCompact(t.estDps), false, ["attack_dmg_base", "enhanced_dmg_percent", "attack_dmg_percent", "additive_physical_dmg_flat", "combat_damage_percent", "cond_bonus"], t.skillSources],
        ["Enhanced Damage %", `+${t.ed}%`, t.ed === 0, ["enhanced_dmg_percent", "physical_dmg_percent", "physical_skill_dmg_percent"]],
        ["Attack Damage %", `+${t.attackDmgPct}%`, t.attackDmgPct === 0, ["attack_dmg_percent"]],
        ["Additive Physical", r("additive_physical_dmg_flat"), r("additive_physical_dmg_flat") === 0, ["additive_physical_dmg_flat"]],
        ["Ignore Target Defense", `${t.ignoreDef}%`, t.ignoreDef === 0, ["target_defense_ignored_percent"]],
        ["+All / Phys Skills", `+${t.allSkills} / +${t.physSkills}`, (t.allSkills + t.physSkills) === 0, ["all_skills_flat", "all_skills_flat_class", "physical_skills_flat"]]
      ]},
      { title: "Attack / Cast Rate & Sustain", cls: "c-off", rows: [
        ["Attacks per Second", `${t.aps}/s`, false, ["attacks_per_second_base", "attack_speed_percent", "total_attack_speed_percent"]],
        ["Attack Speed %", `+${t.ias}%`, t.ias === 0, ["attack_speed_percent", "total_attack_speed_percent"]],
        ["Faster Cast Rate", `+${t.fcr}%`, t.fcr === 0, ["faster_cast_rate_percent", "total_faster_cast_rate_percent"]],
        ["Cooldown Recovery", `+${t.cdr}%`, t.cdr === 0, ["cooldown_recovery_percent"]],
        ["Life Steal / Kill", `${t.lifeSteal}% / ${r("life_after_kill_flat")}`, t.lifeSteal === 0, ["life_stolen_per_hit_percent", "life_after_kill_flat"]],
        ["Mana Steal / Kill", `${t.manaSteal}% / ${r("mana_after_kill_flat")}`, t.manaSteal === 0, ["mana_stolen_per_hit_percent", "mana_after_kill_flat"]]
      ]},
      { title: "Crits, Blows & Ailments", cls: "c-off", rows: [
        ["Critical Strike Chance", `${t.crit}%`, t.crit === 0, ["critical_strike_chance_percent", "crit_chance_percent"]],
        ["Critical Strike Damage", `${t.critDmg}%`, false, ["critical_strike_dmg_percent", "crit_dmg_percent"]],
        ["Deadly Blow Chance", `${t.deadlyChance}%`, t.deadlyChance === 0, ["deadly_blow_chance_percent"]],
        ["Crushing Blow Chance", `${t.crushing}%`, t.crushing === 0, ["crushing_blow_chance_percent"]],
        ["Open Wounds", `${r("open_wound_chance_percent")}%`, r("open_wound_chance_percent") === 0, ["open_wound_chance_percent"]],
        ["Ailment Dmg / Crit", `${r("ailment_damage_percent")}% / ${r("ailment_critical_strike_chance_percent")}%`, r("ailment_damage_percent") === 0, ["ailment_damage_percent", "ailment_critical_strike_chance_percent"]],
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
      { title: "Life, Mana & Armour", cls: "c-def", rows: [
        ["Effective Hit Pool (eHP)", fmtCompact(t.estEhp), false, ["life_flat", "vitality_flat", "defense_base", "reduced_physical_dmg_taken_percent"]],
        ["Total Life", t.hp, false, ["life_flat", "life_percent", "vitality_flat"]],
        ["Total Mana", t.mana, false, ["mana_flat", "mana_percent", "energy_flat"]],
        ["Armor (Defense)", `${t.totalArmor} (${t.armorMitPct}%)`, false, ["defense_base", "enhanced_defense_percent", "armor_flat"]],
        ["Physical Dmg Reduction", `${t.dr}%`, t.dr === 0, ["reduced_physical_dmg_taken_percent", "reduced_all_dmg_taken_percent"]],
        ["Magic Dmg Reduction", `${t.magicDr}%`, t.magicDr === 0, ["reduced_magic_dmg_taken_percent", "reduced_all_dmg_taken_percent"]],
        ["Flat Dmg Reduced", r("reduced_dmg_taken_flat"), r("reduced_dmg_taken_flat") === 0, ["reduced_dmg_taken_flat"]]
      ]},
      { title: "5 Resistances & Avoidance", cls: "c-def", rows: [
        ["Arcane Resistance", `${t.effArcane}% (Cap ${t.resCap}%)`, false, ["arcane_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty" }]],
        ["Fire Resistance", `${t.effFire}% (Cap ${t.resCap}%)`, false, ["fire_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty" }]],
        ["Cold Resistance", `${t.effCold}% (Cap ${t.resCap}%)`, false, ["cold_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty" }]],
        ["Lightning Resistance", `${t.effLight}% (Cap ${t.resCap}%)`, false, ["lightning_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty" }]],
        ["Poison Resistance", `${t.effPoison}% (Cap ${t.resCap}%)`, false, ["poison_resist_percent", "all_resist_percent"], [{ value: t.diffPenalty, source: "Difficulty", name: "Difficulty Penalty" }]],
        ["Block / FHR", `${t.block}% / ${t.fhr}%`, (t.block + t.fhr) === 0, ["block_chance_base", "faster_hit_recovery_percent"]],
        ["Spell Suppression", `${r("suppress_spell_hits")}%`, r("suppress_spell_hits") === 0, ["suppress_spell_hits"]],
        ["Cannot Be Frozen", r("cannot_be_frozen_none") > 0 ? "Yes" : "No", r("cannot_be_frozen_none") === 0, ["cannot_be_frozen_none"]]
      ]},
      { title: "Elemental & Magic Skills", cls: "c-off", rows: [
        ["Magic Skill Dmg", `${r("magic_skill_dmg_percent")}%`, r("magic_skill_dmg_percent") === 0, ["magic_skill_dmg_percent"]],
        ["Arcane / Cold Skill Dmg", `${r("arcane_skill_dmg_percent")}% / ${r("cold_skill_dmg_percent")}%`, (r("arcane_skill_dmg_percent") + r("cold_skill_dmg_percent")) === 0, ["arcane_skill_dmg_percent", "cold_skill_dmg_percent"]],
        ["Fire / Poison Skill Dmg", `${r("fire_skill_dmg_percent")}% / ${r("poison_skill_dmg_percent")}%`, (r("fire_skill_dmg_percent") + r("poison_skill_dmg_percent")) === 0, ["fire_skill_dmg_percent", "poison_skill_dmg_percent"]],
        ["Lightning Skill Dmg", `${r("lightning_skill_dmg_percent")}%`, r("lightning_skill_dmg_percent") === 0, ["lightning_skill_dmg_percent"]],
        ["Ignore All Enemy Res", `${r("enemy_all_resist_percent")}%`, r("enemy_all_resist_percent") === 0, ["enemy_all_resist_percent"]]
      ]},
      { title: "Summoned (Summons / Sentries / Guardians)", cls: "c-sum", rows: [
        ["Summon Damage / Life", `${r("summon_dmg_percent")}% / ${r("summon_life_percent")}%`, (r("summon_dmg_percent") + r("summon_life_percent")) === 0, ["summon_dmg_percent", "summon_life_percent"]],
        ["Summon Res / DR", `${r("summon_all_resist_percent")}% / ${r("summon_reduced_dmg_taken_percent")}%`, r("summon_all_resist_percent") === 0, ["summon_all_resist_percent", "summon_reduced_dmg_taken_percent"]],
        ["Summon Amount / IAS", `+${r("summon_amount_flat")} / ${r("summon_attack_speed_percent")}%`, r("summon_amount_flat") === 0, ["summon_amount_flat", "summon_attack_speed_percent"]],
        ["Sentry Dmg / Amount", `${r("sentry_damage_percent")}% / +${r("sentry_amount")}`, r("sentry_damage_percent") === 0, ["sentry_damage_percent", "sentry_amount"]],
        ["Guardian Dmg / IAS", `${r("guardian_damage_percent")}% / ${r("guardian_attack_speed_percent")}%`, r("guardian_damage_percent") === 0, ["guardian_damage_percent", "guardian_attack_speed_percent"]]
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

    // Hover Source Breakdown estilo PoB (Print 3)
    container.querySelectorAll(".calc-row").forEach(el => {
      const info = rowDataMap[Number(el.dataset.calcRid)];
      el.addEventListener("mouseenter", e => {
        const srcs = t.getSources(info.sids, info.extra);
        let bodyHtml = "";
        if (!srcs.length) {
          bodyHtml = `<div class="muted" style="margin-top:4px;">Nenhuma fonte ativa (0)</div>`;
        } else {
          const trs = srcs.map(s => `<tr><td>${s.value > 0 ? "+" : ""}${s.value}</td><td>${s.source}</td><td>${s.name}</td></tr>`).join("");
          bodyHtml = `<table class="pob-breakdown-table"><thead><tr><th>Value</th><th>Source</th><th>Source Name</th></tr></thead><tbody>${trs}</tbody></table>`;
        }
        globalTip.style.borderColor = "#22c55e";
        globalTip.innerHTML = `<strong style="color:#4ade80">${info.label}: ${info.val}</strong>${bodyHtml}`;
        globalTip.classList.add("visible");
        posTip(globalTip, e);
      });
      el.addEventListener("mousemove", e => posTip(globalTip, e));
      el.addEventListener("mouseleave", () => {
        globalTip.classList.remove("visible");
        globalTip.style.borderColor = "#8a642c";
      });
    });
  }

  // ==================== CODEX VIEW ====================
  function renderCodexView() {
    const body = document.getElementById("codex-body");
    const q = (document.getElementById("codex-search").value || "").trim().toLowerCase();

    if (activeCodexTab === "cx-rw") {
      const list = FULL_RUNEWORDS.filter(rw => !q || `${rw.name} ${rw.runes.join(" ")} ${rw.bases.join(" ")}`.toLowerCase().includes(q));
      body.innerHTML = list.map(rw => `
        <div class="cx-card">
          <div class="cx-head"><span class="cx-title" style="color:#fb923c">${rw.name}</span><span class="cx-sub" style="margin-left:auto">${rw.sockets}s • Lv ${rw.lvl ?? "?"}</span></div>
          <div>${rw.runes.map(x => `<code>${x}</code>`).join(" ")}</div>
          <div class="cx-sub">Bases: ${rw.bases.join(", ")}</div>
        </div>
      `).join("");
    } else if (activeCodexTab === "cx-keys") {
      const list = FULL_KEYS.filter(k => !q || `${k.name} ${k.where} ${k.opens}`.toLowerCase().includes(q));
      body.innerHTML = list.map(k => `
        <div class="cx-card">
          <div class="cx-head">
            ${k.icon ? `<img class="cx-icon" src="${k.icon}" loading="lazy" />` : `<span class="cx-icon" style="display:flex;align-items:center;justify-content:center;">🗝️</span>`}
            <span class="cx-title">${k.name}</span>
          </div>
          <div class="cx-sub"><strong>Onde:</strong> ${k.where}</div>
          <div class="cx-sub"><strong>Abre:</strong> ${k.opens}</div>
        </div>
      `).join("");
    } else if (activeCodexTab === "cx-relics") {
      const list = FULL_RELICS.filter(r => !q || `${r.n} ${r.td || ""} ${(r.ln || []).join(" ")}`.toLowerCase().includes(q)).slice(0, 90);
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
      const list = FULL_AUGMENTS.filter(a => !q || `${a.n} ${a.d || ""}`.toLowerCase().includes(q));
      body.innerHTML = list.map(a => `
        <div class="cx-card">
          <div class="cx-title" style="color:#c084fc">✨ ${a.n}</div>
          <div class="cx-sub">${a.d || ""}</div>
        </div>
      `).join("");
    } else if (activeCodexTab === "cx-boss") {
      const list = FULL_BOSS_DROPS.filter(b => !q || `${b.boss} ${b.items.map(i => i.n).join(" ")}`.toLowerCase().includes(q));
      body.innerHTML = list.map(b => `
        <div class="cx-card">
          <div class="cx-title">👹 ${b.boss} (${b.items.length})</div>
          <div class="cx-sub">${b.items.map(i => i.n).join(" • ")}</div>
        </div>
      `).join("");
    } else if (activeCodexTab === "cx-filters") {
      const fls = [
        { id: "ff5j95ui", name: "Early Filter (Normal → Nightmare)", desc: "Armas comuns c/ Enhanced Damage + Charms" },
        { id: "wegkvkec", name: "Mid Filter (Late NM → Early Hell)", desc: "Satanics A–S + bases Boneweave DR" },
        { id: "ofj3evme", name: "Endgame Filter (Mid/Late Hell → Inferno)", desc: "Apenas Satanics S-Tier e afixos S-Tier" }
      ];
      body.innerHTML = fls.map(f => `
        <div class="cx-card">
          <div class="cx-title">${f.name}</div>
          <div class="cx-sub">${f.desc}</div>
          <button type="button" class="pob-btn gold cx-copy-f" data-fid="${f.id}">📋 Copiar Filtro</button>
        </div>
      `).join("");
      body.querySelectorAll(".cx-copy-f").forEach(b => {
        b.addEventListener("click", async () => {
          const txt = SLEEPYCAT_FILTERS[b.dataset.fid];
          if (txt) {
            await copySafe(txt);
            b.textContent = "✓ Copiado!";
            setTimeout(() => b.textContent = "📋 Copiar Filtro", 1600);
          }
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

  // Presets de Incarnation (só mostra se a classe atual tiver presets disponíveis)
  const presetSel = document.getElementById("tree-preset-select");
  function refreshTreePresets() {
    if (!presetSel) return;
    presetSel.innerHTML = `<option value="">Presets (Incarnation)...</option>`;
    if (state.classId === "class_21_butcher" && typeof BUTCHER_INCARNATION_PRESETS !== "undefined") {
      presetSel.style.display = "";
      BUTCHER_INCARNATION_PRESETS.forEach((p, i) => {
        const opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = `Butcher Preset: ${p.label} (${p.nodes.length} pts)`;
        presetSel.appendChild(opt);
      });
    } else {
      presetSel.style.display = "none";
    }
  }
  presetSel.addEventListener("change", () => {
    if (presetSel.value === "") return;
    const p = BUTCHER_INCARNATION_PRESETS[Number(presetSel.value)];
    if (p) {
      treeMode = "incarnation";
      document.getElementById("tree-mode-label").textContent = "Incarnation Tree";
      state.incarnation = [...p.nodes];
      saveState(); recalcAll(); centerTreeCamera(p.nodes);
    }
    presetSel.value = "";
  });

  // View Switching
  function switchView(viewId) {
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
  document.getElementById("btn-back-builds").addEventListener("click", () => { saveState(); showHomeScreen(); });
  document.getElementById("btn-save-build").addEventListener("click", () => {
    if (!currentBuildId) { openSaveModal(); return; }
    saveState();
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
  document.getElementById("bm-rename").addEventListener("click", () => {
    const found = buildsLibrary.find(b => b.id === selectedHomeId);
    if (!found) return;
    renameInput.value = found.name || "";
    renameModal.classList.add("open");
    renameInput.focus();
    renameInput.select();
  });
  const applyRename = () => {
    const found = buildsLibrary.find(b => b.id === selectedHomeId);
    const val = (renameInput.value || "").trim();
    if (found && val) {
      found.name = val;
      if (found.data) found.data.name = val;
      found.updatedAt = Date.now();
      persistLibrary();
      renderHomeList();
    }
    renameModal.classList.remove("open");
  };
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
  document.getElementById("tree-reset-btn").addEventListener("click", () => { state[treeMode] = []; saveState(); recalcAll(); drawTree(); });
  document.getElementById("tree-center-btn").addEventListener("click", () => centerTreeCamera());
  document.getElementById("tree-zoom-in").addEventListener("click", () => { cams[treeMode].zoom = Math.min(1.6, cams[treeMode].zoom * 1.25); drawTree(); });
  document.getElementById("tree-zoom-out").addEventListener("click", () => { cams[treeMode].zoom = Math.max(0.1, cams[treeMode].zoom * 0.8); drawTree(); });
  const tSearch = document.getElementById("tree-search-input");
  tSearch.addEventListener("input", () => { treeSearch = tSearch.value.trim().toLowerCase(); drawTree(); });
  tSearch.addEventListener("keydown", e => {
    if (e.key === "Enter" && treeSearch) {
      const m = TREES[treeMode].nodes.find(n => `${n.n || ""} ${(n.e || []).join(" ")}`.toLowerCase().includes(treeSearch));
      if (m) centerTreeCamera([m.i]);
    }
  });

  // Skills & Items buttons
  document.getElementById("skills-reset-btn").addEventListener("click", () => { state.skills = {}; state.subskills = {}; saveState(); populateMainSkillSelect(); recalcAll(); renderSkillsView(); });
  document.getElementById("items-clear-all").addEventListener("click", () => { state.gear = {}; state.rolls = {}; state.stars = {}; state.sockets = {}; state.augment = null; saveState(); recalcAll(); renderItemsView(); });
  document.getElementById("btn-organize-charms").addEventListener("click", () => {
    const changed = organizeCharms();
    if (changed) {
      saveState();
      recalcAll();
      renderItemsView();
    }
    document.getElementById("charm-layout-status").textContent = changed
      ? "Charms organized." : "No better layout found.";
  });

  document.getElementById("btn-pick-augment").addEventListener("click", () => openPicker("augment", "Augment", "augment"));

  // Picker modal
  document.getElementById("picker-close").addEventListener("click", () => pickerModal.classList.remove("open"));
  pickerModal.addEventListener("click", e => { if (e.target === pickerModal) pickerModal.classList.remove("open"); });
  pickerSearch.addEventListener("input", renderPickerList);
  document.getElementById("picker-clear-slot").addEventListener("click", () => {
    if (!pickerCtx) return;
    if (pickerCtx.fslot === "augment") state.augment = null;
    else { delete state.gear[pickerCtx.key]; delete state.rolls[pickerCtx.key]; delete state.stars[pickerCtx.key]; delete state.sockets[pickerCtx.key]; }
    saveState(); pickerModal.classList.remove("open"); recalcAll(); renderItemsView();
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
    renderPentagramModal();
  });

  // Calcs & Codex
  document.getElementById("calcs-only-nonzero").addEventListener("change", () => renderCalcsView());
  const calcsSearchEl = document.getElementById("calcs-search");
  if (calcsSearchEl) calcsSearchEl.addEventListener("input", () => renderCalcsView());
  document.querySelectorAll("#codex-nav .pob-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#codex-nav .pob-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); activeCodexTab = b.dataset.cx; renderCodexView();
  }));
  document.getElementById("codex-search").addEventListener("input", renderCodexView);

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
        state = Object.assign(defaultState(), JSON.parse(decodeURIComponent(escape(atob(raw.slice(5))))));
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
            const f = FULL_CATALOG.find(c => c.k === tk);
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
            res = { ok: true, current: "1.4.0", latest: "1.4.0", hasUpdate: false, noReleaseYet: true };
          } else {
            const rel = await r.json();
            const latest = String(rel.tag_name || "1.4.0").replace(/^v/i, "");
            const exe = (rel.assets || []).find(a => /\.exe$/i.test(a.name));
            res = { ok: true, current: "1.4.0", latest, hasUpdate: latest !== "1.4.0", releaseUrl: rel.html_url, downloadUrl: exe?.browser_download_url, filename: exe?.name };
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

  // Init: abre direto na tela inicial de Builds (estilo PoB!)
  showHomeScreen();
})();
