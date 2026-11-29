import React from 'react';
import { BookOpen, Bookmark, Home, List } from 'lucide-react';
import { ActiveTab } from '../types/sahifa';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  bookmarkCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onNavigate,
  bookmarkCount,
}) => {
  const items: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'ابتدائیہ', icon: Home },
    { id: 'index', label: 'فہرست', icon: List },
    { id: 'reader', label: 'تلاوت', icon: BookOpen },
    { id: 'bookmarks', label: 'پسندیدہ', icon: Bookmark },
  ];

  return (
    <nav
      aria-label="موبائل نیویگیشن"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden border-t border-blue-200 dark:border-blue-900/70 bg-[#EBF2FA]/95 dark:bg-[#0B1528]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 h-14 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id || (item.id === 'index' && activeTab === 'munajat');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#1E3A8A] dark:text-[#C8A25B]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.id === 'bookmarks' && bookmarkCount > 0 && (
                  <span className="font-ui tabular-nums absolute -top-1.5 -left-2.5 text-[10px] font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                    {bookmarkCount}
                  </span>
                )}
              </div>
              <span className="font-nastaleeq-tight text-xs leading-none mt-1">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
