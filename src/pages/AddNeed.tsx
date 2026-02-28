import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Plus, Search, Info } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';

const AddNeed = () => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4 bg-gradient-to-b from-primary/5 to-transparent"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
          >
            <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'إضافة احتياج' : 'Ajouter un besoin'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'ar' ? 'ابحث عن دواء تحتاجه' : 'Rechercher un médicament dont vous avez besoin'}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="px-6 space-y-4">
        {/* Coming Soon Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <GlassCard className="p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <Plus className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {language === 'ar' ? 'قريباً' : 'Bientôt disponible'}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {language === 'ar'
                ? 'هذه الميزة قيد التطوير. ستتمكن قريباً من نشر احتياجاتك الدوائية والحصول على إشعارات عند توفرها.'
                : 'Cette fonctionnalité est en cours de développement. Vous pourrez bientôt publier vos besoins en médicaments et recevoir des notifications lorsqu\'ils sont disponibles.'}
            </p>

            {/* Temporary Workaround */}
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 mb-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {language === 'ar' ? 'في الوقت الحالي:' : 'Pour le moment:'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {language === 'ar'
                      ? 'يمكنك البحث عن الأدوية المتاحة في صفحة البحث'
                      : 'Vous pouvez rechercher les médicaments disponibles sur la page de recherche'}
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => navigate('/category/medicines')}
              className="w-full btn-primary-gradient h-12"
            >
              <Search className="w-5 h-5 ml-2" />
              {language === 'ar' ? 'البحث عن الأدوية' : 'Rechercher des médicaments'}
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default AddNeed;
