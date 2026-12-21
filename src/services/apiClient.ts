import {
  AiAnalysisResult,
  ApiCallLogEntry,
  ApiChannelId,
  ApiGatewayConfig,
  ApiGatewayUpdatePayload,
  ChildProfile,
  HealthStatusResponse,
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

export async function fetchApiGatewayConfig(): Promise<ApiGatewayConfig> {
  const response = await fetch('/api/config/api');
  if (!response.ok) {
    throw new Error('获取 API 配置失败');
  }
  return response.json();
}

export async function saveApiGatewayConfig(
  payload: ApiGatewayUpdatePayload
): Promise<ApiGatewayConfig> {
  const response = await fetch('/api/config/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('保存 API 配置失败');
  }
  return response.json();
}

export async function testApiGatewayChannel(channel: ApiChannelId): Promise<PingTestResult> {
  const response = await fetch('/api/config/api/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channel }),
  });
  if (!response.ok) {
    throw new Error('测试接口调用失败');
  }
  return response.json();
}

export async function fetchApiCallLogs(): Promise<ApiCallLogEntry[]> {
  const response = await fetch('/api/config/api-logs');
  if (!response.ok) {
    throw new Error('获取调用记录失败');
  }
  const data = (await response.json()) as { logs: ApiCallLogEntry[] };
  return data.logs;
}

export async function clearApiCallLogs(): Promise<ApiCallLogEntry[]> {
  const response = await fetch('/api/config/api-logs', {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('清空调用记录失败');
  }
  const data = (await response.json()) as { logs: ApiCallLogEntry[] };
  return data.logs;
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
  childProfile?: ChildProfile;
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

export async function verifyRedeemCode(code: string): Promise<{
  ok: boolean;
  kind?: 'unlimited';
  error?: string;
}> {
  const response = await fetch('/api/report/redeem/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  return (await response.json().catch(() => ({ ok: false }))) as {
    ok: boolean;
    kind?: 'unlimited';
    error?: string;
  };
}
