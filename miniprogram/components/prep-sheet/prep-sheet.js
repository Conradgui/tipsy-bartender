"use strict";
// 准备这杯 Sheet（原生品牌组件，非 TDesign，修 P0-D）
// 展示材料清单 + 步骤数 + 预计时间；「开始制作」进入 Mixing 引导。
Component({
    options: { addGlobalClass: true },
    properties: {
        visible: { type: Boolean, value: false },
        name: { type: String, value: '' },
        recipe: { type: Array, value: [] },
        steps: { type: Array, value: [] },
        prepTime: { type: String, value: '' }
    },
    methods: {
        onStart() {
            this.triggerEvent('start');
        },
        onClose() {
            this.triggerEvent('close');
        },
        noop() { }
    }
});
