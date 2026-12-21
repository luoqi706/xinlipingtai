import { StimulusExperimentConfig } from '../components/StimulusExperimentRunner';
import {
  DOT_ASSETS,
  DOT_FORMAL_TRIALS,
  DOT_PRACTICE_TRIALS,
  DOT_TIMING,
} from './dotComparisonData';
import {
  MENTAL_ROTATION_ASSETS,
  MENTAL_ROTATION_FORMAL_TRIALS,
  MENTAL_ROTATION_PRACTICE_TRIALS,
  MENTAL_ROTATION_TIMING,
} from './mentalRotationData';
import {
  NUMBER_SEQUENCE_ASSETS,
  NUMBER_SEQUENCE_FORMAL_TRIALS,
  NUMBER_SEQUENCE_PRACTICE_TRIALS,
  NUMBER_SEQUENCE_TIMING,
} from './numberSequenceData';

export const DOT_COMPARISON_CONFIG: StimulusExperimentConfig = {
  moduleId: 'dzbj-4250',
  taskCode: '4250',
  taskName: '点阵比较',
  filePrefix: 'dzbj',
  metaColumnLabel: '左/右点数',
  leftAriaLabel: '左侧点多 (Q)',
  rightAriaLabel: '右侧点多 (P)',
  timeLimitLabel: '2.5 分钟',
  assets: DOT_ASSETS,
  timing: DOT_TIMING,
  practiceTrials: DOT_PRACTICE_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: `${t.leftDots} / ${t.rightDots}`,
    hasFeedback: t.hasFeedback,
  })),
  formalTrials: DOT_FORMAL_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: `${t.leftDots} / ${t.rightDots}`,
    hasFeedback: t.hasFeedback,
  })),
};

export const MENTAL_ROTATION_CONFIG: StimulusExperimentConfig = {
  moduleId: 'swxlxz-4205',
  taskCode: '4205',
  taskName: '三维心理旋转',
  filePrefix: 'swxlxz',
  metaColumnLabel: '正确方向',
  leftAriaLabel: '左下方匹配 (Q)',
  rightAriaLabel: '右下方匹配 (P)',
  timeLimitLabel: '10 分钟',
  assets: MENTAL_ROTATION_ASSETS,
  timing: MENTAL_ROTATION_TIMING,
  practiceTrials: MENTAL_ROTATION_PRACTICE_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: t.targetSideLabel,
    hasFeedback: t.hasFeedback,
  })),
  formalTrials: MENTAL_ROTATION_FORMAL_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: t.targetSideLabel,
    hasFeedback: t.hasFeedback,
  })),
};

export const NUMBER_SEQUENCE_CONFIG: StimulusExperimentConfig = {
  moduleId: 'szxltl-4223',
  taskCode: '4223',
  taskName: '数字序列推理',
  filePrefix: 'szxltl',
  metaColumnLabel: '序列 / 选项',
  leftAriaLabel: '左下方数字正确 (Q)',
  rightAriaLabel: '右下方数字正确 (P)',
  timeLimitLabel: '10 分钟',
  assets: NUMBER_SEQUENCE_ASSETS,
  timing: NUMBER_SEQUENCE_TIMING,
  practiceTrials: NUMBER_SEQUENCE_PRACTICE_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: `${t.sequencePrompt} [${t.leftOption} | ${t.rightOption}]`,
    hasFeedback: t.hasFeedback,
  })),
  formalTrials: NUMBER_SEQUENCE_FORMAL_TRIALS.map((t) => ({
    trialNumber: t.trialNumber,
    phase: t.phase,
    imageName: t.imageName,
    imagePath: t.imagePath,
    correctKey: t.correctKey,
    metaLabel: `${t.sequencePrompt} [${t.leftOption} | ${t.rightOption}]`,
    hasFeedback: t.hasFeedback,
  })),
};
