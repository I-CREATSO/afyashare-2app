import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, SlidersHorizontal, Search, X,
  Pill, Building2, Heart, ShieldCheck, MapPin,
  AlertCircle, ChevronDown,
} from 'lucide-react';
import { getMedicines, Medicine, wilayas } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import FeedCard from '@/components/FeedCard';
import FilterSheet, { FilterOptions, DEFAULT_FILTERS } from '@/components/FilterSheet';
import SkeletonLoader from '@/components/SkeletonLoader';
import BottomNav from '@/components/ui/BottomNav';
import EmptyState from '@/components/EmptyState';
import { searchMedicinesUnified } from '@/lib/searchEngine';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type CategoryKey = 'medicines' | 'pharmacies' | 'associations' | 'needs';

interface CategoryConfig {
  icon: React.ElementType;
  titleAr: string;
  titleFr: string;
  color: string;    // Tailwind color class for header accent
  gradient: string; // header gradient
  defaultType: FilterOptions['type'];
  subtitleAr: string;
  subtitleFr: string;
}

const CATEGORY_CONFIG: Record<CategoryKey, CategoryConfig> = {
  medicines: {
    icon: Pill,
    titleAr: 'الأدوية',
    titleFr: 'Médicaments',
    subtitleAr: 'تبرعات الأدوية المتاحة',
    subtitleFr: 'Dons de médicaments disponibles',
    color: 'text-primary',
    gradient: 'from-primary/10 to-primary/5',
    defaultType: 'medicine',
  },
  pharmacies: {
    icon: Building2,
    titleAr: 'الصيدليات',
    titleFr: 'Pharmacies',
    subtitleAr: 'صيدليات معتمدة وموثوقة',
    subtitleFr: 'Pharmacies agréées et vérifiées',
    color: 'text-blue-500',
    gradient: 'from-blue-500/10 to-blue-500/5',
    defaultType: 'pharmacy',
  },
  associations: {
    icon: Heart,
    titleAr: 'الجمعيات',
    titleFr: 'Associations',
    subtitleAr: 'جمعيات خيرية معتمدة',
    subtitleFr: 'Associations caritatives agréées',
    color: 'text-rose-500',
    gradient: 'from-rose-500/10 to-rose-500/5',
    defaultType: 'association',
  },
  needs: {
    icon: ShieldCheck,
    titleAr: 'الاحتياجات',
    titleFr: 'Besoins',
    subtitleAr: 'أدوية محتاجة',
    subtitleFr: 'Médicaments recherchés',
    color: 'text-amber-500',
    gradient: 'from-amber-500/10 to-amber-500/5',
    defaultType: 'all',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Pill-shaped quick filter chip
// ─────────────────────────────────────────────────────────────────────────────

const QuickChip = ({
  label, active, onPress, onRemove,
}: { label: string; active: boolean; onPress: () => void; onRemove?: () => void }) => (
  <motion.button
    whileTap={{ scale: 0.94 }}
    onClick={onPress}
    className={cn(
      'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all flex-shrink-0',
      active
        ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/30'
        : 'bg-card text-muted-foreground border-border hover:border-primary/40'
    )}
  >
    {label}
    {active && onRemove && (
      <span
        onClick={e => { e.stopPropagation(); onRemove(); }}
        className="w-3.5 h-3.5 rounded-full bg-white/20 flex items-center justify-center"
      >
        <X className="w-2 h-2" />
      </span>
    )}
  </motion.button>
);

// ─────────────────────────────────────────────────────────────────────────────
// CategoryPage — Dubizzle-inspired category filter + search page
// ─────────────────────────────────────────────────────────────────────────────

const CategoryPage = () => {
  const { category = 'medicines' } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { dir, language } = useLanguage();
  const ar = language === 'ar';

  const cat = (CATEGORY_CONFIG[category as CategoryKey] ?? CATEGORY_CONFIG.medicines);
  const CatIcon = cat.icon;

  // ── Data ─────────────────────────────────────────────────────────────────
  const allMedicines = useMemo(() => getMedicines(), []);

  // ── State ────────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    ...DEFAULT_FILTERS,
    type: cat.defaultType,
  });
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Simulate loading skeleton on mount
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(t);
  }, []);

  // ── Filtered feed ─────────────────────────────────────────────────────────
  const filteredFeed = useMemo<Medicine[]>(() => {
    let pool: Medicine[];

    if (searchQuery.trim().length >= 2) {
      pool = searchMedicinesUnified(
        searchQuery,
        filters.wilaya !== 'all' ? filters.wilaya : undefined,
        80
      ).map(r => r.item as Medicine);
    } else {
      pool = [...allMedicines];
    }

    // Category pre-filter
    if (category === 'pharmacies') {
      pool = pool.filter(m => m.isVerified || m.type === 'pharmacy');
    } else if (category === 'associations') {
      pool = pool.filter(m => m.type === 'donor' && !m.isVerified);
    } else if (category === 'medicines') {
      pool = pool.filter(m => m.type === 'donor');
    }

    // Apply advanced filters
    if (filters.condition !== 'all')   pool = pool.filter(m => m.condition === filters.condition);
    if (filters.form !== 'all')        pool = pool.filter(m => m.medicineType === filters.form);
    if (filters.wilaya !== 'all')      pool = pool.filter(m => m.wilaya === filters.wilaya);
    if (filters.verifiedOnly)          pool = pool.filter(m => m.isVerified);

    const now = new Date();
    const addMonths = (n: number) => { const d = new Date(); d.setMonth(d.getMonth() + n); return d; };
    if (filters.expiry === 'month1')   pool = pool.filter(m => { if (!m.expiryYear) return false; const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1); return x > now && x <= addMonths(1); });
    if (filters.expiry === 'month3')   pool = pool.filter(m => { if (!m.expiryYear) return false; const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1); return x > now && x <= addMonths(3); });
    if (filters.expiry === 'month6')   pool = pool.filter(m => { if (!m.expiryYear) return false; const x = new Date(+m.expiryYear, (+m.expiryMonth || 12) - 1); return x > now && x <= addMonths(6); });

    // Sort
    if (filters.sortBy === 'expiry_soon') {
      pool = pool.sort((a, b) => {
        const ea = a.expiryYear ? new Date(+a.expiryYear, (+a.expiryMonth || 12) - 1).getTime() : Infinity;
        const eb = b.expiryYear ? new Date(+b.expiryYear, (+b.expiryMonth || 12) - 1).getTime() : Infinity;
        return ea - eb;
      });
    }

    return pool;
  }, [allMedicines, searchQuery, filters, category]);

  // ── Active filter count ───────────────────────────────────────────────────
  const activeCount = useMemo(() => {
    let c = 0;
    if (filters.condition !== 'all')  c++;
    if (filters.form !== 'all')       c++;
    if (filters.wilaya !== 'all')     c++;
    if (filters.verifiedOnly)         c++;
    if (filters.expiry !== 'all')     c++;
    if (filters.sortBy !== 'recent')  c++;
    return c;
  }, [filters]);

  const handleSearch = useCallback((q: string) => setSearchQuery(q), []);
  const handleCall = (phone: string) => { window.location.href = `tel:${phone}`; };
  const handleReset = () => setFilters({ ...DEFAULT_FILTERS, type: cat.defaultType });

  return (
    <div className="min-h-screen pb-28 bg-background" dir={dir}>

      {/* ── Sticky Top Bar ─────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border/60">

        {/* Category header row */}
        <div className={cn('px-4 pt-4 pb-3 flex items-center gap-3 bg-gradient-to-b', cat.gradient)}>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-background/80 flex items-center justify-center shadow-sm flex-shrink-0"
          >
            <ArrowLeft className={cn('w-5 h-5', dir === 'rtl' && 'rotate-180')} />
          </motion.button>

          <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0', cat.color.replace('text-', 'bg-') + '/15')}>
            <CatIcon className={cn('w-5 h-5', cat.color)} />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className={cn('text-base font-bold leading-tight', cat.color)}>
              {ar ? cat.titleAr : cat.titleFr}
            </h1>
            <p className="text-xs text-muted-foreground truncate">
              {ar ? cat.subtitleAr : cat.subtitleFr}
            </p>
          </div>

          <span className="text-sm font-bold text-foreground flex-shrink-0">
            {filteredFeed.length} {ar ? 'نتيجة' : 'résultats'}
          </span>
        </div>

        {/* Search bar */}
        <div className="px-4 pb-3">
          <div className={cn(
            'flex items-center gap-3 px-4 h-12 rounded-2xl border transition-all',
            searchFocused
              ? 'border-primary shadow-md shadow-primary/10 bg-background'
              : 'border-border bg-secondary/50'
          )}>
            <Search className={cn('w-4 h-4 flex-shrink-0 transition-colors', searchFocused ? cat.color : 'text-muted-foreground')} />
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder={ar
                ? `ابحث في ${cat.titleAr}...`
                : `Rechercher dans ${cat.titleFr}...`}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
              dir="auto"
            />
            <AnimatePresence>
              {searchQuery && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
                  className="w-5 h-5 rounded-full bg-muted-foreground/20 flex items-center justify-center"
                >
                  <X className="w-3 h-3 text-muted-foreground" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Filter chips row — horizontal scroll */}
        <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
          {/* Filter button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilterSheet(true)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border flex-shrink-0 transition-all',
              activeCount > 0
                ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/30'
                : 'bg-card text-foreground border-border'
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {ar ? 'فلاتر' : 'Filtres'}
            {activeCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white/25 text-[10px] flex items-center justify-center font-bold">
                {activeCount}
              </span>
            )}
          </motion.button>

          <div className="w-px h-5 bg-border flex-shrink-0" />

          {/* Quick wilaya chip */}
          {filters.wilaya !== 'all' ? (
            <QuickChip
              label={`📍 ${filters.wilaya}`}
              active
              onPress={() => setShowFilterSheet(true)}
              onRemove={() => setFilters(p => ({ ...p, wilaya: 'all' }))}
            />
          ) : (
            <QuickChip
              label={ar ? '📍 كل الولايات' : '📍 Toutes les wilayas'}
              active={false}
              onPress={() => setShowFilterSheet(true)}
            />
          )}

          {/* Verified chip */}
          <QuickChip
            label={ar ? '✓ موثوق' : '✓ Vérifié'}
            active={filters.verifiedOnly}
            onPress={() => setFilters(p => ({ ...p, verifiedOnly: !p.verifiedOnly }))}
            onRemove={() => setFilters(p => ({ ...p, verifiedOnly: false }))}
          />

          {/* Condition chips */}
          <QuickChip
            label={ar ? '✅ جديد' : '✅ Neuf'}
            active={filters.condition === 'new'}
            onPress={() => setFilters(p => ({ ...p, condition: p.condition === 'new' ? 'all' : 'new' }))}
            onRemove={() => setFilters(p => ({ ...p, condition: 'all' }))}
          />

          {/* Expiry soon chip */}
          <QuickChip
            label={ar ? '⏰ ينتهي قريبًا' : '⏰ Expire bientôt'}
            active={filters.expiry === 'month3'}
            onPress={() => setFilters(p => ({ ...p, expiry: p.expiry === 'month3' ? 'all' : 'month3' }))}
            onRemove={() => setFilters(p => ({ ...p, expiry: 'all' }))}
          />

          {/* Clear all — only show when active */}
          {activeCount > 0 && (
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-destructive border border-destructive/30 bg-destructive/5 flex-shrink-0"
            >
              <X className="w-3 h-3" />
              {ar ? 'مسح' : 'Effacer'}
            </motion.button>
          )}
        </div>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="px-4 py-4">

        {/* Sort / result count bar */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{filteredFeed.length}</span>{' '}
            {ar ? 'نتيجة' : 'résultat(s)'}
            {searchQuery && (
              <span className="text-primary font-medium"> · "{searchQuery}"</span>
            )}
          </p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilterSheet(true)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {ar
              ? filters.sortBy === 'recent' ? 'الأحدث'
              : filters.sortBy === 'expiry_soon' ? 'ينتهي قريبًا'
              : filters.sortBy === 'quantity' ? 'الكمية'
              : 'الأقرب'
              : filters.sortBy === 'recent' ? 'Récent'
              : filters.sortBy === 'expiry_soon' ? 'Expire bientôt'
              : filters.sortBy === 'quantity' ? 'Quantité'
              : 'Proximité'
            }
            <ChevronDown className="w-3.5 h-3.5" />
          </motion.button>
        </div>

        {/* Skeleton loading */}
        {isLoading && <SkeletonLoader count={4} />}

        {/* Results — phone: 1 col, tablet: 2 col */}
        {!isLoading && (
          <AnimatePresence mode="popLayout">
            {filteredFeed.length > 0 ? (
              <motion.div
                className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ staggerChildren: 0.04 }}
              >
                {filteredFeed.map((medicine, i) => (
                  <motion.div
                    key={medicine.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <FeedCard medicine={medicine} onCall={handleCall} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <EmptyState
                icon={AlertCircle}
                title={ar ? 'لم نجد نتائج' : 'Aucun résultat'}
                description={
                  searchQuery
                    ? (ar
                        ? 'جرب بحثًا مختلفًا بالعربية أو الفرنسية'
                        : 'Essayez une autre recherche en arabe ou en français')
                    : activeCount > 0
                    ? (ar
                        ? 'جرب تغيير الفلاتر للحصول على نتائج'
                        : 'Modifiez les filtres pour plus de résultats')
                    : (ar
                        ? 'لا توجد تبرعات في هذه الفئة بعد'
                        : 'Pas encore de dons dans cette catégorie')
                }
                actionLabel={
                  searchQuery
                    ? (ar ? 'مسح البحث' : 'Effacer la recherche')
                    : activeCount > 0
                    ? (ar ? 'مسح الفلاتر' : 'Réinitialiser')
                    : undefined
                }
                onAction={
                  searchQuery
                    ? () => setSearchQuery('')
                    : activeCount > 0
                    ? handleReset
                    : undefined
                }
              />
            )}
          </AnimatePresence>
        )}
      </div>

      {/* ── Filter Bottom Sheet ────────────────────────────────────────────── */}
      <FilterSheet
        isOpen={showFilterSheet}
        onClose={() => setShowFilterSheet(false)}
        filters={filters}
        onApplyFilters={setFilters}
        resultCount={filteredFeed.length}
      />

      <BottomNav />
    </div>
  );
};

export default CategoryPage;
