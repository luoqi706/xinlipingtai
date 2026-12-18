import { AssessmentModule } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_montessori_sunlight_1797602617308.jpg';
export const BLOCKS_IMAGE_URL = '/src/assets/images/editorial_child_blocks_1797602613076.jpg';
export const READING_IMAGE_URL = '/src/assets/images/editorial_parent_reading_1797602613316.jpg';

export const AGE_FILTER_TABS: Array<{ id: 'all' | '0-18m' | '18-36m' | '3-6y'; label: string }> = [
  { id: 'all', label: '全部阶段' },
  { id: '0-18m', label: '0–18 月龄' },
  { id: '18-36m', label: '18–36 月龄' },
  { id: '3-6y', label: '3–6 岁学前' },
];

/**
 * 测评项目框架槽位（不预置具体测试题目，题目由研发人员在后台工作台编写注入）
 */
export const INITIAL_ASSESSMENT_MODULES: AssessmentModule[] = [
  {
    id: 'slot-cognitive-exploration',
    code: 'MOD-01',
    title: '感知觉与认知探索架构',
    ageBand: '0-18m',
    ageLabel: '0–18 个月',
    domain: '认知发展',
    theoreticalBasis: '皮亚杰感知运动阶段理论',
    estimatedMinutes: 8,
    plannedItemCount: 18,
    summary: '面向婴儿早期客体永久性、因果探索及多感官注意分配的观察记录框架，待后台注入标准化题目条目。',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    updatedAt: '2026-12-18',
  },
  {
    id: 'slot-attachment-emotion',
    code: 'MOD-02',
    title: '情绪调节与依恋安全感架构',
    ageBand: '18-36m',
    ageLabel: '18–36 个月',
    domain: '情绪与依恋',
    theoreticalBasis: '鲍尔比依恋理论与安斯沃斯评估维度',
    estimatedMinutes: 10,
    plannedItemCount: 24,
    summary: '覆盖分离焦虑反应、陌生情境应对与照料者安抚效能的评估容器，题库结构预留支持李克特 5 点量表。',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    updatedAt: '2026-12-18',
  },
  {
    id: 'slot-language-communication',
    code: 'MOD-03',
    title: '语言理解与早期表达发展架构',
    ageBand: '18-36m',
    ageLabel: '18–36 个月',
    domain: '语言沟通',
    theoreticalBasis: '维果茨基社会交互言语发展框架',
    estimatedMinutes: 9,
    plannedItemCount: 20,
    summary: '评估共同注意、指令理解广度与词汇组合萌芽的模块化接口，支持后续接入常模百分位比对。',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    updatedAt: '2026-12-18',
  },
  {
    id: 'slot-executive-focus',
    code: 'MOD-04',
    title: '专注力与执行功能发展架构',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '执行功能',
    theoreticalBasis: '工作记忆、抑制控制与认知灵活性三元模型',
    estimatedMinutes: 12,
    plannedItemCount: 28,
    summary: '聚焦学龄前儿童任务持续性、规则切换与延迟满足行为表现的测评框架，等待后台量表参数绑定。',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    updatedAt: '2026-12-18',
  },
  {
    id: 'slot-social-prosocial',
    code: 'MOD-05',
    title: '同伴交往与亲社会行为架构',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '社会性发展',
    theoreticalBasis: '埃里克森心理社会发展与心理理论（ToM）',
    estimatedMinutes: 11,
    plannedItemCount: 22,
    summary: '用于观察入园适应期合作分享、情绪共情与冲突解决策略的量表槽位，预留情境选择题扩展接口。',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    updatedAt: '2026-12-18',
  },
];

export const REPORT_DIMENSIONS_BLUEPRINT = [
  { key: 'cognitive', label: '认知与问题解决', normSlot: 'P50 常模基线槽位', desc: '映射空间探索、因果推理与概念分类指标' },
  { key: 'emotion', label: '情绪识别与调节', normSlot: '稳定性指数槽位', desc: '映射挫折耐受度与照料者共情响应匹配度' },
  { key: 'language', label: '语言输入与表达', normSlot: '月龄表达常模槽位', desc: '映射语义理解广度与主动叙事意愿' },
  { key: 'executive', label: '专注与执行控制', normSlot: '注意持续时长槽位', desc: '映射工作记忆负载与冲动抑制表现' },
  { key: 'social', label: '社会性与同伴互动', normSlot: '亲社会倾向槽位', desc: '映射轮流等待、共情反馈与边界意识' },
];

export const METHODOLOGY_PILLARS = [
  {
    index: '01',
    title: '发展心理学专业量表解耦',
    detail: '题库编排与前端展示完全解耦。心理研发团队可在后台独立维护题干、反向计分权重与年龄常模，前端仅按标准 JSON Schema 动态渲染。',
  },
  {
    index: '02',
    title: '多维成长大数据常模建模',
    detail: '预留标准化数据采集向量接口，支持按月龄段、家庭养育场景进行匿名化样本聚类与百分位区间对照分析。',
  },
  {
    index: '03',
    title: '科学育儿建议生成管线',
    detail: '报告框架分为「阶段发展画像」「日常亲子微行动」「家庭环境优化建议」三大结构化插槽，直连后台分析与大模型网关。',
  },
  {
    index: '04',
    title: '儿童隐私与安全密钥隔离',
    detail: 'API 密钥严格托管于服务端环境变量与 Express 代理路由，前端不触碰任何敏感凭据，保障未成年人数据采集边界。',
  },
];

export const API_CONTRACT_SNIPPET = `// src/services/apiClient.ts — 预留接口调用契约示例
export interface AssessmentSubmitPayload {
  moduleId: string;
  childAgeMonths: number;
  answers: Record<string, number | string>;
  submittedAt: string;
}

export interface BigDataReportResponse {
  status: 'ok' | 'framework_placeholder';
  dimensionScores?: Array<{
    dimension: string;
    rawScore: number;
    normPercentile: number;
  }>;
  parentingRecommendations?: Array<{
    title: string;
    actionSteps: string[];
    frequencyLabel: string;
  }>;
}`;
