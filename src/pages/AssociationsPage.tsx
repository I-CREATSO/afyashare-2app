/**
 * AssociationsPage.tsx — M3 Redesign v2
 *
 * Route: /category/associations
 * Smart default: verifiedOnly = true
 * Chip labels cleaned: icons instead of emojis
 */
import { useMemo, useCallback, useEffect, useState } from 'react';
import { MapPin, ShieldCheck, Target, Tag } from 'lucide-react';
import { getCharities, getRequestCountByCharityName, Charity } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { useEntityReset } from '@/hooks/useEntityReset';
import { createEntitySlice } from '@/contexts/createEntitySlice';
import CategoryPageBase, { QuickChip } from './CategoryPageBase';
import AssociationsFilterSheet from '@/components/filters/AssociationsFilterSheet';
import AssociationCard from '@/components/AssociationCard';
import {
  ASSOCIATIONS_META, AssociationsFilter,
  DEFAULT_ASSOCIATIONS_FILTER, buildAssociationsQuery,
} from '@/lib/categoryConfigs';

const ASSOCIATIONS_SMART_DEFAULT: AssociationsFilter = {
  ...DEFAULT_ASSOCIATIONS_FILTER,
  verifiedOnly: true,
};

export const AssociationsSlice = createEntitySlice<AssociationsFilter>('Associations');

const AssociationsInner = () => {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { filters, setFilters, resetFilters, searchQuery, setSearchQuery, setResultCount } =
    AssociationsSlice.useSlice();

  useEntityReset('/category/associations', resetFilters, 'on_entity_switch');

  const allCharities = useMemo<Charity[]>(() => getCharities(), []);

  const requestCounts = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const c of allCharities) {
      map[c.id] = getRequestCountByCharityName(c.nameAr);
    }
    return map;
  }, [allCharities]);

  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setIsLoading(false), 350); return () => clearTimeout(t); }, []);

  const results = useMemo<Charity[]>(
    () => buildAssociationsQuery(allCharities, searchQuery, filters),
    [allCharities, searchQuery, filters]
  );
  useEffect(() => { setResultCount(results.length); }, [results.length, setResultCount]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.wilaya !== 'all') n++;
    if (filters.verifiedOnly !== ASSOCIATIONS_SMART_DEFAULT.verifiedOnly) n++;
    if (filters.activeCampaigns) n++;
    if (filters.charityType !== 'all') n++;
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
        label={ar ? 'معتمدة' : 'Agréée'}
        active={filters.verifiedOnly}
        onPress={() => setFilters(p => ({ ...p, verifiedOnly: !p.verifiedOnly }))}
        onRemove={() => setFilters(p => ({ ...p, verifiedOnly: false }))}
      />
      <QuickChip
        icon={Target}
        label={ar ? 'نشطة' : 'Actives'}
        active={filters.activeCampaigns}
        onPress={() => setFilters(p => ({ ...p, activeCampaigns: !p.activeCampaigns }))}
        onRemove={() => setFilters(p => ({ ...p, activeCampaigns: false }))}
      />
      <QuickChip
        icon={Tag}
        label={
          filters.charityType === 'zakat' ? 'Zakat'
          : filters.charityType === 'ngo' ? 'ONG'
          : filters.charityType === 'charity' ? (ar ? 'خيرية' : 'Caritative')
          : (ar ? 'النوع' : 'Type')
        }
        active={filters.charityType !== 'all'}
        onPress={() => setShowFilters(true)}
        onRemove={() => setFilters(p => ({ ...p, charityType: 'all' }))}
      />
    </>
  );

  const renderItem = useCallback((item: unknown) => {
    const charity = item as Charity;
    return (
      <AssociationCard
        charity={charity}
        requestCount={requestCounts[charity.id] ?? 0}
        onCall={phone => { window.location.href = `tel:${phone}`; }}
      />
    );
  }, [requestCounts]);

  return (
    <CategoryPageBase
      meta={ASSOCIATIONS_META} results={results} renderItem={renderItem}
      isLoading={isLoading} searchQuery={searchQuery} onSearchChange={setSearchQuery}
      activeFilterCount={activeFilterCount} onOpenFilters={() => setShowFilters(true)}
      onResetFilters={resetFilters} sortLabel={sortLabel} quickChips={quickChips}
      filterSheet={
        <AssociationsFilterSheet isOpen={showFilters} onClose={() => setShowFilters(false)}
          filters={filters} onApply={setFilters} resultCount={results.length} />
      }
    />
  );
};

const AssociationsPage = () => (
  <AssociationsSlice.Provider
    defaultFilters={ASSOCIATIONS_SMART_DEFAULT}
    storageKey="filters:associations"
  >
    <AssociationsInner />
  </AssociationsSlice.Provider>
);

export default AssociationsPage;
