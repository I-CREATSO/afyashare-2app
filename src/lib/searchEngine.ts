/**
 * AfyaShare Bilingual Search Engine
 *
 * Production-grade search supporting Arabic ↔ French cross-language matching.
 *
 * Architecture:
 *  1. Normalize (tashkeel removal, accent stripping)
 *  2. Transliterate Arabic tokens into phonetic Latin equivalents
 *  3. Expand via synonym map (common Arabic drug names → French)
 *  4. Score each field with weighted rules (exact / prefix / contains / fuzzy)
 *  5. Return ranked, structured SearchEngineResult objects
 *
 * Backend-ready: all functions are pure and stateless except for the
 * localStorage history helpers.
 */

import { ALGERIAN_DRUGS, MinifiedDrug, getFormDisplay } from './algerianDrugs';
import { Medicine, getMedicines } from './storage';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type MatchedField =
  | 'name'
  | 'nameAr'
  | 'nameFr'
  | 'ingredient'
  | 'dosage'
  | 'form'
  | 'generic'
  | 'synonym';

export type SearchCategory = 'medicine' | 'ingredient' | 'recent' | 'pharmacy' | 'association';

export interface SearchEngineResult<T = MinifiedDrug | Medicine> {
  item: T;
  relevanceScore: number;     // 0–100
  matchedField: MatchedField;
  donationAvailable: boolean;
  isGenericFallback: boolean;
}

export interface AutocompleteSuggestion {
  type: 'medicine' | 'ingredient' | 'recent';
  category: SearchCategory;
  label: string;
  sublabel?: string;
  drug?: MinifiedDrug;
  matchStart?: number;   // index in `label` where query match begins
  matchEnd?: number;     // exclusive end
}

export interface AutocompleteResult {
  medicines: AutocompleteSuggestion[];
  ingredients: AutocompleteSuggestion[];
  recent: AutocompleteSuggestion[];
}

// ─────────────────────────────────────────────────────────────────────────────
// LANGUAGE DETECTION
// ─────────────────────────────────────────────────────────────────────────────

export const detectLanguage = (text: string): 'ar' | 'fr' => {
  if (!text) return 'fr';
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const totalChars = text.replace(/\s/g, '').length;
  return totalChars > 0 && arabicChars / totalChars > 0.3 ? 'ar' : 'fr';
};

// ─────────────────────────────────────────────────────────────────────────────
// NORMALIZATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normalize Arabic text:
 *  - Remove tashkeel (diacritics) and alif khanjariyah
 *  - Unify alif variants (إأآا) → ا
 *  - ة → ه  |  ى → ي  |  ؤ → و  |  ئ → ي
 *  - Collapse whitespace, lowercase
 */
export const normalizeArabic = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '') // tashkeel + alif khanjariyah
    .replace(/[إأآا]/g, 'ا')               // alif unification
    .replace(/ة/g, 'ه')                     // taa marbuta → ha
    .replace(/ى/g, 'ي')                     // alif maqsoura → ya
    .replace(/ؤ/g, 'و')                     // waw hamza → waw
    .replace(/ئ/g, 'ي')                     // ya hamza → ya
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
};

/**
 * Normalize French text:
 *  - NFD + strip combining diacritics
 *  - œ→oe  æ→ae  ç→c
 *  - Lowercase, collapse whitespace
 */
export const normalizeFrench = (text: string): string => {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .replace(/ç/gi, 'c')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
};

/** Auto-detect and normalize. */
export const normalizeText = (text: string): string => {
  if (!text) return '';
  return detectLanguage(text) === 'ar' ? normalizeArabic(text) : normalizeFrench(text);
};

// ─────────────────────────────────────────────────────────────────────────────
// ARABIC → LATIN TRANSLITERATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Phonetic mapping table: Arabic letter → closest Latin equivalent(s).
 * Covers all 28 base Arabic letters plus common variants.
 */
const AR_TO_LATIN: Record<string, string> = {
  'ا': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th',
  'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd',
  'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's',
  'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't',
  'ظ': 'dh', 'ع': 'a', 'غ': 'gh', 'ف': 'f',
  'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm',
  'ن': 'n', 'ه': 'h', 'و': 'ou', 'ي': 'i',
  // already-normalized variants handled by normalizeArabic first
  'ء': '', 'آ': 'a', 'أ': 'a', 'إ': 'i',
  'ى': 'a', 'ة': 'a', 'ؤ': 'ou', 'ئ': 'i',
};

/**
 * Transliterate a (pre-normalized) Arabic string into phonetic Latin.
 * Example: "باراسيتامول" → "barasitamoul"
 */
export const transliterateArabic = (text: string): string => {
  if (!text) return '';
  const normalized = normalizeArabic(text);
  return normalized
    .split('')
    .map(ch => AR_TO_LATIN[ch] ?? (ch === ' ' ? ' ' : ch))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
};

// ─────────────────────────────────────────────────────────────────────────────
// ARABIC MEDICINE SYNONYM MAP
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Common Arabic medicine names → French/Latin equivalents.
 * Covers cases where transliteration alone is not sufficient
 * (e.g., different phonetic conventions between Arabic and French).
 */
export const AR_MEDICINE_SYNONYMS: Record<string, string[]> = {
  // Pain / Fever
  'باراسيتامول': ['paracetamol'],
  'بارامول': ['paracetamol'],
  'دوليبران': ['doliprane', 'paracetamol'],
  'افيرالجان': ['efferalgan', 'paracetamol'],
  'اسبرين': ['aspirine', 'acide acetylsalicylique'],
  'ايبوبروفين': ['ibuprofene', 'ibuprofen'],
  'نوروفين': ['nurofen', 'ibuprofene'],
  'ادفيل': ['advil', 'ibuprofene'],
  // Antibiotics
  'اموكسيسيلين': ['amoxicilline', 'amoxicillin'],
  'اوجمنتين': ['augmentin'],
  'كلاموكسيل': ['clamoxyl', 'amoxicilline'],
  'ازيثرومايسين': ['azithromycine'],
  'زيثروماكس': ['zithromax', 'azithromycine'],
  'سيبروفلوكساسين': ['ciprofloxacine'],
  // Digestive
  'اوميبرازول': ['omeprazole'],
  'سميكتا': ['smecta', 'diosmectite'],
  'موتيليوم': ['motilium', 'domperidone'],
  'ايموديوم': ['imodium', 'loperamide'],
  // Allergy
  'سيتيريزين': ['cetirizine'],
  'زيرتك': ['zyrtec', 'cetirizine'],
  'لوراتادين': ['loratadine'],
  'كلاريتين': ['claritine', 'loratadine'],
  // Diabetes
  'جلوكوفاج': ['glucophage', 'metformine'],
  'ميتفورمين': ['metformine'],
  // Cardiovascular
  'امودوبين': ['amlodipine'],
  'اينالابريل': ['enalapril'],
  // Vitamins
  'فيتامين د': ['vitamine d', 'cholecalciferol'],
  'فيتامين': ['vitamine'],
  'أسبجيك': ['aspegic', 'aspirine'],
  'أوجمنتين': ['augmentin', 'amoxicilline'],
  'بيديكورت': ['pedicort', 'prednisolone'],
  'سيلستین': ['celestene', 'betamethasone'],
  'فلودريكس': ['fludrex', 'paracetamol'],
  'كلوفان': ['clofene', 'diclofenac'],
  'بروفين': ['brufen', 'ibuprofene'],
  'فولارين': ['voltarene', 'diclofenac'],
  'سباسموفان': ['spasmofon', 'phloroglucinol'],
  'ميتيوسباسميل': ['meteospasmyl'],
  'دوكلاكس': ['ducolax', 'bisacodyl'],
  // Respiratory
  'فنتولين': ['ventoline', 'salbutamol'],
  'موكوميست': ['mucomyst', 'acetylcysteine'],
};

/**
 * Expand an Arabic query term into its synonym equivalents.
 * Returns array of French/Latin equivalents, or empty array if no match.
 */
const expandSynonyms = (arabicQuery: string): string[] => {
  const normalized = normalizeArabic(arabicQuery);
  for (const [key, values] of Object.entries(AR_MEDICINE_SYNONYMS)) {
    if (normalizeArabic(key).includes(normalized) || normalized.includes(normalizeArabic(key))) {
      return values;
    }
  }
  return [];
};

// ─────────────────────────────────────────────────────────────────────────────
// TOKENIZATION (multi-variant)
// ─────────────────────────────────────────────────────────────────────────────

export interface SearchToken {
  value: string;       // normalized form
  transliterated?: string; // Latin phonetic form (only for Arabic tokens)
  synonyms?: string[]; // expanded French equivalents
}

/**
 * For French queries: expand a normalized French token into all brand/generic
 * name variants sharing the same molecule.
 * e.g. "paracetamol" → ["doliprane", "efferalgan", "paralgan", "parol", ...]
 */
const expandFrenchSynonyms = (normFrToken: string): string[] => {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const drug of ALGERIAN_DRUGS) {
    const normG = normalizeFrench(drug.g);
    const normN = normalizeFrench(drug.n);
    // The token matches this drug's generic or name
    if (normG.includes(normFrToken) || normFrToken.includes(normG) ||
      normN.includes(normFrToken) || normFrToken.includes(normN)) {
      // Add all co-generic brands
      for (const d2 of ALGERIAN_DRUGS) {
        if (d2.g === drug.g) {
          const nn = normalizeFrench(d2.n);
          if (!seen.has(nn)) { seen.add(nn); out.push(nn); }
        }
      }
    }
  }
  return out;
};

/**
 * Tokenize a query into normalized tokens + transliterated / synonym variants.
 * Returns an array of SearchToken objects so the scorer can try all forms.
 */
export const toSearchTokens = (query: string): SearchToken[] => {
  if (!query) return [];
  const normalizedFull = normalizeText(query);
  const parts = normalizedFull.split(/[\s,;/]+/).filter(t => t.length >= 2);
  const lang = detectLanguage(query);

  return parts.map(value => {
    if (lang === 'ar') {
      return {
        value,
        transliterated: transliterateArabic(value),
        synonyms: expandSynonyms(value),
      };
    }
    // French / Latin query — expand to all co-generic brand names
    return {
      value,
      synonyms: expandFrenchSynonyms(value),
    };
  });
};

/**
 * Legacy flat tokenizer (for backward compatibility with older callers).
 */
export const tokenizeQuery = (query: string): string[] => {
  return toSearchTokens(query).map(t => t.value);
};

// ─────────────────────────────────────────────────────────────────────────────
// LEVENSHTEIN (fuzzy / typo tolerance)
// ─────────────────────────────────────────────────────────────────────────────

const levenshtein = (a: string, b: string): number => {
  if (!a) return b.length;
  if (!b) return a.length;
  const dp: number[][] = Array.from({ length: b.length + 1 }, (_, i) =>
    Array.from({ length: a.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      dp[i][j] = b[i - 1] === a[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i][j - 1], dp[i - 1][j]);
    }
  }
  return dp[b.length][a.length];
};

const similarityRatio = (a: string, b: string): number => {
  const dist = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length);
  return maxLen === 0 ? 1 : 1 - dist / maxLen;
};

// ─────────────────────────────────────────────────────────────────────────────
// SINGLE-TOKEN FIELD SCORER
// ─────────────────────────────────────────────────────────────────────────────

const SCORE_EXACT = 100;
const SCORE_PREFIX = 90;
const SCORE_CONTAINS = 80;
const SCORE_FUZZY_MAX = 79;
const TRANSLITERATION_PENALTY = 10;
const FUZZY_THRESHOLD = 0.65;

/**
 * Score one token variant against one field string.
 * Returns 0 if no match.
 */
const scoreOneVariant = (
  token: string,
  fieldNorm: string,
  penalty = 0
): number => {
  if (!fieldNorm || !token) return 0;

  if (fieldNorm === token) return Math.max(0, SCORE_EXACT - penalty);
  if (fieldNorm.startsWith(token)) return Math.max(0, SCORE_PREFIX - penalty);
  if (fieldNorm.includes(token)) return Math.max(0, SCORE_CONTAINS - penalty);

  const sim = similarityRatio(token, fieldNorm);
  if (sim >= FUZZY_THRESHOLD)
    return Math.max(0, Math.round(sim * SCORE_FUZZY_MAX) - penalty);

  return 0;
};

/**
 * Score a SearchToken (all its variants) against a target field value.
 * Tries: normalized value → transliterated → each synonym.
 * Also handles Arabic field values by trying transliteration on the FIELD
 * so a French query "paracetamol" can match Arabic field "باراسيتامول".
 */
const scoreToken = (token: SearchToken, fieldValue: string): number => {
  if (!fieldValue) return 0;

  const fieldIsArabic = /[\u0600-\u06FF]/.test(fieldValue);

  // Normalize field in both directions
  const fieldNormFr = normalizeFrench(fieldValue);           // French / Latin
  const fieldNormAr = fieldIsArabic
    ? normalizeArabic(fieldValue)                            // Arabic stripping
    : '';
  const fieldTranslit = fieldIsArabic
    ? transliterateArabic(fieldValue)                        // Arabic → Latin phonetic
    : '';

  // 1. Direct normalized match (French or Latin field)
  let best = scoreOneVariant(token.value, fieldNormFr);

  // 2. Arabic field: compare token against transliterated field
  //    "paracetamol" vs transliterate("باراسيتامول") = "barasitamoul"
  //    → contains 'para' substring → catches partial matches
  if (fieldIsArabic && fieldTranslit && best < SCORE_EXACT) {
    best = Math.max(best, scoreOneVariant(
      token.value,
      fieldTranslit,
      TRANSLITERATION_PENALTY
    ));
  }

  // 3. Transliterated token match (Arabic input → Latin query)
  if (token.transliterated && best < SCORE_EXACT) {
    best = Math.max(best, scoreOneVariant(
      token.transliterated,
      fieldNormFr,
      TRANSLITERATION_PENALTY
    ));
    if (fieldIsArabic && fieldTranslit) {
      best = Math.max(best, scoreOneVariant(
        token.transliterated,
        fieldTranslit,
        TRANSLITERATION_PENALTY
      ));
    }
  }

  // 4. Synonym expansion match (works for both AR and FR queries)
  if (token.synonyms?.length && best < SCORE_EXACT) {
    for (const syn of token.synonyms) {
      const synNorm = normalizeFrench(syn);
      best = Math.max(best, scoreOneVariant(synNorm, fieldNormFr));
      // Also try synonym against Arabic field transliteration
      if (fieldIsArabic && fieldTranslit) {
        best = Math.max(best, scoreOneVariant(synNorm, fieldTranslit, TRANSLITERATION_PENALTY));
      }
      if (best >= SCORE_EXACT) break;
    }
  }

  return best;
};

// ─────────────────────────────────────────────────────────────────────────────
// BILINGUAL DRUG SCORER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Score a MinifiedDrug against a raw query using bilingual matching.
 *
 * Field weights:
 *   brand name  → ×1.0
 *   generic     → ×0.9
 *   dosage      → ×0.6
 *   form        → ×0.4
 */
export const scoreResult = (
  drug: MinifiedDrug,
  query: string
): { score: number; matchedField: MatchedField } | null => {
  if (!query.trim()) return null;

  const tokens = toSearchTokens(query);
  if (tokens.length === 0) return null;

  const form = getFormDisplay(drug.f);

  type FieldDef = { value: string; field: MatchedField; weight: number };
  const fields: FieldDef[] = [
    { value: drug.n, field: 'name', weight: 1.0 },
    { value: drug.g, field: 'ingredient', weight: 0.9 },
    { value: drug.d, field: 'dosage', weight: 0.6 },
    { value: form.fr, field: 'form', weight: 0.4 },
    { value: form.ar, field: 'form', weight: 0.3 },
  ];

  let bestScore = 0;
  let bestField: MatchedField = 'name';

  for (const token of tokens) {
    for (const { value, field, weight } of fields) {
      const raw = scoreToken(token, value);
      const weighted = raw * weight;
      if (weighted > bestScore) {
        bestScore = weighted;
        bestField = field;
      }
    }
  }

  return bestScore > 0
    ? { score: Math.min(100, Math.round(bestScore)), matchedField: bestField }
    : null;
};

// Alias for legacy callers
export const scoreResultBilingual = scoreResult;

/**
 * Score a stored Medicine donation against a raw query (cross-language).
 *
 * FIX v2: The rawAr branch was calling transliterateArabic() on Latin text
 * (e.g. "PARACETAMOL") which maps every Latin character through the Arabic
 * phonetic table producing garbage scores. Removed. French field matching
 * is now handled entirely by scoreToken() which already does FR normalization.
 */
export const scoreMedicineResult = (
  medicine: Medicine,
  query: string
): { score: number; matchedField: MatchedField } | null => {
  if (!query.trim()) return null;

  const tokens = toSearchTokens(query);
  if (tokens.length === 0) return null;

  const normQuery = normalizeFrench(query);
  const normNameFr = normalizeFrench(medicine.name);

  // ── Fast-path: direct normalized French substring match ───────────────────
  // Guarantees: "PARACETAMOL" finds medicine.name="Paracétamol" or "PARACETAMOL"
  if (normNameFr && normQuery.length >= 3 && normNameFr.includes(normQuery)) {
    return { score: 90, matchedField: 'name' };
  }
  if (normNameFr && normQuery.length >= 3 && normQuery.includes(normNameFr)) {
    return { score: 85, matchedField: 'name' };
  }

  type FieldDef = { value: string; field: MatchedField; weight: number };
  const fields: FieldDef[] = [
    { value: medicine.name, field: 'name', weight: 1.0 },
    { value: medicine.dosage || '', field: 'dosage', weight: 0.6 },
    { value: medicine.medicineType || '', field: 'form', weight: 0.4 },
  ];

  let bestScore = 0;
  let bestField: MatchedField = 'name';

  for (const token of tokens) {
    for (const { value, field, weight } of fields) {
      if (!value) continue;
      // scoreToken already handles: FR normalization, Arabic field transliteration,
      // token transliteration, and synonym expansion. No extra rawAr needed.
      const raw = scoreToken(token, value);
      const weighted = raw * weight;
      if (weighted > bestScore) {
        bestScore = weighted;
        bestField = field;
      }
    }
  }

  return bestScore > 0
    ? { score: Math.min(100, Math.round(bestScore)), matchedField: bestField }
    : null;
};

// ─────────────────────────────────────────────────────────────────────────────
// SORT
// ─────────────────────────────────────────────────────────────────────────────

export const sortByRelevance = <T>(
  results: SearchEngineResult<T>[]
): SearchEngineResult<T>[] =>
  [...results].sort((a, b) => b.relevanceScore - a.relevanceScore);

// ─────────────────────────────────────────────────────────────────────────────
// PRE-COMPUTED SEARCH INDEX
// ─────────────────────────────────────────────────────────────────────────────

interface DrugIndexEntry {
  drug: MinifiedDrug;
  tokens: string[]; // all searchable normalized forms (name, generic, transliterated, synonyms)
}

let _drugIndex: DrugIndexEntry[] | null = null;

/** Build and cache the drug index (runs once). */
const getDrugIndex = (): DrugIndexEntry[] => {
  if (_drugIndex) return _drugIndex;

  _drugIndex = ALGERIAN_DRUGS.map(drug => {
    const form = getFormDisplay(drug.f);
    const nameTokens = [
      normalizeFrench(drug.n),
      normalizeFrench(drug.g),
      normalizeFrench(drug.d),
      normalizeFrench(form.fr),
    ];

    // Also index transliterated reverse (French name → phonetic Arabic prefix)
    // so Arabic prefix can hit it
    const translit = transliterateArabic(drug.n);
    if (translit) nameTokens.push(translit);

    return { drug, tokens: nameTokens.filter(Boolean) };
  });

  return _drugIndex;
};

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH DRUGS (MinifiedDrug from ALGERIAN_DRUGS)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Search the ALGERIAN_DRUGS catalogue with full bilingual scoring.
 *
 * @param query      - Raw user query (AR or FR)
 * @param limit      - Maximum results (default 10)
 * @param excludePsy - Exclude psychotropic drugs (default false)
 */
export const searchDrugs = (
  query: string,
  limit = 10,
  excludePsy = false
): SearchEngineResult<MinifiedDrug>[] => {
  if (!query || query.trim().length < 2) return [];

  const results: SearchEngineResult<MinifiedDrug>[] = [];

  for (const drug of ALGERIAN_DRUGS) {
    if (excludePsy && drug.psy) continue;

    const scored = scoreResult(drug, query);
    if (!scored) continue;

    const finalScore = drug.psy
      ? Math.max(0, scored.score - 50)  // psychotropic penalty
      : scored.score;

    if (finalScore <= 0) continue;

    results.push({
      item: drug,
      relevanceScore: finalScore,
      matchedField: scored.matchedField,
      donationAvailable: !drug.psy,
      isGenericFallback: false,
    });
  }

  return sortByRelevance(results).slice(0, limit);
};

// ─────────────────────────────────────────────────────────────────────────────
// SEARCH MEDICINES (localStorage donations)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Search donated medicines from localStorage with bilingual scoring.
 *
 * @param query    - Raw user query (AR or FR)
 * @param wilaya   - Optional wilaya filter
 * @param limit    - Maximum results (default 50)
 */
export const searchMedicinesEngine = (
  query: string,
  wilaya?: string,
  limit = 50
): SearchEngineResult<Medicine>[] => {
  const medicines = getMedicines();

  const pool = wilaya && wilaya !== 'all'
    ? medicines.filter(m => m.wilaya === wilaya)
    : medicines;

  if (!query || query.trim().length < 2) {
    return pool.slice(0, limit).map(m => ({
      item: m,
      relevanceScore: m.isVerified ? 100 : 80,
      matchedField: 'name' as MatchedField,
      donationAvailable: true,
      isGenericFallback: false,
    }));
  }

  const results: SearchEngineResult<Medicine>[] = [];

  for (const medicine of pool) {
    const scored = scoreMedicineResult(medicine, query);
    if (!scored) continue;

    const boostedScore = medicine.isVerified
      ? Math.min(100, scored.score + 5)
      : scored.score;

    results.push({
      item: medicine,
      relevanceScore: boostedScore,
      matchedField: scored.matchedField,
      donationAvailable: true,
      isGenericFallback: false,
    });
  }

  return sortByRelevance(results).slice(0, limit);
};

// ─────────────────────────────────────────────────────────────────────────────
// UNIFIED BILINGUAL SEARCH
// Searches donations cross-language: Arabic query finds French donations & vice versa
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Two-layer unified search pipeline:
 *
 * Layer 1 — Drug index lookup:
 *   Run bilingual `searchDrugs(query)` → get matched MinifiedDrug names
 *   Return any donation whose `medicine_id` matches OR whose `name` matches
 *   a found drug (normalized comparison in both AR and FR).
 *
 * Layer 2 — Direct bilingual name match:
 *   For donations without medicine_id, also run scoreMedicineResult directly.
 *
 * Result: an Arabic query finds French-named donations and vice versa.
 *
 * FR search guarantee (v2 fix):
 *   If a medicine donation has name "PARACETAMOL" (no medicine_id),
 *   and user searches "PARACETAMOL" / "Paracétamol" / "paracetamol" — all must hit.
 *   This is ensured by the tertiary `scoreMedicineResult` path which now starts
 *   with a direct normalizeFrench() substring check before any tokenization.
 */
export const searchMedicinesUnified = (
  query: string,
  wilaya?: string,
  limit = 50
): SearchEngineResult<Medicine>[] => {
  const medicines = getMedicines();

  const pool = wilaya && wilaya !== 'all'
    ? medicines.filter(m => m.wilaya === wilaya)
    : medicines;

  // No query → return all sorted by verification
  if (!query || query.trim().length < 2) {
    return pool.slice(0, limit).map(m => ({
      item: m,
      relevanceScore: m.isVerified ? 100 : 80,
      matchedField: 'name' as MatchedField,
      donationAvailable: true,
      isGenericFallback: false,
    }));
  }

  // ── Debug trace — visible in browser DevTools console ────────────────────
  const normQ = normalizeFrench(query);
  const langQ = detectLanguage(query);
  if (import.meta.env.DEV) {
    console.debug('[AfyaSearch] RAW QUERY:', query);
    console.debug('[AfyaSearch] NORMALIZED:', normQ, '| LANG:', langQ);
  }

  // ── Layer 1: drug index bilingual lookup ──────────────────────────────────
  const matchedDrugs = searchDrugs(query, 30);

  if (import.meta.env.DEV) {
    console.debug('[AfyaSearch] DRUG INDEX HITS:', matchedDrugs.length,
      matchedDrugs.slice(0, 3).map(r => (r.item as MinifiedDrug).n));
  }

  // Primary: Set of matched drug IDs (for medicine_id direct match)
  const matchedIds = new Set<string>(
    matchedDrugs.map(r => (r.item as MinifiedDrug).id)
  );

  // Expand: also include all dosage siblings sharing the same generic
  for (const r of matchedDrugs) {
    const drug = r.item as MinifiedDrug;
    ALGERIAN_DRUGS
      .filter(d => d.g === drug.g)
      .forEach(d => matchedIds.add(d.id));
  }

  // Secondary: normalized-name based matching
  const matchedNames = new Set<string>();
  const matchedGenericNames = new Set<string>();
  for (const r of matchedDrugs) {
    const drug = r.item as MinifiedDrug;
    matchedNames.add(normalizeFrench(drug.n));
    matchedGenericNames.add(normalizeFrench(drug.g));
    matchedNames.add(transliterateArabic(drug.n));
    ALGERIAN_DRUGS
      .filter(d => d.g === drug.g)
      .forEach(d => {
        matchedNames.add(normalizeFrench(d.n));
        matchedNames.add(transliterateArabic(d.n));
      });
  }

  // ── FIX v2: Always add the query itself to matchedNames + matchedGenericNames
  // This guarantees that a medicine donation stored with name "PARACETAMOL"
  // is found when user types "PARACETAMOL", "Paracétamol", etc.
  // Without this, if searchDrugs() finds DOLIPRANE (not PARACETAMOL brand) as
  // the top hit, the donation named "PARACETAMOL" may not be in matchedNames.
  matchedNames.add(normQ);
  matchedGenericNames.add(normQ);

  // ── Build reverse Arabic name set ─────────────────────────────────────────
  const matchedArNames = new Set<string>();
  const matchedGenerics = new Set<string>(matchedDrugs.map(r => normalizeFrench((r.item as MinifiedDrug).g)));
  // Also add the raw normalized query so Arabic contains-match still works
  matchedGenerics.add(normQ);

  for (const [arName, frSynonyms] of Object.entries(AR_MEDICINE_SYNONYMS)) {
    const hasFrOverlap = frSynonyms.some(s =>
      matchedGenerics.has(normalizeFrench(s)) ||
      matchedNames.has(normalizeFrench(s))
    );
    if (hasFrOverlap) {
      matchedArNames.add(normalizeArabic(arName));
    }
  }

  const resultMap = new Map<string, SearchEngineResult<Medicine>>();

  for (const medicine of pool) {
    // ── Primary path: medicine_id is set and is in the matched set ───────────
    const hasMedicineIdMatch = !!(
      medicine.medicine_id && matchedIds.has(medicine.medicine_id)
    );

    if (hasMedicineIdMatch) {
      const drugScore = matchedDrugs[0]?.relevanceScore ?? 80;
      const boostedScore = medicine.isVerified
        ? Math.min(100, drugScore + 5)
        : drugScore;

      resultMap.set(medicine.id, {
        item: medicine,
        relevanceScore: boostedScore,
        matchedField: 'name',
        donationAvailable: true,
        isGenericFallback: false,
      });
      continue;
    }

    // ── Secondary path: donation has no medicine_id — match by name ──────────
    const normName = normalizeFrench(medicine.name);
    const normNameAr = normalizeArabic(medicine.name);
    const translitName = transliterateArabic(medicine.name);

    const hasNameMatch =
      matchedNames.has(normName) ||
      matchedNames.has(normNameAr) ||
      matchedNames.has(translitName) ||
      matchedGenericNames.has(normName) ||
      matchedArNames.has(normNameAr) ||
      // Substring check: donation name contains a matched brand/generic
      [...matchedNames].some(mn => mn.length >= 4 && normName.includes(mn)) ||
      [...matchedGenericNames].some(mg => mg.length >= 4 && normName.includes(mg)) ||
      // FIX v2: also check if query is a substring of the donation name or vice-versa
      // e.g. "PARACETAMOL 500" donation found by query "paracetamol"
      (normQ.length >= 3 && normName.includes(normQ)) ||
      (normQ.length >= 3 && normQ.includes(normName));

    if (hasNameMatch) {
      const drugScore = matchedDrugs[0]?.relevanceScore ?? 75;
      const boostedScore = medicine.isVerified
        ? Math.min(100, drugScore + 5)
        : drugScore;

      resultMap.set(medicine.id, {
        item: medicine,
        relevanceScore: boostedScore,
        matchedField: 'name',
        donationAvailable: true,
        isGenericFallback: false,
      });
      continue;
    }

    // ── Tertiary path: direct bilingual scoring (handles typos, synonyms) ────
    const scored = scoreMedicineResult(medicine, query);
    if (scored) {
      const boostedScore = medicine.isVerified
        ? Math.min(100, scored.score + 5)
        : scored.score;
      resultMap.set(medicine.id, {
        item: medicine,
        relevanceScore: boostedScore,
        matchedField: scored.matchedField,
        donationAvailable: true,
        isGenericFallback: false,
      });
    }
  }

  const finalResults = sortByRelevance([...resultMap.values()]).slice(0, limit);

  if (import.meta.env.DEV) {
    console.debug('[AfyaSearch] DONATION COUNT:', finalResults.length,
      finalResults.slice(0, 3).map(r => (r.item as Medicine).name));
  }

  return finalResults;
};


// ─────────────────────────────────────────────────────────────────────────────
// SEARCH HISTORY
// ─────────────────────────────────────────────────────────────────────────────

const SEARCH_HISTORY_KEY = 'afyashare_search_history';
const MAX_RECENT = 5;
const MAX_AUTOCOMPLETE_TOTAL = 6;

export const saveSearchHistory = (term: string): string[] => {
  if (!term.trim()) return loadSearchHistory();
  const existing = loadSearchHistory();
  const updated = [term, ...existing.filter(h => h !== term)].slice(0, MAX_RECENT);
  try { localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated)); } catch (_) { /* quota */ }
  return updated;
};

export const loadSearchHistory = (): string[] => {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

export const clearSearchHistory = (): void => {
  localStorage.removeItem(SEARCH_HISTORY_KEY);
};

// ─────────────────────────────────────────────────────────────────────────────
// HIGHLIGHT RANGE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Find where the query first appears in label (normalized comparison).
 * Returns [start, end] character indices in the original `label` string,
 * or null if not found.
 */
const findMatchRange = (label: string, query: string): [number, number] | null => {
  const normLabel = normalizeFrench(label);
  const normQuery = normalizeFrench(query);
  const idx = normLabel.indexOf(normQuery);
  if (idx !== -1) return [idx, idx + normQuery.length];

  // Try transliterated query against label
  if (detectLanguage(query) === 'ar') {
    const translit = transliterateArabic(query);
    const idx2 = normLabel.indexOf(translit);
    if (idx2 !== -1) return [idx2, idx2 + translit.length];
  }

  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// AUTOCOMPLETE ENGINE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Build grouped autocomplete suggestions with bilingual support.
 *
 * Groups:
 *  1. Medicines — brand name matches (max 3)
 *  2. Active Ingredients — unique generics (max 2)
 *  3. Recent Searches — history filtered by query (max 1)
 *
 * Total capped at MAX_AUTOCOMPLETE_TOTAL (6).
 * Each suggestion includes `category`, `matchStart`, `matchEnd`.
 */
export const getAutocompleteSuggestions = (
  query: string,
  recentSearches: string[] = []
): AutocompleteResult => {
  const empty: AutocompleteResult = { medicines: [], ingredients: [], recent: [] };

  if (!query || query.trim().length < 2) {
    const recent: AutocompleteSuggestion[] = recentSearches
      .slice(0, MAX_AUTOCOMPLETE_TOTAL)
      .map(r => ({ type: 'recent', category: 'recent' as SearchCategory, label: r }));
    return { ...empty, recent };
  }

  const drugResults = searchDrugs(query, 20); // cast a wider net

  // ── Medicines ──
  const seenNames = new Set<string>();
  const medicinesSuggestions: AutocompleteSuggestion[] = [];

  for (const r of drugResults) {
    const drug = r.item as MinifiedDrug;
    const key = `${drug.n}|${drug.d}|${drug.f}`;
    if (seenNames.has(key)) continue;
    seenNames.add(key);

    const range = findMatchRange(drug.n, query) ?? findMatchRange(drug.d, query);

    medicinesSuggestions.push({
      type: 'medicine',
      category: 'medicine',
      label: drug.n,
      sublabel: `${drug.g} · ${drug.d}`,
      drug,
      matchStart: range?.[0],
      matchEnd: range?.[1],
    });

    if (medicinesSuggestions.length >= 3) break;
  }

  // ── Ingredients ──
  const seenIngredients = new Set<string>();
  const ingredientsSuggestions: AutocompleteSuggestion[] = [];

  for (const r of drugResults) {
    const drug = r.item as MinifiedDrug;
    if (drug.psy || seenIngredients.has(drug.g)) continue;
    seenIngredients.add(drug.g);

    const range = findMatchRange(drug.g, query);

    ingredientsSuggestions.push({
      type: 'ingredient',
      category: 'ingredient',
      label: drug.g,
      sublabel: drug.n,
      drug,
      matchStart: range?.[0],
      matchEnd: range?.[1],
    });

    if (ingredientsSuggestions.length >= 2) break;
  }

  // ── Recent ──
  const usedSlots = medicinesSuggestions.length + ingredientsSuggestions.length;
  const recentSlots = Math.max(0, MAX_AUTOCOMPLETE_TOTAL - usedSlots);

  const recentSuggestions: AutocompleteSuggestion[] = recentSearches
    .filter(r => normalizeFrench(r).includes(normalizeFrench(query)) ||
      normalizeArabic(r).includes(normalizeArabic(query)))
    .slice(0, recentSlots)
    .map(r => ({ type: 'recent', category: 'recent' as SearchCategory, label: r }));

  return {
    medicines: medicinesSuggestions,
    ingredients: ingredientsSuggestions,
    recent: recentSuggestions,
  };
};
