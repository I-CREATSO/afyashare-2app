import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Plus, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import DonationChoiceSheet from './DonationChoiceSheet';

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [showDonationChoice, setShowDonationChoice] = useState(false);

  const isHome = location.pathname === '/home';
  const isSettings = location.pathname === '/settings';

  // RTL: flex-row-reverse makes the visual order: Settings | Add | Home
  // LTR: flex-row makes the visual order: Home | Add | Settings
  return (
    <motion.nav
      className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border z-50"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    >
      <div
        className={cn(
          'flex items-end justify-around px-6 pb-3 pt-1 max-w-lg mx-auto',
          dir === 'rtl' ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        {/* ── Home ─────────────────────────────────────────── */}
        <motion.button
          onClick={() => navigate('/home')}
          className={cn(
            'relative flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors',
            isHome ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          )}
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.05 }}
        >
          {isHome && (
            <motion.div
              layoutId="activeTab"
              className="absolute inset-0 bg-primary/10 rounded-xl"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Home className="w-5 h-5 relative z-10" />
          <span className="text-xs font-medium relative z-10">{t('nav.home')}</span>
        </motion.button>

        {/* ── Add FAB ───────────────────────────────────────── */}
        <div className="relative flex flex-col items-center" style={{ marginBottom: '6px' }}>
          <motion.button
            onClick={() => setShowDonationChoice(true)}
            className={cn(
              'w-14 h-14 rounded-full flex items-center justify-center',
              'bg-gradient-to-br from-primary to-primary/70',
              'shadow-xl shadow-primary/30',
              '-translate-y-3'
            )}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            aria-label={t('nav.donate')}
          >
            <Plus className="w-7 h-7 text-white" strokeWidth={2.5} />
          </motion.button>
          <span className="text-xs font-medium text-muted-foreground -mt-1">
            {t('nav.donate')}
          </span>
        </div>

        {/* ── Settings ─────────────────────────────────────── */}
        <motion.button
          onClick={() => navigate('/settings')}
          className={cn(
            'relative flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors',
            isSettings ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          )}
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.05 }}
        >
          {isSettings && (
            <motion.div
              layoutId="activeTab"
              className="absolute inset-0 bg-primary/10 rounded-xl"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
            />
          )}
          <Settings className="w-5 h-5 relative z-10" />
          <span className="text-xs font-medium relative z-10">{t('nav.settings')}</span>
        </motion.button>
      </div>

      {/* Donation Choice Sheet */}
      <DonationChoiceSheet
        isOpen={showDonationChoice}
        onClose={() => setShowDonationChoice(false)}
      />
    </motion.nav>
  );
};

export default BottomNav;
