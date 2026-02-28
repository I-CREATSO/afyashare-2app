/**
 * MedicinesPage.tsx — M3 Redesign v2
 *
 * Route: /category/medicines
 * Chip labels cleaned: icons instead of emojis
 */
import { useMemo, useCallback, useEffect, useState } from 'react';
import { MapPin, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { getMedicines, Medicine } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { useEntityReset } from '@/hooks/useEntityReset';
import { createEntitySlice } from '@/contexts/createEntitySlice';
import CategoryPageBase, { QuickChip } from './CategoryPageBase';
import MedicinesFilterSheet from '@/components/filters/MedicinesFilterSheet';
import FeedCard from '@/components/FeedCard';
import {
  MEDICINES_META,
  MedicinesFilter,
  DEFAULT_MEDICINES_FILTER,
  buildMedicinesQuery,
} from '@/lib/categoryConfigs';

export const MedicinesSlice = createEntitySlice<MedicinesFilter>('Medicines');

const MedicinesInner = () => {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { filters, setFilters, resetFilters, searchQuery, setSearchQuery, setResultCount } =
    MedicinesSlice.useSlice();

  useEntityReset('/category/medicines', resetFilters, 'on_entity_switch');

  const allMedicines = useMemo<Medicine[]>(() => getMedicines(), []);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo<Medicine[]>(
    () => buildMedicinesQuery(allMedicines, searchQuery, filters),
    [allMedicines, searchQuery, filters]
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
        label={ar ? 'Neuf' : 'Neuf'}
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
    <CategoryPageBase
      meta={MEDICINES_META} results={results} renderItem={renderItem}
      isLoading={isLoading} searchQuery={searchQuery} onSearchChange={setSearchQuery}
      activeFilterCount={activeFilterCount} onOpenFilters={() => setShowFilters(true)}
      onResetFilters={resetFilters} sortLabel={sortLabel} quickChips={quickChips}
      filterSheet={
        <MedicinesFilterSheet isOpen={showFilters} onClose={() => setShowFilters(false)}
          filters={filters} onApply={setFilters} resultCount={results.length} />
      }
    />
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
