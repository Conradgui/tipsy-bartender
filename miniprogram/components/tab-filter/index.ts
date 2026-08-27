import { DRINKS, BASE_SPIRITS } from '../../utils/drinks';
import { countFiltered, FilterSel } from '../../utils/filter';
import { setAppliedFilter, getAppliedFilter, getDraftFilter, setDraftFilter, clearDraftFilter, clearAppliedFilter } from '../../utils/filter-store';
import { setContext } from '../../utils/context-store';
import { recordEvent } from '../../utils/behavior';
import { goTab } from '../../utils/nav';

interface ChipVM { label: string; value?: string; on: boolean; }
interface GroupVM { key: string; label: string; chips: ChipVM[]; }

function selOf(groups: GroupVM[], key: string, field: 'label' | 'value' = 'label'): string[] {
  const g = groups.find((gr) => gr.key === key);
  return g ? g.chips.filter((c) => c.on).map((c) => (field === 'value' ? (c.value || c.label) : c.label)) : [];
}

Component({
  options: { addGlobalClass: true },
  properties: { active: { type: Boolean, value: false } },
  data: {
    groups: [
      {
        key: 'base',
        label: '基酒',
        chips: BASE_SPIRITS.map((b) => ({ label: b, on: false }))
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
    resultCount: DRINKS.length,
    baseSel: { bases: [], feels: [], condPref: '' },
    showMore: false
  },

  // 切到本 tab（hub onShow / swiper current 变化）时刷新筛选草稿与结果数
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
    // 原 onShow：恢复草稿 + 重算（去掉 getTabBar）
    refresh() {
      this.restoreDraft();
      this.recompute();
    },

    restoreDraft() {
      const d = getDraftFilter();
      const groups = this.data.groups.map((g) => {
        const onValues = g.key === 'base' ? d.bases : g.key === 'feel' ? d.feels : g.key === 'mood' ? (d.mood ? [d.mood] : []) : (d.condPref ? [d.condPref] : []);
        return { ...g, chips: g.chips.map((c) => ({ ...c, on: onValues.indexOf(g.key === 'mood' ? (c.value || c.label) : c.label) >= 0 })) };
      });
      this.setData({ groups, 'more.scene': d.scene, 'more.acidPref': d.acidPref, 'more.bitterPref': d.bitterPref || '', 'more.bodyPref': d.bodyPref || '' });
    },

    persistDraft() {
      const groups = this.data.groups;
      const condChip = groups.find((g) => g.key === 'cond')!.chips.filter((c) => c.on);
      setDraftFilter({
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
      const groups = this.data.groups;
      const condChip = groups.find((g) => g.key === 'cond')!.chips.filter((c) => c.on);
      const sel: FilterSel = {
        bases: selOf(groups, 'base'),
        feels: selOf(groups, 'feel'),
        mood: selOf(groups, 'mood', 'value').slice(-1)[0] || '',
        condPref: condChip.length ? condChip[0].label : '',
        scene: this.data.more.scene,
        acidPref: this.data.more.acidPref,
        bitterPref: this.data.more.bitterPref,
        bodyPref: this.data.more.bodyPref
      };
      const chipCount = groups.reduce((n, g) => n + g.chips.filter((c) => c.on).length, 0);
      const moreCount = this.data.more.scene.length + (this.data.more.acidPref ? 1 : 0) + (this.data.more.bitterPref ? 1 : 0) + (this.data.more.bodyPref ? 1 : 0);
      const moreText =
        this.data.more.scene.length || this.data.more.acidPref || this.data.more.bitterPref || this.data.more.bodyPref
          ? ([...this.data.more.scene, this.data.more.acidPref, this.data.more.bitterPref, this.data.more.bodyPref].filter(Boolean) as string[]).join(' · ')
          : '场景、酸甜偏好等';
      this.setData({
        selCount: chipCount + moreCount,
        resultCount: countFiltered(sel),
        moreText,
        baseSel: { bases: sel.bases, feels: sel.feels, condPref: sel.condPref }
      });
    },

    // 基酒 = 单基酒单选；制作条件 = radio 单选（设备维度）；酒感 = 多选 OR
    onChipTap(e: any) {
      // 防御：拦截原生 tap 冒泡残留事件（e.detail.label 为空），避免清空 radio 组
      if (!e || !e.detail || e.detail.label == null) return;
      const group = e.currentTarget.dataset.group;
      const label = e.detail.label;
      const groups = this.data.groups.map((g) => {
        if (g.key !== group) return g;
        // 基酒 和 制作条件：radio 单选
        if (g.key === 'base' || g.key === 'cond' || g.key === 'mood') {
          const target = g.chips.find((c) => c.label === label);
          const wasOn = target ? target.on : false;
          return {
            ...g,
            chips: g.chips.map((c) => ({ ...c, on: !wasOn && c.label === label }))
          };
        }
        // 酒感：多选 toggle
        return {
          ...g,
          chips: g.chips.map((c) => (c.label === label ? { ...c, on: !c.on } : c))
        };
      });
      this.setData({ groups });
      this.recompute();
      this.persistDraft();
    },

    onMoreTap() {
      this.setData({ showMore: true });
    },

    onMoreApply(e: any) {
      const { scene, acidPref, bitterPref, bodyPref } = e.detail;
      this.setData({ 'more.scene': scene, 'more.acidPref': acidPref, 'more.bitterPref': bitterPref || '', 'more.bodyPref': bodyPref || '', showMore: false });
      this.recompute();
      this.persistDraft();
    },

    onMoreClose() {
      this.setData({ showMore: false });
    },

    onClearAll() {
      const groups = this.data.groups.map((g) => ({ ...g, chips: g.chips.map((c) => ({ ...c, on: false })) }));
      this.setData({ groups, 'more.scene': [], 'more.acidPref': '', 'more.bitterPref': '', 'more.bodyPref': '' });
      clearDraftFilter();
      clearAppliedFilter();
      this.recompute();
    },

    onApply() {
      const groups = this.data.groups;
      const condChip = groups.find((g) => g.key === 'cond')!.chips.filter((c) => c.on);
      const sel: FilterSel = {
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
      setContext({ mood: sel.mood || undefined });
      recordEvent({ type: 'filter_apply', sel: { bases: sel.bases, feels: sel.feels, mood: sel.mood, condPref: sel.condPref, scene: sel.scene, acidPref: sel.acidPref, bitterPref: sel.bitterPref, bodyPref: sel.bodyPref }, source: 'filter_main' });
      setAppliedFilter({ ...sel, collection: getAppliedFilter().collection });
      goTab('library');
    }
  }
});
