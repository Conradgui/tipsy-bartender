"use strict";
Component({
    options: { addGlobalClass: true },
    properties: {
        visible: { type: Boolean, value: false },
        title: { type: String, value: '今晚的调酒师' },
        body: { type: String, value: '' },
        cta: { type: String, value: '开始' }
    },
    methods: {
        onStart() {
            this.triggerEvent('close');
        }
    }
});
