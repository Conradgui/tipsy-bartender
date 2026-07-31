// 跨页筛选状态（模块级单例，非后端 / 非 LLM）
// 承载 Filter→Library（ISS-02）与 Discover→Library 的待应用筛选。
import { FilterSel, EMPTY_SEL } from './filter';

export interface AppliedFilter extends FilterSel {
  collection: string; // '' = 全部
}

let current: AppliedFilter = { ...EMPTY_SEL, collection: '' };

export function getAppliedFilter(): AppliedFilter {
  return { ...current };
}

export function setAppliedFilter(p: Partial<AppliedFilter>): void {
  current = { ...current, ...p };
}

export function clearAppliedFilter(): void {
  current = { ...EMPTY_SEL, collection: '' };
}

// B8：Filter 草稿（Session 内保留），与 appliedFilter（已提交给 Library）分离。
// 即使 Filter 页面被销毁（内存压力 / 冷启动），重开也能恢复上次 Chip 选择。
let draft: FilterSel = { ...EMPTY_SEL };

export function getDraftFilter(): FilterSel {
  return { ...draft };
}

export function setDraftFilter(p: Partial<FilterSel>): void {
  draft = { ...draft, ...p };
}

export function clearDraftFilter(): void {
  draft = { ...EMPTY_SEL };
}
