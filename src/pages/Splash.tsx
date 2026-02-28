import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Shield } from 'lucide-react';
import { hasAcceptedDisclaimer, getRole } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';

const Splash = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Flow: Splash -> Role -> Disclaimer -> App
      const role = getRole();
      const accepted = hasAcceptedDisclaimer();

      if (!role) {
        // Step 1: Role Selection
        navigate('/role', { replace: true });
      } else if (!accepted) {
        // Step 2: Disclaimer (if role exists but disclaimer not accepted)
        navigate('/disclaimer', { replace: true });
      } else {
        // Step 3: App (Home)
        navigate('/home', { replace: true });
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden" dir="rtl">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-primary/10"
            style={{
              width: Math.random() * 200 + 100,
              height: Math.random() * 200 + 100,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Logo & Branding */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo Icon */}
        <motion.div
          className="relative mb-6"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center shadow-elevated">
            <Heart className="w-14 h-14 text-primary-foreground" />
          </div>
          <motion.div
            className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-success flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Shield className="w-5 h-5 text-success-foreground" />
          </motion.div>
        </motion.div>

        {/* App Name */}
        <motion.h1
          className="text-4xl font-bold text-foreground mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          AfyaShare
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="text-lg text-muted-foreground mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {t('app.tagline')}
        </motion.p>

        {/* Loading Indicator */}
        <motion.div
          className="flex gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 rounded-full bg-primary"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Splash;
