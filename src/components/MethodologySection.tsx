import { Layers } from 'lucide-react';
import { useState } from 'react';
import { BLOCKS_IMAGE_URL, METHODOLOGY_PILLARS } from '../data/frameworkCatalog';

export function MethodologySection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="methodology" className="py-16 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left sticky editorial intro + image */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#5A665E]">
                创业项目技术与心理学底座
              </p>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#1B241F] tracking-tight">
                前后端分离与研发权限边界设计
              </h2>
              <p className="text-sm text-[#5A665E] leading-relaxed">
                为保证专业心理学量表的严谨性与后续工程迭代效率，平台将「家长体验层」与「研发题库与算法配置层」清晰隔离，方便创业团队分角色协作推进。
              </p>
            </div>

            <div className="aspect-4/3 rounded-2xl overflow-hidden border border-[#E4E8E2] bg-[#ECEFE9]">
              {!imageError ? (
                <img
                  src={BLOCKS_IMAGE_URL}
                  alt="自然榉木几何积木与亚麻织物的极简静物摄影"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EEF2EC]">
                  <Layers className="w-8 h-8 text-[#2E5B45] mb-2" />
                  <p className="text-xs text-[#5A665E]">科学评估结构模块</p>
                </div>
              )}
            </div>
          </div>

          {/* Right numbered editorial pillars */}
          <div className="lg:col-span-7 divide-y divide-[#E4E8E2] border-t border-b border-[#E4E8E2]">
            {METHODOLOGY_PILLARS.map((pillar) => (
              <div key={pillar.index} className="py-6 first:pt-4 last:pb-4 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                <div className="sm:col-span-2">
                  <span className="font-mono text-sm font-medium text-[#2E5B45] tabular-nums">
                    {pillar.index}.
                  </span>
                </div>
                <div className="sm:col-span-10 space-y-1.5">
                  <h3 className="font-display text-base font-semibold text-[#1B241F]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#5A665E] leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
