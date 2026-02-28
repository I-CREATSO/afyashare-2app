import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, MapPin, CheckCircle, Info, AlertCircle, Filter } from 'lucide-react';
import { Medicine } from '@/lib/storage';
import { searchMedicinesUnified } from '@/lib/searchEngine';
import { searchDrug, getGenericAlternatives, Drug } from '@/lib/drugDatabase';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/ui/BottomNav';
import FilterSheet, { FilterOptions } from '@/components/FilterSheet';

const Results = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, dir, language } = useLanguage();
  const medicineName = searchParams.get('name') || '';
  const wilaya = searchParams.get('wilaya') || '';

  const [donations, setDonations] = useState<Medicine[]>([]);
  const [filteredDonations, setFilteredDonations] = useState<Medicine[]>([]);
  const [genericAlternatives, setGenericAlternatives] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    type: 'all',
    condition: 'all',
    dosage: '',
    form: 'all',
    source: 'all',
    expiry: 'all',
    wilaya: wilaya && wilaya !== 'all' ? wilaya : 'all',
  });

  useEffect(() => {
    setLoading(true);

    // Step 1: Search donations via bilingual engine (medicine_id pipeline)
    // NEVER uses donation.name text — always goes through drug index
    const donationResults = searchMedicinesUnified(
      medicineName,
      wilaya && wilaya !== 'all' ? wilaya : undefined
    ).map(r => r.item as Medicine);

    setDonations(donationResults);
    setFilteredDonations(donationResults);

    // Step 2: If no donations found, search drug database for generics
    if (donationResults.length === 0) {
      const drugInfo = searchDrug(medicineName);
      if (drugInfo && !drugInfo.isPsychotropic) {
        const alternatives = getGenericAlternatives(drugInfo.activeIngredient);
        setGenericAlternatives(alternatives);
      }
    }

    setLoading(false);
  }, [medicineName, wilaya]);

  // Apply filters whenever they change
  useEffect(() => {
    let filtered = [...donations];

    // Condition filter
    if (filters.condition !== 'all') {
      filtered = filtered.filter(d => d.condition === filters.condition);
    }

    // Form filter
    if (filters.form !== 'all') {
      filtered = filtered.filter(d => d.medicineType === filters.form);
    }

    // Dosage filter
    if (filters.dosage) {
      filtered = filtered.filter(d => 
        d.dosage?.toLowerCase().includes(filters.dosage.toLowerCase())
      );
    }

    // Source filter
    if (filters.source !== 'all') {
      if (filters.source === 'pharmacy') {
        filtered = filtered.filter(d => d.isVerified);
      } else {
        filtered = filtered.filter(d => !d.isVerified);
      }
    }

    // Expiry filter
    if (filters.expiry !== 'all') {
      const now = new Date();
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(now.getMonth() + 3);

      filtered = filtered.filter(d => {
        if (!d.expiryMonth || !d.expiryYear) return filters.expiry === 'not_expiring';
        
        const yr = typeof d.expiryYear  === 'string' ? parseInt(d.expiryYear)  : d.expiryYear;
        const mo = typeof d.expiryMonth === 'string' ? parseInt(d.expiryMonth) : d.expiryMonth;
        const expiryDate = new Date(yr, mo - 1);
        
        if (filters.expiry === 'expiring_soon') {
          return expiryDate <= threeMonthsFromNow && expiryDate >= now;
        } else {
          return expiryDate > threeMonthsFromNow;
        }
      });
    }

    // Wilaya filter
    if (filters.wilaya !== 'all') {
      filtered = filtered.filter(d => d.wilaya === filters.wilaya);
    }

    setFilteredDonations(filtered);
  }, [filters, donations]);

  const handleApplyFilters = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.condition !== 'all') count++;
    if (filters.form !== 'all') count++;
    if (filters.dosage) count++;
    if (filters.source !== 'all') count++;
    if (filters.expiry !== 'all') count++;
    if (filters.wilaya !== 'all') count++;
    return count;
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4 bg-gradient-to-b from-primary/5 to-transparent"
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
            <h1 className="text-2xl font-bold text-foreground">{t('results.title')}</h1>
            <p className="text-sm text-muted-foreground">
              {medicineName} {wilaya && wilaya !== 'all' && `• ${wilaya}`}
            </p>
          </div>
          <button
            onClick={() => setIsFilterOpen(true)}
            className="relative w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
          >
            <Filter className="w-5 h-5" />
            {getActiveFilterCount() > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                {getActiveFilterCount()}
              </span>
            )}
          </button>
        </div>
      </motion.div>

      <div className="px-6">
        {/* Donation Results */}
        {filteredDonations.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-success" />
              {t('results.found')} ({filteredDonations.length})
              {getActiveFilterCount() > 0 && (
                <span className="text-sm text-muted-foreground font-normal">
                  ({language === 'ar' ? 'مفلتر' : 'Filtré'})
                </span>
              )}
            </h2>

            <div className="space-y-3">
              {filteredDonations.map((medicine, index) => (
                <motion.button
                  key={medicine.id}
                  onClick={() => navigate(`/medicine/${medicine.id}`, { state: { medicine } })}
                  className="w-full text-left"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <GlassCard className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-foreground text-lg">
                          {medicine.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
                      </div>
                      {medicine.isVerified && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary/15 text-primary">
                          <CheckCircle className="w-3 h-3" />
                          {t('results.verified')}
                        </span>
                      )}
                    </div>

                    {/* Badges */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {medicine.condition && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          medicine.condition === 'new' 
                            ? 'bg-success/15 text-success' 
                            : 'bg-blue-500/15 text-blue-500'
                        }`}>
                          {medicine.condition === 'new' ? t('results.condition.new') : t('results.condition.used')}
                        </span>
                      )}
                      {medicine.medicineType && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                          {t(`results.type.${medicine.medicineType}`)}
                        </span>
                      )}
                      {medicine.expiryMonth && medicine.expiryYear && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-warning/15 text-warning">
                          {t('results.expiry')} {medicine.expiryMonth}/{medicine.expiryYear}
                        </span>
                      )}
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {medicine.wilaya}
                        {medicine.pharmacyName && ` • ${medicine.pharmacyName}`}
                      </span>
                    </div>

                    {/* Call Button */}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCall(medicine.phone);
                      }}
                      className="w-full btn-primary-gradient h-11"
                    >
                      <Phone className="w-4 h-4 ml-2" />
                      {t('results.call')}
                    </Button>
                  </GlassCard>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Generic Alternatives (Information Only) */}
        {filteredDonations.length === 0 && donations.length === 0 && genericAlternatives.length > 0 && (
          <div>
            {/* Warning Banner */}
            <motion.div
              className="mb-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {t('results.alternatives_info')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t('results.alternatives_desc')}
                  </p>
                </div>
              </div>
            </motion.div>

            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              {t('results.alternatives_title')}
            </h2>

            <div className="space-y-3">
              {genericAlternatives.map((drug, index) => (
                <motion.div
                  key={drug.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <GlassCard className="p-4 border-2 border-blue-500/20">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-foreground">
                          {language === 'ar' ? drug.nameAr : drug.nameFr}
                        </h3>
                        <p className="text-sm text-muted-foreground">{language === 'ar' ? drug.nameFr : drug.nameAr}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/15 text-blue-500">
                        {t('results.alternatives_badge')}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                      <p className="text-xs text-muted-foreground mb-1">{t('results.active_ingredient')}</p>
                      <p className="text-sm font-medium text-foreground">{language === 'ar' ? drug.activeIngredientAr : drug.activeIngredientFr}</p>
                    </div>

                    {drug.alternativeNames && drug.alternativeNames.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-muted-foreground mb-2">{t('results.alt_names')}</p>
                        <div className="flex gap-2 flex-wrap">
                          {drug.alternativeNames.map((alt, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground"
                            >
                              {alt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* Disclaimer */}
            <motion.div
              className="mt-6 p-4 rounded-xl bg-warning/10 border border-warning/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  {t('results.disclaimer')}
                </p>
              </div>
            </motion.div>
          </div>
        )}

        {/* No Results (after filtering) */}
        {filteredDonations.length === 0 && donations.length > 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
              <Filter className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              {language === 'ar' ? 'لا توجد نتائج بهذه الفلاتر' : 'Aucun résultat avec ces filtres'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {language === 'ar' ? 'جرب تغيير الفلاتر للحصول على نتائج أكثر' : 'Essayez de modifier les filtres pour obtenir plus de résultats'}
            </p>
            <Button
              onClick={() => setFilters({
                type: 'all',
                condition: 'all',
                dosage: '',
                form: 'all',
                source: 'all',
                expiry: 'all',
                wilaya: 'all',
              })}
              className="btn-primary-gradient"
            >
              {language === 'ar' ? 'مسح الفلاتر' : 'Effacer les filtres'}
            </Button>
          </motion.div>
        )}

        {/* No Results (no donations at all) */}
        {donations.length === 0 && genericAlternatives.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              {t('results.no_results')}
            </h3>
            <p className="text-muted-foreground mb-6">
              {t('results.no_results_desc')}
            </p>
            <Button
              onClick={() => navigate('/home')}
              className="btn-primary-gradient"
            >
              {t('results.return')}
            </Button>
          </motion.div>
        )}
      </div>

      <FilterSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
      />

      <BottomNav />
    </div>
  );
};

export default Results;
