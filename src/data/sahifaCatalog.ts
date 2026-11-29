import { DuaCategory, DuaItem } from '../types/sahifa';
import { SAHIFA_DUAS_PART_1 } from './sahifaDuasPart1';
import { MUNAJAT_KHAMSATA_ASHARA, SAHIFA_DUAS_PART_2 } from './sahifaDuasPart2';

export const DUA_CATEGORIES: DuaCategory[] = [
  {
    id: 'all',
    urduLabel: 'تمام دعائیں',
    englishLabel: 'All Prayers',
    descriptionUrdu: 'صحیفہ سجادیہ کی ۵۴ دعائیں اور ۱۵ مناجاتِ خمسہ عشرہ',
  },
  {
    id: 'hamd-darood',
    urduLabel: 'حمد، ثنا و درود',
    englishLabel: 'Praise & Blessings',
    descriptionUrdu: 'حمدِ الٰہی، درود بر محمد و آلِ محمدؑ، فرشتوں اور ختمِ قرآن کی دعائیں',
  },
  {
    id: 'tawbah-istighfar',
    urduLabel: 'توبہ و استغفار',
    englishLabel: 'Repentance & Forgiveness',
    descriptionUrdu: 'اعترافِ گناہ، ندامت، طلبِ مغفرت اور خشیتِ الٰہی کی دعائیں',
  },
  {
    id: 'akhlaq-nafs',
    urduLabel: 'اخلاق و اصلاحِ نفس',
    englishLabel: 'Noble Character',
    descriptionUrdu: 'مکارم الاخلاق، حسنِ خاتمہ، استخارہ، قناعت اور وسوسوں سے پناہ',
  },
  {
    id: 'huqooq-family',
    urduLabel: 'والدین، اولاد و حقوق',
    englishLabel: 'Family & Rights',
    descriptionUrdu: 'والدین، اولاد، ہمسایوں، اہلِ ثغور اور حقوق العباد کی دعائیں',
  },
  {
    id: 'hajat-shifa',
    urduLabel: 'مصائب، شفاء و حاجات',
    englishLabel: 'Relief, Healing & Needs',
    descriptionUrdu: 'مشکل کشائی، بیماری میں شفاء، رزق، قرض اور دفعِ ہموم و غموم',
  },
  {
    id: 'awqat-ramazan',
    urduLabel: 'اوقات، ایام و رمضان',
    englishLabel: 'Times, Days & Ramadan',
    descriptionUrdu: 'صبح و شام، نیا چاند، استقبال و وداعِ رمضان، عرفہ اور عیدین',
  },
  {
    id: 'munajat',
    urduLabel: 'مناجاتِ خمسہ عشرہ',
    englishLabel: '15 Whispered Prayers',
    descriptionUrdu: 'امام زین العابدینؑ کی ۱۵ عارفانہ مناجات',
  },
];

export const SAHIFA_DUAS: DuaItem[] = [...SAHIFA_DUAS_PART_1, ...SAHIFA_DUAS_PART_2];
export const ALL_PRAYERS: DuaItem[] = [...SAHIFA_DUAS, ...MUNAJAT_KHAMSATA_ASHARA];

export const CATEGORY_MAP: Record<string, DuaCategory> = Object.fromEntries(
  DUA_CATEGORIES.map((c) => [c.id, c])
);

// Convert Urdu/Arabic-Indic numerals to Latin digits and strip Arabic diacritics for accurate search
export function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // Strip Arabic harakat/tashkeel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[يىئ]/g, 'ی')
    .replace(/ة/g, 'ہ')
    .replace(/ك/g, 'ک')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SearchMatch {
  dua: DuaItem;
  matchType: 'title' | 'number' | 'verse';
  verseNumber?: number;
  snippetUrdu?: string;
  snippetArabic?: string;
}

export function searchSahifa(query: string): SearchMatch[] {
  const normalized = normalizeForSearch(query);
  if (!normalized) return [];

  const results: SearchMatch[] = [];
  const isNumericQuery = /^\d+$/.test(normalized);

  for (const dua of ALL_PRAYERS) {
    if (isNumericQuery && String(dua.number) === normalized) {
      results.push({ dua, matchType: 'number' });
      continue;
    }

    const titleHaystack = normalizeForSearch(
      `${dua.displayNumber} ${dua.urduTitle} ${dua.arabicTitle} ${dua.englishTitle} ${dua.introUrdu}`
    );

    if (titleHaystack.includes(normalized)) {
      results.push({ dua, matchType: 'title' });
      continue;
    }

    for (const verse of dua.verses) {
      const urduNorm = normalizeForSearch(verse.urdu);
      const arabicNorm = normalizeForSearch(verse.arabic);
      if (urduNorm.includes(normalized) || arabicNorm.includes(normalized)) {
        results.push({
          dua,
          matchType: 'verse',
          verseNumber: verse.number,
          snippetUrdu: verse.urdu,
          snippetArabic: verse.arabic,
        });
        break; // One best verse hit per Dua for clean scanability, or user can see inside
      }
    }
  }

  return results;
}

export const INTERNET_ARCHIVE_SOURCE_URL = 'https://share.google/anDUyWK1gGahTzKtm';
export const HERO_MANUSCRIPT_IMAGE = '/src/assets/images/hero_manuscript_illumination_1795916823182.jpg';
export const SHAMSA_MEDALLION_IMAGE = '/src/assets/images/archive_shamsa_medallion_1795916821247.jpg';
