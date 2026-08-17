// pipeline/cocktail-asset/scripts/vectorize-batch.js
// S2 批量矢量化：遍历 crops/*.png → svg/cocktail_{ID}_{slug}.svg
// 命名转换：b01_r1c1__07_negroni.png → cocktail_07_negroni.svg（README §37）
const fs = require('fs');
const path = require('path');
const { vectorizeFile } = require('./vectorize.js');

const CROPS = path.resolve(__dirname, '..', 'output', 'crops');
const SVG_OUT = path.resolve(__dirname, '..', 'output', 'svg');

async function main() {
  const files = fs.readdirSync(CROPS).filter(f => f.endsWith('.png')).sort();
  if (files.length === 0) {
    console.error('crops/ 目录为空，请先跑 S1 slice-batch.js');
    process.exit(1);
  }
  fs.mkdirSync(SVG_OUT, { recursive: true });

  let totalBytes = 0;
  let totalPaths = 0;
  let done = 0;
  const skipped = [];

  for (const f of files) {
    const m = f.match(/__(\d+)_([a-z0-9_]+)\.png$/);
    if (!m) {
      skipped.push(f);
      continue;
    }
    const outName = `cocktail_${m[1]}_${m[2]}.svg`;
    const res = await vectorizeFile(path.join(CROPS, f), path.join(SVG_OUT, outName));
    totalBytes += res.bytes;
    totalPaths += res.pathCount;
    done++;
    console.log(`✓ ${outName}  ${(res.bytes / 1024).toFixed(1)}KB  ${res.pathCount}层`);
  }

  console.log(`\n完成 ${done}/${files.length} 张`);
  if (skipped.length) console.log('命名不匹配跳过:', skipped);
  console.log(`总体积: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`平均: ${(totalBytes / done / 1024).toFixed(1)} KB/张`);
  console.log(`平均层数: ${Math.round(totalPaths / done)} 层`);
}

main().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
