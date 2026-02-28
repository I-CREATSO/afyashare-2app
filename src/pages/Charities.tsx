import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowRight, Filter } from 'lucide-react';
import { searchCharities, wilayas, CharityType, Charity } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import CharityCard from '@/components/CharityCard';
import GlassCard from '@/components/ui/GlassCard';
import BottomNav from '@/components/ui/BottomNav';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Charities = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedWilaya, setSelectedWilaya] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<CharityType | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    setTimeout(() => {
      const results = searchCharities(
        selectedWilaya === 'all' ? undefined : selectedWilaya,
        selectedType === 'all' ? undefined : selectedType
      );
      setCharities(results);
      setIsLoading(false);
    }, 300);
  }, [selectedWilaya, selectedType]);

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
          >
            <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-success" />
              <h1 className="text-2xl font-bold text-foreground">{t('charity.title')}</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              {t('charity.subtitle')}
            </p>
          </div>
        </div>

        {/* Filters */}
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">{t('charity.filter')}</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* Wilaya Filter */}
            <Select value={selectedWilaya} onValueChange={setSelectedWilaya}>
              <SelectTrigger className="input-glass h-10">
                <SelectValue placeholder={t('home.wilaya')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('charity.all_wilayas')}</SelectItem>
                {wilayas.map((wilaya) => (
                  <SelectItem key={wilaya} value={wilaya}>
                    {wilaya}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Type Filter */}
            <Select value={selectedType} onValueChange={(value: any) => setSelectedType(value)}>
              <SelectTrigger className="input-glass h-10">
                <SelectValue placeholder={t('charity.all_types')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('charity.all_types')}</SelectItem>
                <SelectItem value="zakat">{t('charity.type.zakat')}</SelectItem>
                <SelectItem value="charity">{t('charity.type.charity')}</SelectItem>
                <SelectItem value="ngo">{t('charity.type.ngo')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </GlassCard>
      </motion.div>

      {/* Results */}
      <div className="px-6 space-y-4">
        {isLoading ? (
          <motion.div
            className="flex flex-col items-center justify-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex gap-2 mb-4">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-3 h-3 rounded-full bg-primary"
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
            <p className="text-muted-foreground">{t('common.loading')}</p>
          </motion.div>
        ) : charities.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              {t('charity.found')} {charities.length}
            </p>
            {charities.map((charity, index) => (
              <CharityCard key={charity.id} charity={charity} index={index} />
            ))}
          </>
        ) : (
          <GlassCard className="p-8 text-center">
            <motion.div
              className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Heart className="w-10 h-10 text-muted-foreground" />
            </motion.div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {t('charity.none_found')}
            </h3>
            <p className="text-muted-foreground text-sm">
              {t('charity.none_desc')}
            </p>
          </GlassCard>
        )}

        {/* Info Box */}
        <motion.div
          className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-sm text-foreground font-semibold mb-2">
            {t('charity.how_to')}
          </p>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>{t('charity.step1')}</li>
            <li>{t('charity.step2')}</li>
            <li>{t('charity.step3')}</li>
          </ul>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Charities;
