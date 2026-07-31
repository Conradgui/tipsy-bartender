"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeNextStep = computeNextStep;
exports.nextStepLabel = nextStepLabel;
// 制作流程状态机（纯函数，便于 Node 逻辑回归测试）
// currentStep 从 0 开始；返回下一步 currentStep 与是否完成。
function computeNextStep(currentStep, totalSteps) {
    if (currentStep < totalSteps - 1)
        return { currentStep: currentStep + 1, finished: false };
    return { currentStep, finished: true };
}
// 下一步 CTA 文案
function nextStepLabel(currentStep, totalSteps) {
    if (currentStep < totalSteps - 1)
        return `下一步 · ${currentStep + 1}/${totalSteps}`;
    return '完成这杯';
}
