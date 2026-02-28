/**
 * AssociationDetail.tsx
 *
 * Route: /association/:id
 *
 * This is the ONLY place where Medicine requests for a specific charity
 * are loaded, via getRequestsByCharityName().
 *
 * The list page (/category/associations) NEVER loads Medicine[] — it only
 * receives a plain count number.
 *
 * Sections:
 *  1. Association header (name, type, address, verified)
 *  2. Payment methods (CCP, Baridi, Bank)
 *  3. Donation requests (expandable — lazy loaded here only)
 *  4. Action buttons (Maps, Call)
 */

import { useState, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, MapPin, Phone, Navigation, Heart, ShieldCheck,
  FileText, ChevronDown, ChevronUp, AlertCircle,
  CreditCard, Smartphone, Building,
} from 'lucide-react';
import {
  getCharityById,
  getRequestsByCharityName,
  Charity as CharityType,
  Medicine,
} from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import FeedCard from '@/components/FeedCard';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Type config
// ─────────────────────────────────────────────────────────────────────────────

const TYPE_CONFIG = {
  zakat:   { labelAr: 'صندوق زكاة',          labelFr: 'Fonds Zakat',               emoji: '🌙', color: 'text-amber-600',  bg: 'bg-amber-500/10',  border: 'border-amber-500/20' },
  charity: { labelAr: 'جمعية خيرية',          labelFr: 'Association Caritative',    emoji: '❤️', color: 'text-rose-500',   bg: 'bg-rose-500/10',   border: 'border-rose-500/20'  },
  ngo:     { labelAr: 'منظمة غير حكومية',     labelFr: 'ONG',                       emoji: '🌍', color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20'},
};

// ─────────────────────────────────────────────────────────────────────────────
// Info row helper
// ─────────────────────────────────────────────────────────────────────────────

const InfoRow = ({ icon: Icon, label, value, dir: d }: {
  icon: React.ElementType; label: string; value: string; dir?: string;
}) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border border-border/60">
    <Icon className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground font-medium mb-0.5">{label}</p>
      <p className="text-sm text-foreground font-medium" dir={d ?? 'auto'}>{value}</p>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// AssociationDetail
// ─────────────────────────────────────────────────────────────────────────────

const AssociationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { language, dir } = useLanguage();
  const ar = language === 'ar';

  // Prefer state from navigate(), fallback to lookup by id
  const charity: CharityType | null =
    (location.state?.charity as CharityType | undefined) ||
    (id ? getCharityById(id) : null);

  // Requests loaded HERE — on detail page only, never on the list
  const requests = useMemo<Medicine[]>(() => {
    if (!charity) return [];
    return getRequestsByCharityName(charity.nameAr).filter(m => m.type === 'need');
  }, [charity]);

  const [requestsExpanded, setRequestsExpanded] = useState(false);

  if (!charity) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" dir={dir}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8 text-rose-500" />
          </div>
          <p className="text-muted-foreground font-medium">
            {ar ? 'الجمعية غير موجودة' : 'Association introuvable'}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl bg-rose-500 text-white text-sm font-semibold"
          >
            {ar ? 'رجوع' : 'Retour'}
          </button>
        </div>
      </div>
    );
  }

  const displayName = ar ? charity.nameAr : charity.nameFr;
  const altName     = ar ? charity.nameFr : charity.nameAr;
  const typeConf    = TYPE_CONFIG[charity.type] ?? TYPE_CONFIG.charity;
  const typeLabel   = ar ? typeConf.labelAr : typeConf.labelFr;

  const handleCall     = () => { window.location.href = `tel:${charity.phone}`; };
  const handleOpenMaps = () => {
    if (charity.location) {
      const { lat, lng } = charity.location;
      window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
    } else {
      const q = encodeURIComponent(`${charity.nameAr}, ${charity.address}, ${charity.wilaya}`);
      window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
    }
  };

  const hasCcp   = !!charity.ccpNumber;
  const hasBaridi = !!charity.baridiMobNumber;
  const hasBank  = !!charity.bankDetails;

  return (
    <div className="min-h-screen bg-background pb-28" dir={dir}>

      {/* ── Sticky header ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border/60">
        <div className="px-4 pt-4 pb-3 flex items-center gap-3 bg-gradient-to-b from-rose-500/10 to-rose-500/5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-background/80 flex items-center justify-center shadow-sm flex-shrink-0"
          >
            <ArrowLeft className={cn('w-5 h-5', dir === 'rtl' && 'rotate-180')} />
          </motion.button>

          <div className="w-10 h-10 rounded-2xl bg-rose-500/15 flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 text-rose-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-rose-500 leading-tight line-clamp-1">
              {displayName}
            </h1>
            <p className="text-xs text-muted-foreground truncate">{altName}</p>
          </div>

          {charity.isVerified && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[11px] font-bold border border-rose-500/20 flex-shrink-0">
              <ShieldCheck className="w-3 h-3" />
              {ar ? 'معتمدة' : 'Agréée'}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">

        {/* ── Type badge + description ───────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 flex-wrap"
        >
          <span className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold border',
            typeConf.color, typeConf.bg, typeConf.border
          )}>
            {typeConf.emoji} {typeLabel}
          </span>
          {charity.description && (
            <p className="text-sm text-muted-foreground flex-1 min-w-0">{charity.description}</p>
          )}
        </motion.div>

        {/* ── Info card ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="bg-card border border-border rounded-2xl p-4 space-y-3"
        >
          <InfoRow icon={MapPin} label={ar ? 'الولاية' : 'Wilaya'}     value={charity.wilaya} />
          <InfoRow icon={MapPin} label={ar ? 'العنوان' : 'Adresse'}    value={charity.address} />
          <InfoRow icon={Phone}  label={ar ? 'الهاتف' : 'Téléphone'}   value={charity.phone} dir="ltr" />
        </motion.div>

        {/* ── Payment methods ────────────────────────────────────────── */}
        {(hasCcp || hasBaridi || hasBank) && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.07 }}
            className="bg-card border border-border rounded-2xl p-4"
          >
            <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
              {ar ? 'طرق الدفع' : 'Moyens de paiement'}
            </p>
            <div className="space-y-2.5">
              {hasCcp && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/5 border border-green-500/20">
                  <CreditCard className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">CCP</p>
                    <p className="text-sm font-bold text-foreground" dir="ltr">{charity.ccpNumber}</p>
                  </div>
                </div>
              )}
              {hasBaridi && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
                  <Smartphone className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Baridi Mob</p>
                    <p className="text-sm font-bold text-foreground" dir="ltr">{charity.baridiMobNumber}</p>
                  </div>
                </div>
              )}
              {hasBank && charity.bankDetails && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                  <Building className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">{ar ? 'حساب بنكي' : 'Virement bancaire'}</p>
                    <p className="text-sm font-bold text-foreground">{charity.bankDetails.bankName}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">{charity.bankDetails.accountNumber}</p>
                    <p className="text-xs text-muted-foreground">{charity.bankDetails.accountHolder}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── Action buttons ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3"
        >
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenMaps}
            className="flex-1 h-12 rounded-xl bg-rose-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-rose-500/25"
          >
            <Navigation className="w-4 h-4" />
            {ar ? 'فتح في الخرائط' : 'Ouvrir dans Maps'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleCall}
            className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center flex-shrink-0 hover:border-rose-500/40 hover:text-rose-500 transition-colors"
          >
            <Phone className="w-4 h-4" />
          </motion.button>
        </motion.div>

        {/* ── Donation requests section ─────────────────────────────── */}
        {/* Loaded ONLY here — never on the associations list page */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.13 }}
          className="bg-card border border-border rounded-2xl overflow-hidden"
        >
          {/* Header — tap to expand/collapse */}
          <button
            onClick={() => setRequestsExpanded(v => !v)}
            className="w-full flex items-center justify-between px-4 py-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center">
                <FileText className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-start">
                <p className="text-sm font-bold text-foreground">
                  {ar ? 'طلبات التبرع' : 'Demandes de dons'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {requests.length > 0
                    ? `${requests.length} ${ar ? 'طلب' : 'demande' + (requests.length > 1 ? 's' : '')}`
                    : (ar ? 'لا توجد طلبات حالياً' : 'Aucune demande pour l\'instant')}
                </p>
              </div>
            </div>

            <div className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
              requestsExpanded ? 'bg-rose-500/10 text-rose-500' : 'bg-secondary text-muted-foreground'
            )}>
              {requestsExpanded
                ? <ChevronUp className="w-4 h-4" />
                : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {/* Request list — visible only when expanded */}
          <AnimatePresence initial={false}>
            {requestsExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="border-t border-border/60 px-4 pb-4 pt-3 space-y-3">
                  {requests.length > 0 ? (
                    requests.map(med => (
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
                          ? 'لا توجد طلبات تبرع مسجلة حالياً لهذه الجمعية'
                          : 'Aucune demande de don enregistrée pour cette association'}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default AssociationDetail;
