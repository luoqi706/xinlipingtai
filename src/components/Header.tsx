import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WorkspaceView } from '../types';

interface HeaderProps {
  activeView: WorkspaceView;
  onNavigateSection: (sectionId: string) => void;
  onSwitchView: (view: WorkspaceView) => void;
}

export function Header({ activeView, onNavigateSection, onSwitchView }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const handleViewToggle = () => {
    setMobileMenuOpen(false);
    onSwitchView(activeView === 'frontstage' ? 'developer' : 'frontstage');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F6]/90 backdrop-blur-md border-b border-[#E4E8E2]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSectionClick('top')}
          className="font-display text-lg font-semibold tracking-tight text-[#1B241F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-sm"
        >
          初禾心研
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A665E]"
        >
          <button
            type="button"
            onClick={() => handleSectionClick('assessments')}
            className="hover:text-[#1B241F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-sm"
          >
            测评项目
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('report-blueprint')}
            className="hover:text-[#1B241F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-sm"
          >
            分析与报告
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('methodology')}
            className="hover:text-[#1B241F] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-sm"
          >
            科学底座
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchView('developer');
            }}
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-sm ${
              activeView === 'developer'
                ? 'text-[#2E5B45] font-semibold underline underline-offset-4'
                : 'hover:text-[#1B241F]'
            }`}
          >
            研发后台
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={handleViewToggle}
            className="px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2E5B45]"
          >
            {activeView === 'frontstage' ? '进入研发后台' : '返回家长端展示'}
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden p-2 text-[#1B241F] hover:bg-[#E4E8E2]/60 rounded-lg transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4E8E2] bg-[#F7F8F6] px-6 py-4 space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-medium text-[#5A665E]">
            <button
              type="button"
              onClick={() => handleSectionClick('assessments')}
              className="text-left py-2 hover:text-[#1B241F] cursor-pointer"
            >
              测评项目
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick('report-blueprint')}
              className="text-left py-2 hover:text-[#1B241F] cursor-pointer"
            >
              分析与报告
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick('methodology')}
              className="text-left py-2 hover:text-[#1B241F] cursor-pointer"
            >
              科学底座
            </button>
          </div>
          <div className="pt-2 border-t border-[#E4E8E2]">
            <button
              type="button"
              onClick={handleViewToggle}
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-[#2E5B45] rounded-lg cursor-pointer"
            >
              {activeView === 'frontstage' ? '进入研发后台' : '返回家长端展示'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
