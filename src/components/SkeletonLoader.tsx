import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';

interface SkeletonLoaderProps {
  count?: number;
}

const SkeletonLoader = ({ count = 3 }: SkeletonLoaderProps) => {
  const { dir } = useLanguage();

  return (
    <div className="space-y-3" dir={dir}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="p-4 rounded-2xl bg-secondary/50 border border-border"
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="h-5 bg-secondary rounded-lg w-3/4 mb-2 animate-pulse"></div>
              <div className="h-4 bg-secondary rounded-lg w-1/2 animate-pulse"></div>
            </div>
            <div className="h-6 w-16 bg-secondary rounded-full animate-pulse"></div>
          </div>

          {/* Badges */}
          <div className="flex gap-2 mb-3">
            <div className="h-5 w-12 bg-secondary rounded-full animate-pulse"></div>
            <div className="h-5 w-16 bg-secondary rounded-full animate-pulse"></div>
            <div className="h-5 w-20 bg-secondary rounded-full animate-pulse"></div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 mb-3">
            <div className="h-4 w-4 bg-secondary rounded animate-pulse"></div>
            <div className="h-4 bg-secondary rounded-lg w-2/3 animate-pulse"></div>
          </div>

          {/* Button */}
          <div className="h-11 bg-secondary rounded-xl animate-pulse"></div>
        </motion.div>
      ))}
    </div>
  );
};

export default SkeletonLoader;
