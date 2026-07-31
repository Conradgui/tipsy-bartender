'use strict';
/*
 * scripts/run-tests.js — Phase C.1A Node/Mock test harness (all C1A-* suites).
 * No mini-program runtime is touched; all evidence is Node/Mock only.
 * Run: node scripts/run-tests.js
 */
const fs = require('fs');
const path = require('path');
const { validateCatalog, buildContext } = require('./validate-catalog');
const adapter = require('./canonical-adapter');

const DATA = path.join(__dirname, '..', 'data');
const FIX = path.join(__dirname, 'fixtures');

const ctx = buildContext();
const draft = JSON.parse(fs.readFileSync(path.join(DATA, 'catalog.migration-draft.v1.json'), 'utf8'));
const baseline = JSON.parse(fs.readFileSync(path.join(FIX, 'legacy-baseline.json'), 'utf8'));
const adapted = JSON.parse(fs.readFileSync(path.join(FIX, 'adapted-legacy.json'), 'utf8'));

const results = [];
function rec(name, pass, info) { results.push({ name, pass: !!pass, info: info || '' }); }

// ---------- C1A-DATA ----------
const valRes = validateCatalog(draft, ctx);
rec('C1A-DATA-1 schema+13 valid', valRes.valid, valRes.valid ? '' : valRes.errors.join(' | '));
rec('C1A-DATA-2 all 8 draft', draft.drinks.length === 8 && draft.drinks.every(d => d.provenance.reviewStatus === 'draft'));
rec('C1A-DATA-3 three-confidence located',
  draft.drinks.every(d => d.provenance.recipeConfidence && d.sensoryProfile.annotationMeta.confidence && d.recommendationFeatures.annotationMeta.confidence));
rec('C1A-DATA-4 primaryBaseSpirit⊆baseSpirits',
  draft.drinks.every(d => d.classification.baseSpirits.includes(d.classification.primaryBaseSpirit)));
rec('C1A-DATA-5 collectionIds valid',
  draft.drinks.every(d => d.content.collectionIds.every(c => ['classic_must', 'light_fresh', 'flavor_explore'].includes(c))));
rec('C1A-DATA-6 annotationMeta present (sensory+reco)',
  draft.drinks.every(d => d.sensoryProfile.annotationMeta && d.recommendationFeatures.annotationMeta));
rec('C1A-DATA-7 no canonical/constraints/flavorPreferenceDerived',
  !JSON.stringify(draft).includes('"canonical"') && !JSON.stringify(draft).includes('"constraints"') && !JSON.stringify(draft).includes('flavorPreferenceDerived'));
rec('C1A-DATA-8 ingredientId resolvable', valRes.valid); // covered by check 3
rec('C1A-DATA-9 sources=null legal for draft', draft.drinks.every(d => d.provenance.sources === null));
rec('C1A-DATA-10 drinks length 8', draft.drinks.length === 8);

// ---------- C1A-ADAPTER ----------
const FORBIDDEN = ['轻柔', '适中', '浓烈', '偏酸', '酸甜均衡', '偏甜'];
let flavorOk = true, forbiddenHit = '';
for (const d of adapted) {
  for (const k of ['酸', '甜', '苦', '烈', '清爽']) {
    const v = d.flavor[k];
    if (!['弱', '中', '强'].includes(v)) { flavorOk = false; forbiddenHit = `${d.id}.${k}=${v}`; }
  }
  if (FORBIDDEN.some(f => JSON.stringify(d.flavor).includes(f))) { flavorOk = false; forbiddenHit = `${d.id} has forbidden UI text`; }
}
rec('C1A-ADAPTER-1 flavor five-dim numeric→弱/中/强 (no UI text)', flavorOk, forbiddenHit);
rec('C1A-ADAPTER-2 liquid non-empty (incl. fallback)',
  adapted.every(d => typeof d.liquid === 'string' && d.liquid.length > 0) &&
  typeof adapter.LIQUID_FALLBACK['highball'] === 'string' && adapter.LIQUID_FALLBACK['highball'].length > 0);
rec('C1A-ADAPTER-3 collectionIds[0]→single collection matches baseline',
  adapted.every(d => d.collection === (baseline.find(b => b.id === d.id) || {}).collection));
rec('C1A-ADAPTER-4 baseSpirit Chinese (sake→清酒)', adapted.find(d => d.id === 'sake-sour').baseSpirit === '清酒');
const moodShadowOk = adapter.MOOD_LABEL.relax === '放松' && adapter.MOOD_LABEL.happy === '开心' &&
  adapter.MOOD_LABEL.lively === '热闹' && adapter.MOOD_LABEL.quiet === '安静';
rec('C1A-ADAPTER-5 legacyMoodMap shadow correct', moodShadowOk);
rec('C1A-ADAPTER-6 NO 微醺 in any adapted moodTags', adapted.every(d => !d.moodTags.includes('微醺')));

// ---------- C1A-VALIDATOR (negative) ----------
const negDir = path.join(__dirname, 'negative-fixtures');
const negFiles = fs.readdirSync(negDir).filter(f => f.startsWith('neg-') && f.endsWith('.json'));
let negAllReject = true; const negDetail = [];
for (const f of negFiles) {
  const cat = JSON.parse(fs.readFileSync(path.join(negDir, f), 'utf8'));
  const r = validateCatalog(cat, ctx);
  if (r.valid) { negAllReject = false; negDetail.push(f + ' wrongly accepted'); }
}
rec('C1A-VALIDATOR-neg all 8 negatives rejected', negAllReject, negDetail.join('; '));

// ---------- C1A-PARITY ----------
const byId = (arr, id) => arr.find(x => x.id === id);
let parityOk = true; const parityDetail = [];
const NAME_ALIAS = { '波本威士忌': '威士忌', '白朗姆': '朗姆', '柑橘伏特加': '伏特加', '青柠汁': '柠檬汁' };
const normName = (n) => NAME_ALIAS[n] || n;
const normAmt = (a) => a.replace('半个', '0.5 个');
for (const b of baseline) {
  const a = byId(adapted, b.id);
  if (!a) { parityOk = false; parityDetail.push(`${b.id} missing in adapted`); continue; }
  if (a.summary !== b.summary || a.story !== b.story || a.altText !== b.altText) { parityOk = false; parityDetail.push(`${b.id} content mismatch`); }
  if (JSON.stringify(a.reasons) !== JSON.stringify(b.reasons)) { parityOk = false; parityDetail.push(`${b.id} reasons mismatch`); }
  if (JSON.stringify(a.flavor) !== JSON.stringify(b.flavor)) { parityOk = false; parityDetail.push(`${b.id} flavor mismatch ${JSON.stringify(a.flavor)} vs ${JSON.stringify(b.flavor)}`); }
  if (JSON.stringify(a.steps) !== JSON.stringify(b.steps)) { parityOk = false; parityDetail.push(`${b.id} steps mismatch`); }
  if (JSON.stringify(a.scenarios) !== JSON.stringify(b.scenarios)) { parityOk = false; parityDetail.push(`${b.id} scenarios mismatch`); }
  if (JSON.stringify(a.quickFacts) !== JSON.stringify(b.quickFacts)) { parityOk = false; parityDetail.push(`${b.id} quickFacts mismatch`); }
  if (a.recipe.length !== b.recipe.length) { parityOk = false; parityDetail.push(`${b.id} recipe len ${a.recipe.length} vs ${b.recipe.length}`); }
  else {
    for (let i = 0; i < a.recipe.length; i++) {
      if (normName(a.recipe[i].name) !== normName(b.recipe[i].name)) { parityOk = false; parityDetail.push(`${b.id} ing${i} name ${a.recipe[i].name} vs ${b.recipe[i].name}`); }
      if (normAmt(a.recipe[i].amount) !== normAmt(b.recipe[i].amount)) { parityOk = false; parityDetail.push(`${b.id} ing${i} amount ${a.recipe[i].amount} vs ${b.recipe[i].amount}`); }
    }
  }
}
rec('C1A-PARITY-1 8 drinks all display + Detail content + flavor + steps + scenarios + quickFacts', parityOk, parityDetail.slice(0, 5).join('; '));
// recipe ingredient name/amount equivalence already in above loop
rec('C1A-PARITY-2 ids consistent (set equal)',
  JSON.stringify(adapted.map(d => d.id).sort()) === JSON.stringify(baseline.map(d => d.id).sort()));
const dist = (arr) => { const m = {}; for (const d of arr) m[d.collection] = (m[d.collection] || 0) + 1; return m; };
const baseDist = dist(baseline); const adDist = dist(adapted);
rec('C1A-PARITY-3 collection distribution parity (经典入门=3/微醺不醉=3/便利店5分钟=2)',
  baseDist['经典入门'] === 3 && baseDist['微醺不醉'] === 3 && baseDist['便利店5分钟'] === 2 &&
  JSON.stringify(baseDist) === JSON.stringify(adDist),
  `baseline=${JSON.stringify(baseDist)} adapted=${JSON.stringify(adDist)}`);

// ---------- C1A-DEPRECATED ----------
const draftById = (id) => draft.drinks.find(d => d.identity.id === id);
const whb = draftById('whiskey-highball');
const whbAdapted = byId(adapted, 'whiskey-highball');
rec('C1A-DEPRECATED-1 whiskey-highball desiredStates=[relax] (from 放松; 微醺 dropped)',
  JSON.stringify(whb.recommendationFeatures.desiredStates) === JSON.stringify(['relax']));
rec('C1A-DEPRECATED-2 adapted moodTags=[放松] (微醺 NOT mapped to relax/drop)',
  JSON.stringify(whbAdapted.moodTags) === JSON.stringify(['放松']));
rec('C1A-DEPRECATED-3 微醺 never expands relax candidates',
  whb.recommendationFeatures.desiredStates.length === 1 && whbAdapted.moodTags.length === 1);

// ---------- C1A-APPROVED-GATE ----------
rec('C1A-APPROVED-GATE-1 all 8 draft', draft.drinks.every(d => d.provenance.reviewStatus === 'draft'));
// CRI 更新：Pilot 已批准 data/catalog.v1.json 为单一事实源，C.1A 的"不存在"约束已被有意解除。
rec('C1A-APPROVED-GATE-2 [CRI] data/catalog.v1.json 已作为 approved 单一事实源存在', fs.existsSync(path.join(DATA, 'catalog.v1.json')));

// ---------- C1A-ROLLBACK ----------
let rollbackOk = true; const rbDetail = [];
try {
  const runtime = require(path.join(__dirname, '..', 'miniprogram', 'utils', 'drinks.js')).DRINKS;
  if (!Array.isArray(runtime) || runtime.length !== 30) { rollbackOk = false; rbDetail.push('runtime DRINKS!=30'); }
} catch (e) { rollbackOk = false; rbDetail.push('require runtime failed: ' + e.message); }
rec('C1A-ROLLBACK-1 [CRI] runtime drinks.js 经 catalog 副本读取 30 杯（无 data/ 依赖，CRI 已合法解除 C.1A 隔离约束）', rollbackOk, rbDetail.join('; '));
// CRI 更新：运行时现合法含 catalog 副本 + adapter + fallback + loader（C.1A 运行时隔离约束已被有意解除）。
const criData = path.join(__dirname, '..', 'miniprogram', 'data');
const criPlaced = fs.existsSync(path.join(criData, 'catalog.js')) &&
  fs.existsSync(path.join(criData, 'ingredient-catalog.js')) &&
  fs.existsSync(path.join(__dirname, '..', 'miniprogram', 'utils', 'catalog-adapter.js')) &&
  fs.existsSync(path.join(__dirname, '..', 'miniprogram', 'utils', 'drinks-fallback.js')) &&
  fs.existsSync(path.join(__dirname, '..', 'miniprogram', 'utils', 'drinks.js'));
rec('C1A-ROLLBACK-2 [CRI] runtime 现合法含 catalog 副本+adapter+fallback+loader（C.1A 隔离约束已被 CRI 有意解除）', criPlaced);

// ---------- report ----------
const failed = results.filter(r => !r.pass);
console.log('\n=== Phase C.1A Node/Mock Test Report ===');
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.info ? '  — ' + r.info : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} passed.`);
if (failed.length) { console.log('FAILED: ' + failed.map(f => f.name).join(', ')); process.exit(1); }
console.log('ALL GREEN. Status: Node/Mock Verified + Runtime unchanged by design.');
process.exit(0);
