import { describe, it, expect } from 'vitest';
import {
  isPsychotropicDrug,
  isUsedMedicineSafe,
  isMedicineExpired,
  isMedicineExpiringSoon,
  validateMedicineDonation,
  getValidationMessage,
  getValidationSuggestions,
  isValidDonation,
} from './safetyValidator';

describe('safetyValidator - Psychotropic Drug Detection', () => {
  describe('isPsychotropicDrug', () => {
    it('should detect Rivotril (French)', () => {
      expect(isPsychotropicDrug('Rivotril')).toBe(true);
      expect(isPsychotropicDrug('RIVOTRIL')).toBe(true);
      expect(isPsychotropicDrug('rivotril')).toBe(true);
    });

    it('should detect Rivotril (Arabic)', () => {
      expect(isPsychotropicDrug('ريفوتريل')).toBe(true);
    });

    it('should detect Xanax', () => {
      expect(isPsychotropicDrug('Xanax')).toBe(true);
      expect(isPsychotropicDrug('زاناكس')).toBe(true);
    });

    it('should detect Tramadol', () => {
      expect(isPsychotropicDrug('Tramadol')).toBe(true);
      expect(isPsychotropicDrug('ترامادول')).toBe(true);
    });

    it('should detect Lyrica', () => {
      expect(isPsychotropicDrug('Lyrica')).toBe(true);
      expect(isPsychotropicDrug('ليريكا')).toBe(true);
    });

    it('should not detect non-psychotropic drugs', () => {
      expect(isPsychotropicDrug('Doliprane')).toBe(false);
      expect(isPsychotropicDrug('Paracetamol')).toBe(false);
      expect(isPsychotropicDrug('Aspirin')).toBe(false);
    });

    it('should handle empty string', () => {
      expect(isPsychotropicDrug('')).toBe(false);
    });

    it('should detect psychotropic in compound names', () => {
      expect(isPsychotropicDrug('Tramadol 50mg')).toBe(true);
      expect(isPsychotropicDrug('Generic Xanax')).toBe(true);
    });
  });
});

describe('safetyValidator - Used Medicine Safety', () => {
  describe('isUsedMedicineSafe', () => {
    it('should allow tablets', () => {
      expect(isUsedMedicineSafe('tablet')).toBe(true);
    });

    it('should allow capsules', () => {
      expect(isUsedMedicineSafe('capsule')).toBe(true);
    });

    it('should allow sachets', () => {
      expect(isUsedMedicineSafe('sachet')).toBe(true);
    });

    it('should not allow syrups', () => {
      expect(isUsedMedicineSafe('syrup')).toBe(false);
    });

    it('should not allow injections', () => {
      expect(isUsedMedicineSafe('injection')).toBe(false);
    });

    it('should not allow creams', () => {
      expect(isUsedMedicineSafe('cream')).toBe(false);
    });

    it('should not allow drops', () => {
      expect(isUsedMedicineSafe('drops')).toBe(false);
    });
  });
});

describe('safetyValidator - Expiry Date Validation', () => {
  describe('isMedicineExpired', () => {
    it('should detect expired medicine (past date)', () => {
      expect(isMedicineExpired(1, 2020)).toBe(true);
    });

    it('should not detect future date as expired', () => {
      const futureYear = new Date().getFullYear() + 2;
      expect(isMedicineExpired(12, futureYear)).toBe(false);
    });

    it('should handle current month/year correctly', () => {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();

      // Current month should not be expired
      expect(isMedicineExpired(currentMonth, currentYear)).toBe(false);
    });

    it('should return false for missing expiry data', () => {
      expect(isMedicineExpired(undefined, undefined)).toBe(false);
      expect(isMedicineExpired(1, undefined)).toBe(false);
      expect(isMedicineExpired(undefined, 2025)).toBe(false);
    });
  });

  describe('isMedicineExpiringSoon', () => {
    it('should detect medicine expiring within 3 months', () => {
      const now = new Date();
      const twoMonthsFromNow = new Date();
      twoMonthsFromNow.setMonth(now.getMonth() + 2);

      expect(isMedicineExpiringSoon(
        twoMonthsFromNow.getMonth() + 1,
        twoMonthsFromNow.getFullYear()
      )).toBe(true);
    });

    it('should not detect medicine expiring after 3 months', () => {
      const now = new Date();
      const fourMonthsFromNow = new Date();
      fourMonthsFromNow.setMonth(now.getMonth() + 4);

      expect(isMedicineExpiringSoon(
        fourMonthsFromNow.getMonth() + 1,
        fourMonthsFromNow.getFullYear()
      )).toBe(false);
    });

    it('should not detect already expired medicine', () => {
      expect(isMedicineExpiringSoon(1, 2020)).toBe(false);
    });

    it('should return false for missing expiry data', () => {
      expect(isMedicineExpiringSoon(undefined, undefined)).toBe(false);
    });
  });
});

describe('safetyValidator - Complete Validation', () => {
  describe('validateMedicineDonation', () => {
    it('should block psychotropic drugs', () => {
      const result = validateMedicineDonation('Rivotril', 'new', 'tablet');

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('psychotropes');
      expect(result.reasonAr).toContain('النفسية');
    });

    it('should block expired medicines', () => {
      const result = validateMedicineDonation('Doliprane', 'new', 'tablet', 1, 2020);

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('expirés');
      expect(result.reasonAr).toContain('منتهية الصلاحية');
    });

    it('should block used syrups', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Doliprane', 'used', 'syrup', 12, futureYear);

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('sirops');
      expect(result.suggestions).toBeDefined();
      expect(result.suggestions!.length).toBeGreaterThan(0);
    });

    it('should block used injections', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Medicine', 'used', 'injection', 12, futureYear);

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('injections');
    });

    it('should block used creams', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Medicine', 'used', 'cream', 12, futureYear);

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('pommades');
    });

    it('should block used drops', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Medicine', 'used', 'drops', 12, futureYear);

      expect(result.isAllowed).toBe(false);
      expect(result.severity).toBe('error');
      expect(result.reason).toContain('gouttes');
    });

    it('should allow used tablets with info message', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Doliprane', 'used', 'tablet', 12, futureYear);

      expect(result.isAllowed).toBe(true);
      expect(result.severity).toBe('info');
      expect(result.reason).toContain('emballage');
      expect(result.suggestions).toBeDefined();
    });

    it('should allow used capsules with info message', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Medicine', 'used', 'capsule', 12, futureYear);

      expect(result.isAllowed).toBe(true);
      expect(result.severity).toBe('info');
    });

    it('should allow used sachets with info message', () => {
      const futureYear = new Date().getFullYear() + 1;
      const result = validateMedicineDonation('Medicine', 'used', 'sachet', 12, futureYear);

      expect(result.isAllowed).toBe(true);
      expect(result.severity).toBe('info');
    });

    it('should warn for expiring soon medicines', () => {
      const now = new Date();
      const twoMonthsFromNow = new Date();
      twoMonthsFromNow.setMonth(now.getMonth() + 2);

      const result = validateMedicineDonation(
        'Doliprane',
        'new',
        'tablet',
        twoMonthsFromNow.getMonth() + 1,
        twoMonthsFromNow.getFullYear()
      );

      expect(result.isAllowed).toBe(true);
      expect(result.severity).toBe('warning');
      expect(result.reason).toContain('3 mois');
    });

    it('should allow new medicines with valid expiry', () => {
      const futureYear = new Date().getFullYear() + 2;
      const result = validateMedicineDonation('Doliprane', 'new', 'tablet', 12, futureYear);

      expect(result.isAllowed).toBe(true);
      expect(result.severity).toBe('info');
    });
  });

  describe('getValidationMessage', () => {
    it('should return French message for French language', () => {
      const validation = validateMedicineDonation('Rivotril', 'new', 'tablet');
      const message = getValidationMessage(validation, 'fr');

      expect(message).toBe(validation.reason);
      expect(message).toContain('psychotropes');
    });

    it('should return Arabic message for Arabic language', () => {
      const validation = validateMedicineDonation('Rivotril', 'new', 'tablet');
      const message = getValidationMessage(validation, 'ar');

      expect(message).toBe(validation.reasonAr);
      expect(message).toContain('النفسية');
    });
  });

  describe('getValidationSuggestions', () => {
    it('should return French suggestions for French language', () => {
      const validation = validateMedicineDonation('Medicine', 'used', 'syrup', 12, 2030);
      const suggestions = getValidationSuggestions(validation, 'fr');

      expect(suggestions).toBe(validation.suggestions);
      expect(suggestions.length).toBeGreaterThan(0);
    });

    it('should return Arabic suggestions for Arabic language', () => {
      const validation = validateMedicineDonation('Medicine', 'used', 'syrup', 12, 2030);
      const suggestions = getValidationSuggestions(validation, 'ar');

      expect(suggestions).toBe(validation.suggestionsAr);
      expect(suggestions.length).toBeGreaterThan(0);
    });

    it('should return empty array when no suggestions', () => {
      const validation = validateMedicineDonation('Doliprane', 'new', 'tablet', 12, 2030);
      const suggestions = getValidationSuggestions(validation, 'fr');

      expect(suggestions).toEqual([]);
    });
  });

  describe('isValidDonation', () => {
    it('should return false for psychotropic drugs', () => {
      expect(isValidDonation('Rivotril', 'new', 'tablet')).toBe(false);
    });

    it('should return false for expired medicines', () => {
      expect(isValidDonation('Doliprane', 'new', 'tablet', 1, 2020)).toBe(false);
    });

    it('should return false for used syrups', () => {
      expect(isValidDonation('Medicine', 'used', 'syrup', 12, 2030)).toBe(false);
    });

    it('should return true for valid used tablets', () => {
      expect(isValidDonation('Doliprane', 'used', 'tablet', 12, 2030)).toBe(true);
    });

    it('should return true for valid new medicines', () => {
      expect(isValidDonation('Doliprane', 'new', 'tablet', 12, 2030)).toBe(true);
    });
  });
});

describe('safetyValidator - Edge Cases', () => {
  it('should handle medicine names with special characters', () => {
    const result = validateMedicineDonation('Medicine-X 500mg', 'new', 'tablet', 12, 2030);
    expect(result.isAllowed).toBe(true);
  });

  it('should handle case-insensitive psychotropic detection', () => {
    expect(isPsychotropicDrug('RIVOTRIL')).toBe(true);
    expect(isPsychotropicDrug('rivotril')).toBe(true);
    expect(isPsychotropicDrug('RiVoTrIl')).toBe(true);
  });

  it('should prioritize psychotropic check over other validations', () => {
    // Even if it's new and not expired, psychotropic should block
    const result = validateMedicineDonation('Rivotril', 'new', 'tablet', 12, 2030);
    expect(result.isAllowed).toBe(false);
    expect(result.reason).toContain('psychotropes');
  });

  it('should prioritize expiry check over used medicine type', () => {
    // Even if it's a safe type (tablet), expired should block
    const result = validateMedicineDonation('Doliprane', 'used', 'tablet', 1, 2020);
    expect(result.isAllowed).toBe(false);
    expect(result.reason).toContain('expirés');
  });
});
