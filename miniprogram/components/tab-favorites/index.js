const { getDrinkById, buildInsight } = require('../../utils/drinks');
const { learnFromBehavior, rankDrinks } = require('../../utils/recommend'); // 与首页推荐同源的口味模型
const { LIQUID } = require('../../utils/tokens');
const { getFavorites, toggleFavorite } = require('../../utils/storage');
const { getMakeCompleteCount, recordEvent, exportBehaviorStore } = require('../../utils/behavior');
const { getRecPrefs } = require('../../utils/rec-prefs'); // 持久化的显式筛选，使分析语随时联动
const { goTab } = require('../../utils/nav');
const { CART } = require('../../utils/icons');

function drinkVM(d) {
  const g = LIQUID[d.liquid];
  const made = getMakeCompleteCount(d.id);
  return { id: d.id, name: d.name, glass: d.glass, c1: g.c1, c2: g.c2, visual: d.visual || '', madeText: made >= 1 ? ('已调 ' + made + ' 次') : '' };
}

Component({
  options: { addGlobalClass: true },
  properties: { active: { type: Boolean, value: false } },
  data: {
    subtitle: '喜欢的，都安静地收在这里。',
    emptyMain: '你的酒柜还是空的。',
    emptySub: '先去发现一杯喜欢的，收藏几杯后，我会帮你看出你的口味偏好。',
    hasFav: false,
    count: 0,
    insight: { label: '口味还在路上', body: '' },
    grid: [],
    cartIcon: CART
  },

  // 切到本 tab（hub onShow / swiper current 变化）时刷新收藏态
  pageLifetimes: {
    show() {
      this.refresh();
    }
  },
  observers: {
    'active': function (v) {
      if (v) this.refresh();
    }
  },

  methods: {
    // 原 onShow：按收藏刷新网格与口味洞察
    refresh() {
      const ids = getFavorites();
      if (!ids.length) {
        this.setData({ hasFav: false });
        return;
      }
      const drinks = ids.map((id) => getDrinkById(id)).filter(Boolean).map(drinkVM);
      const learned = learnFromBehavior();
      const ranked = rankDrinks({}, learned);
      const topDrink = ranked.length ? { id: ranked[0].id, name: ranked[0].name } : undefined;
      const insight = buildInsight({ learned: learned, topDrink: topDrink, recPrefs: getRecPrefs() });
      this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
    },

    onDiscover() {
      goTab('discover');
    },

    // 生成采购清单（买点分析）：从收藏酒款配方汇总配料 → 购物页
    onShopping() {
      wx.navigateTo({ url: '/pages/shopping/shopping' });
    },

    onOpenDrink(e) {
      const id = e.currentTarget.dataset.id;
      wx.navigateTo({ url: '/pages/detail/detail?id=' + id + '&source=favorites' });
    },

    // 卡片直接取消收藏（修 P0-H，可选）
    onUnfav(e) {
      const id = e.currentTarget.dataset.id;
      toggleFavorite(id);
      // §3 四个收藏入口统一记录事件（favoritesStore 已由 toggleFavorite 写入，单一事实源）
      recordEvent({ type: 'favorite_remove', drinkId: id, source: 'favorites' });
      const ids = getFavorites();
      if (!ids.length) {
        this.setData({ hasFav: false });
        return;
      }
      const drinks = ids.map((i) => getDrinkById(i)).filter(Boolean).map(drinkVM);
      const insight = buildInsight({ recPrefs: getRecPrefs() });
      this.setData({ hasFav: true, count: ids.length, insight, grid: drinks });
    },

    // 仅开发者：长按「你的酒柜」标题触发，导出本机行为日志 JSON（非用户功能）→ 导出页
    onExportLongPress() {
      const json = exportBehaviorStore();
      wx.setStorageSync('exportBuffer', json);
      wx.setStorageSync('exportTitle', '行为数据导出');
      wx.navigateTo({ url: '/pages/export/export' });
    }
  }
});
