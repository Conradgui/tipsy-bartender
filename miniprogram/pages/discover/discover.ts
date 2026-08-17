import { DRINKS, getDrinkById, DISCOVERY_COLLECTIONS } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { hasSeenIntro, markSeenIntro, isFavorite, toggleFavorite, getFavorites } from '../../utils/storage';
import { setAppliedFilter, setDraftFilter } from '../../utils/filter-store';
import { recordEvent, getMakeCompleteCount, pickMatchCopy, isColdUser } from '../../utils/behavior';
import { setContext, getContext, consumePendingReroll } from '../../utils/context-store';
import { buildExplorationBand, RankedDrink } from '../../utils/recommend';
import { collectHaveIngredients } from '../../utils/buying-analysis';
import { setTabBarHidden } from '../../utils/ui-bus';

interface RecVM {
  id: string;
  name: string;
  category: string;
  summary: string;
  glass: string;
  c1: string;
  c2: string;
  fav: boolean;
  score: number;
  reasons: string[];
}

// 由 RankedDrink 构建展示 VM（含杯型渐变色与收藏态）
function buildRec(r: RankedDrink): RecVM {
  const d = getDrinkById(r.id)!;
  const g = LIQUID[d.liquid];
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    summary: d.summary,
    glass: d.glass,
    c1: g.c1,
    c2: g.c2,
    fav: isFavorite(d.id),
    score: r.score,
    reasons: r.reasons
  };
}

const MOODS = [
  { emoji: '😌', label: '放松' },
  { emoji: '😄', label: '开心' },
  { emoji: '🥂', label: '热闹' },
  { emoji: '🌙', label: '安静' }
];

// Hero B+ Quick Preference Sheet · 酒感（映射 drink.flavor.烈：轻盈=弱 / 平衡=中 / 浓烈=强）
const FEELS = [
  { label: '轻盈' },
  { label: '平衡' },
  { label: '浓烈' }
];

// §4 / §7 轻量 ID 生成（presentation 关联用）
function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

Page({
  data: {
    greeting: '晚上好',
    subtitle: '说说今晚的心情，我帮你挑一杯。',
    moods: MOODS,
    feels: FEELS,
    rec: {} as RecVM,
    // 高分探索带（算法产出，按 score 排序后旋转随机起点），换一杯在带内轮转
    recBand: [] as RankedDrink[],
    recBandPtr: 0,
    collections: [] as { title: string; drinks: any[] }[],
    showIntro: false,
    introTitle: '微醺的调酒师',
    introBody: '选一个今晚的状态，我帮你挑一杯合适的。',
    introCta: '开始',
    matchCopy: '今晚推荐',
    hasFav: false,            // 是否有收藏（决定是否显示「按酒柜推荐」开关）
    cabinetMode: false,       // 买点信号开关：按收藏配料推荐
    // B4 / B9：心情原地推荐 + Session 内保留高亮
    thinking: false,
    selectedMood: '',
    // Hero B+ Quick Preference Sheet（Cold Mode 引导 / Warm 亦可复用）
    heroPh: '不知道喝什么？我问你两个问题。',
    showQuickPref: false,
    qpMood: '',
    qpFeel: ''
  },

  onLoad() {
    const h = new Date().getHours();
    const greeting = h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好';
    const collections = DISCOVERY_COLLECTIONS.map((title) => ({
      title,
      drinks: DRINKS.filter((d) => d.collection === title).map((d) => {
        const g = LIQUID[d.liquid];
        return { id: d.id, name: d.name, glass: d.glass, c1: g.c1, c2: g.c2 };
      })
    }));
    // Hero B+：Cold/Warm 自适应文案（阈值集中 → isColdUser）
    const heroPh = isColdUser()
      ? '不知道喝什么？我问你两个问题。'
      : '按你近期的口味，挑一杯。';
    // 冷启动（无偏好）→ 多样带随机起点，给一杯真实存在的酒
    const first = this.rebuildBand(undefined, undefined);
    this.setData({
      greeting,
      collections,
      heroPh,
      hasFav: getFavorites().length > 0,
      matchCopy: pickMatchCopy({ made: getMakeCompleteCount(first.id) }),
      rec: buildRec(first)
    });
    recordEvent({ type: 'recommendation_impression', drinkId: first.id, source: 'discover', presentationId: uid('pres') });
  },

  onShow() {
    // 自定义 Tab Bar 选中态
    const tabbar = this.getTabBar && this.getTabBar();
    if (tabbar) tabbar.setData({ selected: 0 });
    // 首次启动引导
    if (!hasSeenIntro()) {
      this.setData({ showIntro: true });
    }
    // B5：消费 pendingReroll（Detail 换一杯触发）→ 保留 mood 生成下一杯
    if (consumePendingReroll()) {
      this.reroll();
    }
    // B9：恢复 Session 内保留的 mood 高亮
    const ctx = getContext();
    if (ctx.mood) this.setData({ selectedMood: ctx.mood });
    // 同步收藏态与酒柜开关可见性
    this.setData({
      hasFav: getFavorites().length > 0,
      ['rec.fav']: isFavorite(this.data.rec.id)
    });
  },

  onCloseIntro() {
    markSeenIntro();
    this.setData({ showIntro: false });
  },

  // 阻止事件冒泡到 mask（Quick Preference Sheet 内部点击不关闭）
  noop() {},

  // 根据当前 context + 酒柜开关，重建高分探索带，返回带内第一杯
  rebuildBand(mood?: string, feel?: string): RankedDrink {
    const prefs: any = { mood: mood || undefined, feel: feel || undefined };
    if (this.data.cabinetMode) {
      prefs.haveIngredients = collectHaveIngredients(getFavorites());
    }
    const band = buildExplorationBand(prefs);
    const first = band[0];
    this.setData({ recBand: band, recBandPtr: 0 });
    return first;
  },

  // 应用一杯到推荐卡（withThinking=true 走「挑一杯」思考态）
  applyRec(first: RankedDrink, withThinking: boolean) {
    const ctx = getContext();
    const commit = () => {
      this.setData({
        rec: buildRec(first),
        matchCopy: pickMatchCopy({ made: getMakeCompleteCount(first.id), mood: ctx.mood }),
        thinking: false
      });
      recordEvent({
        type: 'recommendation_impression',
        drinkId: first.id,
        source: 'discover',
        mood: ctx.mood || undefined,
        feel: ctx.feel || undefined,
        cabinet: this.data.cabinetMode || undefined,
        presentationId: uid('pres')
      });
    };
    if (withThinking) {
      this.setData({ thinking: true });
      setTimeout(commit, 360);
    } else {
      commit();
    }
  },

  // Hero B+：点 Hero → 打开 Quick Preference Sheet（Mood + Feel 轻量引导），不再直接跳 Filter
  onOpenQuickPref() {
    const ctx = getContext();
    setTabBarHidden(true); // 隐藏自定义 tabBar，避免其压在 QP 弹层之上造成叠层遮挡
    this.setData({
      showQuickPref: true,
      qpMood: ctx.mood || '',
      qpFeel: ctx.feel || ''
    });
  },

  // Quick Preference Sheet：单选 Mood / Feel
  onQpMood(e: any) {
    const mood = e.currentTarget.dataset.mood;
    this.setData({ qpMood: this.data.qpMood === mood ? '' : mood });
  },
  onQpFeel(e: any) {
    const feel = e.currentTarget.dataset.feel;
    this.setData({ qpFeel: this.data.qpFeel === feel ? '' : feel });
  },
  onQpClose() {
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, qpMood: '', qpFeel: '' });
  },

  // 确认：写入 recommendationContext（不污染 filterState），组合 mood+feel 生成候选
  onQpConfirm() {
    const mood = this.data.qpMood;
    const feel = this.data.qpFeel;
    if (!mood && !feel) return; // 至少选一项才生效
    setContext({ mood: mood || undefined, feel: feel || undefined });
    // C5：同步写入 Filter 草稿，使筛选页打开即预选该 Mood（跨页继承）
    setDraftFilter({ mood: mood || '' });
    if (mood) {
      recordEvent({ type: 'mood_select', mood, feel: feel || undefined, source: 'discover' });
    }
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, selectedMood: mood || '' });
    const first = this.rebuildBand(mood, feel);
    this.applyRec(first, true);
  },

  // 直接推荐（Warm 用户跳过两问；复用当前 context.mood）
  onQpSkip() {
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, qpMood: '', qpFeel: '' });
    const first = this.rebuildBand(getContext().mood, getContext().feel);
    this.applyRec(first, false);
  },

  onPickMood(e: any) {
    const mood = e.currentTarget.dataset.mood;
    recordEvent({ type: 'mood_select', mood, source: 'discover' });
    // B4：原地推荐，不跳 Filter；B9：写入 Session 上下文
    setContext({ mood });
    // C5：同步写入 Filter 草稿，使筛选页打开即预选该 Mood（跨页继承）
    setDraftFilter({ mood });
    this.setData({ selectedMood: mood });
    const first = this.rebuildBand(mood, undefined);
    this.applyRec(first, true);
  },

  // 酒柜开关：切换「按我的酒柜（买点）推荐」
  onCabinetToggle() {
    const on = !this.data.cabinetMode;
    this.setData({ cabinetMode: on });
    const ctx = getContext();
    const first = this.rebuildBand(ctx.mood, ctx.feel);
    this.applyRec(first, false);
    recordEvent({ type: 'cabinet_toggle', on, source: 'discover' });
  },

  // 高分带内取下一杯（换一杯 / 再看看别的）：带内轮转，保证始终是高分酒且不立即重复
  nextFromBand(): { r: RankedDrink; ptr: number; band: RankedDrink[] } {
    const ctx = getContext();
    let band = this.data.recBand;
    if (!band || band.length === 0) {
      const prefs: any = { mood: ctx.mood, feel: ctx.feel };
      if (this.data.cabinetMode) prefs.haveIngredients = collectHaveIngredients(getFavorites());
      band = buildExplorationBand(prefs);
    }
    const ptr = band.length > 1 ? (this.data.recBandPtr + 1) % band.length : 0;
    return { r: band[ptr], ptr, band };
  },

  // B5：换一杯 reroll——保留 context.mood，从高分带取与当前不同的下一杯
  reroll() {
    const ctx = getContext();
    const { r, ptr, band } = this.nextFromBand();
    this.setData({
      recBand: band,
      recBandPtr: ptr,
      rec: buildRec(r),
      matchCopy: pickMatchCopy({ made: getMakeCompleteCount(r.id), mood: ctx.mood }),
      selectedMood: ctx.mood || ''
    });
    recordEvent({ type: 'recommendation_impression', drinkId: r.id, source: 'discover', presentationId: uid('pres') });
  },

  // 策展入口 → 资料库按精选集筛选（修 P0-E / ISS-02 路径）
  onOpenCollection(e: any) {
    const collection = e.currentTarget.dataset.collection;
    setAppliedFilter({ collection, bases: [], feels: [], condPref: '', scene: [], acidPref: '' });
    wx.switchTab({ url: '/pages/library/library' });
  },

  onSwap() {
    const from = this.data.rec.id;
    const ctx = getContext();
    const { r, ptr, band } = this.nextFromBand();
    recordEvent({ type: 'recommendation_swap', drinkIdFrom: from, drinkIdTo: r.id, source: 'discover' });
    recordEvent({ type: 'recommendation_impression', drinkId: r.id, source: 'discover', presentationId: uid('pres') });
    this.setData({
      recBand: band,
      recBandPtr: ptr,
      rec: buildRec(r),
      matchCopy: pickMatchCopy({ made: getMakeCompleteCount(r.id), mood: ctx.mood }),
      selectedMood: ctx.mood || ''
    });
  },

  onOpenDrink(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=discover` });
  },

  onToggleFav() {
    const id = this.data.rec.id;
    const now = toggleFavorite(id);
    recordEvent({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
    this.setData({ ['rec.fav']: now });
  },

  // C · 分享（v1 即上）
  onShareAppMessage() {
    const rec = this.data.rec as RecVM;
    return {
      title: rec && rec.name ? `今晚推荐：${rec.name}` : '今晚喝什么？我帮你挑一杯',
      path: '/pages/discover/discover'
    };
  },
  onShareTimeline() {
    const rec = this.data.rec as RecVM;
    return {
      title: rec && rec.name ? `今晚推荐：${rec.name}` : '今晚喝什么？我帮你挑一杯',
      query: ''
    };
  }
});
