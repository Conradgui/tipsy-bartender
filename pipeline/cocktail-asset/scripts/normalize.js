// pipeline/cocktail-asset/scripts/normalize.js
// S5 归一化：统一 50 个透明底 SVG 的取景框（viewBox），让杯子居中 + 大小统一。
// 原则：path 数据（杯子形状）完全不动，只改 viewBox + width/height + preserveAspectRatio。
// 做法：纯 JS 解析 path 坐标算内容包围盒(bbox) → 以杯子为中心设正方形 viewBox，内容最大维度占画布 80%。
// 原地修改 output/svg/*.svg。（无 native 依赖，避免 resvg 累积 OOM）
const fs = require('fs');
const path = require('path');

const SVG_DIR = path.resolve(__dirname, '..', 'output', 'svg');
const TARGET = 512;
const FILL = 0.80;

// 解析单个 path 的 d → bbox（正确处理相对/绝对坐标，A/S 用终点近似）
function pathBBox(d) {
  const re = /([MLHVCSQTAZmlhvcsqtaz])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/g;
  const tokens = [];
  let m;
  while ((m = re.exec(d)) !== null) {
    tokens.push(m[1] !== undefined ? m[1] : parseFloat(m[2]));
  }
  let cx = 0, cy = 0, sx = 0, sy = 0;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const pt = (x, y) => {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  };
  let cmd = 'M';
  let i = 0;
  const num = () => tokens[i++];
  while (i < tokens.length) {
    const t = tokens[i];
    if (typeof t === 'string') {
      if (t === 'Z' || t === 'z') { cx = sx; cy = sy; }
      cmd = t;
      i++;
      continue;
    }
    const rel = cmd >= 'a' && cmd <= 'z';
    const ax = rel ? cx : 0, ay = rel ? cy : 0;
    switch (cmd.toUpperCase()) {
      case 'M': {
        const x = num(), y = num();
        cx = ax + x; cy = ay + y; sx = cx; sy = cy; pt(cx, cy);
        cmd = rel ? 'l' : 'L';
        break;
      }
      case 'L': { const x = num(), y = num(); cx = ax + x; cy = ay + y; pt(cx, cy); break; }
      case 'H': { const x = num(); cx = ax + x; pt(cx, cy); break; }
      case 'V': { const y = num(); cy = ay + y; pt(cx, cy); break; }
      case 'C': {
        const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num();
        pt(ax + x1, ay + y1); pt(ax + x2, ay + y2);
        cx = ax + x; cy = ay + y; pt(cx, cy); break;
      }
      case 'S': {
        const x2 = num(), y2 = num(), x = num(), y = num();
        pt(ax + x2, ay + y2); cx = ax + x; cy = ay + y; pt(cx, cy); break;
      }
      case 'Q': {
        const x1 = num(), y1 = num(), x = num(), y = num();
        pt(ax + x1, ay + y1); cx = ax + x; cy = ay + y; pt(cx, cy); break;
      }
      case 'A': {
        num(); num(); num(); num(); num(); // rx ry rot large-arc sweep
        const x = num(), y = num(); cx = ax + x; cy = ay + y; pt(cx, cy); break;
      }
      default: i++;
    }
  }
  return { minX, minY, maxX, maxY };
}

function contentBBox(svgText) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const re = /d="([^"]+)"/g;
  let m;
  while ((m = re.exec(svgText)) !== null) {
    const b = pathBBox(m[1]);
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  }
  return { minX, minY, maxX, maxY, has: maxX >= -Infinity && maxX !== -Infinity };
}

function normalize(svgText, bbox) {
  const bw = bbox.maxX - bbox.minX + 1;
  const bh = bbox.maxY - bbox.minY + 1;
  const cx = (bbox.minX + bbox.maxX) / 2;
  const cy = (bbox.minY + bbox.maxY) / 2;
  const s = (TARGET * FILL) / Math.max(bw, bh);
  const vb = TARGET / s;
  const viewBox = `${(cx - vb / 2).toFixed(1)} ${(cy - vb / 2).toFixed(1)} ${vb.toFixed(1)} ${vb.toFixed(1)}`;

  let out = svgText
    .replace(/width="[^"]*"/, `width="${TARGET}"`)
    .replace(/height="[^"]*"/, `height="${TARGET}"`)
    .replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`);
  if (!/viewBox=/.test(out)) out = out.replace(/<svg /, `<svg viewBox="${viewBox}" `);
  if (!/preserveAspectRatio/.test(out)) out = out.replace(/<svg /, `<svg preserveAspectRatio="xMidYMid meet" `);
  return out;
}

function main() {
  const files = fs.readdirSync(SVG_DIR).filter(f => f.endsWith('.svg')).sort();
  const stats = [];
  let count = 0;
  for (const f of files) {
    const p = path.join(SVG_DIR, f);
    const svg = fs.readFileSync(p, 'utf8');
    const bbox = contentBBox(svg);
    if (!bbox.has) { console.log('⚠️ 空内容:', f); continue; }
    const bw = bbox.maxX - bbox.minX + 1;
    const bh = bbox.maxY - bbox.minY + 1;
    stats.push({ f, bw, bh, ratio: bw / bh, scale: (TARGET * FILL) / Math.max(bw, bh) });
    fs.writeFileSync(p, normalize(svg, bbox), 'utf8');
    count++;
  }
  console.log(`归一化 ${count}/${files.length} 个 SVG`);

  const extremes = stats.filter(s => s.ratio > 1.8 || s.ratio < 0.55 || s.scale > 2.5 || s.scale < 0.6);
  console.log('\n可能需「选择性覆写」的异常杯（宽高比/缩放极端）:');
  if (extremes.length === 0) console.log('  无');
  extremes.forEach(s => console.log(`  ${s.f}  bbox=${s.bw}x${s.bh}  宽高比=${s.ratio.toFixed(2)}  缩放=${s.scale.toFixed(2)}`));
}

main();
