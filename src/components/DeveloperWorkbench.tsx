import {
  Activity,
  Check,
  Code2,
  Copy,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DOT_ASSETS,
  DOT_FORMAL_TRIALS,
  DOT_PRACTICE_TRIALS,
  DOT_TIMING,
} from '../data/dotComparisonData';
import {
  MENTAL_ROTATION_ASSETS,
  MENTAL_ROTATION_FORMAL_TRIALS,
  MENTAL_ROTATION_PRACTICE_TRIALS,
  MENTAL_ROTATION_TIMING,
} from '../data/mentalRotationData';
import {
  MORPHEME_ASSETS,
  MORPHEME_FORMAL_TRIALS,
  MORPHEME_PRACTICE_TRIALS,
  MORPHEME_TIMING,
} from '../data/morphemeAwarenessData';
import {
  NUMBER_SEQUENCE_ASSETS,
  NUMBER_SEQUENCE_FORMAL_TRIALS,
  NUMBER_SEQUENCE_PRACTICE_TRIALS,
  NUMBER_SEQUENCE_TIMING,
} from '../data/numberSequenceData';
import { API_CONTRACT_SNIPPET } from '../data/frameworkCatalog';
import {
  fetchIntegrationConfigs,
  fetchServerHealth,
  pingIntegrationEndpoint,
  saveIntegrationConfigs,
} from '../services/apiClient';
import {
  AssessmentModule,
  AssessmentQuestionSchema,
  HealthStatusResponse,
  IntegrationSlotConfig,
  PingTestResult,
  QuestionFormat,
} from '../types';

interface DeveloperWorkbenchProps {
  modules: AssessmentModule[];
  initialTab?: 'authoring' | 'api' | 'contract';
  openNewModuleForm?: boolean;
  onConsumeNewModuleFlag: () => void;
  onAddModule: (module: AssessmentModule) => void;
  onUpdateModule: (module: AssessmentModule) => void;
  onDeleteModule: (moduleId: string) => void;
  onResetModules: () => void;
  onPreviewInFrontstage: () => void;
}

type WorkbenchTab = 'authoring' | 'api' | 'contract';

const AGE_BAND_OPTIONS: Array<{ value: '0-18m' | '18-36m' | '3-6y'; label: string }> = [
  { value: '0-18m', label: '0–18 个月' },
  { value: '18-36m', label: '18–36 个月' },
  { value: '3-6y', label: '3–6 岁' },
];

export function DeveloperWorkbench({
  modules,
  initialTab = 'authoring',
  openNewModuleForm = false,
  onConsumeNewModuleFlag,
  onAddModule,
  onUpdateModule,
  onDeleteModule,
  onResetModules,
  onPreviewInFrontstage,
}: DeveloperWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>(initialTab);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(modules[0]?.id || '');
  const [showCreateForm, setShowCreateForm] = useState<boolean>(openNewModuleForm);

  // New module form state
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newAgeBand, setNewAgeBand] = useState<'0-18m' | '18-36m' | '3-6y'>('18-36m');
  const [newDomain, setNewDomain] = useState('');
  const [newTheory, setNewTheory] = useState('');
  const [newMinutes, setNewMinutes] = useState(10);
  const [newPlannedCount, setNewPlannedCount] = useState(20);
  const [newSummary, setNewSummary] = useState('');
  const [newPublished, setNewPublished] = useState(true);

  // New question form state
  const [qPrompt, setQPrompt] = useState('');
  const [qSubDim, setQSubDim] = useState('');
  const [qFormat, setQFormat] = useState<QuestionFormat>('likert-5');
  const [qWeight, setQWeight] = useState(1);
  const [qReverse, setQReverse] = useState(false);
  const [qCustomOptions, setQCustomOptions] = useState('');

  // API & Key integration state
  const [health, setHealth] = useState<HealthStatusResponse | null>(null);
  const [slots, setSlots] = useState<IntegrationSlotConfig[]>([]);
  const [loadingApi, setLoadingApi] = useState(false);
  const [savingApi, setSavingApi] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);
  const [pingResults, setPingResults] = useState<Record<string, PingTestResult>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (openNewModuleForm) {
      setShowCreateForm(true);
      setActiveTab('authoring');
      onConsumeNewModuleFlag();
    }
  }, [openNewModuleForm, onConsumeNewModuleFlag]);

  useEffect(() => {
    if (!modules.some((m) => m.id === selectedModuleId) && modules.length > 0) {
      setSelectedModuleId(modules[0].id);
    }
  }, [modules, selectedModuleId]);

  const loadBackendIntegrations = async () => {
    setLoadingApi(true);
    try {
      const [healthRes, slotsRes] = await Promise.all([
        fetchServerHealth(),
        fetchIntegrationConfigs(),
      ]);
      setHealth(healthRes);
      setSlots(slotsRes);
    } catch {
      setApiNotice('未能连接到本地 Node/Express 服务端接口，请检查服务是否启动。');
    } finally {
      setLoadingApi(false);
    }
  };

  useEffect(() => {
    loadBackendIntegrations();
  }, []);

  const selectedModule = modules.find((m) => m.id === selectedModuleId) || modules[0];

  const handleCreateModuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const ageLabel = AGE_BAND_OPTIONS.find((o) => o.value === newAgeBand)?.label || '18–36 个月';
    const created: AssessmentModule = {
      id: `custom-${Date.now()}`,
      code: newCode.trim() || `MOD-0${modules.length + 1}`,
      title: newTitle.trim(),
      ageBand: newAgeBand,
      ageLabel,
      domain: newDomain.trim() || '自定义维度',
      theoreticalBasis: newTheory.trim() || '待补充心理学量表依据',
      estimatedMinutes: Math.max(1, Number(newMinutes) || 10),
      plannedItemCount: Math.max(1, Number(newPlannedCount) || 15),
      summary: newSummary.trim() || '由研发人员在后台新建的测评项目槽位，支持动态录入题目并挂载至家长端。',
      questions: [],
      publishedToParents: newPublished,
      isSystemSlot: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onAddModule(created);
    setSelectedModuleId(created.id);
    setShowCreateForm(false);
    setNewTitle('');
    setNewCode('');
    setNewDomain('');
    setNewTheory('');
    setNewSummary('');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModule || !qPrompt.trim()) return;

    const parsedOptions =
      qFormat === 'single-choice' && qCustomOptions.trim()
        ? qCustomOptions
            .split(/[,，\n]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    const newQuestion: AssessmentQuestionSchema = {
      id: `q-${Date.now()}`,
      prompt: qPrompt.trim(),
      subDimension: qSubDim.trim() || selectedModule.domain,
      format: qFormat,
      options: parsedOptions,
      weight: Number(qWeight) || 1,
      reverseScored: qReverse,
    };

    onUpdateModule({
      ...selectedModule,
      questions: [...selectedModule.questions, newQuestion],
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    setQPrompt('');
    setQSubDim('');
    setQCustomOptions('');
    setQReverse(false);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!selectedModule) return;
    onUpdateModule({
      ...selectedModule,
      questions: selectedModule.questions.filter((q) => q.id !== questionId),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSlotChange = (
    slotId: string,
    field: keyof IntegrationSlotConfig,
    value: string | number
  ) => {
    setSlots((prev) =>
      prev.map((slot) => (slot.id === slotId ? { ...slot, [field]: value } : slot))
    );
  };

  const handleSaveSlots = async () => {
    setSavingApi(true);
    setApiNotice(null);
    try {
      const updated = await saveIntegrationConfigs(slots);
      setSlots(updated);
      setApiNotice('接口端点参数已保存至服务端网关配置（密钥保持服务端环境变量隔离）。');
    } catch {
      setApiNotice('保存配置失败，请检查后端服务状态。');
    } finally {
      setSavingApi(false);
    }
  };

  const handleTestPing = async (slot: IntegrationSlotConfig) => {
    try {
      const res = await pingIntegrationEndpoint({
        slotId: slot.id,
        baseUrl: slot.baseUrl,
        endpointPath: slot.endpointPath,
      });
      setPingResults((prev) => ({ ...prev, [slot.id]: res }));
    } catch {
      setPingResults((prev) => ({
        ...prev,
        [slot.id]: {
          reachable: false,
          mode: 'error',
          message: '接口探针调用失败',
        },
      }));
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <main className="py-10 md:py-12 min-h-[calc(100vh-140px)]">
      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        {/* Workbench Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E4E8E2]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#2E5B45]">
              开发人员内部工作台 · 仅研发团队使用，不对普通家长开放
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1B241F] tracking-tight">
              测评题库编排与 API 接口预留中心
            </h1>
            <p className="text-sm text-[#5A665E] leading-relaxed">
              在此编写或扩展测评项目、录入心理学量表条目，并配置服务端大模型与大数据常模引擎的 API 地址及环境变量密钥映射。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="开发者工作台功能切换"
              className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'authoring'}
                onClick={() => setActiveTab('authoring')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'authoring'
                    ? 'bg-white text-[#1B241F] shadow-xs'
                    : 'text-[#5A665E] hover:text-[#1B241F]'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>测评项目编写</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'api'}
                onClick={() => setActiveTab('api')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'api'
                    ? 'bg-white text-[#1B241F] shadow-xs'
                    : 'text-[#5A665E] hover:text-[#1B241F]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>API 与密钥预留</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'contract'}
                onClick={() => setActiveTab('contract')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'contract'
                    ? 'bg-white text-[#1B241F] shadow-xs'
                    : 'text-[#5A665E] hover:text-[#1B241F]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>数据契约</span>
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: Assessment Authoring & Extension Window */}
        {activeTab === 'authoring' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Sidebar: Module Inventory */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#1B241F]">
                  测评项目列表（{modules.length}）
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onResetModules}
                    className="text-xs text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
                  >
                    重置默认
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>新增测试项目</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {modules.map((mod) => {
                  const isSelected = selectedModule?.id === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        setSelectedModuleId(mod.id);
                        setShowCreateForm(false);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white border-[#2E5B45]'
                          : 'bg-white/70 border-[#E4E8E2] hover:border-[#B9C5BC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
                        <span>
                          {mod.code} · {mod.ageLabel}
                        </span>
                        <span className="font-sans">
                          {mod.publishedToParents ? '已挂载前端' : '仅后台草稿'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#1B241F]">
                        {mod.title}
                      </p>
                      <p className="mt-1 text-xs text-[#5A665E] tabular-nums">
                        {mod.runnerType === 'dot-comparison' ||
                        mod.runnerType === 'mental-rotation' ||
                        mod.runnerType === 'number-sequence'
                          ? '已载入 2 + 50 题素材'
                          : mod.runnerType === 'morpheme-awareness'
                          ? '已载入 5 + 40 题素材'
                          : `已录入 ${mod.questions.length} 题 / 规划 ${mod.plannedItemCount} 题`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Main Panel: Create Form OR Selected Module Question Editor */}
            <div className="lg:col-span-8">
              {showCreateForm ? (
                <form
                  onSubmit={handleCreateModuleSubmit}
                  className="p-6 md:p-8 bg-white border border-[#E4E8E2] rounded-2xl space-y-5"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-[#E4E8E2]">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#1B241F]">
                        新增测试项目模块（后台扩展窗口）
                      </h2>
                      <p className="text-xs text-[#5A665E] mt-0.5">
                        创建完成后可立即为其编写心理学题目，并控制是否向家长端发布可见。
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="text-xs text-[#5A665E] hover:text-[#1B241F] cursor-pointer"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="new-mod-title" className="text-xs font-medium text-[#1B241F]">
                        测评项目名称 *
                      </label>
                      <input
                        id="new-mod-title"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="例如：幼儿感觉统合与动作协调评估"
                        className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="new-mod-code" className="text-xs font-medium text-[#1B241F]">
                        量表编号
                      </label>
                      <input
                        id="new-mod-code"
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value)}
                        placeholder={`MOD-0${modules.length + 1}`}
                        className="w-full px-3.5 py-2 text-sm font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="new-mod-age" className="text-xs font-medium text-[#1B241F]">
                        适用月龄段
                      </label>
                      <select
                        id="new-mod-age"
                        value={newAgeBand}
                        onChange={(e) => setNewAgeBand(e.target.value as '0-18m' | '18-36m' | '3-6y')}
                        className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                      >
                        {AGE_BAND_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="new-mod-domain" className="text-xs font-medium text-[#1B241F]">
                        心理学维度
                      </label>
                      <input
                        id="new-mod-domain"
                        value={newDomain}
                        onChange={(e) => setNewDomain(e.target.value)}
                        placeholder="例如：感统与运动 / 气质类型"
                        className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="new-mod-theory" className="text-xs font-medium text-[#1B241F]">
                        心理学理论依据
                      </label>
                      <input
                        id="new-mod-theory"
                        value={newTheory}
                        onChange={(e) => setNewTheory(e.target.value)}
                        placeholder="例如：Ayres 感觉统合理论"
                        className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label htmlFor="new-mod-count" className="text-xs font-medium text-[#1B241F]">
                          规划题量
                        </label>
                        <input
                          id="new-mod-count"
                          type="number"
                          min={1}
                          value={newPlannedCount}
                          onChange={(e) => setNewPlannedCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="new-mod-min" className="text-xs font-medium text-[#1B241F]">
                          预计用时(分)
                        </label>
                        <input
                          id="new-mod-min"
                          type="number"
                          min={1}
                          value={newMinutes}
                          onChange={(e) => setNewMinutes(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="new-mod-summary" className="text-xs font-medium text-[#1B241F]">
                      家长端摘要说明
                    </label>
                    <textarea
                      id="new-mod-summary"
                      rows={3}
                      value={newSummary}
                      onChange={(e) => setNewSummary(e.target.value)}
                      placeholder="简要描述该测试项目评估的核心观察场景与适用意义..."
                      className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E4E8E2]">
                    <label className="inline-flex items-center gap-2 text-xs text-[#1B241F] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPublished}
                        onChange={(e) => setNewPublished(e.target.checked)}
                        className="accent-[#2E5B45]"
                      />
                      <span>创建后立即挂载到家长端测评选择区</span>
                    </label>

                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer"
                    >
                      保存并创建测试项目
                    </button>
                  </div>
                </form>
              ) : selectedModule ? (
                <div className="space-y-6">
                  {/* Module Meta & Visibility Controls */}
                  <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
                          <span>{selectedModule.code}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{selectedModule.ageLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{selectedModule.domain}</span>
                        </div>
                        <h2 className="font-display text-xl font-semibold text-[#1B241F]">
                          {selectedModule.title}
                        </h2>
                        <p className="text-xs text-[#5A665E]">
                          理论依据：{selectedModule.theoreticalBasis}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModule({
                              ...selectedModule,
                              publishedToParents: !selectedModule.publishedToParents,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            selectedModule.publishedToParents
                              ? 'bg-[#2E5B45]/8 border-[#2E5B45]/40 text-[#2E5B45]'
                              : 'bg-[#F7F8F6] border-[#DCE3DD] text-[#5A665E]'
                          }`}
                        >
                          {selectedModule.publishedToParents ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>家长端可见</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>仅后台草稿</span>
                            </>
                          )}
                        </button>

                        {!selectedModule.isSystemSlot && (
                          <button
                            type="button"
                            onClick={() => onDeleteModule(selectedModule.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#B43C3C] bg-white border border-[#E8D0D0] hover:bg-[#FDF5F5] rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除项目</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#5A665E] leading-relaxed">
                      {selectedModule.summary}
                    </p>
                  </div>

                  {/* Loaded Experiment Asset Manifest OR Custom Question Builder */}
                  {selectedModule.runnerType === 'dot-comparison' ||
                  selectedModule.runnerType === 'mental-rotation' ||
                  selectedModule.runnerType === 'number-sequence' ||
                  selectedModule.runnerType === 'morpheme-awareness' ? (
                    (() => {
                      const isDot = selectedModule.runnerType === 'dot-comparison';
                      const isNumberSeq = selectedModule.runnerType === 'number-sequence';
                      const isMorpheme = selectedModule.runnerType === 'morpheme-awareness';
                      const assets: {
                        practiceIntro: string;
                        formalIntro?: string;
                        feedbackRight?: string;
                        feedbackWrong?: string;
                      } = isDot
                        ? DOT_ASSETS
                        : isNumberSeq
                        ? NUMBER_SEQUENCE_ASSETS
                        : isMorpheme
                        ? MORPHEME_ASSETS
                        : MENTAL_ROTATION_ASSETS;
                      const timing = isDot
                        ? DOT_TIMING
                        : isNumberSeq
                        ? NUMBER_SEQUENCE_TIMING
                        : isMorpheme
                        ? MORPHEME_TIMING
                        : MENTAL_ROTATION_TIMING;
                      const practiceList = isDot
                        ? DOT_PRACTICE_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.leftDots} / ${t.rightDots}`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : isNumberSeq
                        ? NUMBER_SEQUENCE_PRACTICE_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.sequencePrompt} [${t.leftOption} | ${t.rightOption}]`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : isMorpheme
                        ? MORPHEME_PRACTICE_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.targetWord}（${t.morphemeChar}）[${t.leftWord} | ${t.rightWord}]`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : MENTAL_ROTATION_PRACTICE_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: t.targetSideLabel,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }));
                      const formalList = isDot
                        ? DOT_FORMAL_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.leftDots} / ${t.rightDots}`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : isNumberSeq
                        ? NUMBER_SEQUENCE_FORMAL_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.sequencePrompt} [${t.leftOption} | ${t.rightOption}]`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : isMorpheme
                        ? MORPHEME_FORMAL_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: `${t.targetWord}（${t.morphemeChar}）[${t.leftWord} | ${t.rightWord}]`,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }))
                        : MENTAL_ROTATION_FORMAL_TRIALS.map((t) => ({
                            trialNumber: t.trialNumber,
                            phase: t.phase,
                            imagePath: t.imagePath,
                            imageName: t.imageName,
                            detail: t.targetSideLabel,
                            correctKey: t.correctKey,
                            hasFeedback: t.hasFeedback,
                          }));
                      const previewAssets = [
                        { label: '练习指导语', src: assets.practiceIntro, light: isMorpheme },
                        { label: '正式指导语', src: assets.formalIntro, light: false },
                        { label: '正确反馈', src: assets.feedbackRight, light: false },
                        { label: '错误反馈', src: assets.feedbackWrong, light: false },
                      ].filter((a): a is { label: string; src: string; light: boolean } => Boolean(a.src));
                      return (
                        <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E8E2]">
                            <div>
                              <h3 className="font-display text-base font-semibold text-[#1B241F]">
                                已载入实验序列（练习 {practiceList.length} + 正式 {formalList.length}）
                              </h3>
                              <p className="text-xs text-[#5A665E] font-mono tabular-nums mt-0.5">
                                空屏 {timing.blankIntervalMs}ms · 反馈 {timing.feedbackDurationMs}ms · 单题上限 {timing.maxTrialResponseMs}ms · 正式限时 {timing.formalTimeLimitMs / 1000}s
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={onPreviewInFrontstage}
                              className="text-xs font-medium text-[#2E5B45] hover:underline underline-offset-4 cursor-pointer"
                            >
                              返回站点启动测验 →
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {previewAssets.map((asset) => (
                              <div
                                key={asset.label}
                                className={`border border-[#E4E8E2] rounded-xl overflow-hidden ${
                                  asset.light ? 'bg-white' : 'bg-black'
                                }`}
                              >
                                <div className="aspect-video flex items-center justify-center">
                                  <img
                                    src={asset.src}
                                    alt={asset.label}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                <div className="px-2.5 py-1.5 bg-[#F7F8F6] text-[11px] text-[#5A665E] font-medium">
                                  {asset.label}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="border border-[#E4E8E2] rounded-xl overflow-hidden">
                            <div className="overflow-x-auto max-h-[420px]">
                              <table className="w-full text-xs text-left">
                                <thead className="bg-[#F2F5F1] text-[#5A665E] sticky top-0">
                                  <tr>
                                    <th className="py-2.5 px-3 font-medium">试次</th>
                                    <th className="py-2.5 px-3 font-medium">阶段</th>
                                    <th className="py-2.5 px-3 font-medium">预览</th>
                                    <th className="py-2.5 px-3 font-medium">图片名</th>
                                    <th className="py-2.5 px-3 font-medium">
                                      {isDot
                                        ? '左/右点数'
                                        : isNumberSeq
                                        ? '序列 / 选项'
                                        : isMorpheme
                                        ? '目标词 / 选项'
                                        : '正确方向'}
                                    </th>
                                    <th className="py-2.5 px-3 font-medium">正确键</th>
                                    <th className="py-2.5 px-3 font-medium">反馈</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#ECEFE9] font-mono tabular-nums">
                                  {[...practiceList, ...formalList].map((trial) => (
                                    <tr key={`${trial.phase}-${trial.trialNumber}`} className="hover:bg-[#F7F8F6]">
                                      <td className="py-2 px-3">{trial.trialNumber}</td>
                                      <td className="py-2 px-3 font-sans">
                                        {trial.phase === 'practice' ? '练习' : '正式'}
                                      </td>
                                      <td className="py-1.5 px-3">
                                        <img
                                          src={trial.imagePath}
                                          alt={trial.imageName}
                                          loading="lazy"
                                          className="w-16 h-9 object-contain bg-black rounded"
                                        />
                                      </td>
                                      <td className="py-2 px-3">{trial.imageName}</td>
                                      <td className="py-2 px-3 font-sans">{trial.detail}</td>
                                      <td className="py-2 px-3 font-semibold text-[#2E5B45]">
                                        {trial.correctKey}
                                      </td>
                                      <td className="py-2 px-3 font-sans text-[#5A665E]">
                                        {trial.hasFeedback ? '有' : '无'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-5">
                      <div className="flex items-center justify-between pb-4 border-b border-[#E4E8E2]">
                        <div>
                          <h3 className="font-display text-base font-semibold text-[#1B241F]">
                            后台题目编写区（共 {selectedModule.questions.length} 题）
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={onPreviewInFrontstage}
                          className="text-xs font-medium text-[#2E5B45] hover:underline underline-offset-4 cursor-pointer"
                        >
                          返回首页预览 →
                        </button>
                      </div>

                      <form onSubmit={handleAddQuestion} className="space-y-4 pb-5 border-b border-[#E4E8E2]">
                        <div className="space-y-1.5">
                          <label htmlFor="q-prompt" className="text-xs font-medium text-[#1B241F]">
                            题目题干内容 *
                          </label>
                          <textarea
                            id="q-prompt"
                            rows={2}
                            required
                            value={qPrompt}
                            onChange={(e) => setQPrompt(e.target.value)}
                            placeholder="输入题干内容"
                            className="w-full px-3.5 py-2 text-sm bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1.5">
                            <label htmlFor="q-subdim" className="text-xs font-medium text-[#1B241F]">
                              子维度标签
                            </label>
                            <input
                              id="q-subdim"
                              value={qSubDim}
                              onChange={(e) => setQSubDim(e.target.value)}
                              placeholder={selectedModule.domain}
                              className="w-full px-3 py-2 text-xs bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="q-format" className="text-xs font-medium text-[#1B241F]">
                              作答量表格式
                            </label>
                            <select
                              id="q-format"
                              value={qFormat}
                              onChange={(e) => setQFormat(e.target.value as QuestionFormat)}
                              className="w-full px-3 py-2 text-xs bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                            >
                              <option value="likert-5">5 点李克特量表</option>
                              <option value="single-choice">单选题</option>
                              <option value="observation">观察分级</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="q-weight" className="text-xs font-medium text-[#1B241F]">
                              计分权重
                            </label>
                            <input
                              id="q-weight"
                              type="number"
                              step="0.5"
                              min="0.5"
                              max="5"
                              value={qWeight}
                              onChange={(e) => setQWeight(Number(e.target.value))}
                              className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                            />
                          </div>
                        </div>

                        {qFormat === 'single-choice' && (
                          <div className="space-y-1.5">
                            <label htmlFor="q-options" className="text-xs font-medium text-[#1B241F]">
                              选项（逗号或换行分隔）
                            </label>
                            <input
                              id="q-options"
                              value={qCustomOptions}
                              onChange={(e) => setQCustomOptions(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="inline-flex items-center gap-2 text-xs text-[#5A665E] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={qReverse}
                              onChange={(e) => setQReverse(e.target.checked)}
                              className="accent-[#2E5B45]"
                            />
                            <span>反向计分</span>
                          </label>

                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>添加题目</span>
                          </button>
                        </div>
                      </form>

                      {selectedModule.questions.length === 0 ? (
                        <div className="py-8 text-center text-xs text-[#5A665E]">
                          暂无题目
                        </div>
                      ) : (
                        <div className="divide-y divide-[#ECEFE9]">
                          {selectedModule.questions.map((item, idx) => (
                            <div
                              key={item.id}
                              className="py-3.5 flex items-start justify-between gap-4"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
                                  <span>Q{String(idx + 1).padStart(2, '0')}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-sans">{item.subDimension}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>权重 {item.weight}</span>
                                  {item.reverseScored && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-sans text-[#9A5B25]">反向</span>
                                    </>
                                  )}
                                </div>
                                <p className="text-sm text-[#1B241F]">{item.prompt}</p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDeleteQuestion(item.id)}
                                aria-label="移除该题目"
                                className="p-1.5 text-[#5A665E] hover:text-[#B43C3C] rounded-md transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* TAB 2: API & Server-Side Key Binding Center */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            {/* Server Environment Key Status Bar */}
            <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-semibold text-[#1B241F]">
                    服务端环境变量密钥绑定状态（/api/health）
                  </h2>
                  <p className="text-xs text-[#5A665E]">
                    出于安全合规，所有真实 API Key 均在服务端 <code className="font-mono">.env</code> 或部署密钥面板填写，浏览器前端仅可查看绑定状态并配置网关地址。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadBackendIntegrations}
                  disabled={loadingApi}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B241F] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingApi ? 'animate-spin' : ''}`} />
                  <span>刷新服务端状态</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    envKey: 'PSYCHOLOGY_ENGINE_API_KEY',
                    label: '大数据常模分析引擎密钥',
                    bound: health?.envBindings.PSYCHOLOGY_ENGINE_API_KEY ?? false,
                  },
                  {
                    envKey: 'REPORT_LLM_API_KEY',
                    label: '育儿报告生成模型密钥',
                    bound: health?.envBindings.REPORT_LLM_API_KEY ?? false,
                  },
                  {
                    envKey: 'GEMINI_API_KEY',
                    label: 'AI 能力预留密钥位',
                    bound: health?.envBindings.GEMINI_API_KEY ?? false,
                  },
                ].map((binding) => (
                  <div
                    key={binding.envKey}
                    className="p-4 bg-[#F7F8F6] border border-[#E4E8E2] rounded-xl space-y-1.5"
                  >
                    <p className="font-mono text-xs font-medium text-[#1B241F]">
                      {binding.envKey}
                    </p>
                    <p className="text-xs text-[#5A665E]">{binding.label}</p>
                    <p
                      className={`text-xs font-medium pt-1 ${
                        binding.bound ? 'text-[#2E5B45]' : 'text-[#9A5B25]'
                      }`}
                    >
                      {binding.bound ? '状态：服务端已注入密钥' : '状态：尚未绑定（请在 .env 中配置）'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Editable Endpoint Slots */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1B241F]">
                    外部 API 接口与鉴权槽位配置
                  </h2>
                  <p className="text-xs text-[#5A665E]">
                    填写您的算法服务或第三方平台 Base URL、路径、请求头与对应的环境变量密钥名称。
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveSlots}
                  disabled={savingApi}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingApi ? '正在保存...' : '保存接口槽位配置'}</span>
                </button>
              </div>

              {apiNotice && (
                <div className="px-4 py-3 text-xs text-[#2E5B45] bg-[#2E5B45]/8 border border-[#2E5B45]/25 rounded-xl">
                  {apiNotice}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {slots.map((slot) => {
                  const pingResult = pingResults[slot.id];
                  return (
                    <div
                      key={slot.id}
                      className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#E4E8E2]">
                        <div>
                          <h3 className="font-display text-base font-semibold text-[#1B241F]">
                            {slot.name}
                          </h3>
                          <p className="text-xs text-[#5A665E] mt-0.5">{slot.purpose}</p>
                        </div>
                        <span className="font-mono text-xs text-[#5A665E]">{slot.id}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="sm:col-span-2 space-y-1">
                          <label className="text-xs font-medium text-[#1B241F]">
                            API 服务基地址 (Base URL)
                          </label>
                          <input
                            value={slot.baseUrl}
                            onChange={(e) => handleSlotChange(slot.id, 'baseUrl', e.target.value)}
                            placeholder="https://api.your-domain.com/v1"
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[#1B241F]">
                            接口路径 (Endpoint Path)
                          </label>
                          <input
                            value={slot.endpointPath}
                            onChange={(e) =>
                              handleSlotChange(slot.id, 'endpointPath', e.target.value)
                            }
                            placeholder="/assessments/evaluate"
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[#1B241F]">
                            鉴权请求头 (Auth Header)
                          </label>
                          <input
                            value={slot.authHeader}
                            onChange={(e) =>
                              handleSlotChange(slot.id, 'authHeader', e.target.value)
                            }
                            placeholder="Authorization / X-API-Key"
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[#1B241F]">
                            服务端密钥变量名 (Env Key)
                          </label>
                          <input
                            value={slot.envKeyName}
                            onChange={(e) =>
                              handleSlotChange(slot.id, 'envKeyName', e.target.value)
                            }
                            placeholder="PSYCHOLOGY_ENGINE_API_KEY"
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-[#1B241F]">
                            模型或算法引擎 ID
                          </label>
                          <input
                            value={slot.modelOrEngineId}
                            onChange={(e) =>
                              handleSlotChange(slot.id, 'modelOrEngineId', e.target.value)
                            }
                            placeholder="chuuhe-norm-v1"
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F6] border border-[#DCE3DD] rounded-lg focus:outline-none focus:border-[#2E5B45]"
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-[#5A665E]">
                          {slot.keyBoundInEnv
                            ? `环境变量 ${slot.envKeyName} 已就绪`
                            : `待在 .env 中填入 ${slot.envKeyName}`}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleTestPing(slot)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#2E5B45] bg-[#F2F5F1] hover:bg-[#E4E8E2] rounded-lg transition-colors cursor-pointer"
                        >
                          <Activity className="w-3.5 h-3.5" />
                          <span>测试接口连通性</span>
                        </button>
                      </div>

                      {pingResult && (
                        <div className="p-3 bg-[#F7F8F6] border border-[#DCE3DD] rounded-xl text-xs text-[#5A665E] space-y-1">
                          <p className="font-medium text-[#1B241F]">{pingResult.message}</p>
                          {pingResult.targetUrl && (
                            <p className="font-mono break-all text-[11px]">
                              目标地址：{pingResult.targetUrl}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* .env Template Copy Box */}
            <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#1B241F]">
                  服务端密钥文件模板（.env / 部署 Secrets 面板填写）
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      'env',
                      `PSYCHOLOGY_ENGINE_BASE_URL="https://api.your-domain.com/v1"\nPSYCHOLOGY_ENGINE_API_KEY="在这里填入您的大数据引擎密钥"\nREPORT_LLM_API_KEY="在这里填入您的报告大模型密钥"\nGEMINI_API_KEY="可选_AI_密钥"`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2E5B45] cursor-pointer"
                >
                  {copiedId === 'env' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已复制模板</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制 .env 模板</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-[#1B241F] text-[#E6ECE8] rounded-xl text-xs font-mono overflow-x-auto leading-relaxed">
{`PSYCHOLOGY_ENGINE_BASE_URL="https://api.your-domain.com/v1"
PSYCHOLOGY_ENGINE_API_KEY="在这里填入您的大数据引擎密钥"
REPORT_LLM_API_KEY="在这里填入您的报告大模型密钥"
GEMINI_API_KEY="可选_AI_密钥"`}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 3: Data Schema & API Contract */}
        {activeTab === 'contract' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#1B241F]">
                  当前选中测评项目 JSON Schema
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText('schema', JSON.stringify(selectedModule || {}, null, 2))
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2E5B45] cursor-pointer"
                >
                  {copiedId === 'schema' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已复制 JSON</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制 JSON</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-[#1B241F] text-[#E6ECE8] rounded-xl text-xs font-mono overflow-x-auto max-h-[460px] leading-relaxed">
                {JSON.stringify(selectedModule || {}, null, 2)}
              </pre>
            </div>

            <div className="p-6 bg-white border border-[#E4E8E2] rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#1B241F]">
                  前后端联调 TypeScript 接口契约
                </h2>
                <button
                  type="button"
                  onClick={() => handleCopyText('contract', API_CONTRACT_SNIPPET)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2E5B45] cursor-pointer"
                >
                  {copiedId === 'contract' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已复制契约</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制契约代码</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-[#1B241F] text-[#E6ECE8] rounded-xl text-xs font-mono overflow-x-auto max-h-[460px] leading-relaxed">
                {API_CONTRACT_SNIPPET}
              </pre>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
