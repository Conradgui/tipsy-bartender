// Canonical Runtime Adapter — Phase Canonical Runtime Integration (CRI).
//
// 职责（与 C.1A Node-only adapter 区分）：
//   这是小程序「运行时」真正加载链的组件。它把包内同步副本
//   `miniprogram/data/catalog.js`（唯一手写事实源是 `data/catalog.v1.json`，
//   由 scripts/sync-catalog.js 单向同步进包为 .js 模块，规避微信运行时 require('.json') 失败）
//   转换为 Legacy `Drink` 结构，
//   供现有 5 屏 UI / 交互 / 收藏 / 行为数据消费。
//
// 设计红线（来自用户审批）：
//   - 不引入 AJV 进 runtime（轻量结构校验足够）。
//   - flavor 五维 numeric 1-2→弱 / 3→中 / 4-5→强；绝不输出 轻柔/适中/浓烈。
//   - moodTags 用「旧 6 标签」映射（relax→放松 / happy→开心 / lively→社交 /
//     quiet→独处）；微醺（deprecated）不出现；治愈→quiet→独处。
//     原因：Discover 页 MOODS 用旧 6 标签且以 moodTags.indexOf(mood) 匹配，
//     4 标签映射会破坏 4/6 按钮匹配。
//   - quickFacts 原样复制，never regenerate。
//   - recipe 配料名来自 ingredient-catalog；0.5 piece→「半个」特殊处理。
//   - collectionIds[0]→单个 collection（保证 3/3/2 分布由 canonical 顺序决定）。
//   - 任何加载/校验/适配失败 → 自动回退 fallback（不得静默返空）。
//
// 本文件不引用 wx / storage / behavior，保证可在 Node 下被 CRI 测试直接 require。
import type { Drink } from './drinks';

// ---------------------------------------------------------------------------
// 静态映射表
// ---------------------------------------------------------------------------

// 配料 id → 中文名（与 data/ingredient-catalog.v1.json 保持一致；运行时同步副本
// 缺失时作为兜底，保证 Expansion 前 8 杯稳定解析）。
export const INGREDIENT_NAMES: Record<string, string> = {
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
  water: '水',
};

// 旧 6 标签（Discover 实际使用的 UI 标签）。微醺/治愈不在此映射结果中。
export const MOOD_LABEL: Record<string, string> = {
  relax: '放松',
  happy: '开心',
  lively: '热闹',
  quiet: '安静',
};

export const SCENE_LABEL: Record<string, string> = {
  home: '在家',
  party: '聚会',
  outdoor: '户外',
  after_meal: '餐后',
};

export const COLLECTION_LABEL: Record<string, string> = {
  classic_must: '经典必喝',
  light_fresh: '清爽易饮',
  flavor_explore: '风味进阶',
};

export const BASE_SPIRIT_LABEL: Record<string, string> = {
  gin: '金酒',
  whiskey: '威士忌',
  rum: '朗姆',
  vodka: '伏特加',
  sake: '清酒',
  tequila: '龙舌兰',
  brandy: '白兰地',
};

export const UNIT_CN: Record<string, string> = {
  ml: 'ml',
  cl: 'cl',
  oz: 'oz',
  piece: '个',
  wedge: '角',
  cube: '块',
  leaf: '片',
  drop: '滴',
  tsp: '茶匙',
  tbsp: '汤匙',
};

// liquid 兜底（仅当 canonical presentation.liquid 为空或不在已注册色板中）。
export const LIQUID_FALLBACK: Record<string, string> = {
  highball: 'citrus',
  rocks: 'classic',
  coupe: 'berry',
  collins: 'citrus',
};

// 已注册 liquid 色板键（与 tokens.LIQUID 保持一致）。未注册的 liquid 不在其中 → 回退，避免 LIQUID[d.liquid] 为 undefined 致全页崩溃。
export const LIQUID_KEYS: Record<string, number> = {
  classic: 1, citrus: 1, tea: 1, berry: 1, grass: 1,
  grapefruit: 1, bitter: 1, amber: 1, ginger: 1, tropical: 1, sake: 1, clear: 1
};

// ---------------------------------------------------------------------------
// 基础转换
// ---------------------------------------------------------------------------

// flavor 数值 → 等级（禁 轻柔/适中/浓烈）。
export function level(n: number | null | undefined): '弱' | '中' | '强' {
  if (n == null) return '弱';
  if (n <= 2) return '弱';
  if (n === 3) return '中';
  return '强';
}

// 结构化 amount → 展示文本。
export function amountText(amount: any): string {
  if (!amount) return '';
  const qt = amount.quantityType;
  if (qt === 'to_top_up' || qt === 'text') return amount.text || '';
  const u = UNIT_CN[amount.unit] || amount.unit || '';
  // 0.5 个（piece）→ 「半个」特殊处理
  if (amount.unit === 'piece' && amount.value === 0.5) return '半个';
  const v = amount.value;
  return `${v} ${u}`.trim();
}

// 解析 ingredient-catalog 的 id→name（优先同步副本，缺失回退内嵌表）。
export function loadIngredientNames(): Record<string, string> {
  try {
    // 相对本文件（miniprogram/utils/）→ miniprogram/data/
    const cat = require('../data/ingredient-catalog.js');
    const m: Record<string, string> = {};
    for (const i of cat.ingredients || []) m[i.id] = i.name;
    if (Object.keys(m).length > 0) return m;
  } catch (_e) {
    /* 回退到内嵌表 */
  }
  return INGREDIENT_NAMES;
}

// ---------------------------------------------------------------------------
// 单杯适配
// ---------------------------------------------------------------------------

interface CanonicalDrink {
  identity: { id: string; name: string; enName: string };
  classification: { primaryBaseSpirit: string; baseSpirits: string[]; category: string; glass: string };
  recipe: { ingredients: any[]; steps: string[]; estimatedMinutes?: number; difficulty?: number; requiredTools?: string[] };
  sensoryProfile: { alcoholIntensity: number; sweetness: number; sourness: number; bitterness: number; body?: number | null; refreshment: number };
  recommendationFeatures: { desiredStates: string[]; scenes: string[] };
  presentation: { liquid?: string | null; colorHex?: string | null; quickFacts: string[]; visual?: { assetPath?: string; sourceBatch?: string; sourceSlot?: string; generatedAt?: string } };
  content: { summary: string; reasons: any[]; story: string; altText: string; collectionIds: string[] };
}

export function adaptDrink(d: CanonicalDrink, ingredientNames?: Record<string, string>): Drink {
  const names = ingredientNames || loadIngredientNames();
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

  const recipe = (d.recipe.ingredients || []).map((ing: any) => ({
    name: names[ing.ingredientId] || ing.ingredientId,
    amount: amountText(ing.amount),
  }));

  const liquid = (pres.liquid && LIQUID_KEYS[pres.liquid]) ? pres.liquid : (LIQUID_FALLBACK[cls.glass] || 'classic');

  return {
    id: d.identity.id,
    name: d.identity.name,
    enName: d.identity.enName,
    category: cls.category,
    baseSpirit: BASE_SPIRIT_LABEL[cls.primaryBaseSpirit] || cls.primaryBaseSpirit,
    glass: cls.glass,
    liquid,
    visual: (pres.visual && pres.visual.assetPath) ? pres.visual.assetPath : '',
    moodTags: (reco.desiredStates || []).map((s: string) => MOOD_LABEL[s]).filter(Boolean),
    quickFacts: pres.quickFacts || [],
    summary: content.summary,
    reasons: (content.reasons || []).map((r: any) => (typeof r === 'string' ? r : r.text)),
    flavor,
    scenarios: (reco.scenes || []).map((s: string) => SCENE_LABEL[s]).filter(Boolean),
    recipe,
    steps: d.recipe.steps || [],
    story: content.story,
    altText: content.altText,
    estimatedMinutes: (d.recipe && typeof d.recipe.estimatedMinutes === 'number') ? d.recipe.estimatedMinutes : 0,
    difficulty: (d.recipe && typeof d.recipe.difficulty === 'number') ? d.recipe.difficulty : 0,
    requiredTools: (d.recipe && Array.isArray(d.recipe.requiredTools)) ? d.recipe.requiredTools : [],
    collection: (content.collectionIds || []).map((c: string) => COLLECTION_LABEL[c]).filter(Boolean)[0] || '',
  } as Drink;
}

// ---------------------------------------------------------------------------
// Guard（轻量，禁 AJV）
// ---------------------------------------------------------------------------

// 轻量 Canonical 结构校验：拒绝 draft / 重复 id / 缺关键字段。
export function canonicalGuard(catalog: any): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!catalog || !Array.isArray(catalog.drinks) || catalog.drinks.length === 0) {
    errors.push('catalog.drinks 缺失或为空');
    return { ok: false, errors };
  }
  const seen = new Set<string>();
  for (const d of catalog.drinks) {
    const id = d && d.identity && d.identity.id;
    if (!id) { errors.push('drink 缺少 identity.id'); continue; }
    if (seen.has(id)) errors.push(`重复 drink id: ${id}`);
    seen.add(id);
    if (d.provenance && d.provenance.reviewStatus !== 'approved') {
      errors.push(`非 approved 状态被拒: ${id} (${d.provenance.reviewStatus})`);
    }
    if (!d.classification || !d.classification.primaryBaseSpirit) errors.push(`${id}: 缺 primaryBaseSpirit`);
    if (!d.classification || !d.classification.glass) errors.push(`${id}: 缺 glass`);
    if (!Array.isArray(d.recipe && d.recipe.ingredients) || d.recipe.ingredients.length === 0) errors.push(`${id}: recipe.ingredients 为空`);
    if (!Array.isArray(d.recipe && d.recipe.steps) || d.recipe.steps.length === 0) errors.push(`${id}: recipe.steps 为空`);
    const sp = d.sensoryProfile || {};
    for (const k of ['sourness', 'sweetness', 'bitterness', 'alcoholIntensity', 'refreshment']) {
      if (typeof sp[k] !== 'number') errors.push(`${id}: sensoryProfile.${k} 非数值`);
    }
    const reco = d.recommendationFeatures || {};
    if (!Array.isArray(reco.desiredStates) || reco.desiredStates.length === 0) errors.push(`${id}: desiredStates 为空`);
    const c = d.content || {};
    if (!c.summary || !Array.isArray(c.reasons) || !c.reasons.length || !c.story || !c.altText) errors.push(`${id}: content 不完整`);
    if (!Array.isArray(c.collectionIds) || c.collectionIds.length === 0) errors.push(`${id}: collectionIds 为空`);
  }
  return { ok: errors.length === 0, errors };
}

// Legacy 输出校验：保证导出的 Drink 可被 5 屏安全消费。
export function legacyGuard(drink: any): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!drink.id) errors.push('id 为空');
  if (!drink.name) errors.push('name 为空');
  if (!drink.baseSpirit) errors.push('baseSpirit 为空');
  if (!drink.glass || !drink.liquid) errors.push('glass/liquid 为空');
  for (const k of ['酸', '甜', '苦', '烈', '清爽']) {
    if (!['弱', '中', '强'].includes(drink.flavor && drink.flavor[k])) errors.push(`flavor.${k} 非法: ${drink.flavor && drink.flavor[k]}`);
  }
  if (!Array.isArray(drink.recipe) || drink.recipe.length === 0) errors.push('recipe 为空');
  if (!Array.isArray(drink.steps) || drink.steps.length === 0) errors.push('steps 为空');
  if (!drink.collection) errors.push('collection 为空');
  return { ok: errors.length === 0, errors };
}

// ---------------------------------------------------------------------------
// 编排
// ---------------------------------------------------------------------------

// 纯函数：给定已解析 catalog → 适配后 Legacy 数组；任何 guard 失败抛错（供 fallback 捕获）。
export function buildDrinksFromCatalog(catalog: any, ingredientNames?: Record<string, string>): Drink[] {
  const g = canonicalGuard(catalog);
  if (!g.ok) throw new Error('canonical guard failed: ' + g.errors.join('; '));
  const names = ingredientNames || loadIngredientNames();
  const adapted = (catalog.drinks || []).map((d: CanonicalDrink) => adaptDrink(d, names));
  for (const d of adapted) {
    const lg = legacyGuard(d);
    if (!lg.ok) throw new Error(`legacy guard failed for ${d.id}: ` + lg.errors.join('; '));
  }
  if (adapted.length === 0) throw new Error('adapter 产出 0 杯');
  return adapted;
}

// 读取包内同步副本（相对 miniprogram/utils/ → miniprogram/data/）。失败返回 null。
export function loadCatalogOrNull(): any | null {
  try {
    return require('../data/catalog.js');
  } catch (_e) {
    return null;
  }
}

// 安全编排：catalogOrNull 无效/任意失败 → 返回 fallback（不得静默返空）。
export function resolveDrinks(catalogOrNull: any | null, fallback: Drink[]): Drink[] {
  if (!catalogOrNull) return fallback;
  try {
    return buildDrinksFromCatalog(catalogOrNull, loadIngredientNames());
  } catch (_e) {
    return fallback;
  }
}

// drinks.ts 使用：优先 catalog，失败回退 fallback。
export function buildDrinks(fallback: Drink[]): Drink[] {
  return resolveDrinks(loadCatalogOrNull(), fallback);
}
