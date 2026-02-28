// Drug Database with Safety Rules and Generic Mapping
// This database controls what can be donated and provides generic alternatives

export interface Drug {
  id: string;
  nameAr: string;
  nameFr: string;
  alternativeNames?: string[]; // Alternative spellings/names
  activeIngredient: string;
  activeIngredientAr: string;
  activeIngredientFr: string;
  form: 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  isPsychotropic: boolean; // If true, BLOCKS all donations
  allowUsed: boolean; // If false, blocks used condition
  category?: string;
}

// Psychotropic drugs that are ALWAYS blocked
const PSYCHOTROPIC_DRUGS = [
  'ريفوتريل', 'Rivotril', 'Clonazepam',
  'زاناكس', 'Xanax', 'Alprazolam',
  'فاليوم', 'Valium', 'Diazepam',
  'أتيفان', 'Ativan', 'Lorazepam',
  'ليكسوتانيل', 'Lexotanil', 'Bromazepam',
  'تيمازيبام', 'Temazepam',
  'ترامادول', 'Tramadol',
  'كودايين', 'Codeine',
];

// Comprehensive drug database
export const DRUG_DATABASE: Drug[] = [
  // Pain Relief
  {
    id: 'drug-001',
    nameAr: 'دوليبران',
    nameFr: 'Doliprane',
    alternativeNames: ['باراسيتامول', 'Paracetamol'],
    activeIngredient: 'Paracetamol',
    activeIngredientAr: 'باراسيتامول',
    activeIngredientFr: 'Paracétamol',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'pain-relief',
  },
  {
    id: 'drug-002',
    nameAr: 'إيبوبروفين',
    nameFr: 'Ibuprofene',
    alternativeNames: ['نوروفين', 'Nurofen', 'Advil'],
    activeIngredient: 'Ibuprofen',
    activeIngredientAr: 'إيبوبروفين',
    activeIngredientFr: 'Ibuprofène',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'pain-relief',
  },
  {
    id: 'drug-003',
    nameAr: 'أسبرين',
    nameFr: 'Aspirine',
    alternativeNames: ['أسبيجيك', 'Aspegic'],
    activeIngredient: 'Aspirin',
    activeIngredientAr: 'حمض أسيتيل الساليسيليك',
    activeIngredientFr: 'Acide acétylsalicylique',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'pain-relief',
  },

  // Antibiotics
  {
    id: 'drug-004',
    nameAr: 'أموكسيسيلين',
    nameFr: 'Amoxicilline',
    alternativeNames: ['أموكسيل', 'Amoxil', 'Clamoxyl'],
    activeIngredient: 'Amoxicillin',
    activeIngredientAr: 'أموكسيسيلين',
    activeIngredientFr: 'Amoxicilline',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'antibiotic',
  },
  {
    id: 'drug-005',
    nameAr: 'أزيثروميسين',
    nameFr: 'Azithromycine',
    alternativeNames: ['زيثروماكس', 'Zithromax'],
    activeIngredient: 'Azithromycin',
    activeIngredientAr: 'أزيثروميسين',
    activeIngredientFr: 'Azithromycine',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'antibiotic',
  },

  // Digestive
  {
    id: 'drug-006',
    nameAr: 'أوميبرازول',
    nameFr: 'Omeprazole',
    alternativeNames: ['موبرال', 'Mopral', 'Losec'],
    activeIngredient: 'Omeprazole',
    activeIngredientAr: 'أوميبرازول',
    activeIngredientFr: 'Oméprazole',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'digestive',
  },
  {
    id: 'drug-007',
    nameAr: 'سميكتا',
    nameFr: 'Smecta',
    activeIngredient: 'Diosmectite',
    activeIngredientAr: 'ديوسمكتيت',
    activeIngredientFr: 'Diosmectite',
    form: 'syrup',
    isPsychotropic: false,
    allowUsed: false, // Syrup - no used allowed
    category: 'digestive',
  },

  // Allergy
  {
    id: 'drug-008',
    nameAr: 'سيتيريزين',
    nameFr: 'Cetirizine',
    alternativeNames: ['زيرتك', 'Zyrtec'],
    activeIngredient: 'Cetirizine',
    activeIngredientAr: 'سيتيريزين',
    activeIngredientFr: 'Cétirizine',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'allergy',
  },
  {
    id: 'drug-009',
    nameAr: 'لوراتادين',
    nameFr: 'Loratadine',
    alternativeNames: ['كلاريتين', 'Claritine'],
    activeIngredient: 'Loratadine',
    activeIngredientAr: 'لوراتادين',
    activeIngredientFr: 'Loratadine',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'allergy',
  },

  // Diabetes
  {
    id: 'drug-010',
    nameAr: 'ميتفورمين',
    nameFr: 'Metformine',
    alternativeNames: ['جلوكوفاج', 'Glucophage'],
    activeIngredient: 'Metformin',
    activeIngredientAr: 'ميتفورمين',
    activeIngredientFr: 'Metformine',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'diabetes',
  },

  // Blood Pressure
  {
    id: 'drug-011',
    nameAr: 'أملوديبين',
    nameFr: 'Amlodipine',
    alternativeNames: ['نورفاسك', 'Norvasc'],
    activeIngredient: 'Amlodipine',
    activeIngredientAr: 'أملوديبين',
    activeIngredientFr: 'Amlodipine',
    form: 'tablet',
    isPsychotropic: false,
    allowUsed: true,
    category: 'cardiovascular',
  },

  // Vitamins
  {
    id: 'drug-012',
    nameAr: 'فيتامين د',
    nameFr: 'Vitamine D',
    alternativeNames: ['فيديكول', 'Videcol', 'Sterogyl'],
    activeIngredient: 'Vitamin D',
    activeIngredientAr: 'فيتامين د',
    activeIngredientFr: 'Vitamine D',
    form: 'drops',
    isPsychotropic: false,
    allowUsed: false, // Drops - no used allowed
    category: 'vitamin',
  },

  // PSYCHOTROPIC - BLOCKED
  {
    id: 'drug-999',
    nameAr: 'ريفوتريل',
    nameFr: 'Rivotril',
    alternativeNames: ['كلونازيبام', 'Clonazepam'],
    activeIngredient: 'Clonazepam',
    activeIngredientAr: 'كلونازيبام',
    activeIngredientFr: 'Clonazépam',
    form: 'tablet',
    isPsychotropic: true, // BLOCKED
    allowUsed: false,
    category: 'psychotropic',
  },
];

// Search drug by name (Arabic or French) with typo tolerance
export const searchDrug = (name: string): Drug | null => {
  const searchTerm = name.toLowerCase().trim();

  // Try exact match first
  const exactMatch = DRUG_DATABASE.find((drug) => {
    const nameMatch =
      drug.nameAr.toLowerCase().includes(searchTerm) ||
      drug.nameFr.toLowerCase().includes(searchTerm) ||
      drug.activeIngredient.toLowerCase().includes(searchTerm) ||
      drug.activeIngredientAr.toLowerCase().includes(searchTerm);

    const alternativeMatch = drug.alternativeNames?.some((alt) =>
      alt.toLowerCase().includes(searchTerm)
    );

    return nameMatch || alternativeMatch;
  });

  if (exactMatch) return exactMatch;

  // Try fuzzy match with searchUtils
  const { normalizeText, calculateSimilarity } = require('./searchUtils');
  const normalizedSearch = normalizeText(searchTerm);

  let bestMatch: Drug | null = null;
  let bestSimilarity = 0;

  for (const drug of DRUG_DATABASE) {
    const similarities = [
      calculateSimilarity(normalizedSearch, normalizeText(drug.nameAr)),
      calculateSimilarity(normalizedSearch, normalizeText(drug.nameFr)),
      calculateSimilarity(normalizedSearch, normalizeText(drug.activeIngredient)),
      ...(drug.alternativeNames?.map(alt =>
        calculateSimilarity(normalizedSearch, normalizeText(alt))
      ) || [])
    ];

    const maxSimilarity = Math.max(...similarities);

    if (maxSimilarity > bestSimilarity && maxSimilarity >= 0.7) {
      bestSimilarity = maxSimilarity;
      bestMatch = drug;
    }
  }

  return bestMatch;
};

// Get generic alternatives (same active ingredient)
export const getGenericAlternatives = (activeIngredient: string): Drug[] => {
  return DRUG_DATABASE.filter(
    (drug) =>
      drug.activeIngredient.toLowerCase() === activeIngredient.toLowerCase() &&
      !drug.isPsychotropic
  );
};

/**
 * Get generic alternatives by medicine name
 * Searches for the drug first, then finds alternatives
 */
export const getGenericAlternativesByName = (medicineName: string): Drug[] => {
  const drug = searchDrug(medicineName);
  if (!drug || drug.isPsychotropic) return [];

  return getGenericAlternatives(drug.activeIngredient);
};

// Validate if drug can be donated
export interface ValidationResult {
  allowed: boolean;
  reason?: string;
  reasonAr?: string;
  severity: 'error' | 'warning' | 'info';
}

export const validateDonation = (
  drugName: string,
  condition: 'new' | 'used',
  medicineType: 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops',
  expiryMonth?: number,
  expiryYear?: number
): ValidationResult => {
  // Check if psychotropic
  const isPsycho = PSYCHOTROPIC_DRUGS.some((psycho) =>
    drugName.toLowerCase().includes(psycho.toLowerCase())
  );

  if (isPsycho) {
    return {
      allowed: false,
      reason: 'Psychotropic drugs cannot be donated for safety reasons',
      reasonAr: 'لأسباب تتعلق بالسلامة، لا يمكن التبرع بالأدوية النفسية',
      severity: 'error',
    };
  }

  // CRITICAL: Safe used medicine validation
  // Only tablet, capsule, and sachet allowed when used
  if (condition === 'used' && !['tablet', 'capsule', 'sachet'].includes(medicineType)) {
    return {
      allowed: false,
      reason: 'Used medicines can only be donated if they are tablets, capsules, or sealed sachets in original packaging',
      reasonAr: 'لأسباب تتعلق بالسلامة، الأدوية المستعملة يجب أن تكون أقراص أو كبسولات أو أكياس مختومة في عبواتها الأصلية فقط',
      severity: 'error',
    };
  }

  // Check expiry date
  if (expiryMonth && expiryYear) {
    const now = new Date();
    const expiry = new Date(expiryYear, expiryMonth - 1);

    if (expiry < now) {
      return {
        allowed: false,
        reason: 'Expired medicines cannot be donated',
        reasonAr: 'لا يمكن التبرع بالأدوية منتهية الصلاحية',
        severity: 'error',
      };
    }

    // Warn if expiring soon (within 3 months)
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);

    if (expiry < threeMonthsFromNow) {
      return {
        allowed: true,
        reason: 'Medicine expires soon - please mention this when donating',
        reasonAr: 'الدواء قريب من انتهاء الصلاحية - يرجى ذكر ذلك عند التبرع',
        severity: 'warning',
      };
    }
  }

  return {
    allowed: true,
    severity: 'info',
  };
};

// Check if drug is psychotropic
export const isPsychotropicDrug = (drugName: string): boolean => {
  return PSYCHOTROPIC_DRUGS.some((psycho) =>
    drugName.toLowerCase().includes(psycho.toLowerCase())
  );
};
