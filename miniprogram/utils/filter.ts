// 筛选逻辑（filter 页与 library 页共用的单一真相源，修复 ISS-02 计数一致）
import { DRINKS, Drink } from './drinks';

export interface FilterSel {
  bases: string[];
  feels: string[];
  mood: string; // '' | '放松' | '开心' | '热闹' | '安静'（radio 单选，单一维度横向切分）
  condPref: string; // '' | '直调可做' | '摇合制作' | '特别工具'（radio 单选，设备维度）
  scene: string[]; // 场景多选（OR）：在家 / 聚会 / 户外 / 餐后
  acidPref: string; // '' | '偏酸' | '均衡' | '偏甜'（radio 单选，互斥且穷举）
  bitterPref: string; // '' | '不苦' | '微苦'
  bodyPref: string; // '' | '清爽' | '醇和'
}

export const EMPTY_SEL: FilterSel = { bases: [], feels: [], mood: '', condPref: '', scene: [], acidPref: '', bitterPref: '', bodyPref: '' };

export function drinkMatchesFilter(d: Drink, sel: FilterSel): boolean {
  if (sel.bases.length && sel.bases.indexOf(d.baseSpirit) < 0) return false;

  // 心情：单一维度 radio 单选（放松/开心/热闹/安静）；有值时按 moodTags 收窄
  if (sel.mood) {
    if (d.moodTags.indexOf(sel.mood) < 0) return false;
  }

  if (sel.feels.length) {
    const ok = sel.feels.some((f) => {
      if (f === '轻盈') return d.flavor.烈 === '弱';
      if (f === '平衡') return d.flavor.烈 === '中';
      if (f === '浓烈') return d.flavor.烈 === '强';
      return true;
    });
    if (!ok) return false;
  }

  // 制作条件：设备复杂度（radio 单选，同一维度横向切分）
  // 直调可做：零工具，直接混合
  // 摇合制作：需 shaker/strainer（标准鸡尾酒工具）
  // 特别工具：需 muddler / fine_strainer / bar_spoon（超出基础工具）
  if (sel.condPref) {
    const tools = d.requiredTools || [];
    const hasBasic = tools.indexOf('shaker') >= 0 || tools.indexOf('strainer') >= 0;
    const hasSpecial = tools.some((t) =>
      t === 'muddler' || t === 'fine_strainer' || t === 'bar_spoon'
    );
    if (sel.condPref === '直调可做' && tools.length !== 0) return false;
    if (sel.condPref === '摇合制作' && (tools.length === 0 || hasSpecial)) return false;
    if (sel.condPref === '特别工具' && !hasSpecial) return false;
  }

  if (sel.scene.length) {
    if (!sel.scene.some((s) => d.scenarios.indexOf(s) >= 0)) return false;
  }

  if (sel.acidPref) {
    // 互斥且穷举的三分法：基于酸/甜等级严格比较（弱=1 < 中=2 < 强=3）
    const _o: Record<string, number> = { '弱': 1, '中': 2, '强': 3 };
    const sv = _o[d.flavor.酸] || 1, swv = _o[d.flavor.甜] || 1;
    if (sel.acidPref === '偏酸' && !(sv > swv)) return false;
    if (sel.acidPref === '均衡' && !(sv === swv)) return false;
    if (sel.acidPref === '偏甜' && !(swv > sv)) return false;
  }

  if (sel.bitterPref) {
    if (sel.bitterPref === '不苦' && d.flavor.苦 !== '弱') return false;
    if (sel.bitterPref === '微苦' && d.flavor.苦 === '弱') return false;
  }

  if (sel.bodyPref) {
    if (sel.bodyPref === '清爽' && d.flavor.清爽 === '弱') return false;
    if (sel.bodyPref === '醇和' && d.flavor.清爽 !== '弱') return false;
  }

  return true;
}

export function countFiltered(sel: FilterSel): number {
  return DRINKS.filter((d) => drinkMatchesFilter(d, sel)).length;
}

// collection 与 chip 筛选同时生效；返回 Drink[]（供 library 渲染）
export function filterDrinks(sel: FilterSel, collection: string): Drink[] {
  return DRINKS.filter(
    (d) => (!collection || d.collection === collection) && drinkMatchesFilter(d, sel)
  );
}
