// 推荐打分引擎（运行时版，同 recommend.ts 逻辑；DevTools 运行此文件）
// 显式偏好为主干 + 行为反哺(埋点学习, 封顶+12, 活跃度地板) + 冷启动多样带 + 买点信号。详见 recommend.ts 注释。

const { DRINKS, getDrinkById } = require('./drinks');
const { loadBehaviorStore } = require('./behavior');

const FLAVOR_NUM = { 弱: 1, 中: 2, 强: 3 };

function strengthOf(feel) {
  if (feel === '轻盈') return '弱';
  if (feel === '平衡') return '中';
  if (feel === '浓烈') return '强';
  return null;
}

// 行为反哺：从本地埋点反推属性级偏好（封顶加分 + 活跃度地板）
const ACTIVITY_FLOOR = 3; // 至少 3 次互动才纳入学习

function learnFromBehavior() {
  let store = null;
  try {
    store = loadBehaviorStore();
  } catch (e) {
    store = null;
  }
  if (!store) return { active: false };

  const stats = store.stats;
  let bestId = null;
  let bestCount = 0;
  for (const id of Object.keys(stats)) {
    const s = stats[id];
    const count = (s.makeCompleteCount || 0) + (s.detailViewCount || 0);
    if (count > bestCount) {
      bestCount = count;
      bestId = id;
    }
  }
  if (!bestId || bestCount < ACTIVITY_FLOOR) return { active: false };

  const d = getDrinkById(bestId);
  if (!d) return { active: false };

  const sv = d.flavor['酸'];
  const sw = d.flavor['甜'];
  let acidPref;
  if (sv > sw) acidPref = '偏酸';
  else if (sw > sv) acidPref = '偏甜';
  else acidPref = '均衡';

  const bitterPref = d.flavor['苦'] === '弱' ? '不苦' : '微苦';
  const bodyPref = d.flavor['清爽'] === '弱' ? '醇和' : '清爽';

  return {
    baseSpirit: d.baseSpirit,
    mood: (d.moodTags && d.moodTags[0]) || undefined,
    scene: (d.scenarios && d.scenarios[0]) || undefined,
    acidPref,
    bitterPref,
    bodyPref,
    active: true
  };
}

const BEHAVIOR_WEIGHT = 12;

function hasSignal(prefs, learned) {
  if (
    prefs.mood ||
    prefs.feel ||
    (prefs.baseSpirits && prefs.baseSpirits.length) ||
    prefs.acidPref ||
    prefs.bitterPref ||
    prefs.bodyPref ||
    prefs.scene ||
    prefs.easyOnly ||
    (prefs.haveIngredients && prefs.haveIngredients.length)
  ) {
    return true;
  }
  return !!(learned && learned.active);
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

function scoreDrink(d, prefs, learned) {
  const r = evaluate(d, prefs);
  const score = r.maxW > 0 ? Math.round((r.earned / r.maxW) * 100) : 0;

  // 行为反哺：叠加在显式分之上，封顶 BEHAVIOR_WEIGHT，仅当 active
  let learnedHits = 0;
  let behaviorBonus = 0;
  if (learned && learned.active) {
    if (learned.baseSpirit && d.baseSpirit === learned.baseSpirit) learnedHits++;
    if (learned.mood && d.moodTags.indexOf(learned.mood) >= 0) learnedHits++;
    if (learned.scene && d.scenarios.indexOf(learned.scene) >= 0) learnedHits++;
    if (learned.acidPref) {
      const ssv = FLAVOR_NUM[d.flavor['酸']] || 1;
      const ssw = FLAVOR_NUM[d.flavor['甜']] || 1;
      const hit =
        (learned.acidPref === '偏酸' && ssv > ssw) ||
        (learned.acidPref === '均衡' && ssv === ssw) ||
        (learned.acidPref === '偏甜' && ssw > ssv);
      if (hit) learnedHits++;
    }
    if (learned.bitterPref) {
      const hit = learned.bitterPref === '不苦' ? d.flavor['苦'] === '弱' : d.flavor['苦'] !== '弱';
      if (hit) learnedHits++;
    }
    if (learned.bodyPref) {
      const hit = learned.bodyPref === '清爽' ? d.flavor['清爽'] !== '弱' : d.flavor['清爽'] === '弱';
      if (hit) learnedHits++;
    }
    if (learnedHits > 0) {
      behaviorBonus = Math.min(BEHAVIOR_WEIGHT, learnedHits * 4);
    }
  }
  const finalScore = Math.min(100, score + behaviorBonus);

  const reasons = [];
  for (const s of r.signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  if (behaviorBonus > 0 && reasons.length < 3) {
    reasons.push('你常喝这类，应该合你口味');
  }
  for (const rr of d.reasons) {
    if (reasons.length >= 3) break;
    if (reasons.indexOf(rr) < 0) reasons.push(rr);
  }

  return {
    id: d.id,
    name: d.name,
    score: finalScore,
    reasons,
    matched: r.signals.filter((s) => s.hit).map((s) => s.key)
  };
}

function rankDrinks(prefs, learned) {
  return DRINKS.map((d) => scoreDrink(d, prefs, learned)).sort((a, b) => {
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

function topBand(prefs, size = 8, learned) {
  if (!hasSignal(prefs, learned)) return coldStartBand(size);
  const ranked = rankDrinks(prefs, learned);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

function buildExplorationBand(prefs, size = 8, useBehavior = true) {
  const learned = useBehavior ? learnFromBehavior() : undefined;
  const band = topBand(prefs, size, learned);
  if (band.length <= 1) return band;
  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

module.exports = { scoreDrink, rankDrinks, topBand, buildExplorationBand, coldStartBand, getDrinkById, learnFromBehavior };
