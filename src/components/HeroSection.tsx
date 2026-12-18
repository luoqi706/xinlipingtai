import { ArrowRight, Sprout } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_URL } from '../data/frameworkCatalog';

interface HeroSectionProps {
  onExploreAssessments: () => void;
  onOpenDeveloper: () => void;
}

const OVERVIEW_STRIPS = [
  { index: '01', label: '发展心理学量表', value: '0–6 岁分段架构' },
  { index: '02', label: '大数据常模引擎', value: '多维因子标准化接口' },
  { index: '03', label: '科学育儿报告', value: '结构化建议生成框架' },
  { index: '04', label: '后台题库扩展', value: '研发端独立编排挂载' },
];

export function HeroSection({ onExploreAssessments, onOpenDeveloper }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="pt-12 pb-16 md:pt-16 md:pb-20">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left editorial proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#5A665E]">
                0–6 岁幼儿发展心理学测评与大数据养育平台 · 系统框架原型
              </p>

              <h1
                className="font-display font-semibold text-[#1B241F] tracking-tight leading-[1.16]"
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                以发展心理学与大数据，读懂孩子的每一次成长微光
              </h1>

              <p className="text-[15px] md:text-base text-[#5A665E] leading-relaxed max-w-[54ch]">
                初禾心研面向学龄前家庭构建专业幼儿心理评估体系。家长端提供温和直观的测评入口与科学育儿建议蓝图；测评题目编排、常模参数与外部算法 API 密钥则严格隔离于研发后台，支持团队持续扩展迭代。
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onExploreAssessments}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2E5B45]"
              >
                <span>浏览测评项目框架</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenDeveloper}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#1B241F] hover:text-[#2E5B45] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4 decoration-[#CBD4CD] hover:decoration-[#2E5B45]"
              >
                <span>配置题库与 API 接口</span>
              </button>
            </div>
          </div>

          {/* Right editorial imagery */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E4E8E2] bg-[#ECEFE9]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="自然日光下的极简蒙台梭利幼儿成长空间"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EEF2EC] to-[#E3E9E0]">
                  <Sprout className="w-10 h-10 text-[#2E5B45] mb-3" />
                  <p className="font-display text-base font-medium text-[#1B241F]">
                    自然发展观察空间
                  </p>
                  <p className="text-xs text-[#5A665E] mt-1">
                    初禾心研 · 儿童心理学评估展示视觉位
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column structural strip directly below hero split */}
        <div className="mt-12 pt-8 border-t border-b border-[#E4E8E2] pb-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {OVERVIEW_STRIPS.map((item) => (
            <div key={item.index} className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
                <span>{item.index}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{item.label}</span>
              </div>
              <p className="text-sm font-medium text-[#1B241F]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
