// Central Medicine Database - Leverages existing ALGERIAN_DRUGS
import { ALGERIAN_DRUGS, MinifiedDrug } from './algerianDrugs';
import { DRUG_DATABASE, Drug } from './drugDatabase';

export interface CentralMedicine {
  id: string;
  nameAr: string;
  nameFr: string;
  activeIngredient: string;
  activeIngredientAr: string;
  activeIngredientFr: string;
  dosageOptions: string[];
  form: 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  isPsychotropic: boolean;
  allowedForUsedDonation: boolean;
}

// Convert existing drug databases to central format
export const getCentralMedicineDatabase = (): CentralMedicine[] => {
  const centralMedicines: Map<string, CentralMedicine> = new Map();

  // Process DRUG_DATABASE (more detailed)
  DRUG_DATABASE.forEach((drug) => {
    const key = drug.nameFr.toLowerCase();
    if (!centralMedicines.has(key)) {
      centralMedicines.set(key, {
        id: drug.id,
        nameAr: drug.nameAr,
        nameFr: drug.nameFr,
        activeIngredient: drug.activeIngredient,
        activeIngredientAr: drug.activeIngredientAr,
        activeIngredientFr: drug.activeIngredientFr,
        dosageOptions: [], // Will be populated from ALGERIAN_DRUGS
        form: drug.form,
        isPsychotropic: drug.isPsychotropic,
        allowedForUsedDonation: drug.allowUsed,
      });
    }
  });

  // Enhance with dosage options from ALGERIAN_DRUGS
  ALGERIAN_DRUGS.forEach((drug) => {
    const key = drug.n.toLowerCase();
    const existing = centralMedicines.get(key);

    if (existing && drug.d) {
      if (!existing.dosageOptions.includes(drug.d)) {
        existing.dosageOptions.push(drug.d);
      }
    } else if (!existing) {
      // Add from ALGERIAN_DRUGS if not in DRUG_DATABASE
      centralMedicines.set(key, {
        id: drug.id,
        nameAr: drug.n, // ALGERIAN_DRUGS doesn't have separate AR/FR
        nameFr: drug.n,
        activeIngredient: drug.g,
        activeIngredientAr: drug.g,
        activeIngredientFr: drug.g,
        dosageOptions: drug.d ? [drug.d] : [],
        form: drug.f as any,
        isPsychotropic: drug.psy || false,
        allowedForUsedDonation: !drug.psy && ['tablet', 'capsule', 'sachet'].includes(drug.f),
      });
    }
  });

  return Array.from(centralMedicines.values());
};

// Get medicine by ID
export const getMedicineById = (id: string): CentralMedicine | undefined => {
  const database = getCentralMedicineDatabase();
  return database.find((m) => m.id === id);
};

// Search medicines
export const searchCentralMedicines = (query: string): CentralMedicine[] => {
  if (!query.trim()) return [];

  const database = getCentralMedicineDatabase();
  const normalizedQuery = query.toLowerCase();

  return database.filter((medicine) =>
    medicine.nameFr.toLowerCase().includes(normalizedQuery) ||
    medicine.nameAr.includes(query) ||
    medicine.activeIngredient.toLowerCase().includes(normalizedQuery) ||
    medicine.activeIngredientFr.toLowerCase().includes(normalizedQuery) ||
    medicine.activeIngredientAr.includes(query)
  ).slice(0, 20); // Limit results
};

// Get dosage options for a medicine
export const getDosageOptions = (medicineId: string): string[] => {
  const medicine = getMedicineById(medicineId);
  return medicine?.dosageOptions || [];
};

export default getCentralMedicineDatabase;
