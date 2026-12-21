import { Check, Download, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  VISUAL_TRACKING_ASSETS,
  VISUAL_TRACKING_FORMAL_TRIALS,
  VISUAL_TRACKING_PRACTICE_TRIALS,
  VISUAL_TRACKING_TIMING,
  VisualTrackingTrial,
} from '../data/visualTrackingData';
import { submitAssessmentShell } from '../services/apiClient';
import { ExperimentTrialRecord, SessionRecordSummary } from '../types';
import { exportSessionJson, exportTrialRecordsCsv } from './StimulusExperimentRunner';

interface VisualTrackingRunnerProps {
  onSaveRecord?: (summary: SessionRecordSummary) => void;
  onAnalyzeNow?: (sessionId: string) => void;
  onExit: () => void;
}

type RunnerStage =
  | 'practice_intro'
  | 'practice_ready'
  | 'practice_blank'
  | 'practice_stim'
  | 'practice_feedback'
  | 'formal_intro'
  | 'formal_blank'
  | 'formal_stim'
  | 'completed';

const TOTAL_FORMAL_TRIALS = VISUAL_TRACKING_FORMAL_TRIALS.length; // 20
const TOTAL_FORMAL_TARGETS = TOTAL_FORMAL_TRIALS * 3; // 60

export function VisualTrackingRunner({
  onSaveRecord,
  onAnalyzeNow,
  onExit,
}: VisualTrackingRunnerProps) {
  const [stage, setStage] = useState<RunnerStage>('practice_intro');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [isPathHovered, setIsPathHovered] = useState<boolean>(false);
  const [lastPracticeCorrectCount, setLastPracticeCorrectCount] = useState<0 | 1 | 2 | 3>(0);
  const [records, setRecords] = useState<ExperimentTrialRecord[]>([]);
  const [remainingFormalMs, setRemainingFormalMs] = useState<number>(
    VISUAL_TRACKING_TIMING.formalTimeLimitMs
  );
  const [remainingPracticeMs, setRemainingPracticeMs] = useState<number>(
    VISUAL_TRACKING_TIMING.practiceTimeLimitMs
  );
  const [endedByTimeout, setEndedByTimeout] = useState<boolean>(false);
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState<string>('');
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);

  const trialStartTimeRef = useRef<number>(0);
  const hoverHideCountRef = useRef<number>(0);
  const formalDeadlineRef = useRef<number>(0);
  const practiceDeadlineRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const hasSavedSessionRef = useRef<boolean>(false);
  const recordsRef = useRef<ExperimentTrialRecord[]>([]);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const currentTrial: VisualTrackingTrial | null = useMemo(() => {
    if (stage.startsWith('practice_')) {
      return VISUAL_TRACKING_PRACTICE_TRIALS[trialIndex] ?? null;
    }
    if (stage.startsWith('formal_')) {
      return VISUAL_TRACKING_FORMAL_TRIALS[trialIndex] ?? null;
    }
    return null;
  }, [stage, trialIndex]);

  const finishExperiment = useCallback((timedOut: boolean) => {
    clearPendingTimer();
    setEndedByTimeout(timedOut);
    setIsPathHovered(false);
    setStage('completed');
  }, [clearPendingTimer]);

  // Clear timers on unmount
  useEffect(() => {
    return () => clearPendingTimer();
  }, [clearPendingTimer]);

  // Preload next trial image
  useEffect(() => {
    const urls: string[] = [
      VISUAL_TRACKING_ASSETS.readyScreen,
      VISUAL_TRACKING_ASSETS.feedbackByCount[0],
      VISUAL_TRACKING_ASSETS.feedbackByCount[1],
      VISUAL_TRACKING_ASSETS.feedbackByCount[2],
      VISUAL_TRACKING_ASSETS.feedbackByCount[3],
    ];
    if (stage.startsWith('practice_')) {
      VISUAL_TRACKING_PRACTICE_TRIALS.forEach((t) => urls.push(t.imagePath));
      if (VISUAL_TRACKING_FORMAL_TRIALS[0]) urls.push(VISUAL_TRACKING_FORMAL_TRIALS[0].imagePath);
    } else if (stage.startsWith('formal_')) {
      for (let i = trialIndex; i < Math.min(trialIndex + 3, TOTAL_FORMAL_TRIALS); i += 1) {
        urls.push(VISUAL_TRACKING_FORMAL_TRIALS[i].imagePath);
      }
    }
    urls.forEach((u) => {
      const img = new Image();
      img.src = u;
    });
  }, [stage, trialIndex]);

  // Reset per-trial state & record onset when stimulus appears
  useEffect(() => {
    if (stage === 'practice_stim' || stage === 'formal_stim') {
      setAssignments({});
      setIsPathHovered(false);
      hoverHideCountRef.current = 0;
      trialStartTimeRef.current = performance.now();
    }
  }, [stage, trialIndex]);

  // Blank interval timer (1000ms)
  useEffect(() => {
    if (stage === 'practice_blank') {
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        setStage('practice_stim');
      }, VISUAL_TRACKING_TIMING.blankIntervalMs);
    } else if (stage === 'formal_blank') {
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        setStage('formal_stim');
      }, VISUAL_TRACKING_TIMING.blankIntervalMs);
    }
    return () => clearPendingTimer();
  }, [stage, trialIndex, clearPendingTimer]);

  // Practice feedback timer (1000ms)
  useEffect(() => {
    if (stage === 'practice_feedback') {
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        if (trialIndex + 1 < VISUAL_TRACKING_PRACTICE_TRIALS.length) {
          setTrialIndex((prev) => prev + 1);
          setStage('practice_blank');
        } else {
          setTrialIndex(0);
          setStage('formal_intro');
        }
      }, VISUAL_TRACKING_TIMING.feedbackDurationMs);
    }
    return () => clearPendingTimer();
  }, [stage, trialIndex, clearPendingTimer]);

  // Global 5-minute countdown for practice stage
  useEffect(() => {
    if (stage !== 'practice_blank' && stage !== 'practice_stim' && stage !== 'practice_feedback') {
      return;
    }
    const tick = () => {
      const rem = Math.max(0, practiceDeadlineRef.current - Date.now());
      setRemainingPracticeMs(rem);
      if (rem <= 0) {
        clearPendingTimer();
        setTrialIndex(0);
        setStage('formal_intro');
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [stage, clearPendingTimer]);

  // Global 5-minute countdown for formal stage
  useEffect(() => {
    if (stage !== 'formal_blank' && stage !== 'formal_stim') {
      return;
    }
    const tick = () => {
      const rem = Math.max(0, formalDeadlineRef.current - Date.now());
      setRemainingFormalMs(rem);
      if (rem <= 0) {
        finishExperiment(true);
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [stage, finishExperiment]);

  // Escape key to exit, Space key for intro screens
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        clearPendingTimer();
        onExit();
        return;
      }
      if (e.code === 'Space') {
        if (stage === 'practice_intro') {
          e.preventDefault();
          setStage('practice_ready');
        } else if (stage === 'practice_ready') {
          e.preventDefault();
          practiceDeadlineRef.current = Date.now() + VISUAL_TRACKING_TIMING.practiceTimeLimitMs;
          setRemainingPracticeMs(VISUAL_TRACKING_TIMING.practiceTimeLimitMs);
          setTrialIndex(0);
          setStage('practice_blank');
        } else if (stage === 'formal_intro') {
          e.preventDefault();
          formalDeadlineRef.current = Date.now() + VISUAL_TRACKING_TIMING.formalTimeLimitMs;
          setRemainingFormalMs(VISUAL_TRACKING_TIMING.formalTimeLimitMs);
          setTrialIndex(0);
          setStage('formal_blank');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, clearPendingTimer, onExit]);

  const handleStartPracticeReady = () => {
    setStage('practice_ready');
  };

  const handleStartPracticeTrials = () => {
    practiceDeadlineRef.current = Date.now() + VISUAL_TRACKING_TIMING.practiceTimeLimitMs;
    setRemainingPracticeMs(VISUAL_TRACKING_TIMING.practiceTimeLimitMs);
    setTrialIndex(0);
    setStage('practice_blank');
  };

  const handleStartFormalTrials = () => {
    formalDeadlineRef.current = Date.now() + VISUAL_TRACKING_TIMING.formalTimeLimitMs;
    setRemainingFormalMs(VISUAL_TRACKING_TIMING.formalTimeLimitMs);
    setTrialIndex(0);
    setStage('formal_blank');
  };

  const handleSelectOption = (startNum: number, rightRow: number) => {
    setAssignments((prev) => {
      const next = { ...prev };
      // Toggle off if clicking the already-selected cell
      if (next[startNum] === rightRow) {
        delete next[startNum];
        return next;
      }
      // Enforce unique mapping: if another start number occupied this row, clear it
      for (const key of Object.keys(next)) {
        const kNum = Number(key);
        if (next[kNum] === rightRow) {
          delete next[kNum];
        }
      }
      next[startNum] = rightRow;
      return next;
    });
  };

  const assignedCount = currentTrial
    ? currentTrial.highlights.filter((s) => assignments[s] !== undefined).length
    : 0;

  const handleConfirmTrial = () => {
    if (!currentTrial || (stage !== 'practice_stim' && stage !== 'formal_stim')) return;
    if (assignedCount < 3) return;

    const rtMs = Math.max(0, Math.round(performance.now() - trialStartTimeRef.current));
    const ts = new Date().toISOString();
    const colorLabel = currentTrial.highlightColor === 'red' ? '红' : '黑';
    const hideNote = hoverHideCountRef.current > 0 ? `·隐藏${hoverHideCountRef.current}次` : '';

    let correctLines = 0;
    const newRecords: ExperimentTrialRecord[] = currentTrial.highlights.map((startNum) => {
      const expectedRow = currentTrial.answers[startNum];
      const chosenRow = assignments[startNum];
      const isCorrect = chosenRow === expectedRow;
      if (isCorrect) correctLines += 1;
      return {
        trialNumber: currentTrial.trialNumber,
        phase: currentTrial.phase,
        imageName: currentTrial.imageName,
        metaLabel: `${currentTrial.rowCount}行·${colorLabel}·起点${startNum}${hideNote}`,
        correctKey: `${startNum}→${expectedRow}`,
        responseKey: `${startNum}→${chosenRow}`,
        isCorrect,
        reactionTimeMs: rtMs,
        timestamp: ts,
      };
    });

    setRecords((prev) => [...prev, ...newRecords]);

    if (stage === 'practice_stim') {
      setLastPracticeCorrectCount(correctLines as 0 | 1 | 2 | 3);
      setStage('practice_feedback');
      return;
    }

    if (trialIndex + 1 < TOTAL_FORMAL_TRIALS) {
      setTrialIndex((prev) => prev + 1);
      setStage('formal_blank');
    } else {
      finishExperiment(false);
    }
  };

  const formalRecords = useMemo(
    () => records.filter((r) => r.phase === 'formal'),
    [records]
  );

  const summaryStats = useMemo(() => {
    const correctLines = formalRecords.filter((r) => r.isCorrect).length;
    const completedLines = formalRecords.length;
    // Group by trialNumber to count all-3-correct trials and per-trial average RT
    const byTrial = new Map<number, ExperimentTrialRecord[]>();
    formalRecords.forEach((r) => {
      const list = byTrial.get(r.trialNumber) ?? [];
      list.push(r);
      byTrial.set(r.trialNumber, list);
    });
    const completedTrialCount = byTrial.size;
    let allCorrectTrialCount = 0;
    const trialRts: number[] = [];
    byTrial.forEach((list) => {
      if (list.length === 3 && list.every((r) => r.isCorrect)) {
        allCorrectTrialCount += 1;
      }
      if (list[0]?.reactionTimeMs > 0) {
        trialRts.push(list[0].reactionTimeMs);
      }
    });
    const meanRt =
      trialRts.length > 0
        ? Math.round(trialRts.reduce((acc, v) => acc + v, 0) / trialRts.length)
        : 0;
    const acc =
      completedLines > 0 ? Math.round((correctLines / completedLines) * 1000) / 10 : 0;

    return {
      completedLines,
      correctLines,
      completedTrialCount,
      allCorrectTrialCount,
      accuracyPercent: acc,
      meanReactionTimeMs: meanRt,
    };
  }, [formalRecords]);

  // Save session once upon completion
  useEffect(() => {
    if (stage === 'completed' && !hasSavedSessionRef.current) {
      hasSavedSessionRef.current = true;
      const finalFormal = recordsRef.current.filter((r) => r.phase === 'formal');
      const correctLines = finalFormal.filter((r) => r.isCorrect).length;
      const trialRtMap = new Map<number, number>();
      finalFormal.forEach((r) => {
        if (!trialRtMap.has(r.trialNumber) && r.reactionTimeMs > 0) {
          trialRtMap.set(r.trialNumber, r.reactionTimeMs);
        }
      });
      const rts = Array.from(trialRtMap.values());
      const meanRt =
        rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
      const acc =
        finalFormal.length > 0
          ? Math.round((correctLines / finalFormal.length) * 1000) / 10
          : 0;
      const sessionId = `sjzz-4236-${Date.now()}`;
      setSavedSessionId(sessionId);
      if (onSaveRecord) {
        onSaveRecord({
          id: sessionId,
          moduleId: 'sjzz-4236',
          taskCode: '4236',
          taskName: '视觉追踪',
          completedAt: new Date().toISOString(),
          completedFormalTrials: finalFormal.length,
          totalFormalTrials: TOTAL_FORMAL_TARGETS,
          correctCount: correctLines,
          accuracyPercent: acc,
          meanReactionTimeMs: meanRt,
          endedByTimeout,
          records: recordsRef.current,
        });
      }
    }
  }, [stage, endedByTimeout, onSaveRecord]);

  const handleRestart = () => {
    clearPendingTimer();
    hasSavedSessionRef.current = false;
    setSavedSessionId(null);
    setRecords([]);
    setTrialIndex(0);
    setAssignments({});
    setIsPathHovered(false);
    setEndedByTimeout(false);
    setRemainingFormalMs(VISUAL_TRACKING_TIMING.formalTimeLimitMs);
    setRemainingPracticeMs(VISUAL_TRACKING_TIMING.practiceTimeLimitMs);
    setSubmitState('idle');
    setSubmitMessage('');
    setStage('practice_intro');
  };

  const handleSubmitToGateway = async () => {
    setSubmitState('sending');
    setSubmitMessage('');
    try {
      const answersMap: Record<string, number | string> = {};
      formalRecords.forEach((r, idx) => {
        answersMap[`trial_${r.trialNumber}_line_${idx % 3 + 1}`] = `${r.responseKey}:${r.reactionTimeMs}`;
      });
      const res = await submitAssessmentShell({
        moduleId: 'sjzz-4236',
        childAgeMonths: 60,
        answers: answersMap,
      });
      setSubmitState('sent');
      setSubmitMessage(res.message);
    } catch {
      setSubmitState('error');
      setSubmitMessage('后端网关暂未响应');
    }
  };

  const formatCountdown = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  // --- COMPLETED VIEW ---
  if (stage === 'completed') {
    return (
      <div className="min-h-screen bg-[#F7F8F6] text-[#1B241F] px-6 py-10">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E8E2]">
            <div className="space-y-1">
              <p className="font-mono text-xs text-[#66736B]">4236 / 36</p>
              <h1 className="font-display text-2xl font-semibold">视觉追踪</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {savedSessionId && onAnalyzeNow && (
                <button
                  type="button"
                  onClick={() => onAnalyzeNow(savedSessionId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>立即进行 AI 分析</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-white border border-[#DCE3DD] hover:bg-[#F2F5F1] rounded-lg cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重新测验</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
              >
                返回测评库
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl">
              <p className="text-xs text-[#66736B]">完成试次</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
                {summaryStats.completedTrialCount} / {TOTAL_FORMAL_TRIALS}
              </p>
            </div>
            <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl">
              <p className="text-xs text-[#66736B]">目标线正确</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#2E5B45]">
                {summaryStats.correctLines} / {summaryStats.completedLines}
              </p>
            </div>
            <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl">
              <p className="text-xs text-[#66736B]">正确率</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#2E5B45]">
                {summaryStats.accuracyPercent}%
              </p>
            </div>
            <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl">
              <p className="text-xs text-[#66736B]">单试次均值 RT</p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
                {summaryStats.meanReactionTimeMs} ms
              </p>
            </div>
          </div>

          <div className="p-5 bg-white border border-[#E4E8E2] rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#66736B]">
              <span>
                全对试次：<span className="font-mono text-[#1B241F] font-semibold">{summaryStats.allCorrectTrialCount}/{summaryStats.completedTrialCount}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{endedByTimeout ? '5 分钟倒计时自动收卷' : '全部试次已完成'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportTrialRecordsCsv('sjzz', 'lineDetail', records)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出 CSV</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  exportSessionJson('sjzz', {
                    taskCode: '4236',
                    taskName: '视觉追踪',
                    endedByTimeout,
                    summaryStats,
                    records,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出 JSON</span>
              </button>
              <button
                type="button"
                disabled={submitState === 'sending'}
                onClick={handleSubmitToGateway}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2E5B45] bg-[#2E5B45]/10 hover:bg-[#2E5B45]/15 rounded-lg cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitState === 'sending' ? '提交中...' : '同步至网关'}</span>
              </button>
            </div>
          </div>

          {submitMessage && (
            <div
              className={`px-4 py-3 rounded-xl text-xs flex items-center gap-2 ${
                submitState === 'sent'
                  ? 'bg-[#2E5B45]/10 text-[#2E5B45]'
                  : 'bg-[#FDF5F5] text-[#B43C3C]'
              }`}
            >
              {submitState === 'sent' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              <span>{submitMessage}</span>
            </div>
          )}

          <div className="bg-white border border-[#E4E8E2] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F2F5F1] text-[#5A665E] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">试次</th>
                    <th className="py-2.5 px-4 font-medium">阶段</th>
                    <th className="py-2.5 px-4 font-medium">详情</th>
                    <th className="py-2.5 px-4 font-medium">正确连线</th>
                    <th className="py-2.5 px-4 font-medium">实际作答</th>
                    <th className="py-2.5 px-4 font-medium">正误</th>
                    <th className="py-2.5 px-4 font-medium text-right">试次 RT (ms)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFE9] font-mono tabular-nums">
                  {records.map((r, i) => (
                    <tr key={`${r.phase}-${r.trialNumber}-${i}`} className="hover:bg-[#F7F8F6]">
                      <td className="py-2 px-4">{r.trialNumber}</td>
                      <td className="py-2 px-4 font-sans">
                        {r.phase === 'practice' ? '练习' : '正式'}
                      </td>
                      <td className="py-2 px-4 font-sans">{r.metaLabel}</td>
                      <td className="py-2 px-4">{r.correctKey}</td>
                      <td className="py-2 px-4">{r.responseKey}</td>
                      <td
                        className={`py-2 px-4 font-sans ${
                          r.isCorrect ? 'text-[#2E5B45]' : 'text-[#B43C3C]'
                        }`}
                      >
                        {r.isCorrect ? '正确' : '错误'}
                      </td>
                      <td className="py-2 px-4 text-right">{r.reactionTimeMs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- PRACTICE INTRO (WHITE BG IMAGE) ---
  if (stage === 'practice_intro') {
    return (
      <div
        className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center select-none cursor-pointer"
        onClick={handleStartPracticeReady}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            clearPendingTimer();
            onExit();
          }}
          className="absolute top-5 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#5A665E] hover:text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-full cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>退出</span>
        </button>

        <img
          src={VISUAL_TRACKING_ASSETS.practiceIntro}
          alt="视觉追踪指导语"
          className="max-w-full max-h-[85vh] object-contain"
        />

        <div className="absolute bottom-8 inset-x-0 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleStartPracticeReady();
            }}
            className="px-7 py-2.5 text-sm font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer"
          >
            点击继续（或按空格键）
          </button>
        </div>
      </div>
    );
  }

  // --- PRACTICE READY (BLACK BG sjzz-zb IMAGE) ---
  if (stage === 'practice_ready') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none cursor-pointer"
        onClick={handleStartPracticeTrials}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            clearPendingTimer();
            onExit();
          }}
          className="absolute top-5 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>退出</span>
        </button>

        <img
          src={VISUAL_TRACKING_ASSETS.readyScreen}
          alt="请按一下鼠标左键开始"
          className="max-w-full max-h-[85vh] object-contain"
        />

        <p className="absolute bottom-8 text-xs text-white/60 tracking-wide">
          练习阶段 · 共 2 题（有反馈）· 点击屏幕或左键开始
        </p>
      </div>
    );
  }

  // --- FORMAL INTRO (BLACK BG READY SCREEN) ---
  if (stage === 'formal_intro') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center select-none cursor-pointer px-6"
        onClick={handleStartFormalTrials}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            clearPendingTimer();
            onExit();
          }}
          className="absolute top-5 right-6 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>退出</span>
        </button>

        <div className="text-center space-y-6 max-w-xl">
          <p className="font-mono text-xs tracking-[0.2em] text-white/50 uppercase">
            FORMAL SESSION · 36
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-white tracking-wide">
            请按一下鼠标左键开始正式测验…
          </h2>
          <p className="text-sm text-white/70 leading-relaxed">
            正式阶段共 20 个试次，无即时反馈，总时长限时 5 分钟。<br />
            追踪线条时请只用目光，鼠标移入路径区时画面将自动隐藏。
          </p>
        </div>
      </div>
    );
  }

  // --- BLANK INTERVAL (1000ms) ---
  if (stage === 'practice_blank' || stage === 'formal_blank') {
    return <div className="fixed inset-0 z-50 bg-black" aria-label="试次间隔" />;
  }

  // --- PRACTICE FEEDBACK (1000ms) ---
  if (stage === 'practice_feedback') {
    const feedbackSrc = VISUAL_TRACKING_ASSETS.feedbackByCount[lastPracticeCorrectCount];
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center select-none">
        <img
          src={feedbackSrc}
          alt={`做对${lastPracticeCorrectCount}个`}
          className="max-w-full max-h-[85vh] object-contain"
        />
      </div>
    );
  }

  // --- STIMULUS SCREEN (PRACTICE OR FORMAL) ---
  if (!currentTrial) return null;

  const isPractice = stage === 'practice_stim';
  const rows = Array.from({ length: currentTrial.rowCount }, (_, i) => i + 1);
  const accentBg = currentTrial.highlightColor === 'red' ? '#9E2A2B' : '#1B241F';
  const accentBorder = currentTrial.highlightColor === 'red' ? '#7E2122' : '#111613';
  const dotSpan = currentTrial.dotBottomPct - currentTrial.dotTopPct;
  const rowCenterPct = (rowIndex: number) => {
    if (currentTrial.rowCount <= 1) return 50;
    return currentTrial.dotTopPct + (rowIndex / (currentTrial.rowCount - 1)) * dotSpan;
  };
  const cellHeightPct = dotSpan / Math.max(1, currentTrial.rowCount - 1);

  return (
    <div className="fixed inset-0 z-50 bg-[#F7F8F6] text-[#1B241F] flex flex-col select-none overflow-y-auto">
      {/* Subtle top bar */}
      <div className="w-full max-w-[1040px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#5A665E]">
          <span className="font-sans font-medium text-[#1B241F]">
            {isPractice ? '练习阶段' : '正式测验'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {trialIndex + 1} /{' '}
            {isPractice ? VISUAL_TRACKING_PRACTICE_TRIALS.length : TOTAL_FORMAL_TRIALS}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentTrial.rowCount} 行</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-xs inline-block"
              style={{ backgroundColor: accentBg }}
            />
            <span>{currentTrial.highlightColor === 'red' ? '红格' : '黑格'}</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-[#5A665E]">
            剩余 {formatCountdown(isPractice ? remainingPracticeMs : remainingFormalMs)}
          </span>
          <button
            type="button"
            onClick={() => {
              clearPendingTimer();
              onExit();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#5A665E] hover:text-[#1B241F] hover:bg-[#E4E8E2] rounded-md cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>退出</span>
          </button>
        </div>
      </div>

      {/* Main Centered Visual Tracking Board */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-6">
        <div className="bg-white border-2 border-[#1B241F] flex items-stretch shadow-xs max-w-full overflow-x-auto">
          {/* LEFT COLUMN: Ascending numbers 1..N with 3 highlighted cells */}
          <div
            className="relative w-16 sm:w-20 border-r-2 border-[#1B241F] shrink-0 bg-white"
            aria-label="左侧起点数字"
          >
            {rows.map((num, idx) => {
              const isHighlighted = currentTrial.highlights.includes(num);
              const centerPct = rowCenterPct(idx);
              return (
                <div
                  key={num}
                  className="absolute inset-x-0 flex items-center justify-center font-mono font-semibold tabular-nums transition-colors"
                  style={{
                    top: `${centerPct}%`,
                    height: `${cellHeightPct}%`,
                    transform: 'translateY(-50%)',
                    backgroundColor: isHighlighted ? accentBg : '#FFFFFF',
                    color: isHighlighted ? '#FFFFFF' : '#1B241F',
                    borderTop: idx > 0 ? '1px solid #C8CFC9' : undefined,
                    fontSize: currentTrial.rowCount === 12 ? '16px' : '20px',
                  }}
                >
                  {num}
                </div>
              );
            })}
          </div>

          {/* CENTER PATH AREA: Hover hides image completely */}
          <div
            className="relative shrink-0 bg-white cursor-crosshair"
            style={{
              width: 'min(54vh, 470px, 56vw)',
              height: 'min(54vh, 470px, 56vw)',
            }}
            onMouseEnter={() => {
              hoverHideCountRef.current += 1;
              setIsPathHovered(true);
            }}
            onMouseLeave={() => setIsPathHovered(false)}
            aria-label="视觉追踪路径区"
          >
            <img
              src={currentTrial.imagePath}
              alt={`${currentTrial.imageName} 路径图`}
              draggable={false}
              className={`w-full h-full object-fill pointer-events-none select-none ${
                isPathHovered ? 'invisible' : 'visible'
              }`}
            />
          </div>

          {/* RIGHT COLUMN: Endpoint radio option rows */}
          <div
            className="relative w-44 sm:w-52 border-l-2 border-[#1B241F] shrink-0 bg-white px-2"
            aria-label="右侧终点选择区"
          >
            {rows.map((rightRow, idx) => {
              const centerPct = rowCenterPct(idx);
              return (
                <div
                  key={rightRow}
                  className="absolute inset-x-2 flex items-center justify-between gap-1"
                  style={{
                    top: `${centerPct}%`,
                    height: `${cellHeightPct}%`,
                    transform: 'translateY(-50%)',
                    borderTop: idx > 0 ? '1px dashed #E6EAE4' : undefined,
                  }}
                >
                  {currentTrial.highlights.map((startNum) => {
                    const isSelected = assignments[startNum] === rightRow;
                    const isAssignedElsewhere =
                      assignments[startNum] !== undefined && assignments[startNum] !== rightRow;
                    return (
                      <button
                        key={startNum}
                        type="button"
                        onClick={() => handleSelectOption(startNum, rightRow)}
                        aria-pressed={isSelected}
                        aria-label={`第 ${rightRow} 行对应起点 ${startNum}`}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-mono tabular-nums cursor-pointer transition-colors ${
                          currentTrial.rowCount === 12 ? 'text-xs' : 'text-sm'
                        } ${
                          isSelected
                            ? 'text-white font-semibold'
                            : isAssignedElsewhere
                            ? 'text-[#A0ACA3] hover:text-[#1B241F] hover:bg-[#F2F5F1]'
                            : 'text-[#1B241F] hover:bg-[#F2F5F1]'
                        }`}
                        style={
                          isSelected
                            ? { backgroundColor: accentBg, borderColor: accentBorder }
                            : undefined
                        }
                      >
                        <span
                          className={`inline-block rounded-full border shrink-0 ${
                            currentTrial.rowCount === 12 ? 'w-2.5 h-2.5' : 'w-3 h-3'
                          } ${isSelected ? 'bg-white border-white' : 'border-[#66736B]'}`}
                        />
                        <span>{startNum}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Confirm Bar */}
        <div className="mt-5 flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono tabular-nums text-[#5A665E]">
              已选 {assignedCount} / 3
            </span>
            <button
              type="button"
              disabled={assignedCount < 3}
              onClick={handleConfirmTrial}
              className="px-10 py-2.5 text-sm font-medium text-white bg-[#1B241F] hover:bg-[#2E5B45] disabled:bg-[#C6CDC8] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              确定
            </button>
          </div>
          <p className="text-[11px] h-4 text-[#9E2A2B]">
            {isPathHovered ? '鼠标已进入路径区，画面已自动隐藏；移开后恢复显示' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
