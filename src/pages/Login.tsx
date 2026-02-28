import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import GlassCard from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { t, dir } = useLanguage();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);

    if (result.success) {
      // Redirect to intended destination or home
      const from = (location.state as any)?.from?.pathname || '/home';
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'حدث خطأ ما');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" dir={dir}>
      {/* Header */}
      <motion.div
        className="text-center mb-8 relative w-full max-w-md"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-0 right-0">
          <LanguageToggle />
        </div>
        
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-primary-light flex items-center justify-center">
          <LogIn className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('auth.login.title')}</h1>
        <p className="text-muted-foreground">{t('auth.login.subtitle')}</p>
      </motion.div>

      {/* Login Form */}
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="text-sm text-foreground font-medium mb-2 block flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                {t('auth.email_label')}
              </label>
              <Input
                type="text"
                placeholder="example@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-glass h-12"
                required
                dir="ltr"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-sm text-foreground font-medium mb-2 block flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                {t('auth.password_label')}
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="input-glass h-12"
                required
                dir="ltr"
              />
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                className="p-3 rounded-xl bg-destructive/10 border border-destructive/20"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <p className="text-sm text-destructive text-center">{error}</p>
              </motion.div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full btn-primary-gradient h-14 text-lg"
            >
              {loading ? '...' : t('auth.login_button')}
            </Button>
          </form>

          {/* Register Link */}
          <div className="mt-6 pt-6 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.no_account')}{' '}
              <Link to="/register" className="text-primary font-semibold hover:underline">
                {t('auth.create_account')}
              </Link>
            </p>
          </div>
        </GlassCard>

        {/* Back to Home */}
        <motion.div
          className="mt-4 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={() => navigate('/home')}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 mx-auto"
          >
            <ArrowRight className={`w-4 h-4 ${dir === 'ltr' ? 'rotate-180' : ''}`} />
            {t('action.back_home')}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
