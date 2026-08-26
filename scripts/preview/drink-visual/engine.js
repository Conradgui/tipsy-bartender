// ============================================================================
// 酒品视觉渲染引擎（Drink Visual Engine）
// 管线 S1/S2 内核：杯型库 + 装饰库 + 合成器
// 数据与渲染分离：specs.js 提供规格数据，本引擎统一渲染 → 加酒 = 加数据
// 双端复用：浏览器（看板内联 SVG）与 Node（自校验出图）共用
// ============================================================================
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.DrinkVisual = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 杯型库：每种杯 = 单一事实源（silhouette 轮廓 / interior 液区 / rim 杯口）
  // viewBox 统一 200×240；杯口在顶部、杯底在 ~224
  // --------------------------------------------------------------------------
  const GLASSES = {
    rocks: {
      name: 'rocks', label: '岩石杯',
      silhouette: 'M48 140 L152 140 L142 224 L58 224 Z',
      interior: 'M53 148 L147 148 L138 220 L62 220 Z',
      interiorTop: 148, interiorBottom: 220,
      rim: 'M48 140 L152 140',
      rimAnchors: { left: [50, 140], right: [150, 140], top: [100, 140] },
      baseY: 224, width: 104
    },
    highball: {
      name: 'highball', label: '高球杯',
      silhouette: 'M64 96 L136 96 L131 232 L69 232 Z',
      interior: 'M68 102 L132 102 L128 228 L72 228 Z',
      interiorTop: 102, interiorBottom: 228,
      rim: 'M64 96 L136 96',
      rimAnchors: { left: [66, 96], right: [134, 96], top: [100, 96] },
      baseY: 232, width: 72
    },
    collins: {
      name: 'collins', label: '柯林杯',
      silhouette: 'M70 84 L130 84 L126 234 L74 234 Z',
      interior: 'M74 90 L126 90 L123 230 L77 230 Z',
      interiorTop: 90, interiorBottom: 230,
      rim: 'M70 84 L130 84',
      rimAnchors: { left: [72, 84], right: [128, 84], top: [100, 84] },
      baseY: 234, width: 60
    },
    coupe: {
      name: 'coupe', label: '碟形杯',
      // 单一连续路径：左碗壁 → 碗底 → 顺滑收窄进高脚 → 顺滑展开成底座 → 右碗壁回顶
      silhouette: 'M40 80 C40 116 60 130 88 133 C91 133 92 133 93 132 L93 194 C93 202 88 206 76 206 C76 216 86 220 100 220 C114 220 124 216 124 206 C112 206 107 202 107 194 L107 132 C108 133 109 133 112 133 C140 130 160 116 160 80 Z',
      interior: 'M45 86 C45 116 64 128 100 128 C136 128 155 116 155 86 C138 94 62 94 45 86 Z',
      interiorTop: 86, interiorBottom: 128,
      rim: 'M40 80 C60 90 140 90 160 80',
      rimAnchors: { left: [42, 82], right: [158, 82], top: [100, 80] },
      baseY: 220, width: 120
    },
    martini: {
      name: 'martini', label: '马天尼杯',
      silhouette: 'M40 78 L96 138 L96 194 C96 202 91 206 79 206 C79 216 89 220 100 220 C111 220 121 216 121 206 C109 206 104 202 104 194 L104 138 L160 78 Z',
      interior: 'M46 84 L154 84 L100 136 Z',
      interiorTop: 84, interiorBottom: 136,
      rim: 'M40 78 L160 78',
      rimAnchors: { left: [42, 78], right: [158, 78], top: [100, 78] },
      baseY: 220, width: 120
    },
    hurricane: {
      name: 'hurricane', label: '飓风杯',
      silhouette: 'M54 86 L146 86 C140 128 130 168 125 196 L129 230 L71 230 L75 196 C70 168 60 128 54 86 Z',
      interior: 'M59 92 L141 92 C136 128 127 165 123 192 L126 226 L74 226 L77 192 C73 165 64 128 59 92 Z',
      interiorTop: 92, interiorBottom: 226,
      rim: 'M54 86 L146 86',
      rimAnchors: { left: [56, 86], right: [144, 86], top: [100, 86] },
      baseY: 230, width: 92
    }
  };

  // --------------------------------------------------------------------------
  // 装饰库：本地坐标系，附件点约定为 (0,0)
  //  rim-item  → 挂在杯口（引擎画在前壁之上，锚定杯口线）
  //  in-glass  → 在杯内（引擎画在前壁之下 → 杯口轮廓自动遮挡 = 嵌进杯里）
  // --------------------------------------------------------------------------
  const GARNISHES = {
    peel: { // 橙皮卷：跨过杯口线，上翘卷 + 下沉入液 → 真正"挂在杯口"
      kind: 'rim',
      body: '<path d="M-7 9 C 2 2 16 -14 38 -19 C 36 -10 22 -6 10 -2 C 4 0 -2 6 -7 9 Z" fill="#F0A33C" stroke="#C97F22" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M2 4 C 10 -4 22 -10 32 -12" fill="none" stroke="#F9D488" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M-5 7 C -1 5 4 4 8 2" fill="none" stroke="#C97F22" stroke-width="0.8" stroke-linecap="round"/>'
    },
    limeWheel: { // 青柠轮
      kind: 'rim',
      body: '<circle r="10" fill="#D8E8B0" stroke="#9FB45C" stroke-width="2"/>' +
            '<circle r="2.6" fill="#8AA04E"/>' +
            '<path d="M0 -10 L0 -3.5 M0 3.5 L0 10 M-10 0 L-3.5 0 M3.5 0 L10 0" stroke="#9FB45C" stroke-width="1.2"/>'
    },
    orangeWheel: { // 橙切片（外白果皮 + 内橙果肉 + 8 瓣分隔 + 中心柱）—— 2026-08-13 由 Negroni 源图复核新增
      kind: 'rim',
      body: '<circle r="11" fill="#F4EBD4" stroke="#D9B675" stroke-width="0.9"/>' +
            '<circle r="9.4" fill="#F2A04E" stroke="#D87F2A" stroke-width="0.7"/>' +
            '<path d="M0 -9.4 L0 -1.2 M0 1.2 L0 9.4 M-9.4 0 L-1.2 0 M1.2 0 L9.4 0 M-6.65 -6.65 L-0.85 -0.85 M0.85 0.85 L6.65 6.65 M-6.65 6.65 L-0.85 0.85 M6.65 -6.65 L0.85 -0.85" stroke="#F4EBD4" stroke-width="0.7"/>' +
            '<circle r="1.4" fill="#F4EBD4" stroke="#D9B675" stroke-width="0.5"/>'
    },
    lemonWedge: { // 柠檬角：弧形底 + 果皮线 + 果肉瓣纹（可识别）
      kind: 'rim',
      body: '<path d="M-11 0 L11 0 C 11 8 6 14 0 14 C -6 14 -11 8 -11 0 Z" fill="#F4D56E" stroke="#D9AE4E" stroke-width="1.6" stroke-linejoin="round"/>' +
            '<path d="M-8 6 C -4 11 4 11 8 6" fill="none" stroke="#D9AE4E" stroke-width="1.1"/>' +
            '<path d="M0 2 L0 12 M-5 1.5 L-3 11 M5 1.5 L3 11" fill="none" stroke="rgba(200,150,60,.55)" stroke-width="0.9"/>'
    },
    mintSprig: { // 薄荷枝（茎 + 3 片叶）
      kind: 'rim',
      body: '<path d="M0 0 L0 -24" stroke="#2F6240" stroke-width="1.6" stroke-linecap="round"/>' +
            '<ellipse cx="-4" cy="-8" rx="4.6" ry="2.4" fill="#3E7D4E" transform="rotate(-24 -4 -8)"/>' +
            '<ellipse cx="4" cy="-12" rx="4.6" ry="2.4" fill="#4A8F5C" transform="rotate(26 4 -12)"/>' +
            '<ellipse cx="-3" cy="-17" rx="4" ry="2.1" fill="#3E7D4E" transform="rotate(-20 -3 -17)"/>' +
            '<ellipse cx="3" cy="-21" rx="3.6" ry="1.9" fill="#4A8F5C" transform="rotate(22 3 -21)"/>'
    },
    celery: { // 芹菜杆：加宽 + 中心沟纹 + 顶部叶簇（可识别）
      kind: 'in-glass',
      body: '<rect x="-3" y="-62" width="6" height="68" rx="3" fill="#A8C77E" stroke="#7FA25C" stroke-width="1"/>' +
            '<path d="M0 -58 L0 0" stroke="rgba(255,255,255,.3)" stroke-width="1.2"/>' +
            '<ellipse cx="-5" cy="-63" rx="4.5" ry="2.5" fill="#6E9350" transform="rotate(-24 -5 -63)"/>' +
            '<ellipse cx="4" cy="-65" rx="4" ry="2.2" fill="#7FA25C" transform="rotate(20 4 -65)"/>' +
            '<ellipse cx="-1" cy="-69" rx="4" ry="2" fill="#5C8348" transform="rotate(-4 -1 -69)"/>'
    },
    pineWedge: { // 菠萝块（杯内，顶端露出液面）
      kind: 'in-glass',
      body: '<path d="M-11 0 L11 0 L0 20 Z" fill="#F2D27A" stroke="#C89A38" stroke-width="1.6" stroke-linejoin="round"/>' +
            '<path d="M-6 6 L6 6 M-3 11 L3 11" stroke="#E0B44F" stroke-width="1.1"/>'
    },
    cherry: { // 樱桃
      kind: 'in-glass',
      body: '<path d="M0 -3 C 2 -12 8 -16 12 -17" fill="none" stroke="#4A6B2E" stroke-width="1.4" stroke-linecap="round"/>' +
            '<circle r="5.5" fill="#C4313B" stroke="#9E2530" stroke-width="1"/>' +
            '<circle cx="-1.6" cy="-1.8" r="1.6" fill="rgba(255,255,255,.55)"/>'
    },
    bean: { // 咖啡豆（浮在泡沫表面 → 杯内层）
      kind: 'in-glass',
      body: '<ellipse rx="3.6" ry="2.4" fill="#3A2417"/>' +
            '<path d="M-1.6 -0.6 L1.6 0.6" stroke="rgba(255,255,255,.25)" stroke-width="0.8"/>'
    },
    mintLeaf: { // 薄荷碎（液面装饰）
      kind: 'in-glass',
      body: '<ellipse rx="4" ry="2" fill="#4A8F5C"/>'
    }
  };

  // --------------------------------------------------------------------------
  // 渲染：drink spec → SVG 字符串
  // 图层序（可靠稳定）：阴影 → 杯壁 → 液体(分层) → 杯内物 → 前壁+高光 → 杯口物
  // --------------------------------------------------------------------------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function renderDrink(spec, idx) {
    const g = GLASSES[spec.glass];
    if (!g) throw new Error('unknown glass: ' + spec.glass);
    const uid = 'd' + idx;
    const liquid = spec.liquid || {};
    const bands = liquid.bands || [{ topFrac: 0, heightFrac: (liquid.height || 0.7), c1: liquid.c1, c2: liquid.c2 }];
    const gs = (liquid.c1 && liquid.c2) ? liquid : (bands[0] || {});
    const base = g.interiorBottom;
    const span = g.interiorBottom - g.interiorTop;

    // ---- 液体分层裁剪（每层一个水平色带） ----
    let bandsSvg = '';
    bands.forEach((b, i) => {
      const topY = base - (b.topFrac + b.heightFrac) * span;
      const botY = base - b.topFrac * span;
      const clipId = uid + 'liq' + i;
      bandsSvg += '<clipPath id="' + clipId + '"><rect x="0" y="' + topY.toFixed(1) + '" width="200" height="' + (botY - topY).toFixed(1) + '"/></clipPath>' +
        '<path d="' + g.interior + '" fill="url(#' + uid + 'grad' + i + ')" clip-path="url(#' + clipId + ')"/>' +
        '<ellipse cx="100" cy="' + (topY + 1.2).toFixed(1) + '" rx="' + (g.width * 0.46).toFixed(1) + '" ry="2.4" fill="rgba(255,255,255,.30)"/>';
    });

    // ---- 杯内物（前壁之下 → 轮廓遮挡 = 嵌进杯里） ----
    let inGlassSvg = '';
    (spec.ice || []).forEach((c, i) => {
      const iy = base - c.y * span;
      inGlassSvg += '<rect x="' + (c.x - c.size / 2).toFixed(1) + '" y="' + (iy - c.size / 2).toFixed(1) + '" width="' + c.size + '" height="' + c.size + '" rx="' + (c.size * 0.22).toFixed(1) + '" fill="rgba(255,255,255,.66)" stroke="rgba(255,255,255,.85)" stroke-width="1" transform="rotate(' + (c.rot || 0) + ' ' + c.x + ' ' + iy + ')" opacity="' + (c.op || 0.9) + '"/>';
    });
    (spec.bubbles || []).forEach((b) => {
      inGlassSvg += '<circle cx="' + b.x + '" cy="' + b.y + '" r="' + b.r + '" fill="rgba(255,255,255,.5)"/>';
    });
    (spec.garnish || []).forEach((it) => {
      const gd = GARNISHES[it.type];
      if (!gd) return;
      if (gd.kind === 'in-glass') {
        const ax = it.ax != null ? it.ax : 100;
        const ay = it.ay != null ? it.ay : base - 20;
        inGlassSvg += '<g transform="translate(' + ax + ' ' + ay + ') rotate(' + (it.rot || 0) + ') scale(' + (it.scale || 1) + ')" opacity="' + (it.op != null ? it.op : 1) + '">' + gd.body + '</g>';
      }
    });

    // ---- 杯口物（前壁之上，锚定杯口） ----
    let onRimSvg = '';
    (spec.garnish || []).forEach((it) => {
      const gd = GARNISHES[it.type];
      if (!gd || gd.kind !== 'rim') return;
      const anchor = it.anchor && g.rimAnchors[it.anchor] ? g.rimAnchors[it.anchor] : [100, g.interiorTop];
      const ax = anchor[0] + (it.dx || 0);
      const ay = anchor[1] + (it.dy || 0);
      onRimSvg += '<g transform="translate(' + ax + ' ' + ay + ') rotate(' + (it.rot || 0) + ') scale(' + (it.scale || 1) + ')">' + gd.body + '</g>';
    });

    // ---- 前壁细节：轮廓 + 左高光 + 右微影 + 杯口描边（盐边/糖边） ----
    const outlinePath = g.outline || g.silhouette;
    let rimBand = '';
    if (spec.rimBand) {
      rimBand = '<path d="' + g.rim + '" fill="none" stroke="' + (spec.rimBand.color || '#FBF9F4') + '" stroke-width="' + (spec.rimBand.width || 7) + '" stroke-linecap="round"/>';
    }
    const frontSvg =
      '<path d="' + outlinePath + '" fill="none" stroke="rgba(30,39,36,.34)" stroke-width="2"/>' +
      '<path d="' + g.interior + '" fill="none" stroke="rgba(255,255,255,.38)" stroke-width="5" transform="translate(-5,0)"/>' +
      '<path d="' + g.interior + '" fill="none" stroke="rgba(30,39,36,.07)" stroke-width="5" transform="translate(5,0)"/>' +
      '<path d="' + g.rim + '" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="3" stroke-linecap="round"/>' +
      rimBand;

    const shadowSvg = '<ellipse cx="100" cy="' + (g.baseY + 9) + '" rx="' + (g.width * 0.56).toFixed(1) + '" ry="5" fill="rgba(30,39,36,.12)"/>';

    const gradDefs = bands.map((b, i) =>
      '<linearGradient id="' + uid + 'grad' + i + '" x1="0" y1="0" x2="0.3" y2="1">' +
      '<stop offset="0" stop-color="' + (b.c1 || '#E8B04B') + '"/>' +
      '<stop offset="1" stop-color="' + (b.c2 || '#C8772A') + '"/></linearGradient>').join('');
    const matGrad = '<linearGradient id="' + uid + 'mat" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="rgba(255,255,255,.88)"/>' +
      '<stop offset="0.5" stop-color="rgba(232,230,222,.6)"/>' +
      '<stop offset="1" stop-color="rgba(206,206,196,.68)"/></linearGradient>';

    return '<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" width="200" height="240">' +
      '<defs>' + gradDefs + matGrad + '</defs>' +
      shadowSvg +
      '<path d="' + g.silhouette + '" fill="url(#' + uid + 'mat)" stroke="none"/>' +
      '<g>' + bandsSvg + '</g>' +
      '<g>' + inGlassSvg + '</g>' +
      '<g>' + frontSvg + '</g>' +
      '<g>' + onRimSvg + '</g>' +
      '</svg>';
  }

  return { GLASSES, GARNISHES, renderDrink };
});
