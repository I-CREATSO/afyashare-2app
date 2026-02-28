// Reporting system for inappropriate content or issues
// Allows users to report problems with donations, pharmacies, or charities

export type ReportType = 'bug' | 'inappropriate' | 'pharmacy_issue' | 'charity_issue' | 'fake_donation' | 'other';

export interface Report {
  id: string;
  type: ReportType;
  targetType: 'medicine' | 'pharmacy' | 'charity' | 'app';
  targetId?: string;
  description: string;
  reporterEmail?: string;
  screenshots?: string[];
  status: 'open' | 'resolved' | 'closed';
  createdAt: string;
  resolvedAt?: string;
  adminNotes?: string;
}

const REPORTS_KEY = 'afyashare_reports';

// Get all reports
export const getReports = (): Report[] => {
  const data = localStorage.getItem(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
};

// Submit a new report
export const submitReport = (
  type: ReportType,
  targetType: 'medicine' | 'pharmacy' | 'charity' | 'app',
  description: string,
  targetId?: string,
  reporterEmail?: string
): Report => {
  const reports = getReports();

  const newReport: Report = {
    id: crypto.randomUUID(),
    type,
    targetType,
    targetId,
    description,
    reporterEmail,
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  reports.push(newReport);
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));

  // TODO: In production, send notification to admin
  console.log('New report submitted:', newReport);

  return newReport;
};

// Update report status (admin only)
export const updateReportStatus = (
  reportId: string,
  status: 'open' | 'resolved' | 'closed',
  adminNotes?: string
): Report | null => {
  const reports = getReports();
  const index = reports.findIndex((r) => r.id === reportId);

  if (index === -1) return null;

  reports[index] = {
    ...reports[index],
    status,
    adminNotes,
    resolvedAt: status === 'resolved' ? new Date().toISOString() : reports[index].resolvedAt,
  };

  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  return reports[index];
};

// Get open reports count (for admin dashboard)
export const getOpenReportsCount = (): number => {
  const reports = getReports();
  return reports.filter((r) => r.status === 'open').length;
};

// Report type labels
export const getReportTypeLabel = (type: ReportType): string => {
  const labels = {
    bug: 'خطأ تقني',
    inappropriate: 'محتوى غير لائق',
    pharmacy_issue: 'مشكلة مع صيدلية',
    charity_issue: 'مشكلة مع جمعية',
    fake_donation: 'تبرع وهمي',
    other: 'أخرى',
  };
  return labels[type];
};
