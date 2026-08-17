// Canonical Runtime Adapter — Phase Canonical Runtime Integration (CRI).
// CommonJS runtime artifact (mirror of catalog-adapter.ts).
// Converts the in-package synced copy `miniprogram/data/catalog.js`
// into the Legacy `Drink` shape consumed by the 5 screens.
'use strict';

// 配料 id → 中文名（与 data/ingredient-catalog.v1.json 一致；副本缺失时兜底）。
var INGREDIENT_NAMES = {
  whiskey: '威士忌',
  gin: '金酒',
  rum: '白朗姆',
  vodka: '伏特加',
  sake: '清酒',
  tequila: '龙舌兰',
  'lemon-juice': '柠檬汁',
  lime: '青柠',
  'lime-juice': '青柠汁',
  'simple-syrup': '糖浆',
  'cranberry-juice': '蔓越莓汁',
  'egg-white': '蛋清',
  'angostura-bitters': '苦精',
  'tonic-water': '汤力水',
  'soda-water': '苏打水',
  'mint-leaf': '薄荷叶',
  cointreau: '君度',
  'citrus-vodka': '柑橘伏特加',
  'sugar-cube': '糖块',
  water: '水'
};

// 旧 6 标签映射（Discover 实际 UI 标签）；微醺/治愈不出现。
var MOOD_LABEL = { relax: '放松', happy: '开心', lively: '热闹', quiet: '安静' };
var SCENE_LABEL = { home: '在家', party: '聚会', outdoor: '户外', after_meal: '餐后' };
var COLLECTION_LABEL = { classic_must: '经典必喝', light_fresh: '清爽易饮', flavor_explore: '风味进阶' };
var BASE_SPIRIT_LABEL = {
  gin: '金酒', whiskey: '威士忌', rum: '朗姆', vodka: '伏特加', sake: '清酒', tequila: '龙舌兰', brandy: '白兰地'
};
var UNIT_CN = {
  ml: 'ml', cl: 'cl', oz: 'oz', piece: '个', wedge: '角', cube: '块', leaf: '片', drop: '滴', tsp: '茶匙', tbsp: '汤匙'
};
var LIQUID_FALLBACK = { highball: 'citrus', rocks: 'classic', coupe: 'berry', collins: 'citrus' };
// 已注册的 liquid 色板键（与 tokens.LIQUID 保持一致）。未注册的 liquid 不在其中 → 回退，避免 LIQUID[d.liquid] 为 undefined 致全页崩溃。
var LIQUID_KEYS = { classic: 1, citrus: 1, tea: 1, berry: 1, grass: 1, grapefruit: 1, bitter: 1, amber: 1, ginger: 1, tropical: 1, sake: 1, clear: 1 };

function level(n) {
  if (n == null) return '弱';
  if (n <= 2) return '弱';
  if (n === 3) return '中';
  return '强';
}

function amountText(amount) {
  if (!amount) return '';
  var qt = amount.quantityType;
  if (qt === 'to_top_up' || qt === 'text') return amount.text || '';
  var u = UNIT_CN[amount.unit] || amount.unit || '';
  if (amount.unit === 'piece' && amount.value === 0.5) return '半个';
  var v = amount.value;
  return ('' + v + ' ' + u).trim();
}

function loadIngredientNames() {
  try {
    var cat = require('../data/ingredient-catalog.js');
    var m = {};
    var list = (cat && cat.ingredients) || [];
    for (var i = 0; i < list.length; i++) m[list[i].id] = list[i].name;
    if (Object.keys(m).length > 0) return m;
  } catch (_e) { /* fallback */ }
  return INGREDIENT_NAMES;
}

function adaptDrink(d, ingredientNames) {
  var names = ingredientNames || loadIngredientNames();
  var sp = d.sensoryProfile;
  var cls = d.classification;
  var pres = d.presentation || {};
  var content = d.content;
  var reco = d.recommendationFeatures;

  var flavor = {
    酸: level(sp.sourness),
    甜: level(sp.sweetness),
    苦: level(sp.bitterness),
    烈: level(sp.alcoholIntensity),
    清爽: level(sp.refreshment)
  };

  var recipe = (d.recipe.ingredients || []).map(function (ing) {
    return { name: names[ing.ingredientId] || ing.ingredientId, amount: amountText(ing.amount) };
  });

  var liquid = (pres.liquid && LIQUID_KEYS[pres.liquid]) ? pres.liquid : (LIQUID_FALLBACK[cls.glass] || 'classic');

  return {
    id: d.identity.id,
    name: d.identity.name,
    enName: d.identity.enName,
    category: cls.category,
    baseSpirit: BASE_SPIRIT_LABEL[cls.primaryBaseSpirit] || cls.primaryBaseSpirit,
    glass: cls.glass,
    liquid: liquid,
    visual: (pres.visual && pres.visual.assetPath) ? pres.visual.assetPath : '',
    moodTags: (reco.desiredStates || []).map(function (s) { return MOOD_LABEL[s]; }).filter(Boolean),
    quickFacts: pres.quickFacts || [],
    summary: content.summary,
    reasons: (content.reasons || []).map(function (r) { return (typeof r === 'string' ? r : r.text); }),
    flavor: flavor,
    scenarios: (reco.scenes || []).map(function (s) { return SCENE_LABEL[s]; }).filter(Boolean),
    recipe: recipe,
    steps: d.recipe.steps || [],
    story: content.story,
    altText: content.altText,
    estimatedMinutes: (d.recipe && typeof d.recipe.estimatedMinutes === 'number') ? d.recipe.estimatedMinutes : 0,
    difficulty: (d.recipe && typeof d.recipe.difficulty === 'number') ? d.recipe.difficulty : 0,
    requiredTools: (d.recipe && Array.isArray(d.recipe.requiredTools)) ? d.recipe.requiredTools : [],
    collection: (content.collectionIds || []).map(function (c) { return COLLECTION_LABEL[c]; }).filter(Boolean)[0] || ''
  };
}

function canonicalGuard(catalog) {
  var errors = [];
  if (!catalog || !Array.isArray(catalog.drinks) || catalog.drinks.length === 0) {
    errors.push('catalog.drinks 缺失或为空');
    return { ok: false, errors: errors };
  }
  var seen = {};
  for (var i = 0; i < catalog.drinks.length; i++) {
    var d = catalog.drinks[i];
    var id = d && d.identity && d.identity.id;
    if (!id) { errors.push('drink 缺少 identity.id'); continue; }
    if (seen[id]) errors.push('重复 drink id: ' + id);
    seen[id] = true;
    if (d.provenance && d.provenance.reviewStatus !== 'approved') {
      errors.push('非 approved 状态被拒: ' + id + ' (' + d.provenance.reviewStatus + ')');
    }
    if (!d.classification || !d.classification.primaryBaseSpirit) errors.push(id + ': 缺 primaryBaseSpirit');
    if (!d.classification || !d.classification.glass) errors.push(id + ': 缺 glass');
    if (!Array.isArray(d.recipe && d.recipe.ingredients) || d.recipe.ingredients.length === 0) errors.push(id + ': recipe.ingredients 为空');
    if (!Array.isArray(d.recipe && d.recipe.steps) || d.recipe.steps.length === 0) errors.push(id + ': recipe.steps 为空');
    var sp = d.sensoryProfile || {};
    var dims = ['sourness', 'sweetness', 'bitterness', 'alcoholIntensity', 'refreshment'];
    for (var k = 0; k < dims.length; k++) {
      if (typeof sp[dims[k]] !== 'number') errors.push(id + ': sensoryProfile.' + dims[k] + ' 非数值');
    }
    var reco = d.recommendationFeatures || {};
    if (!Array.isArray(reco.desiredStates) || reco.desiredStates.length === 0) errors.push(id + ': desiredStates 为空');
    var c = d.content || {};
    if (!c.summary || !Array.isArray(c.reasons) || !c.reasons.length || !c.story || !c.altText) errors.push(id + ': content 不完整');
    if (!Array.isArray(c.collectionIds) || c.collectionIds.length === 0) errors.push(id + ': collectionIds 为空');
  }
  return { ok: errors.length === 0, errors: errors };
}

function legacyGuard(drink) {
  var errors = [];
  if (!drink.id) errors.push('id 为空');
  if (!drink.name) errors.push('name 为空');
  if (!drink.baseSpirit) errors.push('baseSpirit 为空');
  if (!drink.glass || !drink.liquid) errors.push('glass/liquid 为空');
  var fk = ['酸', '甜', '苦', '烈', '清爽'];
  for (var i = 0; i < fk.length; i++) {
    var fv = drink.flavor && drink.flavor[fk[i]];
    if (['弱', '中', '强'].indexOf(fv) < 0) errors.push('flavor.' + fk[i] + ' 非法: ' + fv);
  }
  if (!Array.isArray(drink.recipe) || drink.recipe.length === 0) errors.push('recipe 为空');
  if (!Array.isArray(drink.steps) || drink.steps.length === 0) errors.push('steps 为空');
  if (!drink.collection) errors.push('collection 为空');
  return { ok: errors.length === 0, errors: errors };
}

function buildDrinksFromCatalog(catalog, ingredientNames) {
  var g = canonicalGuard(catalog);
  if (!g.ok) throw new Error('canonical guard failed: ' + g.errors.join('; '));
  var names = ingredientNames || loadIngredientNames();
  var adapted = (catalog.drinks || []).map(function (d) { return adaptDrink(d, names); });
  for (var i = 0; i < adapted.length; i++) {
    var lg = legacyGuard(adapted[i]);
    if (!lg.ok) throw new Error('legacy guard failed for ' + adapted[i].id + ': ' + lg.errors.join('; '));
  }
  if (adapted.length === 0) throw new Error('adapter 产出 0 杯');
  return adapted;
}

function loadCatalogOrNull() {
  try {
    return require('../data/catalog.js');
  } catch (_e) {
    return null;
  }
}

function resolveDrinks(catalogOrNull, fallback) {
  if (!catalogOrNull) return fallback;
  try {
    return buildDrinksFromCatalog(catalogOrNull, loadIngredientNames());
  } catch (_e) {
    return fallback;
  }
}

function buildDrinks(fallback) {
  return resolveDrinks(loadCatalogOrNull(), fallback);
}

module.exports = {
  INGREDIENT_NAMES: INGREDIENT_NAMES,
  MOOD_LABEL: MOOD_LABEL,
  SCENE_LABEL: SCENE_LABEL,
  COLLECTION_LABEL: COLLECTION_LABEL,
  BASE_SPIRIT_LABEL: BASE_SPIRIT_LABEL,
  UNIT_CN: UNIT_CN,
  LIQUID_KEYS: LIQUID_KEYS,
  LIQUID_FALLBACK: LIQUID_FALLBACK,
  level: level,
  amountText: amountText,
  loadIngredientNames: loadIngredientNames,
  adaptDrink: adaptDrink,
  canonicalGuard: canonicalGuard,
  legacyGuard: legacyGuard,
  buildDrinksFromCatalog: buildDrinksFromCatalog,
  loadCatalogOrNull: loadCatalogOrNull,
  resolveDrinks: resolveDrinks,
  buildDrinks: buildDrinks
};
