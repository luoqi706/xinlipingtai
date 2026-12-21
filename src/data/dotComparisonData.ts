export type DotKey = 'Q' | 'P';

export interface DotTrial {
  trialNumber: number;
  phase: 'practice' | 'formal';
  leftDots: number;
  rightDots: number;
  correctKey: DotKey;
  imageName: string;
  imagePath: string;
  hasFeedback: boolean;
}

export interface DotTrialRecord {
  trialNumber: number;
  phase: 'practice' | 'formal';
  imageName: string;
  leftDots: number;
  rightDots: number;
  correctKey: DotKey;
  responseKey: DotKey | 'TIMEOUT';
  isCorrect: boolean;
  reactionTimeMs: number;
  timestamp: string;
}

export const DOT_ASSETS = {
  practiceIntro: '/assets/aistudio/dzbj-p-start_0eec1497.png',
  formalIntro: '/assets/aistudio/dzbj-f-start_7fd30eb4.png',
  feedbackRight: '/assets/aistudio/dzbj-right_cb4ece5d.png',
  feedbackWrong: '/assets/aistudio/dzbj-wrong_5213fabb.png',
};

export const DOT_TIMING = {
  blankIntervalMs: 1000,
  feedbackDurationMs: 1000,
  maxTrialResponseMs: 30000,
  formalTimeLimitMs: 150000, // 2.5 minutes
};

export const DOT_PRACTICE_TRIALS: DotTrial[] = [
  {
    trialNumber: 1,
    phase: 'practice',
    leftDots: 9,
    rightDots: 11,
    correctKey: 'P',
    imageName: 'dzbj-p-1',
    imagePath: '/assets/aistudio/dzbj-p-1_81cb709d.png',
    hasFeedback: true,
  },
  {
    trialNumber: 2,
    phase: 'practice',
    leftDots: 10,
    rightDots: 7,
    correctKey: 'Q',
    imageName: 'dzbj-p-2',
    imagePath: '/assets/aistudio/dzbj-p-2_ce045daf.png',
    hasFeedback: true,
  },
];

export const DOT_FORMAL_TRIALS: DotTrial[] = [
  { trialNumber: 3,  phase: 'formal', leftDots: 10, rightDots: 6,  correctKey: 'Q', imageName: 'dzbj-f-3',  imagePath: '/assets/aistudio/dzbj-f-3_d8e9707e.png',  hasFeedback: false },
  { trialNumber: 4,  phase: 'formal', leftDots: 10, rightDots: 7,  correctKey: 'Q', imageName: 'dzbj-f-4',  imagePath: '/assets/aistudio/dzbj-f-4_68139a9a.png',  hasFeedback: false },
  { trialNumber: 5,  phase: 'formal', leftDots: 9,  rightDots: 12, correctKey: 'P', imageName: 'dzbj-f-5',  imagePath: '/assets/aistudio/dzbj-f-5_ecbe5fd5.png',  hasFeedback: false },
  { trialNumber: 6,  phase: 'formal', leftDots: 10, rightDots: 7,  correctKey: 'Q', imageName: 'dzbj-f-6',  imagePath: '/assets/aistudio/dzbj-f-6_9e530b79.png',  hasFeedback: false },
  { trialNumber: 7,  phase: 'formal', leftDots: 5,  rightDots: 9,  correctKey: 'P', imageName: 'dzbj-f-7',  imagePath: '/assets/aistudio/dzbj-f-7_ad8a4e1a.png',  hasFeedback: false },
  { trialNumber: 8,  phase: 'formal', leftDots: 9,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-8',  imagePath: '/assets/aistudio/dzbj-f-8_ae6c6808.png',  hasFeedback: false },
  { trialNumber: 9,  phase: 'formal', leftDots: 12, rightDots: 10, correctKey: 'Q', imageName: 'dzbj-f-9',  imagePath: '/assets/aistudio/dzbj-f-9_f12ddb5a.png',  hasFeedback: false },
  { trialNumber: 10, phase: 'formal', leftDots: 7,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-10', imagePath: '/assets/aistudio/dzbj-f-10_db5df318.png', hasFeedback: false },
  { trialNumber: 11, phase: 'formal', leftDots: 7,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-11', imagePath: '/assets/aistudio/dzbj-f-11_9837ffd7.png', hasFeedback: false },
  { trialNumber: 12, phase: 'formal', leftDots: 8,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-12', imagePath: '/assets/aistudio/dzbj-f-12_07da547d.png', hasFeedback: false },
  { trialNumber: 13, phase: 'formal', leftDots: 6,  rightDots: 8,  correctKey: 'P', imageName: 'dzbj-f-13', imagePath: '/assets/aistudio/dzbj-f-13_bf01f052.png', hasFeedback: false },
  { trialNumber: 14, phase: 'formal', leftDots: 9,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-14', imagePath: '/assets/aistudio/dzbj-f-14_abc54ff8.png', hasFeedback: false },
  { trialNumber: 15, phase: 'formal', leftDots: 9,  rightDots: 12, correctKey: 'P', imageName: 'dzbj-f-15', imagePath: '/assets/aistudio/dzbj-f-15_cf5b9cbb.png', hasFeedback: false },
  { trialNumber: 16, phase: 'formal', leftDots: 11, rightDots: 8,  correctKey: 'Q', imageName: 'dzbj-f-16', imagePath: '/assets/aistudio/dzbj-f-16_b3624d8d.png', hasFeedback: false },
  { trialNumber: 17, phase: 'formal', leftDots: 5,  rightDots: 9,  correctKey: 'P', imageName: 'dzbj-f-17', imagePath: '/assets/aistudio/dzbj-f-17_a2c899d2.png', hasFeedback: false },
  { trialNumber: 18, phase: 'formal', leftDots: 10, rightDots: 6,  correctKey: 'Q', imageName: 'dzbj-f-18', imagePath: '/assets/aistudio/dzbj-f-18_2bee0fa9.png', hasFeedback: false },
  { trialNumber: 19, phase: 'formal', leftDots: 10, rightDots: 12, correctKey: 'P', imageName: 'dzbj-f-19', imagePath: '/assets/aistudio/dzbj-f-19_31fe7280.png', hasFeedback: false },
  { trialNumber: 20, phase: 'formal', leftDots: 5,  rightDots: 7,  correctKey: 'P', imageName: 'dzbj-f-20', imagePath: '/assets/aistudio/dzbj-f-20_18be2eea.png', hasFeedback: false },
  { trialNumber: 21, phase: 'formal', leftDots: 8,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-21', imagePath: '/assets/aistudio/dzbj-f-21_3878fa99.png', hasFeedback: false },
  { trialNumber: 22, phase: 'formal', leftDots: 7,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-22', imagePath: '/assets/aistudio/dzbj-f-22_da9754d6.png', hasFeedback: false },
  { trialNumber: 23, phase: 'formal', leftDots: 11, rightDots: 8,  correctKey: 'Q', imageName: 'dzbj-f-23', imagePath: '/assets/aistudio/dzbj-f-23_2b9d1b58.png', hasFeedback: false },
  { trialNumber: 24, phase: 'formal', leftDots: 10, rightDots: 7,  correctKey: 'Q', imageName: 'dzbj-f-24', imagePath: '/assets/aistudio/dzbj-f-24_aea817c3.png', hasFeedback: false },
  { trialNumber: 25, phase: 'formal', leftDots: 5,  rightDots: 7,  correctKey: 'P', imageName: 'dzbj-f-25', imagePath: '/assets/aistudio/dzbj-f-25_9235f99c.png', hasFeedback: false },
  { trialNumber: 26, phase: 'formal', leftDots: 5,  rightDots: 7,  correctKey: 'P', imageName: 'dzbj-f-26', imagePath: '/assets/aistudio/dzbj-f-26_7d61d41b.png', hasFeedback: false },
  { trialNumber: 27, phase: 'formal', leftDots: 11, rightDots: 8,  correctKey: 'Q', imageName: 'dzbj-f-27', imagePath: '/assets/aistudio/dzbj-f-27_04b68c6f.png', hasFeedback: false },
  { trialNumber: 28, phase: 'formal', leftDots: 8,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-28', imagePath: '/assets/aistudio/dzbj-f-28_cb202948.png', hasFeedback: false },
  { trialNumber: 29, phase: 'formal', leftDots: 5,  rightDots: 8,  correctKey: 'P', imageName: 'dzbj-f-29', imagePath: '/assets/aistudio/dzbj-f-29_445ed428.png', hasFeedback: false },
  { trialNumber: 30, phase: 'formal', leftDots: 6,  rightDots: 8,  correctKey: 'P', imageName: 'dzbj-f-30', imagePath: '/assets/aistudio/dzbj-f-30_4dada051.png', hasFeedback: false },
  { trialNumber: 31, phase: 'formal', leftDots: 10, rightDots: 7,  correctKey: 'Q', imageName: 'dzbj-f-31', imagePath: '/assets/aistudio/dzbj-f-31_2a49fd7b.png', hasFeedback: false },
  { trialNumber: 32, phase: 'formal', leftDots: 11, rightDots: 9,  correctKey: 'Q', imageName: 'dzbj-f-32', imagePath: '/assets/aistudio/dzbj-f-32_7a9dea6f.png', hasFeedback: false },
  { trialNumber: 33, phase: 'formal', leftDots: 5,  rightDots: 7,  correctKey: 'P', imageName: 'dzbj-f-33', imagePath: '/assets/aistudio/dzbj-f-33_308529a7.png', hasFeedback: false },
  { trialNumber: 34, phase: 'formal', leftDots: 7,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-34', imagePath: '/assets/aistudio/dzbj-f-34_0db23331.png', hasFeedback: false },
  { trialNumber: 35, phase: 'formal', leftDots: 6,  rightDots: 9,  correctKey: 'P', imageName: 'dzbj-f-35', imagePath: '/assets/aistudio/dzbj-f-35_bb298f8b.png', hasFeedback: false },
  { trialNumber: 36, phase: 'formal', leftDots: 6,  rightDots: 9,  correctKey: 'P', imageName: 'dzbj-f-36', imagePath: '/assets/aistudio/dzbj-f-36_8f9cce22.png', hasFeedback: false },
  { trialNumber: 37, phase: 'formal', leftDots: 7,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-37', imagePath: '/assets/aistudio/dzbj-f-37_84588161.png', hasFeedback: false },
  { trialNumber: 38, phase: 'formal', leftDots: 11, rightDots: 9,  correctKey: 'Q', imageName: 'dzbj-f-38', imagePath: '/assets/aistudio/dzbj-f-38_f9065020.png', hasFeedback: false },
  { trialNumber: 39, phase: 'formal', leftDots: 9,  rightDots: 11, correctKey: 'P', imageName: 'dzbj-f-39', imagePath: '/assets/aistudio/dzbj-f-39_499f79fe.png', hasFeedback: false },
  { trialNumber: 40, phase: 'formal', leftDots: 7,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-40', imagePath: '/assets/aistudio/dzbj-f-40_4e1b71b9.png', hasFeedback: false },
  { trialNumber: 41, phase: 'formal', leftDots: 6,  rightDots: 8,  correctKey: 'P', imageName: 'dzbj-f-41', imagePath: '/assets/aistudio/dzbj-f-41_553538ad.png', hasFeedback: false },
  { trialNumber: 42, phase: 'formal', leftDots: 12, rightDots: 9,  correctKey: 'Q', imageName: 'dzbj-f-42', imagePath: '/assets/aistudio/dzbj-f-42_cad24e1d.png', hasFeedback: false },
  { trialNumber: 43, phase: 'formal', leftDots: 10, rightDots: 12, correctKey: 'P', imageName: 'dzbj-f-43', imagePath: '/assets/aistudio/dzbj-f-43_2d009651.png', hasFeedback: false },
  { trialNumber: 44, phase: 'formal', leftDots: 11, rightDots: 9,  correctKey: 'Q', imageName: 'dzbj-f-44', imagePath: '/assets/aistudio/dzbj-f-44_6706ef3f.png', hasFeedback: false },
  { trialNumber: 45, phase: 'formal', leftDots: 6,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-45', imagePath: '/assets/aistudio/dzbj-f-45_cc1c89e3.png', hasFeedback: false },
  { trialNumber: 46, phase: 'formal', leftDots: 8,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-46', imagePath: '/assets/aistudio/dzbj-f-46_26a2eaa3.png', hasFeedback: false },
  { trialNumber: 47, phase: 'formal', leftDots: 12, rightDots: 8,  correctKey: 'Q', imageName: 'dzbj-f-47', imagePath: '/assets/aistudio/dzbj-f-47_2aa82057.png', hasFeedback: false },
  { trialNumber: 48, phase: 'formal', leftDots: 12, rightDots: 10, correctKey: 'Q', imageName: 'dzbj-f-48', imagePath: '/assets/aistudio/dzbj-f-48_3dc8aea0.png', hasFeedback: false },
  { trialNumber: 49, phase: 'formal', leftDots: 10, rightDots: 7,  correctKey: 'Q', imageName: 'dzbj-f-49', imagePath: '/assets/aistudio/dzbj-f-49_92704e74.png', hasFeedback: false },
  { trialNumber: 50, phase: 'formal', leftDots: 6,  rightDots: 10, correctKey: 'P', imageName: 'dzbj-f-50', imagePath: '/assets/aistudio/dzbj-f-50_82828dad.png', hasFeedback: false },
  { trialNumber: 51, phase: 'formal', leftDots: 10, rightDots: 12, correctKey: 'P', imageName: 'dzbj-f-51', imagePath: '/assets/aistudio/dzbj-f-51_7e872177.png', hasFeedback: false },
  { trialNumber: 52, phase: 'formal', leftDots: 6,  rightDots: 8,  correctKey: 'P', imageName: 'dzbj-f-52', imagePath: '/assets/aistudio/dzbj-f-52_47a989fb.png', hasFeedback: false },
];
