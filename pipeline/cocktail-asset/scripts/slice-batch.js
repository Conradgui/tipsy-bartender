/**
 * S1 切分脚本
 *
 * 输入：~/Downloads/tonights_bartender_50_cocktails_final_batches/
 *   ├── README.md               (坐标映射事实源)
 *   └── source-batches/         (7 张 PASS Batch PNG)
 *
 * 输出：pipeline/cocktail-asset/output/crops/
 *   └── b{XX}_r{Y}c{Z}__{ID}_{slug}.png   (按 README 命名规范)
 *
 * 用法：
 *   node slice-batch.js                  # 全 50 杯
 *   node slice-batch.js --batch 01       # 只跑指定 batch
 *   node slice-batch.js --dry            # 只解析 README 不切图
 *
 * 依赖：automation/node_modules/jimp@0.6.8（复用项目已有依赖，零新增 npm）
 */
'use strict';

const fs = require('fs');
const path = require('path');
const Jimp = require('../../../automation/node_modules/jimp');

const SOURCE_DIR = path.join(
  process.env.HOME,
  'Downloads',
  'tonights_bartender_50_cocktails_final_batches'
);
const SOURCE_BATCHES = path.join(SOURCE_DIR, 'source-batches');
const README = path.join(SOURCE_DIR, 'README.md');
const OUTPUT_DIR = path.resolve(__dirname, '..', 'output', 'crops');

// ---------- README 解析 ----------
function toSlug(name) {
  // README §51: 全小写；空格 → _；去除撇号与重音；不用中文或空格
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')   // 去重音
    .replace(/[''']/g, '')             // 去 typographic 撇号
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

function parseReadme(text) {
  // 按 batch 标题切分（## Batch 01 · ... · 3×2）
  const sections = text.split(/##\s+Batch\s+\d+\s+·/);
  const batches = [];
  for (let i = 1; i < sections.length; i++) {
    const sec = sections[i];
    const headerMatch = sec.match(/^\s*([^·\n]+?)\s+·\s+(\d+)\s*[×x]\s*(\d+)/);
    if (!headerMatch) {
      console.warn(`[warn] batch section ${i} header 未匹配`);
      continue;
    }
    const title = headerMatch[1].trim();
    // README 标题格式 "M×N" 表示 cols × rows（看 slot 编排：R1C1..R1CM 横排 M 个 col，N 个 row）
    const cols = parseInt(headerMatch[2], 10);
    const rows = parseInt(headerMatch[3], 10);
    const batchId = String(i).padStart(2, '0');
    const slots = [];
    // 表格行: | R1C1 | 07 | Negroni | `b01_r1c1__07_negroni.png` | `cocktail_07_negroni.svg` |
    const rowRe = /\|\s*(R\d+)C(\d+)\s*\|\s*(\d+)\s*\|\s*([^|`]+?)\s*\|/g;
    let m;
    while ((m = rowRe.exec(sec)) !== null) {
      const row = parseInt(m[1].slice(1), 10);
      const col = parseInt(m[2], 10);
      const slot = 'r' + row + 'c' + col;
      const id = m[3];
      const name = m[4].trim();
      slots.push({ slot, row, col, id, name, slug: toSlug(name) });
    }
    batches.push({ id: batchId, title, rows, cols, slots });
  }
  return batches;
}

// ---------- 切分执行 ----------
async function sliceBatch(batch) {
  const file = fs.readdirSync(SOURCE_BATCHES).find(
    (f) => f.startsWith(`batch${batch.id}_`) && f.endsWith('_PASS.png')
  );
  if (!file) {
    console.error(`[error] batch ${batch.id} 找不到源图`);
    return [];
  }
  const inPath = path.join(SOURCE_BATCHES, file);
  const img = await Jimp.read(inPath);
  const W = img.bitmap.width;
  const H = img.bitmap.height;
  const cellW = Math.floor(W / batch.cols);
  const cellH = Math.floor(H / batch.rows);

  console.log(
    `\nBatch ${batch.id} (${batch.title}) ${W}×${H} ${batch.rows}×${batch.cols} → 每格 ${cellW}×${cellH}`
  );

  const outputs = [];
  for (const s of batch.slots) {
    const x = (s.col - 1) * cellW;
    const y = (s.row - 1) * cellH;
    const outName = `b${batch.id}_${s.slot}__${s.id}_${s.slug}.png`;
    const outPath = path.join(OUTPUT_DIR, outName);
    // jimp 0.6.8: crop(x,y,w,h) 同步链式，clone() 深拷贝，写盘用 writeAsync
    const cropped = img.clone().crop(x, y, cellW, cellH);
    await cropped.writeAsync(outPath);
    outputs.push({ outName, slot: s.slot, id: s.id, slug: s.slug, name: s.name });
    console.log(`  ✓ ${outName}  (${s.name})`);
  }
  return outputs;
}

// ---------- 主流程 ----------
async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const batchIdx = args.indexOf('--batch');
  const onlyBatch = batchIdx >= 0 ? String(args[batchIdx + 1]).padStart(2, '0') : null;

  if (!fs.existsSync(README)) {
    console.error(`[fatal] 找不到 README: ${README}`);
    process.exit(1);
  }
  const text = fs.readFileSync(README, 'utf8');
  const batches = parseReadme(text);
  const total = batches.reduce((a, b) => a + b.slots.length, 0);
  console.log(`解析 README：${batches.length} batches，${total} slots`);
  batches.forEach((b) =>
    console.log(`  Batch ${b.id} ${b.title} ${b.rows}×${b.cols} = ${b.slots.length} slots`)
  );

  if (dry) {
    console.log('\n[--dry] 仅解析，未切图');
    return;
  }

  if (!fs.existsSync(SOURCE_BATCHES)) {
    console.error(`[fatal] 找不到 source-batches: ${SOURCE_BATCHES}`);
    process.exit(1);
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let totalCrops = 0;
  for (const batch of batches) {
    if (onlyBatch && batch.id !== onlyBatch) continue;
    const outs = await sliceBatch(batch);
    totalCrops += outs.length;
  }
  console.log(`\n完成：${totalCrops} crops 已写入 ${OUTPUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});