import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, CheckCircle, ArrowRight, AlertTriangle, Building2, AlertCircle } from 'lucide-react';
import { addMedicine, wilayas } from '@/lib/storage';
import { getDosageSuggestions, MinifiedDrug } from '@/lib/algerianDrugs';
import { validateMedicineDonation, getValidationMessage, getValidationSuggestions, SafetyValidation } from '@/lib/safetyValidator';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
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
import MedicineAutocomplete from '@/components/MedicineAutocomplete';
import ImageUpload from '@/components/ImageUpload';

const AddDonation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t, dir, language } = useLanguage();
  const [step, setStep] = useState<'form' | 'success'>('form');
  
  // Get condition from navigation state
  const initialCondition = (location.state as any)?.condition as 'new' | 'used' | undefined;
  
  const [formData, setFormData] = useState({
    name: '',
    medicine_id: '',      // canonical ALGERIAN_DRUGS drug.id
    dosage: '',
    wilaya: '',
    phone: '',
    expiryMonth: '',
    expiryYear: '',
    condition: initialCondition || ('' as '' | 'new' | 'used'),
    medicineType: '' as '' | 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops',
    images: [] as string[],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [safetyValidation, setSafetyValidation] = useState<SafetyValidation | null>(null);
  const [dosageSuggestions, setDosageSuggestions] = useState<string[]>([]);

  // Get allowed medicine types based on condition
  const getAllowedMedicineTypes = () => {
    if (formData.condition === 'used') {
      // Only tablet, capsule, sachet allowed for used medicines
      return ['tablet', 'capsule', 'sachet'];
    }
    // All types allowed for new medicines
    return ['tablet', 'capsule', 'sachet', 'syrup', 'injection', 'cream', 'drops'];
  };

  // Reset medicine type if it becomes invalid when condition changes
  useEffect(() => {
    const allowedTypes = getAllowedMedicineTypes();
    if (formData.medicineType && !allowedTypes.includes(formData.medicineType)) {
      setFormData(prev => ({ ...prev, medicineType: '' as any }));
    }
  }, [formData.condition]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    setSafetyValidation(null);

    if (!formData.name.trim()) newErrors.name = t('error.name_required');
    if (!formData.dosage.trim()) newErrors.dosage = t('error.dosage_required');
    if (!formData.wilaya) newErrors.wilaya = t('error.wilaya_required');
    if (!formData.phone.trim()) newErrors.phone = t('error.phone_required');
    else if (!/^(\+213|0)[567]\d{8}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = t('error.phone_invalid');
    }

    // v3 validations
    if (!formData.expiryMonth) newErrors.expiryMonth = t('error.date_required');
    if (!formData.expiryYear) newErrors.expiryYear = t('error.date_required');
    if (!formData.condition) newErrors.condition = t('error.condition_required');
    if (!formData.medicineType) newErrors.medicineType = t('error.type_required');

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return false;

    // Comprehensive safety validation
    if (formData.name.trim() && formData.condition && formData.medicineType) {
      const validation = validateMedicineDonation(
        formData.name,
        formData.condition as 'new' | 'used',
        formData.medicineType as any,
        formData.expiryMonth ? parseInt(formData.expiryMonth) : undefined,
        formData.expiryYear ? parseInt(formData.expiryYear) : undefined
      );

      setSafetyValidation(validation);

      // Block submission if validation fails with error
      if (!validation.isAllowed || validation.severity === 'error') {
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    addMedicine({
      name: formData.name,
      medicine_id: formData.medicine_id || undefined,
      dosage: formData.dosage,
      wilaya: formData.wilaya,
      phone: formData.phone,
      type: user?.role === 'pharmacy' ? 'pharmacy' : 'donor',
      isVerified: user?.role === 'pharmacy',
      pharmacyName: user?.role === 'pharmacy' ? user.pharmacyName : undefined,
      expiryMonth: parseInt(formData.expiryMonth),
      expiryYear: parseInt(formData.expiryYear),
      condition: formData.condition as 'new' | 'used',
      medicineType: formData.medicineType as 'tablet' | 'capsule' | 'sachet' | 'syrup' | 'injection' | 'cream' | 'drops',
      images: formData.images,
    });

    setStep('success');
  };

  const handleDrugSelect = (drug: MinifiedDrug) => {
    // Get dosage suggestions for selected drug
    const suggestions = getDosageSuggestions(drug.n);
    setDosageSuggestions(suggestions);

    // Store the canonical drug.id for bilingual search
    if (suggestions.length === 1) {
      setFormData(prev => ({
        ...prev,
        name: drug.n,
        medicine_id: drug.id,   // ← key fix: persist id
        dosage: suggestions[0],
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        name: drug.n,
        medicine_id: drug.id,   // ← key fix: persist id
      }));
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6" dir={dir}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          <GlassCard className="p-8 text-center max-w-sm">
            <motion.div
              className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-success to-emerald-400 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>

            <h2 className="text-2xl font-bold text-foreground mb-2">
              {t('donation.success_title')}
            </h2>
            <p className="text-muted-foreground mb-6">
              {t('donation.success_message')}
            </p>

            <Button
              onClick={() => navigate('/home')}
              className="w-full btn-primary-gradient h-12"
            >
              {t('action.back_home')}
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  const currentYear = new Date().getFullYear();
  const months = [
    { value: '1', label: language === 'ar' ? 'يناير' : 'Janvier' },
    { value: '2', label: language === 'ar' ? 'فبراير' : 'Février' },
    { value: '3', label: language === 'ar' ? 'مارس' : 'Mars' },
    { value: '4', label: language === 'ar' ? 'أبريل' : 'Avril' },
    { value: '5', label: language === 'ar' ? 'مايو' : 'Mai' },
    { value: '6', label: language === 'ar' ? 'يونيو' : 'Juin' },
    { value: '7', label: language === 'ar' ? 'يوليو' : 'Juillet' },
    { value: '8', label: language === 'ar' ? 'أغسطس' : 'Août' },
    { value: '9', label: language === 'ar' ? 'سبتمبر' : 'Septembre' },
    { value: '10', label: language === 'ar' ? 'أكتوبر' : 'Octobre' },
    { value: '11', label: language === 'ar' ? 'نوفمبر' : 'Novembre' },
    { value: '12', label: language === 'ar' ? 'ديسمبر' : 'Décembre' },
  ];

  return (
    <div className="min-h-screen p-6 pb-24" dir={dir}>
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-6"
        initial={{ opacity: 0, x: dir === 'rtl' ? -20 : 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
        >
          <ArrowRight className={`w-5 h-5 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('donation.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('donation.subtitle')}</p>
        </div>
      </motion.div>

      {/* Form */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
          <Plus className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">{t('donation.medicine_info')}</h2>
        </div>

        <div className="space-y-5">
          {/* Medicine Name */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.name_label')}
            </label>
            <MedicineAutocomplete
              value={formData.name}
              onChange={(value) => setFormData(prev => ({
                ...prev,
                name: value,
                // Clear medicine_id if user manually edits the text
                medicine_id: prev.name === value ? prev.medicine_id : '',
              }))}
              onSelectDrug={handleDrugSelect}
              placeholder={t('placeholder.medicine_name')}
              className={`input-glass h-12 ${errors.name ? 'border-destructive' : ''}`}
            />
            {/* Confirmed-from-DB indicator */}
            {formData.medicine_id && (
              <p className="text-xs text-success mt-1.5 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                {language === 'ar' ? 'تم التحقق من قاعدة البيانات' : 'Médicament confirmé depuis la base de données'}
              </p>
            )}
            {!formData.medicine_id && formData.name.trim().length > 2 && (
              <p className="text-xs text-muted-foreground mt-1.5">
                {language === 'ar'
                  ? '💡 اختر الدواء من القائمة للبحث الثنائي اللغة'
                  : '💡 Sélectionnez depuis la liste pour la recherche bilingue'}
              </p>
            )}
            {errors.name && (
              <p className="text-xs text-destructive mt-1">{errors.name}</p>
            )}
          </div>

          {/* Dosage */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.dosage_label')}
            </label>
            {dosageSuggestions.length > 0 && (
              <div className="flex gap-2 mb-2 flex-wrap">
                {dosageSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setFormData({ ...formData, dosage: suggestion })}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      formData.dosage === suggestion
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            <Input
              placeholder="Ex: 500mg"
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              className={`input-glass h-12 ${errors.dosage ? 'border-destructive' : ''}`}
              dir="ltr"
            />
            {errors.dosage && (
              <p className="text-xs text-destructive mt-1">{errors.dosage}</p>
            )}
          </div>

          {/* Expiry Date */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.expiry_label')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Select
                value={formData.expiryMonth}
                onValueChange={(value) => setFormData({ ...formData, expiryMonth: value })}
              >
                <SelectTrigger className={`input-glass h-12 ${errors.expiryMonth ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder={t('donation.month')} />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={formData.expiryYear}
                onValueChange={(value) => setFormData({ ...formData, expiryYear: value })}
              >
                <SelectTrigger className={`input-glass h-12 ${errors.expiryYear ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder={t('donation.year')} />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 6 }, (_, i) => currentYear + i).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(errors.expiryMonth || errors.expiryYear) && (
              <p className="text-xs text-destructive mt-1">
                {errors.expiryMonth || errors.expiryYear}
              </p>
            )}
          </div>

          {/* Condition */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.condition_label')}
            </label>
            <Select
              value={formData.condition}
              onValueChange={(value: 'new' | 'used') =>
                setFormData({ ...formData, condition: value })
              }
            >
              <SelectTrigger className={`input-glass h-12 ${errors.condition ? 'border-destructive' : ''}`}>
                <SelectValue placeholder={t('donation.condition_label')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">{t('results.condition.new')}</SelectItem>
                <SelectItem value="used">{t('results.condition.used')}</SelectItem>
              </SelectContent>
            </Select>
            {errors.condition && (
              <p className="text-xs text-destructive mt-1">{errors.condition}</p>
            )}
          </div>

          {/* Medicine Type */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.type_label')}
            </label>
            
            {/* Safety Warning for Used Medicines */}
            {formData.condition === 'used' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-3 p-3 rounded-xl bg-warning/10 border border-warning/30 flex items-start gap-2"
              >
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                <p className="text-xs text-warning font-medium">
                  {t('safety.used_restriction')}
                </p>
              </motion.div>
            )}

            <Select
              value={formData.medicineType}
              onValueChange={(value: any) =>
                setFormData({ ...formData, medicineType: value })
              }
            >
              <SelectTrigger className={`input-glass h-12 ${errors.medicineType ? 'border-destructive' : ''}`}>
                <SelectValue placeholder={t('donation.type_label')} />
              </SelectTrigger>
              <SelectContent>
                {getAllowedMedicineTypes().map((type) => (
                  <SelectItem key={type} value={type}>
                    {t(`results.type.${type}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.medicineType && (
              <p className="text-xs text-destructive mt-1">{errors.medicineType}</p>
            )}
          </div>

          {/* Medicine Images */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {language === 'ar' ? 'صور الدواء (اختياري)' : 'Photos du médicament (optionnel)'}
            </label>
            <p className="text-xs text-muted-foreground mb-3">
              {language === 'ar'
                ? 'أضف صوراً للدواء (العلبة، الشريط، إلخ) لمساعدة المحتاجين'
                : 'Ajoutez des photos du médicament (boîte, plaquette, etc.) pour aider les demandeurs'}
            </p>
            <ImageUpload
              images={formData.images}
              onChange={(images) => setFormData({ ...formData, images })}
              maxImages={3}
            />
          </div>


          {/* Wilaya */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.wilaya_label')}
            </label>
            <Select
              value={formData.wilaya}
              onValueChange={(value) => setFormData({ ...formData, wilaya: value })}
            >
              <SelectTrigger className={`input-glass h-12 ${errors.wilaya ? 'border-destructive' : ''}`}>
                <SelectValue placeholder={t('donation.wilaya_label')} />
              </SelectTrigger>
              <SelectContent>
                {wilayas.map((wilaya) => (
                  <SelectItem key={wilaya} value={wilaya}>
                    {wilaya}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.wilaya && (
              <p className="text-xs text-destructive mt-1">{errors.wilaya}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('donation.phone_label')}
            </label>
            <Input
              placeholder="0555123456"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className={`input-glass h-12 ${errors.phone ? 'border-destructive' : ''}`}
              dir="ltr"
            />
            {errors.phone && (
              <p className="text-xs text-destructive mt-1">{errors.phone}</p>
            )}
          </div>

          {/* Safety Validation Messages */}
          {safetyValidation && (
            <motion.div
              className={`p-4 rounded-xl border ${
                safetyValidation.severity === 'error'
                  ? 'bg-destructive/10 border-destructive/20'
                  : safetyValidation.severity === 'warning'
                  ? 'bg-warning/10 border-warning/20'
                  : 'bg-blue-500/10 border-blue-500/20'
              }`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    safetyValidation.severity === 'error'
                      ? 'text-destructive'
                      : safetyValidation.severity === 'warning'
                      ? 'text-warning'
                      : 'text-blue-500'
                  }`}
                />
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium mb-2 ${
                      safetyValidation.severity === 'error'
                        ? 'text-destructive'
                        : safetyValidation.severity === 'warning'
                        ? 'text-warning'
                        : 'text-blue-500'
                    }`}
                  >
                    {getValidationMessage(safetyValidation, language)}
                  </p>
                  {getValidationSuggestions(safetyValidation, language).length > 0 && (
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {getValidationSuggestions(safetyValidation, language).map(
                        (suggestion, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-primary mt-0.5">•</span>
                            <span>{suggestion}</span>
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            className="w-full btn-primary-gradient h-14 text-lg mt-4"
          >
            {t('donation.submit')}
          </Button>
        </div>
      </GlassCard>

      {/* Disclaimer */}
      <motion.div
        className="mt-4 p-4 rounded-xl bg-warning/10 border border-warning/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-xs text-center text-muted-foreground">
          {t('donation.safety_check')}
        </p>
      </motion.div>
    </div>
  );
};

export default AddDonation;
