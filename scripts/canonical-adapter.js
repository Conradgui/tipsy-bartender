'use strict';
/*
 * scripts/canonical-adapter.js — Phase C.1A Node-only Canonical→Legacy adapter.
 * Produces a Legacy `Drink` shape equivalent to miniprogram/utils/drinks.ts, for NODE PARITY
 * comparison ONLY. It is NOT imported by, and never loaded into, the mini-program runtime.
 *
 * Key rules (R4 / plan §D):
 *  - flavor five dims: numeric 1-2→弱 / 3→中 / 4-5→强. NEVER emit 轻柔/适中/浓烈/偏酸/酸甜均衡/偏甜.
 *  - bitterness / refreshment MUST be mapped (Detail Flavor Profile parity).
 *  - body (null in draft) is NOT mapped into Legacy flavor.
 *  - moodTags from desiredStates reverse-map (relax→放松 …); 微醺 is deprecated and NEVER appears.
 *  - liquid fallback by glass when presentation.liquid is null.
 *  - quickFacts copied verbatim (R4 Fix 6): never regenerate from structured fields.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

const MOOD_LABEL = { relax: '放松', happy: '开心', lively: '热闹', quiet: '安静' };
const SCENE_LABEL = { home: '在家', party: '聚会', outdoor: '户外', after_meal: '餐后' };
const COLLECTION_LABEL = { classic_must: '经典必喝', light_fresh: '清爽易饮', flavor_explore: '风味进阶' };
const BASE_SPIRIT_LABEL = {
  gin: '金酒', whiskey: '威士忌', rum: '朗姆', vodka: '伏特加', sake: '清酒', tequila: '龙舌兰',
};
const UNIT_CN = {
  ml: 'ml', cl: 'cl', oz: 'oz', piece: '个', wedge: '角', cube: '块', leaf: '片', drop: '滴', tsp: '茶匙', tbsp: '汤匙',
};
const LIQUID_FALLBACK = { highball: 'citrus', rocks: 'classic', coupe: 'berry', collins: 'citrus' };

function level(n) {
  if (n == null) return null;
  if (n <= 2) return '弱';
  if (n === 3) return '中';
  return '强';
}

function amountText(amount) {
  if (!amount) return '';
  const qt = amount.quantityType;
  if (qt === 'to_top_up' || qt === 'text') return amount.text || '';
  const u = UNIT_CN[amount.unit] || amount.unit || '';
  const v = amount.value;
  return `${v} ${u}`.trim();
}

function loadIngredientNames() {
  const cat = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'ingredient-catalog.v1.json'), 'utf8'));
  const m = {};
  for (const i of cat.ingredients) m[i.id] = i.name;
  return m;
}

/**
 * Adapt one Canonical drink to a Legacy `Drink` (for Node parity only).
 * @param {object} d Canonical drink
 * @param {object} [ingredientNames] id→name map
 */
function adaptDrink(d, ingredientNames) {
  ingredientNames = ingredientNames || loadIngredientNames();
  const sp = d.sensoryProfile;
  const cls = d.classification;
  const pres = d.presentation || {};
  const content = d.content;
  const reco = d.recommendationFeatures;

  const flavor = {
    酸: level(sp.sourness),
    甜: level(sp.sweetness),
    苦: level(sp.bitterness),
    烈: level(sp.alcoholIntensity),
    清爽: level(sp.refreshment),
  };

  const recipe = (d.recipe.ingredients || []).map((ing) => ({
    name: ingredientNames[ing.ingredientId] || ing.ingredientId,
    amount: amountText(ing.amount),
  }));

  const liquid = pres.liquid || LIQUID_FALLBACK[cls.glass] || 'classic';

  return {
    id: d.identity.id,
    name: d.identity.name,
    enName: d.identity.enName,
    category: cls.category,
    baseSpirit: BASE_SPIRIT_LABEL[cls.primaryBaseSpirit] || cls.primaryBaseSpirit,
    glass: cls.glass,
    liquid,
    moodTags: (reco.desiredStates || []).map((s) => MOOD_LABEL[s]).filter(Boolean),
    quickFacts: pres.quickFacts || [],
    summary: content.summary,
    reasons: (content.reasons || []).map((r) => (typeof r === 'string' ? r : r.text)),
    flavor,
    scenarios: (reco.scenes || []).map((s) => SCENE_LABEL[s]).filter(Boolean),
    recipe,
    steps: d.recipe.steps || [],
    story: content.story,
    altText: content.altText,
    collection: (content.collectionIds || []).map((c) => COLLECTION_LABEL[c]).filter(Boolean)[0] || '',
  };
}

function adaptCatalog(catalog, ingredientNames) {
  return (catalog.drinks || []).map((d) => adaptDrink(d, ingredientNames));
}

// CLI: produce scripts/fixtures/adapted-legacy.json
if (require.main === module) {
  const catalog = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'catalog.migration-draft.v1.json'), 'utf8'));
  const names = loadIngredientNames();
  const legacy = adaptCatalog(catalog, names);
  const out = path.join(__dirname, 'fixtures', 'adapted-legacy.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(legacy, null, 2) + '\n');
  console.log(`adapted ${legacy.length} drinks → ${out}`);
}

module.exports = { adaptDrink, adaptCatalog, level, amountText, MOOD_LABEL, SCENE_LABEL, COLLECTION_LABEL, BASE_SPIRIT_LABEL, LIQUID_FALLBACK };
