import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateAiAnalysis } from '../services/apiClient';
import { AiAnalysisResult, ChildProfile, SessionRecordSummary } from '../types';
import { ChildProfileModal } from './ChildProfileModal';
import {
  markLocalTrialRedeemUsed,
  PaymentGateModal,
  RedeemAuthKind,
} from './PaymentGateModal';
import { VisualReportView } from './VisualReportView';

interface CognitiveDimensionsViewProps {
  profileId: string;
  childProfile: ChildProfile;
  sessions: SessionRecordSummary[];
  analyses: AiAnalysisResult[];
  pendingAnalyzeSessionId: string | null;
  onConsumePendingAnalyze: () => void;
  onSaveChildProfile: (next: ChildProfile) => void;
  onSaveAnalysis: (analysis: AiAnalysisResult) => void;
  onDeleteAnalysis: (analysisId: string) => void;
  onClearProfileAnalyses: () => void;
  onGoToCatalog: () => void;
  onGoToRecords: () => void;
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

export function CognitiveDimensionsView({
  profileId,
  childProfile,
  sessions,
  analyses,
  pendingAnalyzeSessionId,
  onConsumePendingAnalyze,
  onSaveChildProfile,
  onSaveAnalysis,
  onDeleteAnalysis,
  onClearProfileAnalyses,
  onGoToCatalog,
  onGoToRecords,
}: CognitiveDimensionsViewProps) {
  const [analyzingKey, setAnalyzingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [childModalOpen, setChildModalOpen] = useState(false);
  const [pendingGateRequest, setPendingGateRequest] = useState<{
    scope: 'session' | 'overall';
    targetSession?: SessionRecordSummary;
    reportTitle: string;
  } | null>(null);
  const autoTriggeredRef = useRef<string | null>(null);

  const profileAnalyses = useMemo(
    () => analyses.filter((a) => a.profileId === profileId),
    [analyses, profileId]
  );

  const overallAnalysis = useMemo(
    () => profileAnalyses.find((a) => a.scope === 'overall') ?? null,
    [profileAnalyses]
  );

  const sessionAnalyses = useMemo(
    () =>
      profileAnalyses
        .filter((a) => a.scope === 'session')
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [profileAnalyses]
  );

  const analyzedSessionIds = useMemo(
    () => new Set(sessionAnalyses.map((a) => a.sessionId).filter(Boolean)),
    [sessionAnalyses]
  );

  const unanalyzedSessions = useMemo(
    () => sessions.filter((s) => !analyzedSessionIds.has(s.id)),
    [sessions, analyzedSessionIds]
  );

  const runAnalysis = useCallback(
    async (
      scope: 'session' | 'overall',
      targetSession?: SessionRecordSummary,
      authKind?: RedeemAuthKind
    ) => {
      const targetSessions = scope === 'overall' ? sessions : targetSession ? [targetSession] : [];
      if (targetSessions.length === 0) {
        setErrorMsg('暂无可分析的测验记录，请先完成至少一次测评。');
        return;
      }

      const key = scope === 'overall' ? 'overall' : targetSession!.id;
      setAnalyzingKey(key);
      setErrorMsg(null);
      try {
        const result = await generateAiAnalysis({
          scope,
          profileId,
          childProfile,
          sessions: targetSessions,
        });
        if (authKind === 'local-trial') {
          markLocalTrialRedeemUsed();
        }
        onSaveAnalysis(result);
        if (scope === 'session') {
          setExpandedId(result.id);
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'AI 分析生成失败，请稍后重试。');
      } finally {
        setAnalyzingKey(null);
      }
    },
    [sessions, profileId, childProfile, onSaveAnalysis]
  );

  const requestGenerateReport = useCallback(
    (scope: 'session' | 'overall', targetSession?: SessionRecordSummary) => {
      const targetSessions = scope === 'overall' ? sessions : targetSession ? [targetSession] : [];
      if (targetSessions.length === 0) {
        setErrorMsg('暂无可分析的测验记录，请先完成至少一次测评。');
        return;
      }
      setErrorMsg(null);
      setPendingGateRequest({
        scope,
        targetSession,
        reportTitle:
          scope === 'overall'
            ? `综合评估报告（共 ${sessions.length} 次记录）`
            : `${targetSession!.taskName}（${targetSession!.taskCode}）`,
      });
    },
    [sessions]
  );

  useEffect(() => {
    if (!pendingAnalyzeSessionId) {
      autoTriggeredRef.current = null;
      return;
    }
    if (autoTriggeredRef.current === pendingAnalyzeSessionId) return;
    autoTriggeredRef.current = pendingAnalyzeSessionId;
    const match = sessions.find((s) => s.id === pendingAnalyzeSessionId);
    onConsumePendingAnalyze();
    if (match) {
      requestGenerateReport('session', match);
    }
  }, [pendingAnalyzeSessionId, sessions, onConsumePendingAnalyze, requestGenerateReport]);

  const hasAnyAnalysis = Boolean(overallAnalysis || sessionAnalyses.length > 0);
  const isBusy = analyzingKey !== null;

  const isProfileIncomplete =
    !childProfile.ageYears || childProfile.gender === '未填写' || !childProfile.grade;

  const childButtonLabel = (() => {
    const parts: string[] = [];
    if (childProfile.name) parts.push(childProfile.name);
    if (childProfile.ageYears) parts.push(`${childProfile.ageYears}岁`);
    if (parts.length > 0) return `儿童信息 · ${parts.join(' ')}`;
    return '儿童信息';
  })();

  return (
    <section className="max-w-[1160px] mx-auto px-6 py-12 md:py-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E4E8E2] print:hidden">
        <div className="space-y-1">
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#1B241F]">
            认知维度
          </h1>
          <p className="text-xs text-[#66736B] font-mono tabular-nums">
            AI 五模块可视化评估报告 · {sessionAnalyses.length} 次单次
            {overallAnalysis ? ' · 已生成综合报告' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Child Profile Button (replaces old default account button) */}
          <button
            type="button"
            onClick={() => setChildModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-white border border-[#DCE3DD] hover:border-[#2E5B45] rounded-lg transition-colors cursor-pointer"
          >
            <UserRound className="w-3.5 h-3.5 text-[#2E5B45]" />
            <span>{childButtonLabel}</span>
            {isProfileIncomplete && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#C98A42]"
                title="点击完善年龄、性别与年级信息"
              />
            )}
          </button>

          {sessions.length > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => requestGenerateReport('overall')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {analyzingKey === 'overall' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : overallAnalysis ? (
                <RefreshCw className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {analyzingKey === 'overall'
                  ? '生成报告中...'
                  : overallAnalysis
                  ? '更新综合报告'
                  : '生成综合报告'}
              </span>
            </button>
          )}

          {hasAnyAnalysis && (
            <button
              type="button"
              onClick={onClearProfileAnalyses}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#66736B] hover:text-[#B43C3C] hover:bg-[#FDF5F5] rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>清空报告</span>
            </button>
          )}
        </div>
      </div>

      {/* Gentle prompt to fill child info when incomplete */}
      {isProfileIncomplete && (
        <div className="px-4 py-3 bg-[#FBF6EE] border border-[#EEDBC3] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-[#7D5324] print:hidden">
          <span>
            尚未完善儿童基础信息（年龄 / 性别 / 年级），填写后生成 AI 报告会自动打包发送以提供更贴合的阶段建议。
          </span>
          <button
            type="button"
            onClick={() => setChildModalOpen(true)}
            className="font-semibold text-[#6F4314] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            立即填写 →
          </button>
        </div>
      )}

      {/* Error Notice */}
      {errorMsg && (
        <div className="px-4 py-3 bg-[#FDF5F5] border border-[#EBCBCB] rounded-xl text-xs text-[#9C3535]">
          {errorMsg}
        </div>
      )}

      {/* EMPTY STATE */}
      {!hasAnyAnalysis ? (
        <div className="space-y-10">
          <div className="py-16 md:py-20 bg-white border border-[#E4E8E2] rounded-3xl px-6">
            <div className="max-w-md mx-auto text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#F2F5F1] text-[#2E5B45] mx-auto flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl md:text-2xl font-semibold text-[#1B241F]">
                  暂时没有 AI 评估报告
                </h2>
                <p className="text-xs text-[#66736B] leading-relaxed">
                  {sessions.length > 0
                    ? `本地已有 ${sessions.length} 次测验记录。点击「儿童信息」完善档案后，即可一键生成五模块可视化报告。`
                    : '完成任意测评后，即可在此生成包含数据总览、雷达图、深度解读与家庭训练方案的可视化报告。'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {sessions.length > 0 ? (
                  <>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => requestGenerateReport('overall')}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {analyzingKey === 'overall' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{analyzingKey === 'overall' ? '正在生成...' : '生成综合报告'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onGoToRecords}
                      className="inline-flex items-center gap-1 px-4 py-2.5 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
                    >
                      <span>查看测验记录</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToCatalog}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer"
                  >
                    <span>前往测评库</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {sessions.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-base font-semibold text-[#1B241F]">
                可生成单次报告的测验记录（{sessions.length}）
              </h3>
              <div className="bg-white border border-[#E4E8E2] rounded-2xl divide-y divide-[#ECEFE9]">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs text-[#66736B] font-mono tabular-nums">
                        <span>{s.taskCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(s.completedAt)}</span>
                      </div>
                      <p className="text-sm font-medium text-[#1B241F]">{s.taskName}</p>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className="text-xs font-mono tabular-nums text-[#5A665E]">
                        正确率 {s.accuracyPercent}% · {s.meanReactionTimeMs} ms
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => requestGenerateReport('session', s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {analyzingKey === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{analyzingKey === s.id ? '生成中' : '生成报告'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* POPULATED STATE */
        <div className="space-y-12">
          {/* 1. Overall Visual Report */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1B241F] print:hidden">
              综合评估报告
            </h2>
            {overallAnalysis ? (
              <VisualReportView analysis={overallAnalysis} />
            ) : (
              <div className="p-6 bg-white border border-dashed border-[#D4DCD6] rounded-2xl flex flex-wrap items-center justify-between gap-4 print:hidden">
                <p className="text-xs text-[#5A665E]">
                  尚未生成全部测验的综合汇总报告。
                </p>
                {sessions.length > 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => requestGenerateReport('overall')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>生成综合报告</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 2. Per-Session Visual Reports */}
          <div className="space-y-4 print:hidden">
            <h2 className="font-display text-lg font-semibold text-[#1B241F]">
              单次测评报告（{sessionAnalyses.length}）
            </h2>

            {sessionAnalyses.length === 0 ? (
              <p className="text-xs text-[#66736B]">暂无单次测评报告记录。</p>
            ) : (
              <div className="space-y-4">
                {sessionAnalyses.map((item) => {
                  const isExpanded = expandedId === item.id;
                  const sourceSession = sessions.find((s) => s.id === item.sessionId);
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E4E8E2] rounded-3xl overflow-hidden"
                    >
                      <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#66736B] font-mono tabular-nums">
                            <span>{item.taskCode || '--'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(item.createdAt)}</span>
                            {item.report?.radar.profileTypeTag && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-sans text-[#2E5B45] font-medium">
                                  {item.report.radar.profileTypeTag}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#1B241F]">
                            {item.taskName || '测验报告'} — {item.headline}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-5">
                          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                            <span className="text-[#2E5B45] font-semibold">
                              指数 {item.overallScore}
                            </span>
                            <span className="text-[#1B241F]">{item.accuracyPercent}%</span>
                            <span className="text-[#5A665E]">{item.meanReactionTimeMs} ms</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {sourceSession && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => requestGenerateReport('session', sourceSession)}
                                title="重新生成报告"
                                aria-label="重新生成报告"
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5A665E] hover:bg-[#F2F5F1] hover:text-[#2E5B45] cursor-pointer disabled:opacity-50"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteAnalysis(item.id)}
                              title="删除该报告"
                              aria-label="删除该报告"
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5A665E] hover:bg-[#FDF5F5] hover:text-[#B43C3C] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : item.id)}
                              aria-label={isExpanded ? '收起报告' : '展开报告'}
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] cursor-pointer transition-colors"
                            >
                              <span>{isExpanded ? '收起' : '查看报告'}</span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-5 md:p-7 border-t border-[#ECEFE9] bg-[#FAFBF9]">
                          <VisualReportView analysis={item} compact />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Pending Unanalyzed Sessions */}
          {unanalyzedSessions.length > 0 && (
            <div className="space-y-4 print:hidden">
              <h2 className="font-display text-base font-semibold text-[#5A665E]">
                待生成报告记录（{unanalyzedSessions.length}）
              </h2>
              <div className="bg-white border border-[#E4E8E2] rounded-2xl divide-y divide-[#ECEFE9]">
                {unanalyzedSessions.map((s) => (
                  <div
                    key={s.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono text-[#66736B]">{s.taskCode}</span>
                      <span className="font-medium text-[#1B241F]">{s.taskName}</span>
                      <span className="font-mono text-[#66736B] tabular-nums">
                        {formatDate(s.completedAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => requestGenerateReport('session', s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {analyzingKey === s.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{analyzingKey === s.id ? '生成中' : '生成报告'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ChildProfileModal
        open={childModalOpen}
        profile={childProfile}
        onSave={onSaveChildProfile}
        onClose={() => setChildModalOpen(false)}
      />

      <PaymentGateModal
        open={Boolean(pendingGateRequest)}
        reportTitle={pendingGateRequest?.reportTitle || ''}
        onClose={() => setPendingGateRequest(null)}
        onAuthorized={(kind) => {
          const req = pendingGateRequest;
          setPendingGateRequest(null);
          if (req) {
            void runAnalysis(req.scope, req.targetSession, kind);
          }
        }}
      />
    </section>
  );
}
