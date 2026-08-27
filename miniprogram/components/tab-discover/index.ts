import { DRINKS, getDrinkById, DISCOVERY_COLLECTIONS } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { hasSeenIntro, markSeenIntro, isFavorite, toggleFavorite, getFavorites } from '../../utils/storage';
import { setAppliedFilter, setDraftFilter } from '../../utils/filter-store';
import { recordEvent, getMakeCompleteCount, pickMatchCopy } from '../../utils/behavior';
import { setContext, getContext, consumePendingReroll } from '../../utils/context-store';
import { buildExplorationBand, RankedDrink } from '../../utils/recommend';
import { collectHaveIngredients } from '../../utils/buying-analysis';
import { setTabBarHidden } from '../../utils/ui-bus';
import { goTab } from '../../utils/nav';
import { MOOD, CABINET, SPARKLE } from '../../utils/icons';

interface RecVM {
  id: string;
  name: string;
  enName: string;
  category: string;
  summary: string;
  glass: string;
  c1: string;
  c2: string;
  fav: boolean;
  score: number;
  reasons: string[];
}

// 心情标签项：UI label（庆祝/开心/…）+ 图标 + canonical value（热闹/开心/… 匹配现有 moodTags 数据）
interface MoodItem {
  label: string;
  icon: string;
  value: string;
}

// 由 RankedDrink 构建展示 VM（含杯型渐变色与收藏态）
function buildRec(r: RankedDrink): RecVM {
  const d = getDrinkById(r.id)!;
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

// 画布 54:5：6 个心情标签（UI label → canonical value，后者仍匹配现有 moodTags 数据）
const MOODS: MoodItem[] = [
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
const COLLECTION_DISPLAY: Record<string, string> = {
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
function uid(prefix: string): string {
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
    rec: {} as RecVM,
    recBand: [] as RankedDrink[],
    recBandPtr: 0,
    collections: [] as any[],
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
    }
  },

  // 切到本 tab（swiper current 变化）时刷新收藏态
  observers: {
    'active': function (this: any, v: boolean) {
      if (v) this.onVisible();
    }
  },

  methods: {
    // 对应原 onLoad：初始化数据
    initData() {
      const h = new Date().getHours();
      const greeting = h < 11 ? '早上好' : h < 18 ? '下午好' : '晚上好';
      const greetingEn = h < 11 ? 'good morning' : h < 18 ? 'good afternoon' : 'good evening';
      const first = this.rebuildBand(undefined, undefined);
      this.setData({
        greeting,
        greetingEn,
        collections: COLLECTIONS,
        hasFav: getFavorites().length > 0,
        matchCopy: pickMatchCopy({ made: getMakeCompleteCount(first.id) }),
        rec: buildRec(first)
      });
      recordEvent({ type: 'recommendation_impression', drinkId: first.id, source: 'discover', presentationId: uid('pres') });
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
    },

    onCloseIntro() {
      markSeenIntro();
      this.setData({ showIntro: false });
    },

    noop() {},

    rebuildBand(mood?: string, feel?: string): RankedDrink {
      const prefs: any = { mood: mood || undefined, feel: feel || undefined };
      if (this.data.cabinetMode) {
        prefs.haveIngredients = collectHaveIngredients(getFavorites());
        prefs.cabinetFavs = getFavorites();
      }
      const band = buildExplorationBand(prefs);
      const first = band[0];
      this.setData({ recBand: band, recBandPtr: 0 });
      return first;
    },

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

    onQpMood(e: any) {
      const label = e.currentTarget.dataset.mood;
      const item = MOODS.find((m) => m.label === label);
      const already = this.data.qpMood === label;
      this.setData({
        qpMood: already ? '' : label,
        qpMoodValue: already ? '' : (item ? item.value : label)
      });
    },
    onQpFeel(e: any) {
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
      setTabBarHidden(false);
      this.setData({
        showQuickPref: false,
        selectedMood: this.data.qpMood,
        selectedMoodValue: mood,
        qpMood: '',
        qpMoodValue: '',
        qpFeel: ''
      });
      const first = this.rebuildBand(mood, feel);
      this.applyRec(first, true);
    },

    onQpSkip() {
      setTabBarHidden(false);
      this.setData({ showQuickPref: false, qpMood: '', qpMoodValue: '', qpFeel: '' });
      const first = this.rebuildBand(getContext().mood, getContext().feel);
      this.applyRec(first, false);
    },

    onPickMood(e: any) {
      const label = e.currentTarget.dataset.mood;
      const item = MOODS.find((m) => m.label === label);
      const mood = item ? item.value : label;
      recordEvent({ type: 'mood_select', mood, source: 'discover' });
      setContext({ mood });
      setDraftFilter({ mood });
      this.setData({ selectedMood: label, selectedMoodValue: mood });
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

    nextFromBand(): { r: RankedDrink; ptr: number; band: RankedDrink[] } {
      const ctx = getContext();
      let band = this.data.recBand;
      if (!band || band.length === 0) {
        const prefs: any = { mood: ctx.mood, feel: ctx.feel };
        if (this.data.cabinetMode) {
          prefs.haveIngredients = collectHaveIngredients(getFavorites());
          prefs.cabinetFavs = getFavorites();
        }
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
        selectedMood: this.data.selectedMood,
        selectedMoodValue: ctx.mood || ''
      });
      recordEvent({ type: 'recommendation_impression', drinkId: r.id, source: 'discover', presentationId: uid('pres') });
    },

    onOpenCollection(e: any) {
      const collection = e.currentTarget.dataset.collection;
      setAppliedFilter({ collection, bases: [], feels: [], condPref: '', scene: [], acidPref: '' });
      goTab('library');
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

    // 分享数据：hub 统一 onShareAppMessage/onShareTimeline 按当前 tab 调用（迁移自原 discover 页）
    getShare() {
      const rec = this.data.rec;
      const title = rec && rec.name ? `为你精选：${rec.name}` : '想喝点什么？我帮你挑一杯';
      return { title, timeline: title };
    }
  }
});
