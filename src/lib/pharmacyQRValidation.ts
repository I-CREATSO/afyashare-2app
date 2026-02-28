/**
 * Pharmacy QR Code Validation
 * 
 * Validates pharmacy QR codes to ensure donations via pharmacy are legitimate.
 * QR codes contain: pharmacyId, pharmacyName, wilaya, verificationToken
 */

export interface PharmacyQRPayload {
  pharmacyId: string;
  pharmacyName: string;
  wilaya: string;
  verificationToken: string;
  generatedAt?: string;
}

export interface QRValidationResult {
  isValid: boolean;
  pharmacy?: PharmacyQRPayload;
  error?: string;
  errorAr?: string;
}

/**
 * Validate a pharmacy QR code
 * In a real app, this would verify the token with a backend
 * For now, we validate the structure and check against local pharmacy data
 */
export const validatePharmacyQR = (qrData: string): QRValidationResult => {
  try {
    // Parse QR code data
    const payload: PharmacyQRPayload = JSON.parse(qrData);

    // Validate required fields
    if (!payload.pharmacyId || !payload.pharmacyName || !payload.wilaya || !payload.verificationToken) {
      return {
        isValid: false,
        error: 'Invalid QR code format',
        errorAr: 'تنسيق رمز QR غير صالح',
      };
    }

    // Validate token format (simple check for demo)
    if (payload.verificationToken.length < 16) {
      return {
        isValid: false,
        error: 'Invalid verification token',
        errorAr: 'رمز التحقق غير صالح',
      };
    }

    // Check if QR code is not too old (optional, for added security)
    if (payload.generatedAt) {
      const generatedDate = new Date(payload.generatedAt);
      const now = new Date();
      const daysDiff = (now.getTime() - generatedDate.getTime()) / (1000 * 60 * 60 * 24);

      // QR codes expire after 90 days
      if (daysDiff > 90) {
        return {
          isValid: false,
          error: 'QR code has expired',
          errorAr: 'انتهت صلاحية رمز QR',
        };
      }
    }

    // In production, verify with backend here
    // For now, accept if structure is valid
    return {
      isValid: true,
      pharmacy: payload,
    };
  } catch (error) {
    return {
      isValid: false,
      error: 'Failed to parse QR code',
      errorAr: 'فشل تحليل رمز QR',
    };
  }
};

/**
 * Generate a pharmacy QR code payload
 * This would typically be done by an admin panel
 */
export const generatePharmacyQR = (
  pharmacyId: string,
  pharmacyName: string,
  wilaya: string
): string => {
  const payload: PharmacyQRPayload = {
    pharmacyId,
    pharmacyName,
    wilaya,
    verificationToken: generateVerificationToken(),
    generatedAt: new Date().toISOString(),
  };

  return JSON.stringify(payload);
};

/**
 * Generate a secure verification token
 * In production, this should be a cryptographically secure random string
 */
const generateVerificationToken = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};
