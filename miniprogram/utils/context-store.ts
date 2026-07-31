// 跨页推荐上下文（模块级单例，Current App Session 生命周期，非后端 / 非 LLM）
// 承载 B4 / B5 / B9：recommendationContext（mood / feel）+ pendingReroll（Detail 换一杯 → Discover 消费）
// 与 filterState 严格分离（行为框架 §3）：本 store 只表达「今晚想喝什么」，不污染 Filter。

export interface RecContext {
  mood?: string;
  feel?: string;
}

let context: RecContext = {};
let pendingReroll = false;

export function getContext(): RecContext {
  return { ...context };
}

export function setContext(partial: Partial<RecContext>): void {
  context = { ...context, ...partial };
}

export function clearContext(): void {
  context = {};
}

export function setPendingReroll(v: boolean): void {
  pendingReroll = v;
}

// 消费即清除（一次性信号，避免重复触发）
export function consumePendingReroll(): boolean {
  const v = pendingReroll;
  pendingReroll = false;
  return v;
}
