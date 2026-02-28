/**
 * Safety Validator for Medicine Donations
 * 
 * Implements strict safety rules for medicine donations:
 * - Psychotropic drugs: ALWAYS blocked
 * - Used medicines: Only tablets, capsules, sealed sachets allowed
 * - Expired medicines: ALWAYS blocked
 * - Expiring soon: Warning only
 */

export interface SafetyValidation {
  isAllowed: boolean;
  reason: string;
  reasonAr: string;
  severity: 'error' | 'warning' | 'info';
  suggestions?: string[];
  suggestionsAr?: string[];
}

export type MedicineCondition = 'new' | 'used';
export type MedicineType = 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';

// Comprehensive list of psychotropic and controlled substances
const PSYCHOTROPIC_DRUGS = [
  // Benzodiazepines
  'ريفوتريل', 'rivotril', 'clonazepam', 'كلونازيبام',
  'زاناكس', 'xanax', 'alprazolam', 'ألبرازولام',
  'فاليوم', 'valium', 'diazepam', 'ديازيبام',
  'أتيفان', 'ativan', 'lorazepam', 'لورازيبام',
  'ليكسوتانيل', 'lexotanil', 'bromazepam', 'بروماز يبام',
  'تيمازيبام', 'temazepam',
  'نورديازيبام', 'nordazepam',

  // Opioids
  'ترامادول', 'tramadol', 'topalgic', 'contramal',
  'كودايين', 'codeine', 'كودين',
  'مورفين', 'morphine',
  'فنتانيل', 'fentanyl',

  // Antipsychotics
  'ريسبيريدون', 'risperidone',
  'أولانزابين', 'olanzapine',
  'كويتيابين', 'quetiapine',

  // Antidepressants (some controlled)
  'فلوكسيتين', 'fluoxetine', 'prozac', 'بروزاك',
  'سيرترالين', 'sertraline', 'zoloft',

  // Stimulants
  'ريتالين', 'ritalin', 'methylphenidate',
  'أديرال', 'adderall',

  // Anticonvulsants (some controlled)
  'ليريكا', 'lyrica', 'pregabalin', 'بريجابالين', 'prabalin', 'pregalin',
  'غابابنتين', 'gabapentin', 'neurontin',

  // Sedatives
  'زولبيديم', 'zolpidem', 'stilnox',
  'زوبيكلون', 'zopiclone',
];

/**
 * Check if a medicine name contains psychotropic substances
 */
export const isPsychotropicDrug = (medicineName: string): boolean => {
  if (!medicineName) return false;

  const normalized = medicineName.toLowerCase().trim();

  return PSYCHOTROPIC_DRUGS.some(psycho =>
    normalized.includes(psycho.toLowerCase())
  );
};

/**
 * Validate if a used medicine type is safe for donation
 * Only tablets, capsules, and sealed sachets are allowed
 */
export const isUsedMedicineSafe = (medicineType: MedicineType): boolean => {
  const safeTypes: MedicineType[] = ['tablet', 'capsule', 'sachet'];
  return safeTypes.includes(medicineType);
};

/**
 * Check if medicine is expired
 */
export const isMedicineExpired = (expiryMonth?: number, expiryYear?: number): boolean => {
  if (!expiryMonth || !expiryYear) return false;

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  if (expiryYear < currentYear) return true;
  if (expiryYear === currentYear && expiryMonth < currentMonth) return true;

  return false;
};

/**
 * Check if medicine is expiring soon (within 3 months)
 */
export const isMedicineExpiringSoon = (expiryMonth?: number, expiryYear?: number): boolean => {
  if (!expiryMonth || !expiryYear) return false;

  const now = new Date();
  const threeMonthsFromNow = new Date();
  threeMonthsFromNow.setMonth(now.getMonth() + 3);

  const expiry = new Date(expiryYear, expiryMonth - 1);

  return expiry <= threeMonthsFromNow && expiry >= now;
};

/**
 * Main validation function for medicine donations
 * Implements all safety rules
 */
export const validateMedicineDonation = (
  medicineName: string,
  condition: MedicineCondition,
  medicineType: MedicineType,
  expiryMonth?: number,
  expiryYear?: number
): SafetyValidation => {

  // Rule 1: Check for psychotropic drugs (ALWAYS BLOCKED)
  if (isPsychotropicDrug(medicineName)) {
    return {
      isAllowed: false,
      reason: 'Les substances psychotropes et contrôlées ne peuvent pas être données pour des raisons de sécurité et de légalité.',
      reasonAr: 'لأسباب قانونية وتتعلق بالسلامة، لا يمكن التبرع بالأدوية النفسية والمواد المراقبة.',
      severity: 'error',
      suggestions: [
        'Please consult your pharmacist for proper disposal',
        'Return the medicine to a licensed pharmacy'
      ],
      suggestionsAr: [
        'يرجى استشارة الصيدلي للتخلص الآمن من الدواء',
        'أعد الدواء إلى صيدلية مرخصة'
      ]
    };
  }

  // Rule 2: Check expiry date (EXPIRED = BLOCKED)
  if (isMedicineExpired(expiryMonth, expiryYear)) {
    return {
      isAllowed: false,
      reason: 'Les médicaments expirés ne peuvent pas être donnés pour des raisons de sécurité.',
      reasonAr: 'لأسباب تتعلق بالسلامة، لا يمكن التبرع بالأدوية منتهية الصلاحية.',
      severity: 'error',
      suggestions: [
        'Please dispose of expired medicines safely',
        'Return to a pharmacy for proper disposal'
      ],
      suggestionsAr: [
        'يرجى التخلص من الأدوية منتهية الصلاحية بشكل آمن',
        'أعدها إلى الصيدلية للتخلص الآمن'
      ]
    };
  }

  // Rule 3: Check if used medicine type is safe
  if (condition === 'used' && !isUsedMedicineSafe(medicineType)) {
    const unsafeTypeNames = {
      syrup: { fr: 'sirops', ar: 'الشراب' },
      injection: { fr: 'injections', ar: 'الحقن' },
      cream: { fr: 'pommades', ar: 'المراهم' },
      drops: { fr: 'gouttes', ar: 'القطرات' }
    };

    const typeName = unsafeTypeNames[medicineType as keyof typeof unsafeTypeNames];

    return {
      isAllowed: false,
      reason: `Pour des raisons de sécurité, les ${typeName?.fr || 'médicaments de ce type'} entamés ne peuvent pas être donnés. Seuls les comprimés, gélules ou sachets scellés sont acceptés.`,
      reasonAr: `لأسباب تتعلق بالسلامة، لا يمكن التبرع بـ${typeName?.ar || 'هذا النوع من الأدوية'} المستعملة. يُقبل فقط الأقراص أو الكبسولات أو الأكياس المختومة في عبواتها الأصلية.`,
      severity: 'error',
      suggestions: [
        'Consider donating only if the medicine is new and unopened',
        'You can deliver this medicine to a partnered pharmacy for safe disposal'
      ],
      suggestionsAr: [
        'يمكنك التبرع فقط إذا كان الدواء جديداً ولم يُفتح',
        'يمكنك تسليم هذا الدواء إلى صيدلية شريكة للتخلص الآمن'
      ]
    };
  }

  // Rule 4: Warning for expiring soon (WARNING ONLY)
  if (isMedicineExpiringSoon(expiryMonth, expiryYear)) {
    return {
      isAllowed: true,
      reason: 'Ce médicament expire dans moins de 3 mois. Veuillez le préciser clairement.',
      reasonAr: 'هذا الدواء سينتهي خلال 3 أشهر. يرجى ذكر ذلك بوضوح عند التبرع.',
      severity: 'warning',
      suggestions: [
        'Clearly state the expiry date in your donation post',
        'Prioritize donating to someone who needs it urgently'
      ],
      suggestionsAr: [
        'اذكر تاريخ انتهاء الصلاحية بوضوح في منشور التبرع',
        'أعط الأولوية للتبرع لمن يحتاجه بشكل عاجل'
      ]
    };
  }

  // Rule 5: Additional check for used medicines (INFO)
  if (condition === 'used') {
    return {
      isAllowed: true,
      reason: 'Veuillez vous assurer que le médicament est dans son emballage d\'origine.',
      reasonAr: 'يرجى التأكد من أن الدواء في عبوته الأصلية ولم يُفتح.',
      severity: 'info',
      suggestions: [
        'Verify the packaging is intact and sealed',
        'Include clear photos showing the packaging condition'
      ],
      suggestionsAr: [
        'تحقق من أن العبوة سليمة ومختومة',
        'أضف صوراً واضحة تُظهر حالة العبوة'
      ]
    };
  }

  // All checks passed
  return {
    isAllowed: true,
    reason: 'Le médicament est sûr pour le don.',
    reasonAr: 'الدواء آمن للتبرع.',
    severity: 'info'
  };
};

/**
 * Get user-friendly message for validation result
 */
export const getValidationMessage = (
  validation: SafetyValidation,
  language: 'ar' | 'fr'
): string => {
  return language === 'ar' ? validation.reasonAr : validation.reason;
};

/**
 * Get suggestions for validation result
 */
export const getValidationSuggestions = (
  validation: SafetyValidation,
  language: 'ar' | 'fr'
): string[] => {
  if (language === 'ar') {
    return validation.suggestionsAr || [];
  }
  return validation.suggestions || [];
};

/**
 * Quick validation check (returns boolean only)
 */
export const isValidDonation = (
  medicineName: string,
  condition: MedicineCondition,
  medicineType: MedicineType,
  expiryMonth?: number,
  expiryYear?: number
): boolean => {
  const validation = validateMedicineDonation(
    medicineName,
    condition,
    medicineType,
    expiryMonth,
    expiryYear
  );

  return validation.isAllowed && validation.severity !== 'error';
};
