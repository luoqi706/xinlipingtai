export type AgeBandId = 'all' | '0-18m' | '18-36m' | '3-6y';

export type QuestionFormat = 'likert-5' | 'single-choice' | 'observation';

export type WorkspaceView = 'frontstage' | 'developer';

export type SitePage = 'home' | 'catalog' | 'dimensions' | 'records';

export interface ExperimentTrialRecord {
  trialNumber: number;
  phase: 'practice' | 'formal';
  imageName: string;
  metaLabel: string;
  correctKey: 'Q' | 'P';
  responseKey: 'Q' | 'P' | 'TIMEOUT';
  isCorrect: boolean;
  reactionTimeMs: number;
  timestamp: string;
}

export interface SessionRecordSummary {
  id: string;
  moduleId: string;
  taskCode: string;
  taskName: string;
  completedAt: string;
  completedFormalTrials: number;
  totalFormalTrials: number;
  correctCount: number;
  accuracyPercent: number;
  meanReactionTimeMs: number;
  endedByTimeout: boolean;
  records: ExperimentTrialRecord[];
}

export interface AssessmentQuestionSchema {
  id: string;
  prompt: string;
  subDimension: string;
  format: QuestionFormat;
  options: string[];
  weight: number;
  reverseScored: boolean;
}

export interface AssessmentModule {
  id: string;
  code: string;
  title: string;
  ageBand: Exclude<AgeBandId, 'all'>;
  ageLabel: string;
  domain: string;
  theoreticalBasis: string;
  estimatedMinutes: number;
  plannedItemCount: number;
  summary: string;
  /** 由开发人员在后台编写注入；前端展示框架默认为空槽位 */
  questions: AssessmentQuestionSchema[];
  /** 控制是否展示在用户端选择区 */
  publishedToParents: boolean;
  isSystemSlot?: boolean;
  runnerType?: 'dot-comparison' | 'mental-rotation' | 'number-sequence' | 'morpheme-awareness' | 'custom';
  thumbnailUrl?: string;
  updatedAt: string;
}

export interface AiAnalysisDimensionMetric {
  dimension: string;
  score: number;
  level: string;
  note: string;
}

export interface AiAnalysisResult {
  id: string;
  profileId: string;
  scope: 'session' | 'overall';
  sessionId?: string;
  sessionCount: number;
  taskCode?: string;
  taskName?: string;
  createdAt: string;
  provider: 'gemini' | 'configured-llm';
  headline: string;
  summary: string;
  overallScore: number;
  accuracyPercent: number;
  meanReactionTimeMs: number;
  dimensionMetrics: AiAnalysisDimensionMetric[];
  strengths: string[];
  suggestions: string[];
}

export interface IntegrationSlotConfig {
  id: string;
  name: string;
  purpose: string;
  baseUrl: string;
  endpointPath: string;
  authHeader: string;
  envKeyName: string;
  modelOrEngineId: string;
  timeoutMs: number;
  updatedAt: string;
  keyBoundInEnv?: boolean;
}

export interface HealthStatusResponse {
  status: string;
  timestamp: string;
  envBindings: {
    GEMINI_API_KEY: boolean;
    PSYCHOLOGY_ENGINE_API_KEY: boolean;
    REPORT_LLM_API_KEY: boolean;
  };
}

export interface PingTestResult {
  reachable: boolean;
  statusCode?: number | null;
  mode: string;
  message: string;
  targetUrl?: string;
  envKeyBound?: boolean;
}
