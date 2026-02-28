import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, FileText, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/ui/BottomNav';

const Privacy = () => {
  const navigate = useNavigate();
  const { language, dir } = useLanguage();

  const content = {
    ar: {
      title: 'سياسة الخصوصية',
      subtitle: 'حماية بياناتك أولويتنا',
      sections: [
        {
          title: '1. جمع المعلومات',
          content: 'نحن نجمع فقط المعلومات الضرورية لتشغيل الخدمة:\n• اسم الدواء والجرعة\n• الولاية ورقم الهاتف\n• صور الأدوية (اختياري)\n\nلا نجمع أي معلومات شخصية أخرى.',
        },
        {
          title: '2. استخدام المعلومات',
          content: 'نستخدم المعلومات المجمعة فقط لـ:\n• ربط المحتاجين بالمتبرعين\n• عرض الأدوية المتاحة\n• التواصل بين الأطراف\n\nلا نبيع أو نشارك بياناتك مع أطراف ثالثة.',
        },
        {
          title: '3. تخزين البيانات',
          content: 'يتم تخزين جميع البيانات محلياً على جهازك باستخدام localStorage.\n\nلا نرسل أي بيانات إلى خوادم خارجية.\n\nيمكنك حذف بياناتك في أي وقت من خلال إعدادات المتصفح.',
        },
        {
          title: '4. الأمان',
          content: 'نحن نتخذ إجراءات أمنية معقولة لحماية بياناتك:\n• التحقق من الأدوية النفسية\n• فحص الأدوية المستعملة\n• عدم مشاركة معلومات حساسة\n\nومع ذلك، لا يمكننا ضمان الأمان المطلق.',
        },
        {
          title: '5. حقوقك',
          content: 'لديك الحق في:\n• الوصول إلى بياناتك\n• تعديل بياناتك\n• حذف بياناتك\n• رفض جمع البيانات\n\nيمكنك ممارسة هذه الحقوق في أي وقت.',
        },
        {
          title: '6. الاتصال',
          content: 'إذا كان لديك أي أسئلة حول سياسة الخصوصية، يرجى الاتصال بنا عبر صفحة "الإبلاغ عن مشكلة".',
        },
      ],
      lastUpdated: 'آخر تحديث: فبراير 2026',
      disclaimer: '⚠️ هذا التطبيق للأغراض الإنسانية فقط. نحن لسنا مسؤولين عن جودة أو سلامة الأدوية المتبادلة.',
    },
    fr: {
      title: 'Politique de Confidentialité',
      subtitle: 'La protection de vos données est notre priorité',
      sections: [
        {
          title: '1. Collecte d\'informations',
          content: 'Nous collectons uniquement les informations nécessaires au fonctionnement du service :\n• Nom et dosage du médicament\n• Wilaya et numéro de téléphone\n• Photos des médicaments (optionnel)\n\nNous ne collectons aucune autre information personnelle.',
        },
        {
          title: '2. Utilisation des informations',
          content: 'Nous utilisons les informations collectées uniquement pour :\n• Connecter les demandeurs aux donateurs\n• Afficher les médicaments disponibles\n• Faciliter la communication entre les parties\n\nNous ne vendons ni ne partageons vos données avec des tiers.',
        },
        {
          title: '3. Stockage des données',
          content: 'Toutes les données sont stockées localement sur votre appareil via localStorage.\n\nNous n\'envoyons aucune donnée vers des serveurs externes.\n\nVous pouvez supprimer vos données à tout moment via les paramètres du navigateur.',
        },
        {
          title: '4. Sécurité',
          content: 'Nous prenons des mesures de sécurité raisonnables pour protéger vos données :\n• Vérification des médicaments psychotropes\n• Contrôle des médicaments usagés\n• Non-partage d\'informations sensibles\n\nCependant, nous ne pouvons garantir une sécurité absolue.',
        },
        {
          title: '5. Vos droits',
          content: 'Vous avez le droit de :\n• Accéder à vos données\n• Modifier vos données\n• Supprimer vos données\n• Refuser la collecte de données\n\nVous pouvez exercer ces droits à tout moment.',
        },
        {
          title: '6. Contact',
          content: 'Si vous avez des questions concernant cette politique de confidentialité, veuillez nous contacter via la page "Signaler un problème".',
        },
      ],
      lastUpdated: 'Dernière mise à jour : Février 2026',
      disclaimer: '⚠️ Cette application est à but humanitaire uniquement. Nous ne sommes pas responsables de la qualité ou de la sécurité des médicaments échangés.',
    },
  };

  const currentContent = content[language];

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
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">
                {currentContent.title}
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {currentContent.subtitle}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="px-6 space-y-4">
        {currentContent.sections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="p-5">
              <h2 className="text-lg font-bold text-foreground mb-3">
                {section.title}
              </h2>
              <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                {section.content}
              </p>
            </GlassCard>
          </motion.div>
        ))}

        {/* Last Updated */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center"
        >
          <p className="text-xs text-muted-foreground">
            {currentContent.lastUpdated}
          </p>
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
        >
          <GlassCard className="p-4 bg-warning/5 border-warning/20">
            <p className="text-xs text-center text-muted-foreground">
              {currentContent.disclaimer}
            </p>
          </GlassCard>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Privacy;
