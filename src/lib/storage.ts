// Role and data storage utilities using localStorage (offline-first)

// Simplified role system: User (general user) or Entity (pharmacy/charity, admin-only)
export type UserRole = 'user' | 'entity' | 'admin' | null;

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  wilaya: string;
  phone: string;
  type: 'donor' | 'pharmacy' | 'need';
  isVerified?: boolean;
  pharmacyName?: string;
  createdAt: string;
  // v3 Extensions
  expiryMonth?: number;
  expiryYear?: number;
  condition?: 'new' | 'used';
  medicineType?: 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  donationMode?: 'direct' | 'pharmacy';
  nearbyPharmacy?: string;
  // v4 Extensions
  images?: string[]; // Base64 or URLs of medicine images
  // v5 Extensions — bilingual search bridge
  medicine_id?: string; // References ALGERIAN_DRUGS drug id for unified bilingual search
  quantity?: number;    // Number of units available
}

const ROLE_KEY = 'afyashare_role';
const DISCLAIMER_KEY = 'afyashare_disclaimer_accepted';
const MEDICINES_KEY = 'afyashare_medicines';

// Role management
export const getRole = (): UserRole => {
  return localStorage.getItem(ROLE_KEY) as UserRole;
};

export const setRole = (role: UserRole): void => {
  if (role) {
    localStorage.setItem(ROLE_KEY, role);
  } else {
    localStorage.removeItem(ROLE_KEY);
  }
};

export const clearRole = (): void => {
  localStorage.removeItem(ROLE_KEY);
};

// Disclaimer management
export const hasAcceptedDisclaimer = (): boolean => {
  return localStorage.getItem(DISCLAIMER_KEY) === 'true';
};

export const acceptDisclaimer = (): void => {
  localStorage.setItem(DISCLAIMER_KEY, 'true');
};

export const clearDisclaimer = (): void => {
  localStorage.removeItem(DISCLAIMER_KEY);
};

// Medicine data management
export const getMedicines = (): Medicine[] => {
  const data = localStorage.getItem(MEDICINES_KEY);
  if (!data) return getDefaultMedicines();
  return JSON.parse(data);
};

export const addMedicine = (medicine: Omit<Medicine, 'id' | 'createdAt'>): Medicine => {
  const medicines = getMedicines();
  const newMedicine: Medicine = {
    ...medicine,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  medicines.push(newMedicine);
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(medicines));
  return newMedicine;
};

/**
 * Search medicines by name — DELEGATES to searchMedicinesUnified.
 *
 * CRITICAL: Do NOT add direct donation.name / m.name text comparison here.
 * Search MUST go through the medicine_id → drug index pipeline so that
 * Arabic queries return French donations and vice-versa.
 */
export const searchMedicines = (name: string, wilaya?: string): Medicine[] => {
  // Lazy import to avoid circular deps: searchEngine → storage → searchEngine
  const { searchMedicinesUnified } = require('./searchEngine');
  const results: Array<{ item: Medicine }> = searchMedicinesUnified(
    name,
    wilaya && wilaya !== 'all' ? wilaya : undefined
  );
  return results.map(r => r.item);
};

export const getMedicineById = (id: string): Medicine | null => {
  const medicines = getMedicines();
  return medicines.find((m) => m.id === id) || null;
};

/**
 * Returns all Medicine records associated with a specific pharmacy.
 * Matches on pharmacyName (case-insensitive) or type === 'pharmacy' if no name given.
 *
 * IMPORTANT: This is the ONLY approved way to load medicines for a pharmacy.
 * Never load Medicine[] directly on the PharmaciesPage list — only on PharmacyDetail.
 */
export const getMedicinesByPharmacyName = (pharmacyName: string): Medicine[] => {
  const medicines = getMedicines();
  const lc = pharmacyName.toLowerCase();
  return medicines.filter(m =>
    m.pharmacyName && m.pharmacyName.toLowerCase() === lc
  );
};

/**
 * Returns the count of medicines available at a specific pharmacy.
 * Safe to call on the list page (returns a number, not Medicine[]).
 */
export const getMedicineCountByPharmacyName = (pharmacyName: string): number => {
  return getMedicinesByPharmacyName(pharmacyName).length;
};


export const updateMedicine = (id: string, updates: Partial<Medicine>): Medicine | null => {
  const medicines = getMedicines();
  const index = medicines.findIndex((m) => m.id === id);
  if (index === -1) return null;

  medicines[index] = {
    ...medicines[index],
    ...updates,
  };
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(medicines));
  return medicines[index];
};

export const deleteMedicine = (id: string): boolean => {
  const medicines = getMedicines();
  const filtered = medicines.filter((m) => m.id !== id);
  if (filtered.length === medicines.length) return false; // Not found

  localStorage.setItem(MEDICINES_KEY, JSON.stringify(filtered));
  return true;
};

// Default mock data for demo
// IMPORTANT:
//   - type:'donor'  → appears in the Medicines list (buildMedicinesQuery filters m.type==='donor')
//   - medicine_id   → links to ALGERIAN_DRUGS id so bilingual search works:
//                     searching "PARACETAMOL" (FR) finds medicines named "باراسيتامول" (AR)
//   - condition     → required for the condition badge in MedicineCard
const getDefaultMedicines = (): Medicine[] => [
  {
    id: '1',
    name: 'باراسيتامول',          // Arabic name — found by FR query via medicine_id→drug index
    dosage: '500mg',
    wilaya: 'سيدي بلعباس',
    phone: '+213555123456',
    type: 'donor',                 // FIXED: was 'pharmacy' → now 'donor' to appear in list
    isVerified: true,
    pharmacyName: 'صيدلية الأمل',
    medicine_id: '2',              // → ALGERIAN_DRUGS id=2 (DOLIPRANE/PARACETAMOL 500mg)
    condition: 'used',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: '2',
    name: 'باراسيتامول',
    dosage: '1000mg',
    wilaya: 'وهران',
    phone: '+213555789012',
    type: 'donor',
    isVerified: false,
    medicine_id: '1',             // → ALGERIAN_DRUGS id=1 (DOLIPRANE 1000mg)
    condition: 'new',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: '3',
    name: 'إيبوبروفين',
    dosage: '400mg',
    wilaya: 'وهران',
    phone: '+213555345678',
    type: 'donor',
    isVerified: true,
    pharmacyName: 'صيدلية النور',
    medicine_id: '10',            // → ALGERIAN_DRUGS id=10 (IBUPROFENE 400mg)
    condition: 'new',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: '4',
    name: 'أوميبرازول',
    dosage: '20mg',
    wilaya: 'الجزائر',
    phone: '+213555901234',
    type: 'donor',
    medicine_id: '40',            // → ALGERIAN_DRUGS id=40 (OMEPRAZOLE 20mg)
    condition: 'new',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: '5',
    name: 'DOLIPRANE',            // French-named donation — found by both FR and AR queries
    dosage: '500 MG',
    wilaya: 'الجزائر',
    phone: '+213555112233',
    type: 'donor',
    isVerified: true,
    medicine_id: '2',             // → ALGERIAN_DRUGS id=2 (DOLIPRANE/PARACETAMOL 500mg)
    condition: 'new',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: '6',
    name: 'AMOXICILLINE',
    dosage: '500 MG',
    wilaya: 'قسنطينة',
    phone: '+213555998877',
    type: 'donor',
    medicine_id: '25',            // → ALGERIAN_DRUGS id=25 (AMOXICILLINE 500mg)
    condition: 'used',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
];

// Wilaya list for Algeria (58 original + 11 new = 69 total)
export const wilayas = [
  'أدرار',
  'الشلف',
  'الأغواط',
  'أم البواقي',
  'باتنة',
  'بجاية',
  'بسكرة',
  'بشار',
  'البليدة',
  'البويرة',
  'تمنراست',
  'تبسة',
  'تلمسان',
  'تيارت',
  'تيزي وزو',
  'الجزائر',
  'الجلفة',
  'جيجل',
  'سطيف',
  'سعيدة',
  'سكيكدة',
  'سيدي بلعباس',
  'عنابة',
  'قالمة',
  'قسنطينة',
  'المدية',
  'مستغانم',
  'المسيلة',
  'معسكر',
  'ورقلة',
  'وهران',
  'البيض',
  'إليزي',
  'برج بوعريريج',
  'بومرداس',
  'الطارف',
  'تندوف',
  'تيسمسيلت',
  'الوادي',
  'خنشلة',
  'سوق أهراس',
  'تيبازة',
  'ميلة',
  'عين الدفلى',
  'النعامة',
  'عين تموشنت',
  'غرداية',
  'غليزان',
  'تيميمون',
  'برج باجي مختار',
  'أولاد جلال',
  'بني عباس',
  'عين صالح',
  'عين قزام',
  'توقرت',
  'جانت',
  'المغير',
  'المنيعة',
  // الولايات الجديدة (11)
  'بريكة',
  'أفلو',
  'البيض سيدي الشيخ',
  'قصر الشلالة',
  'بوسعادة',
  'مسعد',
  'عين وسارة',
  'بئر العاتر',
  'القنطرة',
  'العريشة',
  'قصر البخاري',
];

// Charity Management (v4)
export type CharityType = 'zakat' | 'charity' | 'ngo';

export interface Charity {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  type: CharityType;
  wilaya: string;
  phone: string;

  // Financial Info
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
  ccpNumber?: string;
  baridiMobNumber?: string;

  // Location
  address: string;
  location?: {
    lat: number;
    lng: number;
  };

  // Verification
  isVerified: boolean;
  verifiedAt?: string;
  verifiedBy?: string;

  // Metadata
  description?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
}

const CHARITIES_KEY = 'afyashare_charities';

// Get all charities
export const getCharities = (): Charity[] => {
  const data = localStorage.getItem(CHARITIES_KEY);
  if (!data) return getDefaultCharities();
  return JSON.parse(data);
};

// Get verified charities only
export const getVerifiedCharities = (): Charity[] => {
  return getCharities().filter((c) => c.isVerified);
};

// Get charity by id
export const getCharityById = (id: string): Charity | null => {
  return getCharities().find((c) => c.id === id) || null;
};

/**
 * Returns Medicine records (requests/needs) linked to a specific charity.
 * Matches on pharmacyName || nearbyPharmacy field containing the charity name.
 *
 * IMPORTANT: This is the ONLY place Medicine[] is loaded in the charity context.
 * This must ONLY be called from AssociationDetail — never from the list page.
 */
export const getRequestsByCharityName = (charityName: string): Medicine[] => {
  const medicines = getMedicines();
  const lc = charityName.toLowerCase();
  // Match any medicine record that carries this charity's name
  return medicines.filter(m =>
    (m.pharmacyName && m.pharmacyName.toLowerCase() === lc) ||
    (m.nearbyPharmacy && m.nearbyPharmacy.toLowerCase() === lc)
  );
};

/**
 * Returns count of requests/needs linked to a charity.
 * Safe to call on the list page — returns a number, not Medicine[].
 */
export const getRequestCountByCharityName = (charityName: string): number => {
  return getRequestsByCharityName(charityName).length;
};

// Search charities by wilaya and/or type
export const searchCharities = (wilaya?: string, type?: CharityType): Charity[] => {
  const charities = getVerifiedCharities();
  return charities.filter((c) => {
    const wilayaMatch = !wilaya || wilaya === 'all' || c.wilaya === wilaya;
    const typeMatch = !type || c.type === type;
    return wilayaMatch && typeMatch;
  });
};


// Add charity (admin only)
export const addCharity = (charity: Omit<Charity, 'id' | 'createdAt' | 'updatedAt'>): Charity => {
  const charities = getCharities();
  const newCharity: Charity = {
    ...charity,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  charities.push(newCharity);
  localStorage.setItem(CHARITIES_KEY, JSON.stringify(charities));
  return newCharity;
};

// Update charity
export const updateCharity = (id: string, updates: Partial<Charity>): Charity | null => {
  const charities = getCharities();
  const index = charities.findIndex((c) => c.id === id);
  if (index === -1) return null;

  charities[index] = {
    ...charities[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(CHARITIES_KEY, JSON.stringify(charities));
  return charities[index];
};

// Default mock charities
const getDefaultCharities = (): Charity[] => [
  {
    id: '1',
    name: 'جمعية الأمل للأعمال الخيرية',
    nameAr: 'جمعية الأمل للأعمال الخيرية',
    nameFr: 'Association Al-Amal pour les Œuvres Caritatives',
    type: 'charity',
    wilaya: 'سيدي بلعباس',
    phone: '+213555111222',
    ccpNumber: '1234567890',
    baridiMobNumber: '0555111222',
    address: 'شارع الاستقلال، سيدي بلعباس',
    location: {
      lat: 35.2,
      lng: -0.63,
    },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    description: 'جمعية خيرية تساعد الأسر المحتاجة',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'صندوق الزكاة',
    nameAr: 'صندوق الزكاة',
    nameFr: 'Fonds Zakat',
    type: 'zakat',
    wilaya: 'وهران',
    phone: '+213555333444',
    bankDetails: {
      bankName: 'BNA',
      accountNumber: '00123456789',
      accountHolder: 'صندوق الزكاة',
    },
    ccpNumber: '9876543210',
    address: 'حي السلام، وهران',
    location: {
      lat: 35.7,
      lng: -0.63,
    },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    description: 'صندوق الزكاة لمساعدة الفقراء والمحتاجين',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'جمعية الإحسان',
    nameAr: 'جمعية الإحسان',
    nameFr: 'Association Al-Ihsan',
    type: 'ngo',
    wilaya: 'الجزائر',
    phone: '+213555555666',
    baridiMobNumber: '0555555666',
    ccpNumber: '5555666777',
    address: 'باب الوادي، الجزائر العاصمة',
    location: {
      lat: 36.7,
      lng: 3.05,
    },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    description: 'منظمة غير حكومية للعمل الخيري',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ========== PHARMACY MANAGEMENT (for Donate via Pharmacy flow) ==========

export interface Pharmacy {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  wilaya: string;
  address: string;
  phone: string;
  location?: {
    lat: number;
    lng: number;
  };
  isVerified: boolean;
  verifiedAt?: string;
  createdAt: string;
}

const PHARMACIES_KEY = 'afyashare_pharmacies';

// Get all pharmacies
export const getPharmacies = (): Pharmacy[] => {
  const data = localStorage.getItem(PHARMACIES_KEY);
  if (!data) return getDefaultPharmacies();
  return JSON.parse(data);
};

// Get verified pharmacies only
export const getVerifiedPharmacies = (): Pharmacy[] => {
  return getPharmacies().filter((p) => p.isVerified);
};

// Search pharmacies by wilaya
export const searchPharmaciesByWilaya = (wilaya: string): Pharmacy[] => {
  const pharmacies = getVerifiedPharmacies();
  if (!wilaya || wilaya === 'all') return pharmacies;
  return pharmacies.filter((p) => p.wilaya === wilaya);
};

// Get pharmacy by ID
export const getPharmacyById = (id: string): Pharmacy | null => {
  const pharmacies = getPharmacies();
  return pharmacies.find((p) => p.id === id) || null;
};

// Default mock pharmacies for demo
const getDefaultPharmacies = (): Pharmacy[] => [
  {
    id: 'pharm-001',
    name: 'صيدلية الأمل',
    nameAr: 'صيدلية الأمل',
    nameFr: 'Pharmacie Al-Amal',
    wilaya: 'سيدي بلعباس',
    address: 'شارع الاستقلال، سيدي بلعباس',
    phone: '+213555111222',
    location: { lat: 35.2, lng: -0.63 },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'pharm-002',
    name: 'صيدلية النور',
    nameAr: 'صيدلية النور',
    nameFr: 'Pharmacie An-Nour',
    wilaya: 'سيدي بلعباس',
    address: 'حي المنظر الجميل، سيدي بلعباس',
    phone: '+213555222333',
    location: { lat: 35.21, lng: -0.64 },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'pharm-003',
    name: 'صيدلية الشفاء',
    nameAr: 'صيدلية الشفاء',
    nameFr: 'Pharmacie Ach-Chifa',
    wilaya: 'وهران',
    address: 'شارع الأمير عبد القادر، وهران',
    phone: '+213555333444',
    location: { lat: 35.7, lng: -0.63 },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'pharm-004',
    name: 'صيدلية السلام',
    nameAr: 'صيدلية السلام',
    nameFr: 'Pharmacie As-Salam',
    wilaya: 'الجزائر',
    address: 'باب الوادي، الجزائر العاصمة',
    phone: '+213555444555',
    location: { lat: 36.7, lng: 3.05 },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'pharm-005',
    name: 'صيدلية الرحمة',
    nameAr: 'صيدلية الرحمة',
    nameFr: 'Pharmacie Ar-Rahma',
    wilaya: 'قسنطينة',
    address: 'وسط المدينة، قسنطينة',
    phone: '+213555555666',
    location: { lat: 36.37, lng: 6.61 },
    isVerified: true,
    verifiedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];
