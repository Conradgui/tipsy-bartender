const { DRINKS, getDrinkById, DISCOVERY_COLLECTIONS } = require('../../utils/drinks');
const { LIQUID } = require('../../utils/tokens');
const { hasSeenIntro, markSeenIntro, isFavorite, toggleFavorite, getFavorites } = require('../../utils/storage');
const { setAppliedFilter, setDraftFilter } = require('../../utils/filter-store');
const { recordEvent, recordDwell, getMakeCompleteCount, pickMatchCopy } = require('../../utils/behavior');
const { setContext, getContext, consumePendingReroll } = require('../../utils/context-store');
const { loadRecPrefs, saveRecPrefs } = require('../../utils/rec-prefs'); // 显式筛选持久化
const { buildExplorationBand } = require('../../utils/recommend');
const { collectHaveIngredients } = require('../../utils/buying-analysis');
const { setTabBarHidden } = require('../../utils/ui-bus');
const { goTab } = require('../../utils/nav');
const { MOOD, CABINET, SPARKLE } = require('../../utils/icons');

function buildRec(r) {
  const d = getDrinkById(r.id);
  const g = LIQUID[d.liquid];
  return {
    id: d.id,
    name: d.name,
    enName: d.enName || '',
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

// 心情标签项：UI label（庆祝/开心/…）+ 图标 + canonical value（热闹/开心/… 匹配现有 moodTags 数据）
const MOODS = [
  { ...MOOD.celebrate, value: '热闹' },
  { ...MOOD.relax, value: '放松' },
  { ...MOOD.alone, value: '安静' },
  { ...MOOD.party, value: '开心' },
  { ...MOOD.tipsy, value: '放松' },
  { ...MOOD.destress, value: '放松' }
];

// Hero B+ Quick Preference Sheet · 酒感（映射 drink.flavor.烈：轻盈=弱 / 平衡=中 / 浓烈=强）
const FEELS = [
  { label: '轻盈' },
  { label: '平衡' },
  { label: '浓烈' }
];

/* 性能：精选集预计算——模块加载时算一次（50 杯 × 3 集合的 filter+map），
   attached 直接引用缓存结果，避免每次进首页重算 ~150 次遍历。 */
const COLLECTION_DISPLAY = {
  '经典必喝': '经典入门',
  '清爽易饮': '微醺时刻',
  '风味进阶': '在家调酒'
};
const COLLECTIONS = DISCOVERY_COLLECTIONS.map((title) => ({
  title,
  displayTitle: COLLECTION_DISPLAY[title] || title,
  drinks: DRINKS.filter((d) => d.collection === title).map((d) => {
    const g = LIQUID[d.liquid];
    return { id: d.id, name: d.name, enName: d.enName || '', glass: d.glass, c1: g.c1, c2: g.c2 };
  })
}));

// §4 / §7 轻量 ID 生成（presentation 关联用）
function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

Component({
  options: { addGlobalClass: true },
  properties: {
    active: { type: Boolean, value: false }
  },
  data: {
    greeting: '晚上好',
    greetingEn: 'good evening',   /* 画布 59:1：问候标题上方的英文 italic 点缀 */
    subtitle: '想喝点什么？',
    moods: MOODS,
    feels: FEELS,
    rec: {},
    recBand: [],
    sessionSeen: [],
    dwellStartTs: 0,
    collections: [],
    showIntro: false,
    introTitle: '微醺的调酒师',
    introBody: '选一个状态，我帮你挑一杯。',
    introCta: '开始',
    matchCopy: '为你精选',
    hasFav: false,
    cabinetMode: false,
    thinking: false,
    selectedMood: '',
    selectedMoodValue: '',
    heroPh: '说说你的心情…',
    showQuickPref: false,
    qpMood: '',
    qpMoodValue: '',
    qpFeel: '',
    sparkleIcon: SPARKLE,
    cabinetIconOff: CABINET,
    cabinetIconOn: CABINET
  },

  lifetimes: {
    attached() {
      this.initData();
    }
  },

  // 从其他页返回 hub（page onShow）时刷新收藏态
  pageLifetimes: {
    show() {
      this.onVisible();
    },
    hide() {
      this.flushDwell();
    }
  },

  // 切到本 tab（swiper current 变化）时刷新收藏态；切走时结算停留
  observers: {
    'active': function (v) {
      if (v) this.onVisible();
      else this.flushDwell();
    }
  },

  methods: {
    // 对应原 onLoad：初始化数据
    initData() {
      const h = new Date().getHours();
      const greeting = h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好';
      const greetingEn = h < 11 ? 'good morning' : h < 18 ? 'good afternoon' : 'good evening';
      this.setData({
        greeting,
        greetingEn,
        collections: COLLECTIONS,
        hasFav: getFavorites().length > 0
      });
      // 水合：把上次持久化的显式筛选恢复到跨会话上下文，并反映到 Hero 选中心情
      var rp = loadRecPrefs();
      if (rp.mood || rp.feel) {
        setContext({ mood: rp.mood, feel: rp.feel });
        var m0 = rp.mood ? MOODS.find(function (it) { return it.value === rp.mood; }) : undefined;
        this.setData({ selectedMood: m0 ? m0.label : (rp.mood || ''), selectedMoodValue: rp.mood || '' });
      }
      this.rebuildBand(undefined, undefined, false);
    },

    // 对应原 onShow（去掉 getTabBar，由 hub swiper 同步底栏选中态）
    onVisible() {
      if (!hasSeenIntro()) {
        this.setData({ showIntro: true });
      }
      if (consumePendingReroll()) {
        this.reroll();
      }
      const ctx = getContext();
      if (ctx.mood) {
        const m = MOODS.find((item) => item.value === ctx.mood);
        this.setData({ selectedMood: m ? m.label : ctx.mood, selectedMoodValue: ctx.mood });
      }
      this.setData({
        hasFav: getFavorites().length > 0,
        ['rec.fav']: isFavorite(this.data.rec.id)
      });
      this.setData({ dwellStartTs: Date.now() });
    },

    onCloseIntro() {
      markSeenIntro();
      this.setData({ showIntro: false });
    },

    noop() {},

    prefsNow() {
      const rp = loadRecPrefs();
      const prefs = Object.assign({}, rp);
      if (this.data.cabinetMode) {
        prefs.haveIngredients = collectHaveIngredients(getFavorites());
        prefs.cabinetFavs = getFavorites();
      }
      return prefs;
    },

    fillQueue() {
      const prefs = this.prefsNow();
      const REFILL = 8;
      // 当前展示卡片作为关系图谱锚点：主流程实时结合图谱(当前卡邻居)；冷启动无锚点时图谱不生效
      const anchorId = this.data.rec && this.data.rec.id;
      let band = buildExplorationBand(prefs, REFILL, true, undefined, this.data.sessionSeen, anchorId);
      if (!band.length) {
        this.setData({ sessionSeen: [] });
        band = buildExplorationBand(prefs, REFILL, true, undefined, [], anchorId);
      }
      this.setData({ recBand: band });
    },

    presentNext(withThinking) {
      if (!this.data.recBand.length) this.fillQueue();
      const band = this.data.recBand;
      if (!band || !band.length) return null;
      const r = band[0];
      const rest = band.slice(1);
      const seen = this.data.sessionSeen.concat(r.id);
      this.setData({ recBand: rest, sessionSeen: seen, dwellStartTs: Date.now() });
      const ctx = getContext();
      const commit = () => {
        this.setData({
          rec: buildRec(r),
          matchCopy: pickMatchCopy({ made: getMakeCompleteCount(r.id), mood: ctx.mood }),
          thinking: false
        });
        recordEvent({
          type: 'recommendation_impression',
          drinkId: r.id,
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
      return r;
    },

    flushDwell() {
      const id = this.data.rec && this.data.rec.id;
      const start = this.data.dwellStartTs;
      if (id && start) {
        const dur = Date.now() - start;
        if (dur > 0) recordDwell(id, dur, 'recommendation');
      }
      this.setData({ dwellStartTs: 0 });
    },

    rebuildBand(mood, feel, withThinking) {
      this.setData({ sessionSeen: [], dwellStartTs: Date.now() });
      this.fillQueue();
      return this.presentNext(!!withThinking);
    },

    onOpenQuickPref() {
      const ctx = getContext();
      setTabBarHidden(true);
      const m = MOODS.find((item) => item.value === ctx.mood);
      this.setData({
        showQuickPref: true,
        qpMood: m ? m.label : (ctx.mood || ''),
        qpMoodValue: ctx.mood || '',
        qpFeel: ctx.feel || ''
      });
    },

    onQpMood(e) {
      const label = e.currentTarget.dataset.mood;
      const item = MOODS.find((m) => m.label === label);
      const already = this.data.qpMood === label;
      this.setData({
        qpMood: already ? '' : label,
        qpMoodValue: already ? '' : (item ? item.value : label)
      });
    },
    onQpFeel(e) {
      const feel = e.currentTarget.dataset.feel;
      this.setData({ qpFeel: this.data.qpFeel === feel ? '' : feel });
    },
    onQpClose() {
      setTabBarHidden(false);
      this.setData({ showQuickPref: false, qpMood: '', qpMoodValue: '', qpFeel: '' });
    },

    onQpConfirm() {
      const mood = this.data.qpMoodValue;
      const feel = this.data.qpFeel;
      if (!mood && !feel) return;
      setContext({ mood: mood || undefined, feel: feel || undefined });
      setDraftFilter({ mood: mood || '' });
      if (mood) {
        recordEvent({ type: 'mood_select', mood, feel: feel || undefined, source: 'discover' });
      }
      saveRecPrefs({ mood: mood || undefined, feel: feel || undefined }); // 持久化显式筛选
      setTabBarHidden(false);
      this.setData({
        showQuickPref: false,
        selectedMood: this.data.qpMood,
        selectedMoodValue: mood,
        qpMood: '',
        qpMoodValue: '',
        qpFeel: ''
      });
      this.rebuildBand(mood, feel, true);
    },

    onQpSkip() {
      setTabBarHidden(false);
      this.setData({ showQuickPref: false, qpMood: '', qpMoodValue: '', qpFeel: '' });
      this.rebuildBand(getContext().mood, getContext().feel, false);
    },

    onPickMood(e) {
      const label = e.currentTarget.dataset.mood;
      const item = MOODS.find((m) => m.label === label);
      const mood = item ? item.value : label;
      recordEvent({ type: 'mood_select', mood, source: 'discover' });
      setContext({ mood });
      setDraftFilter({ mood });
      saveRecPrefs({ mood: mood, feel: getContext().feel }); // 持久化显式筛选（保留当前 feel）
      this.setData({ selectedMood: label, selectedMoodValue: mood });
      this.rebuildBand(mood, undefined, true);
    },

    onCabinetToggle() {
      const on = !this.data.cabinetMode;
      this.setData({ cabinetMode: on });
      const ctx = getContext();
      this.rebuildBand(ctx.mood, ctx.feel, false);
      recordEvent({ type: 'cabinet_toggle', on, source: 'discover' });
    },

    reroll() {
      this.flushDwell();
      this.presentNext(false);
    },

    onOpenCollection(e) {
      const collection = e.currentTarget.dataset.collection;
      setAppliedFilter({ collection, bases: [], feels: [], condPref: '', scene: [], acidPref: '' });
      goTab('library');
    },

    onSwap() {
      const from = this.data.rec.id;
      this.flushDwell();
      const r = this.presentNext(false);
      if (r) {
        recordEvent({ type: 'recommendation_swap', drinkIdFrom: from, drinkIdTo: r.id, source: 'discover' });
      }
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

    // 分享数据：hub 统一 onShareAppMessage/onShareTimeline 按当前 tab 调用（迁移自原 discover 页）
    getShare() {
      const rec = this.data.rec;
      const title = rec && rec.name ? '为你精选：' + rec.name : '想喝点什么？我帮你挑一杯';
      return { title: title, timeline: title };
    }
  }
});
