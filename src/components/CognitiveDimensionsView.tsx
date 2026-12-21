import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateAiAnalysis } from '../services/apiClient';
import { AiAnalysisResult, SessionRecordSummary } from '../types';

interface CognitiveDimensionsViewProps {
  profileId: string;
  availableProfiles: string[];
  sessions: SessionRecordSummary[];
  analyses: AiAnalysisResult[];
  pendingAnalyzeSessionId: string | null;
  onConsumePendingAnalyze: () => void;
  onChangeProfile: (profileId: string) => void;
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
  availableProfiles,
  sessions,
  analyses,
  pendingAnalyzeSessionId,
  onConsumePendingAnalyze,
  onChangeProfile,
  onSaveAnalysis,
  onDeleteAnalysis,
  onClearProfileAnalyses,
  onGoToCatalog,
  onGoToRecords,
}: CognitiveDimensionsViewProps) {
  const [analyzingKey, setAnalyzingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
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
    async (scope: 'session' | 'overall', targetSession?: SessionRecordSummary) => {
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
          sessions: targetSessions,
        });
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
    [sessions, profileId, onSaveAnalysis]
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
      void runAnalysis('session', match);
    }
  }, [pendingAnalyzeSessionId, sessions, onConsumePendingAnalyze, runAnalysis]);

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newProfileName.trim().slice(0, 24);
    if (!cleaned) return;
    onChangeProfile(cleaned);
    setNewProfileName('');
    setProfileMenuOpen(false);
  };

  const hasAnyAnalysis = Boolean(overallAnalysis || sessionAnalyses.length > 0);
  const isBusy = analyzingKey !== null;

  return (
    <section className="max-w-[1160px] mx-auto px-6 py-12 md:py-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E4E8E2]">
        <div className="space-y-1">
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#1B241F]">
            认知维度
          </h1>
          <p className="text-xs text-[#66736B] font-mono tabular-nums">
            AI 分析结果 · 本地浏览器存储 · {sessionAnalyses.length} 次单次
            {overallAnalysis ? ' · 已生成综合' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Local Profile Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-white border border-[#DCE3DD] hover:border-[#2E5B45] rounded-lg transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#5A665E]" />
              <span>{profileId}</span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E4E8E2] rounded-xl shadow-lg p-3 z-20 space-y-2.5">
                <p className="text-[11px] text-[#66736B]">切换本地账号（数据保存在浏览器）</p>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {availableProfiles.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        onChangeProfile(name);
                        setProfileMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                        name === profileId
                          ? 'bg-[#2E5B45]/10 text-[#2E5B45] font-medium'
                          : 'text-[#1B241F] hover:bg-[#F2F5F1]'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleAddProfile} className="flex gap-1.5 pt-2 border-t border-[#ECEFE9]">
                  <input
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    placeholder="新建账号名称"
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#F7F8F6] border border-[#DCE3DD] rounded-md focus:outline-none focus:border-[#2E5B45]"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-md cursor-pointer shrink-0"
                  >
                    切换
                  </button>
                </form>
              </div>
            )}
          </div>

          {sessions.length > 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void runAnalysis('overall')}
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
                  ? '分析中...'
                  : overallAnalysis
                  ? '更新综合分析'
                  : '生成综合分析'}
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
              <span>清空分析</span>
            </button>
          )}
        </div>
      </div>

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
                  暂时没有 AI 分析结果
                </h2>
                <p className="text-xs text-[#66736B] leading-relaxed">
                  {sessions.length > 0
                    ? `当前账号“${profileId}”已有 ${sessions.length} 次本地测验记录，点击下方按钮即可生成综合分析或单次分析。`
                    : `当前账号“${profileId}”还没有测验记录。完成任意测评后，即可在此生成并保存每次测验分析与综合分析。`}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {sessions.length > 0 ? (
                  <>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void runAnalysis('overall')}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {analyzingKey === 'overall' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{analyzingKey === 'overall' ? '正在分析...' : '开始 AI 综合分析'}</span>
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
                可发起分析的测验记录（{sessions.length}）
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
                        onClick={() => void runAnalysis('session', s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {analyzingKey === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{analyzingKey === s.id ? '分析中' : 'AI 分析'}</span>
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
        <div className="space-y-10">
          {/* 1. Overall Analysis Card */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1B241F]">综合分析</h2>
            {overallAnalysis ? (
              <div className="bg-white border border-[#E4E8E2] rounded-2xl p-6 md:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-[#ECEFE9]">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2 text-xs text-[#66736B] font-mono tabular-nums">
                      <span>{overallAnalysis.profileId}</span>
                      <span aria-hidden="true">·</span>
                      <span>基于 {overallAnalysis.sessionCount} 次测验</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(overallAnalysis.createdAt)}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#1B241F]">
                      {overallAnalysis.headline}
                    </h3>
                    <p className="text-sm text-[#4F5B53] leading-relaxed">
                      {overallAnalysis.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-6 shrink-0 font-mono tabular-nums">
                    <div>
                      <p className="font-sans text-[11px] text-[#66736B]">综合指数</p>
                      <p className="text-2xl font-semibold text-[#2E5B45] mt-0.5">
                        {overallAnalysis.overallScore}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11px] text-[#66736B]">总正确率</p>
                      <p className="text-2xl font-semibold text-[#1B241F] mt-0.5">
                        {overallAnalysis.accuracyPercent}%
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[11px] text-[#66736B]">平均 RT</p>
                      <p className="text-2xl font-semibold text-[#1B241F] mt-0.5">
                        {overallAnalysis.meanReactionTimeMs}
                      </p>
                    </div>
                  </div>
                </div>

                {overallAnalysis.dimensionMetrics.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {overallAnalysis.dimensionMetrics.map((m) => (
                      <div
                        key={m.dimension}
                        className="p-4 bg-[#F7F8F6] rounded-xl space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#1B241F]">{m.dimension}</span>
                          <span className="font-mono tabular-nums text-[#2E5B45] font-semibold">
                            {m.score} · {m.level}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#E4E8E2] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2E5B45] rounded-full transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, m.score))}%` }}
                          />
                        </div>
                        <p className="text-xs text-[#5A665E] leading-relaxed">{m.note}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1B241F]">优势观察</p>
                    <ul className="space-y-1.5 text-xs text-[#4F5B53] leading-relaxed">
                      {overallAnalysis.strengths.map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-[#2E5B45] font-mono">0{idx + 1}</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1B241F]">后续建议</p>
                    <ul className="space-y-1.5 text-xs text-[#4F5B53] leading-relaxed">
                      {overallAnalysis.suggestions.map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-[#7A877F] font-mono">0{idx + 1}</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 bg-white border border-dashed border-[#D4DCD6] rounded-2xl flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#5A665E]">
                  尚未生成全部测验的综合汇总分析。
                </p>
                {sessions.length > 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void runAnalysis('overall')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>生成综合分析</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 2. Per-Session Analyses */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1B241F]">
              单次测验分析（{sessionAnalyses.length}）
            </h2>

            {sessionAnalyses.length === 0 ? (
              <p className="text-xs text-[#66736B]">暂无单次测验分析记录。</p>
            ) : (
              <div className="space-y-3">
                {sessionAnalyses.map((item) => {
                  const isExpanded = expandedId === item.id;
                  const sourceSession = sessions.find((s) => s.id === item.sessionId);
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E4E8E2] rounded-2xl overflow-hidden"
                    >
                      <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-[#66736B] font-mono tabular-nums">
                            <span>{item.taskCode || '--'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(item.createdAt)}</span>
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#1B241F]">
                            {item.taskName || '测验分析'} — {item.headline}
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
                                onClick={() => void runAnalysis('session', sourceSession)}
                                title="重新分析"
                                aria-label="重新分析"
                                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5A665E] hover:bg-[#F2F5F1] hover:text-[#2E5B45] cursor-pointer disabled:opacity-50"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteAnalysis(item.id)}
                              title="删除该分析"
                              aria-label="删除该分析"
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5A665E] hover:bg-[#FDF5F5] hover:text-[#B43C3C] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : item.id)}
                              aria-label={isExpanded ? '收起详情' : '展开详情'}
                              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#5A665E] hover:bg-[#F2F5F1] hover:text-[#1B241F] cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-5 md:px-6 pb-6 pt-4 border-t border-[#ECEFE9] space-y-5">
                          <p className="text-sm text-[#4F5B53] leading-relaxed">{item.summary}</p>

                          {item.dimensionMetrics.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {item.dimensionMetrics.map((m) => (
                                <div
                                  key={m.dimension}
                                  className="p-3.5 bg-[#F7F8F6] rounded-xl space-y-1.5"
                                >
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-[#1B241F]">{m.dimension}</span>
                                    <span className="font-mono tabular-nums text-[#2E5B45] font-semibold">
                                      {m.score} · {m.level}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#5A665E]">{m.note}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-[#4F5B53]">
                            <div className="space-y-1.5">
                              <p className="font-semibold text-[#1B241F]">优势观察</p>
                              <ul className="space-y-1">
                                {item.strengths.map((s, idx) => (
                                  <li key={idx}>· {s}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-1.5">
                              <p className="font-semibold text-[#1B241F]">后续建议</p>
                              <ul className="space-y-1">
                                {item.suggestions.map((s, idx) => (
                                  <li key={idx}>· {s}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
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
            <div className="space-y-4">
              <h2 className="font-display text-base font-semibold text-[#5A665E]">
                待分析记录（{unanalyzedSessions.length}）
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
                      onClick={() => void runAnalysis('session', s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {analyzingKey === s.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{analyzingKey === s.id ? '分析中' : 'AI 分析'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
