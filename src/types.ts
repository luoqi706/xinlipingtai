export type AgeBandId = 'all' | '0-18m' | '18-36m' | '3-6y';

export type QuestionFormat = 'likert-5' | 'single-choice' | 'observation';

export type WorkspaceView = 'frontstage' | 'developer';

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
  updatedAt: string;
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
