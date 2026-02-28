import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';

export interface QuickFilter {
  id: string;
  label: string;
  value: string;
  icon?: string;
}

interface QuickFilterChipsProps {
  activeFilters: string[];
  onFilterToggle: (filterId: string) => void;
}

const QuickFilterChips = ({ activeFilters, onFilterToggle }: QuickFilterChipsProps) => {
  const { t } = useLanguage();

  const filters: QuickFilter[] = [
    { id: 'new', label: t('filter.new'), value: 'new' },
    { id: 'used', label: t('filter.used'), value: 'used' },
    { id: 'tablets', label: t('filter.tablets'), value: 'tablet' },
    { id: 'sachets', label: t('filter.sachets'), value: 'sachet' },
    { id: 'pharmacy', label: t('filter.pharmacy'), value: 'pharmacy' },
    { id: 'donor', label: t('filter.donor'), value: 'donor' },
  ];

  const isActive = (filterId: string) => activeFilters.includes(filterId);

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {filters.map((filter, index) => {
        const active = isActive(filter.id);
        
        return (
          <motion.button
            key={filter.id}
            onClick={() => onFilterToggle(filter.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0',
              active
                ? 'bg-primary text-primary-foreground shadow-lg scale-105'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: active ? 1.05 : 1 }}
            transition={{ delay: index * 0.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {filter.label}
          </motion.button>
        );
      })}
    </div>
  );
};

export default QuickFilterChips;
