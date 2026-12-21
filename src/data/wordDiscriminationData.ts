export interface WordDiscriminationTrial {
  trialNumber: number;
  phase: 'practice' | 'formal';
  imageName: string;
  imagePath: string;
  sentence: string;
  leftOption: string;
  rightOption: string;
  correctKey: 'Q' | 'P';
  hasFeedback: boolean;
}

export const WORD_DISCRIMINATION_ASSETS = {
  practiceIntro: '/assets/aistudio/cybx-zdy_adbf89e2.png',
  formalIntro: '/assets/aistudio/cybx-zb_e97ac793.png',
  feedbackRight: '/assets/aistudio/__-__98fc8858.png',
  feedbackWrong: '/assets/aistudio/__-__e3a5b416.png',
};

export const WORD_DISCRIMINATION_TIMING = {
  blankIntervalMs: 1000,
  feedbackDurationMs: 1000,
  maxTrialResponseMs: 30000,
  formalTimeLimitMs: 300000, // 5 分钟
};

export const WORD_DISCRIMINATION_PRACTICE_TRIALS: WordDiscriminationTrial[] = [
  {
    trialNumber: 1,
    phase: 'practice',
    imageName: 'cybx-p-01',
    imagePath: '/assets/aistudio/cybx-p-01_74eb79ec.png',
    sentence: '窗外传来一阵鸟儿的（）音。',
    leftOption: '生',
    rightOption: '声',
    correctKey: 'P',
    hasFeedback: true,
  },
  {
    trialNumber: 2,
    phase: 'practice',
    imageName: 'cybx-p-02',
    imagePath: '/assets/aistudio/cybx-p-02_928b4bc4.png',
    sentence: '天空很（）亮，星星不见了。',
    leftOption: '明',
    rightOption: '名',
    correctKey: 'Q',
    hasFeedback: true,
  },
];

export const WORD_DISCRIMINATION_FORMAL_TRIALS: WordDiscriminationTrial[] = [
  { trialNumber: 1, phase: 'formal', imageName: 'cybx-f-01', imagePath: '/assets/aistudio/cybx-f-01_2ee9f8ad.png', sentence: '小朋友们在（）里玩水。', leftOption: '河', rightOption: '和', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 2, phase: 'formal', imageName: 'cybx-f-02', imagePath: '/assets/aistudio/cybx-f-02_0f69d7a0.png', sentence: '妈妈做的饭菜非常（）。', leftOption: '美好', rightOption: '美味', correctKey: 'P', hasFeedback: false },
  { trialNumber: 3, phase: 'formal', imageName: 'cybx-f-03', imagePath: '/assets/aistudio/cybx-f-03_10d4c4a6.png', sentence: '这幅画（）了春天的美景。', leftOption: '描绘', rightOption: '描写', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 4, phase: 'formal', imageName: 'cybx-f-04', imagePath: '/assets/aistudio/cybx-f-04_7bac514f.png', sentence: '爷爷戴着一副厚厚的（）子。', leftOption: '境', rightOption: '镜', correctKey: 'P', hasFeedback: false },
  { trialNumber: 5, phase: 'formal', imageName: 'cybx-f-05', imagePath: '/assets/aistudio/cybx-f-05_37b25110.png', sentence: '在比赛前夕，老师的一番话深深（）了我们，让大家重新燃起了信心。', leftOption: '鼓舞', rightOption: '鼓励', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 6, phase: 'formal', imageName: 'cybx-f-06', imagePath: '/assets/aistudio/cybx-f-06_76736ee5.png', sentence: '请把这（）纸交给老师。', leftOption: '张', rightOption: '章', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 7, phase: 'formal', imageName: 'cybx-f-07', imagePath: '/assets/aistudio/cybx-f-07_2b4566b3.png', sentence: '他从小就很（），学习成绩很好。', leftOption: '勤劳', rightOption: '勤奋', correctKey: 'P', hasFeedback: false },
  { trialNumber: 8, phase: 'formal', imageName: 'cybx-f-08', imagePath: '/assets/aistudio/cybx-f-08_06d9799c.png', sentence: '夜晚的村庄显得格外（），只有几声虫鸣在草丛里回响。', leftOption: '和平', rightOption: '安宁', correctKey: 'P', hasFeedback: false },
  { trialNumber: 9, phase: 'formal', imageName: 'cybx-f-09', imagePath: '/assets/aistudio/cybx-f-09_5c97ce77.png', sentence: '他把爷爷留下的老照片细心（）在木盒里，每次翻看都感到格外温暖。', leftOption: '珍藏', rightOption: '隐藏', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 10, phase: 'formal', imageName: 'cybx-f-10', imagePath: '/assets/aistudio/cybx-f-10_adf0e575.png', sentence: '我们周末回家吃团（）饭。', leftOption: '园', rightOption: '圆', correctKey: 'P', hasFeedback: false },
  { trialNumber: 11, phase: 'formal', imageName: 'cybx-f-11', imagePath: '/assets/aistudio/cybx-f-11_3ebf2683.png', sentence: '他非常（），及时发现了异常情况。', leftOption: '机灵', rightOption: '机警', correctKey: 'P', hasFeedback: false },
  { trialNumber: 12, phase: 'formal', imageName: 'cybx-f-12', imagePath: '/assets/aistudio/cybx-f-12_8a18891f.png', sentence: '夜里有点（），记得多穿一件外套。', leftOption: '凉', rightOption: '谅', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 13, phase: 'formal', imageName: 'cybx-f-13', imagePath: '/assets/aistudio/cybx-f-13_23cca646.png', sentence: '这种新型传感器十分（），即便是微弱的震动也能准确捕捉到。', leftOption: '灵敏', rightOption: '灵活', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 14, phase: 'formal', imageName: 'cybx-f-14', imagePath: '/assets/aistudio/cybx-f-14_f73367bd.png', sentence: '维持身体健康离不开一些（）的营养成分。', leftOption: '必须', rightOption: '必需', correctKey: 'P', hasFeedback: false },
  { trialNumber: 15, phase: 'formal', imageName: 'cybx-f-15', imagePath: '/assets/aistudio/cybx-f-15_4082188d.png', sentence: '他心（）装着很多秘密。', leftOption: '里', rightOption: '理', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 16, phase: 'formal', imageName: 'cybx-f-16', imagePath: '/assets/aistudio/cybx-f-16_c3a2943a.png', sentence: '为了让比赛流程更加顺畅，学生会不断地（）赛事规章，使活动更具专业性。', leftOption: '完善', rightOption: '完美', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 17, phase: 'formal', imageName: 'cybx-f-17', imagePath: '/assets/aistudio/cybx-f-17_033ee69a.png', sentence: '他对新的环境还不太（）。', leftOption: '适合', rightOption: '适应', correctKey: 'P', hasFeedback: false },
  { trialNumber: 18, phase: 'formal', imageName: 'cybx-f-18', imagePath: '/assets/aistudio/cybx-f-18_1dfac432.png', sentence: '这幅画值得好好（）。', leftOption: '观赏', rightOption: '欣赏', correctKey: 'P', hasFeedback: false },
  { trialNumber: 19, phase: 'formal', imageName: 'cybx-f-19', imagePath: '/assets/aistudio/cybx-f-19_9011e239.png', sentence: '虽然天气很热，但他没有像往常那样不断（），反而显得十分耐心。', leftOption: '抱怨', rightOption: '报怨', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 20, phase: 'formal', imageName: 'cybx-f-20', imagePath: '/assets/aistudio/cybx-f-20_cc39e510.png', sentence: '这是一（）高大的白杨树。', leftOption: '棵', rightOption: '颗', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 21, phase: 'formal', imageName: 'cybx-f-21', imagePath: '/assets/aistudio/cybx-f-21_f91323e1.png', sentence: '他遇到困难时，总是很（）。', leftOption: '勇敢', rightOption: '勇气', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 22, phase: 'formal', imageName: 'cybx-f-22', imagePath: '/assets/aistudio/cybx-f-22_ab3bc30d.png', sentence: '为了让教室整洁明亮，大家对桌椅进行了（）的清理。', leftOption: '完全', rightOption: '彻底', correctKey: 'P', hasFeedback: false },
  { trialNumber: 23, phase: 'formal', imageName: 'cybx-f-23', imagePath: '/assets/aistudio/cybx-f-23_dec055fb.png', sentence: '这种做法既节约时间，又可以（）效率。', leftOption: '增加', rightOption: '提高', correctKey: 'P', hasFeedback: false },
  { trialNumber: 24, phase: 'formal', imageName: 'cybx-f-24', imagePath: '/assets/aistudio/cybx-f-24_773afb46.png', sentence: '只要合理安排时间，学习与兴趣活动是可以（）的，两者并不矛盾。', leftOption: '兼顾', rightOption: '兼容', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 25, phase: 'formal', imageName: 'cybx-f-25', imagePath: '/assets/aistudio/cybx-f-25_e65068c2.png', sentence: '妈妈给我的面包上抹了蜂（），甜丝丝的很好吃。', leftOption: '密', rightOption: '蜜', correctKey: 'P', hasFeedback: false },
  { trialNumber: 26, phase: 'formal', imageName: 'cybx-f-26', imagePath: '/assets/aistudio/cybx-f-26_e5796903.png', sentence: '这张旧桌边缘有些破损了，老师说可以暂时（）一下，先继续用。', leftOption: '修补', rightOption: '修理', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 27, phase: 'formal', imageName: 'cybx-f-27', imagePath: '/assets/aistudio/cybx-f-27_565082dc.png', sentence: '他对这条路线非常（），几乎不用地图也能找到地点。', leftOption: '熟练', rightOption: '熟悉', correctKey: 'P', hasFeedback: false },
  { trialNumber: 28, phase: 'formal', imageName: 'cybx-f-28', imagePath: '/assets/aistudio/cybx-f-28_080daf97.png', sentence: '花儿开放的时（），蝴蝶就会飞来做客。', leftOption: '侯', rightOption: '候', correctKey: 'P', hasFeedback: false },
  { trialNumber: 29, phase: 'formal', imageName: 'cybx-f-29', imagePath: '/assets/aistudio/cybx-f-29_d683242b.png', sentence: '这首歌在学生中迅速（）。', leftOption: '流传', rightOption: '传播', correctKey: 'P', hasFeedback: false },
  { trialNumber: 30, phase: 'formal', imageName: 'cybx-f-30', imagePath: '/assets/aistudio/cybx-f-30_1c837415.png', sentence: '他明知道这次比赛很重要，（）他一点也不紧张。', leftOption: '但是', rightOption: '因此', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 31, phase: 'formal', imageName: 'cybx-f-31', imagePath: '/assets/aistudio/cybx-f-31_9aa41369.png', sentence: '为了表扬大家的努力，老师决定对这次表现突出的同学进行适当的（）。', leftOption: '奖励', rightOption: '激励', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 32, phase: 'formal', imageName: 'cybx-f-32', imagePath: '/assets/aistudio/cybx-f-32_8ab30662.png', sentence: '自由地读书不但有乐趣，而且常常能因书中某一隽永的句子而（），并对人生某一方面产生一种难得的顿悟。', leftOption: '融会贯通', rightOption: '豁然开朗', correctKey: 'P', hasFeedback: false },
  { trialNumber: 33, phase: 'formal', imageName: 'cybx-f-33', imagePath: '/assets/aistudio/cybx-f-33_3540d5e4.png', sentence: '小朋友们在黑板上（）动物。', leftOption: '话', rightOption: '画', correctKey: 'P', hasFeedback: false },
  { trialNumber: 34, phase: 'formal', imageName: 'cybx-f-34', imagePath: '/assets/aistudio/cybx-f-34_8ed55898.png', sentence: '长期睡眠不足会对学习成绩产生明显的（）。', leftOption: '影响', rightOption: '作用', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 35, phase: 'formal', imageName: 'cybx-f-35', imagePath: '/assets/aistudio/cybx-f-35_c5948cff.png', sentence: '在故事会上一位爷爷（）了他小时候的一段亲身经历。', leftOption: '讲述', rightOption: '叙述', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 36, phase: 'formal', imageName: 'cybx-f-36', imagePath: '/assets/aistudio/cybx-f-36_dd60e8f2.png', sentence: '出门要把帽子（）好。', leftOption: '带', rightOption: '戴', correctKey: 'P', hasFeedback: false },
  { trialNumber: 37, phase: 'formal', imageName: 'cybx-f-37', imagePath: '/assets/aistudio/cybx-f-37_fb6bd295.png', sentence: '这篇作文语言朴实，感情真挚，颇有（）力。', leftOption: '感染', rightOption: '影响', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 38, phase: 'formal', imageName: 'cybx-f-38', imagePath: '/assets/aistudio/cybx-f-38_8a4d9fac.png', sentence: '为了方便之后分析，老师要求我们将实验过程认真（）下来。', leftOption: '记录', rightOption: '记载', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 39, phase: 'formal', imageName: 'cybx-f-39', imagePath: '/assets/aistudio/cybx-f-39_6423849d.png', sentence: '还好我们提前做了路线规划，（）可能就会在山里迷路。', leftOption: '然而', rightOption: '不然', correctKey: 'P', hasFeedback: false },
  { trialNumber: 40, phase: 'formal', imageName: 'cybx-f-40', imagePath: '/assets/aistudio/cybx-f-40_117630ea.png', sentence: '他听见老师的声音，立刻（）过来。', leftOption: '抛', rightOption: '跑', correctKey: 'P', hasFeedback: false },
  { trialNumber: 41, phase: 'formal', imageName: 'cybx-f-41', imagePath: '/assets/aistudio/cybx-f-41_a73bfd89.png', sentence: '（）材料准备充分，本次展示才能顺利完成。', leftOption: '由于', rightOption: '虽然', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 42, phase: 'formal', imageName: 'cybx-f-42', imagePath: '/assets/aistudio/cybx-f-42_6f482d6f.png', sentence: '在进行课堂讨论时，教师更多是通过提问来（）学生思考，而不是直接给出答案。', leftOption: '指导', rightOption: '引导', correctKey: 'P', hasFeedback: false },
  { trialNumber: 43, phase: 'formal', imageName: 'cybx-f-43', imagePath: '/assets/aistudio/cybx-f-43_3c8bab94.png', sentence: '请问，（）个是你的书包？', leftOption: '哪', rightOption: '那', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 44, phase: 'formal', imageName: 'cybx-f-44', imagePath: '/assets/aistudio/cybx-f-44_56598879.png', sentence: '为了使文章更流畅，你可以适当（）部分内容。', leftOption: '删减', rightOption: '删除', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 45, phase: 'formal', imageName: 'cybx-f-45', imagePath: '/assets/aistudio/cybx-f-45_00c490a8.png', sentence: '根据树叶的变化，老师让我们试着（）明天可能出现的天气情况。', leftOption: '估计', rightOption: '预测', correctKey: 'P', hasFeedback: false },
  { trialNumber: 46, phase: 'formal', imageName: 'cybx-f-46', imagePath: '/assets/aistudio/cybx-f-46_0ac20f13.png', sentence: '这首（）旋律优美，班里同学都很喜欢。', leftOption: '歌唱', rightOption: '歌曲', correctKey: 'P', hasFeedback: false },
  { trialNumber: 47, phase: 'formal', imageName: 'cybx-f-47', imagePath: '/assets/aistudio/cybx-f-47_d1d6f2d7.png', sentence: '这个计划（）了出乎意料的效果，让大家都十分惊喜。', leftOption: '产生', rightOption: '发生', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 48, phase: 'formal', imageName: 'cybx-f-48', imagePath: '/assets/aistudio/cybx-f-48_ac850084.png', sentence: '同学们围在窗边，认真（）着窗外的天气变化。', leftOption: '观看', rightOption: '观察', correctKey: 'P', hasFeedback: false },
  { trialNumber: 49, phase: 'formal', imageName: 'cybx-f-49', imagePath: '/assets/aistudio/cybx-f-49_19712f05.png', sentence: '这项活动在学生中引起了（）的关注，许多人都积极报名参加。', leftOption: '广泛', rightOption: '普遍', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 50, phase: 'formal', imageName: 'cybx-f-50', imagePath: '/assets/aistudio/cybx-f-50_6b8559a7.png', sentence: '考试前，我的（）情有点紧张。', leftOption: '新', rightOption: '心', correctKey: 'P', hasFeedback: false },
  { trialNumber: 51, phase: 'formal', imageName: 'cybx-f-51', imagePath: '/assets/aistudio/cybx-f-51_f36049c5.png', sentence: '为了给我们惊喜，他（）提前赶回了学校。', leftOption: '特意', rightOption: '故意', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 52, phase: 'formal', imageName: 'cybx-f-52', imagePath: '/assets/aistudio/cybx-f-52_2a843f06.png', sentence: '冬季的风特别大，行人不得不（）路边的栏杆才能稳住身体。', leftOption: '倚靠', rightOption: '依靠', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 53, phase: 'formal', imageName: 'cybx-f-53', imagePath: '/assets/aistudio/cybx-f-53_43da2e50.png', sentence: '这几天气温（）下降。', leftOption: '连续', rightOption: '持续', correctKey: 'P', hasFeedback: false },
  { trialNumber: 54, phase: 'formal', imageName: 'cybx-f-54', imagePath: '/assets/aistudio/cybx-f-54_b78adf53.png', sentence: '要是你做事总是（），那很难把事情做到最好。', leftOption: '一心一意', rightOption: '三心二意', correctKey: 'P', hasFeedback: false },
  { trialNumber: 55, phase: 'formal', imageName: 'cybx-f-55', imagePath: '/assets/aistudio/cybx-f-55_ed037785.png', sentence: '在讨论问题时，我们要学会（）他人的观点，即使它与自己的想法不同。', leftOption: '尊重', rightOption: '尊敬', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 56, phase: 'formal', imageName: 'cybx-f-56', imagePath: '/assets/aistudio/cybx-f-56_b2a850e7.png', sentence: '他坦然（）了同学们的建议，并准备做出改变。', leftOption: '接收', rightOption: '接受', correctKey: 'P', hasFeedback: false },
  { trialNumber: 57, phase: 'formal', imageName: 'cybx-f-57', imagePath: '/assets/aistudio/cybx-f-57_502a4a5a.png', sentence: '教室里挂着一只大（）表。', leftOption: '钟', rightOption: '中', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 58, phase: 'formal', imageName: 'cybx-f-58', imagePath: '/assets/aistudio/cybx-f-58_a17e0072.png', sentence: '为（）同学们对实验的担忧，老师提前向大家详细解释了操作步骤和注意事项。', leftOption: '排除', rightOption: '消除', correctKey: 'P', hasFeedback: false },
  { trialNumber: 59, phase: 'formal', imageName: 'cybx-f-59', imagePath: '/assets/aistudio/cybx-f-59_d630437b.png', sentence: '这部纪录片（）了战争中的真实场景。', leftOption: '记录', rightOption: '记载', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 60, phase: 'formal', imageName: 'cybx-f-60', imagePath: '/assets/aistudio/cybx-f-60_bd31c435.png', sentence: '在演讲中，她用真挚的语言（）了自己对家乡深深的热爱。', leftOption: '表露', rightOption: '表达', correctKey: 'P', hasFeedback: false },
  { trialNumber: 61, phase: 'formal', imageName: 'cybx-f-61', imagePath: '/assets/aistudio/cybx-f-61_eaec8070.png', sentence: '（）条件受限，研究团队依然坚持逐项记录所有观测数据。', leftOption: '由于', rightOption: '尽管', correctKey: 'P', hasFeedback: false },
  { trialNumber: 62, phase: 'formal', imageName: 'cybx-f-62', imagePath: '/assets/aistudio/cybx-f-62_581f5465.png', sentence: '火山突然（），村民紧急撤离。', leftOption: '爆发', rightOption: '暴发', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 63, phase: 'formal', imageName: 'cybx-f-63', imagePath: '/assets/aistudio/cybx-f-63_5aee6692.png', sentence: '一切都要为构成（）的图画而存在，绝不允许有欠美伤美的败笔。', leftOption: '完整', rightOption: '完美', correctKey: 'P', hasFeedback: false },
  { trialNumber: 64, phase: 'formal', imageName: 'cybx-f-64', imagePath: '/assets/aistudio/cybx-f-64_64b114e1.png', sentence: '这部纪录片让我们对自然环境有了更加（）的认识。', leftOption: '深刻', rightOption: '深厚', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 65, phase: 'formal', imageName: 'cybx-f-65', imagePath: '/assets/aistudio/cybx-f-65_6ce11101.png', sentence: '经过这次活动，我真正（）到了合作的重要性和团队力量的珍贵。', leftOption: '体会', rightOption: '体验', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 66, phase: 'formal', imageName: 'cybx-f-66', imagePath: '/assets/aistudio/cybx-f-66_6ccf21f1.png', sentence: '为了画好这幅作品，他特意（）了最适合表现光影效果的几支铅笔。', leftOption: '选择', rightOption: '挑选', correctKey: 'P', hasFeedback: false },
  { trialNumber: 67, phase: 'formal', imageName: 'cybx-f-67', imagePath: '/assets/aistudio/cybx-f-67_3fca93e5.png', sentence: '家长一直默默地（）孩子的决定。', leftOption: '支持', rightOption: '支撑', correctKey: 'Q', hasFeedback: false },
  { trialNumber: 68, phase: 'formal', imageName: 'cybx-f-68', imagePath: '/assets/aistudio/cybx-f-68_d06424ac.png', sentence: '在表演开始前，演员们在后台（）地做最后的准备。', leftOption: '紧凑', rightOption: '紧张', correctKey: 'P', hasFeedback: false },
  { trialNumber: 69, phase: 'formal', imageName: 'cybx-f-69', imagePath: '/assets/aistudio/cybx-f-69_697f2aa0.png', sentence: '为了写好这篇作文，老师要求我们先（）一下事情可能的发展。', leftOption: '想象', rightOption: '设想', correctKey: 'P', hasFeedback: false },
  { trialNumber: 70, phase: 'formal', imageName: 'cybx-f-70', imagePath: '/assets/aistudio/cybx-f-70_635a29a3.png', sentence: '这些统计数据能很好地（）学生在不同阶段的学习变化情况。', leftOption: '反映', rightOption: '显示', correctKey: 'Q', hasFeedback: false },
];
