import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import { READING_IMAGE_URL, REPORT_DIMENSIONS_BLUEPRINT } from '../data/frameworkCatalog';

type BlueprintTab = 'radar' | 'trajectory' | 'advice';

interface ReportFrameworkSectionProps {
  onOpenApiWorkbench: () => void;
}

export function ReportFrameworkSection({ onOpenApiWorkbench }: ReportFrameworkSectionProps) {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('radar');
  const [imageError, setImageError] = useState(false);

  return (
    <section id="report-blueprint" className="py-16 md:py-20 bg-white border-t border-b border-[#E4E8E2]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#5A665E]">
              大数据分析与科学育儿报告框架 · 暂不预置虚假诊断结果
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#1B241F] tracking-tight">
              数据驱动的报告呈现结构
            </h2>
            <p className="text-sm text-[#5A665E] leading-relaxed">
              当后台完成作答采集并调用常模引擎与大模型接口后，报告将按以下三个标准化数据插槽自动装配，向家长输出清晰温和、可落地的家庭养育指南。
            </p>
          </div>

          <div
            role="tablist"
            aria-label="报告结构蓝图切换"
            className="inline-flex items-center gap-1 p-1 bg-[#F2F5F1] rounded-lg shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'radar'}
              onClick={() => setActiveTab('radar')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'radar'
                  ? 'bg-white text-[#1B241F] shadow-xs'
                  : 'text-[#5A665E] hover:text-[#1B241F]'
              }`}
            >
              多维常模雷达结构
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'trajectory'}
              onClick={() => setActiveTab('trajectory')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'trajectory'
                  ? 'bg-white text-[#1B241F] shadow-xs'
                  : 'text-[#5A665E] hover:text-[#1B241F]'
              }`}
            >
              成长轨迹建模槽位
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'advice'}
              onClick={() => setActiveTab('advice')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'advice'
                  ? 'bg-white text-[#1B241F] shadow-xs'
                  : 'text-[#5A665E] hover:text-[#1B241F]'
              }`}
            >
              科学育儿建议输出
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Editorial visual */}
          <div className="lg:col-span-5">
            <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-[#E4E8E2] bg-[#F7F8F6] flex flex-col">
              <div className="relative flex-1 min-h-[260px]">
                {!imageError ? (
                  <img
                    src={READING_IMAGE_URL}
                    alt="家长与幼儿在自然光窗边共读绘本"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#EEF2EC]">
                    <BookOpen className="w-9 h-9 text-[#2E5B45] mb-3" />
                    <p className="font-display text-sm font-medium text-[#1B241F]">
                      亲子日常观察与陪伴报告
                    </p>
                  </div>
                )}
              </div>
              <div className="p-5 bg-[#F7F8F6] border-t border-[#E4E8E2] space-y-1.5">
                <p className="text-xs font-medium text-[#1B241F]">
                  报告设计原则：温和解读，去焦虑化表达
                </p>
                <p className="text-xs text-[#5A665E] leading-relaxed">
                  避免冰冷的医学标签，通过发展区间与日常互动建议，协助父母建立科学的家庭观察视角。
                </p>
              </div>
            </div>
          </div>

          {/* Right: Structured Data-Binding Blueprint Container */}
          <div className="lg:col-span-7 bg-[#F7F8F6] border border-[#E4E8E2] rounded-2xl p-6 md:p-8 flex flex-col justify-between">
            {activeTab === 'radar' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E4E8E2]">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#1B241F]">
                      五维发展常模映射框架
                    </h3>
                    <p className="text-xs text-[#5A665E]">
                      绑定字段：dimensionScores[] · 待接入后端常模计算 API
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#5A665E]">SCHEMA: RADAR-V1</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Minimal SVG Radar Skeleton */}
                  <div className="md:col-span-5 flex items-center justify-center py-2">
                    <svg
                      viewBox="0 0 220 220"
                      className="w-48 h-48 text-[#5A665E]"
                      role="img"
                      aria-label="五维发展常模雷达结构占位图"
                    >
                      {/* Outer & inner pentagons */}
                      <polygon
                        points="110,24 192,83 161,180 59,180 28,83"
                        fill="none"
                        stroke="#D4DCD6"
                        strokeWidth="1"
                      />
                      <polygon
                        points="110,52 165,92 144,157 76,157 55,92"
                        fill="none"
                        stroke="#D4DCD6"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <polygon
                        points="110,81 137,101 127,133 93,133 83,101"
                        fill="none"
                        stroke="#E4E8E2"
                        strokeWidth="1"
                      />
                      {/* Axis lines */}
                      <line x1="110" y1="110" x2="110" y2="24" stroke="#DCE3DD" strokeWidth="1" />
                      <line x1="110" y1="110" x2="192" y2="83" stroke="#DCE3DD" strokeWidth="1" />
                      <line x1="110" y1="110" x2="161" y2="180" stroke="#DCE3DD" strokeWidth="1" />
                      <line x1="110" y1="110" x2="59" y2="180" stroke="#DCE3DD" strokeWidth="1" />
                      <line x1="110" y1="110" x2="28" y2="83" stroke="#DCE3DD" strokeWidth="1" />
                      {/* Reserved contour slot */}
                      <polygon
                        points="110,46 172,90 148,162 72,155 48,89"
                        fill="#2E5B45"
                        fillOpacity="0.08"
                        stroke="#2E5B45"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <text x="110" y="14" textAnchor="middle" fontSize="10" fill="#5A665E">
                        认知
                      </text>
                      <text x="202" y="84" textAnchor="start" fontSize="10" fill="#5A665E">
                        情绪
                      </text>
                      <text x="172" y="196" textAnchor="middle" fontSize="10" fill="#5A665E">
                        语言
                      </text>
                      <text x="48" y="196" textAnchor="middle" fontSize="10" fill="#5A665E">
                        专注
                      </text>
                      <text x="18" y="84" textAnchor="end" fontSize="10" fill="#5A665E">
                        社交
                      </text>
                    </svg>
                  </div>

                  {/* Dimension binding slots */}
                  <div className="md:col-span-7 divide-y divide-[#E4E8E2]">
                    {REPORT_DIMENSIONS_BLUEPRINT.map((dim) => (
                      <div key={dim.key} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#1B241F]">{dim.label}</span>
                          <span className="text-xs font-mono text-[#2E5B45]">{dim.normSlot}</span>
                        </div>
                        <p className="text-xs text-[#5A665E] mt-0.5">{dim.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'trajectory' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E4E8E2]">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#1B241F]">
                      纵向月龄成长曲线数据槽位
                    </h3>
                    <p className="text-xs text-[#5A665E]">
                      绑定字段：longitudinalSeries[] · 支持多次测评历史叠加
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#5A665E]">SCHEMA: CURVE-V1</span>
                </div>

                <div className="bg-white border border-[#E4E8E2] rounded-xl p-5">
                  <svg
                    viewBox="0 0 460 170"
                    className="w-full h-44"
                    role="img"
                    aria-label="纵向成长曲线容器结构占位图"
                  >
                    {/* Horizontal grid lines */}
                    {[30, 65, 100, 135].map((y) => (
                      <line
                        key={y}
                        x1="36"
                        y1={y}
                        x2="440"
                        y2={y}
                        stroke="#ECEFE9"
                        strokeWidth="1"
                      />
                    ))}
                    {/* Cohort reference band placeholder */}
                    <path
                      d="M40,120 Q160,96 280,72 T430,40 L430,78 Q280,104 160,124 T40,140 Z"
                      fill="#2E5B45"
                      fillOpacity="0.07"
                    />
                    <path
                      d="M40,130 Q160,110 280,88 T430,58"
                      fill="none"
                      stroke="#2E5B45"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    <text x="40" y="158" fontSize="10" fill="#5A665E">
                      12月龄
                    </text>
                    <text x="165" y="158" fontSize="10" fill="#5A665E">
                      24月龄
                    </text>
                    <text x="295" y="158" fontSize="10" fill="#5A665E">
                      36月龄
                    </text>
                    <text x="405" y="158" fontSize="10" fill="#5A665E">
                      60月龄
                    </text>
                  </svg>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5A665E]">
                  <div className="p-4 bg-white border border-[#E4E8E2] rounded-xl space-y-1">
                    <p className="font-medium text-[#1B241F]">同龄样本常模带（P25–P75）</p>
                    <p>后台大数据接口返回同月龄儿童参考区间，避免单一绝对分值误导家长。</p>
                  </div>
                  <div className="p-4 bg-white border border-[#E4E8E2] rounded-xl space-y-1">
                    <p className="font-medium text-[#1B241F]">阶段复测对比触发点</p>
                    <p>每间隔 3–6 个月记录一次追踪向量，自动生成发展速度变化提示。</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advice' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E4E8E2]">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#1B241F]">
                      科学育儿建议输出模板槽位
                    </h3>
                    <p className="text-xs text-[#5A665E]">
                      绑定字段：parentingRecommendations[] · 由报告生成接口动态注入
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#5A665E]">SCHEMA: ADVICE-V1</span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      slot: '01 · 发展特征解读摘要槽位',
                      desc: '基于测评向量总结当前阶段优势能力与待支持观察点（由服务端接口生成文字）。',
                    },
                    {
                      slot: '02 · 日常家庭微游戏建议槽位',
                      desc: '按周频次推送适配月龄的亲子互动活动与游戏素材指引，支持收藏至成长档案。',
                    },
                    {
                      slot: '03 · 养育沟通与环境调整建议槽位',
                      desc: '结合教养环境上下文提供温和回应策略与作息观察清单。',
                    },
                  ].map((item) => (
                    <div
                      key={item.slot}
                      className="p-4 bg-white border border-dashed border-[#C9D3CB] rounded-xl space-y-1"
                    >
                      <p className="text-sm font-medium text-[#1B241F]">{item.slot}</p>
                      <p className="text-xs text-[#5A665E] leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#E4E8E2] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#5A665E]">
                当前页面仅展示报告框架结构，不生成模拟诊断报告
              </span>
              <button
                type="button"
                onClick={onOpenApiWorkbench}
                className="text-xs font-medium text-[#2E5B45] hover:underline underline-offset-4 cursor-pointer"
              >
                前往后台配置报告 API 接口 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
