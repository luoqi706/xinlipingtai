export type AgeBandId = 'all' | '0-18m' | '18-36m' | '3-6y';

export type QuestionFormat = 'likert-5' | 'single-choice' | 'observation';

export type WorkspaceView = 'frontstage' | 'developer';

export type SitePage = 'home' | 'catalog' | 'dimensions' | 'records';

export interface ExperimentTrialRecord {
  trialNumber: number;
  phase: 'practice' | 'formal';
  imageName: string;
  metaLabel: string;
  correctKey: string;
  responseKey: string;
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
  runnerType?:
    | 'dot-comparison'
    | 'mental-rotation'
    | 'number-sequence'
    | 'morpheme-awareness'
    | 'word-rhyme'
    | 'word-discrimination'
    | 'visual-tracking'
    | 'visual-search'
    | 'simple-calculation'
    | 'custom';
  thumbnailUrl?: string;
  updatedAt: string;
}

export interface ChildProfile {
  name: string;
  ageYears: string;
  ageMonths: string;
  gender: '男' | '女' | '未填写';
  grade: string;
  notes: string;
  updatedAt: string;
}

export interface AiAnalysisDimensionMetric {
  dimension: string;
  score: number;
  level: string;
  note: string;
}

export interface ReportMetricRow {
  name: string;
  rawValue: string;
  derivedNote: string;
  remark: string;
}

export interface ReportRadarDimension {
  name: string;
  score: number | null;
  basis: string;
}

export interface ReportTrainingStep {
  phase: string;
  activity: string;
  frequency: string;
  duration: string;
  observationGoal: string;
}

export interface ReportMilestone {
  timeframe: string;
  goal: string;
  indicator: string;
}

export interface ParentReportData {
  missingDataNotice: string;
  ethicsDisclaimer: string;
  dataPresentation: {
    archiveSummary: {
      ageText: string;
      testDate: string;
      testName: string;
      completenessNote: string;
    };
    metricsTable: ReportMetricRow[];
    dimensionBreakdown: {
      highestLabel: string;
      lowestLabel: string;
      fatigueOrOrderEffect: string;
      detailNote: string;
    };
  };
  radar: {
    chart_type: 'radar';
    title: string;
    scale: [number, number];
    dimensions: ReportRadarDimension[];
    profileTypeTag: string;
    quickReadSentence: string;
  };
  dataAnalysis: {
    strengthsAndGaps: string;
    mechanismAnalysis: string;
    riskAndConfounders: string[];
  };
  expertAdvice: {
    parentScript: string;
    trainingPlan: ReportTrainingStep[];
    environmentTips: string[];
  };
  futureDevelopment: {
    milestones: ReportMilestone[];
    retestAndExpansion: string;
    referralTriggers: string[];
  };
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
  report?: ParentReportData;
  childSnapshot?: ChildProfile;
}

export type ApiChannelId = 'primary' | 'secondary';

export interface ApiEndpointProfile {
  baseUrl: string;
  model: string;
  hasKey: boolean;
  keyPreview: string;
  source: 'env' | 'runtime' | 'none';
}

export interface ApiGatewayConfig {
  primary: ApiEndpointProfile;
  secondary: ApiEndpointProfile;
  taskOverrides: Record<string, ApiChannelId>;
}

export interface ApiGatewayUpdatePayload {
  primary?: {
    baseUrl: string;
    model: string;
    apiKey?: string;
    clearKey?: boolean;
  };
  secondary?: {
    baseUrl: string;
    model: string;
    apiKey?: string;
    clearKey?: boolean;
  };
  taskOverrides?: Record<string, ApiChannelId>;
}

export interface ApiCallLogEntry {
  id: string;
  timestamp: string;
  scope: 'session' | 'overall' | 'ping';
  taskCode?: string;
  taskName?: string;
  channel: 'primary' | 'secondary' | 'gemini-fallback';
  model: string;
  endpoint: string;
  ok: boolean;
  statusCode: number | null;
  latencyMs: number;
  message: string;
}

export interface HealthStatusResponse {
  status: string;
  timestamp: string;
  primaryConfigured: boolean;
  secondaryConfigured: boolean;
  geminiFallbackConfigured: boolean;
}

export interface PingTestResult {
  ok: boolean;
  channel: ApiChannelId;
  statusCode: number | null;
  latencyMs: number;
  endpoint: string;
  message: string;
}

