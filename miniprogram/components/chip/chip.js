"use strict";
// Chip：未选中 = White + Border；选中 = Amber Fill + Ink（设计系统 §1.5 / §12）
// 最小视觉高度紧凑，但点按热区通过 padding 保证 ≥ 44px
Component({
    properties: {
        label: { type: String, value: '' },
        selected: { type: Boolean, value: false },
        disabled: { type: Boolean, value: false }
    },
    methods: {
        onTap() {
            if (this.data.disabled)
                return;
            // 事件名用 'select' 而非 'tap'：避免与组件内原生 tap 冒泡撞名导致父层 onChipTap 双触发
            // （第二次原生冒泡事件 e.detail.label 为 undefined，会把 radio 整组清空 → 选中态一闪回退）
            this.triggerEvent('select', { label: this.data.label });
        }
    }
});
