/**
 * PharmacyCard.tsx — M3 Medical Redesign v2
 *
 * Changes:
 *   - Removed 4px accent stripe (not M3)
 *   - Tonal icon container (Building2 in blue-tint 44dp)
 *   - Badge row: wilaya + verified in one flex-wrap line
 *   - Medicine count integrated as label badge
 *   - CTA: primary tonal "Voir médicaments", icon-only Phone
 *
 * ISOLATION RULE: This card NEVER imports or renders Medicine data.
 */
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, MapPin, ShieldCheck, Building2, Pill, ChevronRight } from 'lucide-react';
import { Pharmacy } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

interface PharmacyCardProps {
  pharmacy: Pharmacy;
  medicineCount: number;
  onCall: (phone: string) => void;
}

const PharmacyCard = memo(({ pharmacy, medicineCount, onCall }: PharmacyCardProps) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const ar = language === 'ar';

  const displayName = ar ? pharmacy.nameAr : pharmacy.nameFr;
  const altName = ar ? pharmacy.nameFr : pharmacy.nameAr;
  const hasMedicines = medicineCount > 0;

  const handleViewMedicines = () => {
    navigate(`/pharmacy/${pharmacy.id}`, { state: { pharmacy } });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.2 }}
      className="m3-card"
    >
      <div className="p-4 space-y-3">

        {/* ── Row 1: Icon + Name ── */}
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 border border-blue-500/15">
            <Building2 className="w-5 h-5 text-blue-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-1">
              {displayName}
            </h3>
            <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
              {altName}
            </p>
            {pharmacy.address && (
              <div className="flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <p className="text-[11px] text-muted-foreground line-clamp-1">{pharmacy.address}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Row 2: Badges ── */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Wilaya */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-[11px] font-medium text-foreground border border-border flex-shrink-0">
            <MapPin className="w-2.5 h-2.5" />
            {pharmacy.wilaya}
          </span>

          {/* Verified */}
          {pharmacy.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 text-blue-600 text-[11px] font-bold border border-blue-500/20 flex-shrink-0">
              <ShieldCheck className="w-3 h-3" />
              {ar ? 'موثوقة' : 'Agréée'}
            </span>
          )}

          {/* Medicine count */}
          <span className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border flex-shrink-0 ms-auto',
            hasMedicines
              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
              : 'bg-secondary text-muted-foreground border-border'
          )}>
            <Pill className="w-2.5 h-2.5" />
            {hasMedicines
              ? `${medicineCount} ${ar ? 'دواء' : (medicineCount > 1 ? 'médicaments' : 'médicament')}`
              : (ar ? 'لا أدوية' : 'Aucun')
            }
          </span>
        </div>

        {/* ── Row 3: CTAs ── */}
        <div className="flex gap-2 pt-1">
          {/* View medicines — tonal primary */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleViewMedicines}
            className={cn(
              'flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold transition-all',
              hasMedicines
                ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/20 hover:bg-blue-600'
                : 'bg-secondary text-muted-foreground border border-border hover:border-blue-400/40'
            )}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>{ar ? 'عرض الأدوية' : 'Voir médicaments'}</span>
            <ChevronRight className={cn('w-3.5 h-3.5 opacity-60', ar && 'rotate-180')} />
          </motion.button>

          {/* Call — icon only */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onCall(pharmacy.phone)}
            aria-label={ar ? 'اتصال' : 'Appeler'}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border border-border bg-secondary text-foreground hover:border-blue-500/40 hover:text-blue-500 transition-colors"
          >
            <Phone className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

PharmacyCard.displayName = 'PharmacyCard';
export default PharmacyCard;
