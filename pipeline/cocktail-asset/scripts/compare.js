// pipeline/cocktail-asset/scripts/compare.js
// S2 质量校验：把矢量化 SVG 转回 PNG，与源 crop 做像素级差异对比
// 用法：node compare.js <源crop.png> <svg1> [svg2] [svg3] ...
const fs = require('fs');
const Jimp = require('../../../automation/node_modules/jimp');
const pixelmatch = require('../../../automation/node_modules/pixelmatch');
const { Resvg } = require('/Users/conrad/.workbuddy/binaries/node/workspace/node_modules/@resvg/resvg-js');

async function diffPct(srcPng, svgPath) {
  const srcImg = await Jimp.read(srcPng);
  const W = srcImg.bitmap.width;
  const H = srcImg.bitmap.height;

  const svg = fs.readFileSync(svgPath, 'utf8');
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    background: 'rgba(255,255,255,1)',
  });
  const pngBuf = resvg.render().asPng();
  const vecImg = await Jimp.read(pngBuf);
  if (vecImg.bitmap.width !== W || vecImg.bitmap.height !== H) {
    vecImg.resize(W, H);
  }

  const diff = new Jimp(W, H);
  const numDiff = pixelmatch(
    srcImg.bitmap.data, vecImg.bitmap.data, diff.bitmap.data,
    W, H, { threshold: 0.1 }
  );
  const pct = (numDiff / (W * H) * 100).toFixed(2);
  return { pct, numDiff };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2 || args.length % 2 !== 0) {
    console.error('用法: node compare.js <crop1.png> <svg1> [<crop2.png> <svg2> ...]（成对）');
    process.exit(1);
  }

  console.log('SVG 文件'.padEnd(40) + '差异像素%'.padStart(12) + '差异像素数'.padStart(14));
  for (let i = 0; i < args.length; i += 2) {
    const { pct, numDiff } = await diffPct(args[i], args[i + 1]);
    const name = args[i + 1].split('/').pop();
    console.log(name.padEnd(40) + (pct + '%').padStart(12) + String(numDiff).padStart(14));
  }
}

main().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
