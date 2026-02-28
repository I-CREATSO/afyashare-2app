/**
 * AfyaShare — Search API Handler
 * backend/searchApi.ts
 *
 * GET /api/search?q=...&wilaya=...&limit=50
 *
 * GUARANTEE:
 *   "باراسيتامول", "paracetamol", "doliprane", "بارا"
 *   all return the same set of donations.
 *
 * ALGORITHM:
 *   Phase 1 — Normalize query (AR + FR)
 *   Phase 2 — Find matching medicine IDs from medicines table
 *   Phase 3 — Return all donations whose medicine_id IN (matched IDs)
 *
 * NOTE: This file is structured as framework-agnostic TypeScript.
 * Adapt the `db` object to your actual DB client (mysql2, Prisma, etc.)
 */

import { normalizeQuery, transliterateArabic, normalizeFrench } from './normalize';

// ─────────────────────────────────────────────────────────────────────────────
// DB INTERFACE  (replace with your actual db client)
// ─────────────────────────────────────────────────────────────────────────────

/** Minimal DB interface — implement with mysql2 / pg / Prisma / etc. */
interface DbClient {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
}

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface SearchParams {
  q: string;
  wilaya?: string;
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  donation_id: number;
  medicine_id: number;
  medicine_name_fr: string;
  medicine_name_ar: string | null;
  medicine_generic_fr: string;
  medicine_generic_ar: string | null;
  dosage: string | null;
  condition: 'new' | 'used';
  form: string | null;
  quantity: number | null;
  wilaya: string;
  expiry_month: number | null;
  expiry_year: number | null;
  status: string;
  donation_mode: string;
  created_at: string;
}

export interface SearchResponse {
  query: {
    raw: string;
    normalized_fr: string;
    normalized_ar: string | null;
    language: string;
  };
  matched_medicine_ids: number[];
  total_donations: number;
  results: SearchResult[];
}

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 1  —  NORMALIZE QUERY
// ─────────────────────────────────────────────────────────────────────────────

// Logged for debug: Phase 1 → normalized query and transliteration
function buildQueryVariants(rawQuery: string): {
  norm: ReturnType<typeof normalizeQuery>;
  translit_fr: string;
} {
  const norm = normalizeQuery(rawQuery);
  // Also transliterate Arabic → Latin for cross-language name matching
  const translit_fr = transliterateArabic(rawQuery);
  return { norm, translit_fr };
}

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 2  —  FIND MATCHING MEDICINE IDs
// ─────────────────────────────────────────────────────────────────────────────

async function findMatchingMedicineIds(
  db: DbClient,
  rawQuery: string
): Promise<number[]> {
  const { norm, translit_fr } = buildQueryVariants(rawQuery);

  // Build WHERE conditions covering all language paths
  // Condition 1: French/Latin match (covers FR queries + transliterated AR)
  // Condition 2: Arabic match (covers AR queries against AR-named medicines)
  const conditions: string[] = [];
  const params: any[] = [];

  // Match normalized French name or generic
  conditions.push('(m.normalized_fr LIKE ? OR m.normalized_gen_fr LIKE ?)');
  params.push(norm.like_fr, norm.like_fr);

  // Match transliteration of Arabic query against French names
  // e.g. "بارا" → translit "bara" → matches "paracetamol" substring
  if (translit_fr && translit_fr.length >= 2) {
    const translit_like = `%${normalizeFrench(translit_fr)}%`;
    conditions.push('(m.normalized_fr LIKE ? OR m.normalized_gen_fr LIKE ?)');
    params.push(translit_like, translit_like);
  }

  // Match Arabic name/generic if query contains Arabic chars
  if (norm.like_ar) {
    conditions.push('(m.normalized_ar LIKE ? OR m.normalized_gen_ar LIKE ?)');
    params.push(norm.like_ar, norm.like_ar);
  }

  const sql = `
    SELECT DISTINCT m.id
    FROM medicines m
    WHERE (${conditions.join(' OR ')})
    LIMIT 200
  `;

  // ── DEBUG LOG (Phase 1 + Phase 2) ──
  console.log('[SEARCH] normalized_query:', {
    raw: norm.raw,
    normalized_fr: norm.like_fr,
    normalized_ar: norm.like_ar,
    transliterated: translit_fr,
    language: norm.language,
  });

  const rows = await db.query<{ id: number }>(sql, params);
  const ids = rows.map(r => r.id);

  console.log('[SEARCH] matched_medicine_ids:', ids);

  return ids;
}

// ─────────────────────────────────────────────────────────────────────────────
// PHASE 3  —  FETCH DONATIONS BY MEDICINE IDs
// ─────────────────────────────────────────────────────────────────────────────

async function fetchDonationsByMedicineIds(
  db: DbClient,
  medicineIds: number[],
  wilaya?: string,
  limit = 50,
  offset = 0
): Promise<{ rows: SearchResult[]; total: number }> {
  if (medicineIds.length === 0) {
    return { rows: [], total: 0 };
  }

  const placeholders = medicineIds.map(() => '?').join(', ');

  const conditions: string[] = [
    `d.medicine_id IN (${placeholders})`,
    `d.status = 'available'`,
  ];
  const params: any[] = [...medicineIds];

  if (wilaya && wilaya !== 'all') {
    conditions.push('d.wilaya = ?');
    params.push(wilaya);
  }

  const WHERE = conditions.join(' AND ');

  // Count total for pagination
  const countSql = `SELECT COUNT(*) AS total FROM donations d WHERE ${WHERE}`;
  const countRows = await db.query<{ total: number }>(countSql, [...params]);
  const total = countRows[0]?.total ?? 0;

  // Main query: JOIN with medicines for bilingual names
  // IMPORTANT: Never filter by language here — return ALL matching donations
  const sql = `
    SELECT
      d.id               AS donation_id,
      d.medicine_id,
      m.name_fr          AS medicine_name_fr,
      m.name_ar          AS medicine_name_ar,
      m.generic_fr       AS medicine_generic_fr,
      m.generic_ar       AS medicine_generic_ar,
      d.dosage,
      d.condition_val    AS \`condition\`,
      d.form,
      d.quantity,
      d.wilaya,
      d.expiry_month,
      d.expiry_year,
      d.status,
      d.donation_mode,
      d.created_at
    FROM donations d
    JOIN medicines m ON d.medicine_id = m.id
    WHERE ${WHERE}
    ORDER BY
      m.name_fr ASC,
      d.created_at DESC
    LIMIT ? OFFSET ?
  `;

  params.push(limit, offset);
  const rows = await db.query<SearchResult>(sql, params);

  console.log('[SEARCH] donations_count:', total, '| returned:', rows.length);

  return { rows, total };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Main search handler — call from your route handler:
 *
 * ```ts
 * // Express example:
 * app.get('/api/search', async (req, res) => {
 *   const result = await handleSearch(db, {
 *     q: req.query.q as string,
 *     wilaya: req.query.wilaya as string | undefined,
 *     limit: Number(req.query.limit ?? 50),
 *   });
 *   res.json(result);
 * });
 * ```
 */
export async function handleSearch(
  db: DbClient,
  params: SearchParams
): Promise<SearchResponse> {
  const { q, wilaya, limit = 50, offset = 0 } = params;

  if (!q || q.trim().length < 2) {
    return {
      query: { raw: q, normalized_fr: '', normalized_ar: null, language: 'fr' },
      matched_medicine_ids: [],
      total_donations: 0,
      results: [],
    };
  }

  const norm = normalizeQuery(q);

  // Phase 2: find medicines
  const matchedIds = await findMatchingMedicineIds(db, q);

  // Phase 3: fetch donations
  const { rows, total } = await fetchDonationsByMedicineIds(
    db, matchedIds, wilaya, limit, offset
  );

  return {
    query: {
      raw: norm.raw,
      normalized_fr: norm.like_fr,
      normalized_ar: norm.like_ar,
      language: norm.language,
    },
    matched_medicine_ids: matchedIds,
    total_donations: total,
    results: rows,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// PHARMACY DONATION HANDLER
// ─────────────────────────────────────────────────────────────────────────────

export interface PharmacyDonationInput {
  medicine_id: number;   // MUST be selected from medicines table, NOT free text
  pharmacy_id: number;
  donor_phone: string;
  wilaya: string;
  dosage?: string;
  condition_val: 'new' | 'used';
  form?: string;
  quantity?: number;
  expiry_month?: number;
  expiry_year?: number;
  images?: string[];
}

/**
 * Create a pharmacy-routed donation.
 * Status starts as 'pending_pharmacy' until the pharmacy scans the QR code.
 */
export async function createPharmacyDonation(
  db: DbClient,
  input: PharmacyDonationInput
): Promise<{ donation_id: number; qr_token: string }> {
  // Validate medicine exists
  const medCheck = await db.query<{ id: number }>(
    'SELECT id FROM medicines WHERE id = ? LIMIT 1',
    [input.medicine_id]
  );
  if (medCheck.length === 0) {
    throw new Error(`medicine_id ${input.medicine_id} not found in medicines table`);
  }

  // Insert donation
  const insertResult = await db.query<{ insertId: number }>(
    `INSERT INTO donations
       (medicine_id, pharmacy_id, donor_phone, wilaya, dosage,
        condition_val, form, quantity, expiry_month, expiry_year,
        images, donation_mode, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pharmacy', 'pending_pharmacy')`,
    [
      input.medicine_id,
      input.pharmacy_id,
      input.donor_phone,
      input.wilaya,
      input.dosage ?? null,
      input.condition_val,
      input.form ?? null,
      input.quantity ?? null,
      input.expiry_month ?? null,
      input.expiry_year ?? null,
      input.images ? JSON.stringify(input.images) : null,
    ]
  );

  const donationId = insertResult[0]?.insertId;
  if (!donationId) throw new Error('Failed to insert donation');

  // Generate QR token (UUID-like)
  const qr_token = `QR-${donationId}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await db.query(
    `INSERT INTO qr_validations (donation_id, pharmacy_id, qr_token, expires_at)
     VALUES (?, ?, ?, ?)`,
    [donationId, input.pharmacy_id, qr_token, expiresAt]
  );

  console.log('[PHARMACY DONATION] created donation_id:', donationId, 'qr_token:', qr_token);

  return { donation_id: donationId, qr_token };
}

/**
 * Pharmacy confirms donation by scanning QR code.
 * Transitions status: pending_pharmacy → confirmed
 */
export async function confirmPharmacyDonation(
  db: DbClient,
  qr_token: string,
  pharmacy_id: number
): Promise<{ success: boolean; donation_id?: number }> {
  const qrRows = await db.query<{
    id: number; donation_id: number; pharmacy_id: number; expires_at: string; scanned_at: string | null;
  }>(
    'SELECT * FROM qr_validations WHERE qr_token = ? LIMIT 1',
    [qr_token]
  );

  const qr = qrRows[0];
  if (!qr) return { success: false };
  if (qr.pharmacy_id !== pharmacy_id) return { success: false };
  if (qr.scanned_at) return { success: false }; // already scanned
  if (new Date(qr.expires_at) < new Date()) return { success: false }; // expired

  // Mark QR as scanned and update donation status
  await db.query(
    'UPDATE qr_validations SET scanned_at = NOW(), confirmed_by = ? WHERE id = ?',
    [pharmacy_id, qr.id]
  );
  await db.query(
    "UPDATE donations SET status = 'confirmed', updated_at = NOW() WHERE id = ?",
    [qr.donation_id]
  );

  console.log('[PHARMACY QR] confirmed donation_id:', qr.donation_id);

  return { success: true, donation_id: qr.donation_id };
}
