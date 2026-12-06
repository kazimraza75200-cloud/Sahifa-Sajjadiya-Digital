import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Filter, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_PRAYERS,
  CATEGORY_MAP,
  DUA_CATEGORIES,
  normalizeForSearch,
} from '../data/sahifaCatalog';
import { DuaCategoryId } from '../types/sahifa';
import { HOVER_SPRING } from './HoverMotionPrimitives';

interface DuaIndexViewProps {
  selectedCategory: DuaCategoryId;
  onSelectCategory: (cat: DuaCategoryId) => void;
  onSelectDua: (duaId: string) => void;
  isDuaBookmarked: (duaId: string) => boolean;
  onToggleDuaBookmark: (duaId: string) => void;
  mode?: 'all' | 'munajat';
}

export const DuaIndexView: React.FC<DuaIndexViewProps> = ({
  selectedCategory,
  onSelectCategory,
  onSelectDua,
  isDuaBookmarked,
  onToggleDuaBookmark,
  mode = 'all',
}) => {
  const [filterText, setFilterText] = useState('');
  const [jumpNumber, setJumpNumber] = useState('');

  const activeCategory: DuaCategoryId = mode === 'munajat' ? 'munajat' : selectedCategory;

  const filteredDuas = useMemo(() => {
    let list = ALL_PRAYERS;
    if (activeCategory !== 'all') {
      list = list.filter((d) => d.category === activeCategory);
    }

    const q = normalizeForSearch(filterText);
    if (!q) return list;

    return list.filter((d) => {
      if (String(d.number) === q) return true;
      const haystack = normalizeForSearch(
        `${d.displayNumber} ${d.urduTitle} ${d.arabicTitle} ${d.englishTitle} ${d.introUrdu}`
      );
      return haystack.includes(q);
    });
  }, [activeCategory, filterText]);

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeForSearch(jumpNumber);
    const num = parseInt(cleaned, 10);
    if (isNaN(num)) return;
    if (mode === 'munajat' && num >= 1 && num <= 15) {
      onSelectDua(`munajat-${num}`);
      setJumpNumber('');
    } else if (num >= 1 && num <= 54) {
      onSelectDua(`dua-${num}`);
      setJumpNumber('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-16">
      {/* Page Heading & Quick Jump */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-blue-200/80 dark:border-blue-900/60">
        <div>
          <p className="text-xs font-ui text-[#1E3A8A] dark:text-[#C8A25B]">
            {mode === 'munajat'
              ? 'مناجاتِ خمسہ عشرہ — امام علی زین العابدین علیہ السلام'
              : 'مکمل فہرست بلحاظ دعا نمبر اور موضوع'}
          </p>
          <h1 className="mt-1 font-nastaleeq-tight text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">
            {mode === 'munajat' ? 'پندرہ مناجاتِ خمسہ عشرہ' : 'فہرستِ صحیفہ سجادیہ کاملہ'}
          </h1>
        </div>

        {/* Filter & Direct Dua Number Jump */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="عنوان یا نمبر سے فلٹر کریں..."
              className="w-full min-h-[44px] rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#12203A] pr-9 pl-8 text-sm font-nastaleeq-tight text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#1E3A8A] dark:focus:border-[#C8A25B] focus:outline-none"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText('')}
                aria-label="فلٹر صاف کریں"
                className="absolute left-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <form onSubmit={handleQuickJump} className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              value={jumpNumber}
              onChange={(e) => setJumpNumber(e.target.value)}
              placeholder={mode === 'munajat' ? 'نمبر (1-15)' : 'دعا نمبر (1-54)'}
              aria-label="دعا نمبر درج کریں"
              className="w-28 min-h-[44px] rounded-lg border border-blue-200 dark:border-blue-800 bg-[#F4F8FD] dark:bg-[#12203A] px-3 text-sm font-ui tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#1E3A8A] dark:focus:border-[#C8A25B] focus:outline-none"
            />
            <motion.button
              type="submit"
              whileHover={{ y: -1.5, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={HOVER_SPRING}
              className="hover-shimmer min-h-[44px] rounded-lg bg-[#1E3A8A] dark:bg-[#C8A25B] px-4 text-sm font-nastaleeq-tight text-[#F8FAFC] dark:text-[#0B1528] hover:bg-[#172E6E] dark:hover:bg-[#D7B56F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              کھولیں
            </motion.button>
          </form>
        </div>
      </div>

      {/* Category Filter Tabs (only on main index) */}
      {mode !== 'munajat' && (
        <div className="py-5 border-b border-blue-200/80 dark:border-blue-900/60">
          <div className="flex items-center gap-2 mb-3 text-xs font-ui text-slate-600 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>موضوع کے مطابق منتخب کریں</span>
          </div>
          <div
            role="tablist"
            aria-label="دعاؤں کے موضوعات"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DUA_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              const count =
                cat.id === 'all'
                  ? ALL_PRAYERS.length
                  : ALL_PRAYERS.filter((p) => p.category === cat.id).length;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(cat.id)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={HOVER_SPRING}
                  className={`min-h-[40px] inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E3A8A] dark:bg-[#C8A25B] text-[#F8FAFC] dark:text-[#0B1528] font-medium shadow-sm'
                      : 'bg-[#DCE8F6] dark:bg-[#12203A] text-slate-700 dark:text-slate-300 hover:bg-[#CFE0F5] dark:hover:bg-[#192B4D]'
                  }`}
                >
                  <span className="font-nastaleeq-tight text-base leading-none pb-0.5">
                    {cat.urduLabel}
                  </span>
                  <span className="font-ui tabular-nums text-xs opacity-80">
                    {count}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="py-4 flex items-center justify-between text-xs font-ui text-slate-600 dark:text-slate-400">
        <span className="tabular-nums">
          کل {filteredDuas.length} دعائیں دکھائی جا رہی ہیں
        </span>
        {activeCategory !== 'all' && mode !== 'munajat' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-[#1E3A8A] dark:text-[#C8A25B] hover:underline cursor-pointer"
          >
            تمام موضوعات دکھائیں
          </button>
        )}
      </div>

      {/* Archival Index Rows */}
      {filteredDuas.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-blue-300 dark:border-blue-800 rounded-xl">
          <p className="font-nastaleeq text-xl text-slate-700 dark:text-slate-300">
            اس تلاش کے مطابق کوئی دعا نہیں ملی۔
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterText('');
              onSelectCategory('all');
            }}
            className="mt-4 min-h-[44px] rounded-lg border border-blue-300 dark:border-blue-800 px-5 font-nastaleeq-tight text-base text-slate-800 dark:text-slate-200 hover:bg-[#DCE8F6] dark:hover:bg-[#12203A] cursor-pointer"
          >
            تمام دعائیں دکھائیں
          </button>
        </div>
      ) : (
        <div className="divide-y divide-blue-200/80 dark:divide-blue-900/60 border-t border-b border-blue-200/80 dark:border-blue-900/60">
          {filteredDuas.map((dua) => {
            const bookmarked = isDuaBookmarked(dua.id);
            const cat = CATEGORY_MAP[dua.category];
            return (
              <motion.div
                key={dua.id}
                whileHover={{ x: -4 }}
                transition={HOVER_SPRING}
                className="group hover-rtl-hairline flex items-center justify-between gap-4 py-4 px-2 sm:px-3 hover:bg-[#DCE8F6]/70 dark:hover:bg-[#12203A] transition-colors rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => onSelectDua(dua.id)}
                  className="flex flex-1 min-w-0 items-start sm:items-center gap-4 sm:gap-6 text-right cursor-pointer"
                >
                  {/* Tabular Numeral Index */}
                  <div className="w-14 sm:w-16 shrink-0 pt-1 sm:pt-0 text-center">
                    <span className="inline-block font-ui tabular-nums text-lg sm:text-xl font-semibold text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:scale-110">
                      {dua.section === 'sahifa' ? dua.displayNumber : `م${dua.number}`}
                    </span>
                  </div>

                  {/* Titles & Unboxed Metadata */}
                  <div className="min-w-0 flex-1">
                    <h2 className="font-nastaleeq-tight text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] transition-colors">
                      {dua.urduTitle}
                    </h2>
                    <p className="mt-0.5 font-arabic text-base text-slate-600 dark:text-slate-400 truncate">
                      {dua.arabicTitle}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                      <span>{cat?.urduLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{dua.verses.length} فقرات</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{dua.readMinutes} منٹ مطالعہ</span>
                      <span aria-hidden="true" className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline italic font-editorial text-sm">
                        {dua.englishTitle}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Bookmark Action */}
                <motion.button
                  type="button"
                  onClick={() => onToggleDuaBookmark(dua.id)}
                  aria-label={bookmarked ? 'بُک مارک ہٹائیں' : 'بُک مارک میں محفوظ کریں'}
                  aria-pressed={bookmarked}
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  transition={HOVER_SPRING}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors shrink-0 cursor-pointer ${
                    bookmarked
                      ? 'text-[#1E3A8A] dark:text-[#C8A25B] bg-[#1E3A8A]/10 dark:bg-[#C8A25B]/15'
                      : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-blue-200/60 dark:hover:bg-blue-900/50'
                  }`}
                >
                  {bookmarked ? (
                    <BookmarkCheck className="h-5 w-5" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
