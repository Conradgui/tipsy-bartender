// 口味画像文案库：纯数据 + 一个查表函数，无副作用，不引入 LLM。
//
// 文案撰写严格遵循 `plans/taste-copy-guidelines.md`：
//   - 不要数字（不含 %, 不含 0-9）
//   - 不要报告词（占比/反映/主要/数据/趋势…）
//   - body 末尾无句号；tail 末尾也无句号
//   - 第二人称"你"，建议性而非判定性
//   - **拼接撞头防护**（§ 三.8）：非 combo 路径下 family.body + flavor.body 拼接，
//     两段 body 的前 4 字结构不可相同。mid/low 表的开头词做差异化设计
//     （family 用主语/场景/量词，flavorSig 用风味名主语/你+感官动词）。
//   - 整体读起来像吧台后的微醺调酒师在说话，不像 KPI 报告

export type FamilyBucket = 'family.high' | 'family.mid' | 'family.low';
export type FlavorBucket = 'flavorSig.high' | 'flavorSig.mid' | 'flavorSig.low';

export interface CopyEntry {
  label: string;
  body: string;
}

export interface TasteCopyLibrary {
  // 家族桶：按 (BaseSpirit, FamilyBucket) 索引，7 家族 × 3 桶
  byFamily: Record<string, Record<string, CopyEntry>>;
  // 风味结构桶：按 (FlavorSig, FlavorBucket) 索引，5 结构 × 3 桶
  byFlavorSig: Record<string, Record<string, CopyEntry>>;
  // 联合桶：key 形如 '金酒|酸结构'；命中时优先使用
  byCombo: Partial<Record<string, CopyEntry>>;
}

export const TASTE_COPY: TasteCopyLibrary = {
  byFamily: {
    // 金酒：high 你总在回头... / mid 金酒像是为你... / low 金酒不是你常点...
    金酒: {
      'family.high': { label: '你常点的', body: '你总在回头找金酒，像挑一个老朋友' },
      'family.mid': { label: '口味画像', body: '金酒像是为你调好的，几次下来你一直在点' },
      'family.low': { label: '口味画像', body: '金酒不是你常点的，但偶尔那杯，留个位置' },
    },
    // 威士忌：high 威士忌是你的长情 / mid 威士忌你挑过几杯 / low 你不常点威士忌
    威士忌: {
      'family.high': { label: '你常点的', body: '威士忌是你的长情，慢慢晃，不急着走' },
      'family.mid': { label: '口味画像', body: '威士忌你挑过几杯，都是有点故事的' },
      'family.low': { label: '口味画像', body: '你不常点威士忌，但偶尔那杯琥珀色的，挺像你' },
    },
    // 朗姆：high 朗姆是你熟悉的味道 / mid 朗姆像是你熟悉的 / low 朗姆偶尔会出现
    朗姆: {
      'family.high': { label: '你常点的', body: '朗姆是你熟悉的味道，像海边的晚风' },
      'family.mid': { label: '口味画像', body: '朗姆像是你熟悉的味道，总在傍晚出现' },
      'family.low': { label: '口味画像', body: '朗姆偶尔会出现，像夏夜里一杯凉过的' },
    },
    // 伏特加：high 伏特加是你的日常 / mid 杯柜上伏特加常被... / low 伏特加不抢戏
    伏特加: {
      'family.high': { label: '你常点的', body: '伏特加是你的日常，简单、利落、不啰嗦' },
      'family.mid': { label: '口味画像', body: '杯柜上，伏特加常被你先拿起' },
      'family.low': { label: '口味画像', body: '伏特加不抢戏，但简简单单的一杯你也爱' },
    },
    // 龙舌兰：high 龙舌兰像你常待的角落 / mid 龙舌兰那抹酸亮... / low 龙舌兰你偶尔叫...
    龙舌兰: {
      'family.high': { label: '你常点的', body: '龙舌兰像是你常待的角落，有点冲，但很明亮' },
      'family.mid': { label: '口味画像', body: '龙舌兰那抹酸亮的劲儿，挺合你的' },
      'family.low': { label: '口味画像', body: '龙舌兰你偶尔叫一杯，留点不一样的余味' },
    },
    // 白兰地：high 白兰地是你的压轴 / mid 白兰地给你的... / low 白兰地沉一点...
    白兰地: {
      'family.high': { label: '你常点的', body: '白兰地是你的压轴，慢慢来，不赶时间' },
      'family.mid': { label: '口味画像', body: '白兰地给你的，就是那种温温的踏实' },
      'family.low': { label: '口味画像', body: '白兰地沉一点，暖一点，你偶尔要一杯' },
    },
    // 清酒：high 清酒是你的习惯 / mid 一杯清酒，就够了 / low 清酒你偶尔要一杯
    清酒: {
      'family.high': { label: '你常点的', body: '清酒是你的习惯，喝得清，少而精' },
      'family.mid': { label: '口味画像', body: '一杯清酒，就够了——你常点小份清雅' },
      'family.low': { label: '口味画像', body: '清酒你偶尔要一杯，就那一小杯，刚刚好' },
    },
  },
  byFlavorSig: {
    // 酸：high 你偏爱那点明亮 / mid 酸感是你挑酒时 / low 酸感不是你常点
    酸结构: {
      'flavorSig.high': { label: '口味画像', body: '你偏爱那点明亮，像傍晚开灯那一刻的提神' },
      'flavorSig.mid': { label: '口味画像', body: '酸感是你挑酒时的常客' },
      'flavorSig.low': { label: '口味画像', body: '酸感不是你常点的主线，偶尔会想点一杯提神' },
    },
    // 甜：high 你偏爱甜一点 / mid 甜感是那几杯里 / low 酒里那点甜
    甜结构: {
      'flavorSig.high': { label: '口味画像', body: '你偏爱甜一点的，留点温度' },
      'flavorSig.mid': { label: '口味画像', body: '甜感是那几杯里柔柔的底色' },
      'flavorSig.low': { label: '口味画像', body: '酒里那点甜，你不挑着找，偶尔留那么一口' },
    },
    // 苦：high 你偏爱醇苦 / mid 你慢慢欣赏 / low 带苦底的酒
    苦结构: {
      'flavorSig.high': { label: '口味画像', body: '你偏爱醇苦的那一口，像等回甘' },
      'flavorSig.mid': { label: '口味画像', body: '你慢慢欣赏的是那点苦底' },
      'flavorSig.low': { label: '口味画像', body: '带苦底的酒你不常碰，偶尔会点一杯等回甘' },
    },
    // 烈：high 你偏爱浓烈 / mid 你收下那几杯 / low 偏烈的酒
    烈结构: {
      'flavorSig.high': { label: '口味画像', body: '你偏爱浓烈的那口，痛快' },
      'flavorSig.mid': { label: '口味画像', body: '你收下那几杯，暖意在底里' },
      'flavorSig.low': { label: '口味画像', body: '偏烈的酒你不追，偶尔点一杯暖暖胃' },
    },
    // 清爽：high 你偏爱轻盈 / mid 你点酒时偏爱 / low 清爽的酒
    清爽结构: {
      'flavorSig.high': { label: '口味画像', body: '你偏爱轻盈的一杯，干净利落' },
      'flavorSig.mid': { label: '口味画像', body: '你点酒时偏爱的那口清爽' },
      'flavorSig.low': { label: '口味画像', body: '清爽的酒你不固定，偶尔会要一杯收收尾' },
    },
  },
  // 联合桶：9 条。主体句各自独立不拼接，故不需做撞头防护；
  // 但仍做开头词多样化，让 9 条不全部"你..."开头。
  byCombo: {
    '金酒|酸结构': { label: '金酒系 · 酸结构', body: '你总爱金酒那一抹明亮，像吧台灯打亮的一杯' },
    '金酒|清爽结构': { label: '金酒系 · 清爽结构', body: '金酒里那点轻盈，干干净净' },
    '威士忌|苦结构': { label: '威士忌系 · 苦结构', body: '威士忌那点苦底，等它回甘' },
    '威士忌|甜结构': { label: '威士忌系 · 甜结构', body: '你偏爱威士忌里那点温润的甜' },
    '朗姆|甜结构': { label: '朗姆系 · 甜结构', body: '朗姆那点海边的甜，像夏夜的风' },
    '朗姆|酸结构': { label: '朗姆系 · 酸结构', body: '你常点朗姆，挑的就是那抹提神的酸' },
    '伏特加|清爽结构': { label: '伏特加系 · 清爽结构', body: '伏特加那口干脆，一下去就利落' },
    '龙舌兰|酸结构': { label: '龙舌兰系 · 酸结构', body: '龙舌兰那股酸亮的劲儿，挺合你' },
    '白兰地|甜结构': { label: '白兰地系 · 甜结构', body: '白兰地温温的那种踏实' },
  },
};

// 文案查表。combo 命中走 combo；未命中走家族+风味结构；都追加收尾建议句。
// 末尾不带句号（指南 § 三.4）。
export function lookupCopy(
  library: TasteCopyLibrary,
  family: string,
  flavorSig: string,
  familyBucket: FamilyBucket,
  flavorBucket: FlavorBucket,
  _familyPct: number, // 保留签名兼容，但本指南版本不再使用（§ 三.1 禁止数字）
  _flavorSigPct: number, // 同上
  suggestion?: { name: string; reason: string } | null
): { label: string; body: string } {
  const comboKey = family + '|' + flavorSig;
  const combo = library.byCombo ? library.byCombo[comboKey] : undefined;

  let label: string;
  let mainBody: string;
  if (combo) {
    label = combo.label;
    mainBody = combo.body;
  } else {
    const famEntry = entryAt(library.byFamily, family, familyBucket);
    const flvEntry = entryAt(library.byFlavorSig, flavorSig, flavorBucket);
    label = famEntry.label;
    mainBody = famEntry.body + ' ' + flvEntry.body;
  }

  // 末尾不带句号——让洞察卡最后一行留有余地
  const tail = suggestion
    ? `不如试试「${suggestion.name}」——${suggestion.reason}`
    : '可以挑同家族里更特别的款，或换一种基酒扩宽口味';
  return { label, body: mainBody + ' ' + tail };
}

// 查表兜底：byFamily/byFlavorSig 覆盖全枚举，走到这里说明新增了家族/风味结构但忘了补文案。
function entryAt(
  table: Record<string, Record<string, CopyEntry>>,
  key: string,
  bucket: string
): CopyEntry {
  const row: Record<string, CopyEntry> | undefined = table[key];
  const entry: CopyEntry | undefined = row ? row[bucket] : undefined;
  if (entry) return entry;
  return { label: '口味画像', body: '你收下了一些酒，口味正在成形' };
}