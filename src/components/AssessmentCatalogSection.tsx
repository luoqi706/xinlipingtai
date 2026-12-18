import { ArrowUpRight, Plus, SlidersHorizontal } from 'lucide-react';
import { AGE_FILTER_TABS } from '../data/frameworkCatalog';
import { AgeBandId, AssessmentModule } from '../types';

interface AssessmentCatalogSectionProps {
  modules: AssessmentModule[];
  selectedAgeBand: AgeBandId;
  onSelectAgeBand: (band: AgeBandId) => void;
  onOpenModuleShell: (module: AssessmentModule) => void;
  onOpenAddProjectWindow: () => void;
}

export function AssessmentCatalogSection({
  modules,
  selectedAgeBand,
  onSelectAgeBand,
  onOpenModuleShell,
  onOpenAddProjectWindow,
}: AssessmentCatalogSectionProps) {
  const publishedModules = modules.filter((mod) => mod.publishedToParents);
  const filteredModules =
    selectedAgeBand === 'all'
      ? publishedModules
      : publishedModules.filter((mod) => mod.ageBand === selectedAgeBand);

  return (
    <section id="assessments" className="py-16 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section header & interactive age-stage filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E8E2]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#5A665E]">
              家长端测评选择框架 · 量表内容由研发后台编写挂载
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#1B241F] tracking-tight">
              幼儿心理发展测评项目结构
            </h2>
            <p className="text-sm text-[#5A665E] leading-relaxed">
              以下为各发展维度的预留测评框架槽位。实际测试题干与评分细则由研发团队在后台编写后下发，此处仅展示前端选择界面与预留扩展窗口。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="按适用月龄筛选"
              className="inline-flex items-center gap-1 p-1 bg-[#ECEFE9] rounded-lg"
            >
              {AGE_FILTER_TABS.map((tab) => {
                const isActive = selectedAgeBand === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectAgeBand(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#1B241F] shadow-xs'
                        : 'text-[#5A665E] hover:text-[#1B241F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAddProjectWindow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2E5B45] bg-white border border-[#D4DCD6] hover:border-[#2E5B45] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>后台管理与新增</span>
            </button>
          </div>
        </div>

        {/* Assessment cards + Reserved Add Project Extension Slot */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((mod) => {
            const actualCount = mod.questions.length;
            const slotStatusText =
              actualCount > 0
                ? `已配置 ${actualCount} 题 · 约 ${mod.estimatedMinutes} 分钟`
                : `预留 ${mod.plannedItemCount} 题位 · 待后台注入`;

            return (
              <article
                key={mod.id}
                className="flex flex-col justify-between p-6 bg-white border border-[#E4E8E2] rounded-2xl hover:border-[#B9C5BC] transition-colors duration-150"
              >
                <div className="space-y-4">
                  {/* Unboxed inline metadata with separators */}
                  <div className="flex items-center gap-2 text-xs text-[#5A665E] font-mono tabular-nums">
                    <span>{mod.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{mod.ageLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans">{mod.domain}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-[#1B241F] leading-snug">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-[#2E5B45] font-medium">
                      理论参考：{mod.theoreticalBasis}
                    </p>
                    <p className="text-sm text-[#5A665E] leading-relaxed">
                      {mod.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#ECEFE9] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#5A665E] tabular-nums">
                    {slotStatusText}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenModuleShell(mod)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1B241F] hover:text-[#2E5B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>预览交互框架</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}

          {/* Reserved Extension Slot for Adding New Test Projects */}
          <button
            type="button"
            onClick={onOpenAddProjectWindow}
            className="group flex flex-col items-start justify-between p-6 text-left bg-[#F2F5F1] border border-dashed border-[#BFCAC1] hover:border-[#2E5B45] hover:bg-[#ECF1EA] rounded-2xl transition-colors duration-150 cursor-pointer min-h-[240px]"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#DCE3DD] flex items-center justify-center text-[#2E5B45] group-hover:bg-[#2E5B45] group-hover:text-white transition-colors duration-150">
                <Plus className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-[#5A665E]">预留扩展窗口 · 仅研发后台可见可编</p>
                <h3 className="font-display text-lg font-semibold text-[#1B241F]">
                  添加新测试项目槽位
                </h3>
                <p className="text-sm text-[#5A665E] leading-relaxed">
                  预留的新增测评模块接口。开发人员可在后台填写量表名称、适用月龄与心理学题目架构，一键挂载至此选择列表。
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#DCE3DD] w-full flex items-center justify-between text-xs font-medium text-[#2E5B45]">
              <span>前往后台编写测试项目</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
