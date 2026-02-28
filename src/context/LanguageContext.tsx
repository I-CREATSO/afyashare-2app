// Language Context for AfyaShare - Arabic/French bilingual support

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'ar' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_KEY = 'afyashare_language';

// Translation dictionary
const translations: Record<Language, Record<string, string>> = {
  ar: {
    // App Name & Branding
    'app.name': 'AfyaShare',
    'app.tagline': 'نربط بين من يحتاج ومن يريد المساعدة',
    
    // Roles (Simplified)
    'role.user': 'مستخدم عام',
    'role.entity': 'صيدلية / جمعية',
    'role.pharmacy': 'صيدلية',
    'role.charity': 'جمعية خيرية',
    'role.donor': 'متبرع',
    'role.select.title': 'اختر دورك',
    'role.select.subtitle': 'كيف تريد استخدام AfyaShare؟',
    'role.user.desc': 'أبحث عن دواء أو أتبرع بما لدي',
    'role.entity.desc': 'صيدلية أو جمعية موثوقة (يتطلب موافقة الإدارة)',
    'role.pharmacy.desc': 'صيدلية معتمدة تريد المساهمة في المبادرة',
    'role.charity.desc': 'جمعية أو منظمة خيرية موثوقة',
    'role.blocked': 'للتحقق فقط',
    'role.footer': 'يمكنك تغيير دورك لاحقاً من الإعدادات',
    
    // Info Modals
    'info.pharmacy.title': '🏥 هل أنت صيدلية؟',
    'info.charity.title': '🏛️ هل أنت جمعية خيرية؟',
    'info.trust_safety': 'لحماية الثقة والأمان، يتم إضافة الحسابات فقط بعد التحقق من فريق AfyaShare.',
    'info.join': 'للانضمام:',
    'info.step1': 'سنتحقق من ترخيصك / وثائقك',
    'info.step2': 'سننشئ حسابك',
    'info.step3': 'سنرسل لك بيانات الدخول',
    'info.back': 'العودة للرئيسية',
    
    // Common Actions
    'action.search': 'بحث',
    'action.continue': 'متابعة',
    'action.cancel': 'إلغاء',
    'action.save': 'حفظ',
    'action.delete': 'حذف',
    'action.edit': 'تعديل',
    'action.back': 'رجوع',
    'action.submit': 'إرسال',
    'action.call': 'اتصل الآن',
    'action.share': 'مشاركة',
    
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.search': 'بحث',
    'nav.donate': 'تبرع',
    'nav.settings': 'الإعدادات',
    'nav.about': 'عن التطبيق',
    
    // Home Page
    'home.welcome': 'مرحباً بك',
    'home.medicines_available': 'دواء متوفر',
    'home.verified_pharmacies': 'صيدلية موثوقة',
    'home.search_medicine': 'ابحث عن دواء',
    'home.medicine_name': 'اسم الدواء',
    'home.wilaya': 'الولاية',
    'home.all_wilayas': 'كل الولايات',
    'home.donate_medicine': 'تبرع بدواء',
    'home.donate_money': 'تبرع بالمال',
    'home.surplus_medicine': 'لديك دواء فائض؟ تبرع به',
    'home.support_charities': 'ادعم الجمعيات الخيرية مباشرة',
    'home.tip': 'تأكد من صلاحية الأدوية قبل التبرع بها',
    

    // Medicine Details
    'medicine.new': 'جديد',
    'medicine.used': 'مستعمل',
    'medicine.verified': 'موثوق',
    'medicine.expires': 'صالح حتى',
    'medicine.tablet': 'حبوب',
    'medicine.syrup': 'شراب',
    'medicine.injection': 'حقن',
    'medicine.cream': 'كريم',
    'medicine.drops': 'قطرات',
    

    // Disclaimer
    'disclaimer.title': 'إخلاء المسؤولية',
    'disclaimer.subtitle': 'يرجى قراءة الشروط بعناية قبل المتابعة',
    'disclaimer.warning': 'تنبيه هام',
    'disclaimer.accept': 'أوافق على الشروط وأفهم أن هذا التطبيق وسيط فقط',
    'disclaimer.point1': 'هذا التطبيق وسيط إنساني فقط ولا يقدم استشارات طبية',
    'disclaimer.point2': 'لا نبيع أو نوزع الأدوية بأي شكل',
    'disclaimer.point3': 'نحن لسنا مسؤولين عن جودة أو صلاحية الأدوية',
    'disclaimer.point4': 'استشر طبيبك أو الصيدلي قبل استخدام أي دواء',
    'disclaimer.point5': 'التطبيق يربط فقط بين الأشخاص عبر المكالمات الهاتفية',
    'disclaimer.footer': 'بالاستمرار، أنت توافق على أن AfyaShare هو وسيط إنساني فقط ولا يتحمل أي مسؤولية طبية أو قانونية',
    
    // Settings
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.arabic': 'العربية',
    'settings.french': 'Français',
    'settings.privacy': 'سياسة الخصوصية',
    'settings.about': 'عن التطبيق',
    'settings.report': 'الإبلاغ عن مشكلة',
    'settings.logout': 'تسجيل الخروج',
    
    // Warnings & Errors
    'warning.no_medical_advice': 'تذكير: هذا التطبيق وسيط إنساني فقط ولا يقدم استشارات طبية',
    'warning.verify_medicine': 'تأكد من صلاحية الدواء قبل التبرع به أو استخدامه',
    'error.required_fields': 'جميع الحقول مطلوبة',
    'error.psychotropic_blocked': 'لأسباب تتعلق بالسلامة والقانون، لا يمكن التبرع بهذا الدواء',
    'error.used_nontablet': 'لأسباب تتعلق بالسلامة، الأدوية المستعملة يجب أن تكون أقراص فقط',

    // Auth
    'auth.login.title': 'تسجيل الدخول',
    'auth.login.subtitle': 'ادخل إلى حسابك للمتابعة',
    'auth.register.title': 'إنشاء حساب جديد',
    'auth.register.subtitle': 'انضم إلى مجتمع AfyaShare',
    'auth.email_label': 'البريد الإلكتروني أو الهاتف',
    'auth.password_label': 'كلمة المرور',
    'auth.confirm_password_label': 'تأكيد كلمة المرور',
    'auth.role_label': 'الدور',
    'auth.pharmacy_name_label': 'اسم الصيدلية',
    'auth.login_button': 'تسجيل الدخول',
    'auth.register_button': 'إنشاء حساب',
    'auth.no_account': 'ليس لديك حساب؟',
    'auth.create_account': 'إنشاء حساب جديد',
    'auth.have_account': 'لديك حساب بالفعل؟',
    'auth.role.donor': 'متبرع',
    'auth.role.pharmacy': 'صيدلية موثوقة',
    'auth.error.role_required': 'الرجاء اختيار الدور',
    'auth.error.password_mismatch': 'كلمة المرور غير متطابقة',
    'auth.error.pharmacy_name_required': 'اسم الصيدلية مطلوب',
    'auth.password_hint': '6 أحرف على الأقل',
    'action.back_home': 'العودة للرئيسية',

    // Add Donation
    'donation.title': 'إضافة تبرع',
    'donation.subtitle': 'شارك دواءك مع المحتاجين',
    'donation.medicine_info': 'معلومات الدواء',
    'donation.name_label': 'اسم الدواء *',
    'donation.dosage_label': 'الجرعة *',
    'donation.expiry_label': 'تاريخ انتهاء الصلاحية *',
    'donation.condition_label': 'حالة الدواء *',
    'donation.type_label': 'نوع الدواء *',
    'donation.mode_label': 'طريقة التبرع *',
    'donation.wilaya_label': 'الولاية *',
    'donation.phone_label': 'رقم الهاتف *',
    'donation.pharmacy_select_label': 'الصيدلية القريبة *',
    'donation.mode.direct': 'تبرع مباشر',
    'donation.mode.direct_desc': 'التواصل المباشر',
    'donation.mode.pharmacy': 'إيداع في صيدلية',
    'donation.mode.pharmacy_desc': 'عبر صيدلية موثوقة',
    'donation.submit': 'نشر التبرع',
    'donation.success_title': 'تم بنجاح!',
    'donation.success_message': 'تم نشر تبرعك بنجاح. شكراً لمساهمتك الإنسانية',
    'donation.safety_warning': 'لأسباب تتعلق بالسلامة والقانون، لا يمكن التبرع بهذا الدواء',
    'donation.safety_check': '⚠️ تأكد من صلاحية الدواء قبل التبرع به',
    'error.name_required': 'اسم الدواء مطلوب',
    'error.dosage_required': 'الجرعة مطلوبة',
    'error.wilaya_required': 'الولاية مطلوبة',
    'error.phone_required': 'رقم الهاتف مطلوب',
    'error.phone_invalid': 'رقم هاتف غير صحيح',
    'error.date_required': 'التاريخ مطلوب',
    'error.condition_required': 'الحالة مطلوبة',
    'error.type_required': 'النوع مطلوب',
    'error.pharmacy_required': 'اختر صيدلية',

    // Results & Charities
    'results.title': 'نتائج البحث',
    'results.found': 'تبرعات متوفرة',
    'results.verified': 'موثوق',
    'results.condition.new': 'جديد',
    'results.condition.used': 'مستعمل',
    'results.type.tablet': 'حبوب',
    'results.type.capsule': 'كبسولات',
    'results.type.sachet': 'أكياس',
    'results.type.syrup': 'شراب',
    'results.type.injection': 'حقن',
    'results.type.cream': 'كريم',
    'results.type.drops': 'قطرات',
    'results.expiry': 'صالح حتى',
    'results.call': 'اتصل الآن',
    'results.no_results': 'لم نجد نتائج',
    'results.no_results_desc': 'لا توجد تبرعات متوفرة لهذا الدواء حالياً',
    'results.return': 'العودة للبحث',
    'results.alternatives_title': 'بدائل بنفس المادة الفعالة',
    'results.alternatives_info': 'معلومات فقط - لا توجد تبرعات حالياً',
    'results.alternatives_desc': 'لم نجد تبرعات متوفرة، لكن إليك بدائل بنفس المادة الفعالة',
    'results.alternatives_badge': 'معلومات فقط',
    'results.active_ingredient': 'المادة الفعالة:',
    'results.alt_names': 'أسماء بديلة:',
    'results.disclaimer': '⚠️ هذه المعلومات للإرشاد فقط. استشر طبيبك أو صيدلي قبل استخدام أي دواء بديل',
    
    'charity.title': 'الجمعيات الخيرية',
    'charity.subtitle': 'ساعد جمعية موثوقة',
    'charity.filter': 'تصفية',
    'charity.all_wilayas': 'كل الولايات',
    'charity.all_types': 'كل الأنواع',
    'charity.type.zakat': 'زكاة',
    'charity.type.charity': 'خيرية',
    'charity.type.ngo': 'منظمة غير حكومية',
    'charity.found': 'تم العثور على',
    'charity.none_found': 'لا توجد جمعيات',
    'charity.none_desc': 'جرّب تغيير الولاية أو النوع',
    'charity.how_to': 'ℹ️ كيف تتبرع؟',
    'charity.step1': '• اختر الجمعية المناسبة',
    'charity.step2': '• استخدم معلومات التبرع (CCP/BaridiMob/البنك)',
    'charity.step3': '• تواصل مع الجمعية مباشرة',

    // Report
    'report.title': 'الإبلاغ عن مشكلة',
    'report.subtitle': 'ساعدنا في تحسين AfyaShare',
    'report.issue_type': 'نوع المشكلة *',
    'report.description': 'وصف المشكلة *',
    'report.description_placeholder': 'اشرح المشكلة بالتفصيل...',
    'report.email': 'البريد الإلكتروني (اختياري)',
    'report.submit': 'إرسال البلاغ',
    'report.note': 'سيتم مراجعة البلاغ من قبل فريق AfyaShare',
    'report.success_title': 'تم إرسال البلاغ بنجاح',
    'report.success_message': 'شكراً لمساعدتنا في تحسين AfyaShare. سنراجع البلاغ في أقرب وقت.',
    'report.type.bug': 'خطأ تقني',
    'report.type.inappropriate': 'محتوى غير لائق',
    'report.type.pharmacy_issue': 'مشكلة مع صيدلية',
    'report.type.charity_issue': 'مشكلة مع جمعية',
    'report.type.fake_donation': 'تبرع وهمي',
    'report.type.other': 'أخرى',

    // Privacy & About (Short Summary)
    'privacy.title': 'سياسة الخصوصية',
    'privacy.subtitle': 'شروط الاستخدام والخصوصية',
    'privacy.warning_title': 'تنبيه مهم جداً',
    'privacy.warning_desc': 'هذا التطبيق وسيط إنساني فقط. لا نقدم استشارات طبية، ولا نبيع أدوية، ولا نتعامل مع المدفوعات.',
    'privacy.section_title': 'خصوصيتك وأمانك مهمان لنا',
    'privacy.footer_agree': 'باستخدام هذا التطبيق، أنت توافق على هذه الشروط والسياسات',
    
    'about.title': 'عن AfyaShare',
    'about.subtitle': 'منصة إنسانية لتبادل الأدوية',
    'about.mission_title': 'مهمتنا',
    'about.mission_desc': 'نسعى لتسهيل الوصول إلى الأدوية للمحتاجين في الجزائر من خلال ربط المتبرعين بالباحثين عن الأدوية بطريقة آمنة وموثوقة.',
    'about.section.search': 'ابحث',
    'about.section.search_desc': 'ابحث عن الأدوية التي تحتاجها في منطقتك.',
    'about.section.connect': 'تواصل',
    'about.section.connect_desc': 'تواصل مباشرة مع المتبرعين أو الصيدليات.',
    'about.section.recover': 'استرجع',
    'about.section.recover_desc': 'ساعد في استرجاع الأدوية غير المستخدمة.',

    // NotFound Page
    'notfound.title': '404',
    'notfound.message': 'عذراً! الصفحة غير موجودة',
    'notfound.back': 'العودة للرئيسية',

    // Loading & Common UI
    'common.loading': 'جاري التحميل...',
    'common.month': 'الشهر',
    'common.year': 'السنة',
    'common.example': 'مثال',
    'common.optional': 'اختياري',
    'common.required': 'مطلوب',

    // Placeholders
    'placeholder.medicine_name': 'مثال: باراسيتامول',
    'placeholder.wilaya': 'اختر الولاية',
    'placeholder.phone': 'مثال: 0555123456',
    'placeholder.search': 'ابحث...',

    // Hero Search
    'search.hero_placeholder': 'ابحث عن دواء (اسم، جرعة، شكل)',
    'search.history': 'عمليات البحث الأخيرة',
    'search.clear_history': 'مسح السجل',
    'search.no_results_alternatives': 'لم نجد تبرعات، لكن إليك بدائل',
    'search.searching': 'جاري البحث...',
    'search.type_to_search': 'ابدأ الكتابة للبحث',

    // Quick Filters
    'filter.new': 'جديد',
    'filter.used': 'مستعمل',
    'filter.tablets': '💊 حبوب',
    'filter.sachets': '📦 أكياس',
    'filter.pharmacy': '🏥 صيدلية',
    'filter.donor': '👤 متبرع',
    'filter.active_count': 'فلتر نشط',
    'filter.clear_all': 'مسح الكل',

    // QR Code
    'qr.scan_title': 'امسح رمز الصيدلية',
    'qr.scan_instruction': 'وجّه الكاميرا نحو رمز QR الخاص بالصيدلية',
    'qr.scan_success': 'تم التحقق بنجاح',
    'qr.scan_error': 'رمز غير صالح',
    'qr.required_message': 'لضمان سلامة المرضى، يجب تأكيد التبرع عبر رمز الصيدلية',
    'qr.alternative_message': 'يمكنك دائمًا تسليم الدواء مباشرة إلى صيدلية معتمدة',
    'qr.scanning': 'جاري المسح...',
    'qr.allow_camera': 'يرجى السماح بالوصول إلى الكاميرا',

    // Donation Choice
    'donation.choose_condition': 'اختر حالة الدواء',
    'donation.choose_method': 'اختر طريقة التبرع',
    'donation.direct_title': 'تبرع مباشر',
    'donation.direct_desc': 'تواصل مباشر مع المحتاجين',
    'donation.pharmacy_title': 'عبر صيدلية',
    'donation.pharmacy_desc': 'سلّم الدواء لصيدلية موثوقة',
    'donation.condition_new': 'دواء جديد',
    'donation.condition_new_desc': 'في عبوته الأصلية، غير مفتوح',
    'donation.condition_used': 'دواء مستعمل',
    'donation.condition_used_desc': 'مفتوح أو مستخدم جزئياً',

    // Safety Messages
    'safety.used_restriction': 'لأسباب تتعلق بالسلامة، الأدوية المستعملة يجب أن تكون أقراص أو كبسولات أو أكياس مختومة فقط',
    'safety.psychotropic_block': 'لأسباب تتعلق بالسلامة والقانون، لا يمكن التبرع بالأدوية النفسية',
    'safety.expired_block': 'لا يمكن التبرع بالأدوية منتهية الصلاحية',
    'safety.info_only': 'معلومة فقط',
    'safety.no_donations_available': 'لا توجد تبرعات متوفرة حالياً',

    // Date/Time
    'donation.month': 'الشهر',
    'donation.year': 'السنة',

    // Settings Page
    'settings.change_role': 'تغيير الدور',
    'settings.current_role': 'الدور الحالي',
    'settings.anonymous_user': 'مستخدم مجهول',
    'settings.language_desc': 'اختر لغة التطبيق',
    'settings.privacy_desc': 'اقرأ سياسة الخصوصية الخاصة بنا',
    'settings.report_desc': 'ساعدنا في تحسين التطبيق',
    'settings.about_desc': 'تعرف على رؤيتنا ورسالتنا',

    // Medicine Details Page
    'medicine.not_found': 'لم يتم العثور على الدواء',
    'medicine.no_image': 'لا توجد صورة',
    'medicine.details': 'تفاصيل الدواء',
    'medicine.dosage': 'الجرعة',
    'medicine.location': 'الموقع',
    'medicine.source': 'المصدر',
    'medicine.source_type': 'نوع المصدر',
    'medicine.pharmacy_name': 'اسم الصيدلية',
    'medicine.used_warning_title': 'تحذير: دواء مستعمل',
    'medicine.used_warning_desc': 'تأكد من أن الدواء في عبوته الأصلية ولم يتم فتحه. استشر صيدلي قبل الاستخدام.',
    'medicine.disclaimer': 'هذه المنصة للتبرع فقط. لا تقدم نصائح طبية. استشر طبيبك أو صيدلي قبل استخدام أي دواء.',
  },
  
  fr: {
    // App Name & Branding
    'app.name': 'AfyaShare',
    'app.tagline': 'Connecter ceux qui ont besoin avec ceux qui veulent aider',
    
    // Roles (Simplified)
    'role.user': 'Utilisateur général',
    'role.entity': 'Pharmacie / Association',
    'role.pharmacy': 'Pharmacie',
    'role.charity': 'Association caritative',
    'role.donor': 'Donateur',
    'role.select.title': 'Choisissez votre rôle',
    'role.select.subtitle': 'Comment souhaitez-vous utiliser AfyaShare ?',
    'role.user.desc': 'Je cherche des médicaments ou je fais un don',
    'role.entity.desc': 'Pharmacie ou association fiable (nécessite approbation)',
    'role.pharmacy.desc': 'Pharmacie certifiée souhaitant contribuer',
    'role.charity.desc': 'Association caritative de confiance',
    'role.blocked': 'Vérification',
    'role.footer': 'Vous pourrez changer votre rôle plus tard',
    
    // Info Modals
    'info.pharmacy.title': '🏥 Êtes-vous une pharmacie ?',
    'info.charity.title': '🏛️ Êtes-vous une association ?',
    'info.trust_safety': 'Pour la sécurité, les comptes sont ajoutés après vérification.',
    'info.join': 'Pour rejoindre :',
    'info.step1': 'Nous vérifierons vos documents',
    'info.step2': 'Nous créerons votre compte',
    'info.step3': 'Nous vous enverrons vos identifiants',
    'info.back': 'Retour à l\'accueil',
    
    // Common Actions
    'action.search': 'Rechercher',
    'action.continue': 'Continuer',
    'action.cancel': 'Annuler',
    'action.save': 'Enregistrer',
    'action.delete': 'Supprimer',
    'action.edit': 'Modifier',
    'action.back': 'Retour',
    'action.submit': 'Envoyer',
    'action.call': 'Appeler maintenant',
    'action.share': 'Partager',
    
    // Navigation
    'nav.home': 'Accueil',
    'nav.search': 'Recherche',
    'nav.donate': 'Donner',
    'nav.settings': 'Paramètres',
    'nav.about': 'À propos',
    
    // Home Page
    'home.welcome': 'Bienvenue',
    'home.medicines_available': 'médicaments disponibles',
    'home.verified_pharmacies': 'pharmacies vérifiées',
    'home.search_medicine': 'Rechercher un médicament',
    'home.medicine_name': 'Nom du médicament',
    'home.wilaya': 'Wilaya',
    'home.all_wilayas': 'Toutes les wilayas',
    'home.donate_medicine': 'Donner un médicament',
    'home.donate_money': 'Don financier',
    'home.surplus_medicine': 'Vous avez des médicaments en surplus? Faites-en don',
    'home.support_charities': 'Soutenez directement les associations caritatives',
    'home.tip': 'Vérifiez la date d\'expiration avant de donner',
    

    // Medicine Details
    'medicine.new': 'Neuf',
    'medicine.used': 'Utilisé',
    'medicine.verified': 'Vérifié',
    'medicine.expires': 'Expire le',
    'medicine.tablet': 'Comprimés',
    'medicine.syrup': 'Sirop',
    'medicine.injection': 'Injection',
    'medicine.cream': 'Crème',
    'medicine.drops': 'Gouttes',
    

    // Disclaimer
    'disclaimer.title': 'Avertissement',
    'disclaimer.subtitle': 'Veuillez lire attentivement avant de continuer',
    'disclaimer.warning': 'Avertissement important',
    'disclaimer.accept': 'J\'accepte les conditions et je comprends que cette application est un intermédiaire uniquement',
    'disclaimer.point1': 'Cette application est un intermédiaire humanitaire uniquement et ne fournit pas de conseils médicaux',
    'disclaimer.point2': 'Nous ne vendons ni ne distribuons de médicaments sous quelque forme que ce soit',
    'disclaimer.point3': 'Nous ne sommes pas responsables de la qualité ou de la validité des médicaments',
    'disclaimer.point4': 'Consultez votre médecin ou pharmacien avant d\'utiliser tout médicament',
    'disclaimer.point5': 'L\'application connecte uniquement les personnes via des appels téléphoniques',
    'disclaimer.footer': 'En continuant, vous acceptez que AfyaShare est uniquement un intermédiaire humanitaire et n\'assume aucune responsabilité médicale ou légale',
    
    // Settings
    'settings.title': 'Paramètres',
    'settings.language': 'Langue',
    'settings.arabic': 'العربية',
    'settings.french': 'Français',
    'settings.privacy': 'Politique de confidentialité',
    'settings.about': 'À propos',
    'settings.report': 'Signaler un problème',
    'settings.logout': 'Déconnexion',
    
    // Warnings & Errors
    'warning.no_medical_advice': 'Rappel: Cette application est un intermédiaire humanitaire uniquement et ne fournit pas de conseils médicaux',
    'warning.verify_medicine': 'Vérifiez la date d\'expiration avant de donner ou d\'utiliser',
    'error.required_fields': 'Tous les champs sont requis',
    'error.psychotropic_blocked': 'Pour des raisons de sécurité et légales, ce médicament ne peut pas être donné',
    'error.used_nontablet': 'Pour des raisons de sécurité, les médicaments usagés doivent être des comprimés uniquement',
    // Auth
    'auth.login.title': 'Connexion',
    'auth.login.subtitle': 'Connectez-vous pour continuer',
    'auth.register.title': 'Créer un compte',
    'auth.register.subtitle': 'Rejoignez la communauté AfyaShare',
    'auth.email_label': 'Email ou téléphone',
    'auth.password_label': 'Mot de passe',
    'auth.confirm_password_label': 'Confirmer le mot de passe',
    'auth.role_label': 'Rôle',
    'auth.pharmacy_name_label': 'Nom de la pharmacie',
    'auth.login_button': 'Se connecter',
    'auth.register_button': 'S\'inscrire',
    'auth.no_account': 'Pas de compte ?',
    'auth.create_account': 'Créer un compte',
    'auth.have_account': 'Déjà un compte ?',
    'auth.role.donor': 'Donateur',
    'auth.role.pharmacy': 'Pharmacie vérifiée',
    'auth.error.role_required': 'Veuillez choisir un rôle',
    'auth.error.password_mismatch': 'Les mots de passe ne correspondent pas',
    'auth.error.pharmacy_name_required': 'Nom de la pharmacie requis',
    'auth.password_hint': '6 caractères minimum',
    'action.back_home': 'Retour à l\'accueil',

    // Add Donation
    'donation.title': 'Ajouter un don',
    'donation.subtitle': 'Partagez vos médicaments',
    'donation.medicine_info': 'Informations sur le médicament',
    'donation.name_label': 'Nom du médicament *',
    'donation.dosage_label': 'Dosage *',
    'donation.expiry_label': 'Date d\'expiration *',
    'donation.condition_label': 'État *',
    'donation.type_label': 'Type *',
    'donation.mode_label': 'Mode de don *',
    'donation.wilaya_label': 'Wilaya *',
    'donation.phone_label': 'Téléphone *',
    'donation.pharmacy_select_label': 'Pharmacie proche *',
    'donation.mode.direct': 'Don direct',
    'donation.mode.direct_desc': 'Communication directe',
    'donation.mode.pharmacy': 'Dépôt en pharmacie',
    'donation.mode.pharmacy_desc': 'Via une pharmacie fiable',
    'donation.submit': 'Publier le don',
    'donation.success_title': 'Succès !',
    'donation.success_message': 'Votre don a été publié avec succès. Merci pour votre contribution.',
    'donation.safety_warning': 'Pour des raisons légales et de sécurité, ce médicament ne peut pas être donné',
    'donation.safety_check': '⚠️ Vérifiez la validité du médicament avant de le donner',
    'error.name_required': 'Nom requis',
    'error.dosage_required': 'Dosage requis',
    'error.wilaya_required': 'Wilaya requise',
    'error.phone_required': 'Téléphone requis',
    'error.phone_invalid': 'Numéro invalide',
    'error.date_required': 'Date requise',
    'error.condition_required': 'État requis',
    'error.type_required': 'Type requis',
    'error.pharmacy_required': 'Choisissez une pharmacie',

    // Results & Charities
    'results.title': 'Résultats de recherche',
    'results.found': 'Dons disponibles',
    'results.verified': 'Vérifié',
    'results.condition.new': 'Nouveau',
    'results.condition.used': 'Utilisé',
    'results.type.tablet': 'Comprimés',
    'results.type.syrup': 'Sirop',
    'results.type.injection': 'Injection',
    'results.type.cream': 'Crème',
    'results.type.drops': 'Gouttes',
    'results.expiry': 'Valide jusqu\'au',
    'results.call': 'Appeler',
    'results.no_results': 'Aucun résultat',
    'results.no_results_desc': 'Aucun don disponible pour ce médicament actuellement',
    'results.return': 'Retourner à la recherche',
    'results.alternatives_title': 'Alternatives (Même ingrédient)',
    'results.alternatives_info': 'Information seulement - Pas de don',
    'results.alternatives_desc': 'Aucun don trouvé, voici des alternatives avec le même principe actif',
    'results.alternatives_badge': 'Info seulement',
    'results.active_ingredient': 'Principe actif :',
    'results.alt_names': 'Noms alternatifs :',
    'results.disclaimer': '⚠️ Information à titre indicatif. Consultez votre médecin.',

    'charity.title': 'Associations',
    'charity.subtitle': 'Aidez une association fiable',
    'charity.filter': 'Filtrer',
    'charity.all_wilayas': 'Toutes les wilayas',
    'charity.all_types': 'Tous les types',
    'charity.type.zakat': 'Zakat',
    'charity.type.charity': 'Caritatif',
    'charity.type.ngo': 'ONG',
    'charity.found': 'Associations trouvées',
    'charity.none_found': 'Aucune association',
    'charity.none_desc': 'Essayez de changer les filtres',
    'charity.how_to': 'ℹ️ Comment donner ?',
    'charity.step1': '• Choisissez l\'association',
    'charity.step2': '• Utilisez les infos (CCP/BaridiMob)',
    'charity.step3': '• Contactez directement',

    // Report
    'report.title': 'Signaler un problème',
    'report.subtitle': 'Aidez-nous à améliorer AfyaShare',
    'report.issue_type': 'Type de problème *',
    'report.description': 'Description du problème *',
    'report.description_placeholder': 'Décrivez le problème en détail...',
    'report.email': 'Email (optionnel)',
    'report.submit': 'Envoyer le signalement',
    'report.note': 'Ce signalement sera examiné par l\'équipe',
    'report.success_title': 'Signalement envoyé',
    'report.success_message': 'Merci de nous aider à améliorer AfyaShare.',
    'report.type.bug': 'Erreur technique',
    'report.type.inappropriate': 'Contenu inapproprié',
    'report.type.pharmacy_issue': 'Problème avec pharmacie',
    'report.type.charity_issue': 'Problème avec association',
    'report.type.fake_donation': 'Faux don',
    'report.type.other': 'Autre',

    // Privacy & About
    'privacy.title': 'Confidentialité',
    'privacy.subtitle': 'Conditions d\'utilisation',
    'privacy.warning_title': 'Avertissement important',
    'privacy.warning_desc': 'Cette application est un intermédiaire humanitaire uniquement.',
    'privacy.section_title': 'Votre vie privée est importante',
    'privacy.footer_agree': 'En utilisant cette application, vous acceptez ces conditions',

    'about.title': 'À propos d\'AfyaShare',
    'about.subtitle': 'Plateforme d\'échange de médicaments',
    'about.mission_title': 'Notre mission',
    'about.mission_desc': 'Faciliter l\'accès aux médicaments pour ceux qui en ont besoin en Algérie.',
    'about.section.search': 'Rechercher',
    'about.section.search_desc': 'Trouvez les médicaments dont vous avez besoin.',
    'about.section.connect': 'Connecter',
    'about.section.connect_desc': 'Contactez directement les donateurs.',
    'about.section.recover': 'Récupérer',
    'about.section.recover_desc': 'Donnez une seconde vie aux médicaments.',

    // NotFound Page
    'notfound.title': '404',
    'notfound.message': 'Oups ! Page introuvable',
    'notfound.back': 'Retour à l\'accueil',

    // Loading & Common UI
    'common.loading': 'Chargement...',
    'common.month': 'Mois',
    'common.year': 'Année',
    'common.example': 'Exemple',
    'common.optional': 'Optionnel',
    'common.required': 'Requis',

    // Placeholders
    'placeholder.medicine_name': 'Ex: Paracétamol',
    'placeholder.wilaya': 'Choisir la wilaya',
    'placeholder.phone': 'Ex: 0555123456',
    'placeholder.search': 'Rechercher...',

    // Hero Search
    'search.hero_placeholder': 'Rechercher un médicament (nom, dosage, forme)',
    'search.history': 'Recherches récentes',
    'search.clear_history': 'Effacer l\'historique',
    'search.no_results_alternatives': 'Aucun don trouvé, voici des alternatives',
    'search.searching': 'Recherche en cours...',
    'search.type_to_search': 'Commencez à taper pour rechercher',

    // Quick Filters
    'filter.new': 'Neuf',
    'filter.used': 'Utilisé',
    'filter.tablets': '💊 Comprimés',
    'filter.sachets': '📦 Sachets',
    'filter.pharmacy': '🏥 Pharmacie',
    'filter.donor': '👤 Donateur',
    'filter.active_count': 'Filtre actif',
    'filter.clear_all': 'Tout effacer',

    // QR Code
    'qr.scan_title': 'Scanner le code pharmacie',
    'qr.scan_instruction': 'Pointez la caméra vers le code QR de la pharmacie',
    'qr.scan_success': 'Vérification réussie',
    'qr.scan_error': 'Code invalide',
    'qr.required_message': 'Pour la sécurité des patients, le don doit être confirmé via le code pharmacie',
    'qr.alternative_message': 'Vous pouvez toujours remettre le médicament directement à une pharmacie certifiée',
    'qr.scanning': 'Scan en cours...',
    'qr.allow_camera': 'Veuillez autoriser l\'accès à la caméra',

    // Donation Choice
    'donation.choose_condition': 'Choisir l\'état du médicament',
    'donation.choose_method': 'Choisir la méthode de don',
    'donation.direct_title': 'Don direct',
    'donation.direct_desc': 'Contact direct avec les demandeurs',
    'donation.pharmacy_title': 'Via pharmacie',
    'donation.pharmacy_desc': 'Remettre à une pharmacie fiable',
    'donation.condition_new': 'Médicament neuf',
    'donation.condition_new_desc': 'Dans son emballage d\'origine, non ouvert',
    'donation.condition_used': 'Médicament utilisé',
    'donation.condition_used_desc': 'Ouvert ou partiellement utilisé',

    // Safety Messages
    'safety.used_restriction': 'Pour des raisons de sécurité, les médicaments usagés doivent être uniquement des comprimés, gélules ou sachets scellés',
    'safety.psychotropic_block': 'Pour des raisons légales et de sécurité, les médicaments psychotropes ne peuvent pas être donnés',
    'safety.expired_block': 'Les médicaments expirés ne peuvent pas être donnés',
    'safety.info_only': 'Info seulement',
    'safety.no_donations_available': 'Aucun don disponible actuellement',

    // Date/Time
    'donation.month': 'Mois',
    'donation.year': 'Année',

    // Settings Page
    'settings.change_role': 'Changer de rôle',
    'settings.current_role': 'Rôle actuel',
    'settings.anonymous_user': 'Utilisateur anonyme',
    'settings.language_desc': 'Choisir la langue de l\'application',
    'settings.privacy_desc': 'Lire notre politique de confidentialité',
    'settings.report_desc': 'Aidez-nous à améliorer l\'application',
    'settings.about_desc': 'Découvrez notre vision et mission',

    // Medicine Details Page
    'medicine.not_found': 'Médicament introuvable',
    'medicine.no_image': 'Aucune image',
    'medicine.details': 'Détails du médicament',
    'medicine.dosage': 'Dosage',
    'medicine.location': 'Localisation',
    'medicine.source': 'Source',
    'medicine.source_type': 'Type de source',
    'medicine.pharmacy_name': 'Nom de la pharmacie',
    'medicine.used_warning_title': 'Attention: Médicament utilisé',
    'medicine.used_warning_desc': 'Assurez-vous que le médicament est dans son emballage d\'origine et non ouvert. Consultez un pharmacien avant utilisation.',
    'medicine.disclaimer': 'Cette plateforme est uniquement pour le don. Aucun conseil médical fourni. Consultez votre médecin ou pharmacien avant d\'utiliser tout médicament.',
  },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return (saved === 'ar' || saved === 'fr') ? saved : 'ar';
  });

  useEffect(() => {
    localStorage.setItem(LANGUAGE_KEY, language);
    // Update HTML lang and dir attributes
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
