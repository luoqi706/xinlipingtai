import { GoogleGenAI } from '@google/genai';
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface IntegrationSlotConfig {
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
}

// 服务端内存保留的接口槽位配置（密钥本身严格读取 process.env，不落盘前端）
let integrationSlots: IntegrationSlotConfig[] = [
  {
    id: 'psychology-norm-engine',
    name: '幼儿发展常模与大数据评分引擎',
    purpose: '接收量表原始作答向量，计算同龄段百分位常模与各发展维度得分',
    baseUrl: process.env.PSYCHOLOGY_ENGINE_BASE_URL || 'https://api.your-domain.com/v1',
    endpointPath: '/assessments/evaluate',
    authHeader: 'Authorization',
    envKeyName: 'PSYCHOLOGY_ENGINE_API_KEY',
    modelOrEngineId: 'chuuhe-norm-v1',
    timeoutMs: 8000,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'parenting-report-generator',
    name: '科学育儿建议生成接口',
    purpose: '依据多维测评指标与家庭教养背景，生成结构化育儿指导建议',
    baseUrl: 'https://api.your-domain.com/v1',
    endpointPath: '/reports/synthesize',
    authHeader: 'X-API-Key',
    envKeyName: 'REPORT_LLM_API_KEY',
    modelOrEngineId: 'parenting-advisor-reserved',
    timeoutMs: 15000,
    updatedAt: new Date().toISOString(),
  },
];

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // 1. 服务健康检查与环境变量密钥绑定状态（仅返回是否已配置布尔值，绝不泄露密钥）
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      envBindings: {
        GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
        PSYCHOLOGY_ENGINE_API_KEY: Boolean(process.env.PSYCHOLOGY_ENGINE_API_KEY),
        REPORT_LLM_API_KEY: Boolean(process.env.REPORT_LLM_API_KEY),
      },
    });
  });

  // 1b. 研发后台口令校验
  app.post('/api/admin/verify', (req, res) => {
    const { password } = req.body as { password?: string };
    const expectedPassword = '123456ssd';
    if (typeof password === 'string' && password.trim() === expectedPassword) {
      res.json({ ok: true });
      return;
    }
    res.status(401).json({ ok: false, error: '密码错误' });
  });

  // 2. 获取预留 API 接口槽位配置
  app.get('/api/config/integrations', (_req, res) => {
    const safeSlots = integrationSlots.map((slot) => ({
      ...slot,
      keyBoundInEnv: Boolean(process.env[slot.envKeyName]),
    }));
    res.json({ slots: safeSlots });
  });

  // 3. 更新预留 API 接口端点配置（不持久化明文密钥，密钥通过环境变量注入）
  app.post('/api/config/integrations', (req, res) => {
    const { slots } = req.body as { slots?: IntegrationSlotConfig[] };
    if (!Array.isArray(slots)) {
      res.status(400).json({ error: '无效的接口配置格式' });
      return;
    }

    integrationSlots = slots.map((item) => ({
      id: String(item.id || '').slice(0, 64),
      name: String(item.name || '').slice(0, 120),
      purpose: String(item.purpose || '').slice(0, 240),
      baseUrl: String(item.baseUrl || '').slice(0, 240),
      endpointPath: String(item.endpointPath || '').slice(0, 160),
      authHeader: String(item.authHeader || 'Authorization').slice(0, 64),
      envKeyName: String(item.envKeyName || '').replace(/[^A-Z0-9_]/g, '').slice(0, 64),
      modelOrEngineId: String(item.modelOrEngineId || '').slice(0, 80),
      timeoutMs: Math.min(Math.max(Number(item.timeoutMs) || 8000, 1000), 60000),
      updatedAt: new Date().toISOString(),
    }));

    res.json({
      ok: true,
      updatedAt: new Date().toISOString(),
      slots: integrationSlots.map((slot) => ({
        ...slot,
        keyBoundInEnv: Boolean(process.env[slot.envKeyName]),
      })),
    });
  });

  // 4. 接口连通性与契约预检探针
  app.post('/api/integrations/test-ping', async (req, res) => {
    const { slotId, baseUrl, endpointPath } = req.body as {
      slotId?: string;
      baseUrl?: string;
      endpointPath?: string;
    };

    const targetSlot = integrationSlots.find((s) => s.id === slotId);
    const resolvedBase = baseUrl || targetSlot?.baseUrl || '';
    const resolvedPath = endpointPath || targetSlot?.endpointPath || '';
    const envKeyName = targetSlot?.envKeyName || 'PSYCHOLOGY_ENGINE_API_KEY';
    const hasEnvKey = Boolean(process.env[envKeyName]);

    if (!resolvedBase || resolvedBase.includes('your-domain.com') || resolvedBase.includes('example.com')) {
      res.json({
        reachable: false,
        mode: 'contract-ready',
        message: '当前为预留占位地址。请填入真实后端分析服务 URL，并在服务端环境变量中设置密钥后发起联调。',
        targetUrl: `${resolvedBase}${resolvedPath}`,
        envKeyBound: hasEnvKey,
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const targetUrl = `${resolvedBase.replace(/\/+$/, '')}/${resolvedPath.replace(/^\/+/, '')}`;
      const response = await fetch(targetUrl, {
        method: 'HEAD',
        signal: controller.signal,
      }).catch(() => null);
      clearTimeout(timer);

      res.json({
        reachable: Boolean(response),
        statusCode: response?.status ?? null,
        mode: response ? 'live-endpoint' : 'unreachable',
        message: response
          ? `已触达目标接口（HTTP ${response.status}），可继续完善鉴权请求体联调。`
          : '未能连接到目标地址，请检查服务是否启动或网络可达性。',
        targetUrl,
        envKeyBound: hasEnvKey,
      });
    } catch {
      res.status(500).json({
        reachable: false,
        mode: 'error',
        message: '接口探针执行异常，请检查 URL 格式。',
      });
    }
  });

  // 5. 预留测评提交与报告分析网关（当前返回标准框架占位响应）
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
      message: '前端作答数据已成功送达 /api/assessments/submit 网关。待接入真实心理常模引擎与报告 API 后即可返回完整报告。',
    });
  });

  // 6. AI 认知分析生成接口（服务端调用 Gemini Interactions API，密钥不暴露给浏览器）
  app.post('/api/analysis/generate', async (req, res) => {
    const body = req.body as {
      scope?: 'session' | 'overall';
      profileId?: string;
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

    if (sessionsInput.length === 0) {
      res.status(400).json({ ok: false, error: '没有可用于分析的测验记录。' });
      return;
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const hasGeminiKey = Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY');
    if (!hasGeminiKey) {
      res.status(503).json({
        ok: false,
        code: 'AI_KEY_UNCONFIGURED',
        error: '服务端尚未配置 AI 密钥（GEMINI_API_KEY），暂无法生成 AI 分析。',
      });
      return;
    }

    // 精确统计各维度与整体指标（避免模型自行心算偏差）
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

    const compactSummary = sessionsInput.map((s) => {
      const formal = Array.isArray(s.records)
        ? s.records.filter((r) => r.phase === 'formal')
        : [];
      const timeouts = formal.filter((r) => r.responseKey === 'TIMEOUT').length;
      const mid = Math.floor(formal.length / 2);
      const firstHalf = formal.slice(0, mid);
      const secondHalf = formal.slice(mid);
      const accOf = (arr: typeof formal) =>
        arr.length > 0
          ? Math.round((arr.filter((r) => r.isCorrect).length / arr.length) * 1000) / 10
          : null;
      const rtOf = (arr: typeof formal) => {
        const ok = arr.filter((r) => r.responseKey !== 'TIMEOUT');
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
      return '综合认知';
    };

    const targetDims = Array.from(
      new Set(compactSummary.map((s) => domainLabel(s.taskCode)))
    );

    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const prompt = [
        `分析模式：${scope === 'overall' ? '综合多次测验汇总分析' : '单次测验分析'}`,
        `涉及任务维度：${targetDims.join('、')}`,
        `汇总统计：共 ${sessionsInput.length} 次记录，完成正式试次 ${totalFormalCompleted}，答对 ${totalCorrect}，整体正确率 ${aggregateAccuracy}%，平均反应时 ${aggregateMeanRt}ms。`,
        `详细数据 JSON：${JSON.stringify(compactSummary)}`,
        '请基于以上实测行为数据（正确率、反应时、前后半程波动、超时情况）给出克制、客观、数据导向的中文认知表现分析，不夸大、不下临床诊断结论，避免空话。',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          '你是儿童发展心理学数据分析助手。请严格基于输入的实验作答指标输出简洁、专业、易读的 JSON 分析结果。headline 不超过 18 字，summary 不超过 120 字，dimensionMetrics 按输入涉及的维度生成（score 为 0-100 整数，level 仅用“良好”“稳健”“待巩固”三档之一，note 不超过 32 字），strengths 与 suggestions 各 2 到 3 条，每条不超过 30 字。',
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              summary: { type: 'string' },
              overallScore: { type: 'integer' },
              dimensionMetrics: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    dimension: { type: 'string' },
                    score: { type: 'integer' },
                    level: { type: 'string' },
                    note: { type: 'string' },
                  },
                  required: ['dimension', 'score', 'level', 'note'],
                },
              },
              strengths: {
                type: 'array',
                items: { type: 'string' },
              },
              suggestions: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: [
              'headline',
              'summary',
              'overallScore',
              'dimensionMetrics',
              'strengths',
              'suggestions',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ ok: false, error: 'AI 未返回有效分析内容，请重试。' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        headline: string;
        summary: string;
        overallScore: number;
        dimensionMetrics: Array<{ dimension: string; score: number; level: string; note: string }>;
        strengths: string[];
        suggestions: string[];
      };

      const clampScore = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

      const analysis = {
        id: `ai-${scope}-${Date.now()}`,
        profileId,
        scope,
        sessionId: scope === 'session' ? String(sessionsInput[0].id) : undefined,
        sessionCount: sessionsInput.length,
        taskCode: scope === 'session' ? String(sessionsInput[0].taskCode) : undefined,
        taskName: scope === 'session' ? String(sessionsInput[0].taskName) : undefined,
        createdAt: new Date().toISOString(),
        provider: 'gemini' as const,
        headline: String(parsed.headline || '认知表现分析').slice(0, 40),
        summary: String(parsed.summary || '').slice(0, 320),
        overallScore: clampScore(parsed.overallScore),
        accuracyPercent: aggregateAccuracy,
        meanReactionTimeMs: aggregateMeanRt,
        dimensionMetrics: Array.isArray(parsed.dimensionMetrics)
          ? parsed.dimensionMetrics.slice(0, 6).map((m) => ({
              dimension: String(m.dimension || '').slice(0, 24),
              score: clampScore(m.score),
              level: String(m.level || '稳健').slice(0, 12),
              note: String(m.note || '').slice(0, 80),
            }))
          : [],
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.slice(0, 4).map((s) => String(s).slice(0, 80))
          : [],
        suggestions: Array.isArray(parsed.suggestions)
          ? parsed.suggestions.slice(0, 4).map((s) => String(s).slice(0, 80))
          : [],
      };

      res.json({ ok: true, analysis });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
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
