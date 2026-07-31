'use strict';
/*
 * scripts/sync-catalog.js — Canonical Runtime Integration (CRI).
 *
 * 单向同步：把唯一手写事实源 data/catalog.v1.json 与 data/ingredient-catalog.v1.json
 * 复制到 miniprogram/data/（微信小程序包内，运行时 require 的副本）。
 *
 * 重要：微信运行时 require 无法直接加载多点的 .json（如 catalog.v1.json → 解析为
 * catalog.v1.json.js 报错）。因此运行时副本统一以 .js 模块形式落地
 * （module.exports = <json>），避免 require 失败回退到 8 杯 fallback。
 *
 * 流程：
 *   1. 用 AJV 13 项校验 data/catalog.v1.json；不合法则中止（绝不把坏数据同步进包）。
 *   2. 确保 miniprogram/data 目录存在。
 *   3. 写出 catalog.js + ingredient-catalog.js（.js 模块包装）。
 *   4. 清理旧的 .json 运行时副本（避免包内残留误导）。
 *   5. 复核副本可被校验通过。
 *
 * 重要：小程序运行时只认 miniprogram/data/ 下的副本；改酒品数据请改 data/ 下原文件，
 *       然后运行 `npm run sync:catalog`。不要直接编辑包内副本（会被下次同步覆盖）。
 *
 * 用法：node scripts/sync-catalog.js
 */
const fs = require('fs');
const path = require('path');
const { validateCatalog, buildContext, loadJson } = require('./validate-catalog');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const PKG_DATA = path.join(ROOT, 'miniprogram', 'data');

function writeJsModule(srcJsonPath, destJsPath) {
  fs.mkdirSync(path.dirname(destJsPath), { recursive: true });
  const data = JSON.parse(fs.readFileSync(srcJsonPath, 'utf8'));
  fs.writeFileSync(destJsPath, 'module.exports = ' + JSON.stringify(data, null, 2) + ';\n', 'utf8');
}

function main() {
  const srcCatalog = path.join(DATA, 'catalog.v1.json');
  const srcIngredients = path.join(DATA, 'ingredient-catalog.v1.json');

  if (!fs.existsSync(srcCatalog)) {
    console.error('[sync] 缺失 data/catalog.v1.json，中止。');
    process.exit(1);
  }

  // 1. 校验源 catalog
  const catalog = loadJson(srcCatalog);
  const ctx = buildContext();
  const res = validateCatalog(catalog, ctx);
  if (!res.valid) {
    console.error('[sync] data/catalog.v1.json 校验失败，中止同步（不污染包内副本）：');
    for (const e of res.errors) console.error('  ' + e);
    process.exit(1);
  }
  const approved = (catalog.drinks || []).filter(d => d.provenance && d.provenance.reviewStatus === 'approved');
  if (approved.length !== (catalog.drinks || []).length) {
    console.error(`[sync] 存在非 approved 状态的酒（${catalog.drinks.length - approved.length} 杯），中止同步。`);
    process.exit(1);
  }

  // 2+3. 复制为 .js 模块（微信 require 无法直接加载多点的 .json，统一用 .js 包装）
  writeJsModule(srcCatalog, path.join(PKG_DATA, 'catalog.js'));
  if (fs.existsSync(srcIngredients)) {
    writeJsModule(srcIngredients, path.join(PKG_DATA, 'ingredient-catalog.js'));
  }
  // 4. 清理旧版 .json 运行时副本，避免包内残留误导
  for (const stale of ['catalog.v1.json', 'ingredient-catalog.v1.json']) {
    const p = path.join(PKG_DATA, stale);
    if (fs.existsSync(p)) fs.rmSync(p);
  }

  // 5. 复核副本（以 Node 直接 require .js 模块）
  const copied = require(path.join(PKG_DATA, 'catalog.js'));
  const res2 = validateCatalog(copied, ctx);
  if (!res2.valid) {
    console.error('[sync] 副本校验失败（意外），请检查 miniprogram/data/catalog.js：');
    for (const e of res2.errors) console.error('  ' + e);
    process.exit(1);
  }

  console.log(`[sync] OK — 已同步 ${catalog.drinks.length} 杯（全部 approved）至 miniprogram/data/catalog.js`);
  console.log(`[sync] 同步源：data/catalog.v1.json → 运行副本：miniprogram/data/catalog.js（.js 模块，规避 require .json 失败）`);
  console.log(`[sync] 下次改数据请改 data/ 下原文件后重跑本脚本。`);
  process.exit(0);
}

main();
