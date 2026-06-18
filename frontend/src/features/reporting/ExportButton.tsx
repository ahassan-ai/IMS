import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, FileText, FileSpreadsheet, File } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface ExportButtonProps {
  reportId: string;
  className?: string;
}

const formats = [
  { value: 'pdf', label: 'PDF', icon: FileText },
  { value: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
  { value: 'pptx', label: 'PowerPoint', icon: FileText },
  { value: 'docx', label: 'Word', icon: File },
];

export function ExportButton({ reportId, className }: ExportButtonProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setExporting(format);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success(t('common.success'));
    setExporting(null);
    setOpen(false);
  };

  return (
    <div className={clsx('relative', className)}>
      <Button onClick={() => setOpen(!open)} icon={<Download className="h-4 w-4" />}>
        {t('common.export')}
      </Button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-lg shadow-lg border dark:border-gray-800 py-1 z-50">
          {formats.map((fmt) => (
            <button
              key={fmt.value}
              onClick={() => handleExport(fmt.value)}
              disabled={exporting === fmt.value}
              className="w-full px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-3"
            >
              <fmt.icon className="h-4 w-4" />
              {fmt.label}
              {exporting === fmt.value && <span className="ml-auto text-xs text-gray-400">{t('common.loading')}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
