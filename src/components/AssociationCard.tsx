/**
 * AssociationCard.tsx — M3 Medical Redesign v2
 *
 * Changes:
 *   - Removed rose accent stripe (not M3)
 *   - Tonal icon container (Heart, 44dp, rose tint)
 *   - Type + verified badges in M3 tonal chip style
 *   - Request count integrated into badge row
 *   - CTAs: View requests (rose tonal) + Phone icon
 *
 * ISOLATION RULE: This card NEVER imports Medicine data.
 */
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Phone, MapPin, ShieldCheck, Heart, FileText, ChevronRight } from 'lucide-react';
import { Charity } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

interface AssociationCardProps {
  charity: Charity;
  requestCount: number;
  onCall: (phone: string) => void;
}

const TYPE_CONFIG = {
  zakat: {
    labelAr: 'زكاة',
    labelFr: 'Zakat',
    color: 'text-amber-600',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  charity: {
    labelAr: 'خيرية',
    labelFr: 'Caritative',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
  },
  ngo: {
    labelAr: 'م. غير حكومية',
    labelFr: 'ONG',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
};

const AssociationCard = memo(({ charity, requestCount, onCall }: AssociationCardProps) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const ar = language === 'ar';

  const displayName = ar ? charity.nameAr : charity.nameFr;
  const altName = ar ? charity.nameFr : charity.nameAr;
  const typeConf = TYPE_CONFIG[charity.type] ?? TYPE_CONFIG.charity;
  const typeLabel = ar ? typeConf.labelAr : typeConf.labelFr;
  const hasRequests = requestCount > 0;

  const handleViewRequests = () => {
    navigate(`/association/${charity.id}`, { state: { charity } });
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
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 flex items-center justify-center flex-shrink-0 border border-rose-500/15">
            <Heart className="w-5 h-5 text-rose-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-1">
              {displayName}
            </h3>
            <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
              {altName}
            </p>
            {charity.description && (
              <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                {charity.description}
              </p>
            )}
          </div>
        </div>

        {/* ── Row 2: Type + Wilaya + Verified + Requests ── */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Type badge */}
          <span className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border flex-shrink-0',
            typeConf.color, typeConf.bg, typeConf.border
          )}>
            {typeLabel}
          </span>

          {/* Wilaya */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-[11px] font-medium text-foreground border border-border flex-shrink-0">
            <MapPin className="w-2.5 h-2.5" />
            {charity.wilaya}
          </span>

          {/* Verified */}
          {charity.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[11px] font-bold border border-rose-500/20 flex-shrink-0">
              <ShieldCheck className="w-3 h-3" />
              {ar ? 'معتمدة' : 'Agréée'}
            </span>
          )}

          {/* Request count — right-end */}
          <span className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border flex-shrink-0 ms-auto',
            hasRequests
              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
              : 'bg-secondary text-muted-foreground border-border'
          )}>
            <FileText className="w-2.5 h-2.5" />
            {hasRequests
              ? `${requestCount} ${ar ? 'طلب' : (requestCount > 1 ? 'demandes' : 'demande')}`
              : (ar ? 'لا طلبات' : 'Aucun')
            }
          </span>
        </div>

        {/* ── Row 3: CTAs ── */}
        <div className="flex gap-2 pt-1">
          {/* View requests */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleViewRequests}
            className={cn(
              'flex-1 h-10 rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold transition-all',
              hasRequests
                ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-600'
                : 'bg-secondary text-foreground border border-border hover:border-rose-400/40'
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{ar ? 'عرض الطلبات' : 'Voir les demandes'}</span>
            <ChevronRight className={cn('w-3.5 h-3.5 opacity-60', ar && 'rotate-180')} />
          </motion.button>

          {/* Call — icon only */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onCall(charity.phone)}
            aria-label={ar ? 'اتصال' : 'Appeler'}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border border-border bg-secondary text-foreground hover:border-rose-500/40 hover:text-rose-500 transition-colors"
          >
            <Phone className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

AssociationCard.displayName = 'AssociationCard';
export default AssociationCard;
