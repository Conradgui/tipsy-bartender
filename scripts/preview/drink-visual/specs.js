// ============================================================================
// 酒品规格数据（Drink Specs）—— 管线 S1 输出 / 引擎输入
// 加一杯酒 = 在此追加一条数据，引擎自动渲染（可复用）
// 坐标约定：viewBox 200×240；冰/装饰坐标见各字段注释
// ============================================================================
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DrinkSpecs = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return [
    // ------------------------------------------------------------------ 1
    {
      cn: '尼格罗尼', en: 'Negroni', glass: 'rocks', tag: '深红橙 · 大冰 · 橙片',
      liquid: { c1: '#C9502E', c2: '#7E2A17', height: 0.85 },
      ice: [
        { x: 78, y: 0.42, size: 28, rot: 8, op: 0.95 },
        { x: 110, y: 0.34, size: 24, rot: -12, op: 0.9 },
        { x: 92, y: 0.62, size: 20, rot: 14, op: 0.85 }
      ],
      garnish: [ { type: 'orangeWheel', anchor: 'right', dx: -2, dy: -2, rot: 10, scale: 1.15 } ],
      ref: '源图复核 2026-08-13：橙切片挂在杯口（非橙皮卷），3-4 块大方冰填杯，液面 ~85%'
    },
    // ------------------------------------------------------------------ 2
    {
      cn: '莫吉托', en: 'Mojito', glass: 'highball', tag: '淡薄荷绿 · 碎冰',
      liquid: { c1: '#E3EDDA', c2: '#B4CBA6', height: 0.86 },
      ice: [
        { x: 76, y: 0.5, size: 16, rot: 14 },
        { x: 104, y: 0.36, size: 13, rot: -10 },
        { x: 90, y: 0.68, size: 12, rot: 5 }
      ],
      bubbles: [ { x: 82, y: 138, r: 2.6 }, { x: 106, y: 150, r: 2 }, { x: 94, y: 128, r: 2.2 }, { x: 114, y: 122, r: 1.8 } ],
      garnish: [
        { type: 'mintSprig', anchor: 'left', dx: 8, dy: -3, rot: 8, scale: 1 },
        { type: 'limeWheel', anchor: 'right', dx: -10, dy: -5, rot: 14, scale: 0.95 },
        { type: 'mintLeaf', ax: 96, ay: 126, rot: 18, scale: 0.9, op: 0.85 },
        { type: 'mintLeaf', ax: 112, ay: 134, rot: -24, scale: 0.8, op: 0.75 }
      ],
      ref: '搜索核实「浑浊淡绿、半透明、带薄荷叶」「碎冰或冰块」——捣碎薄荷青柠的天然浑浊浅绿，苏打气泡'
    },
    // ------------------------------------------------------------------ 3
    {
      cn: '玛格丽特', en: 'Margarita', glass: 'coupe', tag: '淡黄绿 · 盐边',
      liquid: { c1: '#EAF0D8', c2: '#C6D4A4', height: 0.72 },
      rimBand: { color: '#FBF9F4', width: 7 },
      garnish: [ { type: 'limeWheel', anchor: 'right', dx: -9, dy: -4, rot: 12, scale: 0.95 } ],
      ref: '搜索核实「pale, cloudy greenish-yellow」「salt rim + lime wheel」——龙舌兰 + 青柠 + 橙酒的淡绿，盐边是标志'
    },
    // ------------------------------------------------------------------ 4
    {
      cn: '浓缩咖啡马天尼', en: 'Espresso Martini', glass: 'coupe', tag: '咖啡棕黑 · 泡沫',
      liquid: {
        c1: '#5B3A24', c2: '#261308', height: 0.64,
        bands: [
          { topFrac: 0, heightFrac: 0.5, c1: '#5B3A24', c2: '#261308' },
          { topFrac: 0.5, heightFrac: 0.14, c1: '#E9D4AC', c2: '#C9A96F' }
        ]
      },
      garnish: [
        { type: 'bean', ax: 88, ay: 106, rot: 24 },
        { type: 'bean', ax: 100, ay: 102, rot: -15 },
        { type: 'bean', ax: 112, ay: 107, rot: 40 }
      ],
      ref: '搜索核实「dark brown, almost black + tan foam + three beans」——摇和 crema 泡沫 + 3 粒咖啡豆是标志'
    },
    // ------------------------------------------------------------------ 5
    {
      cn: '白俄罗斯', en: 'White Russian', glass: 'rocks', tag: '奶白分层',
      liquid: {
        c1: '#4A2E1E', c2: '#2A1608', height: 0.73,
        bands: [
          { topFrac: 0, heightFrac: 0.45, c1: '#4A2E1E', c2: '#2A1608' },
          { topFrac: 0.45, heightFrac: 0.28, c1: '#F7F0E2', c2: '#E9DCC2' }
        ]
      },
      ice: [
        { x: 72, y: 0.22, size: 26, rot: 11 },
        { x: 108, y: 0.28, size: 21, rot: -7 }
      ],
      ref: '搜索核实「乳白色」「下层深咖啡色、上层白色奶油」——鲜奶油浮层是结构关键，饮前搅拌'
    },
    // ------------------------------------------------------------------ 6
    {
      cn: '血腥玛丽', en: 'Bloody Mary', glass: 'highball', tag: '番茄红 · 芹菜',
      liquid: { c1: '#C84C3A', c2: '#8A2B1E', height: 0.82 },
      ice: [
        { x: 82, y: 0.5, size: 24, rot: 8 },
        { x: 110, y: 0.38, size: 20, rot: -12 }
      ],
      garnish: [
        { type: 'celery', ax: 88, ay: 160, rot: 4, scale: 1 },
        { type: 'lemonWedge', anchor: 'left', dx: 8, dy: 6, rot: -22, scale: 0.95 }
      ],
      ref: '搜索核实「deep red / red-orange」「tall glass + celery + lemon + olives」——芹菜杆立于杯内、高过杯口，装饰盛宴是辨识核心'
    },
    // ------------------------------------------------------------------ 7
    {
      cn: '椰林飘香', en: 'Piña Colada', glass: 'hurricane', tag: '奶白淡黄 · 菠萝',
      liquid: { c1: '#FFF7E8', c2: '#F0DFB8', height: 0.85 },
      ice: [
        { x: 78, y: 0.55, size: 15, rot: 10 },
        { x: 108, y: 0.4, size: 13, rot: -8 },
        { x: 92, y: 0.68, size: 12, rot: 16 }
      ],
      garnish: [
        { type: 'pineWedge', ax: 96, ay: 118, rot: 8, scale: 1 },
        { type: 'cherry', ax: 112, ay: 116, rot: 0, scale: 1 }
      ],
      ref: '搜索核实「creamy white ~ pale yellow（#FFFF99~#FFFFFF）」「菠萝片 + 樱桃」——椰奶菠萝融合乳白渐变'
    }
  ];
});
