import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Edit, Trash2, MapPin, Calendar, AlertCircle, Plus } from 'lucide-react';
import { getMedicines, deleteMedicine, Medicine } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/ui/BottomNav';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const MyDonations = () => {
  const navigate = useNavigate();
  const { t, dir, language } = useLanguage();
  const [donations, setDonations] = useState<Medicine[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = () => {
    const allMedicines = getMedicines();
    // In a real app, filter by current user's donations
    // For now, show all donations
    setDonations(allMedicines);
  };

  const handleDelete = (id: string) => {
    deleteMedicine(id);
    loadDonations();
    setDeleteId(null);
  };

  const handleEdit = (medicine: Medicine) => {
    // Navigate to edit page (we'll use the same AddDonation page with edit mode)
    navigate('/add-donation', { state: { editMode: true, medicine } });
  };

  const getStatusBadge = (medicine: Medicine) => {
    const now = new Date();
    const expiryDate = medicine.expiryMonth && medicine.expiryYear
      ? new Date(medicine.expiryYear, medicine.expiryMonth - 1)
      : null;

    if (expiryDate && expiryDate < now) {
      return {
        label: language === 'ar' ? 'منتهي الصلاحية' : 'Expiré',
        className: 'bg-red-500/15 text-red-500',
      };
    }

    if (expiryDate) {
      const threeMonthsFromNow = new Date();
      threeMonthsFromNow.setMonth(now.getMonth() + 3);
      
      if (expiryDate <= threeMonthsFromNow) {
        return {
          label: language === 'ar' ? 'قريب من الانتهاء' : 'Expire bientôt',
          className: 'bg-warning/15 text-warning',
        };
      }
    }

    return {
      label: language === 'ar' ? 'نشط' : 'Actif',
      className: 'bg-success/15 text-success',
    };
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
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'ar' ? 'تبرعاتي' : 'Mes dons'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {donations.length} {language === 'ar' ? 'تبرع' : 'don(s)'}
            </p>
          </div>
          <Button
            onClick={() => navigate('/add-donation')}
            className="btn-primary-gradient h-10"
          >
            <Plus className="w-4 h-4 ml-2" />
            {language === 'ar' ? 'إضافة' : 'Ajouter'}
          </Button>
        </div>
      </motion.div>

      <div className="px-6">
        {donations.length > 0 ? (
          <div className="space-y-3">
            {donations.map((medicine, index) => {
              const status = getStatusBadge(medicine);
              
              return (
                <motion.div
                  key={medicine.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <GlassCard className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground text-lg">
                          {medicine.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.className}`}>
                        {status.label}
                      </span>
                    </div>

                    {/* Badges */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {medicine.condition && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          medicine.condition === 'new' 
                            ? 'bg-success/15 text-success' 
                            : 'bg-blue-500/15 text-blue-500'
                        }`}>
                          {medicine.condition === 'new' 
                            ? (language === 'ar' ? 'جديد' : 'Neuf')
                            : (language === 'ar' ? 'مستعمل' : 'Utilisé')}
                        </span>
                      )}
                      {medicine.medicineType && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                          {language === 'ar' 
                            ? {
                                tablet: 'أقراص',
                                capsule: 'كبسولات',
                                sachet: 'أكياس',
                                syrup: 'شراب',
                                injection: 'حقن',
                                cream: 'مرهم',
                                drops: 'قطرات',
                              }[medicine.medicineType]
                            : {
                                tablet: 'Comprimé',
                                capsule: 'Gélule',
                                sachet: 'Sachet',
                                syrup: 'Sirop',
                                injection: 'Injectable',
                                cream: 'Crème',
                                drops: 'Gouttes',
                              }[medicine.medicineType]}
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {medicine.wilaya}
                        </span>
                      </div>
                      {medicine.expiryMonth && medicine.expiryYear && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {language === 'ar' ? 'ينتهي في' : 'Expire en'} {medicine.expiryMonth}/{medicine.expiryYear}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEdit(medicine)}
                        variant="outline"
                        className="flex-1 h-10"
                      >
                        <Edit className="w-4 h-4 ml-2" />
                        {language === 'ar' ? 'تعديل' : 'Modifier'}
                      </Button>
                      <Button
                        onClick={() => setDeleteId(medicine.id)}
                        variant="outline"
                        className="flex-1 h-10 border-red-500/20 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4 ml-2" />
                        {language === 'ar' ? 'حذف' : 'Supprimer'}
                      </Button>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">
              {language === 'ar' ? 'لا توجد تبرعات بعد' : 'Aucun don pour le moment'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {language === 'ar' 
                ? 'ابدأ بمشاركة الأدوية التي لا تحتاجها لمساعدة الآخرين'
                : 'Commencez à partager les médicaments dont vous n\'avez plus besoin'}
            </p>
            <Button
              onClick={() => navigate('/add-donation')}
              className="btn-primary-gradient"
            >
              <Plus className="w-4 h-4 ml-2" />
              {language === 'ar' ? 'إضافة تبرع' : 'Ajouter un don'}
            </Button>
          </motion.div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir={dir}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === 'ar' ? 'تأكيد الحذف' : 'Confirmer la suppression'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === 'ar'
                ? 'هل أنت متأكد من حذف هذا التبرع؟ لا يمكن التراجع عن هذا الإجراء.'
                : 'Êtes-vous sûr de vouloir supprimer ce don ? Cette action est irréversible.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === 'ar' ? 'إلغاء' : 'Annuler'}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-red-500 hover:bg-red-600"
            >
              {language === 'ar' ? 'حذف' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </div>
  );
};

export default MyDonations;
