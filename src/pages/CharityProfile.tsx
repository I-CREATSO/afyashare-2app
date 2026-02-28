import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Phone, MapPin, Heart, Building2, Info, ExternalLink 
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';

// Charity interface (should match storage.ts)
interface Charity {
  id: string;
  nameAr: string;
  nameFr: string;
  descriptionAr: string;
  descriptionFr: string;
  type: 'zakat' | 'charity' | 'ngo';
  wilaya: string;
  phone: string;
  bankAccount?: {
    ccp?: string;
    baridiMob?: string;
    bankName?: string;
    iban?: string;
  };
  verified: boolean;
}

const CharityProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir, language } = useLanguage();
  
  const charity = location.state?.charity as Charity | undefined;

  if (!charity) {
    navigate('/charities');
    return null;
  }

  const handleCall = () => {
    window.location.href = `tel:${charity.phone}`;
  };

  return (
    <div className="min-h-screen pb-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4 bg-gradient-to-b from-primary/5 to-transparent"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-4"
        >
          <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
        </button>
      </motion.div>

      <div className="px-6 space-y-4">
        {/* Charity Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-1">
                  {language === 'ar' ? charity.nameAr : charity.nameFr}
                </h1>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-success/15 text-success">
                    {language === 'ar' ? 'موثقة' : 'Vérifiée'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                    {language === 'ar' 
                      ? charity.type === 'zakat' ? 'زكاة' : charity.type === 'charity' ? 'خيرية' : 'منظمة'
                      : charity.type === 'zakat' ? 'Zakat' : charity.type === 'charity' ? 'Charité' : 'ONG'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {language === 'ar' ? charity.descriptionAr : charity.descriptionFr}
            </p>
          </GlassCard>
        </motion.div>

        {/* Location */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-5">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">
                  {language === 'ar' ? 'الموقع' : 'Localisation'}
                </p>
                <p className="text-base font-medium text-foreground">{charity.wilaya}</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Bank Account Information */}
        {charity.bankAccount && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                {language === 'ar' ? 'معلومات الحساب البنكي' : 'Informations bancaires'}
              </h2>

              <div className="space-y-3">
                {charity.bankAccount.ccp && (
                  <div className="p-3 rounded-lg bg-secondary/50">
                    <p className="text-xs text-muted-foreground mb-1">CCP</p>
                    <p className="text-base font-mono font-medium text-foreground">
                      {charity.bankAccount.ccp}
                    </p>
                  </div>
                )}

                {charity.bankAccount.baridiMob && (
                  <div className="p-3 rounded-lg bg-secondary/50">
                    <p className="text-xs text-muted-foreground mb-1">BaridiMob</p>
                    <p className="text-base font-mono font-medium text-foreground">
                      {charity.bankAccount.baridiMob}
                    </p>
                  </div>
                )}

                {charity.bankAccount.iban && (
                  <div className="p-3 rounded-lg bg-secondary/50">
                    <p className="text-xs text-muted-foreground mb-1">
                      {charity.bankAccount.bankName || 'IBAN'}
                    </p>
                    <p className="text-sm font-mono font-medium text-foreground break-all">
                      {charity.bankAccount.iban}
                    </p>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Legal Disclaimer */}
        <motion.div
          className="p-4 rounded-xl bg-warning/10 border border-warning/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">
                {language === 'ar' ? 'تنبيه قانوني' : 'Avertissement légal'}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === 'ar'
                  ? 'AfyaShare لا يعالج المدفوعات. جميع التبرعات تتم مباشرة بينك وبين الجمعية. يرجى التواصل مع الجمعية مباشرة للتأكد من تفاصيل الحساب.'
                  : 'AfyaShare ne traite pas les paiements. Tous les dons sont effectués directement entre vous et l\'association. Veuillez contacter l\'association directement pour confirmer les détails du compte.'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          className="sticky bottom-6 pt-4 space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            onClick={handleCall}
            className="w-full btn-primary-gradient h-14 text-lg"
          >
            <Phone className="w-5 h-5 ml-2" />
            {language === 'ar' ? 'اتصل بالجمعية' : 'Appeler l\'association'}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            💚 {language === 'ar' 
              ? 'شكراً لدعمك للعمل الخيري'
              : 'Merci de soutenir le travail caritatif'}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default CharityProfile;
