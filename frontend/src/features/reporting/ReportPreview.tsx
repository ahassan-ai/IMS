import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { reportingService } from '@/services/reporting.service';
import toast from 'react-hot-toast';

export default function ReportPreview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [reportData, setReportData] = useState<Record<string, unknown> | null>(null);
  const [reportType, setReportType] = useState<string>('');
  const [reportFormat, setReportFormat] = useState<string>('pdf');
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | null>(null);

  useEffect(() => {
    try {
      const data = sessionStorage.getItem('reportData');
      const type = sessionStorage.getItem('reportType');
      const format = sessionStorage.getItem('reportFormat');
      const dr = sessionStorage.getItem('dateRange');
      if (data) setReportData(JSON.parse(data));
      if (type) setReportType(type);
      if (format) setReportFormat(format);
      if (dr) setDateRange(JSON.parse(dr));
    } catch {
      // ignore parse errors
    }
  }, []);

  const handleExport = async () => {
    if (!dateRange) return;
    setExporting(true);
    try {
      const blob = await reportingService.exportReport({
        type: reportType,
        format: reportFormat as 'pdf' | 'excel' | 'pptx' | 'docx',
        dateRange,
      });

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report.${reportFormat}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(t('common.success'));
    } catch {
      toast.error(t('common.error'));
    } finally {
      setExporting(false);
    }
  };

  const renderValue = (value: unknown): string => {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    if (value === null || value === undefined) return '-';
    return JSON.stringify(value);
  };

  const renderReportContent = () => {
    if (!reportData) {
      return (
        <div className="text-center py-12 text-gray-500">
          {t('reports.noData') || 'No report data available. Generate a report first.'}
        </div>
      );
    }

    const renderTableRows = (arr: Record<string, unknown>[]) =>
      arr.map((row, i) => (
        <tr key={i}>
          {Object.entries(row).map(([key, val]) => (
            <td key={key} className="px-4 py-2 text-center first:text-left font-medium text-gray-900 first:text-gray-900">
              {renderValue(val)}
            </td>
          ))}
        </tr>
      ));

    const tableData = Object.entries(reportData).find(
      ([, val]) => Array.isArray(val) && val.length > 0 && typeof val[0] === 'object',
    );

    return (
      <>
        <div className="grid grid-cols-3 gap-6 mb-8">
          {Object.entries(reportData)
            .filter(([, val]) => typeof val === 'number')
            .slice(0, 6)
            .map(([key, val]) => (
              <div key={key} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-3xl font-bold text-primary-600">{renderValue(val)}</p>
                <p className="text-sm text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}</p>
              </div>
            ))}
        </div>

        {tableData && (
          <div className="mb-6 overflow-x-auto">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 capitalize">
              {tableData[0].replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
            </h3>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {Object.keys((tableData[1] as Record<string, unknown>[])[0]).map((col) => (
                    <th key={col} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      {col.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800">
                {renderTableRows(tableData[1] as Record<string, unknown>[])}
              </tbody>
            </table>
          </div>
        )}

        <div className="text-sm text-gray-500 mt-8 pt-4 border-t dark:border-gray-800">
          <p>{t('reports.generated') || 'Generated'} | IMS Audit Platform</p>
        </div>
      </>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/reports')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold capitalize">
            {reportType.replace(/_/g, ' ')} {t('reports.report')}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()} icon={<Printer className="h-4 w-4" />}>{t('common.print')}</Button>
          <Button onClick={handleExport} loading={exporting} icon={<Download className="h-4 w-4" />}>{t('reports.exportReport')}</Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-8 shadow-sm">
        {renderReportContent()}
      </div>
    </div>
  );
}
