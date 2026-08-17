// pipeline/cocktail-asset/scripts/vectorize.js
// S2 矢量化：PNG → SVG（vtracer via @neplex/vectorizer）+ optimize(SVGO) 压缩
// 最终参数：colorPrecision=4（16 色）, layerDifference=5 —— Conrad 2026-08-13 拍板
// 用法（单图）: node vectorize.js <in.png> <out.svg> [--precision N] [--layerDiff N] [--no-optimize]
const fs = require('fs');
const {
  vectorize, optimize, ColorMode, Hierarchical, PathSimplifyMode, OptimizePreset
} = require('/Users/conrad/.workbuddy/binaries/node/workspace/node_modules/@neplex/vectorizer');

function argVal(name, def) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? Number(process.argv[i + 1]) : def;
}

async function vectorizeFile(inPath, outPath, opts = {}) {
  const colorPrecision = opts.colorPrecision ?? 4;
  const layerDifference = opts.layerDifference ?? 5;
  const doOptimize = opts.optimize !== false;

  const src = fs.readFileSync(inPath);
  let svg = await vectorize(src, {
    colorMode: ColorMode.Color,
    colorPrecision,
    filterSpeckle: 4,
    spliceThreshold: 45,
    cornerThreshold: 60,
    hierarchical: Hierarchical.Stacked,
    mode: PathSimplifyMode.Spline,
    layerDifference,
    lengthThreshold: 5,
    maxIterations: 2,
    pathPrecision: 5,
  });

  if (doOptimize) {
    svg = await optimize(svg, { preset: OptimizePreset.Default, multipass: true, multipassIterations: 5 });
  }

  fs.writeFileSync(outPath, svg, 'utf8');
  const bytes = Buffer.byteLength(svg, 'utf8');
  const pathCount = (svg.match(/<path/g) || []).length;
  return { bytes, pathCount };
}

module.exports = { vectorizeFile };

if (require.main === module) {
  const positional = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const inPath = positional[0];
  const outPath = positional[1];
  if (!inPath || !outPath) {
    console.error('用法: node vectorize.js <in.png> <out.svg> [--precision N] [--layerDiff N] [--no-optimize]');
    process.exit(1);
  }
  vectorizeFile(inPath, outPath, {
    colorPrecision: argVal('--precision', 4),
    layerDifference: argVal('--layerDiff', 5),
    optimize: !process.argv.includes('--no-optimize'),
  }).then(res => {
    console.log(`输出: ${outPath}`);
    console.log(`体积: ${(res.bytes / 1024).toFixed(1)} KB`);
    console.log(`<path> 数: ${res.pathCount}`);
  }).catch(e => { console.error('FAILED:', e.message); process.exit(1); });
}
