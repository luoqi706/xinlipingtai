export type MentalRotationKey = 'Q' | 'P';

export interface MentalRotationTrial {
  trialNumber: number;
  phase: 'practice' | 'formal';
  targetSideLabel: string;
  correctKey: MentalRotationKey;
  imageName: string;
  imagePath: string;
  hasFeedback: boolean;
}

export const MENTAL_ROTATION_ASSETS = {
  practiceIntro: '/assets/aistudio/swxlxz-p-start_6f4d2f67.png',
  formalIntro: '/assets/aistudio/swxlxz-f-start_63af70b9.png',
  feedbackRight: '/assets/aistudio/swxlxz-right_cb4ece5d.png',
  feedbackWrong: '/assets/aistudio/swxlxz-wrong_5213fabb.png',
};

export const MENTAL_ROTATION_TIMING = {
  blankIntervalMs: 1000,
  feedbackDurationMs: 1000,
  maxTrialResponseMs: 30000,
  formalTimeLimitMs: 600000, // 10 minutes
};

export const MENTAL_ROTATION_PRACTICE_TRIALS: MentalRotationTrial[] = [
  {
    trialNumber: 1,
    phase: 'practice',
    targetSideLabel: '右下匹配',
    correctKey: 'P',
    imageName: 'swxlxz-p-(1)',
    imagePath: '/assets/aistudio/swxlxz-p-__1__9403102e.png',
    hasFeedback: true,
  },
  {
    trialNumber: 2,
    phase: 'practice',
    targetSideLabel: '左下匹配',
    correctKey: 'Q',
    imageName: 'swxlxz-p-(2)',
    imagePath: '/assets/aistudio/swxlxz-p-__2__44079373.png',
    hasFeedback: true,
  },
];

export const MENTAL_ROTATION_FORMAL_TRIALS: MentalRotationTrial[] = [
  { trialNumber: 3,  phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(3)',  imagePath: '/assets/aistudio/swxlxz-f-__3__184dc5dc.png',  hasFeedback: false },
  { trialNumber: 4,  phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(4)',  imagePath: '/assets/aistudio/swxlxz-f-__4__77b05d5a.png',  hasFeedback: false },
  { trialNumber: 5,  phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(5)',  imagePath: '/assets/aistudio/swxlxz-f-__5__aa12f7ca.png',  hasFeedback: false },
  { trialNumber: 6,  phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(6)',  imagePath: '/assets/aistudio/swxlxz-f-__6__3d3f77bd.png',  hasFeedback: false },
  { trialNumber: 7,  phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(7)',  imagePath: '/assets/aistudio/swxlxz-f-__7__737e1a85.png',  hasFeedback: false },
  { trialNumber: 8,  phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(8)',  imagePath: '/assets/aistudio/swxlxz-f-__8__c59a1c4c.png',  hasFeedback: false },
  { trialNumber: 9,  phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(9)',  imagePath: '/assets/aistudio/swxlxz-f-__9__4bc1bf6b.png',  hasFeedback: false },
  { trialNumber: 10, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(10)', imagePath: '/assets/aistudio/swxlxz-f-__10__94dc8374.png', hasFeedback: false },
  { trialNumber: 11, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(11)', imagePath: '/assets/aistudio/swxlxz-f-__11__49babc11.png', hasFeedback: false },
  { trialNumber: 12, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(12)', imagePath: '/assets/aistudio/swxlxz-f-__12__226e825d.png', hasFeedback: false },
  { trialNumber: 13, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(13)', imagePath: '/assets/aistudio/swxlxz-f-__13__c59b363f.png', hasFeedback: false },
  { trialNumber: 14, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(14)', imagePath: '/assets/aistudio/swxlxz-f-__14__ef5a8a52.png', hasFeedback: false },
  { trialNumber: 15, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(15)', imagePath: '/assets/aistudio/swxlxz-f-__15__b1ff45ab.png', hasFeedback: false },
  { trialNumber: 16, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(16)', imagePath: '/assets/aistudio/swxlxz-f-__16__239a7d97.png', hasFeedback: false },
  { trialNumber: 17, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(17)', imagePath: '/assets/aistudio/swxlxz-f-__17__36b6fb75.png', hasFeedback: false },
  { trialNumber: 18, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(18)', imagePath: '/assets/aistudio/swxlxz-f-__18__6600ba9c.png', hasFeedback: false },
  { trialNumber: 19, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(19)', imagePath: '/assets/aistudio/swxlxz-f-__19__728a6e4f.png', hasFeedback: false },
  { trialNumber: 20, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(20)', imagePath: '/assets/aistudio/swxlxz-f-__20__823e8a87.png', hasFeedback: false },
  { trialNumber: 21, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(21)', imagePath: '/assets/aistudio/swxlxz-f-__21__d0bf74e1.png', hasFeedback: false },
  { trialNumber: 22, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(22)', imagePath: '/assets/aistudio/swxlxz-f-__22__70a8d221.png', hasFeedback: false },
  { trialNumber: 23, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(23)', imagePath: '/assets/aistudio/swxlxz-f-__23__818a4a6b.png', hasFeedback: false },
  { trialNumber: 24, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(24)', imagePath: '/assets/aistudio/swxlxz-f-__24__1e906d4b.png', hasFeedback: false },
  { trialNumber: 25, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(25)', imagePath: '/assets/aistudio/swxlxz-f-__25__0d478af4.png', hasFeedback: false },
  { trialNumber: 26, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(26)', imagePath: '/assets/aistudio/swxlxz-f-__26__a27e9b64.png', hasFeedback: false },
  { trialNumber: 27, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(27)', imagePath: '/assets/aistudio/swxlxz-f-__27__eb741884.png', hasFeedback: false },
  { trialNumber: 28, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(28)', imagePath: '/assets/aistudio/swxlxz-f-__28__cf2059be.png', hasFeedback: false },
  { trialNumber: 29, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(29)', imagePath: '/assets/aistudio/swxlxz-f-__29__258298e5.png', hasFeedback: false },
  { trialNumber: 30, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(30)', imagePath: '/assets/aistudio/swxlxz-f-__30__3435ac1c.png', hasFeedback: false },
  { trialNumber: 31, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(31)', imagePath: '/assets/aistudio/swxlxz-f-__31__019b47cd.png', hasFeedback: false },
  { trialNumber: 32, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(32)', imagePath: '/assets/aistudio/swxlxz-f-__32__992dedf8.png', hasFeedback: false },
  { trialNumber: 33, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(33)', imagePath: '/assets/aistudio/swxlxz-f-__33__15c79d7a.png', hasFeedback: false },
  { trialNumber: 34, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(34)', imagePath: '/assets/aistudio/swxlxz-f-__34__e5b8a57b.png', hasFeedback: false },
  { trialNumber: 35, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(35)', imagePath: '/assets/aistudio/swxlxz-f-__35__82b96554.png', hasFeedback: false },
  { trialNumber: 36, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(36)', imagePath: '/assets/aistudio/swxlxz-f-__36__c4175809.png', hasFeedback: false },
  { trialNumber: 37, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(37)', imagePath: '/assets/aistudio/swxlxz-f-__37__ba18cf86.png', hasFeedback: false },
  { trialNumber: 38, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(38)', imagePath: '/assets/aistudio/swxlxz-f-__38__cebf3826.png', hasFeedback: false },
  { trialNumber: 39, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(39)', imagePath: '/assets/aistudio/swxlxz-f-__39__6f661fef.png', hasFeedback: false },
  { trialNumber: 40, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(40)', imagePath: '/assets/aistudio/swxlxz-f-__40__f7181975.png', hasFeedback: false },
  { trialNumber: 41, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(41)', imagePath: '/assets/aistudio/swxlxz-f-__41__f6e4108b.png', hasFeedback: false },
  { trialNumber: 42, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(42)', imagePath: '/assets/aistudio/swxlxz-f-__42__e71b2353.png', hasFeedback: false },
  { trialNumber: 43, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(43)', imagePath: '/assets/aistudio/swxlxz-f-__43__07527bbb.png', hasFeedback: false },
  { trialNumber: 44, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(44)', imagePath: '/assets/aistudio/swxlxz-f-__44__3f5b3f1a.png', hasFeedback: false },
  { trialNumber: 45, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(45)', imagePath: '/assets/aistudio/swxlxz-f-__45__4b782d9a.png', hasFeedback: false },
  { trialNumber: 46, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(46)', imagePath: '/assets/aistudio/swxlxz-f-__46__4f71fbc4.png', hasFeedback: false },
  { trialNumber: 47, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(47)', imagePath: '/assets/aistudio/swxlxz-f-__47__dbaed3a9.png', hasFeedback: false },
  { trialNumber: 48, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(48)', imagePath: '/assets/aistudio/swxlxz-f-__48__b152305a.png', hasFeedback: false },
  { trialNumber: 49, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(49)', imagePath: '/assets/aistudio/swxlxz-f-__49__e01c43ee.png', hasFeedback: false },
  { trialNumber: 50, phase: 'formal', targetSideLabel: '右下匹配', correctKey: 'P', imageName: 'swxlxz-f-(50)', imagePath: '/assets/aistudio/swxlxz-f-__50__2684513b.png', hasFeedback: false },
  { trialNumber: 51, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(51)', imagePath: '/assets/aistudio/swxlxz-f-__51__ac211341.png', hasFeedback: false },
  { trialNumber: 52, phase: 'formal', targetSideLabel: '左下匹配', correctKey: 'Q', imageName: 'swxlxz-f-(52)', imagePath: '/assets/aistudio/swxlxz-f-_52__672d1f46.png', hasFeedback: false },
];
