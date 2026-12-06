import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveTab } from '../types/sahifa';
import { HOVER_SPRING } from './HoverMotionPrimitives';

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
  const [hoveredNav, setHoveredNav] = useState<ActiveTab | null>(null);

  return (
    <header className="sticky top-0 z-30 h-[54px] md:h-16 border-b border-blue-800/80 dark:border-blue-900/80 bg-[#0F244D]/95 dark:bg-[#081329]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <motion.button
          type="button"
          onClick={() => onNavigate('overview')}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={HOVER_SPRING}
          className="font-nastaleeq-tight text-xl md:text-2xl font-bold text-[#F1D99E] hover:text-[#FBF2D5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C98B] rounded"
        >
          صحیفہ سجادیہ
        </motion.button>

        {/* Zone 2: 4 concise single-line navigation links with gliding hover indicator */}
        <nav
          aria-label="بنیادی مینیو"
          onMouseLeave={() => setHoveredNav(null)}
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const isHighlighted = hoveredNav === item.id || (!hoveredNav && isActive);
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                onMouseEnter={() => setHoveredNav(item.id)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={HOVER_SPRING}
                className={`relative font-nastaleeq-tight text-lg whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C98B] rounded-t ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-blue-200/85 hover:text-white'
                }`}
              >
                {item.label}
                {isHighlighted && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[#E5C98B] dark:bg-[#C8A25B]"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Search) */}
        <div className="flex items-center shrink-0">
          <motion.button
            type="button"
            onClick={onOpenSearch}
            whileHover={{ y: -1.5, scale: 1.025 }}
            whileTap={{ scale: 0.97 }}
            transition={HOVER_SPRING}
            className="hover-shimmer group inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#C8A25B] px-4 py-2 text-sm font-medium text-[#0B1528] hover:bg-[#D8B874] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F244D] focus-visible:ring-[#E5C98B]"
            aria-label="دعائیں اور فقرات تلاش کریں"
          >
            <Search
              className="h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6"
              aria-hidden="true"
            />
            <span className="font-nastaleeq-tight text-base leading-none pb-0.5">تلاش</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
};
