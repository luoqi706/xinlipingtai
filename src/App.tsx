/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import editorialBlocksImg from './assets/images/editorial_child_blocks_1797602613076.jpg';
import editorialParentImg from './assets/images/editorial_parent_reading_1797602613316.jpg';
import heroSunlightImg from './assets/images/hero_montessori_sunlight_1797602617308.jpg';
import { AdminPasswordModal } from './components/AdminPasswordModal';
import { AssessmentShellModal } from './components/AssessmentShellModal';
import { CognitiveDimensionsView } from './components/CognitiveDimensionsView';
import { DeveloperWorkbench } from './components/DeveloperWorkbench';
import { RecordsView } from './components/RecordsView';
import { SiteHeader } from './components/SiteHeader';
import { StimulusExperimentRunner } from './components/StimulusExperimentRunner';
import { VisualTrackingRunner } from './components/VisualTrackingRunner';
import {
  DOT_COMPARISON_CONFIG,
  MENTAL_ROTATION_CONFIG,
  MORPHEME_AWARENESS_CONFIG,
  NUMBER_SEQUENCE_CONFIG,
  SIMPLE_CALCULATION_CONFIG,
  VISUAL_SEARCH_CONFIG,
  WORD_DISCRIMINATION_CONFIG,
  WORD_RHYME_CONFIG,
} from './data/experimentConfigs';
import { AGE_FILTER_TABS, INITIAL_ASSESSMENT_MODULES } from './data/frameworkCatalog';
import {
  AgeBandId,
  AiAnalysisResult,
  AssessmentModule,
  ChildProfile,
  SessionRecordSummary,
  SitePage,
  WorkspaceView,
} from './types';

const MODULES_STORAGE_KEY = 'chuuhe_assessment_modules_v7';
const RECORDS_STORAGE_KEY = 'chuuhe_session_records_v1';
const AI_ANALYSES_STORAGE_KEY = 'chuuhe_ai_analyses_v1';
const PROFILE_STORAGE_KEY = 'chuuhe_local_profile_v1';
const CHILD_PROFILE_STORAGE_KEY = 'chuuhe_child_profile_v1';

const EMPTY_CHILD_PROFILE: ChildProfile = {
  name: '',
  ageYears: '',
  ageMonths: '',
  gender: '未填写',
  grade: '',
  notes: '',
  updatedAt: '',
};

const VALID_PAGES: SitePage[] = ['home', 'catalog', 'dimensions', 'records'];

function getInitialPageFromHash(): SitePage {
  const hash = window.location.hash.replace('#', '') as SitePage;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function mergeSystemModules(saved: AssessmentModule[]): AssessmentModule[] {
  const existingIds = new Set(saved.map((m) => m.id));
  const missingSystem = INITIAL_ASSESSMENT_MODULES.filter((sys) => !existingIds.has(sys.id));
  return [...missingSystem, ...saved];
}

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('frontstage');
  const [activePage, setActivePage] = useState<SitePage>(() => getInitialPageFromHash());
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [developerInitialTab, setDeveloperInitialTab] = useState<'authoring' | 'api' | 'contract'>(
    'authoring'
  );
  const [openNewModuleForm, setOpenNewModuleForm] = useState(false);

  const [selectedAgeBand, setSelectedAgeBand] = useState<AgeBandId>('all');
  const [activeExperiment, setActiveExperiment] = useState<
    | 'dot-comparison'
    | 'mental-rotation'
    | 'number-sequence'
    | 'morpheme-awareness'
    | 'word-rhyme'
    | 'word-discrimination'
    | 'visual-tracking'
    | 'visual-search'
    | 'simple-calculation'
    | null
  >(null);
  const [activeShellModule, setActiveShellModule] = useState<AssessmentModule | null>(null);
  const [pendingAnalyzeSessionId, setPendingAnalyzeSessionId] = useState<string | null>(null);

  const [profileId] = useState<string>(() => {
    try {
      return localStorage.getItem(PROFILE_STORAGE_KEY) || '默认账号';
    } catch {
      return '默认账号';
    }
  });

  const [childProfile, setChildProfile] = useState<ChildProfile>(() => {
    try {
      const saved = localStorage.getItem(CHILD_PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ChildProfile>;
        if (parsed && typeof parsed === 'object') {
          return { ...EMPTY_CHILD_PROFILE, ...parsed };
        }
      }
    } catch {
      // Fallback to empty
    }
    return EMPTY_CHILD_PROFILE;
  });

  const [modules, setModules] = useState<AssessmentModule[]>(() => {
    try {
      const saved =
        localStorage.getItem(MODULES_STORAGE_KEY) ||
        localStorage.getItem('chuuhe_assessment_modules_v6') ||
        localStorage.getItem('chuuhe_assessment_modules_v5') ||
        localStorage.getItem('chuuhe_assessment_modules_v4') ||
        localStorage.getItem('chuuhe_assessment_modules_v3') ||
        localStorage.getItem('chuuhe_assessment_modules_v2');
      if (saved) {
        const parsed = JSON.parse(saved) as AssessmentModule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeSystemModules(parsed);
        }
      }
    } catch {
      // Fallback to default
    }
    return INITIAL_ASSESSMENT_MODULES;
  });

  const [sessions, setSessions] = useState<SessionRecordSummary[]>(() => {
    try {
      const saved = localStorage.getItem(RECORDS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SessionRecordSummary[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });

  const [aiAnalyses, setAiAnalyses] = useState<AiAnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(AI_ANALYSES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AiAnalysisResult[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to empty
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(MODULES_STORAGE_KEY, JSON.stringify(modules));
    } catch {
      // Ignore quota errors
    }
  }, [modules]);

  useEffect(() => {
    try {
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore quota errors
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(AI_ANALYSES_STORAGE_KEY, JSON.stringify(aiAnalyses));
    } catch {
      // Ignore quota errors
    }
  }, [aiAnalyses]);

  useEffect(() => {
    try {
      localStorage.setItem(CHILD_PROFILE_STORAGE_KEY, JSON.stringify(childProfile));
    } catch {
      // Ignore quota errors
    }
  }, [childProfile]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPage = (page: SitePage) => {
    setActiveView('frontstage');
    setActivePage(page);
    window.history.replaceState(null, '', `#${page}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishedModules = useMemo(
    () => modules.filter((m) => m.publishedToParents),
    [modules]
  );

  const filteredModules = useMemo(() => {
    return publishedModules.filter((m) => {
      return selectedAgeBand === 'all' || m.ageBand === selectedAgeBand;
    });
  }, [publishedModules, selectedAgeBand]);

  const handleOpenModule = (mod: AssessmentModule) => {
    if (mod.runnerType === 'dot-comparison' || mod.id === 'dzbj-4250') {
      setActiveExperiment('dot-comparison');
      return;
    }
    if (mod.runnerType === 'mental-rotation' || mod.id === 'swxlxz-4205') {
      setActiveExperiment('mental-rotation');
      return;
    }
    if (mod.runnerType === 'number-sequence' || mod.id === 'szxltl-4223') {
      setActiveExperiment('number-sequence');
      return;
    }
    if (mod.runnerType === 'morpheme-awareness' || mod.id === 'ysys-12777') {
      setActiveExperiment('morpheme-awareness');
      return;
    }
    if (mod.runnerType === 'word-rhyme' || mod.id === 'cyyy-4251') {
      setActiveExperiment('word-rhyme');
      return;
    }
    if (mod.runnerType === 'word-discrimination' || mod.id === 'cybx-4212') {
      setActiveExperiment('word-discrimination');
      return;
    }
    if (mod.runnerType === 'visual-tracking' || mod.id === 'sjzz-4236') {
      setActiveExperiment('visual-tracking');
      return;
    }
    if (mod.runnerType === 'visual-search' || mod.id === 'sjss-2846') {
      setActiveExperiment('visual-search');
      return;
    }
    if (mod.runnerType === 'simple-calculation' || mod.id === 'jsjs-4218') {
      setActiveExperiment('simple-calculation');
      return;
    }
    setActiveShellModule(mod);
  };

  const handleSaveSession = (summary: SessionRecordSummary) => {
    setSessions((prev) => [summary, ...prev]);
  };

  const handleClearSessions = () => {
    setSessions([]);
    localStorage.removeItem(RECORDS_STORAGE_KEY);
  };

  const handleSaveChildProfile = (next: ChildProfile) => {
    setChildProfile(next);
  };

  const handleSaveAnalysis = (analysis: AiAnalysisResult) => {
    setAiAnalyses((prev) => {
      if (analysis.scope === 'overall') {
        const filtered = prev.filter(
          (item) => !(item.profileId === analysis.profileId && item.scope === 'overall')
        );
        return [analysis, ...filtered];
      }
      const filtered = prev.filter(
        (item) =>
          !(
            item.profileId === analysis.profileId &&
            item.scope === 'session' &&
            item.sessionId === analysis.sessionId
          )
      );
      return [analysis, ...filtered];
    });
  };

  const handleDeleteAnalysis = (analysisId: string) => {
    setAiAnalyses((prev) => prev.filter((a) => a.id !== analysisId));
  };

  const handleClearProfileAnalyses = () => {
    setAiAnalyses((prev) => prev.filter((a) => a.profileId !== profileId));
  };

  const handleAnalyzeSessionFromAnywhere = (sessionId: string) => {
    setActiveExperiment(null);
    setPendingAnalyzeSessionId(sessionId);
    navigateToPage('dimensions');
  };

  const handleOpenAdminTrigger = () => {
    if (adminUnlocked) {
      setActiveView('developer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPasswordModalOpen(true);
  };

  const handleAdminUnlocked = () => {
    setAdminUnlocked(true);
    setPasswordModalOpen(false);
    setDeveloperInitialTab('authoring');
    setActiveView('developer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddModule = (created: AssessmentModule) => {
    setModules((prev) => [...prev, created]);
  };

  const handleUpdateModule = (updated: AssessmentModule) => {
    setModules((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleDeleteModule = (moduleId: string) => {
    setModules((prev) => prev.filter((m) => m.id !== moduleId));
  };

  const handleResetModules = () => {
    setModules(INITIAL_ASSESSMENT_MODULES);
    localStorage.removeItem(MODULES_STORAGE_KEY);
  };

  const renderModuleMeta = (mod: AssessmentModule) => {
    if (mod.runnerType === 'dot-comparison') return '2 + 50 题 · 2.5 min';
    if (mod.runnerType === 'mental-rotation') return '2 + 50 题 · 10 min';
    if (mod.runnerType === 'number-sequence') return '2 + 50 题 · 10 min';
    if (mod.runnerType === 'morpheme-awareness') return '5 + 40 题 · 10 min';
    if (mod.runnerType === 'word-rhyme') return '2 + 80 题 · 8 min';
    if (mod.runnerType === 'word-discrimination') return '2 + 70 题 · 5 min';
    if (mod.runnerType === 'visual-tracking') return '2 + 20 题 · 5 min';
    if (mod.runnerType === 'visual-search') return '5 + 60 题 · 5 min';
    if (mod.runnerType === 'simple-calculation') return '5 + 30 题 · 5 min';
    return `${mod.questions.length || mod.plannedItemCount} 题 · ${mod.estimatedMinutes} min`;
  };

  const renderModuleCard = (mod: AssessmentModule) => (
    <button
      key={mod.id}
      type="button"
      onClick={() => handleOpenModule(mod)}
      className="group text-left bg-white border border-[#E4E8E2] hover:border-[#2E5B45] rounded-2xl overflow-hidden transition-colors duration-150 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45]"
    >
      <div
        className={`aspect-16/10 w-full overflow-hidden relative flex items-center justify-center ${
          mod.runnerType === 'visual-tracking' ? 'bg-white border-b border-[#ECEFE9] p-3' : 'bg-black'
        }`}
      >
        {mod.thumbnailUrl ? (
          <img
            src={mod.thumbnailUrl}
            alt={mod.title}
            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-[#ECEFE9] flex items-center justify-center">
            <span className="font-mono text-xs text-[#5A665E]">{mod.code}</span>
          </div>
        )}
      </div>

      <div className="p-5 flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-[11px] text-[#66736B] font-mono tabular-nums">
            <span>{mod.code}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans">{mod.ageLabel}</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-[#1B241F] truncate">
            {mod.title}
          </h3>
          <p className="text-xs text-[#66736B] font-mono tabular-nums">
            {renderModuleMeta(mod)}
          </p>
        </div>

        <div className="w-9 h-9 rounded-full bg-[#F2F5F1] group-hover:bg-[#2E5B45] text-[#2E5B45] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>
    </button>
  );

  if (activeExperiment === 'dot-comparison') {
    return (
      <StimulusExperimentRunner
        config={DOT_COMPARISON_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'mental-rotation') {
    return (
      <StimulusExperimentRunner
        config={MENTAL_ROTATION_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'number-sequence') {
    return (
      <StimulusExperimentRunner
        config={NUMBER_SEQUENCE_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'morpheme-awareness') {
    return (
      <StimulusExperimentRunner
        config={MORPHEME_AWARENESS_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'word-rhyme') {
    return (
      <StimulusExperimentRunner
        config={WORD_RHYME_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'word-discrimination') {
    return (
      <StimulusExperimentRunner
        config={WORD_DISCRIMINATION_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'visual-tracking') {
    return (
      <VisualTrackingRunner
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'visual-search') {
    return (
      <StimulusExperimentRunner
        config={VISUAL_SEARCH_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  if (activeExperiment === 'simple-calculation') {
    return (
      <StimulusExperimentRunner
        config={SIMPLE_CALCULATION_CONFIG}
        onSaveRecord={handleSaveSession}
        onAnalyzeNow={handleAnalyzeSessionFromAnywhere}
        onExit={() => setActiveExperiment(null)}
      />
    );
  }

  const totalFormalTrials = publishedModules.reduce((acc, mod) => {
    if (
      mod.runnerType === 'dot-comparison' ||
      mod.runnerType === 'mental-rotation' ||
      mod.runnerType === 'number-sequence'
    ) {
      return acc + 50;
    }
    if (mod.runnerType === 'morpheme-awareness') {
      return acc + 40;
    }
    if (mod.runnerType === 'word-rhyme') {
      return acc + 80;
    }
    if (mod.runnerType === 'word-discrimination') {
      return acc + 70;
    }
    if (mod.runnerType === 'visual-tracking') {
      return acc + 20;
    }
    if (mod.runnerType === 'visual-search') {
      return acc + 60;
    }
    if (mod.runnerType === 'simple-calculation') {
      return acc + 30;
    }
    return acc + (mod.questions.length || 0);
  }, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#1B241F]">
      <SiteHeader
        activeView={activeView}
        activePage={activePage}
        onNavigatePage={(page) => navigateToPage(page)}
        onExitDeveloper={() => setActiveView('frontstage')}
        onOpenAdmin={handleOpenAdminTrigger}
        onOpenNewModule={() => {
          setDeveloperInitialTab('authoring');
          setOpenNewModuleForm(true);
        }}
      />

      {activeView === 'developer' ? (
        <DeveloperWorkbench
          modules={modules}
          initialTab={developerInitialTab}
          openNewModuleForm={openNewModuleForm}
          onConsumeNewModuleFlag={() => setOpenNewModuleForm(false)}
          onAddModule={handleAddModule}
          onUpdateModule={handleUpdateModule}
          onDeleteModule={handleDeleteModule}
          onResetModules={handleResetModules}
          onPreviewInFrontstage={() => navigateToPage('catalog')}
        />
      ) : (
        <main className="flex-1">
          {/* PAGE: HOME */}
          {activePage === 'home' && (
            <div>
              {/* Clean Asymmetric Editorial Hero */}
              <section className="max-w-[1160px] mx-auto px-6 pt-10 pb-14 md:pt-14 md:pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  <div className="lg:col-span-5 space-y-7">
                    <div className="space-y-4">
                      <p className="font-mono text-[11px] tracking-[0.14em] text-[#2E5B45] uppercase">
                        CHUUHE LAB · 3–6Y
                      </p>
                      <h1 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-semibold tracking-tight leading-[1.2] text-[#1B241F] text-balance">
                        儿童学习困难认知能力AI测评系统
                      </h1>
                    </div>

                    <div className="flex items-center gap-5 pt-1 text-xs text-[#66736B] font-mono tabular-nums border-y border-[#E4E8E2] py-3.5">
                      <span>{publishedModules.length} 项任务</span>
                      <span aria-hidden="true">·</span>
                      <span>{totalFormalTrials} 正式试次</span>
                      <span aria-hidden="true">·</span>
                      <span>{sessions.length} 本地记录</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => navigateToPage('catalog')}
                        className="inline-flex items-center gap-2 px-6 py-3 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full transition-colors cursor-pointer"
                      >
                        <span>进入测评库</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateToPage('records')}
                        className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] transition-colors cursor-pointer"
                      >
                        <span>测验记录</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="aspect-16/10 w-full overflow-hidden rounded-3xl bg-[#ECEFE9]">
                      <img
                        src={heroSunlightImg}
                        alt="初禾心研自然光照探索空间"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Featured Tasks Section */}
              <section className="max-w-[1160px] mx-auto px-6 py-12 md:py-16 border-t border-[#E4E8E2]">
                <div className="flex items-end justify-between gap-4 mb-8">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1B241F]">
                    测评项目
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateToPage('catalog')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2E5B45] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    <span>查看全部</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publishedModules.map(renderModuleCard)}
                </div>
              </section>

              {/* Minimal Photographic Navigation Tiles */}
              <section className="max-w-[1160px] mx-auto px-6 pt-4 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button
                    type="button"
                    onClick={() => navigateToPage('dimensions')}
                    className="group relative aspect-16/9 rounded-3xl overflow-hidden text-left bg-[#E4E8E2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45]"
                  >
                    <img
                      src={editorialBlocksImg}
                      alt="认知维度"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#16201A]/75 via-[#16201A]/20 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-4 text-white">
                      <div>
                        <p className="font-mono text-[11px] tracking-widest text-white/75 uppercase">
                          DIMENSIONS
                        </p>
                        <p className="font-display text-xl md:text-2xl font-semibold mt-1">
                          认知维度
                        </p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-white/85 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateToPage('records')}
                    className="group relative aspect-16/9 rounded-3xl overflow-hidden text-left bg-[#E4E8E2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45]"
                  >
                    <img
                      src={editorialParentImg}
                      alt="测验记录"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#16201A]/75 via-[#16201A]/20 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex items-end justify-between gap-4 text-white">
                      <div>
                        <p className="font-mono text-[11px] tracking-widest text-white/75 uppercase">
                          RECORDS
                        </p>
                        <p className="font-display text-xl md:text-2xl font-semibold mt-1">
                          测验记录
                        </p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-white/85 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* PAGE: CATALOG */}
          {activePage === 'catalog' && (
            <section className="max-w-[1160px] mx-auto px-6 py-12 md:py-16 space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E4E8E2]">
                <div className="space-y-1">
                  <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#1B241F]">
                    测评库
                  </h1>
                  <p className="text-xs text-[#66736B] font-mono tabular-nums">
                    {filteredModules.length} / {publishedModules.length} 项
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Age filter */}
                  <div
                    role="tablist"
                    aria-label="适用年龄筛选"
                    className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-lg"
                  >
                    {AGE_FILTER_TABS.map((tab) => {
                      const isActive = selectedAgeBand === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setSelectedAgeBand(tab.id)}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-white text-[#1B241F] shadow-xs'
                              : 'text-[#5A665E] hover:text-[#1B241F]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {filteredModules.length === 0 ? (
                <div className="py-24 text-center text-sm text-[#66736B]">
                  当前筛选下暂无项目
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredModules.map(renderModuleCard)}
                </div>
              )}
            </section>
          )}

          {/* PAGE: DIMENSIONS (AI Analysis Results) */}
          {activePage === 'dimensions' && (
            <CognitiveDimensionsView
              profileId={profileId}
              childProfile={childProfile}
              sessions={sessions}
              analyses={aiAnalyses}
              pendingAnalyzeSessionId={pendingAnalyzeSessionId}
              onConsumePendingAnalyze={() => setPendingAnalyzeSessionId(null)}
              onSaveChildProfile={handleSaveChildProfile}
              onSaveAnalysis={handleSaveAnalysis}
              onDeleteAnalysis={handleDeleteAnalysis}
              onClearProfileAnalyses={handleClearProfileAnalyses}
              onGoToCatalog={() => navigateToPage('catalog')}
              onGoToRecords={() => navigateToPage('records')}
            />
          )}

          {/* PAGE: RECORDS */}
          {activePage === 'records' && (
            <RecordsView
              sessions={sessions}
              onClearSessions={handleClearSessions}
              onGoToCatalog={() => navigateToPage('catalog')}
              onAnalyzeSession={handleAnalyzeSessionFromAnywhere}
            />
          )}
        </main>
      )}

      {/* Quiet minimal footer with mirrored navigation and subtle hidden lock trigger */}
      <footer className="mt-auto border-t border-[#E4E8E2] bg-[#F7F8F6] print:hidden">
        <div className="max-w-[1160px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-display text-xs font-semibold text-[#1B241F]">初禾心研</span>
            <div className="flex items-center gap-5 text-xs text-[#66736B]">
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className="hover:text-[#1B241F] cursor-pointer transition-colors"
              >
                首页
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('catalog')}
                className="hover:text-[#1B241F] cursor-pointer transition-colors"
              >
                测评库
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('dimensions')}
                className="hover:text-[#1B241F] cursor-pointer transition-colors"
              >
                认知维度
              </button>
              <button
                type="button"
                onClick={() => navigateToPage('records')}
                className="hover:text-[#1B241F] cursor-pointer transition-colors"
              >
                测验记录
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAdminTrigger}
            className="text-xs font-medium text-[#5A665E] hover:text-[#2E5B45] transition-colors cursor-pointer"
          >
            研发后台
          </button>
        </div>
      </footer>

      <AdminPasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        onSuccess={handleAdminUnlocked}
      />

      <AssessmentShellModal
        module={activeShellModule}
        onClose={() => setActiveShellModule(null)}
        onGoToDeveloper={handleOpenAdminTrigger}
      />
    </div>
  );
}
