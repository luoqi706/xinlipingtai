interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenDeveloper: () => void;
}

export function Footer({ onNavigateSection, onOpenDeveloper }: FooterProps) {
  return (
    <footer className="border-t border-[#E4E8E2] bg-white py-12">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-display text-base font-semibold text-[#1B241F]">初禾心研</p>
          <p className="text-xs text-[#5A665E]">
            0–6 岁幼儿发展心理学测评与科学育儿建议平台 · 大学生创业项目原型框架
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5A665E]">
          <button
            type="button"
            onClick={() => onNavigateSection('assessments')}
            className="hover:text-[#1B241F] transition-colors cursor-pointer"
          >
            测评项目框架
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('report-blueprint')}
            className="hover:text-[#1B241F] transition-colors cursor-pointer"
          >
            报告结构蓝图
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('methodology')}
            className="hover:text-[#1B241F] transition-colors cursor-pointer"
          >
            科研方法论
          </button>
          <button
            type="button"
            onClick={onOpenDeveloper}
            className="text-[#2E5B45] hover:underline underline-offset-4 cursor-pointer"
          >
            研发人员后台入口
          </button>
        </div>
      </div>
    </footer>
  );
}
