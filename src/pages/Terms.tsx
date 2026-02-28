import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, ArrowRight, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import BottomNav from '@/components/ui/BottomNav';

const Terms = () => {
  const navigate = useNavigate();
  const { language, dir } = useLanguage();

  const content = {
    ar: {
      title: 'شروط الاستخدام',
      subtitle: 'يرجى قراءة هذه الشروط بعناية',
      sections: [
        {
          title: '1. قبول الشروط',
          content: 'باستخدام تطبيق AfyaShare، فإنك توافق على الالتزام بهذه الشروط والأحكام.\n\nإذا كنت لا توافق على أي جزء من هذه الشروط، يرجى عدم استخدام التطبيق.',
        },
        {
          title: '2. الغرض من التطبيق',
          content: 'AfyaShare هو منصة إنسانية مجانية لتسهيل تبادل الأدوية بين:\n• الأشخاص الذين لديهم أدوية فائضة\n• الأشخاص المحتاجين للأدوية\n• الصيدليات والجمعيات الخيرية\n\nالتطبيق للأغراض الإنسانية فقط وليس للأغراض التجارية.',
        },
        {
          title: '3. مسؤوليات المستخدم',
          content: 'أنت توافق على:\n• تقديم معلومات دقيقة وصحيحة\n• عدم التبرع بأدوية منتهية الصلاحية\n• عدم التبرع بأدوية نفسية أو مقيدة\n• احترام القوانين المحلية\n• استخدام التطبيق بطريقة مسؤولة\n\nأي إساءة استخدام قد تؤدي إلى حظر حسابك.',
        },
        {
          title: '4. إخلاء المسؤولية',
          content: '⚠️ تنبيه مهم:\n\n• نحن لسنا مسؤولين عن جودة أو سلامة الأدوية المتبادلة\n• نحن لا نقدم نصائح طبية\n• يجب استشارة طبيب قبل تناول أي دواء\n• التطبيق لا يحل محل الرعاية الطبية المهنية\n• نحن لسنا مسؤولين عن أي أضرار ناتجة عن استخدام التطبيق',
        },
        {
          title: '5. الأدوية المحظورة',
          content: 'يُحظر بشكل صارم التبرع بـ:\n• الأدوية النفسية والمخدرات\n• الأدوية المستعملة (باستثناء الأقراص والكبسولات والأكياس)\n• الأدوية منتهية الصلاحية\n• الأدوية المقيدة قانونياً\n\nأي انتهاك سيتم الإبلاغ عنه للسلطات المختصة.',
        },
        {
          title: '6. الخصوصية والبيانات',
          content: 'نحن نحترم خصوصيتك:\n• جميع البيانات مخزنة محلياً على جهازك\n• لا نشارك بياناتك مع أطراف ثالثة\n• يمكنك حذف بياناتك في أي وقت\n\nللمزيد من المعلومات، راجع سياسة الخصوصية.',
        },
        {
          title: '7. التغييرات على الشروط',
          content: 'نحتفظ بالحق في تعديل هذه الشروط في أي وقت.\n\nسيتم إخطارك بأي تغييرات مهمة.\n\nاستمرارك في استخدام التطبيق بعد التغييرات يعني قبولك لها.',
        },
        {
          title: '8. القانون الساري',
          content: 'تخضع هذه الشروط لقوانين الجمهورية الجزائرية الديمقراطية الشعبية.\n\nأي نزاع سيتم حله وفقاً للقوانين الجزائرية.',
        },
        {
          title: '9. الاتصال',
          content: 'للأسئلة أو المخاوف المتعلقة بهذه الشروط، يرجى الاتصال بنا عبر صفحة "الإبلاغ عن مشكلة".',
        },
      ],
      lastUpdated: 'آخر تحديث: فبراير 2026',
      acceptance: 'باستخدام AfyaShare، فإنك تقر بأنك قرأت وفهمت ووافقت على هذه الشروط والأحكام.',
    },
    fr: {
      title: 'Conditions d\'Utilisation',
      subtitle: 'Veuillez lire attentivement ces conditions',
      sections: [
        {
          title: '1. Acceptation des conditions',
          content: 'En utilisant l\'application AfyaShare, vous acceptez de respecter ces termes et conditions.\n\nSi vous n\'acceptez pas une partie de ces conditions, veuillez ne pas utiliser l\'application.',
        },
        {
          title: '2. Objectif de l\'application',
          content: 'AfyaShare est une plateforme humanitaire gratuite facilitant l\'échange de médicaments entre :\n• Les personnes ayant des médicaments excédentaires\n• Les personnes ayant besoin de médicaments\n• Les pharmacies et associations caritatives\n\nL\'application est à but humanitaire uniquement, non commercial.',
        },
        {
          title: '3. Responsabilités de l\'utilisateur',
          content: 'Vous acceptez de :\n• Fournir des informations exactes et véridiques\n• Ne pas donner de médicaments périmés\n• Ne pas donner de médicaments psychotropes ou contrôlés\n• Respecter les lois locales\n• Utiliser l\'application de manière responsable\n\nToute utilisation abusive peut entraîner le bannissement de votre compte.',
        },
        {
          title: '4. Clause de non-responsabilité',
          content: '⚠️ Avertissement important :\n\n• Nous ne sommes pas responsables de la qualité ou de la sécurité des médicaments échangés\n• Nous ne fournissons pas de conseils médicaux\n• Consultez un médecin avant de prendre tout médicament\n• L\'application ne remplace pas les soins médicaux professionnels\n• Nous ne sommes pas responsables des dommages résultant de l\'utilisation de l\'application',
        },
        {
          title: '5. Médicaments interdits',
          content: 'Il est strictement interdit de donner :\n• Médicaments psychotropes et stupéfiants\n• Médicaments usagés (sauf comprimés, gélules et sachets)\n• Médicaments périmés\n• Médicaments légalement contrôlés\n\nToute violation sera signalée aux autorités compétentes.',
        },
        {
          title: '6. Confidentialité et données',
          content: 'Nous respectons votre vie privée :\n• Toutes les données sont stockées localement sur votre appareil\n• Nous ne partageons pas vos données avec des tiers\n• Vous pouvez supprimer vos données à tout moment\n\nPour plus d\'informations, consultez la Politique de Confidentialité.',
        },
        {
          title: '7. Modifications des conditions',
          content: 'Nous nous réservons le droit de modifier ces conditions à tout moment.\n\nVous serez informé de tout changement important.\n\nVotre utilisation continue de l\'application après les modifications signifie votre acceptation.',
        },
        {
          title: '8. Loi applicable',
          content: 'Ces conditions sont régies par les lois de la République Algérienne Démocratique et Populaire.\n\nTout litige sera résolu conformément au droit algérien.',
        },
        {
          title: '9. Contact',
          content: 'Pour toute question ou préoccupation concernant ces conditions, veuillez nous contacter via la page "Signaler un problème".',
        },
      ],
      lastUpdated: 'Dernière mise à jour : Février 2026',
      acceptance: 'En utilisant AfyaShare, vous reconnaissez avoir lu, compris et accepté ces termes et conditions.',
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
              <FileText className="w-6 h-6 text-primary" />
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
            transition={{ delay: index * 0.08 }}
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
          transition={{ delay: 0.7 }}
          className="text-center"
        >
          <p className="text-xs text-muted-foreground">
            {currentContent.lastUpdated}
          </p>
        </motion.div>

        {/* Acceptance Notice */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
        >
          <GlassCard className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {currentContent.acceptance}
              </p>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Terms;
