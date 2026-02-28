/**
 * Home.tsx — M3 Medical Redesign v2
 *
 * Screen Hierarchy:
 *   1. M3 Top App Bar (logo + language toggle, collapses on scroll-down)
 *   2. M3 Search Bar (full-width pill, bilingual)
 *   3. Category Grid (2×2 mobile / 4×1 tablet, tonal containers, no emoji noise)
 *   4. Section Header ("Derniers dons")
 *   5. Feed (m3-card items, tablet: 2-column)
 *   6. M3 Info Banner (medical disclaimer)
 *
 * Design decisions:
 *   - No greeting row: reduces visual clutter
 *   - No filter sheet on Home — entity pages own their filters
 *   - Category cards: tonal container bg, 44dp icon, no sublabel
 *   - FeedCard uses m3-card (no glass blur) for clinical clarity
 *   - Debounced search (100ms) prevents re-render thrashing
 */
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Pill, Building2, Heart, ClipboardList, Search, X, Info } from 'lucide-react';
import { getMedicines, Medicine } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import FeedCard from '@/components/FeedCard';
import SkeletonLoader from '@/components/SkeletonLoader';
import EmptyState from '@/components/EmptyState';
import BottomNav from '@/components/ui/BottomNav';
import { LanguageToggle } from '@/components/LanguageToggle';
import { searchMedicinesUnified } from '@/lib/searchEngine';
import { cn } from '@/lib/utils';

// ─── Category Card ─────────────────────────────────────────────────────────────

interface CatCardProps {
  icon: React.ElementType;
  label: string;
  toneClass: string;
  iconColor: string;
  borderClass: string;
  count?: number;
  onClick: () => void;
}

const CatCard = ({ icon: Icon, label, toneClass, iconColor, borderClass, count, onClick }: CatCardProps) => (
  <motion.button
    onClick={onClick}
    whileTap={{ scale: 0.96 }}
    className={cn(
      'flex flex-col items-start gap-3 p-4 rounded-2xl border text-start w-full',
      'bg-card transition-shadow duration-200 hover:shadow-md active:brightness-95',
      borderClass,
    )}
  >
    {/* Icon container — 44dp M3 tonal */}
    <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', toneClass)}>
      <Icon className={cn('w-5 h-5', iconColor)} />
    </div>

    {/* Label + count */}
    <div className="flex w-full items-end justify-between gap-2">
      <p className="text-sm font-semibold text-foreground leading-tight">{label}</p>
      {count !== undefined && count > 0 && (
        <span className={cn(
          'text-[11px] font-bold px-2 py-0.5 rounded-full flex-shrink-0',
          toneClass, iconColor
        )}>
          {count}
        </span>
      )}
    </div>
  </motion.button>
);

// ─── Home ───────────────────────────────────────────────────────────────────────

const Home = () => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();
  const ar = language === 'ar';

  const [medicines, setMedicines] = useState<Medicine[]>(getMedicines());
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Debounced search query (100ms) to avoid thrashing
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();
  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedQuery(val), 100);
  }, []);

  // Top bar collapse on scroll — native listener (framer-motion useScroll omitted for stability)
  const [topBarVisible, setTopBarVisible] = useState(true);
  const lastScrollY = useRef(0);
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY.current;
      if (delta > 8 && current > 80) setTopBarVisible(false);
      else if (delta < -4) setTopBarVisible(true);
      lastScrollY.current = current;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMedicines(getMedicines());
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => {
      clearTimeout(timer);
      clearTimeout(debounceTimer.current);
    };
  }, []);

  const isSearchMode = Boolean(debouncedQuery.trim());

  const filteredFeed = useMemo<Medicine[]>(() => {
    if (isSearchMode) {
      return searchMedicinesUnified(debouncedQuery, undefined, 50)
        .map(r => r.item as Medicine)
        .filter(m => m.type === 'donor');
    }
    return medicines
      .filter(m => m.type === 'donor')
      .sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime())
      .slice(0, 30);
  }, [medicines, debouncedQuery, isSearchMode]);

  const donorCount = medicines.filter(m => m.type === 'donor').length;

  const feedLabel = isSearchMode
    ? `"${debouncedQuery}"`
    : (ar ? 'آخر التبرعات' : 'Derniers dons');

  return (
    <div className="min-h-screen pb-nav bg-background" dir={dir}>

      {/* ── Sticky Header ──────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 bg-background/96 backdrop-blur-md border-b border-border/50">
        <div className="max-w-2xl mx-auto px-4">

          {/* M3 Top App Bar — collapses on scroll-down */}
          <AnimatePresence initial={false}>
            {topBarVisible && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between pt-4 pb-1">
                  {/* Logo */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Pill className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-base font-bold text-foreground tracking-tight">AfyaShare</span>
                  </div>

                  {/* Language Toggle */}
                  <LanguageToggle />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* M3 Search Bar */}
          <div className="py-3">
            <div className={cn(
              'm3-search-bar px-4',
              searchFocused && 'border-primary'
            )}>
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => handleSearchChange(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder={ar ? 'ابحث عن دواء بالعربية أو الفرنسية…' : 'Rechercher un médicament…'}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                dir="auto"
              />
              <AnimatePresence>
                {searchQuery && (
                  <motion.button
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => { handleSearchChange(''); setDebouncedQuery(''); }}
                    className="m3-icon-btn-standard w-7 h-7 flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="px-4 pt-5 space-y-7 max-w-2xl mx-auto">

        {/* ── Category Grid — hidden during search ───────────────────────── */}
        <AnimatePresence>
          {!isSearchMode && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-title-sm font-semibold text-foreground">
                  {ar ? 'تصفح حسب الفئة' : 'Catégories'}
                </h2>
              </div>

              {/* 2×2 mobile / 4×1 tablet */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <CatCard
                  icon={Pill}
                  label={ar ? 'الأدوية' : 'Médicaments'}
                  toneClass="bg-primary/10"
                  iconColor="text-primary"
                  borderClass="border-primary/15"
                  count={donorCount}
                  onClick={() => navigate('/category/medicines')}
                />
                <CatCard
                  icon={Building2}
                  label={ar ? 'الصيدليات' : 'Pharmacies'}
                  toneClass="bg-blue-500/10"
                  iconColor="text-blue-500"
                  borderClass="border-blue-200"
                  onClick={() => navigate('/category/pharmacies')}
                />
                <CatCard
                  icon={Heart}
                  label={ar ? 'الجمعيات' : 'Associations'}
                  toneClass="bg-rose-500/10"
                  iconColor="text-rose-500"
                  borderClass="border-rose-200"
                  onClick={() => navigate('/category/associations')}
                />
                <CatCard
                  icon={ClipboardList}
                  label={ar ? 'الاحتياجات' : 'Besoins'}
                  toneClass="bg-amber-500/10"
                  iconColor="text-amber-600"
                  borderClass="border-amber-200"
                  onClick={() => navigate('/category/needs')}
                />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Feed Section ──────────────────────────────────────────────── */}
        <section className="space-y-4">
          {/* Section header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* Teal accent line */}
              <div className="w-1 h-5 rounded-full bg-primary flex-shrink-0" />
              <div>
                <h2 className="text-title-sm font-semibold text-foreground">{feedLabel}</h2>
                {isSearchMode && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {filteredFeed.length} {ar ? 'نتيجة' : 'résultat(s)'}
                  </p>
                )}
              </div>
            </div>
            {!isSearchMode && (
              <span className="text-xs text-muted-foreground font-medium">
                {filteredFeed.length} {ar ? 'دواء' : 'dons'}
              </span>
            )}
          </div>

          {/* Loading skeletons */}
          {isLoading && <SkeletonLoader count={4} />}

          {/* Results */}
          {!isLoading && (
            <>
              <div className="space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
                <AnimatePresence mode="popLayout">
                  {filteredFeed.length > 0 ? (
                    filteredFeed.map((medicine, i) => (
                      <motion.div
                        key={medicine.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.22, delay: Math.min(i * 0.04, 0.3) }}
                      >
                        <FeedCard
                          medicine={medicine}
                          onCall={phone => { window.location.href = `tel:${phone}`; }}
                        />
                      </motion.div>
                    ))
                  ) : (
                    <div className="col-span-2">
                      <EmptyState
                        icon={Pill}
                        title={isSearchMode
                          ? (ar ? 'لا توجد نتائج' : 'Aucun résultat')
                          : (ar ? 'لا توجد تبرعات' : 'Aucun don disponible')
                        }
                        description={isSearchMode
                          ? (ar ? 'حاول كلمة مختلفة' : 'Essayez un autre mot')
                          : (ar ? 'كن أول من يشارك دواء!' : 'Soyez le premier à partager!')
                        }
                        actionLabel={isSearchMode ? (ar ? 'مسح البحث' : 'Effacer') : undefined}
                        onAction={isSearchMode ? () => { handleSearchChange(''); setDebouncedQuery(''); } : undefined}
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </section>

        {/* ── M3 Info Banner — Medical Disclaimer ─────────────────────── */}
        <motion.div
          className="m3-info-banner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            {ar
              ? 'هذه المنصة لمشاركة الأدوية التبرعية فقط. استشر طبيبك دائمًا قبل استخدام أي دواء.'
              : 'Cette plateforme est uniquement dédiée au partage de médicaments. Consultez toujours votre médecin avant usage.'
            }
          </p>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Home;
