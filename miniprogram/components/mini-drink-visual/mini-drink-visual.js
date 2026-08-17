"use strict";
// 程序化小杯图（设计系统 §2.1）：零位图，矢量形状 + 酒液渐变
Component({
    properties: {
        glass: { type: String, value: 'highball' }, // highball | rocks | coupe | collins | mug
        c1: { type: String, value: '#E8B04B' },
        c2: { type: String, value: '#C8772A' },
        assetPath: { type: String, value: '' }, // SVG 资产包内路径，非空则优先渲染 SVG
        size: { type: Number, value: 72 }      // 图标尺寸（rpx），favorites 传 96/112
    }
});
