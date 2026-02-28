import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Mail, Send, CheckCircle } from 'lucide-react';
import { submitReport, getReportTypeLabel } from '@/lib/reportingSystem';
import type { ReportType } from '@/lib/reportingSystem';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Report = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    issueType: '' as ReportType | '',
    description: '',
    email: '',
  });

  const handleSubmit = () => {
    if (!formData.issueType || !formData.description) return;

    // Submit report using the reporting system
    submitReport(
      formData.issueType as ReportType,
      'app',
      formData.description,
      undefined,
      formData.email || undefined
    );

    setSubmitted(true);
  };

  // Success view
  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6" dir={dir}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          <GlassCard className="p-8 text-center max-w-sm">
            <motion.div
              className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-success to-emerald-400 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>

            <h2 className="text-2xl font-bold text-foreground mb-2">
              {t('report.success_title')}
            </h2>
            <p className="text-muted-foreground mb-6">
              {t('report.success_message')}
            </p>

            <Button
              onClick={() => navigate('/home')}
              className="w-full btn-primary-gradient h-12"
            >
              {t('action.back_home')}
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="flex items-center gap-3 mb-6 relative"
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
          <h1 className="text-2xl font-bold text-foreground">{t('report.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('report.subtitle')}</p>
        </div>
        
        {/* Language Toggle */}
        <div className="absolute top-0 right-0 ltr:right-0 rtl:left-0 rtl:right-auto">
             {/* Actually, LanguageToggle is usually top-right absolute. 
                But here we have a header flex. 
                Let's put LanguageToggle as a sibling flex item or absolute.
                The existing design had language toggle in the header flex.
                I will use LanguageToggle component.
             */}
        </div>
         <LanguageToggle />
      </motion.div>

      {/* Form */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
          <AlertCircle className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-foreground">{t('report.title')}</h2>
        </div>

        <div className="space-y-5">
          {/* Issue Type */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('report.issue_type')}
            </label>
            <Select
              value={formData.issueType}
              onValueChange={(value) => setFormData({ ...formData, issueType: value as ReportType })}
            >
              <SelectTrigger className="input-glass h-12">
                <SelectValue placeholder={t('report.issue_type')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bug">{t('report.type.bug')}</SelectItem>
                <SelectItem value="inappropriate">{t('report.type.inappropriate')}</SelectItem>
                <SelectItem value="pharmacy_issue">{t('report.type.pharmacy_issue')}</SelectItem>
                <SelectItem value="charity_issue">{t('report.type.charity_issue')}</SelectItem>
                <SelectItem value="fake_donation">{t('report.type.fake_donation')}</SelectItem>
                <SelectItem value="other">{t('report.type.other')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block">
              {t('report.description')}
            </label>
            <textarea
              placeholder={t('report.description_placeholder')}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-glass min-h-32 w-full resize-none p-4"
              rows={5}
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-sm text-foreground font-medium mb-2 block flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              {t('report.email')}
            </label>
            <Input
              type="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-glass h-12"
              dir="ltr"
            />
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!formData.issueType || !formData.description}
            className="w-full btn-primary-gradient h-14 text-lg flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            {t('report.submit')}
          </Button>

          {/* Note */}
          <p className="text-xs text-center text-muted-foreground">
            📧 {t('report.note')}
          </p>
        </div>
      </GlassCard>
    </div>
  );
};

export default Report;
