// 更多条件 Bottom Sheet（原生品牌组件，非 TDesign）
// A5：删除与 Discover Mood 重复的「氛围」项，改为「场景」(在家/聚会/户外/餐后) + 酸甜偏好。
// A4：① 打开时经 ui-bus 隐藏 custom tab bar（wx.hideTabBar 对自定义 TabBar 无效），
//      关闭时恢复；② Sheet 高约 68vh、Header→可滚 Content→Sticky Footer→Safe Area；
//      ③ 应用按钮实时「查看 X 杯」，应用后 recompute→close→sync→主 CTA 更新。
import { countFiltered } from '../../utils/filter';
import { setTabBarHidden } from '../../utils/ui-bus';
import { recordEvent } from '../../utils/behavior';

const SCENES = ['在家', '聚会', '户外', '餐后'];
const ACID = ['偏酸', '均衡', '偏甜'];
const BITTER = ['不苦', '微苦'];
const BODY = ['清爽', '醇和'];

Component({
  options: { addGlobalClass: true },
  properties: {
    visible: { type: Boolean, value: false },
    // 场景（多选，OR），替代原 mood
    scene: { type: Array, value: [] },
    acidPref: { type: String, value: '' },
    bitterPref: { type: String, value: '' },
    bodyPref: { type: String, value: '' },
    // 主筛选已选的 bases/feels/conds（用于实时计算应用后的结果数）
    baseSel: { type: Object, value: { bases: [], feels: [], condPref: '' } }
  },
  data: {
    sceneList: SCENES.map((s) => ({ label: s, on: false })),
    acidList: ACID.map((a) => ({ label: a, on: false })),
    bitterList: BITTER.map((b) => ({ label: b, on: false })),
    bodyList: BODY.map((b) => ({ label: b, on: false })),
    applyCount: 0
  },
  observers: {
    visible(v: boolean) {
      if (v) {
        this.resetFromProps();
        setTabBarHidden(true);
      } else {
        setTabBarHidden(false);
      }
    },
    baseSel() {
      if (this.properties.visible) this.recomputeApply();
    }
  },
  methods: {
    resetFromProps() {
      const sel: string[] = this.properties.scene || [];
      const acid: string = this.properties.acidPref || '';
      const bitter: string = this.properties.bitterPref || '';
      const body: string = this.properties.bodyPref || '';
      this.setData({
        sceneList: SCENES.map((s) => ({ label: s, on: sel.indexOf(s) >= 0 })),
        acidList: ACID.map((a) => ({ label: a, on: a === acid })),
        bitterList: BITTER.map((b) => ({ label: b, on: b === bitter })),
        bodyList: BODY.map((b) => ({ label: b, on: b === body })),
      });
      this.recomputeApply();
    },
    recomputeApply() {
      const base: any = this.properties.baseSel || { bases: [], feels: [], condPref: '' };
      // baseSel 仅用于实时计算 applyCount（more-conditions 不含制作条件筛选）
      const scene = this.data.sceneList.filter((s) => s.on).map((s) => s.label);
      const bitterPref = this.data.bitterList.filter((b) => b.on).map((b) => b.label)[0] || '';
      const bodyPref = this.data.bodyList.filter((b) => b.on).map((b) => b.label)[0] || '';
      const n = countFiltered({
        bases: base.bases || [],
        feels: base.feels || [],
        acidPref: base.condPref || '',
        scene,
        acidPref,
        bitterPref,
        bodyPref
      });
      this.setData({ applyCount: n });
    },
    onSceneTap(e: any) {
      const label = e.currentTarget.dataset.label;
      const sceneList = this.data.sceneList.map((s) =>
        s.label === label ? { ...s, on: !s.on } : s
      );
      this.setData({ sceneList });
      this.recomputeApply();
    },
    // Radio 单选：点击已选中项 = 取消；点击未选中项 = 选中并取消其他
    onAcidTap(e: any) {
      const label = e.currentTarget.dataset.label;
      const currentOn = this.data.acidList.filter((a) => a.on).map((a) => a.label);
      const alreadyOn = currentOn.indexOf(label) >= 0;
      this.setData({
        acidList: ACID.map((a) => ({ label: a, on: alreadyOn ? false : a === label }))
      });
      this.recomputeApply();
    },
    onBitterTap(e: any) {
      const label = e.currentTarget.dataset.label;
      const alreadyOn = this.data.bitterList.filter((b) => b.on).some((b) => b.label === label);
      this.setData({
        bitterList: BITTER.map((b) => ({ label: b, on: alreadyOn ? false : b === label }))
      });
      this.recomputeApply();
    },
    onTapBody(e: any) {
      const label = e.currentTarget.dataset.label;
      const alreadyOn = this.data.bodyList.filter((b) => b.on).some((b) => b.label === label);
      this.setData({
        bodyList: BODY.map((b) => ({ label: b, on: alreadyOn ? false : b === label }))
      });
      this.recomputeApply();
    },
    onReset() {
      this.setData({
        sceneList: SCENES.map((s) => ({ label: s, on: false })),
        acidList: ACID.map((a) => ({ label: a, on: false })),
        bitterList: BITTER.map((b) => ({ label: b, on: false })),
        bodyList: BODY.map((b) => ({ label: b, on: false }))
      });
      this.recomputeApply();
    },
    onApply() {
      const scene = this.data.sceneList.filter((s) => s.on).map((s) => s.label);
      const acidPref = this.data.acidList.filter((a) => a.on).map((a) => a.label)[0] || '';
      const bitterPref = this.data.bitterList.filter((b) => b.on).map((b) => b.label)[0] || '';
      const bodyPref = this.data.bodyList.filter((b) => b.on).map((b) => b.label)[0] || '';
      recordEvent({ type: 'filter_apply', sel: { scene, acidPref, bitterPref, bodyPref, base: this.properties.baseSel }, source: 'more_conditions' });
      // 关闭由父组件 visible=false 触发 → observer 恢复 TabBar
      this.triggerEvent('apply', { scene, acidPref, bitterPref, bodyPref });
    },
    onClose() {
      this.triggerEvent('close');
    },
    noop() {}
  }
});
