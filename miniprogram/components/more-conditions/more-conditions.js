"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// 更多条件 Bottom Sheet（原生品牌组件，非 TDesign）
// A5：删除与 Discover Mood 重复的「氛围」项，改为「场景」(在家/聚会/户外/餐后) + 酸甜偏好 + 苦味 + 口感。
// A4：① 打开时经 ui-bus 隐藏 custom tab bar（wx.hideTabBar 对自定义 TabBar 无效），
//      关闭时恢复；② Sheet 高约 68vh、Header→可滚 Content→Sticky Footer→Safe Area；
//      ③ 应用按钮实时「查看 X 杯」，应用后 recompute→close→sync→主 CTA 更新。
const filter_1 = require("../../utils/filter");
const ui_bus_1 = require("../../utils/ui-bus");
const behavior_1 = require("../../utils/behavior");
var SCENES = ['在家', '聚会', '户外', '餐后'];
var ACID = ['偏酸', '均衡', '偏甜'];
var BITTER = ['不苦', '微苦'];
var BODY = ['清爽', '醇和'];
Component({
    options: { addGlobalClass: true },
    properties: {
        visible: { type: Boolean, value: false },
        // 场景（多选，OR），替代原 mood
        scene: { type: Array, value: [] },
        acidPref: { type: String, value: '' },
        bitterPref: { type: String, value: '' },
        bodyPref: { type: String, value: '' },
        // 主筛选已选的 bases/feels/conds（用于实时计算应用后的结果数）
        baseSel: { type: Object, value: { bases: [], feels: [], condPref: '' } }
    },
    data: {
        sceneList: SCENES.map(function (s) { return { label: s, on: false }; }),
        acidList: ACID.map(function (a) { return { label: a, on: false }; }),
        bitterList: BITTER.map(function (b) { return { label: b, on: false }; }),
        bodyList: BODY.map(function (b) { return { label: b, on: false }; }),
        applyCount: 0
    },
    observers: {
        visible: function (v) {
            if (v) {
                this.resetFromProps();
                (0, ui_bus_1.setTabBarHidden)(true);
            }
            else {
                (0, ui_bus_1.setTabBarHidden)(false);
            }
        },
        baseSel: function () {
            if (this.properties.visible)
                this.recomputeApply();
        }
    },
    methods: {
        resetFromProps: function () {
            var sel = this.properties.scene || [];
            var acid = this.properties.acidPref || '';
            var bitter = this.properties.bitterPref || '';
            var body = this.properties.bodyPref || '';
            this.setData({
                sceneList: SCENES.map(function (s) { return { label: s, on: sel.indexOf(s) >= 0 }; }),
                acidList: ACID.map(function (a) { return { label: a, on: a === acid }; }),
                bitterList: BITTER.map(function (b) { return { label: b, on: b === bitter }; }),
                bodyList: BODY.map(function (b) { return { label: b, on: b === body }; })
            });
            this.recomputeApply();
        },
        recomputeApply: function () {
            var base = this.properties.baseSel || { bases: [], feels: [], condPref: '' };
            var scene = this.data.sceneList.filter(function (s) { return s.on; }).map(function (s) { return s.label; });
            var acidPref = this.data.acidList.filter(function (a) { return a.on; }).map(function (a) { return a.label; })[0] || '';
            var bitterPref = this.data.bitterList.filter(function (b) { return b.on; }).map(function (b) { return b.label; })[0] || '';
            var bodyPref = this.data.bodyList.filter(function (b) { return b.on; }).map(function (b) { return b.label; })[0] || '';
            var n = (0, filter_1.countFiltered)({
                bases: base.bases || [],
                feels: base.feels || [],
                condPref: base.condPref || '',
                scene: scene,
                acidPref: acidPref,
                bitterPref: bitterPref,
                bodyPref: bodyPref
            });
            this.setData({ applyCount: n });
        },
        onSceneTap: function (e) {
            var label = e.currentTarget.dataset.label;
            var sceneList = this.data.sceneList.map(function (s) { return s.label === label ? Object.assign(Object.assign({}, s), { on: !s.on }) : s; });
            this.setData({ sceneList: sceneList });
            this.recomputeApply();
        },
        // Radio 单选：点击已选中项 = 取消；点击未选中项 = 选中并取消其他
        onAcidTap: function (e) {
            var label = e.currentTarget.dataset.label;
            var currentOn = this.data.acidList.filter(function (a) { return a.on; }).map(function (a) { return a.label; });
            var alreadyOn = currentOn.indexOf(label) >= 0;
            this.setData({
                acidList: ACID.map(function (a) { return { label: a, on: alreadyOn ? false : a === label }; })
            });
            this.recomputeApply();
        },
        onBitterTap: function (e) {
            var label = e.currentTarget.dataset.label;
            var alreadyOn = this.data.bitterList.filter(function (b) { return b.on; }).some(function (b) { return b.label === label; });
            this.setData({
                bitterList: BITTER.map(function (b) { return { label: b, on: alreadyOn ? false : b === label }; })
            });
            this.recomputeApply();
        },
        onTapBody: function (e) {
            var label = e.currentTarget.dataset.label;
            var alreadyOn = this.data.bodyList.filter(function (b) { return b.on; }).some(function (b) { return b.label === label; });
            this.setData({
                bodyList: BODY.map(function (b) { return { label: b, on: alreadyOn ? false : b === label }; })
            });
            this.recomputeApply();
        },
        onReset: function () {
            this.setData({
                sceneList: SCENES.map(function (s) { return { label: s, on: false }; }),
                acidList: ACID.map(function (a) { return { label: a, on: false }; }),
                bitterList: BITTER.map(function (b) { return { label: b, on: false }; }),
                bodyList: BODY.map(function (b) { return { label: b, on: false }; })
            });
            this.recomputeApply();
        },
        onApply: function () {
            var scene = this.data.sceneList.filter(function (s) { return s.on; }).map(function (s) { return s.label; });
            var acidPref = this.data.acidList.filter(function (a) { return a.on; }).map(function (a) { return a.label; })[0] || '';
            var bitterPref = this.data.bitterList.filter(function (b) { return b.on; }).map(function (b) { return b.label; })[0] || '';
            var bodyPref = this.data.bodyList.filter(function (b) { return b.on; }).map(function (b) { return b.label; })[0] || '';
            (0, behavior_1.recordEvent)({ type: 'filter_apply', sel: { scene: scene, acidPref: acidPref, bitterPref: bitterPref, bodyPref: bodyPref, base: this.properties.baseSel }, source: 'more_conditions' });
            // 关闭由父组件 visible=false 触发 → observer 恢复 TabBar
            this.triggerEvent('apply', { scene: scene, acidPref: acidPref, bitterPref: bitterPref, bodyPref: bodyPref });
        },
        onClose: function () {
            this.triggerEvent('close');
        },
        noop: function () { }
    }
});
