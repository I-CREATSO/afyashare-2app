// Share functionality for medicine donations
// Allows users to share medicine details via WhatsApp, Messenger, etc.

import { Share2 } from 'lucide-react';
import { Medicine } from '@/lib/storage';
import { Charity } from '@/lib/storage';

// Share medicine donation
export const shareMedicine = async (medicine: Medicine) => {
  const shareText = `
🏥 AfyaShare - دواء متوفر

💊 ${medicine.name} (${medicine.dosage})
📍 ${medicine.wilaya}
${medicine.pharmacyName ? `🏪 ${medicine.pharmacyName}` : ''}
${medicine.condition ? `✨ ${medicine.condition === 'new' ? 'جديد' : 'مستعمل'}` : ''}
${medicine.expiryMonth && medicine.expiryYear ? `📅 صالح حتى ${medicine.expiryMonth}/${medicine.expiryYear}` : ''}

للتواصل: ${medicine.phone}

#AfyaShare #تبرع_بالدواء #الجزائر
  `.trim();

  if (navigator.share) {
    try {
      await navigator.share({
        title: `دواء متوفر: ${medicine.name}`,
        text: shareText,
      });
      return { success: true };
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Share failed:', error);
      }
      return { success: false, error };
    }
  } else {
    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      return { success: true, method: 'clipboard' };
    } catch (error) {
      return { success: false, error };
    }
  }
};

// Share charity
export const shareCharity = async (charity: Charity) => {
  const shareText = `
🏛️ AfyaShare - جمعية خيرية موثوقة

${charity.nameAr}
📍 ${charity.wilaya}
📞 ${charity.phone}

${charity.ccpNumber ? `💳 CCP: ${charity.ccpNumber}` : ''}
${charity.baridiMobNumber ? `📱 BaridiMob: ${charity.baridiMobNumber}` : ''}
${charity.bankDetails ? `🏦 ${charity.bankDetails.bankName}: ${charity.bankDetails.accountNumber}` : ''}

${charity.description || ''}

#AfyaShare #تبرع_بالمال #الجزائر
  `.trim();

  if (navigator.share) {
    try {
      await navigator.share({
        title: `جمعية خيرية: ${charity.nameAr}`,
        text: shareText,
      });
      return { success: true };
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Share failed:', error);
      }
      return { success: false, error };
    }
  } else {
    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      return { success: true, method: 'clipboard' };
    } catch (error) {
      return { success: false, error };
    }
  }
};
