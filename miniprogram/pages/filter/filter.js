"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var drinks_1 = require("../../utils/drinks");
var filter_1 = require("../../utils/filter");
var filter_store_1 = require("../../utils/filter-store");
var context_store_1 = require("../../utils/context-store");
var behavior_1 = require("../../utils/behavior");
function selOf(groups, key, field) {
    if (field === void 0) { field = 'label'; }
    var g = groups.find(function (gr) { return gr.key === key; });
    return g ? g.chips.filter(function (c) { return c.on; }).map(function (c) { return field === 'value' ? (c.value || c.label) : c.label; }) : [];
}
Page({
    data: {
        groups: [
            {
                key: 'base',
                label: '基酒',
                chips: drinks_1.BASE_SPIRITS.map(function (b) { return { label: b, on: false }; })
            },
            {
                key: 'feel',
                label: '酒感',
                chips: [
                    { label: '轻盈', on: false },
                    { label: '平衡', on: false },
                    { label: '浓烈', on: false }
                ]
            },
            {
                key: 'mood',
                label: '心情',
                chips: [
                    { label: '庆祝', value: '热闹', on: false },
                    { label: '放松', value: '放松', on: false },
                    { label: '独处', value: '安静', on: false },
                    { label: '聚会', value: '开心', on: false },
                    { label: '微醺', value: '放松', on: false },
                    { label: '解压', value: '放松', on: false }
                ]
            },
            {
                key: 'cond',
                label: '制作条件',
                chips: [
                    { label: '直调可做', on: false },
                    { label: '摇合制作', on: false },
                    { label: '特别工具', on: false }
                ]
            }
        ],
        more: { scene: [], acidPref: '', bitterPref: '', bodyPref: '' },
        moreText: '场景、酸甜偏好等',
        selCount: 0,
        resultCount: drinks_1.DRINKS.length,
        baseSel: { bases: [], feels: [], condPref: '' },
        showMore: false
    },
    onShow() {
        var tabbar = this.getTabBar && this.getTabBar();
        if (tabbar)
            tabbar.setData({ selected: 1 });
        this.restoreDraft();
        this.recompute();
    },
    restoreDraft() {
        var d = (0, filter_store_1.getDraftFilter)();
        var groups = this.data.groups.map(function (g) {
            var onValues = g.key === 'base' ? d.bases : g.key === 'feel' ? d.feels : g.key === 'mood' ? (d.mood ? [d.mood] : []) : (d.condPref ? [d.condPref] : []);
            return Object.assign({}, g, { chips: g.chips.map(function (c) { return Object.assign({}, c, { on: onValues.indexOf(g.key === 'mood' ? (c.value || c.label) : c.label) >= 0 }); }) });
        });
        this.setData({ groups: groups, 'more.scene': d.scene, 'more.acidPref': d.acidPref, 'more.bitterPref': d.bitterPref || '', 'more.bodyPref': d.bodyPref || '' });
    },
    persistDraft() {
        var groups = this.data.groups;
        var condChip = groups.find(function (g) { return g.key === 'cond'; }).chips.filter(function (c) { return c.on; });
        (0, filter_store_1.setDraftFilter)({
            bases: selOf(groups, 'base'),
            feels: selOf(groups, 'feel'),
            mood: selOf(groups, 'mood', 'value').slice(-1)[0] || '',
            condPref: condChip.length ? condChip[0].label : '',
            scene: this.data.more.scene,
            acidPref: this.data.more.acidPref,
            bitterPref: this.data.more.bitterPref,
            bodyPref: this.data.more.bodyPref
        });
    },
    recompute() {
        var groups = this.data.groups;
        var condChip = groups.find(function (g) { return g.key === 'cond'; }).chips.filter(function (c) { return c.on; });
        var sel = {
            bases: selOf(groups, 'base'),
            feels: selOf(groups, 'feel'),
            mood: selOf(groups, 'mood', 'value').slice(-1)[0] || '',
            condPref: condChip.length ? condChip[0].label : '',
            scene: this.data.more.scene,
            acidPref: this.data.more.acidPref,
            bitterPref: this.data.more.bitterPref,
            bodyPref: this.data.more.bodyPref
        };
        var chipCount = groups.reduce(function (n, g) { return n + g.chips.filter(function (c) { return c.on; }).length; }, 0);
        var moreCount = this.data.more.scene.length + (this.data.more.acidPref ? 1 : 0) + (this.data.more.bitterPref ? 1 : 0) + (this.data.more.bodyPref ? 1 : 0);
        var moreText = this.data.more.scene.length || this.data.more.acidPref || this.data.more.bitterPref || this.data.more.bodyPref
            ? [this.data.more.scene, this.data.more.acidPref, this.data.more.bitterPref, this.data.more.bodyPref].filter(Boolean).join(' · ')
            : '场景、酸甜偏好等';
        this.setData({
            selCount: chipCount + moreCount,
            resultCount: (0, filter_1.countFiltered)(sel),
            moreText: moreText,
            baseSel: { bases: sel.bases, feels: sel.feels, condPref: sel.condPref }
        });
    },
    // 基酒 + 制作条件 = radio 单选；酒感 = 多选 toggle
    onChipTap(e) {
        // 防御：拦截原生 tap 冒泡残留事件（e.detail.label 为空），避免清空 radio 组
        if (!e || !e.detail || e.detail.label == null)
            return;
        var group = e.currentTarget.dataset.group;
        var label = e.detail.label;
        var groups = this.data.groups.map(function (g) {
            if (g.key !== group)
                return g;
            // 基酒 和 制作条件：radio 单选
            if (g.key === 'base' || g.key === 'cond' || g.key === 'mood') {
                var target = g.chips.find(function (c) { return c.label === label; });
                var wasOn = target ? target.on : false;
                return Object.assign({}, g, {
                    chips: g.chips.map(function (c) { return Object.assign({}, c, { on: !wasOn && c.label === label }); })
                });
            }
            // 酒感：多选 toggle
            return Object.assign({}, g, {
                chips: g.chips.map(function (c) { return c.label === label ? Object.assign({}, c, { on: !c.on }) : c; })
            });
        });
        this.setData({ groups: groups });
        this.recompute();
        this.persistDraft();
    },
    onMoreTap() {
        this.setData({ showMore: true });
    },
    onMoreApply(e) {
        var _a = e.detail, scene = _a.scene, acidPref = _a.acidPref, bitterPref = _a.bitterPref, bodyPref = _a.bodyPref;
        this.setData({ 'more.scene': scene, 'more.acidPref': acidPref, 'more.bitterPref': bitterPref || '', 'more.bodyPref': bodyPref || '', showMore: false });
        this.recompute();
        this.persistDraft();
    },
    onMoreClose() {
        this.setData({ showMore: false });
    },
    onClearAll() {
        var groups = this.data.groups.map(function (g) { return Object.assign({}, g, { chips: g.chips.map(function (c) { return Object.assign({}, c, { on: false }); }) }); });
        this.setData({ groups: groups, 'more.scene': [], 'more.acidPref': '', 'more.bitterPref': '', 'more.bodyPref': '' });
        (0, filter_store_1.clearDraftFilter)();
        (0, filter_store_1.clearAppliedFilter)();
        this.recompute();
    },
    onApply() {
        var groups = this.data.groups;
        var condChip = groups.find(function (g) { return g.key === 'cond'; }).chips.filter(function (c) { return c.on; });
        var sel = {
            bases: selOf(groups, 'base'),
            feels: selOf(groups, 'feel'),
            mood: selOf(groups, 'mood', 'value').slice(-1)[0] || '',
            condPref: condChip.length ? condChip[0].label : '',
            scene: this.data.more.scene,
            acidPref: this.data.more.acidPref,
            bitterPref: this.data.more.bitterPref,
            bodyPref: this.data.more.bodyPref
        };
        // C5：同步 discover 的 recommendationContext，保持两端 mood 高亮一致
        (0, context_store_1.setContext)({ mood: sel.mood || undefined });
        (0, behavior_1.recordEvent)({ type: 'filter_apply', sel: { bases: sel.bases, feels: sel.feels, mood: sel.mood, condPref: sel.condPref, scene: sel.scene, acidPref: sel.acidPref, bitterPref: sel.bitterPref, bodyPref: sel.bodyPref }, source: 'filter_main' });
        (0, filter_store_1.setAppliedFilter)(Object.assign({}, sel, { collection: (0, filter_store_1.getAppliedFilter)().collection }));
        wx.switchTab({ url: '/pages/library/library' });
    }
});
