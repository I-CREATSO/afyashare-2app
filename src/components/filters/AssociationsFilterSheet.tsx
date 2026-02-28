/**
 * AssociationsFilterSheet.tsx
 *
 * Live-apply filter sheet — no Apply button.
 * Every change is immediately propagated to the parent via onApply().
 *
 * Filters: Wilaya · Verified · Active campaigns · Charity type · Sort
 * No medicine-specific filters.
 */
import { useState, useEffect, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, SlidersHorizontal, MapPin, ShieldCheck, Megaphone, ArrowUpDown, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { wilayas } from '@/lib/storage';
import { AssociationsFilter, DEFAULT_ASSOCIATIONS_FILTER } from '@/lib/categoryConfigs';
import { cn } from '@/lib/utils';

type PillOpt<T extends string> = { value: T; label: string };
function PillGroup<T extends string>({ options, value, onChange, cols = 2 }: {
  options: PillOpt<T>[]; value: T; onChange: (v: T) => void; cols?: 2 | 3 | 4;
}) {
  return (
    <div className={cn('grid gap-2', cols === 4 ? 'grid-cols-4' : cols === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
      {options.map(o => (
        <motion.button key={o.value} whileTap={{ scale: 0.95 }}
          onClick={() => onChange(o.value)}
          className={cn('px-2 py-2.5 rounded-xl text-xs font-semibold border text-center transition-all',
            value === o.value
              ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20'
              : 'bg-card text-muted-foreground border-border hover:border-rose-400/40'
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
      <Icon className="w-4 h-4 text-rose-500 flex-shrink-0" />
      <p className="text-sm font-semibold text-foreground">{title}</p>
    </div>
    {children}
  </div>
));
Sec.displayName = 'Sec';

const Toggle = memo(({ checked, onChange, label, description }: {
  checked: boolean; onChange: (v: boolean) => void; label: string; description?: string;
}) => (
  <motion.button whileTap={{ scale: 0.98 }} onClick={() => onChange(!checked)}
    className={cn('w-full flex items-center justify-between p-4 rounded-2xl border transition-all',
      checked ? 'border-rose-400/40 bg-rose-500/5' : 'border-border bg-card hover:bg-secondary/40'
    )}>
    <div className="text-start">
      <p className={cn('text-sm font-semibold', checked ? 'text-rose-500' : 'text-foreground')}>{label}</p>
      {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
    </div>
    <div className={cn('relative w-12 h-6 rounded-full transition-colors flex-shrink-0', checked ? 'bg-rose-500' : 'bg-muted')}>
      <motion.div layout className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
        animate={{ left: checked ? '26px' : '4px' }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
    </div>
  </motion.button>
));
Toggle.displayName = 'Toggle';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  filters: AssociationsFilter;
  /** Called immediately on every change — no Apply button */
  onApply: (f: AssociationsFilter) => void;
  resultCount?: number;
}

const AssociationsFilterSheet = ({ isOpen, onClose, filters, onApply, resultCount }: Props) => {
  const { dir, language } = useLanguage();
  const ar = language === 'ar';
  const [local, setLocal] = useState<AssociationsFilter>(filters);
  useEffect(() => { setLocal(filters); }, [filters]);

  const set = <K extends keyof AssociationsFilter>(k: K, v: AssociationsFilter[K]) => {
    const next = { ...local, [k]: v };
    setLocal(next);
    onApply(next);  // ← Live apply
  };

  const activeCount = useMemo(() => {
    let n = 0;
    if (local.wilaya !== 'all') n++;
    if (local.verifiedOnly) n++;
    if (local.activeCampaigns) n++;
    if (local.charityType !== 'all') n++;
    if (local.sortBy !== 'recent') n++;
    return n;
  }, [local]);

  const sortOpts: PillOpt<AssociationsFilter['sortBy']>[] = [
    { value: 'recent',  label: ar ? '🕐 الأحدث'  : '🕐 Récent'    },
    { value: 'nearest', label: ar ? '📍 الأقرب'  : '📍 Proximité' },
  ];

  const typeOpts: PillOpt<AssociationsFilter['charityType']>[] = [
    { value: 'all',     label: ar ? 'الكل'   : 'Tous'         },
    { value: 'charity', label: ar ? '❤️ خيري' : '❤️ Carit.'   },
    { value: 'zakat',   label: ar ? '🌙 زكاة' : '🌙 Zakat'    },
    { value: 'ngo',     label: ar ? '🌍 منظمة': '🌍 ONG'       },
  ];

  const handleReset = () => {
    setLocal(DEFAULT_ASSOCIATIONS_FILTER);
    onApply(DEFAULT_ASSOCIATIONS_FILTER);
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
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/25" />
            </div>

            {/* Header */}
            <div className="px-5 py-3 flex items-center justify-between flex-shrink-0 border-b border-border/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-rose-500" />
                </div>
                <div>
                  <h2 className="text-sm font-bold">{ar ? 'فلاتر الجمعيات' : 'Filtres associations'}</h2>
                  {activeCount > 0 &&
                    <p className="text-xs text-muted-foreground">{activeCount} {ar ? 'نشط' : 'actif(s)'} · {resultCount} {ar ? 'نتيجة' : 'résultat(s)'}</p>
                  }
                </div>
              </div>
              <div className="flex items-center gap-2">
                {activeCount > 0 && (
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleReset}
                    className="text-xs text-rose-500 font-semibold px-3 py-1.5 rounded-lg bg-rose-500/10">
                    {ar ? 'مسح' : 'Effacer'}
                  </motion.button>
                )}
                <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                  className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Live-apply body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-5 pb-8">

              {/* Wilaya */}
              <Sec icon={MapPin} title={ar ? 'الولاية' : 'Wilaya'}>
                <select value={local.wilaya} onChange={e => set('wilaya', e.target.value)}
                  className="w-full h-11 rounded-xl border border-border bg-secondary/50 px-3 text-sm text-foreground focus:outline-none focus:border-rose-500 transition-colors">
                  <option value="all">{ar ? '— كل الولايات —' : '— Toutes les wilayas —'}</option>
                  {wilayas.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </Sec>

              {/* Type */}
              <Sec icon={Heart} title={ar ? 'نوع الجمعية' : 'Type'}>
                <PillGroup options={typeOpts} value={local.charityType}
                  onChange={v => set('charityType', v as AssociationsFilter['charityType'])} cols={4} />
              </Sec>

              {/* Verified */}
              <Sec icon={ShieldCheck} title={ar ? 'التحقق' : 'Vérification'}>
                <Toggle checked={local.verifiedOnly} onChange={v => set('verifiedOnly', v)}
                  label={ar ? 'الجمعيات المعتمدة فقط' : 'Associations agréées seulement'}
                  description={ar ? 'مسجلة رسميًا' : 'Enregistrées officiellement'} />
              </Sec>

              {/* Active campaigns */}
              <Sec icon={Megaphone} title={ar ? 'الحملات' : 'Campagnes'}>
                <Toggle checked={local.activeCampaigns} onChange={v => set('activeCampaigns', v)}
                  label={ar ? 'حملات نشطة فقط' : 'Campagnes actives seulement'} />
              </Sec>

              {/* Sort */}
              <Sec icon={ArrowUpDown} title={ar ? 'ترتيب' : 'Trier par'}>
                <PillGroup options={sortOpts} value={local.sortBy}
                  onChange={v => set('sortBy', v as AssociationsFilter['sortBy'])} />
              </Sec>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AssociationsFilterSheet;
