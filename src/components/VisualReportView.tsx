import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  MessageSquareQuote,
  Printer,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { AiAnalysisResult } from '../types';
import { ReportRadarChart } from './ReportRadarChart';

interface VisualReportViewProps {
  analysis: AiAnalysisResult;
  compact?: boolean;
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

function ScoreRing({ score }: { score: number }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - safeScore / 100);

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="#E4E8E2" strokeWidth="7" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#2E5B45"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono tabular-nums text-2xl font-semibold text-[#1B241F] leading-none">
          {safeScore}
        </span>
        <span className="text-[10px] text-[#66736B] mt-1">综合指数</span>
      </div>
    </div>
  );
}

export function VisualReportView({ analysis, compact = false }: VisualReportViewProps) {
  const [copiedScript, setCopiedScript] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  const report = analysis.report;

  const handleCopyScript = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Fallback legacy card for analyses saved before the 5-module format
  if (!report) {
    return (
      <div className="space-y-5">
        <p className="text-sm text-[#4F5B53] leading-relaxed">{analysis.summary}</p>
        {analysis.dimensionMetrics.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analysis.dimensionMetrics.map((m) => (
              <div key={m.dimension} className="p-4 bg-[#F7F8F6] rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1B241F]">{m.dimension}</span>
                  <span className="font-mono tabular-nums text-[#2E5B45] font-semibold">
                    {m.score} · {m.level}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#E4E8E2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2E5B45] rounded-full"
                    style={{ width: `${Math.min(100, Math.max(0, m.score))}%` }}
                  />
                </div>
                <p className="text-xs text-[#5A665E] leading-relaxed">{m.note}</p>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#4F5B53]">
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1B241F]">优势观察</p>
            <ul className="space-y-1">
              {analysis.strengths.map((s, idx) => (
                <li key={idx}>· {s}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1B241F]">后续建议</p>
            <ul className="space-y-1">
              {analysis.suggestions.map((s, idx) => (
                <li key={idx}>· {s}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="text-[11px] text-[#7B877F] pt-2 border-t border-[#ECEFE9]">
          此条为旧版简版记录，点击“更新 / 重新分析”即可生成新版五模块可视化报告。
        </p>
      </div>
    );
  }

  const child = analysis.childSnapshot;
  const childLabel = child?.name?.trim() || '未填写姓名';
  const radarJsonPayload = {
    chart_type: report.radar.chart_type,
    title: report.radar.title,
    scale: report.radar.scale,
    dimensions: report.radar.dimensions,
  };

  return (
    <article className={`space-y-8 ${compact ? 'text-sm' : ''} print:space-y-6`}>
      {/* Top Editorial Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F2F5F1] via-[#FFFFFF] to-[#EEF3EE] border border-[#DCE3DD] p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A665E]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#DCE3DD] font-medium text-[#2E5B45]">
                <Sparkles className="w-3 h-3" />
                {analysis.scope === 'overall' ? '综合认知评估报告' : '单次测评分析报告'}
              </span>
              {report.radar.profileTypeTag && (
                <span className="px-2.5 py-1 rounded-full bg-[#2E5B45]/10 text-[#2E5B45] font-medium">
                  {report.radar.profileTypeTag}
                </span>
              )}
              <span className="font-mono tabular-nums text-[#66736B]">
                {formatDate(analysis.createdAt)}
              </span>
            </div>

            <h3 className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[#1B241F]">
              {analysis.headline}
            </h3>

            <p className="text-sm text-[#4F5B53] leading-relaxed">{analysis.summary}</p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#5A665E]">
              <span>
                档案：<strong className="font-medium text-[#1B241F]">{childLabel}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                年龄：<strong className="font-medium text-[#1B241F]">{report.dataPresentation.archiveSummary.ageText}</strong>
              </span>
              {child?.gender && child.gender !== '未填写' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    性别：<strong className="font-medium text-[#1B241F]">{child.gender}</strong>
                  </span>
                </>
              )}
              {child?.grade && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    阶段：<strong className="font-medium text-[#1B241F]">{child.grade}</strong>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 shrink-0">
            <ScoreRing score={analysis.overallScore} />
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono tabular-nums">
              <div>
                <p className="font-sans text-[11px] text-[#66736B]">整体正确率</p>
                <p className="text-xl font-semibold text-[#2E5B45] mt-0.5">
                  {analysis.accuracyPercent}%
                </p>
              </div>
              <div>
                <p className="font-sans text-[11px] text-[#66736B]">平均反应时</p>
                <p className="text-xl font-semibold text-[#1B241F] mt-0.5">
                  {analysis.meanReactionTimeMs > 0 ? `${analysis.meanReactionTimeMs}` : '--'}
                  {analysis.meanReactionTimeMs > 0 && (
                    <span className="text-xs font-normal text-[#66736B] ml-0.5">ms</span>
                  )}
                </p>
              </div>
              <div className="col-span-2 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-sans font-medium text-[#2E5B45] bg-white border border-[#DCE3DD] hover:border-[#2E5B45] rounded-full transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>打印 / 导出 PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Missing Data & Ethics Bar */}
        <div className="mt-6 pt-4 border-t border-[#DCE3DD]/80 space-y-2 text-xs">
          {report.missingDataNotice && (
            <div className="flex items-start gap-2 text-[#8C5420] bg-[#FBF4EB] border border-[#EEDBC3] rounded-xl px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>信息与缺失值提示：</strong>
                {report.missingDataNotice}
              </span>
            </div>
          )}
          <div className="flex items-start gap-2 text-[#5A665E]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#2E5B45]" />
            <span className="leading-relaxed">{report.ethicsDisclaimer}</span>
          </div>
        </div>
      </div>

      {/* MODULE 1: Data Presentation */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold text-[#2E5B45] tracking-wider">01</span>
          <h4 className="font-display text-lg font-semibold text-[#1B241F]">数据呈现模块</h4>
        </div>

        {/* Archive Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: '年龄档案', value: report.dataPresentation.archiveSummary.ageText },
            { label: '测验日期', value: report.dataPresentation.archiveSummary.testDate },
            { label: '测验名称', value: report.dataPresentation.archiveSummary.testName },
            { label: '数据完整度', value: report.dataPresentation.archiveSummary.completenessNote },
          ].map((item) => (
            <div
              key={item.label}
              className="p-4 bg-white border border-[#E4E8E2] rounded-2xl space-y-1"
            >
              <p className="text-[11px] text-[#66736B]">{item.label}</p>
              <p className="text-xs font-medium text-[#1B241F] leading-snug">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Metrics Overview Table */}
        <div className="bg-white border border-[#E4E8E2] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F2F5F1] text-[#526057]">
                <tr>
                  <th className="py-3 px-5 font-medium whitespace-nowrap">指标名称</th>
                  <th className="py-3 px-5 font-medium whitespace-nowrap">原始值</th>
                  <th className="py-3 px-5 font-medium">派生 / 标准化说明</th>
                  <th className="py-3 px-5 font-medium">备注</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {report.dataPresentation.metricsTable.map((row, idx) => (
                  <tr key={`${row.name}-${idx}`} className="hover:bg-[#F7F8F6]/70 transition-colors">
                    <td className="py-3 px-5 font-medium text-[#1B241F] whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-3 px-5 font-mono tabular-nums font-semibold text-[#2E5B45] whitespace-nowrap">
                      {row.rawValue}
                    </td>
                    <td className="py-3 px-5 text-[#4F5B53] leading-relaxed">{row.derivedNote}</td>
                    <td className="py-3 px-5 text-[#66736B] leading-relaxed">{row.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Key Breakdown Trio */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[#F2F5F1] rounded-2xl space-y-1.5">
            <p className="text-[11px] font-medium text-[#2E5B45]">最高表现维度</p>
            <p className="text-sm font-semibold text-[#1B241F]">
              {report.dataPresentation.dimensionBreakdown.highestLabel}
            </p>
          </div>
          <div className="p-4 bg-[#FBF6EE] rounded-2xl space-y-1.5">
            <p className="text-[11px] font-medium text-[#9A5B25]">相对薄弱 / 待巩固</p>
            <p className="text-sm font-semibold text-[#1B241F]">
              {report.dataPresentation.dimensionBreakdown.lowestLabel}
            </p>
          </div>
          <div className="p-4 bg-white border border-[#E4E8E2] rounded-2xl space-y-1.5">
            <p className="text-[11px] font-medium text-[#5A665E]">疲劳衰减 / 首尾效应</p>
            <p className="text-xs font-medium text-[#1B241F] leading-relaxed">
              {report.dataPresentation.dimensionBreakdown.fatigueOrOrderEffect}
            </p>
          </div>
        </div>
        {report.dataPresentation.dimensionBreakdown.detailNote && (
          <p className="text-xs text-[#5A665E] leading-relaxed px-1">
            {report.dataPresentation.dimensionBreakdown.detailNote}
          </p>
        )}
      </section>

      {/* MODULE 2: Radar Chart */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-semibold text-[#2E5B45] tracking-wider">02</span>
            <h4 className="font-display text-lg font-semibold text-[#1B241F]">多维表现雷达图</h4>
          </div>
          <span className="text-[11px] font-mono text-[#66736B]">SCALE 0 – 100</span>
        </div>

        <div className="bg-white border border-[#E4E8E2] rounded-3xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <ReportRadarChart
              dimensions={report.radar.dimensions}
              title={report.radar.title}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5 p-5 bg-[#F2F5F1] rounded-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#2E5B45]">家长速读</span>
                {report.radar.profileTypeTag && (
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white text-[#2E5B45] border border-[#DCE3DD]">
                    {report.radar.profileTypeTag}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#1B241F] leading-relaxed font-medium">
                {report.radar.quickReadSentence}
              </p>
            </div>

            <div className="space-y-3.5">
              {report.radar.dimensions.map((dim, idx) => {
                const isNull = dim.score === null;
                return (
                  <div key={`${dim.name}-${idx}`} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1B241F]">{dim.name}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#2E5B45]">
                        {isNull ? 'N/A' : `${dim.score} 分`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#ECEFE9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isNull ? 'bg-transparent' : 'bg-[#2E5B45]'
                        }`}
                        style={{
                          width: isNull ? '0%' : `${Math.max(0, Math.min(100, dim.score as number))}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#66736B] leading-relaxed">{dim.basis}</p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 print:hidden">
              <button
                type="button"
                onClick={() => setShowRawJson((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] text-[#66736B] hover:text-[#1B241F] cursor-pointer"
              >
                <span>查看雷达图 JSON 数据</span>
                {showRawJson ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {showRawJson && (
                <pre className="mt-2 p-3.5 bg-[#1B241F] text-[#E6ECE8] rounded-xl text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {JSON.stringify(radarJsonPayload, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MODULE 3: Data Analysis */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold text-[#2E5B45] tracking-wider">03</span>
          <h4 className="font-display text-lg font-semibold text-[#1B241F]">数据分析</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-[#2E5B45]">
              <TrendingUp className="w-4 h-4" />
              <h5 className="text-sm font-semibold text-[#1B241F]">优势与短板定位</h5>
            </div>
            <p className="text-sm text-[#4F5B53] leading-[1.8]">
              {report.dataAnalysis.strengthsAndGaps}
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-[#2E5B45]">
              <Compass className="w-4 h-4" />
              <h5 className="text-sm font-semibold text-[#1B241F]">机制拆解（能力 vs. 策略）</h5>
            </div>
            <p className="text-sm text-[#4F5B53] leading-[1.8]">
              {report.dataAnalysis.mechanismAnalysis}
            </p>
          </div>
        </div>

        {report.dataAnalysis.riskAndConfounders.length > 0 && (
          <div className="p-5 bg-[#FBF6EE] border border-[#EEDBC3] rounded-2xl space-y-2.5">
            <p className="text-xs font-semibold text-[#8C5420]">风险与混淆项提示</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#6B4A28] leading-relaxed">
              {report.dataAnalysis.riskAndConfounders.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-[#9A5B25] shrink-0">0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* MODULE 4: Expert Advice */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold text-[#2E5B45] tracking-wider">04</span>
          <h4 className="font-display text-lg font-semibold text-[#1B241F]">专家建议</h4>
        </div>

        {/* Parent Encouragement Script */}
        <div className="p-6 md:p-7 rounded-3xl bg-[#F4F0E8] border border-[#E6DEC9] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6F5838]">
              <MessageSquareQuote className="w-4 h-4" />
              <span>可以直接这样对孩子说（沟通与反馈话术）</span>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyScript(report.expertAdvice.parentScript)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/80 hover:bg-white text-[11px] font-medium text-[#6F5838] transition-colors cursor-pointer print:hidden"
            >
              {copiedScript ? (
                <>
                  <Check className="w-3 h-3 text-[#2E5B45]" />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>复制话术</span>
                </>
              )}
            </button>
          </div>
          <blockquote className="text-sm md:text-[15px] text-[#2F281E] leading-[1.85] font-medium">
            “{report.expertAdvice.parentScript}”
          </blockquote>
        </div>

        {/* 2-4 Week Gamified Training Plan */}
        {report.expertAdvice.trainingPlan.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#1B241F]">家庭训练与游戏化方案（2–4 周节奏）</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {report.expertAdvice.trainingPlan.map((step, idx) => (
                <div
                  key={`${step.phase}-${idx}`}
                  className="p-5 bg-white border border-[#E4E8E2] rounded-2xl flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block font-mono text-[11px] font-semibold text-[#2E5B45] bg-[#F2F5F1] px-2.5 py-0.5 rounded-full">
                      {step.phase}
                    </span>
                    <p className="text-sm font-medium text-[#1B241F] leading-relaxed">
                      {step.activity}
                    </p>
                  </div>
                  <div className="space-y-1.5 pt-3 border-t border-[#ECEFE9] text-xs text-[#5A665E]">
                    <div className="flex items-center gap-3 font-mono tabular-nums text-[11px]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#2E5B45]" />
                        {step.frequency}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#2E5B45]" />
                        {step.duration}
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      <span className="text-[#1B241F] font-medium">观察指标：</span>
                      {step.observationGoal}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Environment & Routine Tweaks */}
        {report.expertAdvice.environmentTips.length > 0 && (
          <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl space-y-2.5">
            <p className="text-xs font-semibold text-[#1B241F]">环境与作息微调</p>
            <ul className="space-y-2 text-xs text-[#4F5B53] leading-relaxed">
              {report.expertAdvice.environmentTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#F2F5F1] text-[#2E5B45] font-mono text-[10px] font-semibold inline-flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* MODULE 5: Future Development Advice */}
      <section className="space-y-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold text-[#2E5B45] tracking-wider">05</span>
          <h4 className="font-display text-lg font-semibold text-[#1B241F]">未来发展建议</h4>
        </div>

        {report.futureDevelopment.milestones.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.futureDevelopment.milestones.map((m, idx) => (
              <div
                key={`${m.timeframe}-${idx}`}
                className="p-5 bg-white border border-[#E4E8E2] rounded-2xl space-y-2"
              >
                <div className="flex items-center gap-1.5 text-[#2E5B45]">
                  <Target className="w-3.5 h-3.5" />
                  <span className="font-mono text-xs font-semibold">{m.timeframe}</span>
                </div>
                <p className="text-sm font-medium text-[#1B241F] leading-relaxed">{m.goal}</p>
                <p className="text-xs text-[#5A665E] leading-relaxed">
                  可追踪表现：{m.indicator}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-5 bg-[#F2F5F1] rounded-2xl space-y-2">
            <p className="text-xs font-semibold text-[#2E5B45]">复测与拓展评估建议</p>
            <p className="text-xs text-[#3F4B43] leading-[1.8]">
              {report.futureDevelopment.retestAndExpansion}
            </p>
          </div>

          <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl space-y-2">
            <p className="text-xs font-semibold text-[#1B241F]">专业转介触发条件</p>
            <ul className="space-y-1.5 text-xs text-[#4F5B53] leading-relaxed">
              {report.futureDevelopment.referralTriggers.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#9A5B25] shrink-0">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </article>
  );
}
