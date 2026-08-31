import { getDrinkById } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { isFavorite, toggleFavorite } from '../../utils/storage';
import { computeNextStep, nextStepLabel } from '../../utils/make-flow';
import { recordEvent, getMakeCompleteCount, incrementMakeComplete, pickMatchCopy, recordDwell } from '../../utils/behavior';
import { setPendingReroll } from '../../utils/context-store';
import { goTab } from '../../utils/nav';
const LEVEL_PCT: Record<string, number> = { 强: 100, 中: 60, 弱: 30 };
const FLAVOR_ORDER = ['酸', '甜', '苦', '烈', '清爽'];

// §4 / §6 / §7 轻量 ID 生成（session / navigation / mixing 关联用）
function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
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
    reasons: [] as string[],
    flavor: [] as { name: string; level: string; pct: number }[],
    scenarios: [] as string[],
    recipe: [] as { name: string; amount: string }[],
    steps: [] as string[],
    story: '',
    altText: '',
    glass: 'rocks',
    c1: '#E8B04B',
    c2: '#C8772A',
    fav: false,
    // BF5 · Match Badge 临时文案（上下文选取，禁止 %）
    matchCopy: '为你精选',
    // BF4 · 用户可见「已调 N 次」（首屏密度红线：放在 hero meta，不挤占 3 条 Quick Facts）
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
    // BF3 · 完成卡语义字段（按制作次数，见 favorites-make-semantics）
    doneTitle: '',
    doneSub: '',
    doneShowFav: false,
    doneShowStatus: false,
    doneShowComplete: false,
    doneShowDiscover: false,
    // B1：来源页（discover / library / favorites），用于来源返回
    source: 'discover',
        // §6 / §7：navigationEntryId（每次进入详情唯一，去重 detail_view）+ Mixing 会话幂等
        navEntryId: '',
        detailShownAt: 0,
        mixSessionId: '',
        makeCompleted: false
    },

  onLoad(query: any) {
    const id = (query && query.id) || 'whiskey-sour';
    // B1：记录来源页，供来源返回
    const source = (query && query.source) || 'discover';
    this.setData({ source, navEntryId: uid('nav') });
    this.loadDrink(id);
  },

  onShow() {
    const id = this.data.id;
    this.setData({ fav: isFavorite(id), detailShownAt: Date.now() });
    recordEvent({ type: 'detail_view', drinkId: id, source: 'detail', navigationEntryId: this.data.navEntryId });
  },

  // 离页结算停留时长（返回 / 切到其它 tab / 「换一杯」返回发现页时触发），用于实时优化推荐
  onHide() {
    const id = this.data.id;
    const start = this.data.detailShownAt;
    if (id && start) {
      const dur = Date.now() - start;
      if (dur > 0) recordDwell(id, dur, 'detail');
    }
    this.setData({ detailShownAt: 0 });
  },

  loadDrink(id: string) {
    const d = getDrinkById(id);
    if (!d) {
      wx.showToast({ title: '未找到该酒款', icon: 'none' });
      return;
    }
    const g = LIQUID[d.liquid];
    const flavor = FLAVOR_ORDER.map((name) => ({
      name,
      level: (d.flavor as any)[name],
      pct: LEVEL_PCT[(d.flavor as any)[name]] || 30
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
      fav: isFavorite(d.id),
      matchCopy: pickMatchCopy({ made: getMakeCompleteCount(d.id) }),
      madeLine: (() => { const m = getMakeCompleteCount(d.id); return m >= 1 ? `已调 ${m} 次` : ''; })(),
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
    } else {
      const source = this.data.source || 'discover';
      goTab(source);
    }
  },

  onToggleFav() {
    const id = this.data.id;
    const now = toggleFavorite(id);
    recordEvent({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
    this.setData({ fav: now });
  },

  // —— 开始调这杯：4 态制作流程（修 P0-D）——
  onStart() {
    if (this.data.mixState !== 'idle') return;
    // §5 preparation_open = 打开 Prep Sheet（准备这一步），尚未进入调制
    recordEvent({ type: 'preparation_open', drinkId: this.data.id, source: 'detail' });
    this.setData({ mixState: 'preparing', showPrep: true });
  },

  onPrepStart() {
    const total = this.data.totalSteps;
    const mixSessionId = uid('mix');
    this.setData({
      mixState: 'mixing',
      showPrep: false,
      currentStep: 0,
      nextLabel: nextStepLabel(0, total),
      // §6 进入调制即开启一个 Mixing 会话；会话内 make_complete 幂等
      mixSessionId,
      makeCompleted: false
    });
    // §5 make_start = 真正进入调制；correlationId 关联同一 Mixing 会话
    recordEvent({ type: 'make_start', drinkId: this.data.id, source: 'detail', correlationId: mixSessionId });
    // 延迟滚到做法区：setData 后 prep-sheet 卸载 + 布局稳定前，selector 版 pageScrollTo 易失效
    setTimeout(() => {
      wx.pageScrollTo({ selector: '#steps-section', duration: 300 });
    }, 60);
  },

  onPrepClose() {
    this.setData({ mixState: 'idle', showPrep: false, makeCompleted: false, mixSessionId: '' });
  },

  onNextStep() {
    const r = computeNextStep(this.data.currentStep, this.data.totalSteps);
    if (r.finished) {
      if (this.data.makeCompleted) return; // §6 会话内 make_complete 幂等（max 1）
      const id = this.data.id;
      const before = getMakeCompleteCount(id);
      incrementMakeComplete(id);
      // §6 correlationId 关联 Mixing 会话
      recordEvent({ type: 'make_complete', drinkId: id, source: 'detail', correlationId: this.data.mixSessionId });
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
    } else {
      this.setData({ currentStep: r.currentStep, nextLabel: nextStepLabel(r.currentStep, this.data.totalSteps) });
    }
  },

  // 完成页：显式收藏（非自动），完成后关闭 Modal 返回详情
  onFavFromDone() {
    const id = this.data.id;
    const now = toggleFavorite(id);
    recordEvent({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
    this.setData({ fav: now, doneShowStatus: now, doneShowFav: !now });
  },

  onDoneComplete() {
    this.setData({ mixState: 'idle' });
  },

  onDoneDiscover() {
    goTab('favorites');
  },

  onSwap() {
    // B5：换一杯 → 触发 pendingReroll（保留 context.mood），回 Discover 由 onShow 消费生成下一杯
    setPendingReroll(true);
    goTab('discover');
  },

  // B7 · Mixing 上一步（mixing 态内，currentStep > 0 时回退）
  onPrevStep() {
    if (this.data.mixState !== 'mixing') return;
    if (this.data.currentStep <= 0) return;
    const cs = this.data.currentStep - 1;
    this.setData({ currentStep: cs, nextLabel: nextStepLabel(cs, this.data.totalSteps) });
  },

  // B7 · 退出制作流程（二次确认，避免误触丢失进度）
  onExitRequest() {
    if (this.data.mixState !== 'mixing') return;
    this.setData({ showExit: true });
  },
  onExitCancel() {
    this.setData({ showExit: false });
  },
  onExitConfirm() {
    // 退出：丢弃制作进度，回到详情常态（idle），不标记已调
    this.setData({ mixState: 'idle', showExit: false, currentStep: 0, nextLabel: '', makeCompleted: false, mixSessionId: '' });
  },

  onSheetNoop() {},

  // C · 分享（v1 即上）：定义后右上角菜单「转发」自动可用；零资源，用默认页面截图作分享卡
  onShareAppMessage() {
    const { id, name } = this.data;
    return {
      title: name || '想喝点什么？我帮你挑一杯',
      path: `/pages/detail/detail?id=${id}&source=discover`
    };
  },
  onShareTimeline() {
    const { id, name } = this.data;
    return {
      title: name || '想喝点什么？我帮你挑一杯',
      query: `id=${id}`
    };
  }
});
