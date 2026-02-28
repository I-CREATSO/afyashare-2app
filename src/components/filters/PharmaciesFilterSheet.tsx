/**
 * PharmaciesFilterSheet.tsx
 *
 * Live-apply filter sheet — no Apply button.
 * Every toggle/select change is immediately propagated to the parent
 * via onApply(), which updates results in real time.
 *
 * Allowed filters: Wilaya · Verified only · Has donations · Sort
 * No medicine-specific filters (Condition, Form, Expiry) — those are Medicine entity fields.
 */
import { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, SlidersHorizontal, MapPin, ShieldCheck, Package, ArrowUpDown } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { wilayas } from '@/lib/storage';
import { PharmaciesFilter, DEFAULT_PHARMACIES_FILTER } from '@/lib/categoryConfigs';
import { cn } from '@/lib/utils';

// ── Shared primitives ────────────────────────────────────────────────────────

type PillOpt<T extends string> = { value: T; label: string };
function PillGroup<T extends string>({ options, value, onChange }: {
  options: PillOpt<T>[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map(o => (
        <motion.button key={o.value} whileTap={{ scale: 0.95 }}
          onClick={() => onChange(o.value)}
          className={cn('px-3 py-2.5 rounded-xl text-xs font-semibold border text-center transition-all',
            value === o.value
              ? 'bg-blue-500 text-white border-blue-500 shadow-md shadow-blue-500/20'
              : 'bg-card text-muted-foreground border-border hover:border-blue-400/40'
          )}>
          {o.label}
        </motion.button>
      ))}
    </div>
  );
}

const Sec = memo(({ icon: Icon, title, accentColor = 'text-blue-500', children }: {
  icon: React.ElementType; title: string; accentColor?: string; children: React.ReactNode;
}) => (
  <div className="space-y-3">
    <div className="flex items-center gap-2">
      <Icon className={cn('w-4 h-4 flex-shrink-0', accentColor)} />
      <p className="text-sm font-semibold text-foreground">{title}</p>
    </div>
    {children}
  </div>
));
Sec.displayName = 'Sec';

const Toggle = memo(({ checked, onChange, label, description, accentColor = 'blue' }: {
  checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; accentColor?: string;
}) => (
  <motion.button whileTap={{ scale: 0.98 }} onClick={() => onChange(!checked)}
    className={cn('w-full flex items-center justify-between p-4 rounded-2xl border transition-all',
      checked ? `border-${accentColor}-400/40 bg-${accentColor}-500/5` : 'border-border bg-card hover:bg-secondary/40'
    )}>
    <div className="text-start">
      <p className={cn('text-sm font-semibold', checked ? `text-${accentColor}-500` : 'text-foreground')}>{label}</p>
      {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
    </div>
    <div className={cn('relative w-12 h-6 rounded-full transition-colors flex-shrink-0',
      checked ? `bg-${accentColor}-500` : 'bg-muted')}>
      <motion.div layout className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
        animate={{ left: checked ? '26px' : '4px' }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
    </div>
  </motion.button>
));
Toggle.displayName = 'Toggle';

// ── Main component ───────────────────────────────────────────────────────────

interface Props {
  isOpen: boolean;
  onClose: () => void;
  filters: PharmaciesFilter;
  /** Called immediately on every change — no Apply button */
  onApply: (f: PharmaciesFilter) => void;
  resultCount?: number;
}

const PharmaciesFilterSheet = ({ isOpen, onClose, filters, onApply, resultCount }: Props) => {
  const { dir, language } = useLanguage();
  const ar = language === 'ar';
  // Mirror parent state locally so the sheet feels snappy
  const [local, setLocal] = useState<PharmaciesFilter>(filters);
  useEffect(() => { setLocal(filters); }, [filters]);

  const set = <K extends keyof PharmaciesFilter>(k: K, v: PharmaciesFilter[K]) => {
    const next = { ...local, [k]: v };
    setLocal(next);
    onApply(next);  // ← Live apply: no button needed
  };

  const activeCount = useMemo(() => {
    let n = 0;
    if (local.wilaya !== 'all') n++;
    if (local.verifiedOnly) n++;
    if (local.hasPendingDonations) n++;
    if (local.sortBy !== 'recent') n++;
    return n;
  }, [local]);

  const sortOpts: PillOpt<PharmaciesFilter['sortBy']>[] = [
    { value: 'recent',  label: ar ? '🕐 الأحدث'  : '🕐 Récent'     },
    { value: 'nearest', label: ar ? '📍 الأقرب'  : '📍 Proximité'  },
  ];

  const handleReset = () => {
    setLocal(DEFAULT_PHARMACIES_FILTER);
    onApply(DEFAULT_PHARMACIES_FILTER);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }} onClick={onClose} />

          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl shadow-2xl flex flex-col md:max-w-xl md:mx-auto"
            style={{ maxHeight: '75vh' }}
            dir={dir}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/25" />
            </div>

            {/* Header */}
            <div className="px-5 py-3 flex items-center justify-between flex-shrink-0 border-b border-border/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-sm font-bold">{ar ? 'فلاتر الصيدليات' : 'Filtres pharmacies'}</h2>
                  {activeCount > 0 &&
                    <p className="text-xs text-muted-foreground">{activeCount} {ar ? 'نشط' : 'actif(s)'} · {resultCount} {ar ? 'نتيجة' : 'résultat(s)'}</p>
                  }
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleReset}
                    className="text-xs text-blue-500 font-semibold px-3 py-1.5 rounded-lg bg-blue-500/10">
                    {ar ? 'مسح' : 'Effacer'}
                  </motion.button>
                )}
                <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Scrollable body — filters apply live, no Apply button */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-5 pb-8">

              {/* Wilaya */}
              <Sec icon={MapPin} title={ar ? 'الولاية' : 'Wilaya'}>
                <select value={local.wilaya} onChange={e => set('wilaya', e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-secondary/50 px-3 text-sm text-foreground focus:outline-none focus:border-blue-500 transition-colors">
                  <option value="all">{ar ? '— كل الولايات —' : '— Toutes les wilayas —'}</option>
                  {wilayas.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </Sec>

              {/* Verified */}
              <Sec icon={ShieldCheck} title={ar ? 'التحقق' : 'Vérification'}>
                <Toggle checked={local.verifiedOnly} onChange={v => set('verifiedOnly', v)}
                  label={ar ? 'الصيدليات الموثوقة فقط' : 'Pharmacies vérifiées seulement'}
                  description={ar ? 'معتمدة رسميًا' : 'Officiellement agréées'} />
              </Sec>

              {/* Has donations */}
              <Sec icon={Package} title={ar ? 'التبرعات' : 'Dons'}>
                <Toggle checked={local.hasPendingDonations} onChange={v => set('hasPendingDonations', v)}
                  label={ar ? 'لديها أدوية متاحة' : 'A des médicaments disponibles'}
                  description={ar ? 'صيدليات بها تبرعات حالية' : 'Médicaments actuellement disponibles'} />
              </Sec>

              {/* Sort */}
              <Sec icon={ArrowUpDown} title={ar ? 'ترتيب حسب' : 'Trier par'}>
                <PillGroup options={sortOpts} value={local.sortBy}
                  onChange={v => set('sortBy', v as PharmaciesFilter['sortBy'])} />
              </Sec>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PharmaciesFilterSheet;
