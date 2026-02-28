// Disclaimer components for legal and safety protection

import { AlertTriangle, Info, Shield } from 'lucide-react';

// No Medical Advice Disclaimer
export const NoMedicalAdviceDisclaimer = () => {
  return (
    <div className="p-4 rounded-xl bg-warning/10 border border-warning/20" dir="rtl">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">
            تنبيه مهم
          </p>
          <p className="text-xs text-muted-foreground">
            هذا التطبيق وسيط إنساني فقط ولا يقدم استشارات طبية. استشر طبيبك أو صيدلي قبل استخدام أي دواء.
          </p>
        </div>
      </div>
    </div>
  );
};

// Information Only Badge
export const InformationOnlyBadge = () => {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-500">
      <Info className="w-3 h-3" />
      معلومات فقط
    </span>
  );
};

// No Payment Processing Disclaimer
export const NoPaymentDisclaimer = () => {
  return (
    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10" dir="rtl">
      <div className="flex items-start gap-2">
        <Shield className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          ℹ️ AfyaShare وسيط فقط • لا نتعامل مع الأموال
        </p>
      </div>
    </div>
  );
};

// Connector Only Footer
export const ConnectorOnlyFooter = () => {
  return (
    <div className="mt-4 pt-4 border-t border-border">
      <p className="text-xs text-center text-muted-foreground">
        AfyaShare منصة إنسانية للتواصل فقط • لا نقدم استشارات طبية أو خدمات مالية
      </p>
    </div>
  );
};

// Verify Medicine Warning
export const VerifyMedicineWarning = () => {
  return (
    <div className="p-3 rounded-lg bg-warning/10 border border-warning/20" dir="rtl">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
        <p className="text-xs text-muted-foreground">
          ⚠️ تأكد من صلاحية الدواء قبل التبرع به أو استخدامه
        </p>
      </div>
    </div>
  );
};

// Calm Error Message Component
interface CalmErrorProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
}

export const CalmError = ({ message, type = 'error' }: CalmErrorProps) => {
  const colors = {
    error: 'bg-destructive/10 border-destructive/20 text-destructive',
    warning: 'bg-warning/10 border-warning/20 text-warning',
    info: 'bg-blue-500/10 border-blue-500/20 text-blue-500',
  };

  const icons = {
    error: AlertTriangle,
    warning: AlertTriangle,
    info: Info,
  };

  const Icon = icons[type];

  return (
    <div className={`p-4 rounded-xl border ${colors[type]}`} dir="rtl">
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <p className="text-sm">{message}</p>
      </div>
    </div>
  );
};

// Generic Alternative Warning
export const GenericAlternativeWarning = () => {
  return (
    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20" dir="rtl">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">
            معلومات فقط - لا توجد تبرعات حالياً
          </p>
          <p className="text-xs text-muted-foreground">
            لم نجد تبرعات متوفرة، لكن إليك بدائل بنفس المادة الفعالة للإرشاد فقط
          </p>
        </div>
      </div>
    </div>
  );
};

// Psychotropic Drug Blocked Message
export const PsychotropicBlockedMessage = () => {
  return (
    <CalmError
      type="error"
      message="لأسباب تتعلق بالسلامة والقانون، لا يمكن التبرع بهذا الدواء"
    />
  );
};

// Used Non-Tablet Blocked Message
export const UsedNonTabletBlockedMessage = () => {
  return (
    <CalmError
      type="error"
      message="لأسباب تتعلق بالسلامة، الأدوية المستعملة يجب أن تكون أقراص فقط"
    />
  );
};

// Expired Medicine Message
export const ExpiredMedicineMessage = () => {
  return (
    <CalmError
      type="error"
      message="لا يمكن التبرع بالأدوية منتهية الصلاحية"
    />
  );
};

// Expiring Soon Warning
export const ExpiringSoonWarning = () => {
  return (
    <CalmError
      type="warning"
      message="الدواء قريب من انتهاء الصلاحية - يرجى ذكر ذلك عند التبرع"
    />
  );
};
