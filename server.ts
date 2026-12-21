import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================================================================
// 【API 与密钥配置位置】
// 推荐方式：在项目根目录 `.env` 文件（或托管平台的 Secrets 环境变量面板）填写：
//   PRIMARY_API_BASE_URL="https://api.openai.com/v1"
//   PRIMARY_API_KEY="sk-你的主密钥"
//   PRIMARY_API_MODEL="gpt-4o-mini"
//   SECONDARY_API_BASE_URL=""   （可选，副 API 地址）
//   SECONDARY_API_KEY=""        （可选，副 API 密钥）
//   SECONDARY_API_MODEL=""      （可选，副 API 模型名）
//
// 仅限你自己本地私有运行时，也可以直接填写在下面两个对象里：
// 注意：切勿把真实密钥写进 src/ 前端代码中，也不要提交到公开仓库。
// =========================================================================
const DEFAULT_PRIMARY_API = {
  baseUrl: (process.env.PRIMARY_API_BASE_URL || 'https://ark.cn-beijing.volces.com/api/plan/v3').trim(),
  apiKey: (process.env.PRIMARY_API_KEY || '').trim(),
  model: (process.env.PRIMARY_API_MODEL || 'Doubao-Seed-2.1-lite').trim(),
};

const DEFAULT_SECONDARY_API = {
  baseUrl: (process.env.SECONDARY_API_BASE_URL || '').trim(),
  apiKey: (process.env.SECONDARY_API_KEY || '').trim(),
  model: (process.env.SECONDARY_API_MODEL || 'gpt-4o-mini').trim(),
};

type ApiChannelId = 'primary' | 'secondary';

interface RuntimeApiProfile {
  baseUrl: string;
  apiKey: string;
  model: string;
  source: 'env' | 'runtime' | 'none';
}

interface ApiCallLogEntry {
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

let primaryApi: RuntimeApiProfile = {
  baseUrl: DEFAULT_PRIMARY_API.baseUrl,
  apiKey: DEFAULT_PRIMARY_API.apiKey,
  model: DEFAULT_PRIMARY_API.model,
  source: DEFAULT_PRIMARY_API.apiKey || DEFAULT_PRIMARY_API.baseUrl ? 'env' : 'none',
};

let secondaryApi: RuntimeApiProfile = {
  baseUrl: DEFAULT_SECONDARY_API.baseUrl,
  apiKey: DEFAULT_SECONDARY_API.apiKey,
  model: DEFAULT_SECONDARY_API.model,
  source: DEFAULT_SECONDARY_API.apiKey || DEFAULT_SECONDARY_API.baseUrl ? 'env' : 'none',
};

// 单任务路由覆写：moduleId -> 'primary' | 'secondary'
// 未指定的任务与总分析默认均走主 API
let taskOverrides: Record<string, ApiChannelId> = {};

// 最近 100 条服务端 API 调用记录
let apiCallLogs: ApiCallLogEntry[] = [];

function recordApiLog(entry: Omit<ApiCallLogEntry, 'id' | 'timestamp'>) {
  const fullEntry: ApiCallLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  apiCallLogs = [fullEntry, ...apiCallLogs].slice(0, 100);
}

function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '****';
  return `${trimmed.slice(0, 3)}****${trimmed.slice(-4)}`;
}

function toSafeProfile(profile: RuntimeApiProfile) {
  return {
    baseUrl: profile.baseUrl,
    model: profile.model,
    hasKey: Boolean(profile.apiKey),
    keyPreview: maskApiKey(profile.apiKey),
    source: profile.source,
  };
}

function isProfileConfigured(profile: RuntimeApiProfile): boolean {
  return Boolean(profile.baseUrl.trim() && profile.apiKey.trim());
}

function normalizeChatCompletionsUrl(rawBaseUrl: string): string {
  let cleaned = rawBaseUrl.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  if (/\/chat\/completions$/i.test(cleaned)) {
    return cleaned;
  }
  if (/\/(v\d+[a-z]*|openai)$/i.test(cleaned)) {
    return `${cleaned}/chat/completions`;
  }
  return `${cleaned}/v1/chat/completions`;
}

function formatFetchError(err: unknown, timedOut: boolean, elapsedMs: number, timeoutMs: number): string {
  if (timedOut) {
    return `请求超时（已等待 ${Math.max(1, Math.round(elapsedMs / 1000))}s / 上限 ${Math.round(timeoutMs / 1000)}s），上游模型未及时完成响应`;
  }
  const e = err as { name?: string; message?: string; cause?: { message?: string; code?: string } };
  const msg = e?.message || '';
  if (e?.name === 'AbortError' || /aborted/i.test(msg)) {
    return `连接被中断（已等待 ${Math.max(1, Math.round(elapsedMs / 1000))}s），可能因上游响应过慢、网络波动或网关主动断开`;
  }
  const causeDetail = e?.cause?.code || e?.cause?.message;
  if (/fetch failed/i.test(msg) && causeDetail) {
    return `网络连接失败（${causeDetail}），请检查 Base URL 是否可访问`;
  }
  return msg || '外部 API 调用失败';
}

function extractJsonObject(raw: string): unknown {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const trimmed = withoutThink || raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : trimmed).trim();
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;
  return JSON.parse(jsonSlice);
}

interface ParsedReportPayload {
  headline?: string;
  summary?: string;
  overallScore?: number;
  missingDataNotice?: string;
  ethicsDisclaimer?: string;
  dataPresentation?: {
    archiveSummary?: {
      ageText?: string;
      testDate?: string;
      testName?: string;
      completenessNote?: string;
    };
    metricsTable?: Array<{
      name?: string;
      rawValue?: string;
      derivedNote?: string;
      remark?: string;
    }>;
    dimensionBreakdown?: {
      highestLabel?: string;
      lowestLabel?: string;
      fatigueOrOrderEffect?: string;
      detailNote?: string;
    };
  };
  radar?: {
    chart_type?: string;
    title?: string;
    scale?: number[];
    dimensions?: Array<{
      name?: string;
      score?: number | null;
      basis?: string;
    }>;
    profileTypeTag?: string;
    quickReadSentence?: string;
  };
  dataAnalysis?: {
    strengthsAndGaps?: string;
    mechanismAnalysis?: string;
    riskAndConfounders?: string[];
  };
  expertAdvice?: {
    parentScript?: string;
    trainingPlan?: Array<{
      phase?: string;
      activity?: string;
      frequency?: string;
      duration?: string;
      observationGoal?: string;
    }>;
    environmentTips?: string[];
  };
  futureDevelopment?: {
    milestones?: Array<{
      timeframe?: string;
      goal?: string;
      indicator?: string;
    }>;
    retestAndExpansion?: string;
    referralTriggers?: string[];
  };
  // Backward compat if upstream echoes simplified fields
  dimensionMetrics?: Array<{ dimension?: string; score?: number; level?: string; note?: string }>;
  strengths?: string[];
  suggestions?: string[];
}

async function callOpenAiCompatibleJson(
  profile: RuntimeApiProfile,
  systemPrompt: string,
  userPrompt: string
): Promise<{ parsed: ParsedReportPayload; endpoint: string; statusCode: number; latencyMs: number }> {
  const endpoint = normalizeChatCompletionsUrl(profile.baseUrl);
  const startedAt = Date.now();
  const TOTAL_TIMEOUT_MS = 180000;
  const IDLE_TIMEOUT_MS = 90000;

  const parseErrorDetail = (rawBody: string, status: number): string => {
    let detail = `HTTP ${status}`;
    try {
      const errJson = JSON.parse(rawBody) as { error?: { message?: string } | string; message?: string };
      if (typeof errJson.error === 'string') {
        detail = errJson.error;
      } else if (errJson.error?.message) {
        detail = errJson.error.message;
      } else if (errJson.message) {
        detail = errJson.message;
      }
    } catch {
      if (rawBody.trim()) detail = rawBody.trim().slice(0, 160);
    }
    return detail;
  };

  const makeApiError = (message: string, statusCode?: number) => {
    const err = new Error(message) as Error & {
      statusCode?: number;
      latencyMs?: number;
      endpoint?: string;
    };
    err.statusCode = statusCode;
    err.latencyMs = Date.now() - startedAt;
    err.endpoint = endpoint;
    return err;
  };

  const executeAttempt = async (opts: {
    useStream: boolean;
    tokenField: 'max_tokens' | 'max_completion_tokens';
    includeTemperature: boolean;
  }): Promise<{ content: string; statusCode: number }> => {
    const controller = new AbortController();
    let timedOut = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const totalTimer = setTimeout(() => {
      timedOut = true;
      controller.abort(new Error('TOTAL_TIMEOUT'));
    }, TOTAL_TIMEOUT_MS);

    const resetIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        timedOut = true;
        controller.abort(new Error('IDLE_TIMEOUT'));
      }, IDLE_TIMEOUT_MS);
    };

    resetIdleTimer();

    try {
      const payload: Record<string, unknown> = {
        model: profile.model || 'gpt-4o-mini',
        stream: opts.useStream,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      };
      payload[opts.tokenField] = 4096;
      if (opts.includeTemperature) {
        payload.temperature = 0.35;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: opts.useStream ? 'text/event-stream, application/json' : 'application/json',
          Authorization: `Bearer ${profile.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      resetIdleTimer();

      if (!response.ok) {
        const errBody = await response.text();
        throw makeApiError(parseErrorDetail(errBody, response.status), response.status);
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (opts.useStream && contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let collected = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          resetIdleTimer();
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const dataPart = line.slice(5).trim();
            if (!dataPart || dataPart === '[DONE]') continue;
            try {
              const chunk = JSON.parse(dataPart) as {
                error?: { message?: string } | string;
                choices?: Array<{
                  delta?: { content?: string };
                  message?: { content?: string };
                }>;
              };
              if (chunk.error) {
                const em = typeof chunk.error === 'string' ? chunk.error : chunk.error.message || '流式返回错误';
                throw makeApiError(em, response.status);
              }
              const piece =
                chunk.choices?.[0]?.delta?.content ?? chunk.choices?.[0]?.message?.content ?? '';
              if (piece) collected += piece;
            } catch (parseErr) {
              if ((parseErr as { endpoint?: string })?.endpoint) throw parseErr;
              // Ignore malformed partial SSE line
            }
          }
        }

        // Flush remaining buffer if any trailing data line exists
        const tail = buffer.trim();
        if (tail.startsWith('data:')) {
          const dataPart = tail.slice(5).trim();
          if (dataPart && dataPart !== '[DONE]') {
            try {
              const chunk = JSON.parse(dataPart) as {
                choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
              };
              const piece =
                chunk.choices?.[0]?.delta?.content ?? chunk.choices?.[0]?.message?.content ?? '';
              if (piece) collected += piece;
            } catch {
              // Ignore incomplete tail
            }
          }
        }

        return { content: collected.trim(), statusCode: response.status };
      }

      const rawBody = await response.text();
      const data = JSON.parse(rawBody) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim() || '';
      return { content, statusCode: response.status };
    } catch (err) {
      if ((err as { endpoint?: string })?.endpoint) {
        throw err;
      }
      const elapsed = Date.now() - startedAt;
      throw makeApiError(formatFetchError(err, timedOut, elapsed, TOTAL_TIMEOUT_MS));
    } finally {
      clearTimeout(totalTimer);
      if (idleTimer) clearTimeout(idleTimer);
    }
  };

  let useStream = true;
  let tokenField: 'max_tokens' | 'max_completion_tokens' = 'max_tokens';
  let includeTemperature = true;
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const { content, statusCode } = await executeAttempt({
        useStream,
        tokenField,
        includeTemperature,
      });
      if (!content) {
        throw makeApiError('上游 API 未返回有效文本内容', statusCode);
      }
      let parsed: ParsedReportPayload;
      try {
        parsed = extractJsonObject(content) as ParsedReportPayload;
      } catch {
        throw makeApiError('上游返回内容不是合法 JSON，建议更换模型或重试', statusCode);
      }
      return {
        parsed,
        endpoint,
        statusCode,
        latencyMs: Date.now() - startedAt,
      };
    } catch (err) {
      lastError = err;
      const typed = err as { statusCode?: number; message?: string };
      const msg = (typed.message || '').toLowerCase();
      if (typed.statusCode === 400 || typed.statusCode === 422) {
        let changed = false;
        if (tokenField === 'max_tokens' && msg.includes('max_completion_tokens')) {
          tokenField = 'max_completion_tokens';
          changed = true;
        }
        if (includeTemperature && msg.includes('temperature')) {
          includeTemperature = false;
          changed = true;
        }
        if (useStream && msg.includes('stream')) {
          useStream = false;
          changed = true;
        }
        if (changed) continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  // 1. 健康检查（仅返回布尔状态，不返回密钥）
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      primaryConfigured: isProfileConfigured(primaryApi),
      secondaryConfigured: isProfileConfigured(secondaryApi),
      geminiFallbackConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  const normalizePasscode = (value: string): string =>
    value
      .normalize('NFKC')
      .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
      .trim();

  // 1b. 研发后台口令校验
  app.post('/api/admin/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as { password?: unknown })
        : {};
    const rawPassword = typeof body.password === 'string' ? body.password.slice(0, 256) : '';
    const cleanedPassword = normalizePasscode(rawPassword);
    const expectedPassword = normalizePasscode(
      process.env.ADMIN_PASSWORD || '123456ssd'
    );

    if (cleanedPassword.length > 0 && expectedPassword.length > 0) {
      const provided = Buffer.from(cleanedPassword, 'utf8');
      const expected = Buffer.from(expectedPassword, 'utf8');
      if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
        res.json({ ok: true });
        return;
      }
    }
    res.status(401).json({ ok: false, error: '密码错误' });
  });

  // 1c. AI 报告不限量测试兑换码校验（仅存服务端，绝不下发至前端代码）
  app.post('/api/report/redeem/verify', (req, res) => {
    const { code } = req.body as { code?: string };
    const staffCode = (process.env.STAFF_REDEEM_CODE || '123789ssd456').trim();
    if (typeof code === 'string' && code.trim().length > 0) {
      const provided = Buffer.from(code.trim(), 'utf8');
      const expected = Buffer.from(staffCode, 'utf8');
      if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
        res.json({ ok: true, kind: 'unlimited' });
        return;
      }
    }
    res.json({ ok: false });
  });

  // 2. 获取主/副 API 配置与单任务路由（严格脱敏，绝不向浏览器回传明文 Key）
  app.get('/api/config/api', (_req, res) => {
    res.json({
      primary: toSafeProfile(primaryApi),
      secondary: toSafeProfile(secondaryApi),
      taskOverrides,
    });
  });

  // 3. 保存主/副 API 配置与单任务路由
  app.post('/api/config/api', (req, res) => {
    const body = req.body as {
      primary?: { baseUrl?: string; model?: string; apiKey?: string; clearKey?: boolean };
      secondary?: { baseUrl?: string; model?: string; apiKey?: string; clearKey?: boolean };
      taskOverrides?: Record<string, string>;
    };

    const applyUpdate = (
      current: RuntimeApiProfile,
      patch?: { baseUrl?: string; model?: string; apiKey?: string; clearKey?: boolean }
    ): RuntimeApiProfile => {
      if (!patch) return current;
      const nextBaseUrl = typeof patch.baseUrl === 'string' ? patch.baseUrl.trim().slice(0, 260) : current.baseUrl;
      const nextModel = typeof patch.model === 'string' ? patch.model.trim().slice(0, 100) : current.model;
      let nextKey = current.apiKey;
      let nextSource = current.source;
      if (patch.clearKey) {
        nextKey = '';
        nextSource = nextBaseUrl ? 'runtime' : 'none';
      } else if (typeof patch.apiKey === 'string' && patch.apiKey.trim()) {
        nextKey = patch.apiKey.trim().slice(0, 260);
        nextSource = 'runtime';
      } else if (nextBaseUrl !== current.baseUrl && current.source === 'none') {
        nextSource = nextBaseUrl ? 'runtime' : 'none';
      }
      if (!nextBaseUrl && !nextKey) {
        nextSource = 'none';
      }
      return {
        baseUrl: nextBaseUrl,
        apiKey: nextKey,
        model: nextModel || 'gpt-4o-mini',
        source: nextSource,
      };
    };

    primaryApi = applyUpdate(primaryApi, body.primary);
    secondaryApi = applyUpdate(secondaryApi, body.secondary);

    if (body.taskOverrides && typeof body.taskOverrides === 'object') {
      const cleaned: Record<string, ApiChannelId> = {};
      for (const [k, v] of Object.entries(body.taskOverrides)) {
        if (v === 'primary' || v === 'secondary') {
          cleaned[String(k).slice(0, 64)] = v;
        }
      }
      taskOverrides = cleaned;
    }

    res.json({
      ok: true,
      primary: toSafeProfile(primaryApi),
      secondary: toSafeProfile(secondaryApi),
      taskOverrides,
    });
  });

  // 4. 主/副 API 连通性测试（会写入调用记录）
  app.post('/api/config/api/test', async (req, res) => {
    const body = req.body as { channel?: ApiChannelId };
    const channel: ApiChannelId = body.channel === 'secondary' ? 'secondary' : 'primary';
    const profile = channel === 'secondary' ? secondaryApi : primaryApi;
    const endpoint = normalizeChatCompletionsUrl(profile.baseUrl);
    const label = channel === 'secondary' ? '副 API' : '主 API';

    if (!isProfileConfigured(profile)) {
      const message = `${label}尚未填写完整的 Base URL 和 Key。`;
      recordApiLog({
        scope: 'ping',
        channel,
        model: profile.model || '-',
        endpoint: endpoint || '(未配置)',
        ok: false,
        statusCode: null,
        latencyMs: 0,
        message,
      });
      res.json({ ok: false, channel, statusCode: null, latencyMs: 0, endpoint, message });
      return;
    }

    const pingTimeoutMs = 30000;
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort(new Error('PING_TIMEOUT'));
    }, pingTimeoutMs);
    const startedAt = Date.now();
    try {
      const sendPing = (tokenField: 'max_tokens' | 'max_completion_tokens') =>
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${profile.apiKey}`,
          },
          body: JSON.stringify({
            model: profile.model || 'gpt-4o-mini',
            [tokenField]: 8,
            messages: [{ role: 'user', content: 'ping' }],
          }),
          signal: controller.signal,
        });

      let response = await sendPing('max_tokens');
      if (response.status === 400) {
        const bodyText = await response.text();
        if (bodyText.toLowerCase().includes('max_completion_tokens')) {
          response = await sendPing('max_completion_tokens');
        } else {
          const latencyMs = Date.now() - startedAt;
          let detail = '';
          try {
            const parsedErr = JSON.parse(bodyText) as { error?: { message?: string } | string };
            detail = typeof parsedErr.error === 'string' ? parsedErr.error : parsedErr.error?.message || '';
          } catch {
            detail = bodyText.trim().slice(0, 80);
          }
          const message = `${label}返回异常状态 HTTP ${response.status}${detail ? `：${detail}` : ''}`;
          recordApiLog({
            scope: 'ping',
            channel,
            model: profile.model || 'gpt-4o-mini',
            endpoint,
            ok: false,
            statusCode: response.status,
            latencyMs,
            message,
          });
          res.json({ ok: false, channel, statusCode: response.status, latencyMs, endpoint, message });
          return;
        }
      }

      const latencyMs = Date.now() - startedAt;
      const ok = response.ok;
      const message = ok
        ? `${label}连通成功（HTTP ${response.status}）`
        : `${label}返回异常状态 HTTP ${response.status}`;

      recordApiLog({
        scope: 'ping',
        channel,
        model: profile.model || 'gpt-4o-mini',
        endpoint,
        ok,
        statusCode: response.status,
        latencyMs,
        message,
      });
      res.json({ ok, channel, statusCode: response.status, latencyMs, endpoint, message });
    } catch (err) {
      const latencyMs = Date.now() - startedAt;
      const reason = formatFetchError(err, timedOut, latencyMs, pingTimeoutMs);
      const message = `${label}连接失败：${reason.slice(0, 120)}`;
      recordApiLog({
        scope: 'ping',
        channel,
        model: profile.model || 'gpt-4o-mini',
        endpoint,
        ok: false,
        statusCode: null,
        latencyMs,
        message,
      });
      res.json({ ok: false, channel, statusCode: null, latencyMs, endpoint, message });
    } finally {
      clearTimeout(timer);
    }
  });

  // 5. 调用记录查询与清空
  app.get('/api/config/api-logs', (_req, res) => {
    res.json({ logs: apiCallLogs });
  });

  app.delete('/api/config/api-logs', (_req, res) => {
    apiCallLogs = [];
    res.json({ ok: true, logs: [] });
  });

  // 6. 测评网关占位提交
  app.post('/api/assessments/submit', (req, res) => {
    const { moduleId, childAgeMonths, answers } = req.body as {
      moduleId?: string;
      childAgeMonths?: number;
      answers?: Record<string, unknown>;
    };

    if (!moduleId) {
      res.status(400).json({ error: '缺少测评模块标识 moduleId' });
      return;
    }

    res.json({
      status: 'framework_placeholder',
      receivedAt: new Date().toISOString(),
      moduleId,
      childAgeMonths: childAgeMonths ?? null,
      answerCount: answers ? Object.keys(answers).length : 0,
      message: '前端作答数据已送达 /api/assessments/submit 网关。',
    });
  });

  // 7. AI 认知分析生成接口
  // 路由规则：
  //   - 单任务分析若在后台为该任务指定了「副 API」且副 API 已配置 -> 走副 API
  //   - 其他情况（总分析 / 未指定的任务 / 副 API 未配置）-> 默认走主 API
  //   - 若主 API 尚未配置但服务端有 GEMINI_API_KEY -> 自动回退 Gemini Interactions API
  app.post('/api/analysis/generate', async (req, res) => {
    const body = req.body as {
      scope?: 'session' | 'overall';
      profileId?: string;
      childProfile?: {
        name?: string;
        ageYears?: string;
        ageMonths?: string;
        gender?: '男' | '女' | '未填写';
        grade?: string;
        notes?: string;
        updatedAt?: string;
      };
      sessions?: Array<{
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
        records?: Array<{
          trialNumber: number;
          phase: string;
          isCorrect: boolean;
          reactionTimeMs: number;
          responseKey: string;
        }>;
      }>;
    };

    const scope = body.scope === 'overall' ? 'overall' : 'session';
    const profileId = String(body.profileId || '默认账号').slice(0, 48);
    const sessionsInput = Array.isArray(body.sessions) ? body.sessions.slice(0, 50) : [];
    const child = body.childProfile
      ? {
          name: String(body.childProfile.name || '').trim().slice(0, 24),
          ageYears: String(body.childProfile.ageYears || '').trim().slice(0, 6),
          ageMonths: String(body.childProfile.ageMonths || '').trim().slice(0, 4),
          gender: (body.childProfile.gender === '男' || body.childProfile.gender === '女'
            ? body.childProfile.gender
            : '未填写') as '男' | '女' | '未填写',
          grade: String(body.childProfile.grade || '').trim().slice(0, 24),
          notes: String(body.childProfile.notes || '').trim().slice(0, 200),
          updatedAt: String(body.childProfile.updatedAt || ''),
        }
      : undefined;

    if (sessionsInput.length === 0) {
      res.status(400).json({ ok: false, error: '没有可用于分析的测验记录。' });
      return;
    }

    const firstSession = sessionsInput[0];
    const requestedOverride =
      scope === 'session'
        ? taskOverrides[firstSession.moduleId] || taskOverrides[firstSession.taskCode]
        : undefined;

    const useSecondary = requestedOverride === 'secondary' && isProfileConfigured(secondaryApi);
    const usePrimary = !useSecondary && isProfileConfigured(primaryApi);

    const geminiKey = process.env.GEMINI_API_KEY;
    const hasGeminiKey = Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY');

    if (!useSecondary && !usePrimary && !hasGeminiKey) {
      const msg = '尚未配置主 API（或副 API）地址与密钥，请前往「研发后台 → API 与调用记录」填写。';
      recordApiLog({
        scope,
        taskCode: scope === 'session' ? firstSession.taskCode : undefined,
        taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
        channel: 'primary',
        model: '-',
        endpoint: '(未配置)',
        ok: false,
        statusCode: 503,
        latencyMs: 0,
        message: msg,
      });
      res.status(503).json({
        ok: false,
        code: 'AI_KEY_UNCONFIGURED',
        error: msg,
      });
      return;
    }

    const totalFormalCompleted = sessionsInput.reduce(
      (sum, s) => sum + Math.max(0, Number(s.completedFormalTrials) || 0),
      0
    );
    const totalCorrect = sessionsInput.reduce(
      (sum, s) => sum + Math.max(0, Number(s.correctCount) || 0),
      0
    );
    const aggregateAccuracy =
      totalFormalCompleted > 0
        ? Math.round((totalCorrect / totalFormalCompleted) * 1000) / 10
        : 0;
    const validRtSessions = sessionsInput.filter((s) => Number(s.meanReactionTimeMs) > 0);
    const aggregateMeanRt =
      validRtSessions.length > 0
        ? Math.round(
            validRtSessions.reduce((sum, s) => sum + Number(s.meanReactionTimeMs), 0) /
              validRtSessions.length
          )
        : 0;

    const medianOf = (nums: number[]) => {
      if (nums.length === 0) return null;
      const sorted = [...nums].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0
        ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
        : Math.round(sorted[mid]);
    };

    const stdDevOf = (nums: number[]) => {
      if (nums.length < 2) return null;
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const variance = nums.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / nums.length;
      return Math.round(Math.sqrt(variance));
    };

    const compactSummary = sessionsInput.map((s) => {
      const formal = Array.isArray(s.records)
        ? s.records.filter((r) => r.phase === 'formal')
        : [];
      const timeouts = formal.filter((r) => r.responseKey === 'TIMEOUT').length;
      const validRts = formal
        .filter((r) => r.responseKey !== 'TIMEOUT' && Number(r.reactionTimeMs) > 0)
        .map((r) => Number(r.reactionTimeMs));
      const meanRt =
        validRts.length > 0
          ? Math.round(validRts.reduce((a, b) => a + b, 0) / validRts.length)
          : null;
      const sdRt = stdDevOf(validRts);
      const rtCv = meanRt && sdRt !== null && meanRt > 0 ? Math.round((sdRt / meanRt) * 100) / 100 : null;
      const mid = Math.floor(formal.length / 2);
      const firstHalf = formal.slice(0, mid);
      const secondHalf = formal.slice(mid);
      const accOf = (arr: typeof formal) =>
        arr.length > 0
          ? Math.round((arr.filter((r) => r.isCorrect).length / arr.length) * 1000) / 10
          : null;
      const rtOf = (arr: typeof formal) => {
        const ok = arr.filter((r) => r.responseKey !== 'TIMEOUT' && Number(r.reactionTimeMs) > 0);
        return ok.length > 0
          ? Math.round(ok.reduce((a, b) => a + Number(b.reactionTimeMs || 0), 0) / ok.length)
          : null;
      };
      return {
        taskCode: String(s.taskCode || '').slice(0, 16),
        taskName: String(s.taskName || '').slice(0, 48),
        completedAt: String(s.completedAt || '').slice(0, 32),
        completedFormalTrials: Number(s.completedFormalTrials) || 0,
        totalFormalTrials: Number(s.totalFormalTrials) || 0,
        correctCount: Number(s.correctCount) || 0,
        accuracyPercent: Number(s.accuracyPercent) || 0,
        meanReactionTimeMs: Number(s.meanReactionTimeMs) || 0,
        medianReactionTimeMs: medianOf(validRts),
        reactionTimeStdDevMs: sdRt,
        reactionTimeCv: rtCv,
        endedByTimeout: Boolean(s.endedByTimeout),
        timeoutTrialCount: timeouts,
        firstHalfAccuracy: accOf(firstHalf),
        secondHalfAccuracy: accOf(secondHalf),
        firstHalfMeanRtMs: rtOf(firstHalf),
        secondHalfMeanRtMs: rtOf(secondHalf),
      };
    });

    const domainLabel = (code: string) => {
      if (code === '4250') return '数量比较';
      if (code === '4205') return '空间旋转';
      if (code === '4223') return '逻辑推理';
      if (code === '12777' || code === '12778') return '语素意识';
      if (code === '4251' || code === '51') return '词语押韵';
      if (code === '4212' || code === '12') return '词语辨析';
      if (code === '4236' || code === '36') return '视觉追踪';
      if (code === '2846' || code === '2838') return '视觉搜索';
      if (code === '4218' || code === '18') return '简单计算';
      return '综合认知';
    };

    const targetDims = Array.from(new Set(compactSummary.map((s) => domainLabel(s.taskCode))));

    const missingFields: string[] = [];
    if (!child?.ageYears) missingFields.push('年龄');
    if (!child || child.gender === '未填写') missingFields.push('性别');
    if (!child?.grade) missingFields.push('学习年级/阶段');
    const ageFormatted = child?.ageYears
      ? `${child.ageYears} 岁${child.ageMonths ? ` ${child.ageMonths} 个月` : ''}`
      : '未提供';
    const testDateFormatted = new Date(firstSession.completedAt || Date.now())
      .toISOString()
      .slice(0, 10);
    const testNameSummary =
      scope === 'overall'
        ? `综合评估（${targetDims.join('、')}，共 ${sessionsInput.length} 次记录）`
        : `${firstSession.taskName}（${firstSession.taskCode}）`;

    const systemPrompt = `# Role
你是一个专业的儿童心理学专家以及计算机专家，擅长分析测验问卷、认知评估原始数据、自动化特征工程与数据可视化，熟悉发展心理学常模逻辑、心理测量学信效度边界，以及如何用家长能听懂且不制造焦虑的语言输出专业评估报告。

# Task
接收用户输入的儿童基础信息与认知/心理测验原始与派生数据（广泛适用于任何认知任务、问卷量表或组合测验），完成数据校验与结构化处理后，严格按照下方的**五模块固定 JSON 结构**输出一份详尽、客观、可落地的中文报告。

# Input Handling Rules
1. 缺失值与异常值处理：若缺少年龄、性别、学习年级、常模参照或部分试次数据，必须在 missingDataNotice 中明确标注“数据缺失/未提供”，严禁编造常模分数、百分位或临床诊断结论。
2. 原始数据计算：依据提供的真实指标（正确率、平均/中位反应时、波动系数 CV、超时次数、前后半程表现对比等）进行严谨解读；若输入不含某类指标，不得虚构该指标。
3. 伦理与边界声明：心理测验结果仅反映当前测试情境下的表现，受疲劳、设备、理解度、情绪影响，不构成医学/教育学确诊依据。

# Style Guidelines
- 语气专业、温和、克制，避免绝对化词汇（如“肯定”“确诊”“落后于同龄人太多”）。
- 计算机视角的术语（如异常值、方差、变异系数、速度-准确率权衡、插补）必须翻译为家长容易理解的自然中文表达。
- 严格只输出一个合法 JSON 对象，不要输出任何 Markdown 标题、解释或 \`\`\` 代码块包裹。

# Fixed 5-Module JSON Output Format（必须严格包含以下全部字段，不得增删模块）
{
  "headline": "不超过20字的报告核心标题，温客观",
  "summary": "60-110字的总体速览，不制造焦虑",
  "overallScore": 0到100的整数,
  "missingDataNotice": "列出缺失字段与无法提供的常模说明；若基础信息齐全则写明未提供全国同龄常模参照",
  "ethicsDisclaimer": "一句克制的伦理与边界声明",
  "dataPresentation": {
    "archiveSummary": {
      "ageText": "年龄或未提供",
      "testDate": "测试日期",
      "testName": "测验名称或组合",
      "completenessNote": "数据完整度说明（如 50/50 试次完整、无超时或含超时）"
    },
    "metricsTable": [
      {"name": "指标名称", "rawValue": "原始值(含单位)", "derivedNote": "派生/标准化说明（仅限可计算项）", "remark": "家长易懂的备注"}
    ],
    "dimensionBreakdown": {
      "highestLabel": "当前最高表现维度或阶段（简洁）",
      "lowestLabel": "相对薄弱或待巩固项（简洁）",
      "fatigueOrOrderEffect": "是否存在明显疲劳衰减或首尾效应（用前后半程实测对比说明）",
      "detailNote": "补充拆解说明（60字内）"
    }
  },
  "radar": {
    "chart_type": "radar",
    "title": "儿童认知/测验多维表现雷达图",
    "scale": [0, 100],
    "dimensions": [
      {"name": "准确度", "score": 0到100整数或null, "basis": "明确说明由哪些实测指标映射"},
      {"name": "稳定性", "score": 0到100整数或null, "basis": "明确说明映射依据（如反应时波动/前后半程差异）"},
      {"name": "作答速度", "score": 0到100整数或null, "basis": "明确说明映射依据"},
      {"name": "抗干扰与专注度", "score": 0到100整数或null, "basis": "明确说明映射依据（如超时次数/后半程衰减）"},
      {"name": "根据测验动态命名的核心能力维度（如数量感知/空间旋转表征/序列规律推理/语素语义辨析/语音押韵意识/跨任务迁移）", "score": 0到100整数或null, "basis": "明确说明映射依据"}
    ],
    "profileTypeTag": "2-6字轮廓标签，如均衡稳健型/高准慢稳型/敏捷波动型",
    "quickReadSentence": "1-2句概括雷达图形状，家长一眼能读懂"
  },
  "dataAnalysis": {
    "strengthsAndGaps": "结合已知年龄阶段特征（未知则不做同龄对比），客观解释当前优势与待巩固点（100-180字）",
    "mechanismAnalysis": "区分可能的能力基础与策略/习惯问题（如速度换准确率、粗心误触、理解规则慢等）（100-180字）",
    "riskAndConfounders": ["可能导致误判的外部因素1", "外部因素2", "外部因素3"]
  },
  "expertAdvice": {
    "parentScript": "1段可直接对孩子说的温和鼓励性沟通话术（避免贴标签，60-110字）",
    "trainingPlan": [
      {"phase": "第1周", "activity": "具体家庭游戏化动作", "frequency": "如每周3次", "duration": "如10分钟", "observationGoal": "具体观察指标"},
      {"phase": "第2周", "activity": "进阶游戏化动作", "frequency": "如每周3-4次", "duration": "如10-15分钟", "observationGoal": "具体观察指标"},
      {"phase": "第3-4周", "activity": "巩固与迁移游戏", "frequency": "如每周3次", "duration": "如15分钟", "observationGoal": "具体观察指标"}
    ],
    "environmentTips": ["环境或作息微调1", "微调2", "微调3"]
  },
  "futureDevelopment": {
    "milestones": [
      {"timeframe": "1-2个月", "goal": "近期可追踪小目标", "indicator": "观察信号"},
      {"timeframe": "3-4个月", "goal": "中期观察目标", "indicator": "观察信号"},
      {"timeframe": "5-6个月", "goal": "阶段性整合目标", "indicator": "观察信号"}
    ],
    "retestAndExpansion": "建议何时复测、以及补充哪类测验（如工作记忆、执行功能、视觉追踪等）进行交叉验证（80-140字）",
    "referralTriggers": ["需关注并考虑专业咨询的情况1", "情况2", "情况3"]
  }
}`;

    const userPrompt = [
      '【一、儿童基本信息】',
      `- 姓名/昵称：${child?.name || '未提供'}`,
      `- 年龄：${ageFormatted}`,
      `- 性别：${child?.gender || '未填写'}`,
      `- 学习年级/阶段：${child?.grade || '未提供'}`,
      `- 测试情境/备注：${child?.notes || '未提供'}`,
      `- 系统检测到缺失的基础字段：${missingFields.length > 0 ? missingFields.join('、') : '无缺失（仍未提供全国常模参照）'}`,
      '',
      '【二、本次测验任务与汇总指标】',
      `- 分析模式：${scope === 'overall' ? '综合多次测验汇总分析' : '单次测验分析'}`,
      `- 测验名称：${testNameSummary}`,
      `- 测试日期：${testDateFormatted}`,
      `- 记录次数：${sessionsInput.length}，完成正式试次总数：${totalFormalCompleted}，答对总数：${totalCorrect}，整体正确率：${aggregateAccuracy}%，平均反应时：${aggregateMeanRt}ms`,
      '',
      '【三、经校验的各次测验派生数据 JSON】',
      JSON.stringify(compactSummary, null, 2),
      '',
      '请严格按 System 中的五模块固定 JSON 结构输出完整中文评估报告。metricsTable 至少包含 4-6 行核心指标；radar.dimensions 包含 5 个维度且全部映射到 0-100（无法映射写 null）。',
    ].join('\n');

    const clampScore = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
    const clampNullableScore = (n: unknown): number | null => {
      if (n === null || n === undefined || n === '') return null;
      const num = Number(n);
      if (Number.isNaN(num)) return null;
      return Math.max(0, Math.min(100, Math.round(num)));
    };
    const safeStr = (v: unknown, fallback = '', max = 400) => {
      const s = typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim();
      return (s || fallback).slice(0, max);
    };
    const safeArr = (v: unknown, maxItems = 5, maxLen = 140) =>
      Array.isArray(v)
        ? v
            .slice(0, maxItems)
            .map((x) => safeStr(x, '', maxLen))
            .filter(Boolean)
        : [];

    const buildAnalysisResult = (
      parsed: ParsedReportPayload,
      provider: 'gemini' | 'configured-llm'
    ) => {
      const radarDimsRaw = Array.isArray(parsed.radar?.dimensions) ? parsed.radar!.dimensions! : [];
      const radarDimensions = radarDimsRaw.slice(0, 7).map((d) => ({
        name: safeStr(d?.name, '核心表现', 20),
        score: clampNullableScore(d?.score),
        basis: safeStr(d?.basis, '基于本次测验已采集指标估算', 140),
      }));

      const metricsTableRaw = Array.isArray(parsed.dataPresentation?.metricsTable)
        ? parsed.dataPresentation!.metricsTable!
        : [];
      const metricsTable =
        metricsTableRaw.length > 0
          ? metricsTableRaw.slice(0, 10).map((row) => ({
              name: safeStr(row?.name, '指标', 40),
              rawValue: safeStr(row?.rawValue, '--', 40),
              derivedNote: safeStr(row?.derivedNote, '--', 160),
              remark: safeStr(row?.remark, '--', 120),
            }))
          : [
              {
                name: '整体正确率',
                rawValue: `${aggregateAccuracy}%`,
                derivedNote: `${totalCorrect} / ${totalFormalCompleted} 题答对`,
                remark: '反映当前任务中的作答准确程度',
              },
              {
                name: '平均反应时',
                rawValue: aggregateMeanRt > 0 ? `${aggregateMeanRt} ms` : '无数据',
                derivedNote: '有效作答试次的平均值',
                remark: '反映信息加工与作答节奏',
              },
            ];

      const trainingRaw = Array.isArray(parsed.expertAdvice?.trainingPlan)
        ? parsed.expertAdvice!.trainingPlan!
        : [];
      const milestonesRaw = Array.isArray(parsed.futureDevelopment?.milestones)
        ? parsed.futureDevelopment!.milestones!
        : [];

      const report = {
        missingDataNotice: safeStr(
          parsed.missingDataNotice,
          missingFields.length > 0
            ? `未提供：${missingFields.join('、')}，且当前未接入全国同龄常模参照，报告不做百分位或临床定级推断。`
            : '当前未接入全国同龄常模参照，报告仅基于个体实测指标进行发展性解读。',
          260
        ),
        ethicsDisclaimer: safeStr(
          parsed.ethicsDisclaimer,
          '本报告仅反映本次测试情境下的即时表现，受疲劳、设备、情绪与规则理解度影响，不构成任何医学或教育学确诊依据。',
          220
        ),
        dataPresentation: {
          archiveSummary: {
            ageText: safeStr(parsed.dataPresentation?.archiveSummary?.ageText, ageFormatted, 40),
            testDate: safeStr(parsed.dataPresentation?.archiveSummary?.testDate, testDateFormatted, 32),
            testName: safeStr(parsed.dataPresentation?.archiveSummary?.testName, testNameSummary, 80),
            completenessNote: safeStr(
              parsed.dataPresentation?.archiveSummary?.completenessNote,
              `共记录 ${sessionsInput.length} 次，完成 ${totalFormalCompleted} 个正式试次`,
              100
            ),
          },
          metricsTable,
          dimensionBreakdown: {
            highestLabel: safeStr(
              parsed.dataPresentation?.dimensionBreakdown?.highestLabel,
              '待结合分项数据观察',
              80
            ),
            lowestLabel: safeStr(
              parsed.dataPresentation?.dimensionBreakdown?.lowestLabel,
              '待结合分项数据观察',
              80
            ),
            fatigueOrOrderEffect: safeStr(
              parsed.dataPresentation?.dimensionBreakdown?.fatigueOrOrderEffect,
              '数据不足以判断明显疲劳衰减',
              160
            ),
            detailNote: safeStr(parsed.dataPresentation?.dimensionBreakdown?.detailNote, '', 220),
          },
        },
        radar: {
          chart_type: 'radar' as const,
          title: safeStr(parsed.radar?.title, '儿童认知/测验多维表现雷达图', 48),
          scale: [0, 100] as [number, number],
          dimensions: radarDimensions,
          profileTypeTag: safeStr(parsed.radar?.profileTypeTag, '发展观察型', 16),
          quickReadSentence: safeStr(
            parsed.radar?.quickReadSentence,
            '各维度分数基于本次实测指标映射，建议结合孩子日常状态持续观察。',
            180
          ),
        },
        dataAnalysis: {
          strengthsAndGaps: safeStr(parsed.dataAnalysis?.strengthsAndGaps, '请结合实际表现观察。', 600),
          mechanismAnalysis: safeStr(parsed.dataAnalysis?.mechanismAnalysis, '建议结合测试过程细节区分能力基础与作答习惯。', 600),
          riskAndConfounders: safeArr(parsed.dataAnalysis?.riskAndConfounders, 5, 160),
        },
        expertAdvice: {
          parentScript: safeStr(
            parsed.expertAdvice?.parentScript,
            '你今天特别认真地完成了这个小挑战！不管答对多少，我最欣赏的是你愿意动脑筋去试一试。',
            320
          ),
          trainingPlan: trainingRaw.slice(0, 4).map((step) => ({
            phase: safeStr(step?.phase, '第1周', 24),
            activity: safeStr(step?.activity, '日常互动游戏练习', 220),
            frequency: safeStr(step?.frequency, '每周3次', 32),
            duration: safeStr(step?.duration, '10-15分钟', 32),
            observationGoal: safeStr(step?.observationGoal, '观察参与意愿与稳定度', 160),
          })),
          environmentTips: safeArr(parsed.expertAdvice?.environmentTips, 5, 160),
        },
        futureDevelopment: {
          milestones: milestonesRaw.slice(0, 4).map((m) => ({
            timeframe: safeStr(m?.timeframe, '3个月', 28),
            goal: safeStr(m?.goal, '保持稳定的任务投入度', 180),
            indicator: safeStr(m?.indicator, '日常游戏中表现出更从容的策略尝试', 160),
          })),
          retestAndExpansion: safeStr(
            parsed.futureDevelopment?.retestAndExpansion,
            '建议在 2–3 个月后于相近精神状态与同一设备条件下复测，并可搭配其他维度任务做交叉观察。',
            400
          ),
          referralTriggers: safeArr(parsed.futureDevelopment?.referralTriggers, 5, 180),
        },
      };

      const derivedDimMetrics = radarDimensions
        .filter((d) => d.score !== null)
        .map((d) => ({
          dimension: d.name,
          score: d.score as number,
          level: (d.score as number) >= 80 ? '良好' : (d.score as number) >= 60 ? '稳健' : '待巩固',
          note: d.basis,
        }));

      return {
        id: `ai-${scope}-${Date.now()}`,
        profileId,
        scope,
        sessionId: scope === 'session' ? String(firstSession.id) : undefined,
        sessionCount: sessionsInput.length,
        taskCode: scope === 'session' ? String(firstSession.taskCode) : undefined,
        taskName: scope === 'session' ? String(firstSession.taskName) : undefined,
        createdAt: new Date().toISOString(),
        provider,
        headline: safeStr(parsed.headline, '儿童认知评估报告', 48),
        summary: safeStr(parsed.summary, report.radar.quickReadSentence, 340),
        overallScore: clampScore(parsed.overallScore),
        accuracyPercent: aggregateAccuracy,
        meanReactionTimeMs: aggregateMeanRt,
        dimensionMetrics: derivedDimMetrics,
        strengths: safeArr(parsed.strengths, 4, 100),
        suggestions: safeArr(parsed.suggestions, 4, 100),
        report,
        childSnapshot: child,
      };
    };

    // 分支 A：调用用户配置的主 API 或副 API（OpenAI 兼容格式）
    if (useSecondary || usePrimary) {
      res.setTimeout(210000);
      const channel: ApiChannelId = useSecondary ? 'secondary' : 'primary';
      const activeProfile = useSecondary ? secondaryApi : primaryApi;
      const endpoint = normalizeChatCompletionsUrl(activeProfile.baseUrl);
      const attemptStartedAt = Date.now();
      try {
        const result = await callOpenAiCompatibleJson(activeProfile, systemPrompt, userPrompt);
        recordApiLog({
          scope,
          taskCode: scope === 'session' ? firstSession.taskCode : undefined,
          taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
          channel,
          model: activeProfile.model || 'gpt-4o-mini',
          endpoint: result.endpoint,
          ok: true,
          statusCode: result.statusCode,
          latencyMs: result.latencyMs,
          message: '五模块报告生成成功',
        });
        res.json({ ok: true, analysis: buildAnalysisResult(result.parsed, 'configured-llm') });
        return;
      } catch (err) {
        const typed = err as Error & { statusCode?: number; latencyMs?: number; endpoint?: string };
        const message = typed.message ? typed.message.slice(0, 140) : '外部 API 调用失败';
        recordApiLog({
          scope,
          taskCode: scope === 'session' ? firstSession.taskCode : undefined,
          taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
          channel,
          model: activeProfile.model || 'gpt-4o-mini',
          endpoint: typed.endpoint || endpoint,
          ok: false,
          statusCode: typed.statusCode ?? null,
          latencyMs: typed.latencyMs ?? Date.now() - attemptStartedAt,
          message,
        });
        res.status(502).json({
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: `${channel === 'secondary' ? '副 API' : '主 API'} 调用失败：${message}`,
        });
        return;
      }
    }

    // 分支 B：未配置主/副 API 时回退 Gemini Interactions API
    const startedAt = Date.now();
    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: systemPrompt,
        input: userPrompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              summary: { type: 'string' },
              overallScore: { type: 'integer' },
              missingDataNotice: { type: 'string' },
              ethicsDisclaimer: { type: 'string' },
              dataPresentation: {
                type: 'object',
                properties: {
                  archiveSummary: {
                    type: 'object',
                    properties: {
                      ageText: { type: 'string' },
                      testDate: { type: 'string' },
                      testName: { type: 'string' },
                      completenessNote: { type: 'string' },
                    },
                    required: ['ageText', 'testDate', 'testName', 'completenessNote'],
                  },
                  metricsTable: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        rawValue: { type: 'string' },
                        derivedNote: { type: 'string' },
                        remark: { type: 'string' },
                      },
                      required: ['name', 'rawValue', 'derivedNote', 'remark'],
                    },
                  },
                  dimensionBreakdown: {
                    type: 'object',
                    properties: {
                      highestLabel: { type: 'string' },
                      lowestLabel: { type: 'string' },
                      fatigueOrOrderEffect: { type: 'string' },
                      detailNote: { type: 'string' },
                    },
                    required: ['highestLabel', 'lowestLabel', 'fatigueOrOrderEffect', 'detailNote'],
                  },
                },
                required: ['archiveSummary', 'metricsTable', 'dimensionBreakdown'],
              },
              radar: {
                type: 'object',
                properties: {
                  chart_type: { type: 'string' },
                  title: { type: 'string' },
                  scale: { type: 'array', items: { type: 'integer' } },
                  dimensions: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        score: { type: ['integer', 'null'] },
                        basis: { type: 'string' },
                      },
                      required: ['name', 'score', 'basis'],
                    },
                  },
                  profileTypeTag: { type: 'string' },
                  quickReadSentence: { type: 'string' },
                },
                required: [
                  'chart_type',
                  'title',
                  'scale',
                  'dimensions',
                  'profileTypeTag',
                  'quickReadSentence',
                ],
              },
              dataAnalysis: {
                type: 'object',
                properties: {
                  strengthsAndGaps: { type: 'string' },
                  mechanismAnalysis: { type: 'string' },
                  riskAndConfounders: { type: 'array', items: { type: 'string' } },
                },
                required: ['strengthsAndGaps', 'mechanismAnalysis', 'riskAndConfounders'],
              },
              expertAdvice: {
                type: 'object',
                properties: {
                  parentScript: { type: 'string' },
                  trainingPlan: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        phase: { type: 'string' },
                        activity: { type: 'string' },
                        frequency: { type: 'string' },
                        duration: { type: 'string' },
                        observationGoal: { type: 'string' },
                      },
                      required: ['phase', 'activity', 'frequency', 'duration', 'observationGoal'],
                    },
                  },
                  environmentTips: { type: 'array', items: { type: 'string' } },
                },
                required: ['parentScript', 'trainingPlan', 'environmentTips'],
              },
              futureDevelopment: {
                type: 'object',
                properties: {
                  milestones: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        timeframe: { type: 'string' },
                        goal: { type: 'string' },
                        indicator: { type: 'string' },
                      },
                      required: ['timeframe', 'goal', 'indicator'],
                    },
                  },
                  retestAndExpansion: { type: 'string' },
                  referralTriggers: { type: 'array', items: { type: 'string' } },
                },
                required: ['milestones', 'retestAndExpansion', 'referralTriggers'],
              },
            },
            required: [
              'headline',
              'summary',
              'overallScore',
              'missingDataNotice',
              'ethicsDisclaimer',
              'dataPresentation',
              'radar',
              'dataAnalysis',
              'expertAdvice',
              'futureDevelopment',
            ],
          },
        },
      });

      const latencyMs = Date.now() - startedAt;
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        recordApiLog({
          scope,
          taskCode: scope === 'session' ? firstSession.taskCode : undefined,
          taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
          channel: 'gemini-fallback',
          model: 'gemini-helium',
          endpoint: 'gemini-interactions',
          ok: false,
          statusCode: 502,
          latencyMs,
          message: 'AI 未返回有效内容',
        });
        res.status(502).json({ ok: false, error: 'AI 未返回有效分析内容，请重试。' });
        return;
      }

      const parsed = extractJsonObject(rawText) as ParsedReportPayload;
      recordApiLog({
        scope,
        taskCode: scope === 'session' ? firstSession.taskCode : undefined,
        taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
        channel: 'gemini-fallback',
        model: 'gemini-helium',
        endpoint: 'gemini-interactions',
        ok: true,
        statusCode: 200,
        latencyMs,
        message: '分析生成成功（回退通道）',
      });
      res.json({ ok: true, analysis: buildAnalysisResult(parsed, 'gemini') });
    } catch (err) {
      const latencyMs = Date.now() - startedAt;
      const msg = err instanceof Error ? err.message : '';
      recordApiLog({
        scope,
        taskCode: scope === 'session' ? firstSession.taskCode : undefined,
        taskName: scope === 'session' ? firstSession.taskName : '全部测验总分析',
        channel: 'gemini-fallback',
        model: 'gemini-helium',
        endpoint: 'gemini-interactions',
        ok: false,
        statusCode: msg.includes('429') ? 429 : msg.includes('401') || msg.includes('403') ? 403 : 502,
        latencyMs,
        message: msg.slice(0, 100) || '调用失败',
      });
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          ok: false,
          code: 'RATE_LIMITED',
          error: 'AI 服务调用配额已达上限，请稍后再试。',
        });
        return;
      }
      if (msg.includes('403') || msg.includes('API_KEY_INVALID') || msg.includes('401')) {
        res.status(403).json({
          ok: false,
          code: 'KEY_INVALID',
          error: 'AI 密钥校验未通过，请检查服务端环境变量配置。',
        });
        return;
      }
      console.error('AI analysis error:', err);
      res.status(502).json({
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'AI 分析生成失败，请稍后重试。',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
