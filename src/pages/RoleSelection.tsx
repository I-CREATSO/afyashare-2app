import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Gift, Building2, Heart, Mail, ArrowRight } from 'lucide-react';
import { setRole, UserRole } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const RoleSelection = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [showPharmacyInfo, setShowPharmacyInfo] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    if (role === 'entity') {
      // Show info modal for entity (pharmacy/charity)
      setShowPharmacyInfo(true);
      return;
    }
    
    setRole(role);
    // Flow: Role -> Disclaimer -> App
    // No auth check here - auth is deferred until specific actions
    navigate('/disclaimer', { replace: true });
  };

  // Info Card for Pharmacy
  if (showPharmacyInfo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6" dir={dir}>
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <GlassCard className="p-6">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                <Building2 className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-3">
                {t('info.pharmacy.title')}
              </h2>
              
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {t('info.trust_safety')}
              </p>

              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <p className="text-sm font-semibold text-foreground">{t('info.join')}</p>
                </div>
                <a 
                  href="mailto:support@afyashare.dz"
                  className="text-primary font-semibold hover:underline"
                >
                  support@afyashare.dz
                </a>
              </div>

              <div className="space-y-2 mb-6 text-start">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className="text-success">✓</span>
                  {t('info.step1')}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className="text-success">✓</span>
                  {t('info.step2')}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className="text-success">✓</span>
                  {t('info.step3')}
                </p>
              </div>

              <Button
                onClick={() => setShowPharmacyInfo(false)}
                className="w-full btn-primary-gradient h-12"
              >
                <ArrowRight className="w-5 h-5 ml-2" />
                {t('info.back')}
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    );
  }


  // Main Role Selection
  const roles = [
    {
      id: 'user' as UserRole,
      icon: User,
      title: t('role.user'),
      description: t('role.user.desc'),
      color: 'from-primary to-primary-light',
    },
    {
      id: 'entity' as UserRole,
      icon: Building2,
      title: t('role.entity'),
      description: t('role.entity.desc'),
      color: 'from-blue-500 to-cyan-400',
      blocked: true,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col p-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-4 right-4">
          <LanguageToggle />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {t('role.select.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('role.select.subtitle')}
        </p>
      </motion.div>

      {/* Role Cards */}
      <div className="flex-1 space-y-4">
        {roles.map((role, index) => {
          const Icon = role.icon;
          return (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <GlassCard
                className={`p-5 ${!role.blocked ? 'cursor-pointer hover:shadow-elevated' : 'opacity-90'} transition-all duration-300`}
                onClick={() => handleRoleSelect(role.id)}
                whileHover={!role.blocked ? { scale: 1.02 } : {}}
                whileTap={!role.blocked ? { scale: 0.98 } : {}}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${role.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Text */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-foreground">
                        {role.title}
                      </h3>
                      {role.blocked && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-warning/20 text-warning">
                          {t('role.blocked')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  <motion.div
                    className="text-primary"
                    initial={{ x: 0 }}
                    whileHover={{ x: -5 }}
                  >
                    ←
                  </motion.div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Footer Note */}
      <motion.p
        className="text-center text-xs text-muted-foreground mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {t('role.footer')}
      </motion.p>
    </div>
  );
};

export default RoleSelection;
