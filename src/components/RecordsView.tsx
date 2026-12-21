import { ArrowUpRight, ChevronDown, ChevronUp, Download, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SessionRecordSummary } from '../types';
import { exportSessionJson, exportTrialRecordsCsv } from './StimulusExperimentRunner';

interface RecordsViewProps {
  sessions: SessionRecordSummary[];
  onClearSessions: () => void;
  onGoToCatalog: () => void;
  onAnalyzeSession?: (sessionId: string) => void;
}

export function RecordsView({
  sessions,
  onClearSessions,
  onGoToCatalog,
  onAnalyzeSession,
}: RecordsViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const formatDate = (iso: string) => {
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
  };

  if (sessions.length === 0) {
    return (
      <section className="max-w-[1160px] mx-auto px-6 py-20 md:py-28">
        <div className="max-w-md mx-auto text-center space-y-5">
          <p className="font-mono text-xs text-[#7B877F] tracking-wider">RECORDS</p>
          <h1 className="font-display text-2xl font-semibold text-[#1B241F]">暂无测验记录</h1>
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoToCatalog}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer"
            >
              <span>前往测评库</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1160px] mx-auto px-6 py-12 md:py-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E4E8E2]">
        <div className="space-y-1">
          <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#1B241F]">
            测验记录
          </h1>
          <p className="text-xs text-[#66736B] font-mono tabular-nums">
            共 {sessions.length} 次本地记录
          </p>
        </div>

        <button
          type="button"
          onClick={onClearSessions}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#66736B] hover:text-[#B43C3C] hover:bg-[#FDF5F5] rounded-lg transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>清空记录</span>
        </button>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => {
          const isExpanded = expandedId === session.id;
          const prefix = session.moduleId.startsWith('swxlxz')
            ? 'swxlxz'
            : session.moduleId.startsWith('szxltl')
            ? 'szxltl'
            : session.moduleId.startsWith('ysys')
            ? 'ysys'
            : session.moduleId.startsWith('cyyy')
            ? 'cyyy'
            : session.moduleId.startsWith('cybx')
            ? 'cybx'
            : session.moduleId.startsWith('sjzz')
            ? 'sjzz'
            : session.moduleId.startsWith('sjss')
            ? 'sjss'
            : session.moduleId.startsWith('jsjs')
            ? 'jsjs'
            : 'dzbj';
          return (
            <div
              key={session.id}
              className="bg-white border border-[#E4E8E2] rounded-2xl overflow-hidden"
            >
              <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#66736B] font-mono tabular-nums">
                    <span>{session.taskCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(session.completedAt)}</span>
                    {session.endedByTimeout && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans text-[#9A5B25]">限时结束</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#1B241F]">
                    {session.taskName}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-6 md:gap-8">
                  <div className="grid grid-cols-3 gap-6 font-mono tabular-nums text-xs">
                    <div>
                      <p className="font-sans text-[#66736B]">完成</p>
                      <p className="text-sm font-semibold text-[#1B241F] mt-0.5">
                        {session.completedFormalTrials}/{session.totalFormalTrials}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[#66736B]">正确率</p>
                      <p className="text-sm font-semibold text-[#2E5B45] mt-0.5">
                        {session.accuracyPercent}%
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-[#66736B]">均值 RT</p>
                      <p className="text-sm font-semibold text-[#1B241F] mt-0.5">
                        {session.meanReactionTimeMs} ms
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {onAnalyzeSession && (
                      <button
                        type="button"
                        onClick={() => onAnalyzeSession(session.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI 分析</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => exportTrialRecordsCsv(prefix, 'detail', session.records)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportSessionJson(prefix, session)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : session.id)}
                      aria-label={isExpanded ? '收起明细' : '展开明细'}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#66736B] hover:bg-[#F2F5F1] hover:text-[#1B241F] cursor-pointer transition-colors"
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
                <div className="border-t border-[#ECEFE9] overflow-x-auto max-h-[340px]">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F2F5F1] text-[#5A665E] sticky top-0">
                      <tr>
                        <th className="py-2 px-5 font-medium">试次</th>
                        <th className="py-2 px-5 font-medium">阶段</th>
                        <th className="py-2 px-5 font-medium">详情</th>
                        <th className="py-2 px-5 font-medium">正确键</th>
                        <th className="py-2 px-5 font-medium">作答</th>
                        <th className="py-2 px-5 font-medium">正误</th>
                        <th className="py-2 px-5 font-medium text-right">RT (ms)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE9] font-mono tabular-nums">
                      {session.records.map((r, i) => (
                        <tr key={`${r.phase}-${r.trialNumber}-${i}`} className="hover:bg-[#F7F8F6]">
                          <td className="py-2 px-5">{r.trialNumber}</td>
                          <td className="py-2 px-5 font-sans">
                            {r.phase === 'practice' ? '练习' : '正式'}
                          </td>
                          <td className="py-2 px-5 font-sans">{r.metaLabel}</td>
                          <td className="py-2 px-5">{r.correctKey}</td>
                          <td className="py-2 px-5">{r.responseKey}</td>
                          <td
                            className={`py-2 px-5 font-sans ${
                              r.isCorrect ? 'text-[#2E5B45]' : 'text-[#B43C3C]'
                            }`}
                          >
                            {r.isCorrect ? '正确' : '错误'}
                          </td>
                          <td className="py-2 px-5 text-right">{r.reactionTimeMs}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
