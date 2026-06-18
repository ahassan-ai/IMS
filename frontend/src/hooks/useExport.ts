import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { reportingService } from '@/services/reporting.service';

interface UseExportReturn {
  exporting: boolean;
  exportToPdf: (reportId: string) => Promise<void>;
  exportToExcel: (reportId: string) => Promise<void>;
  exportReport: (reportId: string, format: string) => Promise<void>;
}

export function useExport(): UseExportReturn {
  const [exporting, setExporting] = useState(false);
  const { t } = useTranslation();

  const exportReport = useCallback(
    async (reportId: string, format: string) => {
      setExporting(true);
      try {
        await reportingService.downloadReport(reportId, format);
        toast.success(t('common.success'));
      } catch {
        toast.error(t('error.exportFailed'));
      } finally {
        setExporting(false);
      }
    },
    [t]
  );

  const exportToPdf = useCallback(
    async (reportId: string) => {
      await exportReport(reportId, 'pdf');
    },
    [exportReport]
  );

  const exportToExcel = useCallback(
    async (reportId: string) => {
      await exportReport(reportId, 'xlsx');
    },
    [exportReport]
  );

  return { exporting, exportToPdf, exportToExcel, exportReport };
}
