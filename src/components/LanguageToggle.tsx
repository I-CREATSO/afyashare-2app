// Language Toggle Component for AfyaShare

import { useLanguage } from '@/context/LanguageContext';
import { Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2 p-1 rounded-lg bg-secondary">
      <button
        onClick={() => setLanguage('ar')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
          language === 'ar'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        عربي
      </button>
      <button
        onClick={() => setLanguage('fr')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
          language === 'fr'
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        FR
      </button>
    </div>
  );
};

// Floating Language Toggle (for pages without settings)
export const FloatingLanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <motion.button
      onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
      className="fixed top-4 left-4 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      title={language === 'ar' ? 'Français' : 'العربية'}
    >
      <Globe className="w-5 h-5" />
    </motion.button>
  );
};
