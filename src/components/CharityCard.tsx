import { motion } from 'framer-motion';
import { Phone, MapPin, Building2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Charity } from '@/lib/storage';
import GlassCard from './ui/GlassCard';
import { getRole } from '@/lib/storage';

interface CharityCardProps {
  charity: Charity;
  index: number;
}

const CharityCard = ({ charity, index }: CharityCardProps) => {
  const role = getRole();
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/charity/${charity.id}`, { state: { charity } });
  };

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = `tel:${charity.phone}`;
  };

  const handleViewLocation = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (charity.location) {
      const { lat, lng } = charity.location;
      window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
    } else {
      const query = encodeURIComponent(charity.address);
      window.open(`https://www.google.com/maps/search/${query}`, '_blank');
    }
  };

  const getTypeLabel = (type: string) => {
    const types = {
      zakat: 'زكاة',
      charity: 'خيرية',
      ngo: 'منظمة غير حكومية',
    };
    return types[type as keyof typeof types] || type;
  };

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      zakat: 'bg-success/15 text-success',
      charity: 'bg-primary/15 text-primary',
      ngo: 'bg-blue-500/15 text-blue-500',
    };
    return colors[type as keyof typeof colors] || 'bg-secondary text-secondary-foreground';
  };

  return (
    <motion.button
      onClick={handleCardClick}
      className="w-full text-left"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileTap={{ scale: 0.98 }}
    >
      <GlassCard className="p-5 hover:bg-primary/5 transition-colors" dir="rtl">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-success to-emerald-400 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground mb-1">
              {charity.nameAr}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeBadgeColor(charity.type)}`}>
                {getTypeLabel(charity.type)}
              </span>
              {charity.isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/15 text-primary">
                  <CheckCircle className="w-3 h-3" />
                  موثوقة
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {charity.description && (
          <p className="text-sm text-muted-foreground mb-4">
            {charity.description}
          </p>
        )}

        {/* Location */}
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {charity.wilaya} • {charity.address}
          </span>
        </div>

        {/* Phone */}
        <div className="flex items-center gap-2 mb-4">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground" dir="ltr">
            {charity.phone}
          </span>
        </div>

        {/* Financial Info */}
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 mb-4">
          <p className="text-sm font-semibold text-foreground mb-3">
            💳 معلومات التبرع:
          </p>
          <div className="space-y-2">
            {charity.ccpNumber && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">CCP:</span>
                <span className="text-sm font-medium text-foreground" dir="ltr">
                  {charity.ccpNumber}
                </span>
              </div>
            )}
            {charity.baridiMobNumber && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">BaridiMob:</span>
                <span className="text-sm font-medium text-foreground" dir="ltr">
                  {charity.baridiMobNumber}
                </span>
              </div>
            )}
            {charity.bankDetails && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">البنك:</span>
                  <span className="text-sm font-medium text-foreground">
                    {charity.bankDetails.bankName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الحساب:</span>
                  <span className="text-sm font-medium text-foreground" dir="ltr">
                    {charity.bankDetails.accountNumber}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <motion.button
            onClick={handleCall}
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground font-semibold"
            whileTap={{ scale: 0.95 }}
          >
            <Phone className="w-5 h-5" />
            اتصل
          </motion.button>
          <motion.button
            onClick={handleViewLocation}
            className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500 text-white"
            whileTap={{ scale: 0.95 }}
          >
            <MapPin className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Disclaimer */}
        <p className="mt-4 pt-4 border-t border-border text-xs text-center text-muted-foreground">
          ℹ️ AfyaShare وسيط فقط • لا نتعامل مع الأموال
        </p>
      </GlassCard>
    </motion.button>
  );
};

export default CharityCard;
