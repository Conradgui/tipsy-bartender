"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drinks_1 = require("../../utils/drinks");
const tokens_1 = require("../../utils/tokens");
const storage_1 = require("../../utils/storage");
const make_flow_1 = require("../../utils/make-flow");
const behavior_1 = require("../../utils/behavior");
const context_store_1 = require("../../utils/context-store");
const nav_1 = require("../../utils/nav");
const LEVEL_PCT = { 强: 100, 中: 60, 弱: 30 };
const FLAVOR_ORDER = ['酸', '甜', '苦', '烈', '清爽'];
function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}
Page({
    data: {
        id: 'whiskey-sour',
        kicker: '属于你的这一杯',
        name: '',
        enName: '',
        category: '',
        summary: '',
        quickFacts: '',
        reasons: [],
        flavor: [],
        scenarios: [],
        recipe: [],
        steps: [],
        story: '',
        altText: '',
        glass: 'rocks',
        c1: '#E8B04B',
        c2: '#C8772A',
        fav: false,
        matchCopy: '为你精选',
        madeLine: '',
        // 制作流程状态机（修 P0-D）：idle → preparing → mixing → completed
        mixState: 'idle',
        showPrep: false,
        currentStep: 0,
        totalSteps: 0,
        prepTime: '',
        nextLabel: '',
        // B7 · 退出制作确认弹层
        showExit: false,
        doneTitle: '',
        doneSub: '',
        doneShowFav: false,
        doneShowStatus: false,
        doneShowComplete: false,
        doneShowDiscover: false,
        // B1：来源页（discover / library / favorites），用于来源返回
        source: 'discover',
        navEntryId: '',
        detailShownAt: 0,
        mixSessionId: '',
        makeCompleted: false
    },
    onLoad(query) {
        const id = (query && query.id) || 'whiskey-sour';
        // B1：记录来源页，供来源返回
        const source = (query && query.source) || 'discover';
        this.setData({ source, navEntryId: uid('nav') });
        this.loadDrink(id);
    },
    onShow() {
        const id = this.data.id;
        this.setData({ fav: (0, storage_1.isFavorite)(id), detailShownAt: Date.now() });
        (0, behavior_1.recordEvent)({ type: 'detail_view', drinkId: id, source: 'detail', navigationEntryId: this.data.navEntryId });
    },
    onHide() {
        const id = this.data.id;
        const start = this.data.detailShownAt;
        if (id && start) {
            const dur = Date.now() - start;
            if (dur > 0)
                (0, behavior_1.recordDwell)(id, dur, 'detail');
        }
        this.setData({ detailShownAt: 0 });
    },
    loadDrink(id) {
        const d = (0, drinks_1.getDrinkById)(id);
        if (!d) {
            wx.showToast({ title: '未找到该酒款', icon: 'none' });
            return;
        }
        const g = tokens_1.LIQUID[d.liquid];
        const flavor = FLAVOR_ORDER.map((name) => ({
            name,
            level: d.flavor[name],
            pct: LEVEL_PCT[d.flavor[name]] || 30
        }));
        this.setData({
            id: d.id,
            kicker: '属于你的这一杯',
            name: d.name,
            enName: d.enName,
            category: d.category,
            summary: d.summary,
            quickFacts: d.quickFacts.join(' · '),
            reasons: d.reasons,
            flavor,
            scenarios: d.scenarios,
            recipe: d.recipe,
            steps: d.steps,
            story: d.story,
            altText: d.altText,
            glass: d.glass,
            c1: g.c1,
            c2: g.c2,
            visual: d.visual || '',
            fav: (0, storage_1.isFavorite)(d.id),
            matchCopy: (0, behavior_1.pickMatchCopy)({ made: (0, behavior_1.getMakeCompleteCount)(d.id) }),
            madeLine: (function () { const m = (0, behavior_1.getMakeCompleteCount)(d.id); return m >= 1 ? `已调 ${m} 次` : ''; })(),
            // 进入新酒时重置制作流程
            mixState: 'idle',
            showPrep: false,
            currentStep: 0,
            totalSteps: d.steps.length,
            prepTime: d.quickFacts.join(' · '),
            nextLabel: '',
            makeCompleted: false,
            mixSessionId: ''
        });
        wx.setNavigationBarTitle({ title: d.name });
    },
    onBack() {
        // B1：按来源返回——优先 navigateBack（保留导航栈）；无栈时按 source 兜底 switchTab
        const pages = getCurrentPages();
        if (pages.length > 1) {
            wx.navigateBack();
        }
        else {
            const source = this.data.source || 'discover';
            (0, nav_1.goTab)(source);
        }
    },
    onToggleFav() {
        const id = this.data.id;
        const now = (0, storage_1.toggleFavorite)(id);
        (0, behavior_1.recordEvent)({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
        this.setData({ fav: now });
    },
    // —— 开始调这杯：4 态制作流程（修 P0-D）——
    onStart() {
        if (this.data.mixState !== 'idle')
            return;
        (0, behavior_1.recordEvent)({ type: 'preparation_open', drinkId: this.data.id, source: 'detail' });
        this.setData({ mixState: 'preparing', showPrep: true });
    },
    onPrepStart() {
        const total = this.data.totalSteps;
        const mixSessionId = uid('mix');
        this.setData({
            mixState: 'mixing',
            showPrep: false,
            currentStep: 0,
            nextLabel: (0, make_flow_1.nextStepLabel)(0, total),
            mixSessionId: mixSessionId,
            makeCompleted: false
        });
        (0, behavior_1.recordEvent)({ type: 'make_start', drinkId: this.data.id, source: 'detail', correlationId: mixSessionId });
        // 延迟滚到做法区：setData 后 prep-sheet 卸载 + 布局稳定前，selector 版 pageScrollTo 易失效
        setTimeout(() => {
            wx.pageScrollTo({ selector: '#steps-section', duration: 300 });
        }, 60);
    },
    onPrepClose() {
        this.setData({ mixState: 'idle', showPrep: false, makeCompleted: false, mixSessionId: '' });
    },
    onNextStep() {
        const r = (0, make_flow_1.computeNextStep)(this.data.currentStep, this.data.totalSteps);
        if (r.finished) {
            if (this.data.makeCompleted)
                return;
            const id = this.data.id;
            const before = (0, behavior_1.getMakeCompleteCount)(id);
            (0, behavior_1.incrementMakeComplete)(id);
            (0, behavior_1.recordEvent)({ type: 'make_complete', drinkId: id, source: 'detail', correlationId: this.data.mixSessionId });
            const after = before + 1;
            const firstMake = before === 0;
            const fav = this.data.fav;
            this.setData({
                mixState: 'completed',
                makeCompleted: true,
                doneTitle: firstMake ? '这杯完成了。' : `第 ${after} 次调这杯了。`,
                doneSub: firstMake ? '这是你第一次调这杯。' : '看来它已经慢慢变成你的常喝款。',
                doneShowFav: !fav,
                doneShowStatus: fav,
                doneShowComplete: firstMake && !fav,
                doneShowDiscover: fav || !firstMake,
                madeLine: `已调 ${after} 次`
            });
        }
        else {
            this.setData({ currentStep: r.currentStep, nextLabel: (0, make_flow_1.nextStepLabel)(r.currentStep, this.data.totalSteps) });
        }
    },
    // 完成页：显式收藏（非自动），完成后关闭 Modal 返回详情
    onFavFromDone() {
        const id = this.data.id;
        const now = (0, storage_1.toggleFavorite)(id);
        (0, behavior_1.recordEvent)({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
        this.setData({ fav: now, doneShowStatus: now, doneShowFav: !now });
    },
    onDoneComplete() {
        this.setData({ mixState: 'idle' });
    },
    onDoneDiscover() {
        (0, nav_1.goTab)('favorites');
    },
    onSwap() {
        // B5：换一杯 → 触发 pendingReroll（保留 context.mood），回 Discover 由 onShow 消费生成下一杯
        (0, context_store_1.setPendingReroll)(true);
        (0, nav_1.goTab)('discover');
    },
    // B7 · Mixing 上一步（mixing 态内，currentStep > 0 时回退）
    onPrevStep() {
        if (this.data.mixState !== 'mixing')
            return;
        if (this.data.currentStep <= 0)
            return;
        const cs = this.data.currentStep - 1;
        this.setData({ currentStep: cs, nextLabel: (0, make_flow_1.nextStepLabel)(cs, this.data.totalSteps) });
    },
    // B7 · 退出制作流程（二次确认，避免误触丢失进度）
    onExitRequest() {
        if (this.data.mixState !== 'mixing')
            return;
        this.setData({ showExit: true });
    },
    onExitCancel() {
        this.setData({ showExit: false });
    },
    onExitConfirm() {
        // 退出：丢弃制作进度，回到详情常态（idle），不标记已调
        this.setData({ mixState: 'idle', showExit: false, currentStep: 0, nextLabel: '', makeCompleted: false, mixSessionId: '' });
    },
    onSheetNoop() { },
    onShareAppMessage() {
        const id = this.data.id, name = this.data.name;
        return {
            title: name || '想喝点什么？我帮你挑一杯',
            path: `/pages/detail/detail?id=${id}&source=discover`
        };
    },
    onShareTimeline() {
        const id = this.data.id, name = this.data.name;
        return {
            title: name || '想喝点什么？我帮你挑一杯',
            query: `id=${id}`
        };
    }
});
