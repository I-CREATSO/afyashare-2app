/**
 * MedicinesFilterSheet.tsx
 *
 * Live-apply filter sheet — no Apply button.
 * Every change is immediately propagated to the parent via onApply().
 * Max height 75vh. Result count in header. Reset without closing.
 *
 * Filters: Wilaya · Condition · Pharmaceutical form · Expiry · Verified · Sort
 */
import { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, SlidersHorizontal, MapPin, Pill, Calendar,
  ShieldCheck, ArrowUpDown, CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { wilayas } from '@/lib/storage';
import { MedicinesFilter, DEFAULT_MEDICINES_FILTER } from '@/lib/categoryConfigs';
import { cn } from '@/lib/utils';

// ── Shared primitives ─────────────────────────────────────────────────────────

type PillOpt<T extends string> = { value: T; label: string };
function PillGroup<T extends string>({
  options, value, onChange, cols = 3,
}: { options: PillOpt<T>[]; value: T; onChange: (v: T) => void; cols?: 2 | 3 | 4 }) {
  return (
    <div className={cn('grid gap-2', cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
      {options.map(o => (
        <motion.button key={o.value} whileTap={{ scale: 0.95 }} onClick={() => onChange(o.value)}
          className={cn('px-2 py-2.5 rounded-xl text-xs font-semibold border text-center transition-all',
            value === o.value
              ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
              : 'bg-card text-muted-foreground border-border hover:border-primary/40'
          )}>
          {o.label}
        </motion.button>
      ))}
    </div>
  );
}

const Sec = memo(({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) => (
  <div className="space-y-3">
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-primary flex-shrink-0" />
      <p className="text-sm font-semibold text-foreground">{title}</p>
    </div>
    {children}
  </div>
));
Sec.displayName = 'Sec';

const Toggle = memo(({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <motion.button whileTap={{ scale: 0.98 }} onClick={() => onChange(!checked)}
    className={cn('w-full flex items-center justify-between p-4 rounded-2xl border transition-all',
      checked ? 'border-primary/30 bg-primary/5' : 'border-border bg-card hover:bg-secondary/40'
    )}>
    <p className={cn('text-sm font-semibold', checked ? 'text-primary' : 'text-foreground')}>{label}</p>
    <div className={cn('relative w-12 h-6 rounded-full transition-colors flex-shrink-0', checked ? 'bg-primary' : 'bg-muted')}>
      <motion.div layout className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
        animate={{ left: checked ? '26px' : '4px' }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
    </div>
  </motion.button>
));
Toggle.displayName = 'Toggle';

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  isOpen: boolean;
  onClose: () => void;
  filters: MedicinesFilter;
  /** Called immediately on every change — no Apply button */
  onApply: (f: MedicinesFilter) => void;
  resultCount?: number;
}

const MedicinesFilterSheet = ({ isOpen, onClose, filters, onApply, resultCount }: Props) => {
  const { dir, language } = useLanguage();
  const ar = language === 'ar';
  const [local, setLocal] = useState<MedicinesFilter>(filters);
  useEffect(() => { setLocal(filters); }, [filters]);

  const set = <K extends keyof MedicinesFilter>(k: K, v: MedicinesFilter[K]) => {
    const next = { ...local, [k]: v };
    setLocal(next);
    onApply(next); // ← Live apply — no button needed
  };

  const activeCount = useMemo(() => {
    let n = 0;
    if (local.wilaya !== 'all')    n++;
    if (local.condition !== 'all') n++;
    if (local.form !== 'all')      n++;
    if (local.expiry !== 'all')    n++;
    if (local.verifiedOnly)        n++;
    if (local.sortBy !== 'recent') n++;
    return n;
  }, [local]);

  const handleReset = () => {
    setLocal(DEFAULT_MEDICINES_FILTER);
    onApply(DEFAULT_MEDICINES_FILTER);
  };

  const condOpts: PillOpt<MedicinesFilter['condition']>[] = [
    { value: 'all',  label: ar ? 'الكل'        : 'Tous'       },
    { value: 'new',  label: ar ? '✅ جديد'      : '✅ Neuf'    },
    { value: 'used', label: ar ? '🔄 مستعمل'   : '🔄 Utilisé' },
  ];

  const formOpts: PillOpt<MedicinesFilter['form']>[] = [
    { value: 'all',       label: ar ? 'الكل'      : 'Tout'       },
    { value: 'tablet',    label: ar ? '💊 أقراص'  : '💊 Comprimé' },
    { value: 'capsule',   label: ar ? '🔵 كبسولات': '🔵 Gélule'   },
    { value: 'sachet',    label: ar ? '📦 أكياس'  : '📦 Sachet'   },
    { value: 'syrup',     label: ar ? '🍶 شراب'   : '🍶 Sirop'    },
    { value: 'injection', label: ar ? '💉 حقن'    : '💉 Injection' },
    { value: 'cream',     label: ar ? '🧴 مرهم'   : '🧴 Crème'    },
    { value: 'drops',     label: ar ? '💧 قطرات'  : '💧 Gouttes'  },
  ];

  const expiryOpts: PillOpt<MedicinesFilter['expiry']>[] = [
    { value: 'all',         label: ar ? 'أي تاريخ' : 'Toute date'   },
    { value: 'month1',      label: ar ? '< شهر'    : '< 1 mois'     },
    { value: 'month3',      label: ar ? '3 أشهر'   : '3 mois'       },
    { value: 'month6',      label: ar ? '6 أشهر'   : '6 mois'       },
    { value: 'not_expiring',label: ar ? 'صالح +'   : 'Valide +'     },
  ];

  const sortOpts: PillOpt<MedicinesFilter['sortBy']>[] = [
    { value: 'recent',     label: ar ? '🕐 الأحدث'      : '🕐 Récent'        },
    { value: 'expiry_soon',label: ar ? '⏰ ينتهي قريبًا': '⏰ Expire bientôt' },
    { value: 'quantity',   label: ar ? '📦 الكمية'      : '📦 Quantité'      },
  ];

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
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h2 className="text-sm font-bold">{ar ? 'فلاتر الأدوية' : 'Filtres médicaments'}</h2>
                  <p className="text-xs text-muted-foreground">
                    {activeCount > 0
                      ? `${activeCount} ${ar ? 'نشط' : 'actif(s)'} · `
                      : ''
                    }
                    {resultCount ?? 0} {ar ? 'نتيجة' : 'résultat(s)'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleReset}
                    className="text-xs text-primary font-semibold px-3 py-1.5 rounded-lg bg-primary/10">
                    {ar ? 'مسح' : 'Effacer'}
                  </motion.button>
                )}
                <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Live-apply body — no Apply button */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-5 pb-8">

              <Sec icon={MapPin} title={ar ? 'الولاية' : 'Wilaya'}>
                <select value={local.wilaya} onChange={e => set('wilaya', e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-secondary/50 px-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
                  <option value="all">{ar ? '— كل الولايات —' : '— Toutes les wilayas —'}</option>
                  {wilayas.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </Sec>

              <Sec icon={CheckCircle2} title={ar ? 'حالة الدواء' : 'État'}>
                <PillGroup options={condOpts} value={local.condition}
                  onChange={v => set('condition', v as MedicinesFilter['condition'])} cols={3} />
              </Sec>

              <Sec icon={Pill} title={ar ? 'الشكل الصيدلاني' : 'Forme'}>
                <PillGroup options={formOpts} value={local.form}
                  onChange={v => set('form', v as MedicinesFilter['form'])} cols={2} />
              </Sec>

              <Sec icon={Calendar} title={ar ? 'تاريخ الانتهاء' : 'Expiration'}>
                <PillGroup options={expiryOpts} value={local.expiry}
                  onChange={v => set('expiry', v as MedicinesFilter['expiry'])} cols={3} />
              </Sec>

              <Sec icon={ShieldCheck} title={ar ? 'التحقق' : 'Vérification'}>
                <Toggle checked={local.verifiedOnly} onChange={v => set('verifiedOnly', v)}
                  label={ar ? 'التبرعات الموثوقة فقط' : 'Dons vérifiés seulement'} />
              </Sec>

              <Sec icon={ArrowUpDown} title={ar ? 'ترتيب حسب' : 'Trier par'}>
                <PillGroup options={sortOpts} value={local.sortBy}
                  onChange={v => set('sortBy', v as MedicinesFilter['sortBy'])} cols={3} />
              </Sec>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MedicinesFilterSheet;
