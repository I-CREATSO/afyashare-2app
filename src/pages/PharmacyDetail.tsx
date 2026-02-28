/**
 * PharmacyDetail.tsx
 *
 * Route: /pharmacy/:id
 *
 * This is the ONLY place where Medicine[] for a specific pharmacy is loaded.
 * Medicines are fetched on mount using getMedicinesByPharmacyName().
 * The listing page (/category/pharmacies) never loads Medicine[] — it only
 * receives a plain count number.
 *
 * Sections:
 *  1. Pharmacy info card (name, address, verified, GPS)
 *  2. Available medicines list (lazy — only after user taps "View Medicines")
 *  3. Action buttons (Maps, Call)
 */

import { useState, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, MapPin, Phone, Navigation, Building2, ShieldCheck,
  Pill, ChevronDown, ChevronUp, AlertCircle,
} from 'lucide-react';
import {
  getPharmacyById,
  getMedicinesByPharmacyName,
  Pharmacy as PharmacyType,
  Medicine,
} from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import FeedCard from '@/components/FeedCard';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Mini info row
// ─────────────────────────────────────────────────────────────────────────────

const InfoRow = ({ icon: Icon, label, value, dir }: {
  icon: React.ElementType; label: string; value: string; dir?: string;
}) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border/60">
    <Icon className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
      <p className="text-sm text-foreground" dir={dir ?? 'auto'}>{value}</p>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// PharmacyDetail
// ─────────────────────────────────────────────────────────────────────────────

const PharmacyDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { language, dir } = useLanguage();
  const ar = language === 'ar';

  // Prefer state from navigate(), fallback to lookup by id
  const pharmacy: PharmacyType | null =
    (location.state?.pharmacy as PharmacyType | undefined) ||
    (id ? getPharmacyById(id) : null);

  // Medicines loaded HERE — lazy, on detail page mount only
  const medicines = useMemo<Medicine[]>(() => {
    if (!pharmacy) return [];
    return getMedicinesByPharmacyName(pharmacy.nameAr).filter(m => m.type !== 'need');
  }, [pharmacy]);

  const [medicinesExpanded, setMedicinesExpanded] = useState(false);

  if (!pharmacy) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" dir={dir}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-muted-foreground font-medium">
            {ar ? 'الصيدلية غير موجودة' : 'Pharmacie introuvable'}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold"
          >
            {ar ? 'رجوع' : 'Retour'}
          </button>
        </div>
      </div>
    );
  }

  const displayName = ar ? pharmacy.nameAr : pharmacy.nameFr;
  const altName = ar ? pharmacy.nameFr : pharmacy.nameAr;

  const handleCall = () => { window.location.href = `tel:${pharmacy.phone}`; };
  const handleOpenMaps = () => {
    if (pharmacy.location) {
      const { lat, lng } = pharmacy.location;
      window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
    } else {
      const q = encodeURIComponent(`${pharmacy.nameAr}, ${pharmacy.address}, ${pharmacy.wilaya}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-28" dir={dir}>

      {/* ── Sticky header ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border/60">
        <div className="px-4 pt-4 pb-3 flex items-center gap-3 bg-gradient-to-b from-blue-500/10 to-blue-500/5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-background/80 flex items-center justify-center shadow-sm flex-shrink-0"
          >
            <ArrowLeft className={cn('w-5 h-5', dir === 'rtl' && 'rotate-180')} />
          </motion.button>

          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-blue-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-blue-500 leading-tight line-clamp-1">
              {displayName}
            </h1>
            <p className="text-xs text-muted-foreground truncate">{altName}</p>
          </div>

          {pharmacy.isVerified && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 text-[11px] font-bold border border-blue-500/20 flex-shrink-0">
              <ShieldCheck className="w-3 h-3" />
              {ar ? 'موثوقة' : 'Agréée'}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">

        {/* ── Info card ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-4 space-y-3"
        >
          <InfoRow icon={MapPin}    label={ar ? 'الولاية' : 'Wilaya'}    value={pharmacy.wilaya} />
          <InfoRow icon={MapPin}    label={ar ? 'العنوان' : 'Adresse'}   value={pharmacy.address} />
          <InfoRow icon={Phone}     label={ar ? 'الهاتف' : 'Téléphone'}  value={pharmacy.phone} dir="ltr" />
          {pharmacy.location && (
            <InfoRow icon={Navigation}
              label={ar ? 'إحداثيات GPS' : 'Coordonnées GPS'}
              value={`${pharmacy.location.lat.toFixed(5)}, ${pharmacy.location.lng.toFixed(5)}`}
              dir="ltr"
            />
          )}
        </motion.div>

        {/* ── Action buttons ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex gap-3"
        >
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenMaps}
            className="flex-1 h-12 rounded-xl bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-blue-500/25"
          >
            <Navigation className="w-4 h-4" />
            {ar ? 'فتح في الخرائط' : 'Ouvrir dans Maps'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleCall}
            className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center flex-shrink-0 hover:border-blue-500/40 hover:text-blue-500 transition-colors"
          >
            <Phone className="w-4 h-4" />
          </motion.button>
        </motion.div>

        {/* ── Medicines section ──────────────────────────────────────── */}
        {/* Only rendered on this detail page — NEVER on the pharmacy list */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl overflow-hidden"
        >
          {/* Section header — tap to expand/collapse */}
          <button
            onClick={() => setMedicinesExpanded(v => !v)}
            className="w-full flex items-center justify-between px-4 py-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Pill className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-start">
                <p className="text-sm font-bold text-foreground">
                  {ar ? 'الأدوية المتاحة' : 'Médicaments disponibles'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {medicines.length > 0
                    ? `${medicines.length} ${ar ? 'دواء' : 'médicament' + (medicines.length > 1 ? 's' : '')}`
                    : (ar ? 'لا توجد أدوية حالياً' : 'Aucun médicament pour l\'instant')}
                </p>
              </div>
            </div>

            <div className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
              medicinesExpanded ? 'bg-emerald-500/10 text-emerald-500' : 'bg-secondary text-muted-foreground'
            )}>
              {medicinesExpanded
                ? <ChevronUp className="w-4 h-4" />
                : <ChevronDown className="w-4 h-4" />
              }
            </div>
          </button>

          {/* Medicines list — shown only when expanded */}
          <AnimatePresence initial={false}>
            {medicinesExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="border-t border-border/60 px-4 pb-4 pt-3 space-y-3">
                  {medicines.length > 0 ? (
                    medicines.map(med => (
                      <FeedCard
                        key={med.id}
                        medicine={med}
                        onCall={phone => { window.location.href = `tel:${phone}`; }}
                      />
                    ))
                  ) : (
                    <div className="py-8 flex flex-col items-center gap-2 text-center">
                      <AlertCircle className="w-8 h-8 text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">
                        {ar
                          ? 'لا توجد أدوية مسجلة حالياً في هذه الصيدلية'
                          : 'Aucun médicament enregistré dans cette pharmacie pour l\'instant'}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Guidance note ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="p-4 rounded-xl bg-blue-500/8 border border-blue-500/15"
        >
          <p className="text-xs text-center text-muted-foreground leading-relaxed">
            {ar
              ? '💊 قم بتسليم الدواء مباشرة للصيدلية. ستتولى الصيدلية التحقق والتسجيل.'
              : '💊 Remettez le médicament directement à la pharmacie. Elle gérera la vérification et l\'enregistrement.'}
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default PharmacyDetail;
