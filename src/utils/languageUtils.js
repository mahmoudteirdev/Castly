const ARABIC_RE = /[\u0600-\u06FF]/;
const JAPANESE_RE = /[\u3040-\u30FF]/;
const KOREAN_RE = /[\uAC00-\uD7AF]/;
const CHINESE_RE = /[\u4E00-\u9FAF]/;
const CYRILLIC_RE = /[\u0400-\u04FF]/;

const CODE_TO_LANGUAGE = {
  ar: 'Arabic',
  arabic: 'Arabic',
  en: 'English',
  english: 'English',
  de: 'German',
  german: 'German',
  deutsch: 'German',
  fr: 'French',
  french: 'French',
  es: 'Spanish',
  spanish: 'Spanish',
  pt: 'Portuguese',
  portuguese: 'Portuguese',
  ja: 'Japanese',
  jp: 'Japanese',
  japanese: 'Japanese',
  ko: 'Korean',
  korean: 'Korean',
  zh: 'Mandarin',
  cn: 'Mandarin',
  mandarin: 'Mandarin',
  chinese: 'Mandarin',
  tr: 'Turkish',
  turkish: 'Turkish',
  ru: 'Russian',
  russian: 'Russian',
  it: 'Italian',
  italian: 'Italian',
  nl: 'Dutch',
  dutch: 'Dutch',
  sv: 'Swedish',
  se: 'Swedish',
  swedish: 'Swedish',
  hi: 'Hindi',
  hindi: 'Hindi',
  id: 'Indonesian',
  indonesian: 'Indonesian',
};

const LANGUAGE_AR = {
  Arabic: 'العربية',
  English: 'الإنجليزية',
  German: 'الألمانية',
  French: 'الفرنسية',
  Spanish: 'الإسبانية',
  Portuguese: 'البرتغالية',
  Japanese: 'اليابانية',
  Korean: 'الكورية',
  Mandarin: 'الصينية',
  Chinese: 'الصينية',
  Turkish: 'التركية',
  Russian: 'الروسية',
  Italian: 'الإيطالية',
  Dutch: 'الهولندية',
  Swedish: 'السويدية',
  Hindi: 'الهندية',
  Indonesian: 'الإندونيسية',
  Global: 'عالمي',
};

const COUNTRY_AR = {
  'United States': 'الولايات المتحدة',
  'United States of America': 'الولايات المتحدة',
  USA: 'الولايات المتحدة',
  US: 'الولايات المتحدة',
  'United Kingdom': 'المملكة المتحدة',
  GBR: 'المملكة المتحدة',
  GB: 'المملكة المتحدة',
  Germany: 'ألمانيا',
  DEU: 'ألمانيا',
  DE: 'ألمانيا',
  France: 'فرنسا',
  FRA: 'فرنسا',
  FR: 'فرنسا',
  Spain: 'إسبانيا',
  ESP: 'إسبانيا',
  ES: 'إسبانيا',
  Italy: 'إيطاليا',
  ITA: 'إيطاليا',
  IT: 'إيطاليا',
  Canada: 'كندا',
  CAN: 'كندا',
  CA: 'كندا',
  Brazil: 'البرازيل',
  BRA: 'البرازيل',
  BR: 'البرازيل',
  Mexico: 'المكسيك',
  MEX: 'المكسيك',
  MX: 'المكسيك',
  Argentina: 'الأرجنتين',
  ARG: 'الأرجنتين',
  AR: 'الأرجنتين',
  Japan: 'اليابان',
  JPN: 'اليابان',
  JP: 'اليابان',
  India: 'الهند',
  IND: 'الهند',
  IN: 'الهند',
  Australia: 'أستراليا',
  AUS: 'أستراليا',
  AU: 'أستراليا',
  China: 'الصين',
  CHN: 'الصين',
  CN: 'الصين',
  'South Korea': 'كوريا الجنوبية',
  KOR: 'كوريا الجنوبية',
  KR: 'كوريا الجنوبية',
  Nigeria: 'نيجيريا',
  NGA: 'نيجيريا',
  NG: 'نيجيريا',
  'South Africa': 'جنوب أفريقيا',
  ZAF: 'جنوب أفريقيا',
  ZA: 'جنوب أفريقيا',
  Egypt: 'مصر',
  EGY: 'مصر',
  EG: 'مصر',
  Palestine: 'فلسطين',
  PSE: 'فلسطين',
  PS: 'فلسطين',
  'Saudi Arabia': 'السعودية',
  SAU: 'السعودية',
  SA: 'السعودية',
  'United Arab Emirates': 'الإمارات',
  ARE: 'الإمارات',
  UAE: 'الإمارات',
  AE: 'الإمارات',
  Jordan: 'الأردن',
  JOR: 'الأردن',
  JO: 'الأردن',
  Morocco: 'المغرب',
  MAR: 'المغرب',
  MA: 'المغرب',
  Lebanon: 'لبنان',
  LBN: 'لبنان',
  LB: 'لبنان',
  Kuwait: 'الكويت',
  KWT: 'الكويت',
  KW: 'الكويت',
  Qatar: 'قطر',
  QAT: 'قطر',
  QA: 'قطر',
  Oman: 'عُمان',
  OMN: 'عُمان',
  OM: 'عُمان',
  Iraq: 'العراق',
  IRQ: 'العراق',
  IQ: 'العراق',
  Algeria: 'الجزائر',
  DZA: 'الجزائر',
  DZ: 'الجزائر',
  Tunisia: 'تونس',
  TUN: 'تونس',
  TN: 'تونس',
  Turkey: 'تركيا',
  TUR: 'تركيا',
  TR: 'تركيا',
  Netherlands: 'هولندا',
  NLD: 'هولندا',
  NL: 'هولندا',
  Sweden: 'السويد',
  SWE: 'السويد',
  SE: 'السويد',
  Russia: 'روسيا',
  RUS: 'روسيا',
  RU: 'روسيا',
  Indonesia: 'إندونيسيا',
  IDN: 'إندونيسيا',
  ID: 'إندونيسيا',
  Global: 'عالمي',
};

const FREQ_AR = {
  Weekly: 'أسبوعي',
  Daily: 'يومي',
  Biweekly: 'كل أسبوعين',
  Monthly: 'شهري',
  Series: 'سلسلة حلقات',
};

const GROWTH_AR = {
  Live: 'رائج',
  'Top Chart': 'الأكثر استماعاً',
  Trending: 'الأكثر رواجاً',
  Imported: 'مضاف',
};

/**
 * Detect canonical English language name ('Arabic', 'English', 'German', ...)
 * from ISO codes, unicode script, or Apple storefront country.
 */
export function detectAndNormalizeLanguage({ rawLang = '', title = '', desc = '', host = '', countryIso = '' } = {}) {
  const sample = `${title} ${desc} ${host}`.trim();
  if (ARABIC_RE.test(title) || ARABIC_RE.test(desc)) return 'Arabic';
  if (JAPANESE_RE.test(sample)) return 'Japanese';
  if (KOREAN_RE.test(sample)) return 'Korean';
  if (CHINESE_RE.test(sample)) return 'Mandarin';
  if (CYRILLIC_RE.test(sample)) return 'Russian';

  const clean = String(rawLang || '').trim().toLowerCase();
  if (clean && clean !== 'global') {
    const base = clean.split(/[-_]/)[0];
    if (CODE_TO_LANGUAGE[clean]) return CODE_TO_LANGUAGE[clean];
    if (CODE_TO_LANGUAGE[base]) return CODE_TO_LANGUAGE[base];
  }

  const iso = String(countryIso || '').trim().toUpperCase();
  if (['US', 'USA', 'GB', 'GBR', 'AU', 'AUS', 'CA', 'CAN', 'NG', 'NGA', 'ZA', 'ZAF'].includes(iso)) {
    return 'English';
  }
  if (iso === 'DE' || iso === 'DEU') return 'German';
  if (iso === 'FR' || iso === 'FRA') return 'French';
  if (iso === 'ES' || iso === 'ESP' || iso === 'MX' || iso === 'MEX' || iso === 'AR' || iso === 'ARG') return 'Spanish';
  if (iso === 'BR' || iso === 'BRA') return 'Portuguese';
  if (iso === 'JP' || iso === 'JPN') return 'Japanese';
  if (iso === 'IT' || iso === 'ITA') return 'Italian';
  if (iso === 'TR' || iso === 'TUR') return 'Turkish';

  if (/[a-z]{3,}/i.test(title)) {
    return 'English';
  }
  return 'Global';
}

export function localizeLanguage(uiLang, langName) {
  if (uiLang !== 'ar' || !langName) return langName || '';
  const norm = detectAndNormalizeLanguage({ rawLang: langName, title: langName });
  return LANGUAGE_AR[norm] || LANGUAGE_AR[langName] || langName;
}

export function localizeCountry(uiLang, countryOrIso) {
  if (!countryOrIso) return '';
  if (uiLang !== 'ar') return countryOrIso;
  const raw = String(countryOrIso).trim();
  return COUNTRY_AR[raw] || COUNTRY_AR[raw.toUpperCase()] || raw;
}

export function localizeFrequency(uiLang, freq) {
  if (uiLang !== 'ar' || !freq) return freq || '';
  return FREQ_AR[freq] || freq;
}

export function localizeGrowth(uiLang, growth) {
  if (uiLang !== 'ar' || !growth) return growth || '';
  return GROWTH_AR[growth] || growth;
}

export function localizeDuration(uiLang, minutes) {
  const m = Number(minutes) || 35;
  return uiLang === 'ar' ? `متوسط ${m} د` : `${m} min avg`;
}
