import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileSpreadsheet, FileType, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { dataExportService } from '@/services/data-export.service';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface DataExportButtonProps {
  entityType: string;
  filters?: Record<string, unknown>;
  className?: string;
  label?: string;
}

const formats = [
  { value: 'pdf', label: 'PDF', icon: FileText },
  { value: 'csv', label: 'CSV', icon: FileType },
  { value: 'excel', label: 'Excel', icon: FileSpreadsheet },
];

export function DataExportButton({ entityType, filters, className, label }: DataExportButtonProps) {
  const { t, i18n } = useTranslation();
  const direction = typeof i18n.dir === 'function' ? i18n.dir() : 'ltr';
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setExporting(format);
    try {
      const blob = await dataExportService.exportEntityData(entityType, format, filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${entityType}_export.${format === 'excel' ? 'xlsx' : format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t('common.success'));
    } catch {
      toast.error(t('error.exportFailed'));
    } finally {
      setExporting(null);
      setOpen(false);
    }
  };

  return (
    <div className={clsx('relative', className)}>
      <Button onClick={() => setOpen(!open)} variant="outline" icon={<Download className="h-4 w-4" />}>
        {label || t('common.export')}
      </Button>
      {open && (
        <div className={clsx('absolute mt-2 w-44 bg-white dark:bg-gray-900 rounded-lg shadow-lg border dark:border-gray-800 py-1 z-50', direction === 'rtl' ? 'left-0' : 'right-0')}>
          {formats.map((fmt) => (
            <button
              key={fmt.value}
              onClick={() => handleExport(fmt.value)}
              disabled={exporting === fmt.value}
              className={clsx('w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-3', direction === 'rtl' ? 'text-right' : 'text-left')}
            >
              <fmt.icon className="h-4 w-4" />
              {fmt.label}
              {exporting === fmt.value && <span className={clsx('text-xs text-gray-400', direction === 'rtl' ? 'mr-auto' : 'ml-auto')}>{t('common.loading')}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
