// pipeline/cocktail-asset/scripts/embed-svg.js
// S3/S4 嵌入：把 output/svg/*.svg 拷贝为小程序本地资产 + catalog 存 assetPath 相对引用
// 决策（Conrad 2026-08-13）：JSON 不内联 SVG 字符串，存本地 SVG 文件的相对路径（嵌入连接），
//   WXML <image> 用本地文件路径渲染（稳定，规避 base64 SVG 版本碎片化）。
// 字段：visual = { assetPath, sourceBatch, sourceSlot, generatedAt }
// 匹配桥：SVG 文件名数字ID → README enName（+ Hemingway 别名）→ catalog enName → drink
// 幂等：重复跑覆盖 visual + 覆盖拷贝资产。
const fs = require('fs');
const path = require('path');

const README = '/Users/conrad/Downloads/tonights_bartender_50_cocktails_final_batches/README.md';
const SVG_DIR = path.resolve(__dirname, '..', 'output', 'svg');
const ASSET_DIR = path.resolve(__dirname, '..', '..', '..', 'miniprogram', 'assets', 'cocktails');
const CATALOG = path.resolve(__dirname, '..', '..', '..', 'data', 'catalog.v1.json');

const ALIAS = { 'Hemingway Special': 'Hemingway Daiquiri' };
const GENERATED_AT = '2026-08-13';
const NEW_CATALOG_VERSION = '2026-08-13';

// README → { 数字ID: { enName, batch, slot } }
function parseReadme(text) {
  const map = {};
  const sections = text.split(/##?\s+Batch\s+\d+\s+·/);
  for (let i = 1; i < sections.length; i++) {
    const batchId = String(i).padStart(2, '0');
    const rowRe = /\|\s*(R\d+)C(\d+)\s*\|\s*(\d+)\s*\|\s*([^|`]+?)\s*\|/g;
    let m;
    while ((m = rowRe.exec(sections[i])) !== null) {
      const slot = 'r' + m[1].slice(1) + 'c' + m[2];
      map[m[3]] = { enName: m[4].trim(), batch: batchId, slot };
    }
  }
  return map;
}

function main() {
  if (!fs.existsSync(CATALOG)) {
    console.error('找不到 catalog.v1.json:', CATALOG);
    process.exit(1);
  }
  const readmeMap = parseReadme(fs.readFileSync(README, 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'));

  const nameToIndex = {};
  catalog.drinks.forEach((d, i) => { nameToIndex[d.identity.enName] = i; });

  const svgFiles = fs.readdirSync(SVG_DIR).filter(f => f.endsWith('.svg')).sort();

  // 1. 拷贝 SVG → 小程序本地资产目录
  fs.mkdirSync(ASSET_DIR, { recursive: true });
  for (const f of svgFiles) {
    fs.copyFileSync(path.join(SVG_DIR, f), path.join(ASSET_DIR, f));
  }

  // 2. catalog 每杯 visual = { assetPath, ... }
  let embedded = 0;
  const errors = [];
  for (const f of svgFiles) {
    const m = f.match(/^cocktail_(\d+)_([a-z0-9_]+)\.svg$/);
    if (!m) { errors.push(f + ': 文件名不匹配'); continue; }
    const info = readmeMap[m[1]];
    if (!info) { errors.push(f + ': README 无此数字ID ' + m[1]); continue; }
    const enName = ALIAS[info.enName] || info.enName;
    const idx = nameToIndex[enName];
    if (idx === undefined) { errors.push(f + ': catalog 无 enName ' + enName); continue; }

    catalog.drinks[idx].presentation.visual = {
      assetPath: '/assets/cocktails/' + f,
      sourceBatch: info.batch,
      sourceSlot: info.slot,
      generatedAt: GENERATED_AT,
    };
    embedded++;
  }

  catalog.catalogVersion = NEW_CATALOG_VERSION;
  fs.writeFileSync(CATALOG, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

  console.log(`拷贝 ${svgFiles.length} 个 SVG → ${ASSET_DIR}`);
  console.log(`写入 visual.assetPath ${embedded}/${svgFiles.length} 杯 → ${CATALOG}`);
  console.log(`catalogVersion → ${NEW_CATALOG_VERSION}`);
  console.log(`catalog 体积: ${(fs.statSync(CATALOG).size / 1024).toFixed(1)} KB`);
  if (errors.length) {
    console.error('错误:'); errors.forEach(e => console.error('  ' + e));
    process.exit(1);
  }
}

main();
