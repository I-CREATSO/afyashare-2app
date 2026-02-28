import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Phone, Building2, Navigation, Info } from 'lucide-react';
import { searchPharmaciesByWilaya, wilayas, Pharmacy } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DonateViaPharmacy = () => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();
  const [selectedWilaya, setSelectedWilaya] = useState('');
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = () => {
    if (selectedWilaya) {
      const results = searchPharmaciesByWilaya(selectedWilaya);
      setPharmacies(results);
      setShowResults(true);
    }
  };

  const handlePharmacyClick = (pharmacy: Pharmacy) => {
    // Navigate to pharmacy donation form instead of detail page
    navigate('/pharmacy-donation-form', { state: { pharmacy } });
  };

  const handleCall = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = `tel:${phone}`;
  };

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
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'التبرع عبر الصيدلية' : 'Donner via Pharmacie'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'ar' ? 'ابحث عن أقرب صيدلية موثقة' : 'Trouvez la pharmacie vérifiée la plus proche'}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="px-6">
        {/* Info Banner */}
        <motion.div
          className="mb-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">
                {language === 'ar' ? 'كيف يعمل؟' : 'Comment ça marche ?'}
              </p>
              <p className="text-xs text-muted-foreground">
                {language === 'ar'
                  ? 'أدخل تفاصيل الأدوية، ثم اذهب إلى الصيدلية لتسليمها. الصيدلية ستؤكد التبرع بمسح رمز QR الخاص بها.'
                  : 'Entrez les détails des médicaments, puis rendez-vous à la pharmacie pour les remettre. La pharmacie confirmera le don en scannant son code QR.'}
              </p>
            </div>
          </div>
        </motion.div>

        {!showResults ? (
          /* Wilaya Selection */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <GlassCard className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {language === 'ar' ? 'اختر الولاية' : 'Sélectionnez la wilaya'}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {language === 'ar' ? 'الولاية' : 'Wilaya'}
                  </label>
                  <Select value={selectedWilaya} onValueChange={setSelectedWilaya}>
                    <SelectTrigger className="input-glass h-12">
                      <SelectValue placeholder={language === 'ar' ? 'اختر الولاية' : 'Choisir la wilaya'} />
                    </SelectTrigger>
                    <SelectContent>
                      {wilayas.map((wilaya) => (
                        <SelectItem key={wilaya} value={wilaya}>
                          {wilaya}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleSearch}
                  disabled={!selectedWilaya}
                  className="w-full btn-primary-gradient h-14 text-lg"
                >
                  <Building2 className="w-5 h-5 ml-2" />
                  {language === 'ar' ? 'البحث عن الصيدليات' : 'Rechercher des pharmacies'}
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          /* Pharmacy Results */
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {language === 'ar' ? `${pharmacies.length} صيدلية موثقة` : `${pharmacies.length} pharmacies vérifiées`}
              </h2>
              <button
                onClick={() => setShowResults(false)}
                className="text-sm text-primary font-medium"
              >
                {language === 'ar' ? 'تغيير الولاية' : 'Changer wilaya'}
              </button>
            </div>

            {pharmacies.length === 0 ? (
              <GlassCard className="p-8 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {language === 'ar' ? 'لا توجد صيدليات موثقة في هذه الولاية' : 'Aucune pharmacie vérifiée dans cette wilaya'}
                </p>
              </GlassCard>
            ) : (
              <div className="space-y-3">
                {pharmacies.map((pharmacy, index) => (
                  <motion.button
                    key={pharmacy.id}
                    onClick={() => handlePharmacyClick(pharmacy)}
                    className="w-full text-left"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <GlassCard className="p-4 hover:bg-primary/5 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-foreground text-lg mb-1">
                            {language === 'ar' ? pharmacy.nameAr : pharmacy.nameFr}
                          </h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {pharmacy.address}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-success/15 text-success flex-shrink-0">
                          <Building2 className="w-3 h-3" />
                          {language === 'ar' ? 'موثقة' : 'Vérifiée'}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={(e) => handleCall(pharmacy.phone, e)}
                          variant="outline"
                          className="flex-1 h-10"
                        >
                          <Phone className="w-4 h-4 ml-2" />
                          {language === 'ar' ? 'اتصال' : 'Appeler'}
                        </Button>
                        <Button className="flex-1 h-10 btn-primary-gradient">
                          <Navigation className="w-4 h-4 ml-2" />
                          {language === 'ar' ? 'عرض التفاصيل' : 'Voir détails'}
                        </Button>
                      </div>
                    </GlassCard>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonateViaPharmacy;
