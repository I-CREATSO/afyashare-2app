import { useState, useRef, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, AlertTriangle, CheckCircle } from 'lucide-react';
import { MinifiedDrug, getFormDisplay } from '@/lib/algerianDrugs';
import { useLanguage } from '@/context/LanguageContext';
import { Input } from '@/components/ui/input';
import { searchDrugs } from '@/lib/searchEngine';

interface MedicineAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelectDrug?: (drug: MinifiedDrug) => void;
  placeholder?: string;
  className?: string;
}

const MedicineAutocomplete = memo(({
  value,
  onChange,
  onSelectDrug,
  placeholder,
  className = '',
}: MedicineAutocompleteProps) => {
  const { language } = useLanguage();
  const [suggestions, setSuggestions] = useState<MinifiedDrug[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Debounced search via searchEngine (200ms)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setSelectedIndex(-1);
      return;
    }

    debounceRef.current = setTimeout(() => {
      const results = searchDrugs(value, 8);
      const drugs = results.map(r => r.item as MinifiedDrug);
      setSuggestions(drugs);
      setShowSuggestions(drugs.length > 0);
      setSelectedIndex(-1);
    }, 200);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectDrug = useCallback(
    (drug: MinifiedDrug) => {
      onChange(drug.n);
      setShowSuggestions(false);
      if (onSelectDrug) onSelectDrug(drug);
    },
    [onChange, onSelectDrug]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelectDrug(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <Input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setShowSuggestions(true);
          }}
          placeholder={placeholder}
          className={`${className} pr-10`}
          autoComplete="off"
        />
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            ref={suggestionsRef}
            className="absolute z-50 w-full mt-2 bg-background border border-border rounded-xl shadow-2xl overflow-hidden"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <div className="max-h-80 overflow-y-auto">
              {suggestions.map((drug, index) => {
                const form = getFormDisplay(drug.f);
                return (
                  <button
                    key={drug.id}
                    onClick={() => handleSelectDrug(drug)}
                    className={`w-full text-left px-4 py-3 border-b border-border last:border-b-0 transition-colors ${
                      index === selectedIndex
                        ? 'bg-primary/10'
                        : 'hover:bg-secondary'
                    } ${drug.psy ? 'bg-destructive/5' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {/* Brand Name */}
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-foreground truncate">
                            {drug.n}
                          </p>
                          {drug.psy && (
                            <span className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/15 text-destructive">
                              <AlertTriangle className="w-3 h-3" />
                              {language === 'ar' ? 'مقيد' : 'Restreint'}
                            </span>
                          )}
                        </div>

                        {/* Active Ingredient */}
                        <p className="text-sm text-primary font-medium truncate mb-1">
                          {drug.g}
                        </p>

                        {/* Dosage + Form */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                            {drug.d}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {language === 'ar' ? form.ar : form.fr}
                          </span>
                        </div>
                      </div>
                      {!drug.psy && (
                        <CheckCircle className="w-4 h-4 text-success flex-shrink-0 mt-1" />
                      )}
                    </div>

                    {drug.psy && (
                      <p className="text-xs text-destructive mt-2">
                        {language === 'ar'
                          ? '⚠️ لا يمكن التبرع بالأدوية المقيدة'
                          : '⚠️ Médicaments restreints non autorisés'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

MedicineAutocomplete.displayName = 'MedicineAutocomplete';

export default MedicineAutocomplete;
