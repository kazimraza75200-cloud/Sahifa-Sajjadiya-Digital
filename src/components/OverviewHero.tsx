import React, { useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, Headphones, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_PRAYERS,
  CATEGORY_MAP,
  DUA_CATEGORIES,
  HERO_MANUSCRIPT_IMAGE,
  INTERNET_ARCHIVE_SOURCE_URL,
  SHAMSA_MEDALLION_IMAGE,
} from '../data/sahifaCatalog';
import { DuaCategoryId, DuaItem, LastReadState } from '../types/sahifa';
import {
  HOVER_SPRING,
  LuminousManuscriptCard,
  ManuscriptImageFrame,
} from './HoverMotionPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

interface OverviewHeroProps {
  lastRead: LastReadState | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectDua: (duaId: string, verseNumber?: number) => void;
  onBrowseCategory: (categoryId: DuaCategoryId) => void;
  onOpenIndex: () => void;
}

export const OverviewHero: React.FC<OverviewHeroProps> = ({
  lastRead,
  darkMode,
  onToggleDarkMode,
  onSelectDua,
  onBrowseCategory,
  onOpenIndex,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [medallionFailed, setMedallionFailed] = useState(false);

  const lastReadDua: DuaItem | undefined = lastRead
    ? ALL_PRAYERS.find((d) => d.id === lastRead.duaId)
    : undefined;

  const featuredDuas = ALL_PRAYERS.filter((d) => d.featured).slice(0, 8);
  const categoryList = DUA_CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24 md:pb-16">
      {/* Archival Manuscript Marquee Hero: balanced 2-column split */}
      <section className="py-8 md:py-12 border-b border-blue-200/80 dark:border-blue-900/60">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial Title Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                <span>امام علی زین العابدین علیہ السلام</span>
                <span aria-hidden="true">·</span>
                <span>ترجمہ: علامہ مفتی جعفر حسین اعلیٰ اللہ مقامہ</span>
              </div>

              <h1
                className="mt-4 font-nastaleeq text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-slate-900 dark:text-[#F1F5F9] leading-[1.9]"
                style={{ textWrap: 'balance' }}
              >
                صحیفہ سجادیہ کاملہ اردو
              </h1>

              <p className="mt-2 font-editorial text-lg sm:text-xl italic text-[#1E3A8A] dark:text-[#C8A25B]">
                Al-Sahifa Al-Kamilah Al-Sajjadiyya — The Psalms of Islam
              </p>

              <p className="mt-5 font-nastaleeq text-lg sm:text-xl text-slate-700 dark:text-slate-300 max-w-2xl">
                زبورِ آلِ محمدؑ کی ۵۴ کامل دعائیں اور ۱۵ مناجاتِ خمسہ عشرہ — مستند عربی متن اور علامہ مفتی جعفر حسینؒ کے سلیس و بلیغ اردو ترجمے کے ساتھ، جمیل نوری نستعلیق رسم الخط، نائٹ موڈ، آڈیو تلاوت اور مکمل آف لائن مطالعے کی سہولت سے آراستہ۔
              </p>
            </div>

            {/* Primary Reading Actions */}
            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  onClick={() =>
                    lastReadDua
                      ? onSelectDua(lastReadDua.id, lastRead?.verseNumber)
                      : onSelectDua('dua-1')
                  }
                  whileHover={{ y: -2.5, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={HOVER_SPRING}
                  className="hover-shimmer group inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#1E3A8A] dark:bg-[#C8A25B] px-6 py-2.5 text-[#F8FAFC] dark:text-[#0B1528] hover:bg-[#172E6E] dark:hover:bg-[#D7B56F] transition-colors cursor-pointer"
                >
                  <BookOpen
                    className="h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6"
                    aria-hidden="true"
                  />
                  <span className="font-nastaleeq-tight text-lg font-medium leading-none pb-0.5">
                    {lastReadDua
                      ? `مطالعہ جاری رکھیں: دعا ${lastReadDua.urduNumber}`
                      : 'پہلی دعا سے تلاوت شروع کریں'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onOpenIndex}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={HOVER_SPRING}
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-blue-300 dark:border-blue-800 bg-[#DCE8F6]/60 dark:bg-[#12203A] px-5 py-2.5 text-slate-800 dark:text-slate-100 hover:bg-[#D1E1F4] dark:hover:bg-[#192B4D] hover:border-[#1E3A8A]/50 dark:hover:border-[#C8A25B]/60 transition-colors cursor-pointer"
                >
                  <span className="font-nastaleeq-tight text-lg leading-none pb-0.5">
                    مکمل فہرستِ دعا
                  </span>
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onToggleDarkMode}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={HOVER_SPRING}
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-[#DCE8F6]/70 dark:bg-[#12203A] px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:border-[#1E3A8A]/40 dark:hover:border-[#C8A25B]/50 transition-colors cursor-pointer"
                  aria-label={darkMode ? 'ڈے موڈ فعال کریں' : 'نائٹ موڈ فعال کریں'}
                >
                  {darkMode ? (
                    <Sun
                      className="h-4 w-4 text-[#C8A25B] transition-transform duration-300 ease-out group-hover:rotate-45 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  ) : (
                    <Moon
                      className="h-4 w-4 text-[#1E3A8A] transition-transform duration-300 ease-out group-hover:-rotate-12 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-nastaleeq-tight text-base leading-none pb-0.5">
                    {darkMode ? 'روشن موڈ' : 'نائٹ موڈ'}
                  </span>
                </motion.button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <PWAInstallButton />
                <a
                  href={INTERNET_ARCHIVE_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-xs font-ui text-slate-600 dark:text-slate-400 hover:text-[#1E3A8A] dark:hover:text-[#C8A25B] underline underline-offset-4 transition-colors"
                >
                  <span>Internet Archive Edition — Mufti Jafar Husain</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Illuminated Manuscript Focal Image with cursor parallax & golden sheen */}
          <div className="lg:col-span-6">
            <ManuscriptImageFrame
              className="h-full min-h-[260px] sm:min-h-[340px] rounded-xl border border-blue-200 dark:border-blue-900/70 bg-[#DCE8F6] dark:bg-[#12203A]"
              caption={
                <figcaption className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-[#F8FAFC]">
                  <p className="font-arabic text-xl sm:text-2xl text-[#E5C98B]">
                    الْحَمْدُ لِلَّهِ الْأَوَّلِ بِلَا أَوَّلٍ كَانَ قَبْلَهُ
                  </p>
                  <p className="mt-1.5 font-nastaleeq-tight text-sm sm:text-base text-blue-100">
                    آغازِ دعا اول · حمد و ثنائے الٰہی — انٹرنیٹ کے بغیر بھی مکمل مطالعہ دستیاب
                  </p>
                </figcaption>
              }
            >
              {!heroImgFailed ? (
                <img
                  src={HERO_MANUSCRIPT_IMAGE}
                  alt="قدیم اسلامی تذہیب و نقاشی سے مزین صحیفہ سجادیہ کا مخطوطہ"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1E3A8A] via-[#172E6E] to-[#0B1528] p-8 text-center">
                  <span className="font-arabic text-3xl text-[#E5C98B]">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </span>
                  <span className="mt-3 font-nastaleeq text-2xl text-[#F8FAFC]">
                    الصحیفۃ السجادیۃ الکاملہ
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#081021]/85 via-[#0B1528]/30 to-transparent" />
            </ManuscriptImageFrame>
          </div>
        </div>

        {/* Full-Width Archival Operational Utility Ribbon (4-col strip below split) */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-blue-200/80 dark:border-blue-900/60 pt-6">
          <div>
            <p className="font-ui tabular-nums text-2xl font-semibold text-slate-900 dark:text-slate-100">
              54
            </p>
            <p className="font-nastaleeq-tight text-base text-slate-600 dark:text-slate-400">
              مکمل دعائیں مع اردو ترجمہ
            </p>
          </div>
          <div>
            <p className="font-ui tabular-nums text-2xl font-semibold text-slate-900 dark:text-slate-100">
              15
            </p>
            <p className="font-nastaleeq-tight text-base text-slate-600 dark:text-slate-400">
              مناجاتِ خمسہ عشرہ
            </p>
          </div>
          <div>
            <p className="font-nastaleeq-tight text-xl font-semibold text-[#1E3A8A] dark:text-[#C8A25B]">
              جمیل نوری نستعلیق
            </p>
            <p className="font-nastaleeq-tight text-base text-slate-600 dark:text-slate-400">
              خوش خط و قابلِ تنظیم فانٹ
            </p>
          </div>
          <div>
            <p className="font-nastaleeq-tight text-xl font-semibold text-slate-900 dark:text-slate-100">
              آف لائن و آڈیو تلاوت
            </p>
            <p className="font-nastaleeq-tight text-base text-slate-600 dark:text-slate-400">
              موبائل PWA اور بُک مارکنگ
            </p>
          </div>
        </div>
      </section>

      {/* Featured Essential Duas */}
      <section className="py-10 md:py-12 border-b border-blue-200/80 dark:border-blue-900/60">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-ui text-[#1E3A8A] dark:text-[#C8A25B]">
              منتخب اور کثرت سے پڑھی جانے والی دعائیں
            </p>
            <h2 className="mt-1 font-nastaleeq-tight text-3xl font-bold text-slate-900 dark:text-slate-100">
              اہم اور مشہور دعائیں
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenIndex}
            className="font-nastaleeq-tight text-base text-[#1E3A8A] dark:text-[#C8A25B] hover:underline underline-offset-4 cursor-pointer"
          >
            تمام ۵۴ دعائیں دیکھیں ←
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredDuas.map((dua) => {
            const cat = CATEGORY_MAP[dua.category];
            return (
              <LuminousManuscriptCard
                key={dua.id}
                onClick={() => onSelectDua(dua.id)}
                className="group text-right flex flex-col justify-between rounded-xl border border-blue-200/90 dark:border-blue-900/70 bg-[#DCE8F6]/65 dark:bg-[#12203A] p-5 hover:border-[#1E3A8A]/60 dark:hover:border-[#C8A25B]/70 hover:shadow-lg hover:shadow-[#1E3A8A]/10 dark:hover:shadow-[#040915]/50 transition-colors cursor-pointer"
              >
                <div className="relative z-10 w-full">
                  <div className="flex items-center justify-between gap-2 text-xs font-ui text-slate-600 dark:text-slate-400">
                    <span className="tabular-nums font-semibold text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                      {dua.section === 'sahifa' ? `دعا ${dua.displayNumber}` : dua.displayNumber}
                    </span>
                    <span>{cat?.urduLabel}</span>
                  </div>

                  <h3 className="mt-3 font-nastaleeq-tight text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] transition-colors">
                    {dua.urduTitle}
                  </h3>

                  <p className="mt-2 font-arabic text-base text-slate-600 dark:text-slate-400 line-clamp-1">
                    {dua.arabicTitle}
                  </p>
                </div>

                <div className="relative z-10 w-full mt-5 pt-3 border-t border-blue-200/80 dark:border-blue-900/60 flex items-center justify-between text-xs font-ui text-slate-600 dark:text-slate-400">
                  <span className="tabular-nums">
                    {dua.verses.length} فقرات · {dua.readMinutes} منٹ
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:-translate-x-1">
                    <Headphones
                      className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>تلاوت</span>
                  </span>
                </div>
              </LuminousManuscriptCard>
            );
          })}
        </div>
      </section>

      {/* Thematic Categories + Scholarly Monograph Block */}
      <section className="py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-ui text-[#1E3A8A] dark:text-[#C8A25B]">
              موضوعاتی تقسیم برائے آسان تلاش
            </p>
            <h2 className="mt-1 font-nastaleeq-tight text-3xl font-bold text-slate-900 dark:text-slate-100">
              موضوعات کے مطابق فہرست
            </h2>

            <div className="mt-6 divide-y divide-blue-200/80 dark:divide-blue-900/60 border-t border-b border-blue-200/80 dark:border-blue-900/60">
              {categoryList.map((cat) => {
                const count = ALL_PRAYERS.filter((p) => p.category === cat.id).length;
                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    onClick={() => onBrowseCategory(cat.id)}
                    whileHover={{ x: -4 }}
                    whileTap={{ scale: 0.992 }}
                    transition={HOVER_SPRING}
                    className="group hover-rtl-hairline w-full py-4 flex items-center justify-between gap-4 text-right hover:bg-[#DCE8F6]/70 dark:hover:bg-[#12203A] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <h3 className="font-nastaleeq-tight text-xl font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C98B] transition-colors">
                        {cat.urduLabel}
                      </h3>
                      <p className="font-nastaleeq-tight text-sm text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                        {cat.descriptionUrdu}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs font-ui text-slate-600 dark:text-slate-400">
                      <span className="tabular-nums">{count} دعائیں</span>
                      <ArrowLeft
                        className="h-4 w-4 text-[#1E3A8A] dark:text-[#C8A25B] transition-transform duration-200 ease-out group-hover:-translate-x-1.5"
                        aria-hidden="true"
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Archival Edition Note with Shamsa Artwork */}
          <LuminousManuscriptCard
            as="aside"
            tiltIntensity={2}
            className="group lg:col-span-5 rounded-xl border border-blue-200/90 dark:border-blue-900/70 bg-[#DCE8F6]/65 dark:bg-[#12203A] hover:border-[#1E3A8A]/50 dark:hover:border-[#C8A25B]/60 transition-colors"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#D2E2F4] dark:bg-[#0E1A30]">
              {!medallionFailed ? (
                <img
                  src={SHAMSA_MEDALLION_IMAGE}
                  alt="اسلامی شمسہ نقاشی اور قدیمی مخطوطہ"
                  referrerPolicy="no-referrer"
                  onError={() => setMedallionFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1E3A8A] text-[#E5C98B] font-arabic text-2xl">
                  الصحيفة السجادية
                </div>
              )}
            </div>
            <div className="relative z-10 p-6">
              <p className="text-xs font-ui text-[#1E3A8A] dark:text-[#C8A25B]">
                تعارفِ ترجمہ و اشاعت
              </p>
              <h3 className="mt-1 font-nastaleeq-tight text-2xl font-bold text-slate-900 dark:text-slate-100">
                علامہ مفتی جعفر حسین اعلیٰ اللہ مقامہ
              </h3>
              <p className="mt-3 font-nastaleeq text-base sm:text-lg text-slate-700 dark:text-slate-300">
                علامہ مفتی جعفر حسینؒ کا اردو ترجمہ صحیفہ سجادیہ اپنی علمی پختگی، فصاحت و بلاغت اور روحانی تاثیر کے باعث برصغیر میں سب سے زیادہ معتبر اور مقبول مانا جاتا ہے۔ یہ ویب ایپ اسی علمی ورثے کو جدید موبائل اور ڈیسک ٹاپ قارئین کے لیے سہل اور آف لائن دستیاب بناتی ہے۔
              </p>
              <div className="mt-5 pt-4 border-t border-blue-200/80 dark:border-blue-900/60 flex items-center justify-between text-xs font-ui text-slate-600 dark:text-slate-400">
                <span>مکمل ۵۴ دعائیں + ۱۵ مناجات</span>
                <a
                  href={INTERNET_ARCHIVE_SOURCE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link inline-flex items-center gap-1 text-[#1E3A8A] dark:text-[#C8A25B] hover:underline"
                >
                  <span>اصل ماخذ</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </LuminousManuscriptCard>
        </div>
      </section>
    </div>
  );
};
