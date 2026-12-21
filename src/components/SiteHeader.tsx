import { Lock, Menu, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { SitePage, WorkspaceView } from '../types';

interface SiteHeaderProps {
  activeView: WorkspaceView;
  activePage: SitePage;
  onNavigatePage: (page: SitePage) => void;
  onExitDeveloper: () => void;
  onOpenNewModule: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: Array<{ id: SitePage; label: string }> = [
  { id: 'home', label: '首页' },
  { id: 'catalog', label: '测评库' },
  { id: 'dimensions', label: '认知维度' },
  { id: 'records', label: '测验记录' },
];

export function SiteHeader({
  activeView,
  activePage,
  onNavigatePage,
  onExitDeveloper,
  onOpenNewModule,
  onOpenAdmin,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: SitePage) => {
    setMobileMenuOpen(false);
    onNavigatePage(page);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F6]/92 backdrop-blur-md border-b border-[#E4E8E2] print:hidden">
      <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Left: Brand Wordmark */}
        <button
          type="button"
          onClick={() => (activeView === 'developer' ? onExitDeveloper() : handleSelectPage('home'))}
          className="inline-flex items-center gap-2.5 text-[#1B241F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B45] rounded-md"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#2E5B45]"
          >
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M12 16.5V8.5M12 12.5C9.5 12.5 8 11 8 8.8C10.2 8.8 11.7 10.2 12 12.5ZM12 11C14.5 11 16 9.5 16 7.3C13.8 7.3 12.3 8.7 12 11Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-[17px] font-semibold tracking-tight">初禾心研</span>
        </button>

        {activeView === 'developer' ? (
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenNewModule}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增项目</span>
            </button>
            <button
              type="button"
              onClick={onExitDeveloper}
              className="text-xs font-medium text-[#5A665E] hover:text-[#1B241F] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              返回站点
            </button>
          </div>
        ) : (
          <>
            {/* Center: Single-line navigation links */}
            <nav aria-label="主导航" className="hidden md:flex items-center gap-8">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    className={`relative py-5 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive ? 'text-[#1B241F]' : 'text-[#66736B] hover:text-[#1B241F]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#2E5B45]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: Developer Backend Entry + Primary Action + Mobile Menu Trigger */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5A665E] hover:text-[#1B241F] border border-[#DCE3DD] hover:border-[#2E5B45] rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-[#2E5B45]" />
                <span>研发后台</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPage('catalog')}
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#2E5B45] hover:bg-[#234735] rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                开始测评
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#1B241F] hover:bg-[#ECEFE9] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {activeView === 'frontstage' && mobileMenuOpen && (
        <nav
          aria-label="移动端导航"
          className="md:hidden border-t border-[#E4E8E2] bg-[#F7F8F6] px-6 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                className={`w-full text-left py-2.5 text-sm font-medium border-b border-[#ECEFE9] cursor-pointer ${
                  isActive ? 'text-[#2E5B45]' : 'text-[#5A665E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="w-full flex items-center gap-2 text-left py-2.5 text-sm font-medium text-[#2E5B45] cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>研发后台</span>
          </button>
        </nav>
      )}
    </header>
  );
}
