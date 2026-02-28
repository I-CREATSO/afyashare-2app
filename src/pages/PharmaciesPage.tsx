/**
 * PharmaciesPage.tsx — M3 Redesign v2
 *
 * Route: /category/pharmacies
 * Smart default: verifiedOnly = true
 * Chip labels cleaned: icons instead of emojis
 */
import { useMemo, useCallback, useEffect, useState } from 'react';
import { MapPin, ShieldCheck, Pill } from 'lucide-react';
import { getPharmacies, getMedicineCountByPharmacyName, Pharmacy } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { useEntityReset } from '@/hooks/useEntityReset';
import { createEntitySlice } from '@/contexts/createEntitySlice';
import CategoryPageBase, { QuickChip } from './CategoryPageBase';
import PharmaciesFilterSheet from '@/components/filters/PharmaciesFilterSheet';
import PharmacyCard from '@/components/PharmacyCard';
import {
  PHARMACIES_META, PharmaciesFilter,
  DEFAULT_PHARMACIES_FILTER, buildPharmaciesQuery,
} from '@/lib/categoryConfigs';

const PHARMACIES_SMART_DEFAULT: PharmaciesFilter = {
  ...DEFAULT_PHARMACIES_FILTER,
  verifiedOnly: true,
};

export const PharmaciesSlice = createEntitySlice<PharmaciesFilter>('Pharmacies');

const PharmaciesInner = () => {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { filters, setFilters, resetFilters, searchQuery, setSearchQuery, setResultCount } =
    PharmaciesSlice.useSlice();

  useEntityReset('/category/pharmacies', resetFilters, 'on_entity_switch');

  const allPharmacies = useMemo<Pharmacy[]>(() => getPharmacies(), []);

  const medicineCounts = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const p of allPharmacies) {
      map[p.id] = getMedicineCountByPharmacyName(p.nameAr);
    }
    return map;
  }, [allPharmacies]);

  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setIsLoading(false), 350); return () => clearTimeout(t); }, []);

  const results = useMemo<Pharmacy[]>(
    () => buildPharmaciesQuery(allPharmacies, searchQuery, filters),
    [allPharmacies, searchQuery, filters]
  );
  useEffect(() => { setResultCount(results.length); }, [results.length, setResultCount]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.wilaya !== 'all') n++;
    if (filters.verifiedOnly !== PHARMACIES_SMART_DEFAULT.verifiedOnly) n++;
    if (filters.hasPendingDonations) n++;
    if (filters.sortBy !== 'recent') n++;
    return n;
  }, [filters]);

  const sortLabel = ar
    ? (filters.sortBy === 'nearest' ? 'الأقرب' : 'الأحدث')
    : (filters.sortBy === 'nearest' ? 'Proximité' : 'Récent');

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
        icon={ShieldCheck}
        label={ar ? 'موثوقة' : 'Vérifiée'}
        active={filters.verifiedOnly}
        onPress={() => setFilters(p => ({ ...p, verifiedOnly: !p.verifiedOnly }))}
        onRemove={() => setFilters(p => ({ ...p, verifiedOnly: false }))}
      />
      <QuickChip
        icon={Pill}
        label={ar ? 'لديها أدوية' : 'A des dons'}
        active={filters.hasPendingDonations}
        onPress={() => setFilters(p => ({ ...p, hasPendingDonations: !p.hasPendingDonations }))}
        onRemove={() => setFilters(p => ({ ...p, hasPendingDonations: false }))}
      />
    </>
  );

  const renderItem = useCallback((item: unknown) => {
    const pharmacy = item as Pharmacy;
    return (
      <PharmacyCard
        pharmacy={pharmacy}
        medicineCount={medicineCounts[pharmacy.id] ?? 0}
        onCall={phone => { window.location.href = `tel:${phone}`; }}
      />
    );
  }, [medicineCounts]);

  return (
    <CategoryPageBase
      meta={PHARMACIES_META} results={results} renderItem={renderItem}
      isLoading={isLoading} searchQuery={searchQuery} onSearchChange={setSearchQuery}
      activeFilterCount={activeFilterCount} onOpenFilters={() => setShowFilters(true)}
      onResetFilters={resetFilters} sortLabel={sortLabel} quickChips={quickChips}
      filterSheet={
        <PharmaciesFilterSheet isOpen={showFilters} onClose={() => setShowFilters(false)}
          filters={filters} onApply={setFilters} resultCount={results.length} />
      }
    />
  );
};

const PharmaciesPage = () => (
  <PharmaciesSlice.Provider
    defaultFilters={PHARMACIES_SMART_DEFAULT}
    storageKey="filters:pharmacies"
  >
    <PharmaciesInner />
  </PharmaciesSlice.Provider>
);

export default PharmaciesPage;
