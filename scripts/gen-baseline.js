'use strict';
/*
 * scripts/gen-baseline.js — Phase C.1A (Guard 2).
 * Generate scripts/fixtures/legacy-baseline.json from the CURRENT RUNTIME data
 * (miniprogram/utils/drinks.js). This is the parity baseline — derived from live runtime,
 * NOT hand-copied from the plan. The mini-program is never modified.
 */
const fs = require('fs');
const path = require('path');

// Load the live runtime DRINKS. drinks.js requires ./storage and ./behavior, which only
// reference `wx` inside functions (not at module top-level), so requiring works in Node.
const drinksJs = path.join(__dirname, '..', 'miniprogram', 'utils', 'drinks.js');
const baseline = require(drinksJs).DRINKS;

if (!Array.isArray(baseline) || baseline.length === 0) {
  console.error('FAIL: could not load DRINKS from runtime drinks.js');
  process.exit(1);
}

const out = path.join(__dirname, 'fixtures', 'legacy-baseline.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(baseline, null, 2) + '\n');
console.log(`baseline generated: ${baseline.length} drinks from runtime drinks.js → ${out}`);
