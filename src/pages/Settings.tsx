import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  User, 
  Shield, 
  AlertTriangle, 
  Info,
  ChevronLeft,
  LogOut,
  Globe,
  Package,
  FileText
} from 'lucide-react';
import { getRole, clearRole, clearDisclaimer } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import GlassCard from '@/components/ui/GlassCard';
import BottomNav from '@/components/ui/BottomNav';

const Settings = () => {
  const navigate = useNavigate();
  const role = getRole();
  const { t, language, dir } = useLanguage();

  const getRoleLabel = () => {
    switch (role) {
      case 'seeker': return t('role.seeker');
      case 'donor': return t('role.donor');
      case 'pharmacy': return t('role.pharmacy');
      default: return t('role.select.title');
    }
  };

  const handleChangeRole = () => {
    clearRole();
    clearDisclaimer();
    navigate('/', { replace: true });
  };

  const menuItems = [
    {
      icon: Package,
      label: language === 'ar' ? 'تبرعاتي' : 'Mes dons',
      description: language === 'ar' ? 'إدارة تبرعاتك' : 'Gérer vos dons',
      action: () => navigate('/my-donations'),
      danger: false,
    },
    {
      icon: User,
      label: t('settings.change_role'),
      description: `${t('settings.current_role')}: ${getRoleLabel()}`,
      action: handleChangeRole,
      danger: false,
    },
    {
      icon: Shield,
      label: t('settings.privacy'),
      description: t('settings.privacy_desc'),
      action: () => navigate('/privacy'),
      danger: false,
    },
    {
      icon: FileText,
      label: language === 'ar' ? 'شروط الاستخدام' : 'Conditions d\'utilisation',
      description: language === 'ar' ? 'اقرأ شروط الاستخدام' : 'Lire les conditions',
      action: () => navigate('/terms'),
      danger: false,
    },
    {
      icon: AlertTriangle,
      label: t('settings.report'),
      description: t('settings.report_desc'),
      action: () => navigate('/report'),
      danger: false,
    },
    {
      icon: Info,
      label: t('settings.about'),
      description: t('settings.about_desc'),
      action: () => navigate('/about'),
      danger: false,
    },
  ];

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      {/* Header */}
      <motion.div
        className="p-6 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>
        </div>
      </motion.div>

      {/* Profile Card */}
      <div className="px-6 mb-6">
        <GlassCard className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{getRoleLabel()}</h2>
              <p className="text-sm text-muted-foreground">
                {t('settings.anonymous_user')}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Language Selection */}
      <div className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{t('settings.language')}</h3>
                  <p className="text-xs text-muted-foreground">
                    {t('settings.language_desc')}
                  </p>
                </div>
              </div>
            </div>
            <LanguageToggle />
          </GlassCard>
        </motion.div>
      </div>

      {/* Menu Items */}
      <div className="px-6 space-y-3">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <GlassCard
                className="p-4 cursor-pointer"
                onClick={item.action}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    item.danger ? 'bg-destructive/10' : 'bg-secondary'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      item.danger ? 'text-destructive' : 'text-primary'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-medium ${
                      item.danger ? 'text-destructive' : 'text-foreground'
                    }`}>
                      {item.label}
                    </h3>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <ChevronLeft className="w-5 h-5 text-muted-foreground" />
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Version */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-xs text-muted-foreground">AfyaShare v1.0.0</p>
        <p className="text-xs text-muted-foreground mt-1">
          صنع بحب في الجزائر 🇩🇿
        </p>
      </motion.div>

      <BottomNav />
    </div>
  );
};

export default Settings;
