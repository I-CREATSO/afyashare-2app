// Drug Intelligence Database for AfyaShare
// Contains common Algerian medicines with active ingredients and safety info

export interface Drug {
  name: string;
  activeIngredient: string;
  form: 'tablet' | 'syrup' | 'injection' | 'cream' | 'drops';
  isPsychotropic: boolean;
}

// Comprehensive database of common Algerian medicines
export const drugDatabase: Drug[] = [
  // Paracetamol variants
  {
    name: 'دوليبران',
    activeIngredient: 'باراسيتامول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Doliprane',
    activeIngredient: 'باراسيتامول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'باراسيتامول',
    activeIngredient: 'باراسيتامول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Paracetamol SAIDAL',
    activeIngredient: 'باراسيتامول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Efferalgan',
    activeIngredient: 'باراسيتامول',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Amoxicillin variants
  {
    name: 'أموكسيسيلين',
    activeIngredient: 'أموكسيسيلين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Amoxicilline',
    activeIngredient: 'أموكسيسيلين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Augmentin',
    activeIngredient: 'أموكسيسيلين + حمض الكلافولانيك',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Clamoxyl',
    activeIngredient: 'أموكسيسيلين',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Ibuprofen variants
  {
    name: 'إيبوبروفين',
    activeIngredient: 'إيبوبروفين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Ibuprofene',
    activeIngredient: 'إيبوبروفين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Advil',
    activeIngredient: 'إيبوبروفين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Nurofen',
    activeIngredient: 'إيبوبروفين',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Omeprazole variants
  {
    name: 'أوميبرازول',
    activeIngredient: 'أوميبرازول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Omeprazole',
    activeIngredient: 'أوميبرازول',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Mopral',
    activeIngredient: 'أوميبرازول',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Antibiotics
  {
    name: 'Azithromycine',
    activeIngredient: 'أزيثروميسين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Ciprofloxacine',
    activeIngredient: 'سيبروفلوكساسين',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Antihistamines
  {
    name: 'Cetirizine',
    activeIngredient: 'سيتيريزين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Loratadine',
    activeIngredient: 'لوراتادين',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Syrups
  {
    name: 'Doliprane Sirop',
    activeIngredient: 'باراسيتامول',
    form: 'syrup',
    isPsychotropic: false,
  },
  {
    name: 'Toplexil',
    activeIngredient: 'أوكسوميمازين',
    form: 'syrup',
    isPsychotropic: false,
  },

  // Creams
  {
    name: 'Diprosone',
    activeIngredient: 'بيتاميثازون',
    form: 'cream',
    isPsychotropic: false,
  },
  {
    name: 'Fucidine',
    activeIngredient: 'حمض الفوسيديك',
    form: 'cream',
    isPsychotropic: false,
  },

  // Drops
  {
    name: 'Maxidex',
    activeIngredient: 'ديكساميثازون',
    form: 'drops',
    isPsychotropic: false,
  },

  // Psychotropic drugs (BLOCKED from donation)
  {
    name: 'Rivotril',
    activeIngredient: 'كلونازيبام',
    form: 'tablet',
    isPsychotropic: true,
  },
  {
    name: 'Lexomil',
    activeIngredient: 'بروماز يبام',
    form: 'tablet',
    isPsychotropic: true,
  },
  {
    name: 'Xanax',
    activeIngredient: 'ألبرازولام',
    form: 'tablet',
    isPsychotropic: true,
  },
  {
    name: 'Valium',
    activeIngredient: 'ديازيبام',
    form: 'tablet',
    isPsychotropic: true,
  },
  {
    name: 'Atarax',
    activeIngredient: 'هيدروكسيزين',
    form: 'tablet',
    isPsychotropic: true,
  },

  // Diabetes medications
  {
    name: 'Metformine',
    activeIngredient: 'ميتفورمين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Glucophage',
    activeIngredient: 'ميتفورمين',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Blood pressure
  {
    name: 'Amlodipine',
    activeIngredient: 'أملوديبين',
    form: 'tablet',
    isPsychotropic: false,
  },
  {
    name: 'Enalapril',
    activeIngredient: 'إنالابريل',
    form: 'tablet',
    isPsychotropic: false,
  },

  // Vitamins
  {
    name: 'Vitamine D',
    activeIngredient: 'فيتامين د',
    form: 'drops',
    isPsychotropic: false,
  },
  {
    name: 'Vitamine C',
    activeIngredient: 'فيتامين ج',
    form: 'tablet',
    isPsychotropic: false,
  },
];

// Find drug by name (exact or partial match)
export const findDrugByName = (name: string): Drug | undefined => {
  const searchTerm = name.toLowerCase().trim();
  return drugDatabase.find(
    (drug) =>
      drug.name.toLowerCase() === searchTerm ||
      drug.name.toLowerCase().includes(searchTerm)
  );
};

// Find generic alternatives (same active ingredient)
export const findGenericAlternatives = (activeIngredient: string): Drug[] => {
  return drugDatabase.filter(
    (drug) =>
      drug.activeIngredient.toLowerCase() === activeIngredient.toLowerCase()
  );
};

// Check if drug is psychotropic (blocked from donation)
export const isPsychotropicDrug = (name: string): boolean => {
  const drug = findDrugByName(name);
  return drug?.isPsychotropic || false;
};

// Get drug form
export const getDrugForm = (name: string): Drug['form'] | undefined => {
  const drug = findDrugByName(name);
  return drug?.form;
};

// Search for drugs and their alternatives
export const searchDrugsWithAlternatives = (
  searchTerm: string
): {
  exactMatch: Drug | undefined;
  alternatives: Drug[];
} => {
  const exactMatch = findDrugByName(searchTerm);
  const alternatives = exactMatch
    ? findGenericAlternatives(exactMatch.activeIngredient).filter(
      (drug) => drug.name !== exactMatch.name
    )
    : [];

  return { exactMatch, alternatives };
};
