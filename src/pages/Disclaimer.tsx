import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { acceptDisclaimer } from '@/lib/storage';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

const Disclaimer = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    if (accepted) {
      acceptDisclaimer();
      // Flow: Disclaimer -> App (Home)
      navigate('/home', { replace: true });
    }
  };

  const disclaimerPoints = [
    t('disclaimer.point1'),
    t('disclaimer.point2'),
    t('disclaimer.point3'),
    t('disclaimer.point4'),
    t('disclaimer.point5'),
  ];

  return (
    <div className="min-h-screen flex flex-col p-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-warning/20 flex items-center justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Shield className="w-10 h-10 text-warning" />
        </motion.div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {t('disclaimer.title')}
        </h1>
        <p className="text-muted-foreground">
          {t('disclaimer.subtitle')}
        </p>
      </motion.div>

      {/* Disclaimer Card */}
      <GlassCard className="flex-1 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
          <AlertTriangle className="w-5 h-5 text-warning" />
          <h2 className="font-semibold text-foreground">{t('disclaimer.warning')}</h2>
        </div>

        <div className="space-y-4">
          {disclaimerPoints.map((point, index) => (
            <motion.div
              key={index}
              className="flex items-start gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <p className="text-sm text-foreground leading-relaxed">{point}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            {t('disclaimer.footer')}
          </p>
        </div>
      </GlassCard>

      {/* Accept Checkbox */}
      <motion.div
        className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-secondary"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Checkbox
          id="accept"
          checked={accepted}
          onCheckedChange={(checked) => setAccepted(checked === true)}
        />
        <label
          htmlFor="accept"
          className="text-sm font-medium text-foreground cursor-pointer"
        >
          {t('disclaimer.accept')}
        </label>
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Button
          onClick={handleAccept}
          disabled={!accepted}
          className="w-full btn-primary-gradient h-14 text-lg"
        >
          {t('action.continue')}
        </Button>
      </motion.div>
    </div>
  );
};

export default Disclaimer;
