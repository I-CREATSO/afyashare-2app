/**
 * MedicinesPage.tsx — M3 Redesign v2
 *
 * Route: /category/medicines
 * Chip labels cleaned: icons instead of emojis
 */
import { useMemo, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin, CheckCircle2, Clock, ShieldCheck, Info, AlertCircle } from 'lucide-react';
import { getMedicines, Medicine } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { useEntityReset } from '@/hooks/useEntityReset';
import { createEntitySlice } from '@/contexts/createEntitySlice';
import CategoryPageBase, { QuickChip } from './CategoryPageBase';
import MedicinesFilterSheet from '@/components/filters/MedicinesFilterSheet';
import FeedCard from '@/components/FeedCard';
import GlassCard from '@/components/ui/GlassCard';
import { searchDrug, getGenericAlternatives, Drug } from '@/lib/drugDatabase';
import {
  MEDICINES_META,
  NEEDS_META,
  MedicinesFilter,
  DEFAULT_MEDICINES_FILTER,
  buildMedicinesQuery,
} from '@/lib/categoryConfigs';

export const MedicinesSlice = createEntitySlice<MedicinesFilter>('Medicines');

const MedicinesInner = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const isNeedsRoute = location.pathname.includes('/needs');
  const meta = isNeedsRoute ? NEEDS_META : MEDICINES_META;
  const ar = language === 'ar';
  const { filters, setFilters, resetFilters, searchQuery, setSearchQuery, setResultCount } =
    MedicinesSlice.useSlice();

  useEntityReset('/category/medicines', resetFilters, 'on_entity_switch');

  const allMedicines = useMemo<Medicine[]>(() => getMedicines(), []);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [genericAlternatives, setGenericAlternatives] = useState<Drug[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  // Generic Alternatives logic (ported from deleted Results.tsx)
  useEffect(() => {
    if (!isLoading && results.length === 0 && searchQuery.trim().length >= 2) {
      const drugInfo = searchDrug(searchQuery);
      if (drugInfo && !drugInfo.isPsychotropic) {
        const alternatives = getGenericAlternatives(drugInfo.activeIngredient);
        setGenericAlternatives(alternatives);
      } else {
        setGenericAlternatives([]);
      }
    } else {
      setGenericAlternatives([]);
    }
  }, [results.length, searchQuery, isLoading]);

  const results = useMemo<Medicine[]>(
    () => buildMedicinesQuery(allMedicines, searchQuery, {
      ...filters,
      type: isNeedsRoute ? 'need' : 'donor'
    }),
    [allMedicines, searchQuery, filters, isNeedsRoute]
  );

  useEffect(() => { setResultCount(results.length); }, [results.length, setResultCount]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.wilaya !== 'all')    n++;
    if (filters.condition !== 'all') n++;
    if (filters.form !== 'all')      n++;
    if (filters.expiry !== 'all')    n++;
    if (filters.verifiedOnly)        n++;
    if (filters.sortBy !== 'recent') n++;
    return n;
  }, [filters]);

  const sortLabel = ar
    ? (filters.sortBy === 'expiry_soon' ? 'ينتهي قريبًا' : filters.sortBy === 'quantity' ? 'الكمية' : 'الأحدث')
    : (filters.sortBy === 'expiry_soon' ? 'Expire bientôt' : filters.sortBy === 'quantity' ? 'Quantité' : 'Récent');

  const quickChips = (
    <>
      <QuickChip
        icon={MapPin}
        label={filters.wilaya !== 'all' ? filters.wilaya : (ar ? 'Wilaya' : 'Wilaya')}
        active={filters.wilaya !== 'all'}
        onPress={() => setShowFilters(true)}
        onRemove={() => setFilters(p => ({ ...p, wilaya: 'all' }))}
      />
      <QuickChip
        icon={CheckCircle2}
        label={ar ? 'جديد' : 'Neuf'}
        active={filters.condition === 'new'}
        onPress={() => setFilters(p => ({ ...p, condition: p.condition === 'new' ? 'all' : 'new' }))}
        onRemove={() => setFilters(p => ({ ...p, condition: 'all' }))}
      />
      <QuickChip
        icon={Clock}
        label={ar ? '3 أشهر' : '3 mois'}
        active={filters.expiry === 'month3'}
        onPress={() => setFilters(p => ({ ...p, expiry: p.expiry === 'month3' ? 'all' : 'month3' }))}
        onRemove={() => setFilters(p => ({ ...p, expiry: 'all' }))}
      />
      <QuickChip
        icon={ShieldCheck}
        label={ar ? 'موثوق' : 'Vérifié'}
        active={filters.verifiedOnly}
        onPress={() => setFilters(p => ({ ...p, verifiedOnly: !p.verifiedOnly }))}
        onRemove={() => setFilters(p => ({ ...p, verifiedOnly: false }))}
      />
    </>
  );

  const renderItem = useCallback((item: unknown) => (
    <FeedCard medicine={item as Medicine} onCall={phone => { window.location.href = `tel:${phone}`; }} />
  ), []);

  return (
    <div className="flex flex-col h-full">
      <CategoryPageBase
        meta={meta} results={results} renderItem={renderItem}
        isLoading={isLoading} searchQuery={searchQuery} onSearchChange={setSearchQuery}
        activeFilterCount={activeFilterCount} onOpenFilters={() => setShowFilters(true)}
        onResetFilters={resetFilters} sortLabel={sortLabel} quickChips={quickChips}
        filterSheet={
          <MedicinesFilterSheet isOpen={showFilters} onClose={() => setShowFilters(false)}
            filters={filters} onApply={setFilters} resultCount={results.length} />
        }
      />

      {/* Generic Alternatives (Information Only) — Ported from Results.tsx */}
      {!isLoading && results.length === 0 && genericAlternatives.length > 0 && (
        <div className="px-4 pb-20 -mt-10 relative z-10 space-y-4">
          <motion.div
            className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 shadow-sm"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-foreground mb-1">
                  {ar ? 'بدائل جنيسة مقترحة' : 'Alternatives génériques'}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {ar
                    ? 'لم نجد تبرعات لهذا الدواء، ولكن يمكنك البحث عن هذه البدائل التي تحتوي على نفس المادة الفعالة.'
                    : 'Aucun don trouvé, mais voici des alternatives avec le même principe actif.'}
                </p>
              </div>
            </div>
          </motion.div>

          <div className="space-y-3">
            {genericAlternatives.map((drug, index) => (
              <motion.div
                key={drug.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard className="p-4 border-l-4 border-l-blue-500">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-foreground text-sm">
                        {ar ? drug.nameAr : drug.nameFr}
                      </h3>
                      <p className="text-[10px] text-muted-foreground uppercase font-medium">
                        {ar ? drug.nameFr : drug.nameAr}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-600 border border-blue-500/10">
                      {ar ? 'بديل' : 'ALT'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/40">
                    <AlertCircle className="w-3 h-3 text-amber-500" />
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {ar ? 'المادة الفعالة:' : 'Principe actif:'} <span className="text-foreground">{ar ? drug.activeIngredientAr : drug.activeIngredientFr}</span>
                    </p>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MedicinesPage = () => (
  <MedicinesSlice.Provider
    defaultFilters={DEFAULT_MEDICINES_FILTER}
    storageKey="filters:medicines"
  >
    <MedicinesInner />
  </MedicinesSlice.Provider>
);

export default MedicinesPage;
