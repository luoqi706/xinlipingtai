import {
  AiAnalysisResult,
  HealthStatusResponse,
  IntegrationSlotConfig,
  PingTestResult,
  SessionRecordSummary,
} from '../types';

export async function fetchServerHealth(): Promise<HealthStatusResponse> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error('无法连接后端健康检查接口');
  }
  return response.json();
}

export async function fetchIntegrationConfigs(): Promise<IntegrationSlotConfig[]> {
  const response = await fetch('/api/config/integrations');
  if (!response.ok) {
    throw new Error('获取接口预留配置失败');
  }
  const data = (await response.json()) as { slots: IntegrationSlotConfig[] };
  return data.slots;
}

export async function saveIntegrationConfigs(slots: IntegrationSlotConfig[]): Promise<IntegrationSlotConfig[]> {
  const response = await fetch('/api/config/integrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slots }),
  });
  if (!response.ok) {
    throw new Error('保存接口配置失败');
  }
  const data = (await response.json()) as { slots: IntegrationSlotConfig[] };
  return data.slots;
}

export async function pingIntegrationEndpoint(payload: {
  slotId: string;
  baseUrl: string;
  endpointPath: string;
}): Promise<PingTestResult> {
  const response = await fetch('/api/integrations/test-ping', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('接口探针请求异常');
  }
  return response.json();
}

export async function submitAssessmentShell(payload: {
  moduleId: string;
  childAgeMonths: number;
  answers: Record<string, string | number>;
}) {
  const response = await fetch('/api/assessments/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('测评网关提交失败');
  }
  return response.json();
}

export async function generateAiAnalysis(payload: {
  scope: 'session' | 'overall';
  profileId: string;
  sessions: SessionRecordSummary[];
}): Promise<AiAnalysisResult> {
  const response = await fetch('/api/analysis/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    analysis?: AiAnalysisResult;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.analysis) {
    throw new Error(data.error || 'AI 分析生成失败，请稍后重试。');
  }
  return data.analysis;
}
