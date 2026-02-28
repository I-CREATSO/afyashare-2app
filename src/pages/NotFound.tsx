import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/GlassCard";
import { AlertCircle } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, dir } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6" dir={dir}>
      <GlassCard className="p-8 text-center max-w-sm">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertCircle className="w-12 h-12 text-destructive" />
        </div>
        <h1 className="mb-4 text-4xl font-bold text-foreground">{t('notfound.title')}</h1>
        <p className="mb-6 text-lg text-muted-foreground">{t('notfound.message')}</p>
        <Button 
          onClick={() => navigate('/')}
          className="btn-primary-gradient w-full h-12"
        >
          {t('notfound.back')}
        </Button>
      </GlassCard>
    </div>
  );
};

export default NotFound;
