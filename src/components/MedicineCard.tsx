/**
 * MedicineCard.tsx — M3 redesign matching screenshot style:
 *   - Large bold name, dosage below
 *   - Condition badge + verified badge top-right
 *   - Location line (wilaya • pharmacy)
 *   - Full-width green "اتصل الآن" CTA button
 *   - Date footer
 */
import { motion } from 'framer-motion';
import { MapPin, Phone, Pill, ShieldCheck, AlertTriangle, CheckCircle2, Calendar } from 'lucide-react';
import { Medicine } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

interface MedicineCardProps {
  medicine: Medicine;
  index?: number;
}

const MedicineCard = ({ medicine, index = 0 }: MedicineCardProps) => {
  const { language } = useLanguage();
  const ar = language === 'ar';

  const isNew = medicine.condition === 'new';
  const hasExpiry = medicine.expiryMonth && medicine.expiryYear;

  const locationParts = [medicine.wilaya, medicine.pharmacyName].filter(Boolean);
  const location = locationParts.join(' • ');

  const handleCall = () => { window.location.href = `tel:${medicine.phone}`; };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.22 }}
      className="m3-card"
    >
      <div className="p-4 space-y-3.5">

        {/* ── Row 1: Icon + Name + Verified ── */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Pill className="w-5 h-5 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            {/* Verified badge — floated to trailing edge */}
            {medicine.isVerified && (
              <div className="float-end ms-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[11px] font-bold border border-emerald-500/25">
                  <ShieldCheck className="w-3 h-3" />
                  {ar ? 'موثوق' : 'Vérifié'}
                </span>
              </div>
            )}

            {/* Medicine name */}
            <h3 className="text-lg font-bold text-foreground leading-snug">
              {medicine.name}
            </h3>

            {/* Dosage */}
            {medicine.dosage && (
              <p className="text-sm text-muted-foreground mt-0.5">{medicine.dosage}</p>
            )}
          </div>
        </div>

        {/* ── Row 2: Condition badge + expiry ── */}
        <div className="flex items-center gap-2 flex-wrap">
          {isNew ? (
            <span className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border',
              'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
            )}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {ar ? 'جديد' : 'Neuf'}
            </span>
          ) : (
            <span className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border',
              'bg-amber-500/10 text-amber-600 border-amber-500/20'
            )}>
              <AlertTriangle className="w-3.5 h-3.5" />
              {ar ? 'مستعمل' : 'Utilisé'}
            </span>
          )}

          {hasExpiry && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              {medicine.expiryMonth}/{medicine.expiryYear}
            </span>
          )}
        </div>

        {/* ── Row 3: Location ── */}
        {location && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        )}

        {/* ── CTA: Big green full-width button ── */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleCall}
          className="w-full h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center gap-2.5 font-bold text-base shadow-sm shadow-primary/25 hover:brightness-105 active:brightness-95 transition-all"
        >
          <Phone className="w-4.5 h-4.5" />
          {ar ? 'اتصل الآن' : 'Appeler maintenant'}
        </motion.button>

        {/* ── Date footer ── */}
        <p className="text-[11px] text-muted-foreground text-center select-none">
          {new Date(medicine.createdAt).toLocaleDateString(ar ? 'ar-DZ' : 'fr-FR', {
            year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>
    </motion.div>
  );
};

export default MedicineCard;
