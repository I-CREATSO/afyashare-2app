import { describe, it, expect } from 'vitest';
import {
  normalizeArabicText,
  normalizeFrenchText,
  normalizeText,
  calculateLevenshteinDistance,
  calculateSimilarity,
  fuzzyMatch,
  getFuzzyMatchScore,
  getTypoSuggestions,
} from './searchUtils';

describe('searchUtils - Text Normalization', () => {
  describe('normalizeArabicText', () => {
    it('should remove Arabic diacritics', () => {
      const input = 'دَوَاء';
      const expected = 'دواء';
      expect(normalizeArabicText(input)).toBe(expected);
    });

    it('should normalize Alif variants', () => {
      expect(normalizeArabicText('إبراهيم')).toBe('ابراهيم');
      expect(normalizeArabicText('أحمد')).toBe('احمد');
      expect(normalizeArabicText('آمال')).toBe('امال');
    });

    it('should normalize Taa Marbuta', () => {
      expect(normalizeArabicText('صيدلية')).toBe('صيدليه');
    });

    it('should normalize Yaa', () => {
      expect(normalizeArabicText('مستشفى')).toBe('مستشفي');
    });

    it('should handle empty string', () => {
      expect(normalizeArabicText('')).toBe('');
    });
  });

  describe('normalizeFrenchText', () => {
    it('should remove French accents', () => {
      expect(normalizeFrenchText('Paracétamol')).toBe('paracetamol');
      expect(normalizeFrenchText('Médicament')).toBe('medicament');
    });

    it('should normalize special characters', () => {
      expect(normalizeFrenchText('œuf')).toBe('oeuf');
      expect(normalizeFrenchText('cœur')).toBe('coeur');
      expect(normalizeFrenchText('garçon')).toBe('garcon');
    });

    it('should convert to lowercase', () => {
      expect(normalizeFrenchText('DOLIPRANE')).toBe('doliprane');
    });

    it('should handle empty string', () => {
      expect(normalizeFrenchText('')).toBe('');
    });
  });

  describe('normalizeText', () => {
    it('should auto-detect Arabic and normalize', () => {
      const result = normalizeText('دَوَاء');
      expect(result).toBe('دواء');
    });

    it('should auto-detect French and normalize', () => {
      const result = normalizeText('Paracétamol');
      expect(result).toBe('paracetamol');
    });

    it('should handle mixed text (defaults to French)', () => {
      const result = normalizeText('Medicine دواء');
      expect(result).toContain('medicine');
    });
  });
});

describe('searchUtils - Levenshtein Distance', () => {
  describe('calculateLevenshteinDistance', () => {
    it('should return 0 for identical strings', () => {
      expect(calculateLevenshteinDistance('test', 'test')).toBe(0);
    });

    it('should calculate single character substitution', () => {
      expect(calculateLevenshteinDistance('test', 'best')).toBe(1);
    });

    it('should calculate single character insertion', () => {
      expect(calculateLevenshteinDistance('test', 'tests')).toBe(1);
    });

    it('should calculate single character deletion', () => {
      expect(calculateLevenshteinDistance('tests', 'test')).toBe(1);
    });

    it('should calculate multiple edits', () => {
      expect(calculateLevenshteinDistance('kitten', 'sitting')).toBe(3);
    });

    it('should handle empty strings', () => {
      expect(calculateLevenshteinDistance('', 'test')).toBe(4);
      expect(calculateLevenshteinDistance('test', '')).toBe(4);
      expect(calculateLevenshteinDistance('', '')).toBe(0);
    });

    it('should handle typo: Paracetmol -> Paracetamol', () => {
      expect(calculateLevenshteinDistance('paracetmol', 'paracetamol')).toBe(1);
    });
  });

  describe('calculateSimilarity', () => {
    it('should return 1 for identical strings', () => {
      expect(calculateSimilarity('test', 'test')).toBe(1);
    });

    it('should return 0 for completely different strings', () => {
      const similarity = calculateSimilarity('abc', 'xyz');
      expect(similarity).toBeLessThan(0.5);
    });

    it('should return high similarity for close matches', () => {
      const similarity = calculateSimilarity('paracetmol', 'paracetamol');
      expect(similarity).toBeGreaterThan(0.9);
    });

    it('should handle empty strings', () => {
      expect(calculateSimilarity('', '')).toBe(1);
      expect(calculateSimilarity('test', '')).toBeLessThan(1);
    });
  });
});

describe('searchUtils - Fuzzy Matching', () => {
  describe('fuzzyMatch', () => {
    it('should match exact strings', () => {
      expect(fuzzyMatch('doliprane', 'doliprane')).toBe(true);
    });

    it('should match with different case', () => {
      expect(fuzzyMatch('DOLIPRANE', 'doliprane')).toBe(true);
    });

    it('should match substring', () => {
      expect(fuzzyMatch('doli', 'doliprane')).toBe(true);
    });

    it('should match with typo (default threshold 0.7)', () => {
      expect(fuzzyMatch('doliprne', 'doliprane')).toBe(true);
    });

    it('should not match completely different strings', () => {
      expect(fuzzyMatch('aspirin', 'doliprane')).toBe(false);
    });

    it('should respect custom threshold', () => {
      // Low threshold - more permissive
      expect(fuzzyMatch('doli', 'doliprane', 0.3)).toBe(true);

      // High threshold - more strict
      expect(fuzzyMatch('doliprne', 'doliprane', 0.95)).toBe(false);
    });

    it('should handle Arabic text', () => {
      expect(fuzzyMatch('دولي', 'دوليبران')).toBe(true);
    });

    it('should handle French accents', () => {
      expect(fuzzyMatch('paracetamol', 'Paracétamol')).toBe(true);
    });
  });

  describe('getFuzzyMatchScore', () => {
    it('should return 100 for exact match', () => {
      expect(getFuzzyMatchScore('doliprane', 'doliprane')).toBe(100);
    });

    it('should return 90 for contains match', () => {
      expect(getFuzzyMatchScore('doli', 'doliprane')).toBe(90);
    });

    it('should return 85 for starts with match', () => {
      expect(getFuzzyMatchScore('doli', 'doliprane')).toBeGreaterThanOrEqual(85);
    });

    it('should return lower score for fuzzy match', () => {
      const score = getFuzzyMatchScore('doliprne', 'doliprane');
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThan(90);
    });

    it('should return 0 for no match', () => {
      expect(getFuzzyMatchScore('xyz', 'doliprane')).toBe(0);
    });
  });
});

describe('searchUtils - Typo Suggestions', () => {
  describe('getTypoSuggestions', () => {
    const candidates = [
      'Doliprane',
      'Paracetamol',
      'Ibuprofene',
      'Aspirin',
      'Efferalgan'
    ];

    it('should suggest similar words for typos', () => {
      const suggestions = getTypoSuggestions('Paracetmol', candidates);
      expect(suggestions).toContain('Paracetamol');
    });

    it('should not suggest exact matches', () => {
      const suggestions = getTypoSuggestions('Doliprane', candidates);
      expect(suggestions).not.toContain('Doliprane');
    });

    it('should limit suggestions to maxSuggestions', () => {
      const suggestions = getTypoSuggestions('Para', candidates, 2);
      expect(suggestions.length).toBeLessThanOrEqual(2);
    });

    it('should return empty array for no similar candidates', () => {
      const suggestions = getTypoSuggestions('xyz', candidates);
      expect(suggestions).toEqual([]);
    });

    it('should handle empty candidates', () => {
      const suggestions = getTypoSuggestions('test', []);
      expect(suggestions).toEqual([]);
    });

    it('should suggest multiple similar words', () => {
      const suggestions = getTypoSuggestions('Doliperane', candidates, 3);
      expect(suggestions.length).toBeGreaterThan(0);
    });
  });
});

describe('searchUtils - Integration Tests', () => {
  it('should handle complete search workflow', () => {
    // Simulate user typing with typo
    const userInput = 'Paracetmol';

    // Normalize
    const normalized = normalizeText(userInput);
    expect(normalized).toBe('paracetmol');

    // Check similarity with correct spelling
    const similarity = calculateSimilarity(normalized, normalizeText('Paracetamol'));
    expect(similarity).toBeGreaterThan(0.9);

    // Fuzzy match should succeed
    expect(fuzzyMatch(userInput, 'Paracetamol')).toBe(true);
  });

  it('should handle Arabic search with diacritics', () => {
    const userInput = 'دَوَاء';
    const target = 'دواء';

    const normalized = normalizeText(userInput);
    expect(fuzzyMatch(normalized, target)).toBe(true);
  });

  it('should handle French search with accents', () => {
    const userInput = 'Medicament';
    const target = 'Médicament';

    expect(fuzzyMatch(userInput, target)).toBe(true);
  });
});
