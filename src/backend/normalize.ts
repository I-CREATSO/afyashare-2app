/**
 * AfyaShare — Normalization Utilities
 * backend/normalize.ts
 *
 * Provides language-agnostic text normalization for bilingual
 * Arabic/French search. These same functions are used:
 *   - At data ingestion: to populate medicines.normalized_ar / normalized_fr
 *   - At query time: to normalize user input before SQL LIKE search
 */

// ─────────────────────────────────────────────────────────────────────────────
// FRENCH NORMALIZATION
// ─────────────────────────────────────────────────────────────────────────────

const FR_ACCENT_MAP: Record<string, string> = {
  'à': 'a', 'â': 'a', 'ä': 'a', 'á': 'a', 'ã': 'a',
  'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e',
  'î': 'i', 'ï': 'i', 'ì': 'i', 'í': 'i',
  'ô': 'o', 'ö': 'o', 'ò': 'o', 'ó': 'o', 'õ': 'o',
  'ù': 'u', 'û': 'u', 'ü': 'u', 'ú': 'u',
  'ç': 'c', 'ñ': 'n', 'ÿ': 'y',
  // Uppercase
  'À': 'a', 'Â': 'a', 'Ä': 'a', 'Á': 'a',
  'È': 'e', 'É': 'e', 'Ê': 'e', 'Ë': 'e',
  'Î': 'i', 'Ï': 'i',
  'Ô': 'o', 'Ö': 'o',
  'Ù': 'u', 'Û': 'u', 'Ü': 'u',
  'Ç': 'c', 'Ñ': 'n',
};

/**
 * Normalize a French (or Latin-script) medicine name:
 * lowercase → remove accents → collapse whitespace
 *
 * "Doliprane 500 MG" → "doliprane 500 mg"
 * "Paracétamol"      → "paracetamol"
 */
export function normalizeFrench(text: string): string {
  if (!text) return '';
  let out = text.toLowerCase();
  // Replace accented chars
  out = out.replace(/[àâäáãèéêëîïìíôöòóõùûüúçñÿÀÂÄÁÈÉÊËÎÏÔÖÙÛÜÇÑ]/g,
    c => FR_ACCENT_MAP[c] ?? c);
  // Collapse multiple spaces
  out = out.replace(/\s+/g, ' ').trim();
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// ARABIC NORMALIZATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Arabic diacritics (tashkeel) Unicode ranges:
 *   U+064B – U+065F  (fathah, dammah, kasrah, sukun, shadda, tanween …)
 *   U+0610 – U+061A  (Islamic symbols)
 *   U+06D6 – U+06ED  (Koranic annotation marks)
 */
const ARABIC_TASHKEEL = /[\u064B-\u065F\u0610-\u061A\u06D6-\u06ED]/g;

/**
 * Map all Alef variants → bare Alef (ا)
 * أ إ آ ٱ أ → ا
 */
function unifyAlef(text: string): string {
  return text.replace(/[أإآٱ]/g, 'ا');
}

/**
 * Normalize an Arabic medicine name:
 * 1. Remove tashkeel (diacritics)
 * 2. Unify Alef variants
 * 3. Normalize Ta Marbuta (ة → ه) — optional but helps matching
 * 4. Remove extra spaces
 *
 * "بَارَاسِيتَامُول"  → "باراسيتامول"
 * "أمُوكسِيسِيلِين" → "اموكسيسيلين"
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  let out = text;
  out = out.replace(ARABIC_TASHKEEL, '');   // remove diacritics
  out = unifyAlef(out);                      // أ إ آ → ا
  out = out.replace(/ة/g, 'ه');             // unify ta marbuta
  out = out.replace(/ى/g, 'ي');             // alef maqsura → ya
  out = out.replace(/\s+/g, ' ').trim();
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// QUERY NORMALIZATION (language-aware)
// ─────────────────────────────────────────────────────────────────────────────

function isArabicString(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export interface NormalizedQuery {
  raw: string;
  normalized: string;
  language: 'ar' | 'fr' | 'mixed';
  /** SQL LIKE pattern for normalized_fr column */
  like_fr: string;
  /** SQL LIKE pattern for normalized_ar column (null if no Arabic chars) */
  like_ar: string | null;
}

/**
 * Normalize a user search query for use in SQL:
 * Returns normalized forms for BOTH columns so the API can search
 * normalized_ar OR normalized_fr regardless of input language.
 */
export function normalizeQuery(rawQuery: string): NormalizedQuery {
  const raw = rawQuery.trim();
  const hasArabic = isArabicString(raw);
  const hasLatin = /[a-zA-ZÀ-ÿ]/.test(raw);

  const language: 'ar' | 'fr' | 'mixed' =
    hasArabic && hasLatin ? 'mixed' : hasArabic ? 'ar' : 'fr';

  // French normalization (applied to any Latin portion)
  const norm_fr = normalizeFrench(raw);
  // Arabic normalization (applied to any Arabic portion)
  const norm_ar = hasArabic ? normalizeArabic(raw) : null;

  return {
    raw,
    normalized: hasArabic ? (norm_ar ?? norm_fr) : norm_fr,
    language,
    like_fr: `%${norm_fr}%`,
    like_ar: norm_ar ? `%${norm_ar}%` : null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// ARABIC → LATIN TRANSLITERATION  (for cross-language matching)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Phonetic transliteration: Arabic characters → Latin approximations.
 * Used to find French drug names from Arabic queries.
 * e.g. "بارا" → "bara" → substring matches "paracetamol" (via 'para')
 */
const AR_TO_LATIN: Record<string, string> = {
  'ب': 'b', 'پ': 'p',
  'ت': 't', 'ث': 'th',
  'ج': 'j', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh',
  'ر': 'r', 'ز': 'z',
  'س': 's', 'ش': 'sh',
  'ص': 's', 'ض': 'd',
  'ط': 't', 'ظ': 'dh',
  'ع': 'a', 'غ': 'gh',
  'ف': 'f', 'ق': 'k',
  'ك': 'k', 'ل': 'l',
  'م': 'm', 'ن': 'n',
  'ه': 'h', 'و': 'o',
  'ي': 'i', 'ى': 'i',
  'ة': 'a', 'ء': 'a',
  'ا': 'a',
};

export function transliterateArabic(text: string): string {
  if (!text) return '';
  return normalizeArabic(text)
    .split('')
    .map(c => AR_TO_LATIN[c] ?? (c === ' ' ? ' ' : ''))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
