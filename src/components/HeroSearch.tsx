import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  memo,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, Pill, FlaskConical } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  getAutocompleteSuggestions,
  saveSearchHistory,
  loadSearchHistory,
  clearSearchHistory,
  AutocompleteSuggestion,
  AutocompleteResult,
  SearchCategory,
} from '@/lib/searchEngine';

// ─────────────────────────────────────────────
// CategoryBadge — pill showing result type
// ─────────────────────────────────────────────

interface CategoryBadgeProps {
  category: SearchCategory;
  language: string;
}

const CATEGORY_CONFIG: Record<
  string,
  { emoji: string; ar: string; fr: string; className: string }
> = {
  medicine: {
    emoji: '💊',
    ar: 'دواء',
    fr: 'Médicament',
    className: 'bg-primary/10 text-primary',
  },
  ingredient: {
    emoji: '🧪',
    ar: 'مادة فعالة',
    fr: 'Principe actif',
    className: 'bg-blue-500/10 text-blue-500',
  },
  recent: {
    emoji: '🕐',
    ar: 'بحث سابق',
    fr: 'Récent',
    className: 'bg-muted text-muted-foreground',
  },
};

const CategoryBadge = memo(({ category, language }: CategoryBadgeProps) => {
  const cfg = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.medicine;
  return (
    <span
      className={cn(
        'flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold',
        cfg.className
      )}
    >
      <span>{cfg.emoji}</span>
      <span>{language === 'ar' ? cfg.ar : cfg.fr}</span>
    </span>
  );
});
CategoryBadge.displayName = 'CategoryBadge';

// ─────────────────────────────────────────────
// HighlightMatch — substring highlight
// ─────────────────────────────────────────────

interface HighlightMatchProps {
  text: string;
  start?: number;
  end?: number;
}

const HighlightMatch = memo(({ text, start, end }: HighlightMatchProps) => {
  if (start === undefined || end === undefined || start >= end) {
    return <span>{text}</span>;
  }
  return (
    <>
      <span>{text.slice(0, start)}</span>
      <span className="text-primary font-bold">{text.slice(start, end)}</span>
      <span>{text.slice(end)}</span>
    </>
  );
});
HighlightMatch.displayName = 'HighlightMatch';

// ─────────────────────────────────────────────
// SuggestionItem — memoized row
// ─────────────────────────────────────────────

interface SuggestionItemProps {
  suggestion: AutocompleteSuggestion;
  language: string;
  onClick: () => void;
}

const SuggestionItem = memo(({ suggestion, language, onClick }: SuggestionItemProps) => {
  const isRecent = suggestion.type === 'recent';

  return (
    <button
      onMouseDown={(e) => {
        e.preventDefault(); // prevent blur before click fires
        onClick();
      }}
      className={cn(
        'w-full px-3 py-2.5 flex items-center gap-3 rounded-lg transition-colors text-left',
        'hover:bg-primary/5 focus:bg-primary/5 focus:outline-none'
      )}
    >
      {/* Icon */}
      <span
        className={cn(
          'flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center',
          isRecent
            ? 'bg-muted text-muted-foreground'
            : suggestion.category === 'ingredient'
            ? 'bg-blue-500/15 text-blue-500'
            : 'bg-primary/10 text-primary'
        )}
      >
        {isRecent ? (
          <Clock className="w-3.5 h-3.5" />
        ) : suggestion.category === 'ingredient' ? (
          <FlaskConical className="w-3.5 h-3.5" />
        ) : (
          <Pill className="w-3.5 h-3.5" />
        )}
      </span>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm truncate', isRecent ? 'text-muted-foreground' : 'text-foreground font-medium')}>
          <HighlightMatch
            text={suggestion.label}
            start={suggestion.matchStart}
            end={suggestion.matchEnd}
          />
        </p>
        {suggestion.sublabel && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {suggestion.sublabel}
          </p>
        )}
      </div>

      {/* Category badge */}
      <CategoryBadge category={suggestion.category} language={language} />

      {/* Psychotropic warning */}
      {suggestion.drug?.psy && (
        <span className="flex-shrink-0 text-xs text-destructive font-bold">⚠</span>
      )}
    </button>
  );
});
SuggestionItem.displayName = 'SuggestionItem';

// ─────────────────────────────────────────────
// GroupLabel
// ─────────────────────────────────────────────

const GroupLabel = memo(({ label }: { label: string }) => (
  <p className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none">
    {label}
  </p>
));
GroupLabel.displayName = 'GroupLabel';

// ─────────────────────────────────────────────
// HeroSearch — main component
// ─────────────────────────────────────────────

interface HeroSearchProps {
  onSearch?: (query: string) => void;
  autoFocus?: boolean;
}

const HeroSearch = ({ onSearch, autoFocus = false }: HeroSearchProps) => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();

  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Load history on mount
  useEffect(() => {
    setRecentSearches(loadSearchHistory());
  }, []);

  // Auto-focus
  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  // ── Debounced autocomplete computation (200ms) ─────────────────────────
  const [autocomplete, setAutocomplete] = useState<AutocompleteResult>({
    medicines: [], ingredients: [], recent: [],
  });

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setAutocomplete(getAutocompleteSuggestions('', recentSearches));
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceRef.current = setTimeout(() => {
      setAutocomplete(getAutocompleteSuggestions(query, recentSearches));
      setIsSearching(false);
    }, 200);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, recentSearches]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleSearch = useCallback((searchTerm: string) => {
    if (!searchTerm.trim()) return;
    const updated = saveSearchHistory(searchTerm);
    setRecentSearches(updated);
    setShowDropdown(false);
    setQuery('');
    if (onSearch) {
      onSearch(searchTerm);
    } else {
      navigate(`/category/medicines?q=${encodeURIComponent(searchTerm)}`);
    }
  }, [onSearch, navigate]);

  const handleSuggestionClick = useCallback((suggestion: AutocompleteSuggestion) => {
    const term = suggestion.type === 'ingredient'
      ? (suggestion.drug?.g ?? suggestion.label)
      : suggestion.label;
    handleSearch(term);
  }, [handleSearch]);

  const handleClearHistory = useCallback(() => {
    clearSearchHistory();
    setRecentSearches([]);
    setAutocomplete(prev => ({ ...prev, recent: [] }));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch(query);
    if (e.key === 'Escape') setShowDropdown(false);
  };

  // ── Derived state (memoized) ──────────────────────────────────────────
  const hasContent = useMemo(() => {
    const { medicines, ingredients, recent } = autocomplete;
    return medicines.length + ingredients.length + recent.length > 0;
  }, [autocomplete]);

  const isDropdownVisible = showDropdown && (isSearching || hasContent);

  const labels = useMemo(() => ({
    medicines:   language === 'ar' ? 'الأدوية'             : 'Médicaments',
    ingredients: language === 'ar' ? 'المواد الفعالة'      : 'Principes actifs',
    recent:      language === 'ar' ? 'عمليات البحث الأخيرة': 'Recherches récentes',
    clear:       language === 'ar' ? 'مسح'                 : 'Effacer',
    noResults:   language === 'ar' ? 'لا توجد نتائج'      : 'Aucun résultat',
    typeToSearch:language === 'ar' ? 'ابدأ الكتابة للبحث'  : 'Commencez à taper…',
    searching:   language === 'ar' ? 'جاري البحث...'       : 'Recherche…',
  }), [language]);

  return (
    <div className="relative w-full">
      {/* Input */}
      <div className="relative">
        <Search
          className={cn(
            'absolute top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground',
            dir === 'rtl' ? 'right-4' : 'left-4'
          )}
        />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder={t('search.hero_placeholder')}
          className={cn(
            'h-16 text-lg font-medium input-glass',
            dir === 'rtl' ? 'pr-14 pl-12' : 'pl-14 pr-12'
          )}
          dir={dir}
          autoComplete="off"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className={cn(
              'absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full',
              'bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors',
              dir === 'rtl' ? 'left-3' : 'right-3'
            )}
            aria-label="clear"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isDropdownVisible && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute top-full mt-2 w-full z-50',
              'bg-background/95 backdrop-blur-lg',
              'border border-border rounded-2xl shadow-2xl overflow-hidden'
            )}
          >
            {isSearching ? (
              <div className="px-3 py-5 text-center">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">{labels.searching}</p>
              </div>
            ) : !hasContent ? (
              <div className="px-3 py-6 text-center">
                <Search className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">
                  {query.trim().length >= 2 ? labels.noResults : labels.typeToSearch}
                </p>
              </div>
            ) : (
              <div className="py-1.5">
                {/* Medicines */}
                {autocomplete.medicines.length > 0 && (
                  <div>
                    <GroupLabel label={labels.medicines} />
                    <div className="px-1.5">
                      {autocomplete.medicines.map((s, i) => (
                        <SuggestionItem
                          key={`med-${i}`}
                          suggestion={s}
                          language={language}
                          onClick={() => handleSuggestionClick(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Ingredients */}
                {autocomplete.ingredients.length > 0 && (
                  <div>
                    {autocomplete.medicines.length > 0 && (
                      <div className="mx-3 my-1 border-t border-border" />
                    )}
                    <GroupLabel label={labels.ingredients} />
                    <div className="px-1.5">
                      {autocomplete.ingredients.map((s, i) => (
                        <SuggestionItem
                          key={`ing-${i}`}
                          suggestion={s}
                          language={language}
                          onClick={() => handleSuggestionClick(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent */}
                {autocomplete.recent.length > 0 && (
                  <div>
                    {(autocomplete.medicines.length > 0 || autocomplete.ingredients.length > 0) && (
                      <div className="mx-3 my-1 border-t border-border" />
                    )}
                    <div className="flex items-center justify-between px-3 pt-2 pb-1">
                      <GroupLabel label={labels.recent} />
                      <button
                        onMouseDown={(e) => { e.preventDefault(); handleClearHistory(); }}
                        className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                      >
                        {labels.clear}
                      </button>
                    </div>
                    <div className="px-1.5 pb-1">
                      {autocomplete.recent.map((s, i) => (
                        <SuggestionItem
                          key={`rec-${i}`}
                          suggestion={s}
                          language={language}
                          onClick={() => handleSuggestionClick(s)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HeroSearch;
