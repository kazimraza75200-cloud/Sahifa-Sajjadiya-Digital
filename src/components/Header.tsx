import React from 'react';
import { Search } from 'lucide-react';
import { ActiveTab } from '../types/sahifa';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'index', label: 'فہرستِ دعا' },
  { id: 'reader', label: 'تلاوت و مطالعہ' },
  { id: 'munajat', label: 'مناجات' },
  { id: 'bookmarks', label: 'پسندیدہ' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  onOpenSearch,
}) => {
  return (
    <header className="sticky top-0 z-30 h-[54px] md:h-16 border-b border-stone-200/80 dark:border-stone-800/90 bg-[#FBF9F5]/95 dark:bg-[#111312]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="font-nastaleeq-tight text-xl md:text-2xl font-bold text-[#14532D] dark:text-[#E5C98B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#C8A25B] rounded"
        >
          صحیفہ سجادیہ
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="بنیادی مینیو"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`font-nastaleeq-tight text-lg whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#C8A25B] rounded-t ${
                  isActive
                    ? 'border-[#14532D] dark:border-[#C8A25B] text-[#14532D] dark:text-[#F3EFE6] font-semibold'
                    : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Search) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#14532D] dark:bg-[#C8A25B] px-4 py-2 text-sm font-medium text-[#FBF9F5] dark:text-[#111312] hover:bg-[#0F3F22] dark:hover:bg-[#D7B56F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#C8A25B]"
            aria-label="دعائیں اور فقرات تلاش کریں"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-nastaleeq-tight text-base leading-none pb-0.5">تلاش</span>
          </button>
        </div>
      </div>
    </header>
  );
};
