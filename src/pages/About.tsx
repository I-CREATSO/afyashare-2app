import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Info, ArrowRight, Search, Users, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from '@/components/ui/GlassCard';

const About = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();

  const sections = [
    {
      icon: Search,
      title: t('about.section.search'),
      description: t('about.section.search_desc'),
      color: 'from-primary to-primary-light',
    },
    {
      icon: Users,
      title: t('about.section.connect'),
      description: t('about.section.connect_desc'),
      color: 'from-blue-500 to-cyan-400',
    },
    {
      icon: Heart,
      title: t('about.section.recover'),
      description: t('about.section.recover_desc'),
      color: 'from-success to-emerald-400',
    },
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
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{t('about.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('about.subtitle')}</p>
        </div>
      </motion.div>

      {/* How It Works */}
      <div className="space-y-4 mb-6">
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${section.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {section.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {section.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Mission */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <GlassCard className="p-6 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">{t('about.mission_title')}</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t('about.mission_desc')}
          </p>
        </GlassCard>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        className="p-4 rounded-xl bg-warning/10 border border-warning/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <h4 className="text-sm font-semibold text-foreground mb-2">
          ⚠️ {t('disclaimer.warning')}
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t('disclaimer.footer')}
        </p>
      </motion.div>
    </div>
  );
};

export default About;
