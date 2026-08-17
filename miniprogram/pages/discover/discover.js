const { DRINKS, getDrinkById, DISCOVERY_COLLECTIONS } = require('../../utils/drinks');
const { LIQUID } = require('../../utils/tokens');
const { hasSeenIntro, markSeenIntro, isFavorite, toggleFavorite, getFavorites } = require('../../utils/storage');
const { setAppliedFilter, setDraftFilter } = require('../../utils/filter-store');
const { recordEvent, getMakeCompleteCount, pickMatchCopy, isColdUser } = require('../../utils/behavior');
const { setContext, getContext, consumePendingReroll } = require('../../utils/context-store');
const { buildExplorationBand } = require('../../utils/recommend');
const { collectHaveIngredients } = require('../../utils/buying-analysis');
const { setTabBarHidden } = require('../../utils/ui-bus');

function buildRec(r) {
  const d = getDrinkById(r.id);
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

const FEELS = [
  { label: '轻盈' },
  { label: '平衡' },
  { label: '浓烈' }
];

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

Page({
  data: {
    greeting: '晚上好',
    subtitle: '说说今晚的心情，我帮你挑一杯。',
    moods: MOODS,
    feels: FEELS,
    rec: {},
    recBand: [],
    recBandPtr: 0,
    collections: [],
    showIntro: false,
    introTitle: '微醺的调酒师',
    introBody: '选一个今晚的状态，我帮你挑一杯合适的。',
    introCta: '开始',
    matchCopy: '今晚推荐',
    hasFav: false,
    cabinetMode: false,
    thinking: false,
    selectedMood: '',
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
    const heroPh = isColdUser()
      ? '不知道喝什么？我问你两个问题。'
      : '按你近期的口味，挑一杯。';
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
    const tabbar = this.getTabBar && this.getTabBar();
    if (tabbar) tabbar.setData({ selected: 0 });
    if (!hasSeenIntro()) {
      this.setData({ showIntro: true });
    }
    if (consumePendingReroll()) {
      this.reroll();
    }
    const ctx = getContext();
    if (ctx.mood) this.setData({ selectedMood: ctx.mood });
    this.setData({
      hasFav: getFavorites().length > 0,
      ['rec.fav']: isFavorite(this.data.rec.id)
    });
  },

  onCloseIntro() {
    markSeenIntro();
    this.setData({ showIntro: false });
  },

  noop() {},

  rebuildBand(mood, feel) {
    const prefs = { mood: mood || undefined, feel: feel || undefined };
    if (this.data.cabinetMode) {
      prefs.haveIngredients = collectHaveIngredients(getFavorites());
    }
    const band = buildExplorationBand(prefs);
    const first = band[0];
    this.setData({ recBand: band, recBandPtr: 0 });
    return first;
  },

  applyRec(first, withThinking) {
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

  onOpenQuickPref() {
    const ctx = getContext();
    setTabBarHidden(true); // 隐藏自定义 tabBar，避免其压在 QP 弹层之上造成叠层遮挡
    this.setData({
      showQuickPref: true,
      qpMood: ctx.mood || '',
      qpFeel: ctx.feel || ''
    });
  },

  onQpMood(e) {
    const mood = e.currentTarget.dataset.mood;
    this.setData({ qpMood: this.data.qpMood === mood ? '' : mood });
  },
  onQpFeel(e) {
    const feel = e.currentTarget.dataset.feel;
    this.setData({ qpFeel: this.data.qpFeel === feel ? '' : feel });
  },
  onQpClose() {
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, qpMood: '', qpFeel: '' });
  },

  onQpConfirm() {
    const mood = this.data.qpMood;
    const feel = this.data.qpFeel;
    if (!mood && !feel) return;
    setContext({ mood: mood || undefined, feel: feel || undefined });
    setDraftFilter({ mood: mood || '' });
    if (mood) {
      recordEvent({ type: 'mood_select', mood, feel: feel || undefined, source: 'discover' });
    }
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, selectedMood: mood || '' });
    const first = this.rebuildBand(mood, feel);
    this.applyRec(first, true);
  },

  onQpSkip() {
    setTabBarHidden(false);
    this.setData({ showQuickPref: false, qpMood: '', qpFeel: '' });
    const first = this.rebuildBand(getContext().mood, getContext().feel);
    this.applyRec(first, false);
  },

  onPickMood(e) {
    const mood = e.currentTarget.dataset.mood;
    recordEvent({ type: 'mood_select', mood, source: 'discover' });
    setContext({ mood });
    setDraftFilter({ mood });
    this.setData({ selectedMood: mood });
    const first = this.rebuildBand(mood, undefined);
    this.applyRec(first, true);
  },

  onCabinetToggle() {
    const on = !this.data.cabinetMode;
    this.setData({ cabinetMode: on });
    const ctx = getContext();
    const first = this.rebuildBand(ctx.mood, ctx.feel);
    this.applyRec(first, false);
    recordEvent({ type: 'cabinet_toggle', on, source: 'discover' });
  },

  nextFromBand() {
    const ctx = getContext();
    let band = this.data.recBand;
    if (!band || band.length === 0) {
      const prefs = { mood: ctx.mood, feel: ctx.feel };
      if (this.data.cabinetMode) prefs.haveIngredients = collectHaveIngredients(getFavorites());
      band = buildExplorationBand(prefs);
    }
    const ptr = band.length > 1 ? (this.data.recBandPtr + 1) % band.length : 0;
    return { r: band[ptr], ptr, band };
  },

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

  onOpenCollection(e) {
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

  onOpenDrink(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=discover` });
  },

  onToggleFav() {
    const id = this.data.rec.id;
    const now = toggleFavorite(id);
    recordEvent({ type: now ? 'favorite_add' : 'favorite_remove', drinkId: id });
    this.setData({ ['rec.fav']: now });
  },

  onShareAppMessage() {
    const rec = this.data.rec || {};
    return {
      title: rec && rec.name ? `今晚推荐：${rec.name}` : '今晚喝什么？我帮你挑一杯',
      path: '/pages/discover/discover'
    };
  },
  onShareTimeline() {
    const rec = this.data.rec || {};
    return {
      title: rec && rec.name ? `今晚推荐：${rec.name}` : '今晚喝什么？我帮你挑一杯',
      query: ''
    };
  }
});
