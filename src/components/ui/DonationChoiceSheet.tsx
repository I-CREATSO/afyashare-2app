import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pill, Building2, Heart, Plus, Package, PackageCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from './GlassCard';

interface DonationChoiceSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const DonationChoiceSheet = ({ isOpen, onClose }: DonationChoiceSheetProps) => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();
  const [step, setStep] = useState<'main' | 'medicine-condition' | 'medicine-method'>('main');
  const [selectedCondition, setSelectedCondition] = useState<'new' | 'used' | null>(null);

  const mainOptions = [
    {
      id: 'medicine',
      icon: Pill,
      titleAr: 'تبرع بدواء',
      titleFr: 'Donner un médicament',
      descAr: 'شارك دواءك مع المحتاجين',
      descFr: 'Partagez vos médicaments',
      gradient: 'from-blue-500 to-blue-600',
      action: () => setStep('medicine-condition'),
    },
    {
      id: 'money',
      icon: Heart,
      titleAr: 'تبرع بمال لجمعية',
      titleFr: 'Faire un don d\'argent',
      descAr: 'ادعم جمعية خيرية موثوقة',
      descFr: 'Soutenir une association vérifiée',
      gradient: 'from-pink-500 to-pink-600',
      action: () => handleNavigate('/charities'),
    },
    {
      id: 'add-need',
      icon: Plus,
      titleAr: 'إضافة احتياج',
      titleFr: 'Ajouter un besoin',
      descAr: 'أبحث عن دواء أحتاجه',
      descFr: 'Rechercher un médicament',
      gradient: 'from-purple-500 to-purple-600',
      action: () => handleNavigate('/add-need'),
    },
  ];

  const conditionOptions = [
    {
      id: 'new',
      icon: PackageCheck,
      titleAr: 'دواء جديد',
      titleFr: 'Médicament neuf',
      descAr: 'في عبوته الأصلية، غير مفتوح',
      descFr: 'Dans son emballage d\'origine, non ouvert',
      color: 'success',
      bgColor: 'bg-success/15',
      textColor: 'text-success',
    },
    {
      id: 'used',
      icon: Package,
      titleAr: 'دواء مستعمل',
      titleFr: 'Médicament utilisé',
      descAr: 'مفتوح أو مستخدم جزئياً',
      descFr: 'Ouvert ou partiellement utilisé',
      color: 'blue-500',
      bgColor: 'bg-blue-500/15',
      textColor: 'text-blue-500',
    },
  ];

  const methodOptions = [
    {
      id: 'direct',
      icon: Pill,
      titleAr: 'تبرع مباشر',
      titleFr: 'Don direct',
      descAr: 'أدخل التفاصيل وانشر التبرع مباشرة',
      descFr: 'Entrez les détails et publiez directement',
      bgColor: 'bg-primary/15',
      textColor: 'text-primary',
    },
    {
      id: 'pharmacy',
      icon: Building2,
      titleAr: 'تبرع عبر صيدلية',
      titleFr: 'Don via pharmacie',
      descAr: 'سلّم الدواء لصيدلية موثقة',
      descFr: 'Remettez à une pharmacie vérifiée',
      bgColor: 'bg-success/15',
      textColor: 'text-success',
    },
  ];

  const handleNavigate = (path: string, state?: any) => {
    onClose();
    setTimeout(() => navigate(path, state ? { state } : undefined), 300);
    // Reset state
    setTimeout(() => {
      setStep('main');
      setSelectedCondition(null);
    }, 400);
  };

  const handleConditionSelect = (condition: 'new' | 'used') => {
    setSelectedCondition(condition);
    setStep('medicine-method');
  };

  const handleMethodSelect = (method: 'direct' | 'pharmacy') => {
    if (method === 'direct') {
      handleNavigate('/add-donation', { condition: selectedCondition });
    } else {
      handleNavigate('/donate-via-pharmacy', { condition: selectedCondition });
    }
  };

  const handleBack = () => {
    if (step === 'medicine-method') {
      setStep('medicine-condition');
    } else if (step === 'medicine-condition') {
      setStep('main');
      setSelectedCondition(null);
    } else {
      onClose();
    }
  };

  const getTitle = () => {
    if (step === 'medicine-method') {
      return language === 'ar' ? 'اختر طريقة التبرع' : 'Choisir la méthode de don';
    }
    if (step === 'medicine-condition') {
      return language === 'ar' ? 'اختر حالة الدواء' : 'Choisir l\'état du médicament';
    }
    return language === 'ar' ? 'كيف تريد المساعدة؟' : 'Comment souhaitez-vous aider ?';
  };

  const getSubtitle = () => {
    if (step === 'medicine-method') {
      return language === 'ar' ? 'كيف تريد التبرع بالدواء؟' : 'Comment souhaitez-vous donner le médicament ?';
    }
    if (step === 'medicine-condition') {
      return language === 'ar' ? 'هل الدواء جديد أم مستعمل؟' : 'Le médicament est-il neuf ou utilisé ?';
    }
    return language === 'ar' ? 'اختر نوع التبرع' : 'Choisissez le type de don';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Bottom Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 bg-background rounded-t-3xl shadow-2xl z-50 max-h-[85vh] overflow-y-auto"
            dir={dir}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-border rounded-full" />
            </div>

            {/* Header */}
            <div className="sticky top-0 bg-background border-b border-border p-6 pb-4">
              <div className="flex items-center justify-between mb-2">
                {step !== 'main' && (
                  <button
                    onClick={handleBack}
                    className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
                  >
                    <ArrowLeft className={`w-5 h-5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                  </button>
                )}
                <div className={step === 'main' ? 'flex-1' : ''}>
                  <h2 className="text-xl font-bold text-foreground">
                    {getTitle()}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {getSubtitle()}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-3">
              <AnimatePresence mode="wait">
                {step === 'main' && (
                  <motion.div
                    key="main"
                    initial={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir === 'rtl' ? -20 : 20 }}
                    className="space-y-3"
                  >
                    {mainOptions.map((option, index) => {
                      const Icon = option.icon;
                      return (
                        <motion.button
                          key={option.id}
                          onClick={option.action}
                          className="w-full text-left"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <GlassCard className="p-5 hover:bg-primary/5 transition-all">
                            <div className="flex items-start gap-4">
                              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${option.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                                <Icon className="w-7 h-7 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold text-foreground mb-1">
                                  {language === 'ar' ? option.titleAr : option.titleFr}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? option.descAr : option.descFr}
                                </p>
                              </div>
                              <ArrowRight className={`w-5 h-5 text-muted-foreground ${dir === 'ltr' ? 'rotate-180' : ''}`} />
                            </div>
                          </GlassCard>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {step === 'medicine-condition' && (
                  <motion.div
                    key="condition"
                    initial={{ opacity: 0, x: dir === 'rtl' ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
                    className="space-y-3"
                  >
                    {conditionOptions.map((option, index) => {
                      const Icon = option.icon;
                      return (
                        <motion.button
                          key={option.id}
                          onClick={() => handleConditionSelect(option.id as 'new' | 'used')}
                          className="w-full text-left"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <GlassCard className="p-5 hover:bg-primary/5 transition-all border-2 border-border hover:border-primary">
                            <div className="flex items-start gap-4">
                              <div className={`w-14 h-14 rounded-2xl ${option.bgColor} flex items-center justify-center flex-shrink-0`}>
                                <Icon className={`w-7 h-7 ${option.textColor}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold text-foreground mb-1">
                                  {language === 'ar' ? option.titleAr : option.titleFr}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? option.descAr : option.descFr}
                                </p>
                              </div>
                              <ArrowRight className={`w-5 h-5 text-muted-foreground ${dir === 'ltr' ? 'rotate-180' : ''}`} />
                            </div>
                          </GlassCard>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {step === 'medicine-method' && (
                  <motion.div
                    key="method"
                    initial={{ opacity: 0, x: dir === 'rtl' ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
                    className="space-y-3"
                  >
                    {methodOptions.map((option, index) => {
                      const Icon = option.icon;
                      return (
                        <motion.button
                          key={option.id}
                          onClick={() => handleMethodSelect(option.id as 'direct' | 'pharmacy')}
                          className="w-full text-left"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <GlassCard className="p-5 hover:bg-primary/5 transition-all border-2 border-border hover:border-primary">
                            <div className="flex items-start gap-4">
                              <div className={`w-14 h-14 rounded-2xl ${option.bgColor} flex items-center justify-center flex-shrink-0`}>
                                <Icon className={`w-7 h-7 ${option.textColor}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold text-foreground mb-1">
                                  {language === 'ar' ? option.titleAr : option.titleFr}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {language === 'ar' ? option.descAr : option.descFr}
                                </p>
                              </div>
                              <ArrowRight className={`w-5 h-5 text-muted-foreground ${dir === 'ltr' ? 'rotate-180' : ''}`} />
                            </div>
                          </GlassCard>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Note */}
            <div className="p-6 pt-0">
              <p className="text-xs text-center text-muted-foreground">
                {language === 'ar' 
                  ? '💚 كل تبرع يساهم في إنقاذ حياة'
                  : '💚 Chaque don contribue à sauver une vie'}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DonationChoiceSheet;

