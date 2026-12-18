import { CheckCircle2, ChevronLeft, ChevronRight, Lock, Send, X } from 'lucide-react';
import { useState } from 'react';
import { submitAssessmentShell } from '../services/apiClient';
import { AssessmentModule } from '../types';

interface AssessmentShellModalProps {
  module: AssessmentModule | null;
  onClose: () => void;
  onGoToDeveloper: () => void;
}

const LIKERT_OPTIONS = ['极少符合 (1)', '较少符合 (2)', '有时符合 (3)', '经常符合 (4)', '总是符合 (5)'];

export function AssessmentShellModal({
  module,
  onClose,
  onGoToDeveloper,
}: AssessmentShellModalProps) {
  const [childAgeMonths, setChildAgeMonths] = useState<number>(24);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    message: string;
    answerCount: number;
  } | null>(null);

  if (!module) return null;

  const hasDeveloperQuestions = module.questions.length > 0;
  const totalSteps = hasDeveloperQuestions ? module.questions.length : 1;
  const activeQuestion = hasDeveloperQuestions ? module.questions[currentStep] : null;

  const handleSelectAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmitGatewayTest = async () => {
    setSubmitting(true);
    try {
      const response = await submitAssessmentShell({
        moduleId: module.id,
        childAgeMonths,
        answers,
      });
      setSubmitResult({
        message: response.message,
        answerCount: response.answerCount,
      });
    } catch {
      setSubmitResult({
        message: '提交至后端接口失败，请确认服务端运行正常。',
        answerCount: Object.keys(answers).length,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assessment-shell-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B241F]/40 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl bg-[#F7F8F6] border border-[#DCE3DD] rounded-2xl overflow-hidden shadow-lg max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E4E8E2] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
              <span>{module.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{module.ageLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">测评答题交互容器框架</span>
            </div>
            <h3
              id="assessment-shell-title"
              className="font-display text-xl font-semibold text-[#1B241F]"
            >
              {module.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭窗口"
            className="p-2 text-[#5A665E] hover:text-[#1B241F] hover:bg-[#ECEFE9] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Child Age Calibration Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E4E8E2]">
            <div>
              <p className="text-sm font-medium text-[#1B241F]">受测幼儿月龄校准参数</p>
              <p className="text-xs text-[#5A665E]">用于后端大数据引擎匹配对应月龄段心理常模</p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="child-age-input" className="text-xs text-[#5A665E] whitespace-nowrap">
                当前月龄
              </label>
              <input
                id="child-age-input"
                type="number"
                min={0}
                max={72}
                value={childAgeMonths}
                onChange={(e) => setChildAgeMonths(Math.min(72, Math.max(0, Number(e.target.value) || 0)))}
                className="w-20 px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-lg text-[#1B241F] focus:outline-none focus:border-[#2E5B45]"
              />
              <span className="text-xs text-[#5A665E]">个月</span>
            </div>
          </div>

          {submitResult ? (
            <div className="p-6 bg-white border border-[#DCE3DD] rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-[#2E5B45] font-medium text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>数据已送达后端 /api/assessments/submit 预留网关</span>
              </div>
              <p className="text-sm text-[#5A665E] leading-relaxed">{submitResult.message}</p>
              <p className="text-xs font-mono tabular-nums text-[#5A665E]">
                已采集作答字段数：{submitResult.answerCount} · 目标量表：{module.id}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitResult(null)}
                  className="px-4 py-2 text-xs font-medium text-[#1B241F] bg-[#ECEFE9] hover:bg-[#E0E5DD] rounded-lg transition-colors cursor-pointer"
                >
                  返回框架预览
                </button>
              </div>
            </div>
          ) : hasDeveloperQuestions && activeQuestion ? (
            /* Live rendering when developer has added real questions in the backend */
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#5A665E] font-mono tabular-nums">
                <span>
                  题目进度 {String(currentStep + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
                </span>
                <span className="font-sans">子维度：{activeQuestion.subDimension}</span>
              </div>

              <div className="w-full h-1.5 bg-[#E4E8E2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2E5B45] transition-all duration-200"
                  style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                />
              </div>

              <div className="p-6 bg-white border border-[#E4E8E2] rounded-xl space-y-5">
                <p className="text-base font-medium text-[#1B241F] leading-relaxed">
                  {activeQuestion.prompt}
                </p>

                <div className="space-y-2.5">
                  {(activeQuestion.options.length > 0 ? activeQuestion.options : LIKERT_OPTIONS).map(
                    (optionText) => {
                      const selected = answers[activeQuestion.id] === optionText;
                      return (
                        <button
                          key={optionText}
                          type="button"
                          onClick={() => handleSelectAnswer(activeQuestion.id, optionText)}
                          className={`w-full text-left px-4 py-3 text-sm rounded-lg border transition-colors duration-150 cursor-pointer ${
                            selected
                              ? 'bg-[#2E5B45]/8 border-[#2E5B45] text-[#1B241F] font-medium'
                              : 'bg-[#F7F8F6] border-[#E4E8E2] text-[#5A665E] hover:border-[#B9C5BC] hover:text-[#1B241F]'
                          }`}
                        >
                          {optionText}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={currentStep === 0}
                  onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>上一题</span>
                </button>

                {currentStep < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((s) => Math.min(totalSteps - 1, s + 1))}
                    className="inline-flex items-center gap-1 px-5 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>下一题</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitGatewayTest}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? '正在送达接口...' : '提交至分析网关'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Reserved Structural Shell when developer hasn't injected questions yet */
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#5A665E] font-mono tabular-nums">
                <span>题目槽位 01 / {String(module.plannedItemCount).padStart(2, '0')}</span>
                <span className="font-sans">当前状态：结构已就绪 · 待后台注入题库</span>
              </div>

              <div className="w-full h-1.5 bg-[#E4E8E2] rounded-full overflow-hidden">
                <div className="h-full w-1/12 bg-[#2E5B45]/40" />
              </div>

              <div className="p-6 bg-white border border-dashed border-[#C5D0C7] rounded-xl space-y-5">
                <div className="flex items-start gap-3">
                  <Lock className="w-4 h-4 text-[#2E5B45] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#1B241F]">
                      题干内容插槽（由开发人员后台编写）
                    </p>
                    <p className="text-xs text-[#5A665E] leading-relaxed">
                      本原型不预设具体心理学测试题目。当研发团队在「研发后台 → 题库与项目编写」中为「{module.title}」录入题目后，此处将自动渲染真实题干与量表选项。
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs text-[#5A665E]">预留作答交互组件样式预览（5 点量表结构）：</p>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {LIKERT_OPTIONS.map((opt) => (
                      <div
                        key={opt}
                        className="px-3 py-2.5 text-center text-xs text-[#5A665E] bg-[#F7F8F6] border border-[#E4E8E2] rounded-lg"
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToDeveloper();
                  }}
                  className="px-4 py-2 text-xs font-medium text-[#2E5B45] bg-white border border-[#D4DCD6] hover:border-[#2E5B45] rounded-lg transition-colors cursor-pointer"
                >
                  前往后台为此模块编写题目
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitGatewayTest}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? '正在测试网关...' : '测试提交至后端网关'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
