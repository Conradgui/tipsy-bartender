import { DRINKS, DISCOVERY_COLLECTIONS, BASE_SPIRITS } from '../../utils/drinks';
import { LIQUID } from '../../utils/tokens';
import { filterDrinks, FilterSel } from '../../utils/filter';
import { getAppliedFilter, setAppliedFilter, clearAppliedFilter, AppliedFilter } from '../../utils/filter-store';
import { goTab } from '../../utils/nav';
import { SEARCH } from '../../utils/icons';

function drinkVM(d: any) {
  const g = LIQUID[d.liquid];
  return {
    id: d.id,
    name: d.name,
    enName: d.enName,
    glass: d.glass,
    c1: g.c1,
    c2: g.c2,
    visual: d.visual || '',
    baseSpirit: d.baseSpirit
  };
}

function applyQuery(list: any[], query: string): any[] {
  const q = (query || '').trim();
  if (!q) return list;
  return list.filter((d) => d.name.indexOf(q) >= 0 || d.enName.indexOf(q) >= 0);
}

Component({
  options: { addGlobalClass: true },
  properties: { active: { type: Boolean, value: false } },
  data: {
    query: '',
    collections: [],
    baseChips: [],
    list: [],
    total: DRINKS.length,
    activeCollection: '',
    clearable: false,
    activeFilters: [],
    searchIcon: SEARCH
  },

  // 原 onLoad：静态数据（精选集 / 基酒 chip）只算一次
  lifetimes: {
    attached() {
      const collections = DISCOVERY_COLLECTIONS.map((title) => ({
        title,
        sub: `${DRINKS.filter((d) => d.collection === title).length} 款`,
        drinks: DRINKS.filter((d) => d.collection === title)
          .slice(0, 3)
          .map(drinkVM)
      }));
      const baseChips = BASE_SPIRITS.map((b) => ({ label: b, on: false }));
      this.setData({ collections, baseChips, list: DRINKS.map(drinkVM) });
      this.refresh();
    }
  },

  // 切到本 tab（hub onShow / swiper current 变化）时按 appliedFilter 重算
  pageLifetimes: {
    show() {
      this.refresh();
    }
  },
  observers: {
    'active': function (this: any, v: boolean) {
      if (v) this.refresh();
    }
  },

  methods: {
    // 原 onShow：恢复 appliedFilter（来自 Filter / 精选集），并保留搜索词
    refresh() {
      const f = getAppliedFilter();
      const baseChips = this.data.baseChips.map((c) => ({ ...c, on: f.bases.indexOf(c.label) >= 0 }));
      const sel: FilterSel = {
        bases: f.bases,
        feels: f.feels,
        mood: f.mood || '',
        condPref: f.condPref,
        scene: f.scene,
        acidPref: f.acidPref,
        bitterPref: f.bitterPref || '',
        bodyPref: f.bodyPref || ''
      };
      let list = filterDrinks(sel, f.collection).map(drinkVM);
      list = applyQuery(list, this.data.query);
      const clearable = !!(
        f.bases.length ||
        f.collection ||
        f.mood ||
        f.scene.length ||
        f.acidPref ||
        f.bitterPref ||
        f.bodyPref ||
        f.feels.length ||
        f.condPref
      );
      this.setData({ baseChips, list, activeCollection: f.collection, clearable, activeFilters: this.computeActiveFilters(f) });
    },

    // 计算当前生效的「隐藏筛选」摘要（Library 可见，避免用户看不到的条件静默缩小结果）
    computeActiveFilters(f: AppliedFilter): string[] {
      const labels: string[] = [];
      if (f.collection) labels.push(`精选集 · ${f.collection}`);
      if (f.mood) labels.push(`心情 · ${f.mood}`);
      for (const c of f.feels) labels.push(`酒感 · ${c}`);
      if (f.condPref) labels.push(`制作 · ${f.condPref}`);
      for (const s of f.scene) labels.push(`场景 · ${s}`);
      if (f.acidPref) labels.push(`酸甜 · ${f.acidPref}`);
      if (f.bitterPref) labels.push(`苦味 · ${f.bitterPref}`);
      if (f.bodyPref) labels.push(`口感 · ${f.bodyPref}`);
      return labels;
    },

    recompute() {
      const f = getAppliedFilter();
      const bases = this.data.baseChips.filter((c) => c.on).map((c) => c.label);
      const sel: FilterSel = {
        bases,
        feels: f.feels,
        mood: f.mood || '',
        condPref: f.condPref,
        scene: f.scene,
        acidPref: f.acidPref,
        bitterPref: f.bitterPref || '',
        bodyPref: f.bodyPref || ''
      };
      let list = filterDrinks(sel, f.collection).map(drinkVM);
      list = applyQuery(list, this.data.query);
      const clearable = !!(
        bases.length ||
        f.collection ||
        f.mood ||
        f.scene.length ||
        f.acidPref ||
        f.bitterPref ||
        f.bodyPref ||
        f.feels.length ||
        f.condPref
      );
      this.setData({ list, activeCollection: f.collection, clearable, activeFilters: this.computeActiveFilters(f) });
    },

    onSearch(e: any) {
      this.setData({ query: e.detail.value });
      this.recompute();
    },

    // B3：Library 基酒同样单基酒单选（与 Filter 全产品统一）；选新取消旧。
    onBaseTap(e: any) {
      // 防御：拦截原生 tap 冒泡残留事件（e.detail.label 为空），避免 find(...).on 崩溃
      if (!e || !e.detail || e.detail.label == null) return;
      const label = e.detail.label;
      const target = this.data.baseChips.find((c) => c.label === label);
      const wasOn = target ? target.on : false;
      const baseChips = this.data.baseChips.map((c) => ({ ...c, on: !wasOn && c.label === label }));
      const bases = baseChips.filter((c) => c.on).map((c) => c.label);
      this.setData({ baseChips });
      setAppliedFilter({ bases });
      this.recompute();
    },

    // 精选集卡片可点 → 按 collection 过滤（修 P0-F）
    onCollectionTap(e: any) {
      const collection = e.currentTarget.dataset.collection;
      setAppliedFilter({ collection });
      this.recompute();
    },

    onClearFilters() {
      clearAppliedFilter();
      const baseChips = this.data.baseChips.map((c) => ({ ...c, on: false }));
      this.setData({ baseChips, query: '' });
      this.recompute();
    },

    onOpenDrink(e: any) {
      const id = e.currentTarget.dataset.id;
      wx.navigateTo({ url: `/pages/detail/detail?id=${id}&source=library` });
    },

    onBackDiscover() {
      goTab('discover');
    },

    // B10：页脚「换一批心情 →」——回到发现页用心情重新挑
    onMoodDiscover() {
      goTab('discover');
    },

    // 分享数据：hub 统一分享回调按当前 tab 调用（迁移自原 library 页）
    getShare() {
      return {
        title: `我的调酒灵感酒柜 · 共 ${DRINKS.length} 杯`,
        timeline: `调酒灵感 · 共 ${DRINKS.length} 杯精选`
      };
    }
  }
});
