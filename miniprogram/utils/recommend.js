// 推荐打分引擎（运行时版，同 recommend.ts 逻辑；DevTools 运行此文件）
// 显式偏好为主干 + 行为反哺(埋点学习, 多杯聚合+时间衰减+多重喜好, 封顶+12, 活跃度地板)
// + 防信息茧房探索 + 冷启动多样带 + 买点信号。可选 globalModel 参数预留未来云聚合，本地恒为 undefined。

const { DRINKS, getDrinkById } = require('./drinks');
const { loadBehaviorStore } = require('./behavior');
const { mirrorNeighbors, familyNeighbors, flavorDistance } = require('./flavor-graph');

const FLAVOR_NUM = { 弱: 1, 中: 2, 强: 3 };

function strengthOf(feel) {
  if (feel === '轻盈') return '弱';
  if (feel === '平衡') return '中';
  if (feel === '浓烈') return '强';
  return null;
}

// 行为反哺常量
const AGG_FLOOR = 5;                  // 累计加权互动 < 5 不激活学习
const RECENCY_HALF_LIFE_DAYS = 21;    // 时间衰减半衰期（天）
const AFFINITY_THRESHOLD = 0.15;      // 归一化亲和度低于此不计为"喜好"
const BEHAVIOR_WEIGHT = 12;

function recencyFactor(lastMadeAt, lastViewedAt) {
  const last = Math.max(lastMadeAt || 0, lastViewedAt || 0);
  if (!last) return 0.5;
  const ageDays = (Date.now() - last) / 86400000;
  const f = Math.exp(-ageDays / RECENCY_HALF_LIFE_DAYS);
  return Math.max(0.3, Math.min(1, f));
}

function learnFromBehavior() {
  let store = null;
  try {
    store = loadBehaviorStore();
  } catch (e) {
    store = null;
  }
  if (!store) return { active: false, sampleSize: 0 };

  const stats = store.stats;
  const baseTally = {};
  const moodTally = {};
  const sceneTally = {};
  const acidVote = { sour: 0, sweet: 0, even: 0 };
  const bitterVote = { none: 0, some: 0 };
  const bodyVote = { light: 0, rich: 0 };
  let sampleSize = 0;

  for (const id of Object.keys(stats)) {
    const s = stats[id];
    const made = s.makeCompleteCount || 0;
    const viewed = s.detailViewCount || 0;
    const dwellUnits = Math.min(Math.floor((s.dwellMsTotal || 0) / 10000), 10); // 停留每 ~10s 计 1 单位，封顶 10
    const count = made * 2 + viewed + dwellUnits; // 调成权重最高、查看次之、停留作软信号
    if (count <= 0) continue;
    const d = getDrinkById(id);
    if (!d) continue;
    const w = count * recencyFactor(s.lastMadeAt, s.lastViewedAt);
    sampleSize += w;
    baseTally[d.baseSpirit] = (baseTally[d.baseSpirit] || 0) + w;
    for (const m of (d.moodTags || [])) moodTally[m] = (moodTally[m] || 0) + w;
    for (const sc of (d.scenarios || [])) sceneTally[sc] = (sceneTally[sc] || 0) + w;
    const sv = (d.flavor['酸'] || 0), sw = (d.flavor['甜'] || 0);
    if (sv > sw) acidVote.sour += w;
    else if (sw > sv) acidVote.sweet += w;
    else acidVote.even += w;
    const bitter = d.flavor['苦'];
    if (bitter === '弱') bitterVote.none += w; else bitterVote.some += w;
    const fresh = d.flavor['清爽'];
    if (fresh === '弱') bodyVote.rich += w; else bodyVote.light += w;
  }

  if (sampleSize < AGG_FLOOR) return { active: false, sampleSize: Math.round(sampleSize) };

  const norm = (t) => {
    const vals = Object.keys(t).map((k) => t[k]);
    const max = vals.length ? Math.max.apply(null, vals) : 0;
    if (max <= 0) return {};
    const out = {};
    for (const k of Object.keys(t)) {
      const v = t[k] / max;
      if (v >= AFFINITY_THRESHOLD) out[k] = Math.round(v * 100) / 100;
    }
    return out;
  };
  const baseSpiritAffinity = norm(baseTally);
  const moodAffinity = norm(moodTally);
  const sceneAffinity = norm(sceneTally);

  const argmax = (t) => {
    let best, bv = -1;
    for (const k of Object.keys(t)) if (t[k] > bv) { bv = t[k]; best = k; }
    return best;
  };
  let acidPref = '均衡';
  if (acidVote.sour > acidVote.sweet && acidVote.sour > acidVote.even) acidPref = '偏酸';
  else if (acidVote.sweet > acidVote.sour && acidVote.sweet > acidVote.even) acidPref = '偏甜';
  const bitterPref = bitterVote.some >= bitterVote.none ? '微苦' : '不苦';
  const bodyPref = bodyVote.light >= bodyVote.rich ? '清爽' : '醇和';

  return {
    baseSpirit: argmax(baseTally),
    mood: argmax(moodTally),
    scene: argmax(sceneTally),
    acidPref,
    bitterPref,
    bodyPref,
    baseSpiritAffinity,
    moodAffinity,
    sceneAffinity,
    active: true,
    sampleSize: Math.round(sampleSize)
  };
}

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

function evaluate(d, prefs, cabinet) {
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

  // §cabinet：owned 权重由 10 降至 5，避免「柜里都是朗姆→共享青柠/糖浆」把基酒锁死
  if (prefs.haveIngredients && prefs.haveIngredients.length) {
    const names = (d.recipe || []).map((r) => r.name);
    if (names.length) {
      const overlap = names.filter((n) => prefs.haveIngredients.indexOf(n) >= 0).length;
      if (overlap > 0) {
        const full = overlap >= names.length;
        push(
          'owned',
          5,
          true,
          full ? '你已集齐配料，现在就能调' : `你已有 ${overlap} 种配料，调起来更顺手`
        );
      }
    }
  }

  // 风味图谱信号（仅 cabinet 模式、有收藏时）：纵向同族 + 横向跨界，打破配料锁死的同族茧房
  if (cabinet) {
    if (cabinet.familySpirits.has(d.baseSpirit)) {
      push('family', 5, true, '和你酒柜里的' + d.baseSpirit + '同族，可以进阶');
    }
    if (cabinet.mirrorIds.has(d.id)) {
      push('mirror', 6, true, '和酒柜风味相近、但换了' + d.baseSpirit + '，拓宽口味');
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

function scoreDrink(d, prefs, learned, globalModel) {
  // 酒柜模式：预计算风味图谱上下文（同族基酒集合 + 跨界候选 ID 集合），供 evaluate 加同族/跨界信号
  var cabinet;
  if (prefs.cabinetFavs && prefs.cabinetFavs.length >= 3) {
    var favs = prefs.cabinetFavs.map(function (id) { return getDrinkById(id); }).filter(Boolean);
    if (favs.length >= 3) {
      var familySpirits = new Set(favs.map(function (f) { return f.baseSpirit; }));
      var mirrorIds = new Set(mirrorNeighbors(favs, 50).map(function (m) { return m.id; }));
      cabinet = { familySpirits: familySpirits, mirrorIds: mirrorIds };
    }
  }
  const r = evaluate(d, prefs, cabinet);
  const score = r.maxW > 0 ? Math.round((r.earned / r.maxW) * 100) : 0;

  // 行为反哺：叠加在显式分之上，封顶 BEHAVIOR_WEIGHT，仅当 active
  let learnedHits = 0;
  let behaviorBonus = 0;
  if (learned && learned.active) {
    const aff = learned.baseSpiritAffinity;
    if (
      (aff && aff[d.baseSpirit] !== undefined && aff[d.baseSpirit] > AFFINITY_THRESHOLD) ||
      (learned.baseSpirit && d.baseSpirit === learned.baseSpirit)
    ) {
      learnedHits++;
    }
    if (learned.moodAffinity) {
      const hit = (d.moodTags || []).some((m) => (learned.moodAffinity[m] || 0) > AFFINITY_THRESHOLD);
      if (hit) learnedHits++;
    }
    if (learned.sceneAffinity) {
      const hit = (d.scenarios || []).some((sc) => (learned.sceneAffinity[sc] || 0) > AFFINITY_THRESHOLD);
      if (hit) learnedHits++;
    }
    // 注：酸/苦/酒体等连续口味维度不计入行为加成——它们是泛化口味、多数酒都满足，
    // 计入会削弱最个人的"基酒/心情/场景"信号；口味维度由用户显式偏好(acidPref 等)路径处理。
    if (learnedHits > 0) {
      behaviorBonus = Math.min(BEHAVIOR_WEIGHT, learnedHits * 4);
    }
  }

  // 全局模型（未来 C）：drinkPopularity 作小幅流行度加成(≤3)，不主导、本地恒为 null
  let popularityBonus = 0;
  let popVal = 0;
  if (globalModel && globalModel.drinkPopularity) {
    popVal = globalModel.drinkPopularity[d.id] || 0;
    if (popVal > 0) popularityBonus = Math.min(3, Math.round(popVal * 3));
  }
  const finalScore = Math.min(100, score + behaviorBonus + popularityBonus);

  const reasons = [];
  for (const s of r.signals) {
    if (reasons.length >= 3) break;
    if (s.hit && s.reason) reasons.push(s.reason);
  }
  if (behaviorBonus > 0 && reasons.length < 3) {
    reasons.push('你常喝这类，应该合你口味');
  }
  if (popularityBonus > 0 && reasons.length < 3 && popVal >= 0.5) {
    reasons.push('这款很多人都爱喝');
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

function rankDrinks(prefs, learned, globalModel, excludeIds) {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const pool = EX ? DRINKS.filter((d) => !EX.has(d.id)) : DRINKS;
  return pool.map((d) => scoreDrink(d, prefs, learned, globalModel)).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.id < b.id ? -1 : 1;
  });
}

function coldStartBand(size = 8, globalModel, excludeIds) {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const pool = EX ? DRINKS.filter((d) => !EX.has(d.id)) : DRINKS;
  const bySpirit = {};
  for (const d of pool) {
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
  return rotated.map((d) => scoreDrink(d, {}, undefined, globalModel)).slice(0, Math.max(3, size));
}

function topBand(prefs, size = 8, learned, globalModel, excludeIds) {
  if (!hasSignal(prefs, learned)) return coldStartBand(size, globalModel, excludeIds);
  const ranked = rankDrinks(prefs, learned, globalModel, excludeIds);
  const top = ranked.length ? ranked[0].score : 0;
  const threshold = Math.max(40, Math.round(top * 0.7));
  let band = ranked.filter((r) => r.score >= threshold);
  if (band.length < 3) {
    band = ranked.slice(0, Math.min(size, ranked.length));
  }
  return band.slice(0, Math.max(3, size));
}

// ---- 关系图谱组合层（主流程生效，非酒柜专属）----
// 架构：第一层 scoreDrink 算「倾向分」(公式+埋点)为主；第二层图谱只做组合，不新增打分、不推翻分数：
//   ① tie-break 重排：同分(近分)按图谱邻接度(相对 anchors：当前卡/收藏/已互动)降序；
//   ② 气泡守卫：单一基酒占比>50% 时注入 anchors 的 mirror/family 邻居。
// anchors = cabinetFavs ∪ behavior 高频互动 ∪ anchorId(当前卡)。冷启动无锚点时不生效。
function collectAnchors(prefs, anchorId) {
  const ids = {};
  if (prefs.cabinetFavs) prefs.cabinetFavs.forEach(function (id) { ids[id] = true; });
  if (anchorId) ids[anchorId] = true;
  try {
    const store = loadBehaviorStore();
    if (store && store.drinks) {
      Object.keys(store.drinks)
        .map(function (id) {
          return {
            id: id,
            w:
              (store.drinks[id].makeCompleteCount || 0) * 2 +
              (store.drinks[id].detailViewCount || 0) +
              (store.drinks[id].dwellMsTotal || 0) / 600000
          };
        })
        .filter(function (x) { return x.w > 0; })
        .sort(function (a, b) { return b.w - a.w; })
        .slice(0, 3)
        .forEach(function (x) { ids[x.id] = true; });
    }
  } catch (e) {
    /* 行为库读取失败不影响图谱组合 */
  }
  return Object.keys(ids).map(function (id) { return getDrinkById(id); }).filter(Boolean);
}

// 单杯对 anchors 的图谱亲和度 0..1：同族封顶 0.6，跨界按风味距离线性 0..0.4
function graphAffinity(d, anchors) {
  if (!anchors.length) return 0;
  let best = 0;
  for (const a of anchors) {
    if (!a) continue;
    if (a.baseSpirit === d.baseSpirit) best = Math.max(best, 0.6);
    const dist = flavorDistance(a, d);
    if (dist <= 1.8) best = Math.max(best, 0.4 * (1 - dist / 1.8));
  }
  return best;
}

// 图谱组合重排：分数优先，同分(近分)内按图谱亲和度降序——只做 tie-break，不推翻倾向
function rankWithGraph(band, anchors) {
  if (!anchors.length) return band;
  const aff = {};
  band.forEach(function (r) { aff[r.id] = graphAffinity(getDrinkById(r.id), anchors); });
  return band.slice().sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return (aff[b.id] || 0) - (aff[a.id] || 0);
  });
}

function buildExplorationBand(prefs, size = 8, useBehavior = true, globalModel, excludeIds, anchorId) {
  const EX = excludeIds && excludeIds.length ? new Set(excludeIds) : null;
  const learned = useBehavior ? learnFromBehavior() : undefined;
  let band = topBand(prefs, size, learned, globalModel, excludeIds);
  if (band.length <= 1) return band;

  // 防信息茧房：偏好明显且带内全为已探索基酒时，注入 1 杯未探索基酒（排除已展示过的）
  if (learned && learned.active && learned.baseSpiritAffinity) {
    const explored = {};
    for (const k of Object.keys(learned.baseSpiritAffinity)) explored[k] = true;
    const allExplored = band.every((rr) => {
      const d = getDrinkById(rr.id);
      return d && explored[d.baseSpirit];
    });
    if (allExplored) {
      const unexplored = DRINKS.filter((d) => !explored[d.baseSpirit] && (!EX || !EX.has(d.id)));
      if (unexplored.length) {
        const scored = unexplored
          .map((d) => scoreDrink(d, prefs, learned, globalModel))
          .sort((a, b) => b.score - a.score);
        const pick = scored[0];
        if (pick) {
          const insertAt = 1 + Math.floor(Math.random() * (band.length - 1));
          band = band.slice(0, insertAt).concat(pick, band.slice(insertAt));
        }
      }
    }
  }

  // 关系图谱组合层（主流程生效，不限于酒柜）：先按图谱亲和度做同分 tie-break 重排
  const anchors = collectAnchors(prefs, anchorId);
  band = rankWithGraph(band, anchors);

  // 关系图谱组合注入（主流程生效，不限于酒柜）：
  //  (1) 当前卡锚点相关卡：anchorId 存在时注入其 mirror/family 邻居 1–2 张（实时结合图谱）；
  //  (2) 气泡守卫：单一基酒占比>50% 时再注入 anchors 邻居。两者仅替换尾部、保留带首 2 杯。
  if (anchors.length >= 1) {
    var injectCands = [];
    if (anchorId) {
      const ad = getDrinkById(anchorId);
      if (ad) {
        injectCands = injectCands.concat(mirrorNeighbors([ad], 1), familyNeighbors([ad], 1));
      }
    }
    var spiritCount = {};
    band.forEach(function (rr) {
      var d = getDrinkById(rr.id);
      if (d) spiritCount[d.baseSpirit] = (spiritCount[d.baseSpirit] || 0) + 1;
    });
    var dominant = 0;
    Object.keys(spiritCount).forEach(function (k) { if (spiritCount[k] > dominant) dominant = spiritCount[k]; });
    if (dominant > band.length / 2) {
      injectCands = injectCands.concat(mirrorNeighbors(anchors, 2), familyNeighbors(anchors, 1));
    }
    var inject = injectCands
      .map(function (m) { return scoreDrink(m, prefs, learned, globalModel); })
      .filter(function (r) { return !band.some(function (b) { return b.id === r.id; }) && (!EX || !EX.has(r.id)); })
      .slice(0, 2);
    if (inject.length) {
      var keep = band.slice(0, 2);
      var rest = band.slice(2).filter(function (r) { return !inject.some(function (i) { return i.id === r.id; }); });
      band = keep.concat(inject).concat(rest).slice(0, Math.max(3, size));
    }
  }

  // 末尾去重（防注入重复）
  const seen = new Set();
  band = band.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)));

  const off = Math.floor(Math.random() * band.length);
  return band.slice(off).concat(band.slice(0, off));
}

module.exports = {
  scoreDrink,
  rankDrinks,
  topBand,
  buildExplorationBand,
  coldStartBand,
  getDrinkById,
  learnFromBehavior
};
