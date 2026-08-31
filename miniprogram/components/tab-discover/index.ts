import { DRINKS, getDrinkById, DISCOVERY_COLLECTIONS } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { hasSeenIntro, markSeenIntro, isFavorite, toggleFavorite, getFavorites } from '../../utils/storage';
import { setAppliedFilter, setDraftFilter } from '../../utils/filter-store';
import { recordEvent, recordDwell, getMakeCompleteCount, pickMatchCopy } from '../../utils/behavior';
import { setContext, getContext, consumePendingReroll } from '../../utils/context-store';
import { loadRecPrefs, saveRecPrefs } from '../../utils/rec-prefs'; // 显式筛选持久化（跨会话保留 + 供分析语联动）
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
    recBand: [] as RankedDrink[],     // 待展示队列（已展示的会从队首弹出）
    sessionSeen: [] as string[],      // 本次会话已展示过的 drinkId（去重集）
    dwellStartTs: 0,                  // 当前卡片开始停留的时间戳（用于停留埋点）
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
    },
    hide() {
      this.flushDwell();
    }
  },

  // 切到本 tab（swiper current 变化）时刷新收藏态；切走时结算停留
  observers: {
    'active': function (this: any, v: boolean) {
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
      const rp = loadRecPrefs();
      if (rp.mood || rp.feel) {
        setContext({ mood: rp.mood, feel: rp.feel });
        const m = rp.mood ? MOODS.find((it) => it.value === rp.mood) : undefined;
        this.setData({ selectedMood: m ? m.label : (rp.mood || ''), selectedMoodValue: rp.mood || '' });
      }
      // 首屏即启动一轮推荐会话（记录曝光 + 启动停留计时由 presentNext 完成）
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
      // 重新可见：当前卡片停留计时重置（reroll 已在内部重置，这里兜底）
      this.setData({ dwellStartTs: Date.now() });
    },

    onCloseIntro() {
      markSeenIntro();
      this.setData({ showIntro: false });
    },

    noop() {},

    // 当前偏好：以持久化的显式筛选为事实源（跨会话保留），酒柜模式再补派生字段
    prefsNow(): any {
      const rp = loadRecPrefs();
      const prefs: any = { ...rp };
      if (this.data.cabinetMode) {
        prefs.haveIngredients = collectHaveIngredients(getFavorites());
        prefs.cabinetFavs = getFavorites();
      }
      return prefs;
    },

    // 补充待展示队列：优先排除本次会话已展示过的酒（去重）；若目录已全部展示则重置会话重新洗牌。
    // 每次补队列都调用 buildExplorationBand → 实时反哺最新埋点（浏览/点击/停留/调成），实现持续动态优化。
    fillQueue() {
      const prefs = this.prefsNow();
      const REFILL = 8;
      // 当前正在展示的卡片作为关系图谱锚点(anchorId)：主流程实时结合图谱(当前卡邻居)，
      // 让下一杯与当下语境相关联；冷启动(无当前卡)时不传锚点，图谱自然不生效。
      const anchorId = this.data.rec && this.data.rec.id;
      let band = buildExplorationBand(prefs, REFILL, true, undefined, this.data.sessionSeen, anchorId);
      if (!band.length) {
        this.setData({ sessionSeen: [] }); // 全目录已展示一遍：重置会话，开启新一轮（非原固定 8 张循环）
        band = buildExplorationBand(prefs, REFILL, true, undefined, [], anchorId);
      }
      this.setData({ recBand: band });
    },

    // 弹出一盏新卡片：从队首取，记入 sessionSeen（去重），启动停留计时，并上报曝光。
    presentNext(withThinking: boolean): RankedDrink | null {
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

    // 结算当前卡片停留时长并上报（换一杯 / 离页 / 切走时调用）
    flushDwell() {
      const id = this.data.rec && this.data.rec.id;
      const start = this.data.dwellStartTs;
      if (id && start) {
        const dur = Date.now() - start;
        if (dur > 0) recordDwell(id, dur, 'recommendation');
      }
      this.setData({ dwellStartTs: 0 });
    },

    // 重置一轮推荐会话（心情 / 酒感 / 酒柜切换时调用）：清空已展示集、补队列、弹首杯
    rebuildBand(mood?: string, feel?: string, withThinking?: boolean): RankedDrink | null {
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

    onPickMood(e: any) {
      const label = e.currentTarget.dataset.mood;
      const item = MOODS.find((m) => m.label === label);
      const mood = item ? item.value : label;
      recordEvent({ type: 'mood_select', mood, source: 'discover' });
      setContext({ mood });
      setDraftFilter({ mood });
      saveRecPrefs({ mood, feel: getContext().feel }); // 持久化显式筛选（保留当前 feel）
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

    onOpenCollection(e: any) {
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
