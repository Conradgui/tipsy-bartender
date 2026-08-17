// pipeline/cocktail-asset/scripts/remove-bg.js
// S2.5 去背景：删除 SVG 中覆盖全画布的背景矩形 path（M0 0h{W}v{H}H0Z，浅米色）
// 保留杯子内部的高光/浅色 path（它们坐标在画布中央，非全画布矩形）。
// 原地修改 output/svg/*.svg → 透明底。
const fs = require('fs');
const path = require('path');

const SVG_DIR = path.resolve(__dirname, '..', 'output', 'svg');

// 背景矩形：M0 0 + h数字 + v数字 + H0 + Z（如 M0 0h512v512H0Z / M0 0h443v443H0Z / M0 0h362v543H0Z）
const BG_RE = /<path fill="#[0-9a-fA-F]{6}" d="M0\s*0[hH]\d+[vV]\d+[hH]0[zZ]?"\s*\/>/g;

function main() {
  const files = fs.readdirSync(SVG_DIR).filter(f => f.endsWith('.svg')).sort();
  let removed = 0;
  for (const f of files) {
    const p = path.join(SVG_DIR, f);
    const svg = fs.readFileSync(p, 'utf8');
    const next = svg.replace(BG_RE, '');
    if (next !== svg) {
      removed++;
      fs.writeFileSync(p, next, 'utf8');
    }
  }
  console.log(`去除背景 ${removed}/${files.length} 个 SVG → ${SVG_DIR}`);
}

main();
