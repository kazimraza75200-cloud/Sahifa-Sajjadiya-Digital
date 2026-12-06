import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORY_MAP, searchSahifa } from '../data/sahifaCatalog';
import { HOVER_SPRING } from './HoverMotionPrimitives';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (duaId: string, verseNumber?: number) => void;
}

const SUGGESTED_QUERIES = [
  'مکارم الاخلاق',
  'والدین',
  'رمضان',
  'توبہ',
  'بیماری',
  '20',
  'الْحَمْدُ لِلَّهِ',
];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(() => searchSahifa(query), [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-12 sm:pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="دعائیں اور فقرات تلاش کریں"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-[#EBF2FA] dark:bg-[#12203A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-blue-200 dark:border-blue-900/70 px-4 py-3">
          <Search
            className="h-5 w-5 shrink-0 text-[#1E3A8A] dark:text-[#C8A25B]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="دعا نمبر، اردو ترجمہ، عربی متن یا موضوع تلاش کریں..."
            className="flex-1 min-h-[44px] bg-transparent font-nastaleeq-tight text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="تلاش صاف کریں"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-md border border-blue-200 dark:border-blue-800 px-2.5 text-xs font-ui text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[65vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div className="py-4">
              <p className="text-xs font-ui text-slate-600 dark:text-slate-400 mb-3">
                فوری تلاش کے لیے منتخب موضوعات:
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUERIES.map((term) => (
                  <motion.button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={HOVER_SPRING}
                    className="min-h-[38px] rounded-lg border border-blue-200 dark:border-blue-800 bg-[#DCE8F6] dark:bg-[#0B1528] px-3.5 text-sm font-nastaleeq-tight text-slate-800 dark:text-slate-200 hover:border-[#1E3A8A] dark:hover:border-[#C8A25B] hover:text-[#1E3A8A] dark:hover:text-[#E5C98B] transition-colors cursor-pointer"
                  >
                    {term}
                  </motion.button>
                ))}
              </div>
              <p className="mt-6 font-nastaleeq-tight text-sm text-slate-600 dark:text-slate-400">
                آپ عربی اعراب (زبر، زیر، پیش) کے بغیر بھی الفاظ تلاش کر سکتے ہیں، یا براہِ راست دعا نمبر (مثلاً 24 یا ٢٤) لکھ سکتے ہیں۔
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-nastaleeq text-xl text-slate-700 dark:text-slate-300">
                "{query}" کے لیے کوئی دعا یا فقرہ نہیں ملا۔
              </p>
              <p className="mt-1 font-nastaleeq-tight text-sm text-slate-500 dark:text-slate-400">
                کوئی دوسرا لفظ یا دعا نمبر آزمائیں۔
              </p>
            </div>
          ) : (
            <div className="divide-y divide-blue-200/80 dark:divide-blue-900/60">
              {results.map((match) => {
                const cat = CATEGORY_MAP[match.dua.category];
                return (
                  <motion.button
                    key={`${match.dua.id}-${match.verseNumber ?? 'title'}`}
                    type="button"
                    onClick={() => {
                      onSelectResult(match.dua.id, match.verseNumber);
                      onClose();
                    }}
                    whileHover={{ x: -4 }}
                    whileTap={{ scale: 0.992 }}
                    transition={HOVER_SPRING}
                    className="group hover-rtl-hairline w-full py-3.5 px-2 text-right flex items-start justify-between gap-4 hover:bg-[#DCE8F6] dark:hover:bg-[#0B1528] rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                        <span className="tabular-nums font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
                          {match.dua.section === 'sahifa'
                            ? `دعا ${match.dua.displayNumber}`
                            : match.dua.displayNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cat?.urduLabel}</span>
                        {match.verseNumber && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">فقرہ {match.verseNumber}</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-1 font-nastaleeq-tight text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] transition-colors">
                        {match.dua.urduTitle}
                      </h3>

                      {match.snippetUrdu && (
                        <p className="mt-1 font-nastaleeq-tight text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {match.snippetUrdu}
                        </p>
                      )}
                    </div>

                    <ArrowLeft
                      className="h-4 w-4 mt-2 shrink-0 text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:-translate-x-1.5"
                      aria-hidden="true"
                    />
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
