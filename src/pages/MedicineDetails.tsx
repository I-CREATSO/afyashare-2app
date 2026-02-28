import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Phone, 
  MapPin, 
  CheckCircle, 
  AlertTriangle,
  Pill,
  Calendar,
  Package,
  Shield
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Medicine } from '@/lib/storage';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';

const MedicineDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir, language } = useLanguage();
  
  // Get medicine data from navigation state
  const medicine = location.state?.medicine as Medicine | undefined;

  // Fallback if no data
  if (!medicine) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" dir={dir}>
        <GlassCard className="p-8 text-center">
          <AlertTriangle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">
            {t('medicine.not_found')}
          </h2>
          <Button onClick={() => navigate(-1)} className="mt-4">
            {t('action.go_back')}
          </Button>
        </GlassCard>
      </div>
    );
  }

  const handleCall = () => {
    window.location.href = `tel:${medicine.phone}`;
  };

  return (
    <div className="min-h-screen pb-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4"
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

      {/* Hero Image Section */}
      <motion.div
        className="px-6 mb-6"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10 aspect-square flex items-center justify-center">
          {medicine.images && medicine.images.length > 0 ? (
            <img
              src={medicine.images[0]}
              alt={medicine.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center">
              <Pill className="w-24 h-24 text-primary/30 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">{t('medicine.no_image')}</p>
            </div>
          )}
          
          {/* Verified Badge */}
          {medicine.isVerified && (
            <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full flex items-center gap-1 text-sm font-medium">
              <CheckCircle className="w-4 h-4" />
              {t('results.verified')}
            </div>
          )}
        </div>
      </motion.div>

      <div className="px-6 space-y-4">
        {/* Medicine Name & Basic Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard className="p-6">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {medicine.name}
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              {medicine.dosage}
            </p>

            {/* Badges */}
            <div className="flex gap-2 flex-wrap">
              {medicine.condition && (
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  medicine.condition === 'new' 
                    ? 'bg-success/15 text-success' 
                    : 'bg-blue-500/15 text-blue-500'
                }`}>
                  {medicine.condition === 'new' ? t('results.condition.new') : t('results.condition.used')}
                </span>
              )}
              {medicine.medicineType && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-secondary text-secondary-foreground">
                  {t(`results.type.${medicine.medicineType}`)}
                </span>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Medicine Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              {t('medicine.details')}
            </h2>

            <div className="space-y-3">
              {/* Dosage */}
              <div className="flex items-start gap-3">
                <Pill className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{t('medicine.dosage')}</p>
                  <p className="text-base font-medium text-foreground">{medicine.dosage}</p>
                </div>
              </div>

              {/* Expiry Date */}
              {medicine.expiryMonth && medicine.expiryYear && (
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{t('results.expiry')}</p>
                    <p className="text-base font-medium text-foreground">
                      {medicine.expiryMonth}/{medicine.expiryYear}
                    </p>
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{t('medicine.location')}</p>
                  <p className="text-base font-medium text-foreground">{medicine.wilaya}</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Source Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard className="p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              {t('medicine.source')}
            </h2>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t('medicine.source_type')}</p>
                <p className="text-base font-medium text-foreground">
                  {medicine.type === 'pharmacy' ? t('role.pharmacy') : t('role.donor')}
                  {medicine.isVerified && (
                    <CheckCircle className="w-4 h-4 text-success inline-block ml-2" />
                  )}
                </p>
              </div>

              {medicine.pharmacyName && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t('medicine.pharmacy_name')}</p>
                  <p className="text-base font-medium text-foreground">{medicine.pharmacyName}</p>
                </div>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Safety Warning for Used Medicine */}
        {medicine.condition === 'used' && (
          <motion.div
            className="p-4 rounded-xl bg-warning/10 border border-warning/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  {t('medicine.used_warning_title')}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t('medicine.used_warning_desc')}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Disclaimer */}
        <motion.div
          className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-xs text-center text-muted-foreground leading-relaxed">
            ⚠️ {t('medicine.disclaimer')}
          </p>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          className="sticky bottom-6 pt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Button
            onClick={handleCall}
            className="w-full btn-primary-gradient h-14 text-lg flex items-center justify-center gap-2"
          >
            <Phone className="w-5 h-5" />
            {t('results.call')}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default MedicineDetails;
