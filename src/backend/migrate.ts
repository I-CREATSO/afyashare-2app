#!/usr/bin/env node
/**
 * AfyaShare — Migration Script
 * backend/migrate.ts
 *
 * Merges Medicament1.sql + Medicament2.sql into the unified
 * `medicines` table with pre-computed normalized_fr columns.
 *
 * Arabic (normalized_ar) columns are left NULL here — they should be
 * populated via a separate Arabic name dictionary reconciliation process
 * or a translation API, since the official Algerian DB is French-only.
 *
 * Usage:
 *   npx ts-node backend/migrate.ts
 *
 * Prerequisites:
 *   1. Run medicine_id.sql to create the schema
 *   2. Import Medicament1.sql + Medicament2.sql into a staging DB as `MEDICAMENT`
 *   3. Set DATABASE_URL environment variable
 */

import { normalizeFrench } from './normalize';

// ─────────────────────────────────────────────────────────────────────────────
// Normalization applied during migration (same as runtime normalize.ts)
// ─────────────────────────────────────────────────────────────────────────────

function buildNormalizedFr(name: string, generic: string): { nf: string; ng: string } {
  return {
    nf: normalizeFrench(name),
    ng: normalizeFrench(generic),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// SAMPLE ROW STRUCTURE from MEDICAMENT table
// ─────────────────────────────────────────────────────────────────────────────

interface MedicamentRow {
  ID: number;
  NUM_ENREGISTREMENT: string | null;
  CODE: string | null;
  DENOMINATION_COMMUNE_INTERNATIONALE: string | null;
  NOM_DE_MARQUE: string | null;
  FORME: string | null;
  DOSAGE: string | null;
  COND: string | null;
  STATUT: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// MIGRATION SQL  (run this against your MySQL database)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generate the INSERT INTO medicines SQL from a MEDICAMENT row.
 * Run this for every row in Medicament1 + Medicament2.
 */
export function buildMedicineInsert(row: MedicamentRow): string | null {
  const name = row.NOM_DE_MARQUE?.trim();
  const generic = row.DENOMINATION_COMMUNE_INTERNATIONALE?.trim();
  if (!name || !generic) return null;

  const { nf, ng } = buildNormalizedFr(name, generic);

  // Escape single quotes for SQL
  const esc = (s: string | null) =>
    s ? `'${s.replace(/'/g, "''")}'` : 'NULL';

  return `INSERT INTO medicines
  (source_id, num_enregistrement, code, name_fr, generic_fr,
   normalized_fr, normalized_gen_fr, forme, dosage, conditionnement, statut)
VALUES
  (${row.ID}, ${esc(row.NUM_ENREGISTREMENT)}, ${esc(row.CODE)},
   ${esc(name)}, ${esc(generic)},
   ${esc(nf)}, ${esc(ng)},
   ${esc(row.FORME)}, ${esc(row.DOSAGE)}, ${esc(row.COND)}, ${esc(row.STATUT)});`;
}

// ─────────────────────────────────────────────────────────────────────────────
// DIRECT MYSQL MIGRATION (using mysql2)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Run this function to migrate directly from MEDICAMENT → medicines.
 *
 * Replace the db connection with your actual setup.
 */
export async function runMigration(db: {
  query<T>(sql: string, params?: any[]): Promise<T[]>;
}): Promise<void> {
  console.log('[MIGRATE] Starting Medicament → medicines migration...');

  // Step 1: Read all rows from the staging MEDICAMENT table
  const rows = await db.query<MedicamentRow>(`
    SELECT
      ID, NUM_ENREGISTREMENT, CODE,
      DENOMINATION_COMMUNE_INTERNATIONALE,
      NOM_DE_MARQUE, FORME, DOSAGE, COND, STATUT
    FROM MEDICAMENT
    WHERE NOM_DE_MARQUE IS NOT NULL
      AND DENOMINATION_COMMUNE_INTERNATIONALE IS NOT NULL
    ORDER BY ID
  `);

  console.log(`[MIGRATE] Found ${rows.length} rows to migrate`);

  let inserted = 0;
  let skipped = 0;

  // Step 2: Insert each row with normalized columns
  for (const row of rows) {
    const name = row.NOM_DE_MARQUE?.trim();
    const generic = row.DENOMINATION_COMMUNE_INTERNATIONALE?.trim();
    if (!name || !generic) { skipped++; continue; }

    const { nf, ng } = buildNormalizedFr(name, generic);

    await db.query(
      `INSERT IGNORE INTO medicines
         (source_id, num_enregistrement, code, name_fr, generic_fr,
          normalized_fr, normalized_gen_fr, forme, dosage, conditionnement, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.ID,
        row.NUM_ENREGISTREMENT,
        row.CODE,
        name,
        generic,
        nf,
        ng,
        row.FORME,
        row.DOSAGE,
        row.COND,
        row.STATUT,
      ]
    );
    inserted++;
  }

  console.log(`[MIGRATE] Done: inserted=${inserted}, skipped=${skipped}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// ARABIC NAME POPULATION  (post-migration step)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Arabic INN (International Nonproprietary Names) for common molecules.
 * Extend this map with more entries as needed.
 *
 * Keyed by normalized French generic name → Arabic INN
 */
export const FR_TO_AR_INN: Record<string, { name_ar: string; generic_ar: string }> = {
  'paracetamol': { name_ar: 'دولیبران', generic_ar: 'باراسيتامول' },
  'ibuprofene': { name_ar: 'إيبوبروفين', generic_ar: 'إيبوبروفين' },
  'amoxicilline': { name_ar: 'أموكسيسيلين', generic_ar: 'أموكسيسيلين' },
  'acide acetylsalicylique': { name_ar: 'أسبيرين', generic_ar: 'حمض أسيتيل ساليسيليك' },
  'metformine': { name_ar: 'ميتفورمين', generic_ar: 'ميتفورمين' },
  'omeprazole': { name_ar: 'أوميبرازول', generic_ar: 'أوميبرازول' },
  'cetirizine dichlorhydrate': { name_ar: 'سيتيريزين', generic_ar: 'سيتيريزين ثنائي الهيدروكلوريد' },
  'loratadine': { name_ar: 'لوراتادين', generic_ar: 'لوراتادين' },
  'ciprofloxacine': { name_ar: 'سيبروفلوكساسين', generic_ar: 'سيبروفلوكساسين' },
  'azithromycine': { name_ar: 'أزيثروميسين', generic_ar: 'أزيثروميسين' },
  'diosmectite': { name_ar: 'ديوسمكتيت', generic_ar: 'ديوسمكتيت' },
  'domperidone': { name_ar: 'دومبيريدون', generic_ar: 'دومبيريدون' },
  'loperamide': { name_ar: 'لوبيراميد', generic_ar: 'لوبيراميد' },
  'metronidazole': { name_ar: 'ميترونيدازول', generic_ar: 'ميترونيدازول' },
  'amoxicilline/acide clavulanique': { name_ar: 'أوغمنتين', generic_ar: 'أموكسيسيلين + حمض كلافولانيك' },
  'irbesartan': { name_ar: 'إيربيسارتان', generic_ar: 'إيربيسارتان' },
  'amlodipine': { name_ar: 'أملوديبين', generic_ar: 'أملوديبين' },
};

/**
 * After running runMigration(), call this to populate Arabic columns
 * for medicines whose generic_fr is in the FR_TO_AR_INN map.
 */
export async function populateArabicNames(db: {
  query<T>(sql: string, params?: any[]): Promise<T[]>;
}): Promise<void> {
  console.log('[MIGRATE] Populating Arabic names...');

  let updated = 0;
  for (const [norm_generic, { name_ar, generic_ar }] of Object.entries(FR_TO_AR_INN)) {
    const { normalizeArabic } = await import('./normalize');
    const norm_ar = normalizeArabic(name_ar);
    const gen_ar = normalizeArabic(generic_ar);

    await db.query(
      `UPDATE medicines
       SET name_ar = ?, generic_ar = ?, normalized_ar = ?, normalized_gen_ar = ?
       WHERE normalized_gen_fr LIKE ?`,
      [name_ar, generic_ar, norm_ar, gen_ar, `%${norm_generic}%`]
    );
    updated++;
  }

  console.log(`[MIGRATE] Arabic names populated for ${updated} generics`);
}
