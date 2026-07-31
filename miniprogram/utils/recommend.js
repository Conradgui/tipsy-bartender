// 推荐打分引擎（运行时版，同 recommend.ts 逻辑；DevTools 运行此文件）
// 纯偏好匹配，零行为历史反哺；多信号加权打分 + 动态理由 + 冷启动多样带 + 买点信号。详见 recommend.ts 注释。

const { DRINKS, getDrinkById } = require('./drinks');

const FLAVOR_NUM = { 弱: 1, 中: 2, 强: 3 };

function strengthOf(feel) {
  if (feel === '轻盈') return '弱';
  if (feel === '平衡') return '中';
  if (feel === '浓烈') return '强';
  return null;
}

function hasSignal(prefs) {
  return !!(
    prefs.mood ||
    prefs.feel ||
    (prefs.baseSpirits && prefs.baseSpirits.length) ||
    prefs.acidPref ||
    prefs.bitterPref ||
    prefs.bodyPref ||
    prefs.scene ||
    prefs.easyOnly ||
    (prefs.haveIngredients && prefs.haveIngredients.length)
  );
}

function evaluate(d, prefs) {
  const signals = [];
  const push = (key, weight, hit, reason) => signals.push({ key, weight, hit, reason });

  if (prefs.mood) {
    const hit = d.moodTags.indexOf(prefs.mood) >= 0;
    push('mood', 28, hit, hit ? `正合你「${prefs.mood}」的心情` : '');
  }

  const str = strengthOf(prefs.feel);
  if (str) {
    const hit = d.flavor.烈 === str;
    push('feel', 18, hit, hit ? `酒精感是「${d.flavor.烈}」，正好对上你要的${prefs.feel}` : '');
  }

  if (prefs.baseSpirits && prefs.baseSpirits.length) {
    const hit = prefs.baseSpirits.indexOf(d.baseSpirit) >= 0;
    push('base', 16, hit, hit ? `用的就是你要的${d.baseSpirit}` : '');
  }

  if (prefs.acidPref) {
    const sv = FLAVOR_NUM[d.flavor.酸] || 1;
    const sw = FLAVOR_NUM[d.flavor.甜] || 1;
    let hit = false;
    if (prefs.acidPref === '偏酸' && sv > sw) hit = true;
    if (prefs.acidPref === '均衡' && sv === sw) hit = true;
    if (prefs.acidPref === '偏甜' && sw > sv) hit = true;
    push('acid', 12, hit, hit ? `酸甜走向是你要的「${prefs.acidPref}」` : '');
  }

  if (prefs.scene) {
    const hit = d.scenarios.indexOf(prefs.scene) >= 0;
    push('scene', 14, hit, hit ? `很适合${prefs.scene}的场景` : '');
  }

  if (prefs.bitterPref) {
    const hit = prefs.bitterPref === '不苦' ? d.flavor.苦 === '弱' : d.flavor.苦 !== '弱';
    push('bitter', 7, hit, hit ? `苦味程度合你的「${prefs.bitterPref}」` : '');
  }

  if (prefs.bodyPref) {
    const freshWeak = d.flavor.清爽 === '弱';
    const hit = prefs.bodyPref === '清爽' ? !freshWeak : freshWeak;
    push('body', 7, hit, hit ? `酒体是你要的「${prefs.bodyPref}」` : '');
  }

  if (prefs.easyOnly) {
    const easy = d.requiredTools.length === 0 && d.difficulty <= 1 && d.estimatedMinutes <= 5;
    push('easy', 10, easy, easy ? '材料与工具都不复杂，很好上手' : '');
  }

  if (prefs.haveIngredients && prefs.haveIngredients.length) {
    const names = (d.recipe || []).map((r) => r.name);
    if (names.length) {
      const overlap = names.filter((n) => prefs.haveIngredients.indexOf(n) >= 0).length;
      if (overlap > 0) {
        const full = overlap >= names.length;
        push(
          'owned',
          10,
          true,
          full ? '你已集齐配料，现在就能调' : `你已有 ${overlap} 种配料，调起来更顺手`
        );
      }
    }
  }

  let earned = 0;
  let maxW = 0;
  for (const s of signals) {
    maxW += s.weight;
    if (s.hit) earned += s.weight;
  }
  return { earned, maxW, signals };
}

function scoreDrink(d, prefs) {
  const r = evaluate(d, prefs);
  const score = r.maxW > 0 ? Math.round((r.earned / r.maxW) * 100) : 0;

  const reasons = [];
  for (const s of r.signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  for (const rr of d.reasons) {
    if (reasons.length >= 3) break;
    if (reasons.indexOf(rr) < 0) reasons.push(rr);
  }

  return {
    id: d.id,
    name: d.name,
    score,
    reasons,
    matched: r.signals.filter((s) => s.hit).map((s) => s.key)
  };
}

function rankDrinks(prefs) {
  return DRINKS.map((d) => scoreDrink(d, prefs)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.id < b.id ? -1 : 1;
  });
}

function coldStartBand(size = 8) {
  const bySpirit = {};
  for (const d of DRINKS) {
    (bySpirit[d.baseSpirit] = bySpirit[d.baseSpirit] || []).push(d);
  }
  const spirits = Object.keys(bySpirit);
  const interleaved = [];
  let added = true;
  while (added) {
    added = false;
    for (const s of spirits) {
      const bucket = bySpirit[s];
      if (bucket.length) {
        interleaved.push(bucket.shift());
        added = true;
      }
    }
  }
  const daySeed = Math.floor(Date.now() / 86400000) % Math.max(1, interleaved.length);
  const rotated = interleaved.slice(daySeed).concat(interleaved.slice(0, daySeed));
  return rotated.map((d) => scoreDrink(d, {})).slice(0, Math.max(3, size));
}

function topBand(prefs, size = 8) {
  if (!hasSignal(prefs)) return coldStartBand(size);
  const ranked = rankDrinks(prefs);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

function buildExplorationBand(prefs, size = 8) {
  const band = topBand(prefs, size);
  if (band.length <= 1) return band;
  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

module.exports = { scoreDrink, rankDrinks, topBand, buildExplorationBand, coldStartBand, getDrinkById };
