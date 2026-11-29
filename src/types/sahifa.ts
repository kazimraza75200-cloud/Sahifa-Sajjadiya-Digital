export type DuaCategoryId =
  | 'all'
  | 'hamd-darood'
  | 'tawbah-istighfar'
  | 'akhlaq-nafs'
  | 'huqooq-family'
  | 'hajat-shifa'
  | 'awqat-ramazan'
  | 'munajat';

export interface DuaCategory {
  id: DuaCategoryId;
  urduLabel: string;
  englishLabel: string;
  descriptionUrdu: string;
}

export interface DuaVerse {
  number: number;
  arabic: string;
  urdu: string;
}

export interface DuaItem {
  id: string;
  number: number;
  displayNumber: string; // e.g., "01" or "مناجات 01"
  urduNumber: string; // e.g., "١"
  section: 'sahifa' | 'munajat';
  category: Exclude<DuaCategoryId, 'all'>;
  urduTitle: string;
  arabicTitle: string;
  englishTitle: string;
  introUrdu: string;
  readMinutes: number;
  featured?: boolean;
  verses: DuaVerse[];
}

export interface VerseBookmark {
  key: string; // `${duaId}:${verseNumber}`
  duaId: string;
  verseNumber: number;
  note: string;
  savedAt: number;
}

export interface LastReadState {
  duaId: string;
  verseNumber: number;
  timestamp: number;
}

export type DisplayMode = 'both' | 'urdu' | 'arabic';

export interface ReadingPreferences {
  darkMode: boolean;
  urduFontSize: number; // 18 - 36
  arabicFontSize: number; // 20 - 42
  displayMode: DisplayMode;
}

export type ActiveTab = 'overview' | 'index' | 'reader' | 'munajat' | 'bookmarks';

export type RecitationMode = 'arabic-voice' | 'urdu-voice' | 'guided-cadence' | 'custom-audio';
