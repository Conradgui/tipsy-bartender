// 制作流程状态机（纯函数，便于 Node 逻辑回归测试）
// currentStep 从 0 开始；返回下一步 currentStep 与是否完成。
export function computeNextStep(
  currentStep: number,
  totalSteps: number
): { currentStep: number; finished: boolean } {
  if (currentStep < totalSteps - 1) return { currentStep: currentStep + 1, finished: false };
  return { currentStep, finished: true };
}

// 下一步 CTA 文案
export function nextStepLabel(currentStep: number, totalSteps: number): string {
  if (currentStep < totalSteps - 1) return `下一步 · ${currentStep + 1}/${totalSteps}`;
  return '完成这杯';
}
