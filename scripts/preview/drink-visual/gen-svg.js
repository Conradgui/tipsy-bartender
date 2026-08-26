// 管线自校验：specs → SVG 文件（供 qlmanage 转 PNG 人工比对）
const fs = require('fs');
const path = require('path');
const { renderDrink } = require('./engine.js');
const specs = require('./specs.js');

const outDir = path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });

specs.forEach((s, i) => {
  const svg = renderDrink(s, i);
  const name = s.en.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  fs.writeFileSync(path.join(outDir, name + '.svg'), svg);
  console.log('rendered', (i + 1) + '/' + specs.length, s.cn, '(' + name + ')');
});
