import { AssessmentModule } from '../types';

export const AGE_FILTER_TABS: Array<{ id: 'all' | '0-18m' | '18-36m' | '3-6y'; label: string }> = [
  { id: 'all', label: '全部' },
  { id: '0-18m', label: '0–18M' },
  { id: '18-36m', label: '18–36M' },
  { id: '3-6y', label: '3–6Y' },
];

export const INITIAL_ASSESSMENT_MODULES: AssessmentModule[] = [
  {
    id: 'dzbj-4250',
    code: '4250',
    title: '点阵比较',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '数量比较',
    theoreticalBasis: '',
    estimatedMinutes: 3,
    plannedItemCount: 52,
    summary: '',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    runnerType: 'dot-comparison',
    thumbnailUrl: '/assets/aistudio/dzbj-p-1_81cb709d.png',
    updatedAt: '2026-12-20',
  },
  {
    id: 'swxlxz-4205',
    code: '4205',
    title: '三维心理旋转',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '空间旋转',
    theoreticalBasis: '',
    estimatedMinutes: 10,
    plannedItemCount: 52,
    summary: '',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    runnerType: 'mental-rotation',
    thumbnailUrl: '/assets/aistudio/swxlxz-f-__3__184dc5dc.png',
    updatedAt: '2026-12-20',
  },
  {
    id: 'szxltl-4223',
    code: '4223',
    title: '数字序列推理',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '逻辑推理',
    theoreticalBasis: '',
    estimatedMinutes: 10,
    plannedItemCount: 52,
    summary: '',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    runnerType: 'number-sequence',
    thumbnailUrl: '/assets/aistudio/szxltl-p-1_db388bd6.png',
    updatedAt: '2026-12-21',
  },
  {
    id: 'ysys-12777',
    code: '12777',
    title: '语素意识测验',
    ageBand: '3-6y',
    ageLabel: '3–6 岁',
    domain: '语素意识',
    theoreticalBasis: '',
    estimatedMinutes: 10,
    plannedItemCount: 45,
    summary: '',
    questions: [],
    publishedToParents: true,
    isSystemSlot: true,
    runnerType: 'morpheme-awareness',
    thumbnailUrl: '/assets/aistudio/ysys-001_b6b2b6c4.png',
    updatedAt: '2026-12-21',
  },
];

export const API_CONTRACT_SNIPPET = `export interface AssessmentSubmitPayload {
  moduleId: string;
  childAgeMonths: number;
  answers: Record<string, number | string>;
}

export interface AssessmentEvaluationResponse {
  status: string;
  dimensionScores?: Array<{
    dimension: string;
    rawScore: number;
    normPercentile: number;
  }>;
}`;
