export type NumberSequenceKey = 'Q' | 'P';

export interface NumberSequenceTrial {
  trialNumber: number;
  phase: 'practice' | 'formal';
  sequencePrompt: string;
  leftOption: string;
  rightOption: string;
  correctKey: NumberSequenceKey;
  imageName: string;
  imagePath: string;
  hasFeedback: boolean;
}

export const NUMBER_SEQUENCE_ASSETS = {
  practiceIntro: '/assets/aistudio/szxltl-p-start_2248fad8.png',
  formalIntro: '/assets/aistudio/szxltl-f-start_3144bb9a.png',
  feedbackRight: '/assets/aistudio/szxltl-right_cb4ece5d.png',
  feedbackWrong: '/assets/aistudio/szxltl-wrong_5213fabb.png',
};

export const NUMBER_SEQUENCE_TIMING = {
  blankIntervalMs: 1000,
  feedbackDurationMs: 1000,
  maxTrialResponseMs: 30000,
  formalTimeLimitMs: 600000, // 10 minutes
};

export const NUMBER_SEQUENCE_PRACTICE_TRIALS: NumberSequenceTrial[] = [
  { trialNumber: 1, phase: 'practice', sequencePrompt: '1, 2, 3, 4, ( )', leftOption: '5', rightOption: '3', correctKey: 'Q', imageName: 'szxltl-p-1', imagePath: '/assets/aistudio/szxltl-p-1_db388bd6.png', hasFeedback: true },
  { trialNumber: 2, phase: 'practice', sequencePrompt: '2, 4, 6, 8, ( )', leftOption: '10', rightOption: '9', correctKey: 'Q', imageName: 'szxltl-p-2', imagePath: '/assets/aistudio/szxltl-p-2_407766b8.png', hasFeedback: true },
];

export const NUMBER_SEQUENCE_FORMAL_TRIALS: NumberSequenceTrial[] = [
  { trialNumber: 3, phase: 'formal', sequencePrompt: '5, 4, 3, 2, ( )', leftOption: '3', rightOption: '1', correctKey: 'P', imageName: 'szxltl-f-3', imagePath: '/assets/aistudio/szxltl-f-3_f9ff5230.png', hasFeedback: false },
  { trialNumber: 4, phase: 'formal', sequencePrompt: '10, 8, 6, 4, ( )', leftOption: '5', rightOption: '2', correctKey: 'P', imageName: 'szxltl-f-4', imagePath: '/assets/aistudio/szxltl-f-4_dbb841fb.png', hasFeedback: false },
  { trialNumber: 5, phase: 'formal', sequencePrompt: '3, 6, 9, 12, ( )', leftOption: '14', rightOption: '15', correctKey: 'P', imageName: 'szxltl-f-5', imagePath: '/assets/aistudio/szxltl-f-5_b342748e.png', hasFeedback: false },
  { trialNumber: 6, phase: 'formal', sequencePrompt: '12, 10, 8, 6, ( )', leftOption: '5', rightOption: '4', correctKey: 'P', imageName: 'szxltl-f-6', imagePath: '/assets/aistudio/szxltl-f-6_390c3733.png', hasFeedback: false },
  { trialNumber: 7, phase: 'formal', sequencePrompt: '1, 3, 5, 7, ( )', leftOption: '9', rightOption: '8', correctKey: 'Q', imageName: 'szxltl-f-7', imagePath: '/assets/aistudio/szxltl-f-7_d5e009eb.png', hasFeedback: false },
  { trialNumber: 8, phase: 'formal', sequencePrompt: '7, 5, 3, 1, ( )', leftOption: '0', rightOption: '-1', correctKey: 'P', imageName: 'szxltl-f-8', imagePath: '/assets/aistudio/szxltl-f-8_8595346e.png', hasFeedback: false },
  { trialNumber: 9, phase: 'formal', sequencePrompt: '2, 5, 8, 11, ( )', leftOption: '14', rightOption: '13', correctKey: 'Q', imageName: 'szxltl-f-9', imagePath: '/assets/aistudio/szxltl-f-9_b2286235.png', hasFeedback: false },
  { trialNumber: 10, phase: 'formal', sequencePrompt: '11, 9, 7, 5, ( )', leftOption: '4', rightOption: '3', correctKey: 'P', imageName: 'szxltl-f-10', imagePath: '/assets/aistudio/szxltl-f-10_79ef478e.png', hasFeedback: false },
  { trialNumber: 11, phase: 'formal', sequencePrompt: '2, 4, 8, 16, ( )', leftOption: '24', rightOption: '32', correctKey: 'P', imageName: 'szxltl-f-11', imagePath: '/assets/aistudio/szxltl-f-11_6ade2286.png', hasFeedback: false },
  { trialNumber: 12, phase: 'formal', sequencePrompt: '3, 6, 12, 24, ( )', leftOption: '48', rightOption: '30', correctKey: 'Q', imageName: 'szxltl-f-12', imagePath: '/assets/aistudio/szxltl-f-12_20efd9fc.png', hasFeedback: false },
  { trialNumber: 13, phase: 'formal', sequencePrompt: '1, 2, 4, 8, ( )', leftOption: '16', rightOption: '10', correctKey: 'Q', imageName: 'szxltl-f-13', imagePath: '/assets/aistudio/szxltl-f-13_49726dbd.png', hasFeedback: false },
  { trialNumber: 14, phase: 'formal', sequencePrompt: '5, 10, 20, 40, ( )', leftOption: '80', rightOption: '60', correctKey: 'Q', imageName: 'szxltl-f-14', imagePath: '/assets/aistudio/szxltl-f-14_1f961cd1.png', hasFeedback: false },
  { trialNumber: 15, phase: 'formal', sequencePrompt: '1, 3, 9, 27, ( )', leftOption: '81', rightOption: '36', correctKey: 'Q', imageName: 'szxltl-f-15', imagePath: '/assets/aistudio/szxltl-f-15_472033cb.png', hasFeedback: false },
  { trialNumber: 16, phase: 'formal', sequencePrompt: '2, 6, 18, 54, ( )', leftOption: '72', rightOption: '162', correctKey: 'P', imageName: 'szxltl-f-16', imagePath: '/assets/aistudio/szxltl-f-16_408b18c9.png', hasFeedback: false },
  { trialNumber: 17, phase: 'formal', sequencePrompt: '1, 4, 9, 16, ( )', leftOption: '20', rightOption: '25', correctKey: 'P', imageName: 'szxltl-f-17', imagePath: '/assets/aistudio/szxltl-f-17_b945c1ab.png', hasFeedback: false },
  { trialNumber: 18, phase: 'formal', sequencePrompt: '1, 8, 27, 64, ( )', leftOption: '100', rightOption: '125', correctKey: 'P', imageName: 'szxltl-f-18', imagePath: '/assets/aistudio/szxltl-f-18_b796335a.png', hasFeedback: false },
  { trialNumber: 19, phase: 'formal', sequencePrompt: '1, 1, 2, 3, ( )', leftOption: '4', rightOption: '5', correctKey: 'P', imageName: 'szxltl-f-19', imagePath: '/assets/aistudio/szxltl-f-19_d123c4fd.png', hasFeedback: false },
  { trialNumber: 20, phase: 'formal', sequencePrompt: '2, 3, 5, 8, ( )', leftOption: '13', rightOption: '11', correctKey: 'Q', imageName: 'szxltl-f-20', imagePath: '/assets/aistudio/szxltl-f-20_e96a9fb0.png', hasFeedback: false },
  { trialNumber: 21, phase: 'formal', sequencePrompt: '1, 2, 3, 5, ( )', leftOption: '7', rightOption: '8', correctKey: 'P', imageName: 'szxltl-f-21', imagePath: '/assets/aistudio/szxltl-f-21_57ca267d.png', hasFeedback: false },
  { trialNumber: 22, phase: 'formal', sequencePrompt: '3, 4, 7, 11, ( )', leftOption: '15', rightOption: '18', correctKey: 'P', imageName: 'szxltl-f-22', imagePath: '/assets/aistudio/szxltl-f-22_2ac77263.png', hasFeedback: false },
  { trialNumber: 23, phase: 'formal', sequencePrompt: '2, 3, 6, 11, ( )', leftOption: '18', rightOption: '17', correctKey: 'Q', imageName: 'szxltl-f-23', imagePath: '/assets/aistudio/szxltl-f-23_02d46935.png', hasFeedback: false },
  { trialNumber: 24, phase: 'formal', sequencePrompt: '5, 7, 11, 17, ( )', leftOption: '25', rightOption: '23', correctKey: 'Q', imageName: 'szxltl-f-24', imagePath: '/assets/aistudio/szxltl-f-24_b7ec2e9e.png', hasFeedback: false },
  { trialNumber: 25, phase: 'formal', sequencePrompt: '1, 4, 7, 10, ( )', leftOption: '14', rightOption: '13', correctKey: 'P', imageName: 'szxltl-f-25', imagePath: '/assets/aistudio/szxltl-f-25_b1241d57.png', hasFeedback: false },
  { trialNumber: 26, phase: 'formal', sequencePrompt: '2, 5, 10, 17, ( )', leftOption: '24', rightOption: '26', correctKey: 'P', imageName: 'szxltl-f-26', imagePath: '/assets/aistudio/szxltl-f-26_e1e36814.png', hasFeedback: false },
  { trialNumber: 27, phase: 'formal', sequencePrompt: '3, 5, 9, 15, ( )', leftOption: '21', rightOption: '23', correctKey: 'P', imageName: 'szxltl-f-27', imagePath: '/assets/aistudio/szxltl-f-27_4edd9b9d.png', hasFeedback: false },
  { trialNumber: 28, phase: 'formal', sequencePrompt: '1, 3, 6, 10, ( )', leftOption: '15', rightOption: '14', correctKey: 'Q', imageName: 'szxltl-f-28', imagePath: '/assets/aistudio/szxltl-f-28_5bd09e42.png', hasFeedback: false },
  { trialNumber: 29, phase: 'formal', sequencePrompt: '2, 4, 7, 11, ( )', leftOption: '16', rightOption: '15', correctKey: 'Q', imageName: 'szxltl-f-29', imagePath: '/assets/aistudio/szxltl-f-29_1ac5c180.png', hasFeedback: false },
  { trialNumber: 30, phase: 'formal', sequencePrompt: '1, 5, 13, 25, ( )', leftOption: '41', rightOption: '37', correctKey: 'Q', imageName: 'szxltl-f-30', imagePath: '/assets/aistudio/szxltl-f-30_90a44c60.png', hasFeedback: false },
  { trialNumber: 31, phase: 'formal', sequencePrompt: '3, 4, 6, 9, ( )', leftOption: '12', rightOption: '13', correctKey: 'P', imageName: 'szxltl-f-31', imagePath: '/assets/aistudio/szxltl-f-31_c8fc797a.png', hasFeedback: false },
  { trialNumber: 32, phase: 'formal', sequencePrompt: '5, 6, 8, 11, ( )', leftOption: '15', rightOption: '14', correctKey: 'Q', imageName: 'szxltl-f-32', imagePath: '/assets/aistudio/szxltl-f-32_b388227b.png', hasFeedback: false },
  { trialNumber: 33, phase: 'formal', sequencePrompt: '2, 4, 6, 10, ( )', leftOption: '18', rightOption: '16', correctKey: 'P', imageName: 'szxltl-f-33', imagePath: '/assets/aistudio/szxltl-f-33_2b1cb252.png', hasFeedback: false },
  { trialNumber: 34, phase: 'formal', sequencePrompt: '1, 2, 4, 7, ( )', leftOption: '11', rightOption: '10', correctKey: 'Q', imageName: 'szxltl-f-34', imagePath: '/assets/aistudio/szxltl-f-34_bb4133fb.png', hasFeedback: false },
  { trialNumber: 35, phase: 'formal', sequencePrompt: '4, 7, 12, 19, ( )', leftOption: '28', rightOption: '26', correctKey: 'Q', imageName: 'szxltl-f-35', imagePath: '/assets/aistudio/szxltl-f-35_b29ba8f7.png', hasFeedback: false },
  { trialNumber: 36, phase: 'formal', sequencePrompt: '1, 4, 9, 16, ( )', leftOption: '25', rightOption: '24', correctKey: 'Q', imageName: 'szxltl-f-36', imagePath: '/assets/aistudio/szxltl-f-36_3b5bfb6b.png', hasFeedback: false },
  { trialNumber: 37, phase: 'formal', sequencePrompt: '2, 6, 12, 20, ( )', leftOption: '30', rightOption: '28', correctKey: 'Q', imageName: 'szxltl-f-37', imagePath: '/assets/aistudio/szxltl-f-37_1e2f51fb.png', hasFeedback: false },
  { trialNumber: 38, phase: 'formal', sequencePrompt: '3, 8, 15, 24, ( )', leftOption: '33', rightOption: '35', correctKey: 'P', imageName: 'szxltl-f-38', imagePath: '/assets/aistudio/szxltl-f-38_3fdab9cf.png', hasFeedback: false },
  { trialNumber: 39, phase: 'formal', sequencePrompt: '3, 7, 13, 21, ( )', leftOption: '28', rightOption: '31', correctKey: 'P', imageName: 'szxltl-f-39', imagePath: '/assets/aistudio/szxltl-f-39_e2549049.png', hasFeedback: false },
  { trialNumber: 40, phase: 'formal', sequencePrompt: '2, 5, 10, 17, ( )', leftOption: '26', rightOption: '27', correctKey: 'Q', imageName: 'szxltl-f-40', imagePath: '/assets/aistudio/szxltl-f-40_b381891e.png', hasFeedback: false },
  { trialNumber: 41, phase: 'formal', sequencePrompt: '1, 3, 7, 15, ( )', leftOption: '30', rightOption: '31', correctKey: 'P', imageName: 'szxltl-f-41', imagePath: '/assets/aistudio/szxltl-f-41_a68d89b7.png', hasFeedback: false },
  { trialNumber: 42, phase: 'formal', sequencePrompt: '2, 3, 7, 16, ( )', leftOption: '36', rightOption: '32', correctKey: 'P', imageName: 'szxltl-f-42', imagePath: '/assets/aistudio/szxltl-f-42_f5004232.png', hasFeedback: false },
  { trialNumber: 43, phase: 'formal', sequencePrompt: '1, 2, 6, 24, ( )', leftOption: '100', rightOption: '120', correctKey: 'P', imageName: 'szxltl-f-43', imagePath: '/assets/aistudio/szxltl-f-43_8d3cdedb.png', hasFeedback: false },
  { trialNumber: 44, phase: 'formal', sequencePrompt: '3, 5, 9, 17, ( )', leftOption: '33', rightOption: '31', correctKey: 'Q', imageName: 'szxltl-f-44', imagePath: '/assets/aistudio/szxltl-f-44_bfbac4d0.png', hasFeedback: false },
  { trialNumber: 45, phase: 'formal', sequencePrompt: '2, 4, 10, 28, ( )', leftOption: '82', rightOption: '80', correctKey: 'Q', imageName: 'szxltl-f-45', imagePath: '/assets/aistudio/szxltl-f-45_76674122.png', hasFeedback: false },
  { trialNumber: 46, phase: 'formal', sequencePrompt: '1, 4, 10, 22, ( )', leftOption: '44', rightOption: '46', correctKey: 'P', imageName: 'szxltl-f-46', imagePath: '/assets/aistudio/szxltl-f-46_a41843ab.png', hasFeedback: false },
  { trialNumber: 47, phase: 'formal', sequencePrompt: '5, 9, 17, 33, ( )', leftOption: '64', rightOption: '65', correctKey: 'P', imageName: 'szxltl-f-47', imagePath: '/assets/aistudio/szxltl-f-47_5c8145e3.png', hasFeedback: false },
  { trialNumber: 48, phase: 'formal', sequencePrompt: '2, 6, 14, 30, ( )', leftOption: '64', rightOption: '62', correctKey: 'P', imageName: 'szxltl-f-48', imagePath: '/assets/aistudio/szxltl-f-48_6d56f90d.png', hasFeedback: false },
  { trialNumber: 49, phase: 'formal', sequencePrompt: '1, 5, 14, 30, ( )', leftOption: '50', rightOption: '55', correctKey: 'P', imageName: 'szxltl-f-49', imagePath: '/assets/aistudio/szxltl-f-49_8553d124.png', hasFeedback: false },
  { trialNumber: 50, phase: 'formal', sequencePrompt: '3, 7, 16, 35, ( )', leftOption: '74', rightOption: '70', correctKey: 'Q', imageName: 'szxltl-f-50', imagePath: '/assets/aistudio/szxltl-f-50_c0c6d0cb.png', hasFeedback: false },
  { trialNumber: 51, phase: 'formal', sequencePrompt: '4, 9, 25, 49, ( )', leftOption: '100', rightOption: '121', correctKey: 'P', imageName: 'szxltl-f-51', imagePath: '/assets/aistudio/szxltl-f-51_4d5ac019.png', hasFeedback: false },
  { trialNumber: 52, phase: 'formal', sequencePrompt: '1, 3, 7, 15, ( )', leftOption: '31', rightOption: '9', correctKey: 'Q', imageName: 'szxltl-f-52', imagePath: '/assets/aistudio/szxltl-f-52_867d2222.png', hasFeedback: false },
];
