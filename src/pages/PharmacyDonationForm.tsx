import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Plus, Trash2, Camera, AlertTriangle, CheckCircle, Info 
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Pharmacy } from '@/lib/storage';
import { validateMedicineDonation, getValidationMessage, getValidationSuggestions } from '@/lib/safetyValidator';
import MedicineAutocomplete from '@/components/MedicineAutocomplete';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import DonationQRCode, { DonationBatch } from '@/components/ui/DonationQRCode';

interface MedicineEntry {
  id: string;
  name: string;
  dosage: string;
  quantity: number;
  condition: 'new' | 'used';
  medicineType: 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops';
  expiryMonth: number;
  expiryYear: number;
  images?: string[];
  validation?: ReturnType<typeof validateMedicineDonation>;
}

const PharmacyDonationForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir, language } = useLanguage();
  
  const pharmacy = location.state?.pharmacy as Pharmacy | undefined;
  const [medicines, setMedicines] = useState<MedicineEntry[]>([]);
  const [showQRCode, setShowQRCode] = useState(false);
  const [donationBatch, setDonationBatch] = useState<DonationBatch | null>(null);

  if (!pharmacy) {
    navigate('/donate-via-pharmacy');
    return null;
  }

  const addMedicine = () => {
    const newMedicine: MedicineEntry = {
      id: Date.now().toString(),
      name: '',
      dosage: '',
      quantity: 1,
      condition: 'new',
      medicineType: 'tablet',
      expiryMonth: new Date().getMonth() + 1,
      expiryYear: new Date().getFullYear() + 1,
    };
    setMedicines([...medicines, newMedicine]);
  };

  const removeMedicine = (id: string) => {
    setMedicines(medicines.filter(m => m.id !== id));
  };

  // Get allowed medicine types based on condition
  const getAllowedMedicineTypes = (condition: 'new' | 'used') => {
    if (condition === 'used') {
      // Only tablet, capsule, sachet allowed for used medicines
      return ['tablet', 'capsule', 'sachet'];
    }
    // All types allowed for new medicines
    return ['tablet', 'capsule', 'sachet', 'syrup', 'injection', 'cream', 'drops'];
  };

  const updateMedicine = (id: string, updates: Partial<MedicineEntry>) => {
    setMedicines(medicines.map(m => {
      if (m.id === id) {
        const updated = { ...m, ...updates };
        
        // If condition changed, validate medicine type
        if (updates.condition && updated.condition !== m.condition) {
          const allowedTypes = getAllowedMedicineTypes(updated.condition);
          if (!allowedTypes.includes(updated.medicineType)) {
            // Reset to default allowed type
            updated.medicineType = 'tablet' as any;
          }
        }
        
        // Re-validate
        const validation = validateMedicineDonation(
          updated.name,
          updated.condition,
          updated.medicineType,
          updated.expiryMonth,
          updated.expiryYear
        );
        return { ...updated, validation };
      }
      return m;
    }));
  };

  const handleSubmit = () => {
    // Check if all medicines are valid
    const allValid = medicines.every(m => m.validation?.isAllowed !== false);
    const allFilled = medicines.every(m => m.name && m.dosage);

    if (!allFilled) {
      alert(language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Veuillez remplir tous les champs');
      return;
    }

    if (!allValid) {
      alert(language === 'ar' ? 'بعض الأدوية غير صالحة للتبرع' : 'Certains médicaments ne sont pas valides pour le don');
      return;
    }

    // Generate donation batch
    const batch: DonationBatch = {
      id: `DON-${Date.now()}`,
      donorId: 'current-user-id', // TODO: Get from auth context
      pharmacyId: pharmacy.id,
      pharmacyName: language === 'ar' ? pharmacy.nameAr : pharmacy.nameFr,
      medicines: medicines.map(m => ({
        medicineId: m.id,
        name: m.name,
        dosage: m.dosage,
        quantity: m.quantity,
        condition: m.condition,
        expiryMonth: m.expiryMonth,
        expiryYear: m.expiryYear,
      })),
      createdAt: new Date().toISOString(),
      status: 'pending_reception',
    };

    setDonationBatch(batch);
    setShowQRCode(true);
  };

  if (showQRCode && donationBatch) {
    return (
      <div className="min-h-screen p-6" dir={dir}>
        <DonationQRCode 
          batch={donationBatch}
          onClose={() => navigate('/home')}
        />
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
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'إضافة الأدوية' : 'Ajouter les médicaments'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'ar' ? pharmacy.nameAr : pharmacy.nameFr}
            </p>
          </div>
        </div>
      </motion.div>

      <div className="px-6 space-y-4">
        {/* Info Banner */}
        <GlassCard className="p-4 bg-blue-500/10 border-blue-500/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">
                {language === 'ar' ? 'كيف يعمل؟' : 'Comment ça marche ?'}
              </p>
              <p className="text-xs text-muted-foreground">
                {language === 'ar'
                  ? 'أدخل جميع الأدوية. سنقوم بإنشاء رمز QR لك. اذهب إلى الصيدلية واطلب منهم مسح رمز QR الخاص بهم (ليس رمزك).'
                  : 'Ajoutez tous les médicaments. Nous générerons un code QR pour vous. Rendez-vous à la pharmacie et demandez-leur de scanner leur code QR (pas le vôtre).'}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Medicine Entries */}
        <AnimatePresence>
          {medicines.map((medicine, index) => (
            <motion.div
              key={medicine.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-foreground">
                    {language === 'ar' ? `دواء ${index + 1}` : `Médicament ${index + 1}`}
                  </h3>
                  <button
                    onClick={() => removeMedicine(medicine.id)}
                    className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Medicine Name - Autocomplete */}
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      {t('donation.name_label')}
                    </label>
                    <MedicineAutocomplete
                      value={medicine.name}
                      onChange={(value) => updateMedicine(medicine.id, { name: value })}
                      placeholder={language === 'ar' ? 'ابحث عن الدواء' : 'Rechercher un médicament'}
                    />
                  </div>

                  {/* Dosage */}
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      {t('donation.dosage_label')}
                    </label>
                    <Input
                      value={medicine.dosage}
                      onChange={(e) => updateMedicine(medicine.id, { dosage: e.target.value })}
                      placeholder="500mg, 1g, etc."
                      className="input-glass h-12"
                    />
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      {language === 'ar' ? 'الكمية' : 'Quantité'}
                    </label>
                    <Input
                      type="number"
                      min="1"
                      value={medicine.quantity}
                      onChange={(e) => updateMedicine(medicine.id, { quantity: parseInt(e.target.value) || 1 })}
                      className="input-glass h-12"
                    />
                  </div>

                  {/* Condition & Type */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        {t('donation.condition_label')}
                      </label>
                      <Select
                        value={medicine.condition}
                        onValueChange={(value: any) => updateMedicine(medicine.id, { condition: value })}
                      >
                        <SelectTrigger className="input-glass h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">{t('medicine.new')}</SelectItem>
                          <SelectItem value="used">{t('medicine.used')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        {t('donation.type_label')}
                      </label>
                      <Select
                        value={medicine.medicineType}
                        onValueChange={(value: any) => updateMedicine(medicine.id, { medicineType: value })}
                      >
                        <SelectTrigger className="input-glass h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {getAllowedMedicineTypes(medicine.condition).map((type) => (
                            <SelectItem key={type} value={type}>
                              {type === 'tablet' && t('medicine.tablet')}
                              {type === 'capsule' && (language === 'ar' ? 'كبسولات' : 'Capsule')}
                              {type === 'sachet' && (language === 'ar' ? 'أكياس' : 'Sachet')}
                              {type === 'syrup' && t('medicine.syrup')}
                              {type === 'injection' && t('medicine.injection')}
                              {type === 'cream' && t('medicine.cream')}
                              {type === 'drops' && t('medicine.drops')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Expiry Date */}
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      {t('donation.expiry_label')}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <Select
                        value={medicine.expiryMonth.toString()}
                        onValueChange={(value) => updateMedicine(medicine.id, { expiryMonth: parseInt(value) })}
                      >
                        <SelectTrigger className="input-glass h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                            <SelectItem key={month} value={month.toString()}>
                              {month.toString().padStart(2, '0')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={medicine.expiryYear.toString()}
                        onValueChange={(value) => updateMedicine(medicine.id, { expiryYear: parseInt(value) })}
                      >
                        <SelectTrigger className="input-glass h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() + i).map((year) => (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Validation Message */}
                  {medicine.validation && (
                    <div className={`p-3 rounded-lg border ${
                      medicine.validation.severity === 'error' ? 'bg-destructive/10 border-destructive/20' :
                      medicine.validation.severity === 'warning' ? 'bg-warning/10 border-warning/20' :
                      'bg-blue-500/10 border-blue-500/20'
                    }`}>
                      <div className="flex items-start gap-2">
                        {medicine.validation.severity === 'error' ? (
                          <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                        ) : medicine.validation.severity === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground">
                            {getValidationMessage(medicine.validation, language)}
                          </p>
                          {medicine.validation.suggestions && medicine.validation.suggestions.length > 0 && (
                            <ul className="mt-2 space-y-1">
                              {getValidationSuggestions(medicine.validation, language).map((suggestion, i) => (
                                <li key={i} className="text-xs text-muted-foreground">
                                  • {suggestion}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Medicine Button */}
        <Button
          onClick={addMedicine}
          variant="outline"
          className="w-full h-14 border-dashed"
        >
          <Plus className="w-5 h-5 ml-2" />
          {language === 'ar' ? 'إضافة دواء آخر' : 'Ajouter un autre médicament'}
        </Button>

        {/* Submit Button */}
        {medicines.length > 0 && (
          <Button
            onClick={handleSubmit}
            className="w-full btn-primary-gradient h-14 text-lg"
          >
            {language === 'ar' ? `إنشاء رمز QR (${medicines.length} أدوية)` : `Générer le code QR (${medicines.length} médicaments)`}
          </Button>
        )}
      </div>
    </div>
  );
};

export default PharmacyDonationForm;
