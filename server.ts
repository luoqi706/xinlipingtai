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
