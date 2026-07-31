// Fallback Snapshot — Canonical Runtime Integration (CRI).
//
// 只读安全网：集成前 8 杯 Legacy 内联数据原样冻结于此。
// 当包内 catalog 副本缺失 / canonical guard 失败 / adapter 失败 / legacy guard 失败时，
// drinks.ts 自动回退到本快照，保证 5 屏与收藏/行为数据不中断、不返空。
//
// 本文件不随普通 catalog 更新同步；如需回退内容变更，须显式编辑并评审。
// 单一手写事实源始终是 data/catalog.v1.json（经 scripts/sync-catalog.js 同步进包）。
import type { Drink } from './drinks';

export const FALLBACK_DRINKS: Drink[] = [
  {
    id: 'whiskey-sour',
    estimatedMinutes: 5,
    difficulty: 2,
    requiredTools: ['shaker', 'strainer', 'fine_strainer'],
    name: '威士忌酸酒',
    enName: 'Whiskey Sour',
    category: '经典鸡尾酒',
    baseSpirit: '威士忌',
    glass: 'rocks',
    liquid: 'classic',
    moodTags: ['放松', '安静'],
    quickFacts: ['5 分钟', '酸甜平衡', '新手友好'],
    summary: '今晚这杯，酸甜平衡又清爽，刚好配你的心情。',
    reasons: [
      '威士忌的醇厚被柠檬的酸感托住，喝起来利落不黏。',
      '蛋清带来绵密口感，入口柔、收尾干净。',
      '5 分钟就能调好，不需要专业工具。'
    ],
    flavor: { 酸: '强', 甜: '中', 苦: '弱', 烈: '中', 清爽: '强' },
    scenarios: ['在家', '餐后'],
    recipe: [
      { name: '威士忌', amount: '45 ml' },
      { name: '柠檬汁', amount: '25 ml' },
      { name: '糖浆', amount: '15 ml' },
      { name: '蛋清', amount: '1 个' },
      { name: '苦精', amount: '2 滴' }
    ],
    steps: [
      '将所有材料倒入雪克杯，先干摇（不加冰）15 秒起泡。',
      '加冰摇和 10 秒，倒进冰镇过的岩石杯。',
      '滴上苦精，放一片柠檬装饰即可。'
    ],
    story: '公认最早的印刷配方见于 1862 年 Jerry Thomas 的《调酒师指南》，是「酸酒（Sour）」家族结构标准化的代表之一；后由 IBA 收入官方鸡尾名录。',
    altText: '想更清爽？把威士忌换成金酒，就是一杯金菲兹。',
    collection: '经典必喝'
  },
  {
    id: 'gin-tonic',
    estimatedMinutes: 3,
    difficulty: 1,
    requiredTools: [],
    name: '金汤力',
    enName: 'Gin Tonic',
    category: '经典鸡尾酒',
    baseSpirit: '金酒',
    glass: 'highball',
    liquid: 'citrus',
    moodTags: ['热闹', '开心'],
    quickFacts: ['3 分钟', '清爽气泡', '零门槛'],
    summary: '气泡在舌尖跳，柑橘香慢慢散开——很适合今晚的轻松场子。',
    reasons: [
      '金酒的杜松子香和汤力水天然合拍。',
      '高杯加冰，喝起来通透不压胃。',
      '材料三样，调错的概率极低。'
    ],
    flavor: { 酸: '弱', 甜: '弱', 苦: '中', 烈: '中', 清爽: '强' },
    scenarios: ['聚会', '餐后'],
    recipe: [
      { name: '金酒', amount: '50 ml' },
      { name: '汤力水', amount: '100 ml' },
      { name: '青柠', amount: '1 角' }
    ],
    steps: [
      '高杯装满冰，倒入金酒。',
      '补满汤力水，轻轻提拉混合。',
      '青柠角挤汁后丢进杯里。'
    ],
    story: '起源于 19 世纪英属印度的防疫药水，后来成了全球最畅销的高球之一。',
    altText: '想更果香？加几片黄瓜，就是一杯清爽夏日金汤力。',
    collection: '清爽易饮'
  },
  {
    id: 'mojito',
    estimatedMinutes: 5,
    difficulty: 2,
    requiredTools: ['muddler'],
    name: '莫吉托',
    enName: 'Mojito',
    category: '经典鸡尾酒',
    baseSpirit: '朗姆',
    glass: 'highball',
    liquid: 'grass',
    moodTags: ['开心', '热闹'],
    quickFacts: ['5 分钟', '薄荷清凉', '夏日首选'],
    summary: '薄荷和青柠在气泡里打转，第一口就降温了。',
    reasons: [
      '薄荷的凉感让整杯酒很「呼吸」。',
      '青柠平衡了朗姆的甜，不腻。',
      '视觉清爽，适合拍照也适合慢慢喝。'
    ],
    flavor: { 酸: '中', 甜: '中', 苦: '弱', 烈: '弱', 清爽: '强' },
    scenarios: ['聚会', '在家'],
    recipe: [
      { name: '白朗姆', amount: '50 ml' },
      { name: '青柠', amount: '半个' },
      { name: '薄荷叶', amount: '8 片' },
      { name: '糖浆', amount: '20 ml' },
      { name: '苏打水', amount: '补满' }
    ],
    steps: [
      '青柠和薄荷加糖浆轻压出香。',
      '加冰倒朗姆，补满苏打水。',
      '轻搅，薄荷枝装饰。'
    ],
    story: '海明威在哈瓦那喝出名气的古巴国民 highball。',
    altText: '不要酒精？去掉朗姆，就是一杯 Virgin Mojito。',
    collection: '清爽易饮'
  },
  {
    id: 'cosmopolitan',
    estimatedMinutes: 4,
    difficulty: 2,
    requiredTools: ['shaker', 'strainer'],
    name: '大都会',
    enName: 'Cosmopolitan',
    category: '经典鸡尾酒',
    baseSpirit: '伏特加',
    glass: 'coupe',
    liquid: 'berry',
    moodTags: ['热闹', '开心'],
    quickFacts: ['4 分钟', '莓果酸甜', '优雅'],
    summary: '粉色的酒，酸得很克制，尾韵一点点橙香。',
    reasons: [
      '蔓越莓和青柠让酸感干净不冲。',
      '君度带来橙皮香，层次比想象丰富。',
      '马天尼杯一端的优雅，适合认真喝一杯。'
    ],
    flavor: { 酸: '中', 甜: '中', 苦: '弱', 烈: '中', 清爽: '中' },
    scenarios: ['聚会', '在家'],
    recipe: [
      { name: '柑橘伏特加', amount: '45 ml' },
      { name: '蔓越莓汁', amount: '30 ml' },
      { name: '青柠汁', amount: '15 ml' },
      { name: '君度', amount: '15 ml' }
    ],
    steps: [
      '所有材料加冰摇和 10 秒。',
      '滤入冰镇马天尼杯。',
      '橙皮卷一下装饰。'
    ],
    story: '90 年代因《欲望都市》走红，成了都市鸡尾酒的符号。',
    altText: '想更酸？把蔓越莓汁减半，青柠汁加倍。',
    collection: '清爽易饮'
  },
  {
    id: 'old-fashioned',
    estimatedMinutes: 4,
    difficulty: 2,
    requiredTools: ['muddler', 'bar_spoon'],
    name: '古典',
    enName: 'Old Fashioned',
    category: '经典鸡尾酒',
    baseSpirit: '威士忌',
    glass: 'rocks',
    liquid: 'classic',
    moodTags: ['安静', '放松'],
    quickFacts: ['4 分钟', '醇厚', '慢饮'],
    summary: '一块冰慢慢化，威士忌的甜和苦在杯里慢慢展开。',
    reasons: [
      '糖块和苦精把威士忌的圆润勾出来。',
      '大冰球融化慢，越喝越柔。',
      '极简结构，喝的是基酒本身。'
    ],
    flavor: { 酸: '弱', 甜: '中', 苦: '中', 烈: '强', 清爽: '弱' },
    scenarios: ['在家', '餐后'],
    recipe: [
      { name: '波本威士忌', amount: '45 ml' },
      { name: '糖块', amount: '1 块' },
      { name: '苦精', amount: '2 滴' },
      { name: '水', amount: '1 茶匙' }
    ],
    steps: [
      '杯里放糖块、苦精、水，搅化。',
      '加威士忌和冰块，搅拌 20 秒。',
      '橙皮油喷一下，入杯。'
    ],
    story: '公认最古老的鸡尾酒之一，名字就是「古典」本身。',
    altText: '用黑麦威士忌会更辛香，适合冬天。',
    collection: '经典必喝'
  },
  {
    id: 'tom-collins',
    estimatedMinutes: 4,
    difficulty: 1,
    requiredTools: ['shaker', 'strainer'],
    name: '汤姆柯林斯',
    enName: 'Tom Collins',
    category: '经典鸡尾酒',
    baseSpirit: '金酒',
    glass: 'collins',
    liquid: 'citrus',
    moodTags: ['开心', '热闹'],
    quickFacts: ['4 分钟', '气泡清爽', '解腻'],
    summary: '像一杯会微醺的柠檬苏打，夏天喝很开胃。',
    reasons: [
      '柠檬的酸被汽水托成气泡感。',
      '金酒藏在后面，度数友好。',
      '长杯加冰，适合慢慢啜。'
    ],
    flavor: { 酸: '强', 甜: '中', 苦: '弱', 烈: '弱', 清爽: '强' },
    scenarios: ['聚会', '在家'],
    recipe: [
      { name: '金酒', amount: '45 ml' },
      { name: '柠檬汁', amount: '30 ml' },
      { name: '糖浆', amount: '15 ml' },
      { name: '苏打水', amount: '补满' }
    ],
    steps: [
      '雪克杯加金酒、柠檬、糖浆摇和。',
      '滤入高杯冰块，补满苏打水。',
      '柠檬片装饰。'
    ],
    story: '源自 1874 年纽约的「Tom Collins 恶作剧」——有人谎称一位叫 Tom Collins 的人在邻近酒吧说你坏话，引得满城找人；调酒师杰瑞·托马斯在 1876 年把金酒+柠檬+糖浆+苏打这杯酒收入酒谱，借恶作剧之名让它成了经典柯林斯家族的标杆。',
    altText: '换成威士忌就是 John Collins。',
    collection: '清爽易饮'
  },
  {
    id: 'whiskey-highball',
    estimatedMinutes: 2,
    difficulty: 1,
    requiredTools: [],
    name: '威士忌高球',
    enName: 'Whisky Highball',
    category: '经典鸡尾酒',
    baseSpirit: '威士忌',
    glass: 'highball',
    liquid: 'classic',
    moodTags: ['放松'],
    quickFacts: ['2 分钟', '气泡', '极简'],
    summary: '威士忌加气泡水，什么多余都没有，很诚实的一杯。',
    reasons: [
      '汽水放大了威士忌的谷物香。',
      '两样材料，永远调得出来。',
      '低负担，适合想喝点但不想醉。'
    ],
    flavor: { 酸: '弱', 甜: '弱', 苦: '弱', 烈: '中', 清爽: '强' },
    scenarios: ['在家', '户外'],
    recipe: [
      { name: '威士忌', amount: '45 ml' },
      { name: '苏打水', amount: '补满' }
    ],
    steps: [
      '高杯满冰，倒威士忌。',
      '补满冰镇苏打水，轻提。'
    ],
    story: '日本威士忌文化里的国民喝法，讲究「三刻冰、二分酒、五分水」。',
    altText: '用生姜汽水就是姜味高球，更暖。',
    collection: '清爽易饮'
  },
  {
    id: 'sake-sour',
    estimatedMinutes: 3,
    difficulty: 1,
    requiredTools: ['shaker', 'strainer'],
    name: '清酒酸酒',
    enName: 'Sake Sour',
    category: '便利店调酒',
    baseSpirit: '清酒',
    glass: 'rocks',
    liquid: 'tea',
    moodTags: ['放松', '安静'],
    quickFacts: ['3 分钟', '米香', '柔和'],
    summary: '清酒的米香被柠檬轻轻一提，尾韵干净得像叹了口气。',
    reasons: [
      '清酒本身柔和，加酸更立体。',
      '便利店就能凑齐材料。',
      '口感圆润，不挑场合。'
    ],
    flavor: { 酸: '中', 甜: '中', 苦: '弱', 烈: '弱', 清爽: '中' },
    scenarios: ['在家', '户外'],
    recipe: [
      { name: '清酒', amount: '60 ml' },
      { name: '柠檬汁', amount: '20 ml' },
      { name: '糖浆', amount: '10 ml' }
    ],
    steps: [
      '材料加冰摇和 8 秒。',
      '滤入岩石杯加冰。'
    ],
    story: '清酒友好的酸酒化，是近年亚洲酒吧的常客。',
    altText: '换成气泡清酒更轻盈。',
    collection: '风味进阶'
  }
];
