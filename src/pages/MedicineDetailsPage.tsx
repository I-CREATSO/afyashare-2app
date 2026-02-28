import { useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, MapPin, CheckCircle, AlertTriangle, Info, Package, Calendar, Building2, User } from 'lucide-react';
import { getMedicineById, Medicine } from '@/lib/storage';
import { getDrugByName } from '@/lib/algerianDrugs';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/ui/BottomNav';

const MedicineDetailsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { t, dir, language } = useLanguage();

  // Get medicine from location state or fetch by ID
  const [medicine] = useState<Medicine | null>(() => {
    if (location.state?.medicine) {
      return location.state.medicine;
    }
    return id ? getMedicineById(id) : null;
  });

  // Get drug info for safety notes
  const drugInfo = medicine ? getDrugByName(medicine.name) : null;

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  if (!medicine) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" dir={dir}>
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">
            {language === 'ar' ? 'الدواء غير موجود' : 'Médicament introuvable'}
          </h2>
          <p className="text-muted-foreground mb-6">
            {language === 'ar' 
              ? 'لم نتمكن من العثور على هذا الدواء'
              : 'Nous n\'avons pas pu trouver ce médicament'}
          </p>
          <Button onClick={() => navigate(-1)} className="btn-primary-gradient">
            {language === 'ar' ? 'العودة' : 'Retour'}
          </Button>
        </div>
      </div>
    );
  }

  const isExpiringSoon = () => {
    if (!medicine.expiryMonth || !medicine.expiryYear) return false;
    const expiryDate = new Date(medicine.expiryYear, medicine.expiryMonth - 1);
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    return expiryDate <= threeMonthsFromNow && expiryDate >= new Date();
  };

  return (
    <div className="min-h-screen pb-24 bg-gradient-to-b from-primary/5 to-transparent" dir={dir}>
      {/* Header */}
      <motion.div
        className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border p-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
          >
            <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">{medicine.name}</h1>
            <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
          </div>
        </div>
      </motion.div>

      <div className="p-6 space-y-6">
        {/* Medicine Images */}
        {medicine.images && medicine.images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl overflow-hidden bg-secondary/30 aspect-video flex items-center justify-center"
          >
            <img
              src={medicine.images[0]}
              alt={medicine.name}
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}

        {/* Main Info Card */}
        <GlassCard className="p-6">
          <div className="space-y-4">
            {/* Title & Verification */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  {medicine.name}
                </h2>
                <p className="text-lg text-muted-foreground">{medicine.dosage}</p>
              </div>
              {medicine.isVerified && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-primary/15 text-primary">
                  <CheckCircle className="w-4 h-4" />
                  {t('results.verified')}
                </span>
              )}
            </div>

            {/* Badges */}
            <div className="flex gap-2 flex-wrap">
              {medicine.condition && (
                <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                  medicine.condition === 'new' 
                    ? 'bg-success/15 text-success' 
                    : 'bg-blue-500/15 text-blue-500'
                }`}>
                  <Package className="w-4 h-4 inline mr-1" />
                  {medicine.condition === 'new' ? t('results.condition.new') : t('results.condition.used')}
                </span>
              )}
              {medicine.medicineType && (
                <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-secondary text-secondary-foreground">
                  {t(`results.type.${medicine.medicineType}`)}
                </span>
              )}
            </div>

            {/* Expiry Info */}
            {medicine.expiryMonth && medicine.expiryYear && (
              <div className={`p-3 rounded-xl flex items-start gap-3 ${
                isExpiringSoon() 
                  ? 'bg-warning/10 border border-warning/30' 
                  : 'bg-secondary/50'
              }`}>
                <Calendar className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                  isExpiringSoon() ? 'text-warning' : 'text-muted-foreground'
                }`} />
                <div>
                  <p className={`text-sm font-medium ${
                    isExpiringSoon() ? 'text-warning' : 'text-foreground'
                  }`}>
                    {t('results.expiry')}: {medicine.expiryMonth}/{medicine.expiryYear}
                  </p>
                  {isExpiringSoon() && (
                    <p className="text-xs text-warning mt-1">
                      {language === 'ar' 
                        ? 'ينتهي قريباً - استخدم في أقرب وقت'
                        : 'Expire bientôt - À utiliser rapidement'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Location & Source */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{medicine.wilaya}</span>
              </div>
              {medicine.pharmacyName && (
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{medicine.pharmacyName}</span>
                </div>
              )}
              {!medicine.isVerified && (
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {language === 'ar' ? 'متبرع فردي' : 'Donateur individuel'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </GlassCard>

        {/* Safety Notes */}
        {drugInfo && (
          <GlassCard className="p-6">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" />
              {language === 'ar' ? 'معلومات السلامة' : 'Informations de sécurité'}
            </h3>
            <div className="space-y-3">
              {/* Active Ingredient */}
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {language === 'ar' ? 'المادة الفعالة' : 'Principe actif'}
                </p>
                <p className="text-sm font-medium text-foreground">{drugInfo.g}</p>
              </div>

              {/* Form */}
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {language === 'ar' ? 'الشكل الصيدلاني' : 'Forme pharmaceutique'}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {language === 'ar' 
                    ? (drugInfo.f === 'tab' ? 'أقراص' : drugInfo.f === 'cap' ? 'كبسولات' : drugInfo.f === 'sac' ? 'أكياس' : drugInfo.f)
                    : (drugInfo.f === 'tab' ? 'Comprimé' : drugInfo.f === 'cap' ? 'Gélule' : drugInfo.f === 'sac' ? 'Sachet' : drugInfo.f)}
                </p>
              </div>

              {/* Psychotropic Warning */}
              {drugInfo.psy && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-destructive font-medium">
                    {language === 'ar'
                      ? 'دواء نفسي - يتطلب وصفة طبية ومراقبة طبية'
                      : 'Médicament psychotrope - Nécessite une ordonnance et un suivi médical'}
                  </p>
                </div>
              )}
            </div>
          </GlassCard>
        )}

        {/* Contact Button */}
        <Button
          onClick={() => handleCall(medicine.phone)}
          className="w-full btn-primary-gradient h-14 text-lg"
        >
          <Phone className="w-5 h-5 ml-2" />
          {t('results.call')}
        </Button>

        {/* Disclaimer */}
        <div className="p-4 rounded-xl bg-warning/10 border border-warning/20">
          <p className="text-xs text-center text-muted-foreground">
            ⚠️ {t('warning.no_medical_advice')}
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default MedicineDetailsPage;
