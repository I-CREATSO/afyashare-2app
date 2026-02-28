/**
 * FilterSheet.tsx — M3 Medical Redesign v2
 *
 * Changes from v1:
 *   - Removed: 'type' filter (redundant — each entity page is its own type)
 *   - Removed: 'source' filter (replaced by entity routing)
 *   - Emoji labels removed from option pills → clean text only
 *   - Section icons upgraded: proper Lucide icons, no emoji prefix
 *   - PillToggle: refined active state using M3 primary container
 *   - Live result count in CTA with animated number
 *   - WilayaSelector: streamlined, same pattern
 *   - Drag handle: thicker, more visible
 */
import { useState, useMemo, useCallback, memo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, SlidersHorizontal, MapPin, Pill, ShieldCheck,
  Calendar, ArrowUpDown, CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { wilayas } from '@/lib/storage';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface FilterOptions {
  type:       'all' | 'medicine' | 'pharmacy' | 'association';
  condition:  'all' | 'new' | 'used';
  dosage:     string;
  form:       'all' | 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  source:     'all' | 'donor' | 'pharmacy';
  expiry:     'all' | 'month1' | 'month3' | 'month6' | 'not_expiring' | 'expiring_soon';
  wilaya:     string;
  verifiedOnly: boolean;
  sortBy:     'recent' | 'nearest' | 'expiry_soon' | 'quantity';
}

export const DEFAULT_FILTERS: FilterOptions = {
  type:         'all',
  condition:    'all',
  dosage:       '',
  form:         'all',
  source:       'all',
  expiry:       'all',
  wilaya:       'all',
  verifiedOnly: false,
  sortBy:       'recent',
};

interface FilterSheetProps {
  isOpen:          boolean;
  onClose:         () => void;
  filters:         FilterOptions;
  onApplyFilters:  (filters: FilterOptions) => void;
  resultCount?:    number;
}

// ─────────────────────────────────────────────────────────────────────────────
// PILL TOGGLE — M3 selection group
// ─────────────────────────────────────────────────────────────────────────────

interface PillOption<T extends string> { value: T; label: string }
interface PillToggleProps<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (v: T) => void;
  cols?: 2 | 3 | 4;
}

const PillToggle = memo(<T extends string>({ options, value, onChange, cols }: PillToggleProps<T>) => (
  <div className={cn(
    'grid gap-2',
    cols === 2 ? 'grid-cols-2' :
    cols === 3 ? 'grid-cols-3' :
    cols === 4 ? 'grid-cols-4' :
    'flex flex-wrap'
  )}>
    {options.map(opt => (
      <motion.button
        key={opt.value}
        whileTap={{ scale: 0.95 }}
        onClick={() => onChange(opt.value)}
        className={cn(
          'px-3 py-2.5 rounded-xl text-sm font-medium transition-all border text-center',
          value === opt.value
            ? 'border-primary/30 font-semibold'
            : 'bg-card text-muted-foreground border-border hover:border-primary/30 hover:text-foreground'
        )}
        style={value === opt.value ? {
          background: 'hsl(var(--primary-container))',
          color: 'hsl(var(--on-primary-container))',
        } : undefined}
      >
        {opt.label}
      </motion.button>
    ))}
  </div>
));
PillToggle.displayName = 'PillToggle';

// ─────────────────────────────────────────────────────────────────────────────
// SECTION — labelled filter group
// ─────────────────────────────────────────────────────────────────────────────

interface SectionProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}
const Section = memo(({ icon: Icon, title, children }: SectionProps) => (
  <div className="space-y-3">
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-primary flex-shrink-0" />
      <p className="text-sm font-semibold text-foreground">{title}</p>
    </div>
    {children}
  </div>
));
Section.displayName = 'Section';

// ─────────────────────────────────────────────────────────────────────────────
// WILAYA SELECTOR
// ─────────────────────────────────────────────────────────────────────────────

const WilayaSelector = memo(({
  value, onChange, ar,
}: { value: string; onChange: (v: string) => void; ar: boolean }) => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() =>
    wilayas.filter(w => w.toLowerCase().includes(search.toLowerCase()))
  , [search]);

  const popular = ['Alger', 'Oran', 'Constantine', 'Sétif', 'Annaba', 'Blida'];

  return (
    <div className="space-y-3">
      {/* Search input */}
      <div className="relative">
        <MapPin className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={ar ? 'ابحث عن ولاية...' : 'Rechercher une wilaya...'}
          className="w-full h-11 ps-9 pe-4 rounded-xl border text-sm bg-secondary/50 border-border placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
          dir="auto"
        />
      </div>

      {/* Popular chips */}
      {!search && (
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">
            {ar ? 'الأكثر بحثًا' : 'Populaires'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[...popular, 'all'].map(w => (
              <motion.button
                key={w}
                whileTap={{ scale: 0.95 }}
                onClick={() => { onChange(w); setSearch(''); }}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border transition-all',
                  value === w
                    ? 'border-primary/30 font-semibold'
                    : 'bg-secondary text-muted-foreground border-border hover:border-primary/40'
                )}
                style={value === w ? {
                  background: 'hsl(var(--primary-container))',
                  color: 'hsl(var(--on-primary-container))',
                } : undefined}
              >
                {w === 'all' ? (ar ? 'الكل' : 'Toutes') : w}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Search results */}
      {search && (
        <div className="max-h-36 overflow-y-auto rounded-xl border border-border bg-card divide-y divide-border/60">
          {filtered.length > 0 ? filtered.map(w => (
            <button
              key={w}
              onClick={() => { onChange(w); setSearch(''); }}
              className={cn(
                'w-full text-start px-4 py-2.5 text-sm transition-colors',
                value === w
                  ? 'text-primary font-semibold bg-primary/5'
                  : 'text-foreground hover:bg-secondary/60'
              )}
            >
              {value === w && <CheckCircle2 className="inline w-3.5 h-3.5 me-2 text-primary" />}
              {w}
            </button>
          )) : (
            <p className="text-center text-xs text-muted-foreground py-4">
              {ar ? 'لا توجد نتائج' : 'Aucun résultat'}
            </p>
          )}
        </div>
      )}

      {/* Selected badge */}
      {value !== 'all' && !search && (
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            {value}
          </span>
          <button
            onClick={() => onChange('all')}
            className="text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            {ar ? 'إزالة' : 'Retirer'}
          </button>
        </div>
      )}
    </div>
  );
});
WilayaSelector.displayName = 'WilayaSelector';

// ─────────────────────────────────────────────────────────────────────────────
// TOGGLE SWITCH
// ─────────────────────────────────────────────────────────────────────────────

const ToggleSwitch = memo(({
  checked, onChange, label, description,
}: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) => (
  <motion.button
    whileTap={{ scale: 0.98 }}
    onClick={() => onChange(!checked)}
    className={cn(
      'w-full flex items-center justify-between p-4 rounded-2xl border transition-all',
      checked
        ? 'border-primary/30 bg-primary/5'
        : 'border-border bg-card hover:bg-secondary/40'
    )}
  >
    <div className="text-start">
      <p className={cn('text-sm font-semibold', checked ? 'text-primary' : 'text-foreground')}>
        {label}
      </p>
      {description && (
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      )}
    </div>
    {/* M3 Switch Track */}
    <div className={cn(
      'relative w-12 h-6 rounded-full transition-colors flex-shrink-0',
      checked ? 'bg-primary' : 'bg-muted'
    )}>
      <motion.div
        layout
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
        animate={{ left: checked ? '26px' : '4px' }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
      />
    </div>
  </motion.button>
));
ToggleSwitch.displayName = 'ToggleSwitch';

// ─────────────────────────────────────────────────────────────────────────────
// ACTIVE CHIP — removable filter badge
// ─────────────────────────────────────────────────────────────────────────────

const ActiveChip = memo(({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.8 }}
    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-medium"
  >
    <span>{label}</span>
    <button
      onClick={onRemove}
      className="w-3.5 h-3.5 rounded-full bg-primary/20 flex items-center justify-center hover:bg-primary/40 transition-colors"
    >
      <X className="w-2 h-2" />
    </button>
  </motion.div>
));
ActiveChip.displayName = 'ActiveChip';

// ─────────────────────────────────────────────────────────────────────────────
// FILTER SHEET
// ─────────────────────────────────────────────────────────────────────────────

const FilterSheet = ({ isOpen, onClose, filters, onApplyFilters, resultCount }: FilterSheetProps) => {
  const { dir, language } = useLanguage();
  const [local, setLocal] = useState<FilterOptions>(filters);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setLocal(filters); }, [filters]);

  const set = useCallback(<K extends keyof FilterOptions>(key: K, val: FilterOptions[K]) => {
    setLocal(prev => ({ ...prev, [key]: val }));
  }, []);

  const activeCount = useMemo(() => {
    let c = 0;
    if (local.condition !== 'all')  c++;
    if (local.form !== 'all')       c++;
    if (local.expiry !== 'all')     c++;
    if (local.wilaya !== 'all')     c++;
    if (local.verifiedOnly)         c++;
    if (local.sortBy !== 'recent')  c++;
    return c;
  }, [local]);

  const handleApply = () => { onApplyFilters(local); onClose(); };
  const handleReset = () => { setLocal(DEFAULT_FILTERS); };

  const ar = language === 'ar';

  const formOpts = [
    { value: 'all' as const,       label: ar ? 'الكل' : 'Tout' },
    { value: 'tablet' as const,    label: ar ? 'أقراص' : 'Comprimé' },
    { value: 'capsule' as const,   label: ar ? 'كبسولات' : 'Gélule' },
    { value: 'sachet' as const,    label: ar ? 'أكياس' : 'Sachet' },
    { value: 'syrup' as const,     label: ar ? 'شراب' : 'Sirop' },
    { value: 'injection' as const, label: ar ? 'حقن' : 'Injection' },
    { value: 'cream' as const,     label: ar ? 'مرهم' : 'Crème' },
    { value: 'drops' as const,     label: ar ? 'قطرات' : 'Gouttes' },
  ];

  const conditionOpts = [
    { value: 'all' as const,  label: ar ? 'الكل' : 'Tous' },
    { value: 'new' as const,  label: ar ? 'جديد' : 'Neuf' },
    { value: 'used' as const, label: ar ? 'مستعمل' : 'Utilisé' },
  ];

  const expiryOpts = [
    { value: 'all' as const,           label: ar ? 'أي تاريخ' : 'Toute date' },
    { value: 'month1' as const,        label: ar ? '< شهر' : '< 1 mois' },
    { value: 'month3' as const,        label: ar ? '3 أشهر' : '3 mois' },
    { value: 'month6' as const,        label: ar ? '6 أشهر' : '6 mois' },
    { value: 'not_expiring' as const,  label: ar ? 'صالح+' : 'Valide+' },
  ];

  const sortOpts = [
    { value: 'recent' as const,      label: ar ? 'الأحدث' : 'Récent' },
    { value: 'nearest' as const,     label: ar ? 'الأقرب' : 'Proximité' },
    { value: 'expiry_soon' as const, label: ar ? 'ينتهي قريبًا' : 'Expire bientôt' },
    { value: 'quantity' as const,    label: ar ? 'الكمية' : 'Quantité' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Bottom Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl shadow-2xl max-h-[92vh] flex flex-col md:max-w-xl md:mx-auto"
            dir={dir}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          >

            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-0.5 flex-shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-muted-foreground/20" />
            </div>

            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-background border-b border-border/60 px-5 py-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground leading-tight">
                      {ar ? 'تصفية النتائج' : 'Filtrer les résultats'}
                    </h2>
                    {activeCount > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {activeCount} {ar ? 'فلتر نشط' : 'filtre(s) actif(s)'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeCount > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={handleReset}
                      className="text-xs text-primary font-semibold px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
                    >
                      {ar ? 'مسح الكل' : 'Tout effacer'}
                    </motion.button>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <X className="w-4 h-4 text-foreground" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
              <div className="p-5 space-y-6 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">

                {/* 1. Location — full width */}
                <div className="md:col-span-2">
                  <Section icon={MapPin} title={ar ? 'الموقع' : 'Localisation'}>
                    <WilayaSelector value={local.wilaya} onChange={v => set('wilaya', v)} ar={ar} />
                  </Section>
                </div>

                <div className="md:col-span-2 border-t border-border/60" />

                {/* 2. Medicine Form */}
                <Section icon={Pill} title={ar ? 'الشكل الصيدلاني' : 'Forme pharmaceutique'}>
                  <div className="grid grid-cols-2 gap-2">
                    {formOpts.map(opt => (
                      <motion.button
                        key={opt.value}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => set('form', opt.value)}
                        className={cn(
                          'px-3 py-2.5 rounded-xl text-xs font-medium transition-all border text-center',
                          local.form === opt.value
                            ? 'border-primary/30'
                            : 'bg-card text-muted-foreground border-border hover:border-primary/30'
                        )}
                        style={local.form === opt.value ? {
                          background: 'hsl(var(--primary-container))',
                          color: 'hsl(var(--on-primary-container))',
                        } : undefined}
                      >
                        {opt.label}
                      </motion.button>
                    ))}
                  </div>
                </Section>

                {/* 3. Condition */}
                <Section icon={CheckCircle2} title={ar ? 'حالة الدواء' : 'État du médicament'}>
                  <PillToggle
                    options={conditionOpts}
                    value={local.condition}
                    onChange={v => set('condition', v as FilterOptions['condition'])}
                    cols={3}
                  />
                  {local.condition === 'used' && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-amber-600 bg-amber-500/8 rounded-xl px-3 py-2 border border-amber-500/20"
                    >
                      {ar
                        ? 'المستعمل مسموح فقط للكبسولات والأكياس'
                        : 'Utilisé uniquement pour gélules et sachets'}
                    </motion.p>
                  )}
                </Section>

                {/* 4. Expiry */}
                <Section icon={Calendar} title={ar ? 'تاريخ الانتهاء' : "Date d'expiration"}>
                  <PillToggle
                    options={expiryOpts}
                    value={local.expiry}
                    onChange={v => set('expiry', v as FilterOptions['expiry'])}
                    cols={3}
                  />
                </Section>

                {/* 5. Sort */}
                <Section icon={ArrowUpDown} title={ar ? 'ترتيب حسب' : 'Trier par'}>
                  <div className="grid grid-cols-2 gap-2">
                    {sortOpts.map(opt => (
                      <motion.button
                        key={opt.value}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => set('sortBy', opt.value)}
                        className={cn(
                          'px-3 py-2.5 rounded-xl text-xs font-medium transition-all border text-center',
                          local.sortBy === opt.value
                            ? 'border-primary/30'
                            : 'bg-card text-muted-foreground border-border hover:border-primary/30'
                        )}
                        style={local.sortBy === opt.value ? {
                          background: 'hsl(var(--primary-container))',
                          color: 'hsl(var(--on-primary-container))',
                        } : undefined}
                      >
                        {opt.label}
                      </motion.button>
                    ))}
                  </div>
                </Section>

                {/* 6. Verified — full width */}
                <div className="md:col-span-2">
                  <Section icon={ShieldCheck} title={ar ? 'التحقق' : 'Vérification'}>
                    <ToggleSwitch
                      checked={local.verifiedOnly}
                      onChange={v => set('verifiedOnly', v)}
                      label={ar ? 'المحتوى الموثوق فقط' : 'Contenu vérifié seulement'}
                      description={ar
                        ? 'تبرعات مؤكدة من مصادر موثوقة'
                        : 'Dons confirmés par des sources agréées'}
                    />
                  </Section>
                </div>

              </div>
              <div className="h-6" />
            </div>

            {/* Sticky CTA */}
            <div className="flex-shrink-0 bg-background border-t border-border/60 px-5 py-4 space-y-2.5">

              {/* Active filter summary */}
              <AnimatePresence>
                {activeCount > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-wrap gap-1.5 pb-1 overflow-hidden"
                  >
                    {local.wilaya !== 'all' && (
                      <ActiveChip label={local.wilaya} onRemove={() => set('wilaya', 'all')} />
                    )}
                    {local.form !== 'all' && (
                      <ActiveChip label={local.form} onRemove={() => set('form', 'all')} />
                    )}
                    {local.condition !== 'all' && (
                      <ActiveChip label={local.condition} onRemove={() => set('condition', 'all')} />
                    )}
                    {local.expiry !== 'all' && (
                      <ActiveChip label={local.expiry} onRemove={() => set('expiry', 'all')} />
                    )}
                    {local.verifiedOnly && (
                      <ActiveChip
                        label={ar ? 'موثوق' : 'Vérifié'}
                        onRemove={() => set('verifiedOnly', false)}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Apply button */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleApply}
                className="w-full h-14 rounded-2xl text-base font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 flex items-center justify-center gap-3"
              >
                {resultCount !== undefined ? (
                  <>
                    <span>
                      {ar
                        ? `عرض ${resultCount} نتيجة`
                        : `Afficher ${resultCount} résultat${resultCount !== 1 ? 's' : ''}`}
                    </span>
                    {resultCount > 0 && (
                      <motion.span
                        key={resultCount}
                        initial={{ scale: 1.3, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="px-2.5 py-0.5 rounded-full bg-white/20 text-sm font-bold"
                      >
                        {resultCount}
                      </motion.span>
                    )}
                  </>
                ) : (
                  ar ? 'تطبيق الفلاتر' : 'Appliquer les filtres'
                )}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FilterSheet;
