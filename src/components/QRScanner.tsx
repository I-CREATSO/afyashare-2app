import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { validatePharmacyQR, PharmacyQRPayload } from '@/lib/pharmacyQRValidation';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/button';
import GlassCard from '@/components/ui/GlassCard';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (pharmacy: PharmacyQRPayload) => void;
}

const QRScanner = ({ isOpen, onClose, onSuccess }: QRScannerProps) => {
  const { t, dir, language } = useLanguage();
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerDivId = 'qr-reader';

  useEffect(() => {
    if (isOpen && !scannerRef.current) {
      initScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const initScanner = async () => {
    try {
      setIsScanning(true);
      setError(null);

      const html5QrCode = new Html5Qrcode(scannerDivId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        onScanSuccess,
        onScanError
      );
    } catch (err: any) {
      console.error('Failed to start scanner:', err);
      setError(err.message || t('qr.allow_camera'));
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
      } catch (err) {
        console.error('Failed to stop scanner:', err);
      }
    }
  };

  const onScanSuccess = (decodedText: string) => {
    // Validate QR code
    const validation = validatePharmacyQR(decodedText);

    if (validation.isValid && validation.pharmacy) {
      setSuccess(true);
      setIsScanning(false);
      
      // Stop scanner
      stopScanner();

      // Call success callback after animation
      setTimeout(() => {
        onSuccess(validation.pharmacy!);
        handleClose();
      }, 1500);
    } else {
      setError(language === 'ar' ? validation.errorAr! : validation.error!);
      setIsScanning(false);
      stopScanner();
    }
  };

  const onScanError = (errorMessage: string) => {
    // Ignore continuous scan errors, only show critical ones
    if (errorMessage.includes('NotFoundException')) {
      return; // Normal - no QR code in view
    }
    console.warn('QR Scan error:', errorMessage);
  };

  const handleClose = () => {
    stopScanner();
    setIsScanning(false);
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleRetry = () => {
    setError(null);
    setSuccess(false);
    initScanner();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Scanner Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md z-50"
            dir={dir}
          >
            <GlassCard className="p-6 h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">
                  {t('qr.scan_title')}
                </h2>
                <button
                  onClick={handleClose}
                  className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scanner Area */}
              <div className="flex-1 flex flex-col items-center justify-center">
                {isScanning && !error && !success && (
                  <div className="w-full">
                    <p className="text-sm text-muted-foreground text-center mb-4">
                      {t('qr.scan_instruction')}
                    </p>
                    <div
                      id={scannerDivId}
                      className="w-full rounded-2xl overflow-hidden border-2 border-primary"
                    />
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <p className="text-xs text-muted-foreground">
                        {t('qr.scanning')}
                      </p>
                    </div>
                  </div>
                )}

                {/* Success State */}
                {success && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center"
                  >
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-success/20 flex items-center justify-center">
                      <CheckCircle className="w-12 h-12 text-success" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {t('qr.scan_success')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {language === 'ar' 
                        ? 'تم التحقق من الصيدلية بنجاح'
                        : 'Pharmacie vérifiée avec succès'}
                    </p>
                  </motion.div>
                )}

                {/* Error State */}
                {error && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center"
                  >
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-destructive/20 flex items-center justify-center">
                      <AlertCircle className="w-12 h-12 text-destructive" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {t('qr.scan_error')}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      {error}
                    </p>
                    <Button
                      onClick={handleRetry}
                      className="btn-primary-gradient"
                    >
                      <Camera className="w-4 h-4 ml-2" />
                      {language === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}
                    </Button>
                  </motion.div>
                )}

                {/* Initial State */}
                {!isScanning && !error && !success && (
                  <div className="text-center">
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                      <Camera className="w-12 h-12 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                      {t('qr.allow_camera')}
                    </p>
                    <Button
                      onClick={initScanner}
                      className="btn-primary-gradient"
                    >
                      <Camera className="w-4 h-4 ml-2" />
                      {language === 'ar' ? 'بدء المسح' : 'Commencer le scan'}
                    </Button>
                  </div>
                )}
              </div>

              {/* Help Text */}
              <div className="mt-4 p-3 rounded-xl bg-secondary/50">
                <p className="text-xs text-center text-muted-foreground">
                  {t('qr.required_message')}
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default QRScanner;
