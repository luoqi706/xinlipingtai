import { Check, Download, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { submitAssessmentShell } from '../services/apiClient';
import { ExperimentTrialRecord, SessionRecordSummary } from '../types';

export interface StimulusTrialConfig {
  trialNumber: number;
  phase: 'practice' | 'formal';
  imageName: string;
  imagePath: string;
  correctKey: 'Q' | 'P';
  metaLabel: string;
  hasFeedback: boolean;
}

export interface StimulusExperimentConfig {
  moduleId: string;
  taskCode: string;
  taskName: string;
  filePrefix: string;
  metaColumnLabel: string;
  leftAriaLabel: string;
  rightAriaLabel: string;
  timeLimitLabel: string;
  startKeys?: Array<'Space' | 'Q' | 'P'>;
  practiceIntroTheme?: 'dark' | 'light';
  practiceIntroText?: string;
  formalIntroText?: string;
  shuffleFormal?: boolean;
  rtMode?: 'all-valid' | 'correct-only';
  assets: {
    practiceIntro?: string;
    formalIntro?: string;
    feedbackRight?: string;
    feedbackWrong?: string;
  };
  timing: {
    blankIntervalMs: number;
    feedbackDurationMs: number;
    maxTrialResponseMs: number;
    formalTimeLimitMs: number;
  };
  practiceTrials: StimulusTrialConfig[];
  formalTrials: StimulusTrialConfig[];
}

function shuffleTrials(list: StimulusTrialConfig[]): StimulusTrialConfig[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface StimulusExperimentRunnerProps {
  config: StimulusExperimentConfig;
  onSaveRecord?: (summary: SessionRecordSummary) => void;
  onAnalyzeNow?: (sessionId: string) => void;
  onExit: () => void;
}

type RunnerStage =
  | 'practice_intro'
  | 'practice_blank'
  | 'practice_stim'
  | 'practice_feedback'
  | 'formal_intro'
  | 'formal_blank'
  | 'formal_stim'
  | 'completed';

export function exportTrialRecordsCsv(
  filePrefix: string,
  metaLabelHeader: string,
  records: ExperimentTrialRecord[]
) {
  const header = `trialNumber,phase,imageName,${metaLabelHeader},correctKey,responseKey,isCorrect,reactionTimeMs,timestamp`;
  const rows = records.map(
    (r) =>
      `${r.trialNumber},${r.phase},${r.imageName},"${r.metaLabel.replace(/"/g, '""')}",${r.correctKey},${r.responseKey},${r.isCorrect ? 1 : 0},${r.reactionTimeMs},${r.timestamp}`
  );
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filePrefix}-records-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportSessionJson(filePrefix: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filePrefix}-records-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function StimulusExperimentRunner({
  config,
  onSaveRecord,
  onAnalyzeNow,
  onExit,
}: StimulusExperimentRunnerProps) {
  const { assets, timing, practiceTrials } = config;
  const startKeys = useMemo(() => config.startKeys ?? ['Space'], [config.startKeys]);

  const [activeFormalTrials, setActiveFormalTrials] = useState<StimulusTrialConfig[]>(() =>
    config.shuffleFormal ? shuffleTrials(config.formalTrials) : config.formalTrials
  );
  const [stage, setStage] = useState<RunnerStage>('practice_intro');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [lastPracticeCorrect, setLastPracticeCorrect] = useState<boolean>(false);
  const [records, setRecords] = useState<ExperimentTrialRecord[]>([]);
  const [remainingFormalMs, setRemainingFormalMs] = useState<number>(timing.formalTimeLimitMs);
  const [endedByTimeout, setEndedByTimeout] = useState<boolean>(false);
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState<string>('');

  const stimStartRef = useRef<number>(0);
  const formalDeadlineRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const trialTimeoutRef = useRef<number | null>(null);
  const answeredRef = useRef<boolean>(false);
  const savedSessionRef = useRef<boolean>(false);
  const savedSessionIdRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (trialTimeoutRef.current !== null) {
      window.clearTimeout(trialTimeoutRef.current);
      trialTimeoutRef.current = null;
    }
  }, []);

  // Preload intro, feedback, practice, and first formal stimuli
  useEffect(() => {
    const preloadUrls = [
      assets.practiceIntro,
      assets.formalIntro,
      assets.feedbackRight,
      assets.feedbackWrong,
      ...practiceTrials.map((t) => t.imagePath),
      ...activeFormalTrials.slice(0, 6).map((t) => t.imagePath),
    ].filter((u): u is string => Boolean(u));
    preloadUrls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [assets, practiceTrials, activeFormalTrials]);

  useEffect(() => {
    if (stage === 'formal_blank' || stage === 'formal_stim') {
      activeFormalTrials.slice(trialIndex, trialIndex + 5).forEach((t) => {
        const img = new Image();
        img.src = t.imagePath;
      });
    }
  }, [stage, trialIndex, activeFormalTrials]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const currentTrial: StimulusTrialConfig | null = useMemo(() => {
    if (stage === 'practice_stim') return practiceTrials[trialIndex] ?? null;
    if (stage === 'formal_stim') return activeFormalTrials[trialIndex] ?? null;
    return null;
  }, [stage, trialIndex, practiceTrials, activeFormalTrials]);

  const finishExperiment = useCallback(
    (timeoutTriggered: boolean) => {
      clearTimers();
      setEndedByTimeout(timeoutTriggered);
      formalDeadlineRef.current = null;
      setStage('completed');
    },
    [clearTimers]
  );

  // Global formal countdown
  useEffect(() => {
    if (
      (stage !== 'formal_blank' && stage !== 'formal_stim') ||
      formalDeadlineRef.current === null
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const deadline = formalDeadlineRef.current;
      if (deadline === null) return;
      const left = Math.max(0, deadline - Date.now());
      setRemainingFormalMs(left);
      if (left <= 0) {
        window.clearInterval(intervalId);
        finishExperiment(true);
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [stage, finishExperiment]);

  const recordResponse = useCallback(
    (responseKey: 'Q' | 'P' | 'TIMEOUT') => {
      if (answeredRef.current) return;
      if (stage !== 'practice_stim' && stage !== 'formal_stim') return;

      const trial =
        stage === 'practice_stim' ? practiceTrials[trialIndex] : activeFormalTrials[trialIndex];
      if (!trial) return;

      answeredRef.current = true;
      clearTimers();

      const rt = Math.round(
        responseKey === 'TIMEOUT'
          ? timing.maxTrialResponseMs
          : Math.max(0, performance.now() - stimStartRef.current)
      );
      const isCorrect = responseKey === trial.correctKey;

      const entry: ExperimentTrialRecord = {
        trialNumber: trial.trialNumber,
        phase: trial.phase,
        imageName: trial.imageName,
        metaLabel: trial.metaLabel,
        correctKey: trial.correctKey,
        responseKey,
        isCorrect,
        reactionTimeMs: rt,
        timestamp: new Date().toISOString(),
      };

      setRecords((prev) => [...prev, entry]);

      if (stage === 'practice_stim') {
        setLastPracticeCorrect(isCorrect);
        setStage('practice_feedback');
        transitionTimerRef.current = window.setTimeout(() => {
          if (trialIndex + 1 < practiceTrials.length) {
            setTrialIndex(trialIndex + 1);
            setStage('practice_blank');
            transitionTimerRef.current = window.setTimeout(() => {
              answeredRef.current = false;
              setStage('practice_stim');
            }, timing.blankIntervalMs);
          } else {
            setTrialIndex(0);
            setStage('formal_intro');
          }
        }, timing.feedbackDurationMs);
      } else {
        if (formalDeadlineRef.current !== null && Date.now() >= formalDeadlineRef.current) {
          finishExperiment(true);
          return;
        }
        if (trialIndex + 1 < activeFormalTrials.length) {
          setTrialIndex(trialIndex + 1);
          setStage('formal_blank');
          transitionTimerRef.current = window.setTimeout(() => {
            if (formalDeadlineRef.current !== null && Date.now() >= formalDeadlineRef.current) {
              finishExperiment(true);
              return;
            }
            answeredRef.current = false;
            setStage('formal_stim');
          }, timing.blankIntervalMs);
        } else {
          finishExperiment(false);
        }
      }
    },
    [stage, trialIndex, practiceTrials, activeFormalTrials, timing, clearTimers, finishExperiment]
  );

  // Per-trial max response timer
  useEffect(() => {
    if (stage !== 'practice_stim' && stage !== 'formal_stim') return;

    answeredRef.current = false;
    stimStartRef.current = performance.now();

    trialTimeoutRef.current = window.setTimeout(() => {
      recordResponse('TIMEOUT');
    }, timing.maxTrialResponseMs);

    return () => {
      if (trialTimeoutRef.current !== null) {
        window.clearTimeout(trialTimeoutRef.current);
        trialTimeoutRef.current = null;
      }
    };
  }, [stage, trialIndex, timing.maxTrialResponseMs, recordResponse]);

  const startPractice = useCallback(() => {
    clearTimers();
    setTrialIndex(0);
    setStage('practice_blank');
    transitionTimerRef.current = window.setTimeout(() => {
      answeredRef.current = false;
      setStage('practice_stim');
    }, timing.blankIntervalMs);
  }, [clearTimers, timing.blankIntervalMs]);

  const startFormal = useCallback(() => {
    clearTimers();
    setTrialIndex(0);
    setEndedByTimeout(false);
    setRemainingFormalMs(timing.formalTimeLimitMs);
    formalDeadlineRef.current = Date.now() + timing.formalTimeLimitMs;
    setStage('formal_blank');
    transitionTimerRef.current = window.setTimeout(() => {
      answeredRef.current = false;
      setStage('formal_stim');
    }, timing.blankIntervalMs);
  }, [clearTimers, timing.formalTimeLimitMs, timing.blankIntervalMs]);

  const handleRestart = () => {
    clearTimers();
    formalDeadlineRef.current = null;
    savedSessionRef.current = false;
    savedSessionIdRef.current = null;
    setActiveFormalTrials(
      config.shuffleFormal ? shuffleTrials(config.formalTrials) : config.formalTrials
    );
    setRecords([]);
    setTrialIndex(0);
    setRemainingFormalMs(timing.formalTimeLimitMs);
    setEndedByTimeout(false);
    setSubmitState('idle');
    setSubmitMessage('');
    setStage('practice_intro');
  };

  // Keyboard listener: configured startKeys to start, Q / P to answer, Escape to exit
  useEffect(() => {
    const isStartKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && startKeys.includes('Space')) return true;
      const upper = e.key.toUpperCase();
      if (upper === 'Q' && startKeys.includes('Q')) return true;
      if (upper === 'P' && startKeys.includes('P')) return true;
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (e.code === 'Escape') {
        onExit();
        return;
      }

      if (stage === 'practice_intro' && isStartKey(e)) {
        e.preventDefault();
        startPractice();
        return;
      }

      if (stage === 'formal_intro' && isStartKey(e)) {
        e.preventDefault();
        startFormal();
        return;
      }

      if (stage === 'practice_stim' || stage === 'formal_stim') {
        const key = e.key.toUpperCase();
        if (key === 'Q' || key === 'P') {
          e.preventDefault();
          recordResponse(key);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, startKeys, startPractice, startFormal, recordResponse, onExit]);

  const formalRecords = useMemo(() => records.filter((r) => r.phase === 'formal'), [records]);
  const formalCorrectCount = formalRecords.filter((r) => r.isCorrect).length;
  const formalAccuracy =
    formalRecords.length > 0
      ? Math.round((formalCorrectCount / formalRecords.length) * 1000) / 10
      : 0;
  const avgRtMs = useMemo(() => {
    const pool =
      config.rtMode === 'correct-only'
        ? formalRecords.filter((r) => r.isCorrect && r.responseKey !== 'TIMEOUT')
        : formalRecords.filter((r) => r.responseKey !== 'TIMEOUT');
    if (pool.length === 0) return 0;
    const sum = pool.reduce((acc, r) => acc + r.reactionTimeMs, 0);
    return Math.round(sum / pool.length);
  }, [formalRecords, config.rtMode]);

  // Persist completed session record once
  useEffect(() => {
    if (stage !== 'completed' || savedSessionRef.current || !onSaveRecord) return;
    savedSessionRef.current = true;
    const sessionId = `${config.filePrefix}-${Date.now()}`;
    savedSessionIdRef.current = sessionId;
    onSaveRecord({
      id: sessionId,
      moduleId: config.moduleId,
      taskCode: config.taskCode,
      taskName: config.taskName,
      completedAt: new Date().toISOString(),
      completedFormalTrials: formalRecords.length,
      totalFormalTrials: activeFormalTrials.length,
      correctCount: formalCorrectCount,
      accuracyPercent: formalAccuracy,
      meanReactionTimeMs: avgRtMs,
      endedByTimeout,
      records,
    });
  }, [
    stage,
    onSaveRecord,
    config,
    formalRecords.length,
    activeFormalTrials.length,
    formalCorrectCount,
    formalAccuracy,
    avgRtMs,
    endedByTimeout,
    records,
  ]);

  const formatClock = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleExportCsv = () => {
    exportTrialRecordsCsv(config.filePrefix, 'detail', records);
  };

  const handleExportJson = () => {
    exportSessionJson(config.filePrefix, {
      taskId: config.taskCode,
      taskName: config.taskName,
      completedTrials: formalRecords.length,
      totalFormalTrials: activeFormalTrials.length,
      endedByTimeout,
      correctCount: formalCorrectCount,
      accuracyPercent: formalAccuracy,
      meanReactionTimeMs: avgRtMs,
      rtMode: config.rtMode ?? 'all-valid',
      records,
    });
  };

  const handleSubmitGateway = async () => {
    setSubmitState('sending');
    setSubmitMessage('');
    try {
      const answersMap: Record<string, string | number> = {};
      formalRecords.forEach((r) => {
        answersMap[`trial_${r.trialNumber}`] = `${r.responseKey}:${r.reactionTimeMs}`;
      });
      const res = await submitAssessmentShell({
        moduleId: config.moduleId,
        childAgeMonths: 0,
        answers: answersMap,
      });
      setSubmitState('sent');
      setSubmitMessage(res.message || '已提交至后端网关');
    } catch {
      setSubmitState('error');
      setSubmitMessage('提交失败');
    }
  };

  if (stage === 'completed') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F7F8F6] text-[#1B241F] flex flex-col">
        <div className="h-14 px-6 border-b border-[#E4E8E2] flex items-center justify-between">
          <span className="font-display text-sm font-semibold tracking-tight">
            {config.taskName} · 原始记录
          </span>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>返回</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-10">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-6 border-b border-[#E4E8E2]">
              <div>
                <p className="text-xs text-[#5A665E]">正式完成</p>
                <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                  {formalRecords.length} / {activeFormalTrials.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A665E]">正确题数</p>
                <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                  {formalCorrectCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A665E]">正确率</p>
                <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                  {formalAccuracy}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A665E]">
                  {config.rtMode === 'correct-only' ? '正确平均反应时' : '平均反应时'}
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums mt-1">
                  {avgRtMs} ms
                </p>
              </div>
            </div>

            {endedByTimeout && (
              <p className="text-xs text-[#9A5B25]">已达到 {config.timeLimitLabel} 正式限时</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {onAnalyzeNow && (
                <button
                  type="button"
                  onClick={() => {
                    if (savedSessionIdRef.current) {
                      onAnalyzeNow(savedSessionIdRef.current);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>生成 AI 分析</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1B241F] bg-white border border-[#D4DCD6] hover:border-[#2E5B45] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出 CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1B241F] bg-white border border-[#D4DCD6] hover:border-[#2E5B45] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出 JSON</span>
              </button>
              <button
                type="button"
                disabled={submitState === 'sending' || submitState === 'sent'}
                onClick={handleSubmitGateway}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#2E5B45] bg-[#ECEFE9] hover:bg-[#E1E6DE] rounded-lg cursor-pointer disabled:opacity-60"
              >
                {submitState === 'sent' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>已送达网关</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitState === 'sending' ? '提交中' : '提交至 API 网关'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重测</span>
              </button>
            </div>

            {submitMessage && <p className="text-xs text-[#5A665E]">{submitMessage}</p>}

            <div className="bg-white border border-[#E4E8E2] rounded-xl overflow-hidden">
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F2F5F1] text-[#5A665E] sticky top-0">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">试次</th>
                      <th className="py-2.5 px-4 font-medium">阶段</th>
                      <th className="py-2.5 px-4 font-medium">{config.metaColumnLabel}</th>
                      <th className="py-2.5 px-4 font-medium">正确键</th>
                      <th className="py-2.5 px-4 font-medium">作答</th>
                      <th className="py-2.5 px-4 font-medium">正误</th>
                      <th className="py-2.5 px-4 font-medium text-right">RT (ms)</th>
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
      </div>
    );
  }

  const useLightIntro = stage === 'practice_intro' && config.practiceIntroTheme === 'light';
  const startHintLabel = `${startKeys.map((k) => k.toUpperCase()).join(' / ')} / CLICK`;

  return (
    <div
      className={`fixed inset-0 z-50 select-none flex flex-col ${
        useLightIntro ? 'bg-white text-[#1B241F]' : 'bg-black text-white'
      }`}
    >
      <div
        className={`h-12 px-5 flex items-center justify-between text-xs font-mono tabular-nums ${
          useLightIntro ? 'text-[#5A665E]' : 'text-white/55'
        }`}
      >
        <div className="flex items-center gap-3">
          {stage.startsWith('practice') ? (
            <span className="font-sans">
              练习 {Math.min(trialIndex + 1, practiceTrials.length)} / {practiceTrials.length}
            </span>
          ) : (
            <>
              <span className="font-sans">
                正式 {Math.min(trialIndex + 1, activeFormalTrials.length)} / {activeFormalTrials.length}
              </span>
              {(stage === 'formal_blank' || stage === 'formal_stim') && (
                <span>{formatClock(remainingFormalMs)}</span>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onExit}
          aria-label="退出测验"
          className={`inline-flex items-center gap-1 px-2.5 py-1 transition-colors cursor-pointer ${
            useLightIntro
              ? 'text-[#5A665E] hover:text-[#1B241F]'
              : 'text-white/55 hover:text-white'
          }`}
        >
          <X className="w-4 h-4" />
          <span className="font-sans">退出</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center relative overflow-hidden">
        {stage === 'practice_intro' && (
          <button
            type="button"
            onClick={startPractice}
            aria-label="开始练习"
            className="w-full h-full flex items-center justify-center cursor-pointer focus:outline-none p-6"
          >
            {assets.practiceIntro ? (
              <img
                src={assets.practiceIntro}
                alt="练习阶段指导语"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="max-w-xl text-center space-y-6 px-6">
                <p
                  className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight ${
                    useLightIntro ? 'text-[#1B241F]' : 'text-white'
                  }`}
                >
                  {config.taskName}
                </p>
                <p
                  className={`text-base sm:text-lg leading-relaxed ${
                    useLightIntro ? 'text-[#4A564F]' : 'text-white/80'
                  }`}
                >
                  {config.practiceIntroText ||
                    `即将进入练习阶段（共 ${practiceTrials.length} 题，含反馈），请按按键或点击开始。`}
                </p>
                <span
                  className={`inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium rounded-full ${
                    useLightIntro ? 'bg-[#2E5B45] text-white' : 'bg-white text-black'
                  }`}
                >
                  开始练习
                </span>
              </div>
            )}
          </button>
        )}

        {stage === 'formal_intro' && (
          <button
            type="button"
            onClick={startFormal}
            aria-label="开始正式测验"
            className="w-full h-full flex items-center justify-center cursor-pointer focus:outline-none p-6"
          >
            {assets.formalIntro ? (
              <img
                src={assets.formalIntro}
                alt="正式测验指导语"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="max-w-xl text-center space-y-6 px-6">
                <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  正式测验
                </p>
                <p className="text-base sm:text-lg text-white/80 leading-relaxed">
                  {config.formalIntroText ||
                    `即将进入正式测验（无反馈，限时 ${config.timeLimitLabel}），按空格或点击开始。`}
                </p>
                <span className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium bg-white text-black rounded-full">
                  开始正式测验
                </span>
              </div>
            )}
          </button>
        )}

        {(stage === 'practice_blank' || stage === 'formal_blank') && (
          <div className="w-full h-full bg-black" aria-hidden="true" />
        )}

        {(stage === 'practice_stim' || stage === 'formal_stim') && currentTrial && (
          <>
            <img
              key={currentTrial.imagePath}
              src={currentTrial.imagePath}
              alt={`试次 ${currentTrial.trialNumber}`}
              onLoad={() => {
                stimStartRef.current = performance.now();
              }}
              className="max-w-full max-h-full object-contain pointer-events-none"
            />
            <button
              type="button"
              aria-label={config.leftAriaLabel}
              onClick={() => recordResponse('Q')}
              className="absolute inset-y-0 left-0 w-1/2 cursor-pointer focus:outline-none"
            />
            <button
              type="button"
              aria-label={config.rightAriaLabel}
              onClick={() => recordResponse('P')}
              className="absolute inset-y-0 right-0 w-1/2 cursor-pointer focus:outline-none"
            />
          </>
        )}

        {stage === 'practice_feedback' && (
          assets.feedbackRight && assets.feedbackWrong ? (
            <img
              src={lastPracticeCorrect ? assets.feedbackRight : assets.feedbackWrong}
              alt={lastPracticeCorrect ? '正确' : '错误'}
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <span
              className={`font-display text-5xl font-semibold tracking-wider ${
                lastPracticeCorrect ? 'text-[#4ADE80]' : 'text-[#F87171]'
              }`}
            >
              {lastPracticeCorrect ? '正确' : '错误'}
            </span>
          )
        )}
      </div>

      <div
        className={`h-10 px-5 flex items-center justify-center gap-8 text-[11px] font-mono ${
          useLightIntro ? 'text-[#8B968F]' : 'text-white/35'
        }`}
      >
        {stage === 'practice_intro' || stage === 'formal_intro' ? (
          <span>{startHintLabel}</span>
        ) : stage === 'practice_stim' || stage === 'formal_stim' ? (
          <>
            <span>Q</span>
            <span>P</span>
          </>
        ) : null}
      </div>
    </div>
  );
}
