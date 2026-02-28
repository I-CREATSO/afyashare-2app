import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import { QrCode, Download, Share2, Info } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import GlassCard from './GlassCard';
import { Button } from './button';

export interface DonationBatch {
  id: string;
  donorId: string;
  pharmacyId: string;
  pharmacyName: string;
  medicines: {
    medicineId: string;
    name: string;
    dosage: string;
    quantity: number;
    condition: 'new' | 'used';
    expiryMonth: number;
    expiryYear: number;
  }[];
  createdAt: string;
  status: 'pending_reception' | 'confirmed' | 'published';
}

interface DonationQRCodeProps {
  batch: DonationBatch;
  onClose?: () => void;
}

const DonationQRCode = ({ batch, onClose }: DonationQRCodeProps) => {
  const { language } = useLanguage();

  // QR Code data - compact JSON format
  const qrData = JSON.stringify({
    id: batch.id,
    donor: batch.donorId,
    pharmacy: batch.pharmacyId,
    count: batch.medicines.length,
    timestamp: batch.createdAt,
  });

  const handleDownload = () => {
    const svg = document.getElementById('donation-qr-code');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');

      const downloadLink = document.createElement('a');
      downloadLink.download = `donation-${batch.id}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: language === 'ar' ? 'رمز التبرع' : 'Code de don',
          text: language === 'ar' 
            ? `رمز QR للتبرع بـ ${batch.medicines.length} دواء`
            : `Code QR pour don de ${batch.medicines.length} médicaments`,
        });
      } catch (err) {
        console.log('Share failed:', err);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      {/* Info Banner */}
      <GlassCard className="p-4 bg-blue-500/10 border-blue-500/20">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">
              {language === 'ar' ? 'كيف تستخدم هذا الرمز؟' : 'Comment utiliser ce code ?'}
            </p>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
              <li>
                {language === 'ar' 
                  ? 'احفظ هذا الرمز على هاتفك (للمرجع فقط)'
                  : 'Enregistrez ce code sur votre téléphone (pour référence uniquement)'}
              </li>
              <li>
                {language === 'ar'
                  ? `اذهب إلى ${batch.pharmacyName}`
                  : `Rendez-vous à ${batch.pharmacyName}`}
              </li>
              <li>
                {language === 'ar'
                  ? 'سلّم الأدوية واطلب من الصيدلي مسح رمز QR الخاص بالصيدلية'
                  : 'Remettez les médicaments et demandez au pharmacien de scanner le QR code de la pharmacie'}
              </li>
              <li>
                {language === 'ar'
                  ? 'سيتم نشر تبرعك تلقائياً بعد المسح'
                  : 'Votre don sera publié automatiquement après le scan'}
              </li>
            </ol>
          </div>
        </div>
      </GlassCard>

      {/* QR Code Display */}
      <GlassCard className="p-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <QrCode className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-bold text-foreground">
              {language === 'ar' ? 'رمز التبرع' : 'Code de don'}
            </h3>
          </div>

          {/* QR Code */}
          <div className="bg-white p-6 rounded-2xl inline-block">
            <QRCodeSVG
              id="donation-qr-code"
              value={qrData}
              size={256}
              level="H"
              includeMargin={true}
            />
          </div>

          {/* Batch Info */}
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              {language === 'ar' ? 'رقم التبرع:' : 'N° de don:'} <span className="font-mono text-foreground">{batch.id.slice(0, 8)}</span>
            </p>
            <p className="text-muted-foreground">
              {language === 'ar' ? 'عدد الأدوية:' : 'Nombre de médicaments:'} <span className="font-semibold text-foreground">{batch.medicines.length}</span>
            </p>
            <p className="text-muted-foreground">
              {language === 'ar' ? 'الصيدلية:' : 'Pharmacie:'} <span className="font-semibold text-foreground">{batch.pharmacyName}</span>
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={handleDownload}
          variant="outline"
          className="flex-1 h-12"
        >
          <Download className="w-4 h-4 ml-2" />
          {language === 'ar' ? 'تحميل' : 'Télécharger'}
        </Button>
        {navigator.share && (
          <Button
            onClick={handleShare}
            variant="outline"
            className="flex-1 h-12"
          >
            <Share2 className="w-4 h-4 ml-2" />
            {language === 'ar' ? 'مشاركة' : 'Partager'}
          </Button>
        )}
      </div>

      {/* Warning */}
      <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
        <p className="text-xs text-center text-muted-foreground">
          ⚠️ {language === 'ar'
            ? 'لن يتم نشر التبرع إلا بعد تأكيد الصيدلية بمسح رمز QR الخاص بها'
            : 'Le don ne sera publié qu\'après confirmation de la pharmacie en scannant son code QR'}
        </p>
      </div>

      {onClose && (
        <Button
          onClick={onClose}
          className="w-full btn-primary-gradient h-12"
        >
          {language === 'ar' ? 'حسناً' : 'OK'}
        </Button>
      )}
    </motion.div>
  );
};

export default DonationQRCode;
