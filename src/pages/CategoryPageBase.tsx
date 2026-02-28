/**
 * CategoryPageBase.tsx — M3 Medical Redesign v2
 *
 * Pure UI shell — ZERO category-specific logic.
 *
 * Changes from v1:
 *   - Flat header (no gradient) using surface-1
 *   - Standardized m3-search-bar (rounded-full, consistent with Home)
 *   - Chip rail: no emoji labels, icon-only leading icons in chips
 *   - Sort as a filter-chip style button (not a chevron text button)
 *   - RTL: logical CSS properties (ps-/pe-/ms-/me-) throughout
 *   - Tablet: max-w-2xl centered content
 */

import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Search, X, SlidersHorizontal,
  AlertCircle,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SkeletonLoader from '@/components/SkeletonLoader';
import EmptyState from '@/components/EmptyState';
import BottomNav from '@/components/ui/BottomNav';
import { CategoryMeta } from '@/lib/categoryConfigs';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// QuickChip — M3 filter chip (no emojis, clean label)
// ─────────────────────────────────────────────────────────────────────────────

export const QuickChip = ({
  label, active, onPress, onRemove, icon: ChipIcon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  onRemove?: () => void;
  icon?: React.ElementType;
}) => (
  <motion.button
    whileTap={{ scale: 0.94 }}
    onClick={onPress}
    className={cn(
      active ? 'm3-filter-chip-active' : 'm3-filter-chip-idle',
    )}
  >
    {ChipIcon && <ChipIcon className="w-3.5 h-3.5 flex-shrink-0" />}
    <span>{label}</span>
    {active && onRemove && (
      <span
        onClick={e => { e.stopPropagation(); onRemove(); }}
        className="w-3.5 h-3.5 rounded-full bg-current/20 flex items-center justify-center flex-shrink-0 opacity-70 hover:opacity-100"
      >
        <X className="w-2 h-2" />
      </span>
    )}
  </motion.button>
);

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

export interface CategoryPageBaseProps {
  meta: CategoryMeta;
  results: unknown[];
  renderItem: (item: unknown, index: number) => React.ReactNode;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  onResetFilters: () => void;
  sortLabel: string;
  quickChips: React.ReactNode;
  filterSheet: React.ReactNode;
}

// ─────────────────────────────────────────────────────────────────────────────
// CategoryPageBase
// ─────────────────────────────────────────────────────────────────────────────

const CategoryPageBase = ({
  meta,
  results,
  renderItem,
  isLoading,
  searchQuery,
  onSearchChange,
  activeFilterCount,
  onOpenFilters,
  onResetFilters,
  sortLabel,
  quickChips,
  filterSheet,
}: CategoryPageBaseProps) => {
  const navigate = useNavigate();
  const { dir, language } = useLanguage();
  const ar = language === 'ar';
  const CatIcon = meta.icon;
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Debounce wrapper
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const handleSearch = useCallback((val: string) => {
    setLocalQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onSearchChange(val), 100);
  }, [onSearchChange]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen pb-nav bg-background" dir={dir}>

      {/* ── Sticky Header ─────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 border-b border-border/60" style={{ background: 'hsl(var(--surface-1))' }}>
        <div className="max-w-2xl mx-auto">

          {/* Category title bar */}
          <div className="px-4 pt-4 pb-3 flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full bg-background/80 border border-border flex items-center justify-center shadow-sm flex-shrink-0"
              aria-label={ar ? 'رجوع' : 'Retour'}
            >
              <BackIcon className="w-4.5 h-4.5 text-foreground" />
            </motion.button>

            {/* Category icon — tonal container */}
            <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0', meta.iconBg)}>
              <CatIcon className={cn('w-5 h-5', meta.accentColor)} />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-title-sm font-bold text-foreground leading-tight">
                {ar ? meta.titleAr : meta.titleFr}
              </h1>
              <p className="text-xs text-muted-foreground truncate">
                {ar ? meta.subtitleAr : meta.subtitleFr}
              </p>
            </div>

            {/* Result count — right-aligned badge */}
            <div className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-full bg-card border border-border">
              <span className="text-xs font-bold text-foreground">{results.length}</span>
              <span className="text-[11px] text-muted-foreground">{ar ? 'نتيجة' : 'rés.'}</span>
            </div>
          </div>

          {/* M3 Search Bar */}
          <div className="px-4 pb-3">
            <div className={cn(
              'm3-search-bar',
              searchFocused && 'border-primary'
            )}>
              <Search className={cn(
                'w-4 h-4 flex-shrink-0 transition-colors',
                searchFocused ? meta.accentColor : 'text-muted-foreground'
              )} />
              <input
                ref={searchInputRef}
                value={localQuery}
                onChange={e => handleSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder={ar
                  ? `ابحث في ${meta.titleAr}...`
                  : `Rechercher dans ${meta.titleFr}...`}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                dir="auto"
              />
              <AnimatePresence>
                {localQuery && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    onClick={() => {
                      handleSearch('');
                      onSearchChange('');
                      searchInputRef.current?.focus();
                    }}
                    className="w-5 h-5 rounded-full bg-muted flex items-center justify-center flex-shrink-0"
                  >
                    <X className="w-3 h-3 text-muted-foreground" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Filter chip rail — horizontal scroll, no emoji labels */}
          <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-none">

            {/* "Filtres" button — always visible, shows count badge */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onOpenFilters}
              className={cn(
                'm3-filter-chip',
                activeFilterCount > 0
                  ? 'm3-filter-chip-filled'
                  : 'm3-filter-chip-idle'
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{ar ? 'فلاتر' : 'Filtres'}</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-white/25 text-[10px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </motion.button>

            {/* Divider */}
            <div className="w-px h-4 bg-border/60 flex-shrink-0" />

            {/* Category-specific chips (injected) */}
            {quickChips}

            {/* Clear all — only when filters active */}
            <AnimatePresence>
              {activeFilterCount > 0 && (
                <motion.button
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onResetFilters}
                  className="m3-filter-chip-idle text-destructive border-destructive/25 bg-destructive/5"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{ar ? 'مسح' : 'Effacer'}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <div className="px-4 py-4 max-w-2xl mx-auto">

        {/* Result count + sort — inline row */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-sm text-foreground">{results.length}</span>
            {' '}{ar ? 'نتيجة' : 'résultat(s)'}
            {searchQuery && (
              <span className="text-primary font-medium"> · "{searchQuery}"</span>
            )}
          </p>

          {/* Sort label as chip */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onOpenFilters}
            className="m3-filter-chip-idle text-[11px]"
          >
            <span>{sortLabel}</span>
          </motion.button>
        </div>

        {/* Skeleton */}
        {isLoading && <SkeletonLoader count={4} />}

        {/* Results — 1-col mobile / 2-col tablet */}
        {!isLoading && (
          <AnimatePresence mode="popLayout">
            {results.length > 0 ? (
              <motion.div
                className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {results.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.025, ease: [0.2, 0, 0, 1] }}
                  >
                    {renderItem(item, i)}
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <EmptyState
                icon={AlertCircle}
                title={ar ? 'لم نجد نتائج' : 'Aucun résultat'}
                description={
                  searchQuery
                    ? (ar ? 'جرب بحثًا مختلفًا' : 'Essayez une autre recherche')
                    : activeFilterCount > 0
                    ? (ar ? 'جرب تغيير الفلاتر' : 'Modifiez les filtres')
                    : (ar ? 'لا توجد نتائج بعد' : 'Pas encore de résultats')
                }
                actionLabel={
                  searchQuery
                    ? (ar ? 'مسح البحث' : 'Effacer la recherche')
                    : activeFilterCount > 0
                    ? (ar ? 'مسح الفلاتر' : 'Réinitialiser')
                    : undefined
                }
                onAction={
                  searchQuery
                    ? () => { handleSearch(''); onSearchChange(''); }
                    : activeFilterCount > 0
                    ? onResetFilters
                    : undefined
                }
              />
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Per-category filter sheet (injected) */}
      {filterSheet}

      <BottomNav />
    </div>
  );
};

export default CategoryPageBase;
