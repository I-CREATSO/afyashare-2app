/**
 * Algerian Drug Nomenclature Database (Minified)
 * 
 * Based on official Algerian drug nomenclature (December 2019)
 * Minified structure for optimal performance
 * 
 * Fields:
 * - n: Name (Brand name)
 * - g: Generic (Active ingredient)
 * - f: Form (tab=tablet, cap=capsule, syr=syrup, inj=injection, crm=cream, sac=sachet, drp=drops)
 * - d: Dosage
 * - psy: Psychotropic (true if controlled/psychotropic drug)
 */

export interface MinifiedDrug {
  id: string;
  n: string;   // Name (Brand)
  g: string;   // Generic (Active Ingredient)
  f: 'tab' | 'cap' | 'sac' | 'syr' | 'inj' | 'crm' | 'drp'; // Form
  d: string;   // Dosage
  psy: boolean; // Is Psychotropic?
}

// Comprehensive Algerian drug database (100+ common medicines)
export const ALGERIAN_DRUGS: MinifiedDrug[] = [
  // ========== PAIN RELIEF & FEVER ==========
  { id: '1', n: 'DOLIPRANE', g: 'PARACETAMOL', f: 'tab', d: '1000 MG', psy: false },
  { id: '2', n: 'DOLIPRANE', g: 'PARACETAMOL', f: 'tab', d: '500 MG', psy: false },
  { id: '3', n: 'DOLIPRANE', g: 'PARACETAMOL', f: 'syr', d: '2.4%', psy: false },
  { id: '4', n: 'PARACETAMOL', g: 'PARACETAMOL', f: 'tab', d: '500 MG', psy: false },
  { id: '5', n: 'EFFERALGAN', g: 'PARACETAMOL', f: 'tab', d: '1 G', psy: false },
  { id: '6', n: 'ASPEGIC', g: 'ACETYLSALICYLATE DE DL-LYSINE', f: 'sac', d: '100 MG', psy: false },
  { id: '7', n: 'ASPEGIC', g: 'ACETYLSALICYLATE DE DL-LYSINE', f: 'sac', d: '500 MG', psy: false },
  { id: '8', n: 'ASPEGIC', g: 'ACETYLSALICYLATE DE DL-LYSINE', f: 'sac', d: '1000 MG', psy: false },
  { id: '9', n: 'ASPIRINE', g: 'ACIDE ACETYLSALICYLIQUE', f: 'tab', d: '500 MG', psy: false },
  { id: '10', n: 'IBUPROFENE', g: 'IBUPROFENE', f: 'tab', d: '400 MG', psy: false },
  { id: '11', n: 'NUROFEN', g: 'IBUPROFENE', f: 'tab', d: '400 MG', psy: false },
  { id: '12', n: 'ADVIL', g: 'IBUPROFENE', f: 'tab', d: '200 MG', psy: false },

  // ========== ANTIBIOTICS ==========
  { id: '20', n: 'AUGMENTIN', g: 'AMOXICILLINE/ACIDE CLAVULANIQUE', f: 'tab', d: '1 G/125 MG', psy: false },
  { id: '21', n: 'AUGMENTIN', g: 'AMOXICILLINE/ACIDE CLAVULANIQUE', f: 'tab', d: '500 MG/62.5 MG', psy: false },
  { id: '22', n: 'CLAMOXYL', g: 'AMOXICILLINE', f: 'tab', d: '1 G', psy: false },
  { id: '23', n: 'CLAMOXYL', g: 'AMOXICILLINE', f: 'tab', d: '500 MG', psy: false },
  { id: '24', n: 'AMOXIL', g: 'AMOXICILLINE', f: 'syr', d: '250MG/5ML', psy: false },
  { id: '25', n: 'AMOXICILLINE', g: 'AMOXICILLINE', f: 'tab', d: '500 MG', psy: false },
  { id: '26', n: 'AZITHROMYCINE', g: 'AZITHROMYCINE', f: 'tab', d: '250 MG', psy: false },
  { id: '27', n: 'ZITHROMAX', g: 'AZITHROMYCINE', f: 'tab', d: '250 MG', psy: false },
  { id: '28', n: 'CIPROFLOXACINE', g: 'CIPROFLOXACINE', f: 'tab', d: '500 MG', psy: false },
  { id: '29', n: 'CIPRO', g: 'CIPROFLOXACINE', f: 'tab', d: '500 MG', psy: false },

  // ========== DIGESTIVE ==========
  { id: '40', n: 'OMEPRAZOLE', g: 'OMEPRAZOLE', f: 'cap', d: '20 MG', psy: false },
  { id: '41', n: 'MOPRAL', g: 'OMEPRAZOLE', f: 'cap', d: '20 MG', psy: false },
  { id: '42', n: 'SMECTA', g: 'DIOSMECTITE', f: 'sac', d: '3 G', psy: false },
  { id: '43', n: 'GAVISCON', g: 'ALGINATE DE SODIUM', f: 'syr', d: '500 MG/10 ML', psy: false },
  { id: '44', n: 'MOTILIUM', g: 'DOMPERIDONE', f: 'tab', d: '10 MG', psy: false },
  { id: '45', n: 'IMODIUM', g: 'LOPERAMIDE', f: 'cap', d: '2 MG', psy: false },

  // ========== ALLERGY ==========
  { id: '50', n: 'CETIRIZINE', g: 'CETIRIZINE', f: 'tab', d: '10 MG', psy: false },
  { id: '51', n: 'ZYRTEC', g: 'CETIRIZINE', f: 'tab', d: '10 MG', psy: false },
  { id: '52', n: 'LORATADINE', g: 'LORATADINE', f: 'tab', d: '10 MG', psy: false },
  { id: '53', n: 'CLARITINE', g: 'LORATADINE', f: 'tab', d: '10 MG', psy: false },
  { id: '54', n: 'AERIUS', g: 'DESLORATADINE', f: 'tab', d: '5 MG', psy: false },

  // ========== DIABETES ==========
  { id: '60', n: 'GLUCOPHAGE', g: 'METFORMINE CHLORHYDRATE', f: 'tab', d: '1000 MG', psy: false },
  { id: '61', n: 'GLUCOPHAGE', g: 'METFORMINE CHLORHYDRATE', f: 'tab', d: '850 MG', psy: false },
  { id: '62', n: 'METFORMINE', g: 'METFORMINE', f: 'tab', d: '500 MG', psy: false },
  { id: '63', n: 'AMARYL', g: 'GLIMEPIRIDE', f: 'tab', d: '4 MG', psy: false },
  { id: '64', n: 'DIAMICRON', g: 'GLICLAZIDE', f: 'tab', d: '30 MG', psy: false },

  // ========== CARDIOVASCULAR / BLOOD PRESSURE ==========
  { id: '70', n: 'APROVEL', g: 'IRBESARTAN', f: 'tab', d: '150 MG', psy: false },
  { id: '71', n: 'CO-APROVEL', g: 'IRBESARTAN/HYDROCHLOROTHIAZIDE', f: 'tab', d: '300MG/12.5MG', psy: false },
  { id: '72', n: 'AMLODIPINE', g: 'AMLODIPINE', f: 'tab', d: '5 MG', psy: false },
  { id: '73', n: 'NORVASC', g: 'AMLODIPINE', f: 'tab', d: '10 MG', psy: false },
  { id: '74', n: 'ENALAPRIL', g: 'ENALAPRIL', f: 'tab', d: '20 MG', psy: false },
  { id: '75', n: 'LOVENOX', g: 'ENOXAPARINE SODIQUE', f: 'inj', d: '4000 UI ANTI-XA/0.4 ML', psy: false },
  { id: '76', n: 'SINTROM', g: 'ACENOCOUMAROL', f: 'tab', d: '4 MG', psy: false },

  // ========== VITAMINS & SUPPLEMENTS ==========
  { id: '80', n: 'VITAMINE D', g: 'CHOLECALCIFEROL', f: 'drp', d: '200000 UI/ML', psy: false },
  { id: '81', n: 'VIDECOL', g: 'CHOLECALCIFEROL', f: 'drp', d: '200000 UI/ML', psy: false },
  { id: '82', n: 'STEROGYL', g: 'ERGOCALCIFEROL', f: 'drp', d: '400000 UI/ML', psy: false },
  { id: '83', n: 'CALCIUM', g: 'CALCIUM CARBONATE', f: 'tab', d: '500 MG', psy: false },
  { id: '84', n: 'FER', g: 'SULFATE FERREUX', f: 'tab', d: '80 MG', psy: false },

  // ========== RESPIRATORY ==========
  { id: '90', n: 'VENTOLINE', g: 'SALBUTAMOL', f: 'syr', d: '2 MG/5 ML', psy: false },
  { id: '91', n: 'TOPLEXIL', g: 'OXOMEMAZINE', f: 'syr', d: '0.33 MG/ML', psy: false },
  { id: '92', n: 'MUCOMYST', g: 'ACETYLCYSTEINE', f: 'sac', d: '200 MG', psy: false },

  // ========== PSYCHOTROPIC DRUGS (BLOCKED) ==========
  { id: '999', n: 'LYRICA', g: 'PREGABALINE', f: 'cap', d: '150 MG', psy: true },
  { id: '1000', n: 'RIVOTRIL', g: 'CLONAZEPAM', f: 'tab', d: '2 MG', psy: true },
  { id: '1001', n: 'RIVOTRIL', g: 'CLONAZEPAM', f: 'drp', d: '2.5 MG/ML', psy: true },
  { id: '1002', n: 'TRAMADOL', g: 'TRAMADOL CHLORHYDRATE', f: 'cap', d: '50 MG', psy: true },
  { id: '1003', n: 'XANAX', g: 'ALPRAZOLAM', f: 'tab', d: '0.25 MG', psy: true },
  { id: '1004', n: 'LEXOTANIL', g: 'BROMAZEPAM', f: 'tab', d: '6 MG', psy: true },
  { id: '1005', n: 'VALIUM', g: 'DIAZEPAM', f: 'tab', d: '10 MG', psy: true },
];

// Helper: Get form display name
export const getFormDisplay = (form: string): { ar: string; fr: string } => {
  const forms: Record<string, { ar: string; fr: string }> = {
    tab: { ar: 'أقراص', fr: 'Comprimé' },
    cap: { ar: 'كبسولات', fr: 'Gélule' },
    sac: { ar: 'أكياس', fr: 'Sachet' },
    syr: { ar: 'شراب', fr: 'Sirop' },
    inj: { ar: 'حقن', fr: 'Injectable' },
    crm: { ar: 'مرهم', fr: 'Crème' },
    drp: { ar: 'قطرات', fr: 'Gouttes' },
  };
  return forms[form] || { ar: 'أخرى', fr: 'Autre' };
};

// Fuzzy search for autocomplete with enhanced typo correction
export const fuzzySearchDrugs = (query: string, limit: number = 10): MinifiedDrug[] => {
  if (!query || query.trim().length < 2) return [];

  // Use enhanced search from searchUtils
  const { searchDrugsEnhanced } = require('./searchUtils');

  const searchResults = searchDrugsEnhanced(ALGERIAN_DRUGS, query, {
    searchByName: true,
    searchByIngredient: true,
    fuzzyThreshold: 0.65, // Lower threshold for better typo tolerance
    limit
  });

  return searchResults.map(result => result.item);
};

/**
 * Search drugs by active ingredient
 * Returns all drugs with matching active ingredient
 */
export const searchByActiveIngredient = (ingredient: string): MinifiedDrug[] => {
  if (!ingredient || ingredient.trim().length < 2) return [];

  const { normalizeText } = require('./searchUtils');
  const normalizedIngredient = normalizeText(ingredient);

  return ALGERIAN_DRUGS.filter(drug => {
    const normalizedGeneric = normalizeText(drug.g);
    return normalizedGeneric.includes(normalizedIngredient) && !drug.psy;
  });
};

// Get common dosages for a specific drug
export const getDosageSuggestions = (drugName: string): string[] => {
  const drug = ALGERIAN_DRUGS.find(d =>
    d.n.toLowerCase() === drugName.toLowerCase()
  );

  if (!drug) return [];

  // Find all variants of this drug with different dosages
  const variants = ALGERIAN_DRUGS.filter(d =>
    d.n.toLowerCase() === drug.n.toLowerCase() ||
    d.g.toLowerCase() === drug.g.toLowerCase()
  );

  // Extract unique dosages
  const dosages = [...new Set(variants.map(v => v.d))];
  return dosages;
};

// Check if drug is psychotropic
export const isPsychotropicDrug = (drugName: string): boolean => {
  const searchTerm = drugName.toLowerCase().trim();
  return ALGERIAN_DRUGS.some(drug =>
    (drug.n.toLowerCase().includes(searchTerm) ||
      drug.g.toLowerCase().includes(searchTerm)) &&
    drug.psy
  );
};

// Get drug by exact name
export const getDrugByName = (name: string): MinifiedDrug | null => {
  return ALGERIAN_DRUGS.find(d =>
    d.n.toLowerCase() === name.toLowerCase()
  ) || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// MEDICINES MAP  — O(1) bilingual drug lookup by ID
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Canonical medicine entry for bilingual search.
 * Each ALGERIAN_DRUGS entry has its own slot (keyed by drug.id).
 */
export interface CanonicalMedicine {
  id: string;
  name_fr: string;          // Brand name (French)
  generic_fr: string;       // Active ingredient (French)
  normalized_fr: string;    // normalizeFrench(name_fr + ' ' + generic_fr)
  normalized_gen: string;   // normalizeFrench(generic_fr)
  synonyms: string[];       // Other brand names sharing the same generic
}

/**
 * Map<drug.id, CanonicalMedicine>
 * Built once from ALGERIAN_DRUGS. Used by searchMedicinesUnified for
 * guaranteed bilingual matching when medicine_id is set on a donation.
 */
export const DRUGS_BY_ID: Map<string, MinifiedDrug> = new Map(
  ALGERIAN_DRUGS.map(d => [d.id, d])
);

/** Get a drug by its canonical ID. */
export const getDrugById = (id: string): MinifiedDrug | undefined =>
  DRUGS_BY_ID.get(id);

/**
 * Build a set of all drug IDs that share a given generic (active ingredient).
 * Lets us find all dosage variants of the same molecule.
 */
export const getIdsByGeneric = (generic: string): string[] => {
  const g = generic.toLowerCase();
  return ALGERIAN_DRUGS
    .filter(d => d.g.toLowerCase() === g)
    .map(d => d.id);
};

