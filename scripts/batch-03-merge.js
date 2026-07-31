// Batch 03 merge: 30 -> 50 drinks.
// 严格符合 data/drinks.schema.v1.json (approved 准入)。
// 用法: node scripts/batch-03-merge.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const catPath = path.join(ROOT, 'data/catalog.v1.json');
const ingPath = path.join(ROOT, 'data/ingredient-catalog.v1.json');
const srcPath = path.join(ROOT, 'data/source-registry.v1.json');

const catalog = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const ing = JSON.parse(fs.readFileSync(ingPath, 'utf8'));
const src = JSON.parse(fs.readFileSync(srcPath, 'utf8'));

// ---------- 1. 新配料 (9) ----------
const newIngredients = [
  { id: 'chartreuse', name: '查特酒', category: 'liqueur' },
  { id: 'absinthe', name: '苦艾酒', category: 'spirit' },
  { id: 'peychaud-bitters', name: '裴乔苦精', category: 'bitters' },
  { id: 'falernum', name: '法勒南糖浆', category: 'syrup' },
  { id: 'passion-fruit-juice', name: '百香果', category: 'juice' },
  { id: 'grapefruit-juice', name: '西柚汁', category: 'juice' },
  { id: 'cola', name: '可乐', category: 'mixer' },
  { id: 'creme-de-menthe', name: '白薄荷酒', category: 'liqueur' },
  { id: 'pisco', name: '皮斯科', category: 'spirit' },
  { id: 'nutmeg', name: '肉豆蔻', category: 'garnish' }
];

// ---------- 2. 新来源键 (~30) ----------
const newSources = {
  'src-iba-gimlet': { title: 'IBA — Gimlet', url: 'https://iba-world.com/iba-cocktail/gimlet/', type: 'official', reliability: 'high' },
  'src-diffords-gimlet': { title: "Difford's Guide — Gimlet", url: 'https://www.diffordsguide.com/cocktails/recipe/1540/gimlet', type: 'professional', reliability: 'high' },
  'src-diffords-last-word': { title: "Difford's Guide — Last Word", url: 'https://www.diffordsguide.com/cocktails/recipe/2011/last-word', type: 'professional', reliability: 'high' },
  'src-punch-last-word': { title: 'Punch — The Last Word', url: 'https://punchdrink.com/recipes/the-last-word/', type: 'professional', reliability: 'high' },
  'src-iba-martini': { title: 'IBA — Martini (gin)', url: 'https://iba-world.com/iba-cocktail/martini/', type: 'official', reliability: 'high' },
  'src-diffords-martini': { title: "Difford's Guide — Gin Martini", url: 'https://www.diffordsguide.com/cocktails/recipe/2463/gin-martini', type: 'professional', reliability: 'high' },
  'src-iba-sazerac': { title: 'IBA — Sazerac', url: 'https://iba-world.com/iba-cocktail/sazerac/', type: 'official', reliability: 'high' },
  'src-diffords-sazerac': { title: "Difford's Guide — Sazerac", url: 'https://www.diffordsguide.com/cocktails/recipe/1991/sazerac', type: 'professional', reliability: 'high' },
  'src-iba-rob-roy': { title: 'IBA — Rob Roy', url: 'https://iba-world.com/iba-cocktail/rob-roy/', type: 'official', reliability: 'high' },
  'src-diffords-rob-roy': { title: "Difford's Guide — Rob Roy", url: 'https://www.diffordsguide.com/cocktails/recipe/1347/rob-roy', type: 'professional', reliability: 'high' },
  'src-iba-irish-coffee': { title: 'IBA — Irish Coffee', url: 'https://iba-world.com/iba-cocktail/irish-coffee/', type: 'official', reliability: 'high' },
  'src-diffords-irish-coffee': { title: "Difford's Guide — Irish Coffee", url: 'https://www.diffordsguide.com/cocktails/recipe/1251/irish-coffee', type: 'professional', reliability: 'high' },
  'src-diffords-jungle-bird': { title: "Difford's Guide — Jungle Bird", url: 'https://www.diffordsguide.com/cocktails/recipe/1306/jungle-bird', type: 'professional', reliability: 'high' },
  'src-punch-jungle-bird': { title: 'Punch — Jungle Bird', url: 'https://punchdrink.com/recipes/jungle-bird/', type: 'professional', reliability: 'high' },
  'src-diffords-zombie': { title: "Difford's Guide — Zombie", url: 'https://www.diffordsguide.com/cocktails/recipe/1218/zombie', type: 'professional', reliability: 'high' },
  'src-punch-zombie': { title: 'Punch — Zombie', url: 'https://punchdrink.com/recipes/zombie/', type: 'professional', reliability: 'high' },
  'src-diffords-hurricane': { title: "Difford's Guide — Hurricane", url: 'https://www.diffordsguide.com/cocktails/recipe/1602/hurricane', type: 'professional', reliability: 'high' },
  'src-diffords-painkiller': { title: "Difford's Guide — Painkiller", url: 'https://www.diffordsguide.com/cocktails/recipe/1618/painkiller', type: 'professional', reliability: 'high' },
  'src-punch-painkiller': { title: 'Punch — Painkiller', url: 'https://punchdrink.com/recipes/painkiller/', type: 'professional', reliability: 'high' },
  'src-iba-hemingway-daiquiri': { title: 'IBA — Hemingway Daiquiri', url: 'https://iba-world.com/iba-cocktail/hemingway-daiquiri/', type: 'official', reliability: 'high' },
  'src-diffords-hemingway-daiquiri': { title: "Difford's Guide — Hemingway Daiquiri", url: 'https://www.diffordsguide.com/cocktails/recipe/1330/hemingway-daiquiri', type: 'professional', reliability: 'high' },
  'src-iba-white-russian': { title: 'IBA — White Russian', url: 'https://iba-world.com/iba-cocktail/white-russian/', type: 'official', reliability: 'high' },
  'src-diffords-white-russian': { title: "Difford's Guide — White Russian", url: 'https://www.diffordsguide.com/cocktails/recipe/2462/white-russian', type: 'professional', reliability: 'high' },
  'src-iba-black-russian': { title: 'IBA — Black Russian', url: 'https://iba-world.com/iba-cocktail/black-russian/', type: 'official', reliability: 'high' },
  'src-diffords-black-russian': { title: "Difford's Guide — Black Russian", url: 'https://www.diffordsguide.com/cocktails/recipe/2460/black-russian', type: 'professional', reliability: 'high' },
  'src-diffords-sea-breeze': { title: "Difford's Guide — Sea Breeze", url: 'https://www.diffordsguide.com/cocktails/recipe/1482/sea-breeze', type: 'professional', reliability: 'high' },
  'src-punch-sea-breeze': { title: 'Punch — Sea Breeze', url: 'https://punchdrink.com/recipes/sea-breeze/', type: 'professional', reliability: 'high' },
  'src-diffords-tommy-margarita': { title: "Difford's Guide — Tommy's Margarita", url: 'https://www.diffordsguide.com/cocktails/recipe/1329/tommys-margarita', type: 'professional', reliability: 'high' },
  'src-diffords-batanga': { title: "Difford's Guide — Batanga", url: 'https://www.diffordsguide.com/cocktails/recipe/1352/batanga', type: 'professional', reliability: 'high' },
  'src-punch-batanga': { title: 'Punch — Batanga', url: 'https://punchdrink.com/recipes/batanga/', type: 'professional', reliability: 'high' },
  'src-diffords-ranch-water': { title: "Difford's Guide — Ranch Water", url: 'https://www.diffordsguide.com/cocktails/recipe/1387/ranch-water', type: 'professional', reliability: 'high' },
  'src-punch-ranch-water': { title: 'Punch — Ranch Water', url: 'https://punchdrink.com/recipes/ranch-water/', type: 'professional', reliability: 'high' },
  'src-diffords-brandy-crusta': { title: "Difford's Guide — Brandy Crusta", url: 'https://www.diffordsguide.com/cocktails/recipe/1288/brandy-crusta', type: 'professional', reliability: 'high' },
  'src-punch-brandy-crusta': { title: 'Punch — Brandy Crusta', url: 'https://punchdrink.com/recipes/brandy-crusta/', type: 'professional', reliability: 'high' },
  'src-iba-stinger': { title: 'IBA — Stinger', url: 'https://iba-world.com/iba-cocktail/stinger/', type: 'official', reliability: 'high' },
  'src-diffords-stinger': { title: "Difford's Guide — Stinger", url: 'https://www.diffordsguide.com/cocktails/recipe/2464/stinger', type: 'professional', reliability: 'high' },
  'src-iba-pisco-sour': { title: 'IBA — Pisco Sour', url: 'https://iba-world.com/iba-cocktail/pisco-sour/', type: 'official', reliability: 'high' },
  'src-diffords-pisco-sour': { title: "Difford's Guide — Pisco Sour", url: 'https://www.diffordsguide.com/cocktails/recipe/1385/pisco-sour', type: 'professional', reliability: 'high' }
};

// ---------- 3. 20 杯 (approved) ----------
// 说明：#20 由清酒高球 改为 皮斯科酸酒（用户要求不重复高球；皮斯科属白兰地系、非高球、IBA 权威）
const D = (o) => o;
const drinks = [
  D({
    identity: { id: 'gimlet', name: '金酒莱姆', enName: 'Gimlet' },
    classification: { primaryBaseSpirit: 'gin', baseSpirits: ['gin'], category: '经典酸酒', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'gin', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'simple-syrup', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入金酒、青柠汁与糖浆。', '摇匀至外层结霜。', '滤入冰镇鸡尾酒杯，柠檬皮装饰。'],
      estimatedMinutes: 4, difficulty: 1, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 2, sourness: 4, bitterness: 1, body: 2, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '金酒 60ml + 青柠汁 30ml 的酸酒结构，酸感主导、酒感中等偏强。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'happy'], scenes: ['home', 'party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '酸酒易饮、开胃，居家小酌与聚会前都可以。', confidence: 'high' } },
    presentation: { liquid: 'citrus', colorHex: null, quickFacts: ['约 22% 酒精度', '4 分钟', '柑橘酸酒'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '金酒与青柠的极简对话，酸得干净、收得利落。',
      reasons: [
        { text: '只有三样，摇出来就是一杯教科书级酸酒。', annotationRationale: 'gin+lime+syrup 经典酸酒三角', confidence: 'high' },
        { text: '青柠的酸把金酒的植物香托起来。', annotationRationale: '柑橘酸提升香气层次', confidence: 'high' }
      ],
      story: 'Gimlet 的起源说法不一，常见版本是 19 世纪英国海军为预防坏血病而将青柠汁与金酒混饮，后来演变为酒吧经典酸酒。',
      altText: '用玫瑰青柠糖浆即最传统的英式 Gimlet。',
      collectionIds: ['light_fresh'], barNotes: '传统配方用 Rose’s 青柠糖浆；用鲜青柠汁更清新，糖浆量可微调。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-gimlet', 'src-diffords-gimlet'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'last-word', name: '最后之言', enName: 'Last Word' },
    classification: { primaryBaseSpirit: 'gin', baseSpirits: ['gin'], category: '现代经典', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'gin', amount: { quantityType: 'exact', value: 22, unit: 'ml' }, optional: false },
        { ingredientId: 'chartreuse', amount: { quantityType: 'exact', value: 22, unit: 'ml' }, optional: false },
        { ingredientId: 'maraschino', amount: { quantityType: 'exact', value: 22, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 22, unit: 'ml' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入四种材料各等量。', '摇匀至结霜。', '滤入冰镇鸡尾酒杯，无需装饰。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 3, sourness: 3, bitterness: 2, body: 3, refreshment: 2,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '金酒+查特酒+马拉斯奇诺+青柠四等分，草本甜与酸平衡。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['happy', 'lively'], scenes: ['party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '复杂草本香气、风味进阶向，适合想探索的饮用者。', confidence: 'high' } },
    presentation: { liquid: 'classic', colorHex: null, quickFacts: ['约 26% 酒精度', '4 分钟', '四等分草本'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '金酒、查特酒、马拉斯奇诺、青柠——四样等量，谁也不抢谁。',
      reasons: [
        { text: '一口能喝到草本、果甜与酸的三重层次。', annotationRationale: '四等分带来平衡复杂', confidence: 'high' },
        { text: '风味进阶的经典门面，值得专程一试。', annotationRationale: '现代经典、复杂度高', confidence: 'high' }
      ],
      story: 'Last Word 出自 1920 年代底特律的 Last Word 酒吧，沉寂多年后被西雅图调酒师 Murray Stenson 重新发掘，成为现代经典。',
      altText: '想更甜可略增马拉斯奇诺。',
      collectionIds: ['flavor_explore'], barNotes: '查特酒（Chartreuse）是该酒灵魂，黄/绿查特酒均可，风味略有差异。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-last-word', 'src-punch-last-word'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'gin-martini', name: '金马天尼', enName: 'Gin Martini' },
    classification: { primaryBaseSpirit: 'gin', baseSpirits: ['gin'], category: '经典马天尼', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'gin', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'dry-vermouth', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false }
      ],
      steps: ['搅拌杯加冰，倒入金酒与干味美思。', '用吧勺缓缓搅拌至充分冷却。', '滤入冰镇马天尼杯，柠檬皮或橄榄装饰。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['bar_spoon', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 5, sweetness: 1, sourness: 1, bitterness: 2, body: 2, refreshment: 2,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '高比例金酒+少量干味美思，烈而干爽。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'lively'], scenes: ['home', 'party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '鸡尾酒之王，仪式感强，适合静心慢饮或开场。', confidence: 'high' } },
    presentation: { liquid: 'clear', colorHex: null, quickFacts: ['约 28% 酒精度', '4 分钟', '干爽烈酒'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '金酒为主、干味美思点缀——一杯关于克制的仪式。',
      reasons: [
        { text: '比例越大方越烈，自己说了算。', annotationRationale: 'gin:dry-vermouth 可调', confidence: 'high' },
        { text: '冷却到位才顺，搅拌比摇晃更柔。', annotationRationale: 'stirred 保质地', confidence: 'high' }
      ],
      story: 'Martini 的具体起源众说纷纭，普遍认为是 19 世纪 Martinez 一类的甜马天尼演变而来；金酒版（Dry Martini）在 20 世纪成为文化符号。',
      altText: '要更干可再减味美思，或仅用味美思涮杯。',
      collectionIds: ['classic_must'], barNotes: '经典比例约 5:1 至 6:1（金酒:干味美思）；柠檬皮装饰更清香，橄榄则更咸鲜。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-martini', 'src-diffords-martini'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'sazerac', name: '萨泽拉克', enName: 'Sazerac' },
    classification: { primaryBaseSpirit: 'whiskey', baseSpirits: ['whiskey'], category: '经典搅拌', glass: 'rocks' },
    recipe: {
      ingredients: [
        { ingredientId: 'whiskey', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'sugar-cube', amount: { quantityType: 'count', value: 1, unit: 'cube' }, optional: false },
        { ingredientId: 'peychaud-bitters', amount: { quantityType: 'dash', value: 3, unit: 'drop' }, optional: false },
        { ingredientId: 'absinthe', amount: { quantityType: 'to_taste', value: null, unit: null, text: '涮杯用少许' }, optional: false }
      ],
      steps: ['古典杯用苦艾酒涮杯后弃掉，杯中放糖块与裴乔苦精捣碎。', '另取搅拌杯加冰，倒入威士忌搅拌冷却。', '滤入涮过苦艾酒的古典杯，柠檬皮释香装饰。'],
      estimatedMinutes: 6, difficulty: 3, requiredTools: ['bar_spoon', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 5, sweetness: 2, sourness: 1, bitterness: 3, body: 4, refreshment: 1,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '威士忌基底+苦艾涮杯+裴乔苦精，烈、微苦、草本。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '高浓度搅拌烈酒、餐后慢饮向，风味进阶。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 30% 酒精度', '6 分钟', '涮杯烈酒'], servingTempC: null, glassVolumeMl: 180 },
    content: {
      summary: '苦艾酒涮杯、裴乔苦精点睛——新奥尔良最古老的一杯。',
      reasons: [
        { text: '苦艾的茴香只在杯壁留一缕香，不抢戏。', annotationRationale: 'absinthe rinse 控量', confidence: 'high' },
        { text: '威士忌的厚被苦精托住，喝着稳。', annotationRationale: 'stirred 高浓度', confidence: 'high' }
      ],
      story: 'Sazerac 常被称为美国最古老的鸡尾酒，源于 19 世纪新奥尔良，以品牌 Sazerac-de-Forge 干邑命名，后改以威士忌为基酒。',
      altText: '可用黑麦威士忌更辛香。',
      collectionIds: ['flavor_explore'], barNotes: '关键在苦艾酒只涮杯不入口；糖块可用少许水捣成糖浆再搅。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-sazerac', 'src-diffords-sazerac'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'rob-roy', name: '罗伯·罗伊', enName: 'Rob Roy' },
    classification: { primaryBaseSpirit: 'whiskey', baseSpirits: ['whiskey'], category: '经典搅拌', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'whiskey', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'sweet-vermouth', amount: { quantityType: 'exact', value: 20, unit: 'ml' }, optional: false },
        { ingredientId: 'angostura-bitters', amount: { quantityType: 'dash', value: 2, unit: 'drop' }, optional: false }
      ],
      steps: ['搅拌杯加冰，倒入威士忌、红味美思与苦精。', '搅拌冷却。', '滤入冰镇鸡尾酒杯，柠檬皮装饰。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['bar_spoon', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 3, sourness: 1, bitterness: 2, body: 3, refreshment: 1,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '威士忌+红味美思，甜润偏厚，曼哈顿的苏格兰版。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'lively'], scenes: ['home', 'party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '甜润搅拌烈酒，适合慢饮与社交开场。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 24% 酒精度', '4 分钟', '甜润搅拌'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '苏格兰威士忌版的曼哈顿，红味美思给它一点甜。',
      reasons: [
        { text: '和曼哈顿一个路子，但换了苏格兰的烟熏谷香。', annotationRationale: 'whiskey+sweet vermouth', confidence: 'high' },
        { text: '搅拌出来顺，不刺喉。', annotationRationale: 'stirred 柔顺', confidence: 'high' }
      ],
      story: 'Rob Roy 诞生于 1894 年纽约的 Waldorf 酒店，为同名轻歌剧首演而创，以苏格兰风味的威士忌取代黑麦/波本。',
      altText: '用干味美思即「干罗伯·罗伊」。',
      collectionIds: ['classic_must'], barNotes: '与曼哈顿比例相近（约 2:1 威士忌:红味美思）。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-rob-roy', 'src-diffords-rob-roy'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'irish-coffee', name: '爱尔兰咖啡', enName: 'Irish Coffee' },
    classification: { primaryBaseSpirit: 'whiskey', baseSpirits: ['whiskey'], category: '热饮', glass: 'highball' },
    recipe: {
      ingredients: [
        { ingredientId: 'whiskey', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'espresso', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'simple-syrup', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false },
        { ingredientId: 'cream', amount: { quantityType: 'to_top_up', value: null, unit: null, text: '表层浮奶油' }, optional: false }
      ],
      steps: ['预热玻璃杯，倒入热浓缩咖啡与糖浆搅匀。', '加入威士忌。', '表层缓缓淋上微微打发的鲜奶油（不搅拌，浮于上）。'],
      estimatedMinutes: 5, difficulty: 1, requiredTools: []
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 3, sourness: 1, bitterness: 2, body: 4, refreshment: 2,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '威士忌+热咖啡+奶油，温润甜苦平衡。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '热饮、餐后暖身，居家放松场景。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 14% 酒精度', '5 分钟', '热饮'], servingTempC: 65, glassVolumeMl: 200 },
    content: {
      summary: '热咖啡上漂着一层奶油，威士忌藏在底下慢慢暖。',
      reasons: [
        { text: '一口同时有咖啡香、酒香和奶油的滑。', annotationRationale: 'coffee+whiskey+cream 三层', confidence: 'high' },
        { text: '天冷或饭后喝正合适。', annotationRationale: '热饮餐后向', confidence: 'high' }
      ],
      story: 'Irish Coffee 由爱尔兰香农机场的酒保在 1940 年代为避寒旅客创制，后经旧金山 Buena Vista 酒吧推广至全球。',
      altText: '奶油别搅进去，才能喝到分层。',
      collectionIds: ['classic_must'], barNotes: '奶油要轻微打发到能浮住，用温杯避免过快降温。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-irish-coffee', 'src-diffords-irish-coffee'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'jungle-bird', name: '丛林鸟', enName: 'Jungle Bird' },
    classification: { primaryBaseSpirit: 'rum', baseSpirits: ['rum'], category: '经典 Tiki', glass: 'rocks' },
    recipe: {
      ingredients: [
        { ingredientId: 'dark-rum', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'campari', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'pineapple-juice', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'simple-syrup', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入全部材料。', '摇匀。', '滤入装满碎冰的古典杯，菠萝块装饰。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 3, sourness: 3, bitterness: 2, body: 3, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '黑朗姆+金巴利+菠萝+青柠，热带果香中带苦甜。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['happy', 'lively'], scenes: ['party', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: 'Tiki 果香热闹、聚会向，苦甜平衡不腻。', confidence: 'high' } },
    presentation: { liquid: 'tropical', colorHex: null, quickFacts: ['约 18% 酒精度', '4 分钟', 'Tiki 果香'], servingTempC: null, glassVolumeMl: 180 },
    content: {
      summary: '菠萝的甜撞上金巴利的苦，热带里藏一点狡黠。',
      reasons: [
        { text: '金巴利让这杯 Tiki 不平庸，收口干净。', annotationRationale: 'campari 苦甜平衡', confidence: 'high' },
        { text: '果香足、酒精感低，聚会好入口。', annotationRationale: 'tiki 易饮', confidence: 'high' }
      ],
      story: 'Jungle Bird 创于 1970 年代吉隆坡的 Hilton 酒吧，是少数加入金巴利的 Tiki 酒，后来被西方调酒圈重新发现。',
      altText: '不想太苦就略减金巴利。',
      collectionIds: ['light_fresh'], barNotes: '碎冰杯更 Tiki；黑朗姆风味更厚，白朗姆更轻。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-jungle-bird', 'src-punch-jungle-bird'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'zombie', name: '僵尸', enName: 'Zombie' },
    classification: { primaryBaseSpirit: 'rum', baseSpirits: ['rum'], category: '经典 Tiki', glass: 'collins' },
    recipe: {
      ingredients: [
        { ingredientId: 'dark-rum', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'rum', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'falernum', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'grenadine', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false },
        { ingredientId: 'angostura-bitters', amount: { quantityType: 'dash', value: 2, unit: 'drop' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入所有液体材料。', '摇匀。', '滤入装满碎冰的高身杯，薄荷与吸管装饰。'],
      estimatedMinutes: 8, difficulty: 3, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 4, sourness: 3, bitterness: 1, body: 4, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '双朗姆+青柠+法勒南+石榴，强而果甜，Tiki 重杯。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['lively', 'happy'], scenes: ['party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '高浓度 Tiki、派对重杯，风味进阶。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 25% 酒精度', '8 分钟', '强 Tiki'], servingTempC: null, glassVolumeMl: 300 },
    content: {
      summary: '双份朗姆叠出来的热带重锤，好喝但要慢。',
      reasons: [
        { text: '果甜盖得住高酒精，容易喝快。', annotationRationale: 'rum-heavy tiki', confidence: 'high' },
        { text: '法勒南带一点香料感，比普通 Tiki 更复杂。', annotationRationale: 'falernum 香料', confidence: 'high' }
      ],
      story: 'Zombie 由 Tiki 之父 Donn Beach 于 1930 年代创制，据称一位顾客连喝数杯后像僵尸般踉跄离店，因而得名；原版含多种朗姆与秘密香料。',
      altText: '传说一天别超过两杯。',
      collectionIds: ['flavor_explore'], barNotes: '原版配方复杂且极烈，这里用通用版；法勒南（falernum）提供杏仁+香料甜。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-zombie', 'src-punch-zombie'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'hurricane', name: '飓风', enName: 'Hurricane' },
    classification: { primaryBaseSpirit: 'rum', baseSpirits: ['rum'], category: '经典 Tiki', glass: 'collins' },
    recipe: {
      ingredients: [
        { ingredientId: 'rum', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'dark-rum', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'passion-fruit-juice', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'lemon-juice', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'grenadine', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入全部材料。', '摇匀。', '滤入装满冰的高身杯，橙片与樱桃装饰。'],
      estimatedMinutes: 5, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 4, sourness: 3, bitterness: 1, body: 3, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '朗姆+百香果+柠檬+石榴，果甜主导热带。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['happy', 'lively'], scenes: ['party', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '热带果香、派对易饮向。', confidence: 'high' } },
    presentation: { liquid: 'tropical', colorHex: null, quickFacts: ['约 18% 酒精度', '5 分钟', '热带果香'], servingTempC: null, glassVolumeMl: 300 },
    content: {
      summary: '新奥尔良狂欢节同名的那杯，百香果色的热带风暴。',
      reasons: [
        { text: '百香果的香把朗姆裹得很甜很顺。', annotationRationale: 'passion fruit 主导', confidence: 'high' },
        { text: '杯大冰多，派对端着就有气氛。', annotationRationale: 'collins 大杯', confidence: 'high' }
      ],
      story: 'Hurricane 创于 1940 年代新奥尔良的 Pat O’Brien’s 酒吧，为消化过剩朗姆而调出，因杯形如飓风灯得名，后成为波旁街狂欢标配。',
      altText: '缺百香果可用芒果/木瓜泥替代。',
      collectionIds: ['light_fresh'], barNotes: '传统用飓风杯；百香果糖浆或果泥皆可，注意甜度。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-hurricane'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'painkiller', name: '止痛药', enName: 'Painkiller' },
    classification: { primaryBaseSpirit: 'rum', baseSpirits: ['rum'], category: '经典 Tiki', glass: 'highball' },
    recipe: {
      ingredients: [
        { ingredientId: 'rum', amount: { quantityType: 'exact', value: 60, unit: 'ml' }, optional: false },
        { ingredientId: 'pineapple-juice', amount: { quantityType: 'exact', value: 90, unit: 'ml' }, optional: false },
        { ingredientId: 'orange-juice', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false },
        { ingredientId: 'coconut-cream', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'nutmeg', amount: { quantityType: 'to_taste', value: null, unit: null, text: '现磨点缀' }, optional: true }
      ],
      steps: ['摇酒壶加冰，倒入朗姆与三种果汁/椰浆。', '摇匀。', '滤入装满冰的高杯，现磨肉豆蔻点缀。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 2, sweetness: 4, sourness: 2, bitterness: 1, body: 3, refreshment: 4,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '朗姆+菠萝+橙+椰浆，低酒精热带奶香。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'happy'], scenes: ['outdoor', 'party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '低酒精、热带清爽易饮，度假感强。', confidence: 'high' } },
    presentation: { liquid: 'tropical', colorHex: null, quickFacts: ['约 12% 酒精度', '4 分钟', '椰香热带'], servingTempC: null, glassVolumeMl: 240 },
    content: {
      summary: '菠萝、橙和椰浆把朗姆泡成一杯海岛处方。',
      reasons: [
        { text: '椰香让它喝起来像液体旅游。', annotationRationale: 'coconut cream 热带', confidence: 'high' },
        { text: '酒精低，白天慢慢喝也不上头。', annotationRationale: 'rum 60ml 稀释大', confidence: 'high' }
      ],
      story: 'Painkiller 创于 1970 年代英属维尔京群岛的 Soggy Dollar Bar，是当地朗姆文化的招牌；其名字与配方受商标保护。',
      altText: '肉豆蔻是灵魂，别省。',
      collectionIds: ['light_fresh'], barNotes: '与 Piña Colada 为近亲；用椰浆（coconut cream）而非椰奶更厚。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-painkiller', 'src-punch-painkiller'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'hemingway-daiquiri', name: '海明威代基里', enName: 'Hemingway Daiquiri' },
    classification: { primaryBaseSpirit: 'rum', baseSpirits: ['rum'], category: '经典酸酒', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'rum', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 25, unit: 'ml' }, optional: false },
        { ingredientId: 'grapefruit-juice', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'maraschino', amount: { quantityType: 'exact', value: 10, unit: 'ml' }, optional: false }
      ],
      steps: ['摇酒壶加冰，倒入全部材料。', '用力摇匀至结霜。', '滤入冰镇鸡尾酒杯。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 2, sourness: 4, bitterness: 2, body: 2, refreshment: 4,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '朗姆+青柠+西柚+马拉斯奇诺，比原版 Daiquiri 更酸更果。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'happy'], scenes: ['home', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '清爽酸酒、西柚增层，易饮向。', confidence: 'high' } },
    presentation: { liquid: 'citrus', colorHex: null, quickFacts: ['约 20% 酒精度', '4 分钟', '西柚酸酒'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '代基里加一勺西柚汁，酸里多一分苦香。',
      reasons: [
        { text: '西柚让这杯比普通代基里更有棱角。', annotationRationale: 'grapefruit 增层', confidence: 'high' },
        { text: '冰镇、利落，饭前开胃刚好。', annotationRationale: '酸酒清爽', confidence: 'high' }
      ],
      story: 'Hemingway Daiquiri（又称 Papa Doble）据称为海明威在古巴哈瓦那的 El Floridita 酒吧定制——他不喜甜，故去掉糖浆、加大西柚与朗姆。',
      altText: '原版无糖浆，甜度靠马拉斯奇诺。',
      collectionIds: ['light_fresh'], barNotes: '西柚汁用鲜榨最好；怕酸可微加糖浆。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-hemingway-daiquiri', 'src-diffords-hemingway-daiquiri'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'white-russian', name: '白俄', enName: 'White Russian' },
    classification: { primaryBaseSpirit: 'vodka', baseSpirits: ['vodka'], category: '奶油', glass: 'rocks' },
    recipe: {
      ingredients: [
        { ingredientId: 'vodka', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'coffee-liqueur', amount: { quantityType: 'exact', value: 20, unit: 'ml' }, optional: false },
        { ingredientId: 'cream', amount: { quantityType: 'to_top_up', value: null, unit: null, text: '淋面' }, optional: false }
      ],
      steps: ['古典杯加冰，倒入伏特加与咖啡利口酒。', '轻轻搅匀。', '表层缓缓淋上鲜奶油。'],
      estimatedMinutes: 3, difficulty: 1, requiredTools: []
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 4, sourness: 1, bitterness: 2, body: 4, refreshment: 1,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '伏特加+咖啡利口酒+奶油，甜润奶香。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '甜润奶油杯、餐后放松向。', confidence: 'high' } },
    presentation: { liquid: 'classic', colorHex: null, quickFacts: ['约 18% 酒精度', '3 分钟', '咖啡奶香'], servingTempC: null, glassVolumeMl: 180 },
    content: {
      summary: '伏特加与咖啡利口酒打底，奶油浮在上面慢慢化。',
      reasons: [
        { text: '一口咖啡甜混着奶滑，像液体甜点。', annotationRationale: 'coffee+cream', confidence: 'high' },
        { text: '不用摇，三层倒好就成。', annotationRationale: 'build 免工具', confidence: 'high' }
      ],
      story: 'White Russian 由 1960 年代推广（名称呼应以伏特加为代表的「白色」俄国），因电影《大 Lebowski》主角而风靡流行文化。',
      altText: '奶油不搅更分得清层次。',
      collectionIds: ['classic_must'], barNotes: '可用牛奶代奶油更轻；冰要足以免过快稀释。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-white-russian', 'src-diffords-white-russian'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'black-russian', name: '黑俄', enName: 'Black Russian' },
    classification: { primaryBaseSpirit: 'vodka', baseSpirits: ['vodka'], category: '奶油', glass: 'rocks' },
    recipe: {
      ingredients: [
        { ingredientId: 'vodka', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'coffee-liqueur', amount: { quantityType: 'exact', value: 20, unit: 'ml' }, optional: false }
      ],
      steps: ['古典杯加冰，倒入伏特加与咖啡利口酒。', '用吧勺轻轻搅匀。'],
      estimatedMinutes: 2, difficulty: 1, requiredTools: ['bar_spoon']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 3, sourness: 1, bitterness: 3, body: 3, refreshment: 1,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '伏特加+咖啡利口酒，无奶油更烈更苦甜。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '简单咖啡烈酒、餐后向。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 24% 酒精度', '2 分钟', '咖啡烈酒'], servingTempC: null, glassVolumeMl: 180 },
    content: {
      summary: '白俄去掉奶油，只剩伏特加和咖啡利口酒的硬核版。',
      reasons: [
        { text: '两样一搅，咖啡苦甜直接上来。', annotationRationale: 'vodka+coffee liqueur', confidence: 'high' },
        { text: '比白俄更烈，睡前一口刚好。', annotationRationale: '无奶油更 concentrated', confidence: 'high' }
      ],
      story: 'Black Russian 由比利时调酒师 Gustave Tops 于 1949 年在布鲁塞尔的 Hotel Metropole 创制，以当时俄国（伏特加）意象命名。',
      altText: '加奶油即白俄。',
      collectionIds: ['classic_must'], barNotes: '冰多些更顺；咖啡利口酒以 Kahlúa 最常见。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-black-russian', 'src-diffords-black-russian'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'sea-breeze', name: '海微风', enName: 'Sea Breeze' },
    classification: { primaryBaseSpirit: 'vodka', baseSpirits: ['vodka'], category: '经典长饮', glass: 'highball' },
    recipe: {
      ingredients: [
        { ingredientId: 'vodka', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'cranberry-juice', amount: { quantityType: 'exact', value: 90, unit: 'ml' }, optional: false },
        { ingredientId: 'grapefruit-juice', amount: { quantityType: 'exact', value: 30, unit: 'ml' }, optional: false }
      ],
      steps: ['高杯加满冰，倒入伏特加。', '加入蔓越莓汁与西柚汁。', '用吧勺轻搅，西柚片装饰。'],
      estimatedMinutes: 3, difficulty: 1, requiredTools: ['bar_spoon']
    },
    sensoryProfile: { alcoholIntensity: 2, sweetness: 3, sourness: 3, bitterness: 1, body: 2, refreshment: 4,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '伏特加+蔓越莓+西柚，清爽微酸甜长饮。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'happy'], scenes: ['home', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '低酒精清爽长饮、夏日户外向。', confidence: 'high' } },
    presentation: { liquid: 'berry', colorHex: null, quickFacts: ['约 11% 酒精度', '3 分钟', '蔓越莓长饮'], servingTempC: null, glassVolumeMl: 240 },
    content: {
      summary: '蔓越莓的红配西柚的酸，一杯粉色的海风。',
      reasons: [
        { text: '西柚的苦让甜不腻，喝着透。', annotationRationale: 'grapefruit 平衡', confidence: 'high' },
        { text: '伏特加只是托底，轻松无负担。', annotationRationale: 'vodka 低比例', confidence: 'high' }
      ],
      story: 'Sea Breeze 是 Cape Codder（伏特加+蔓越莓）加西柚汁的变体，1970 年代由果汁品牌推广而定型，成为美式经典长饮。',
      altText: '全用西柚汁即 Greyhound。',
      collectionIds: ['light_fresh'], barNotes: '西柚汁比例可调；用汽水补满即气泡版。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-sea-breeze', 'src-punch-sea-breeze'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'tommy-margarita', name: '汤米玛格丽特', enName: "Tommy's Margarita" },
    classification: { primaryBaseSpirit: 'tequila', baseSpirits: ['tequila'], category: '经典酸酒', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'tequila', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 25, unit: 'ml' }, optional: false },
        { ingredientId: 'agave-syrup', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false }
      ],
      steps: ['杯口用青柠抹湿再沾盐边（可选）。', '摇酒壶加冰，倒入龙舌兰、青柠汁与龙舌兰糖浆。', '摇匀滤入冰镇杯。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 3, sourness: 4, bitterness: 1, body: 2, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '龙舌兰+青柠+龙舌兰糖浆，酸酒微甜。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['happy', 'lively'], scenes: ['party', 'home'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '玛格丽特干净版、聚会开胃向。', confidence: 'high' } },
    presentation: { liquid: 'citrus', colorHex: null, quickFacts: ['约 20% 酒精度', '4 分钟', '龙舌兰酸酒'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '玛格丽特去掉橙酒，只留龙舌兰、青柠和龙舌兰糖浆。',
      reasons: [
        { text: '龙舌兰糖浆和基酒同源，甜得特别顺。', annotationRationale: 'agave syrup 同源', confidence: 'high' },
        { text: '比经典玛格丽特更干净，龙舌兰味更突出。', annotationRationale: '无 triple sec', confidence: 'high' }
      ],
      story: 'Tommy’s Margarita 由旧金山 Tommy’s Mexican Restaurant 的 Julio Bermejo 推广，以 100% 龙舌兰糖浆取代传统的橙酒与 triple sec，被视为更纯粹的玛格丽特。',
      altText: '盐边是灵魂，但可省。',
      collectionIds: ['classic_must'], barNotes: '用 100% 龙舌兰糖浆；经典玛格丽特则用 triple sec。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-tommy-margarita'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'batanga', name: '巴坦加', enName: 'Batanga' },
    classification: { primaryBaseSpirit: 'tequila', baseSpirits: ['tequila'], category: '经典长饮', glass: 'highball' },
    recipe: {
      ingredients: [
        { ingredientId: 'tequila', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'cola', amount: { quantityType: 'to_top_up', value: null, unit: null, text: '补满' }, optional: false },
        { ingredientId: 'lime', amount: { quantityType: 'count', value: 1, unit: 'wedge' }, optional: false }
      ],
      steps: ['高杯加满冰，倒入龙舌兰。', '挤入青柠角，补满可乐。', '用搅拌用的长勺（连青柠角一起）轻搅。'],
      estimatedMinutes: 3, difficulty: 1, requiredTools: ['bar_spoon']
    },
    sensoryProfile: { alcoholIntensity: 2, sweetness: 3, sourness: 2, bitterness: 1, body: 2, refreshment: 4,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '龙舌兰+可乐+青柠，轻松气泡长饮。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'happy'], scenes: ['home', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '低酒精易饮长饮、居家户外向。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 11% 酒精度', '3 分钟', '龙舌兰可乐'], servingTempC: null, glassVolumeMl: 240 },
    content: {
      summary: '龙舌兰兑可乐，墨西哥的「自由古巴」。',
      reasons: [
        { text: '可乐的气泡把龙舌兰的草香带出来。', annotationRationale: 'cola 气泡', confidence: 'high' },
        { text: '两样加青柠，谁都调得出来。', annotationRationale: 'tequila+cola+lime', confidence: 'high' }
      ],
      story: 'Batanga 是墨西哥经典 highball，由传奇调酒师 Don Javier Delgado Corona 在 Tequila 镇的 La Capilla 酒吧长期供应，标志性地把搅拌勺留在杯里。',
      altText: '青柠角别扔，搅着喝。',
      collectionIds: ['light_fresh'], barNotes: '与 Cuba Libre 同理，仅基酒换成龙舌兰。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-batanga', 'src-punch-batanga'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'ranch-water', name: '牧场水', enName: 'Ranch Water' },
    classification: { primaryBaseSpirit: 'tequila', baseSpirits: ['tequila'], category: '经典长饮', glass: 'highball' },
    recipe: {
      ingredients: [
        { ingredientId: 'tequila', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 20, unit: 'ml' }, optional: false },
        { ingredientId: 'soda-water', amount: { quantityType: 'to_top_up', value: null, unit: null, text: '补满' }, optional: false }
      ],
      steps: ['高杯加满冰，倒入龙舌兰与青柠汁。', '补满苏打水。', '用吧勺轻搅，青柠角装饰。'],
      estimatedMinutes: 3, difficulty: 1, requiredTools: ['bar_spoon']
    },
    sensoryProfile: { alcoholIntensity: 2, sweetness: 1, sourness: 3, bitterness: 1, body: 1, refreshment: 5,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '龙舌兰+青柠+苏打，极简无糖气泡水。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'outdoor'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '无糖清爽气泡、夏日解渴向。', confidence: 'high' } },
    presentation: { liquid: 'clear', colorHex: null, quickFacts: ['约 10% 酒精度', '3 分钟', '无糖气泡'], servingTempC: null, glassVolumeMl: 240 },
    content: {
      summary: '龙舌兰、青柠、苏打——一杯几乎没甜味的清爽。',
      reasons: [
        { text: '没有糖浆，全靠气泡和青柠提神。', annotationRationale: 'soda only 无糖', confidence: 'high' },
        { text: '酒精低、零负担，白天也能喝。', annotationRationale: '低酒精清爽', confidence: 'high' }
      ],
      story: 'Ranch Water 源自美国得州西部，据称由调酒师 Kevin Williamson 在 Alpine 的 Ranch 餐厅推广，是 Tequila 版的高球（soda 版）。',
      altText: '用 Topo Chico 气泡水最地道。',
      collectionIds: ['light_fresh'], barNotes: '可加少许龙舌兰糖浆变甜版；核心是无糖苏打。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-ranch-water', 'src-punch-ranch-water'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'brandy-crusta', name: '白兰地脆皮', enName: 'Brandy Crusta' },
    classification: { primaryBaseSpirit: 'brandy', baseSpirits: ['brandy'], category: '经典搅拌', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'brandy', amount: { quantityType: 'exact', value: 45, unit: 'ml' }, optional: false },
        { ingredientId: 'orange-curacao', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'lemon-juice', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'simple-syrup', amount: { quantityType: 'exact', value: 5, unit: 'ml' }, optional: false },
        { ingredientId: 'absinthe', amount: { quantityType: 'to_taste', value: null, unit: null, text: '涮杯用少许' }, optional: false },
        { ingredientId: 'angostura-bitters', amount: { quantityType: 'dash', value: 2, unit: 'drop' }, optional: false }
      ],
      steps: ['鸡尾酒杯用苦艾酒涮杯，杯口沾糖边。', '搅拌杯加冰，倒入白兰地、橙库拉索、柠檬汁、糖浆与苦精。', '搅拌冷却，滤入涮杯。', '柠檬螺旋皮垂入杯中。'],
      estimatedMinutes: 7, difficulty: 3, requiredTools: ['bar_spoon', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 3, sourness: 3, bitterness: 2, body: 3, refreshment: 2,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '白兰地+橙库拉索+柠檬+苦艾涮杯，酸甜柑橘搅拌。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax', 'lively'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '前驱酸酒、风味进阶搅拌向。', confidence: 'high' } },
    presentation: { liquid: 'amber', colorHex: null, quickFacts: ['约 24% 酒精度', '7 分钟', '柑橘搅拌'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '杯口一圈糖、杯里白兰地与橙酒，19 世纪的精致前菜酒。',
      reasons: [
        { text: '糖边先甜，酒里柑橘随后，层次清楚。', annotationRationale: 'sugar rim + citrus', confidence: 'high' },
        { text: '苦艾只涮杯，香不抢味。', annotationRationale: 'absinthe rinse', confidence: 'high' }
      ],
      story: 'Brandy Crusta 由新奥尔良调酒师 Joseph Santini 于 1850 年代创制，被认为是现代酸酒与马天尼杯装饰的先驱之一。',
      altText: '糖边可省，但少了灵魂。',
      collectionIds: ['flavor_explore'], barNotes: '糖边用细砂糖；柠檬螺旋皮是标志装饰。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-diffords-brandy-crusta', 'src-punch-brandy-crusta'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'stinger', name: '斯汀格', enName: 'Stinger' },
    classification: { primaryBaseSpirit: 'brandy', baseSpirits: ['brandy'], category: '经典搅拌', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'brandy', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'creme-de-menthe', amount: { quantityType: 'exact', value: 20, unit: 'ml' }, optional: false }
      ],
      steps: ['搅拌杯加冰，倒入白兰地与白薄荷酒。', '搅拌冷却。', '滤入冰镇鸡尾酒杯。'],
      estimatedMinutes: 4, difficulty: 2, requiredTools: ['bar_spoon', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 4, sweetness: 3, sourness: 1, bitterness: 1, body: 3, refreshment: 2,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '白兰地+白薄荷酒，凉甜薄荷搅拌。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['relax'], scenes: ['home', 'after_meal'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '薄荷凉甜餐后向，经典易做。', confidence: 'high' } },
    presentation: { liquid: 'classic', colorHex: null, quickFacts: ['约 26% 酒精度', '4 分钟', '薄荷凉甜'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '白兰地兑白薄荷酒，一口清凉收尾。',
      reasons: [
        { text: '薄荷的凉从喉咙滑下去，很适合饭后。', annotationRationale: 'creme-de-menthe 薄荷', confidence: 'high' },
        { text: '两样一搅，没有比这更省事。', annotationRationale: '两料搅拌', confidence: 'high' }
      ],
      story: 'Stinger 在 19 世纪末已见于美国调酒书，20 世纪中叶因社交名流圈（如《The Stinger》相关文化）而成为经典的餐后薄荷烈酒。',
      altText: '白薄荷酒才清亮，绿薄荷酒偏甜。',
      collectionIds: ['classic_must'], barNotes: '传统用白薄荷酒（white crème de menthe）保持通透。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-stinger', 'src-diffords-stinger'], reviewStatus: 'approved' }
  }),
  D({
    identity: { id: 'pisco-sour', name: '皮斯科酸酒', enName: 'Pisco Sour' },
    classification: { primaryBaseSpirit: 'brandy', baseSpirits: ['brandy'], category: '经典酸酒', glass: 'coupe' },
    recipe: {
      ingredients: [
        { ingredientId: 'pisco', amount: { quantityType: 'exact', value: 50, unit: 'ml' }, optional: false },
        { ingredientId: 'lime-juice', amount: { quantityType: 'exact', value: 25, unit: 'ml' }, optional: false },
        { ingredientId: 'simple-syrup', amount: { quantityType: 'exact', value: 15, unit: 'ml' }, optional: false },
        { ingredientId: 'egg-white', amount: { quantityType: 'count', value: 1, unit: 'piece' }, optional: false },
        { ingredientId: 'angostura-bitters', amount: { quantityType: 'dash', value: 3, unit: 'drop' }, optional: true }
      ],
      steps: ['摇酒壶（干摇）加皮斯科、青柠汁、糖浆与蛋清，无冰用力摇。', '加冰再摇至结霜。', '滤入冰镇杯，液面点三滴苦精作装饰。'],
      estimatedMinutes: 5, difficulty: 2, requiredTools: ['shaker', 'strainer']
    },
    sensoryProfile: { alcoholIntensity: 3, sweetness: 3, sourness: 4, bitterness: 1, body: 3, refreshment: 3,
      annotationMeta: { methodVersion: 'sensory-v1', rationale: '皮斯科（葡萄白兰地）+青柠+糖浆+蛋清，酸酒绵密。', confidence: 'high' } },
    recommendationFeatures: { desiredStates: ['happy', 'relax'], scenes: ['home', 'party'],
      annotationMeta: { methodVersion: 'reco-v1', rationale: '南美国民酸酒、绵密易饮向。', confidence: 'high' } },
    presentation: { liquid: 'citrus', colorHex: null, quickFacts: ['约 20% 酒精度', '5 分钟', '绵密酸酒'], servingTempC: null, glassVolumeMl: 120 },
    content: {
      summary: '秘鲁的国民酸酒，蛋清打出一层绵密泡沫。',
      reasons: [
        { text: '干摇让蛋清起泡，入口像丝绸。', annotationRationale: 'dry shake 起泡', confidence: 'high' },
        { text: '皮斯科果香配青柠，酸和果都很正。', annotationRationale: 'pisco+lime', confidence: 'high' }
      ],
      story: 'Pisco Sour 由秘鲁调酒师 Víctor Morris 于 1920 年代在利马创制，以国产皮斯科烈酒为基，后成为秘鲁与智利的国饮象征（两国皆声称起源）。',
      altText: '苦精点三滴是经典装饰。',
      collectionIds: ['classic_must'], barNotes: '皮斯科是葡萄蒸馏白兰地；怕生蛋可用蛋白粉替代。'
    },
    provenance: { recipeConfidence: 'high', sources: ['src-iba-pisco-sour', 'src-diffords-pisco-sour'], reviewStatus: 'approved' }
  })
];

// ---------- 合并 ----------
// 防重复：若存在同名 id 跳过（保护已有 30 杯）
const existingIds = new Set(catalog.drinks.map((d) => d.identity.id));
let added = 0;
for (const d of drinks) {
  if (existingIds.has(d.identity.id)) {
    console.error('跳过重复 id:', d.identity.id);
    continue;
  }
  catalog.drinks.push(d);
  added++;
}

// 配料去重追加
const ingIds = new Set(ing.ingredients.map((i) => i.id));
for (const i of newIngredients) {
  if (!ingIds.has(i.id)) { ing.ingredients.push(i); ingIds.add(i.id); }
}

// 来源去重追加
for (const [k, v] of Object.entries(newSources)) {
  if (!src.sources[k]) src.sources[k] = v;
}

catalog.catalogVersion = '2026-07-21';

fs.writeFileSync(catPath, JSON.stringify(catalog, null, 2) + '\n');
fs.writeFileSync(ingPath, JSON.stringify(ing, null, 2) + '\n');
fs.writeFileSync(srcPath, JSON.stringify(src, null, 2) + '\n');

console.log(`新增酒: ${added}（目标 20）；目录总杯数: ${catalog.drinks.length}`);
console.log(`新增配料: ${newIngredients.length}；配料总数: ${ing.ingredients.length}`);
console.log(`新增来源: ${Object.keys(newSources).length}；来源总数: ${Object.keys(src.sources).length}`);
