import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, FileSpreadsheet, FileType, X, Loader2, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { importService } from '@/services/import.service';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface ImportButtonProps {
  entityType: string;
  className?: string;
  label?: string;
  onSuccess?: () => void;
}

export function ImportButton({ entityType, className: _className, label, onSuccess }: ImportButtonProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; count?: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      const ext = selected.name.split('.').pop()?.toLowerCase();
      if (ext !== 'csv' && ext !== 'xlsx') {
        toast.error(t('common.importInvalidFormat'));
        return;
      }
      setFile(selected);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    setResult(null);
    try {
      const res = await importService.importEntityData(entityType, file);
      setResult(res);
      if (res.success) {
        toast.success(res.message);
        onSuccess?.();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error(t('common.error'));
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFile(null);
    setResult(null);
  };

  const formatLabel = label || t('common.import');

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline" icon={<Upload className="h-4 w-4" />}>
        {formatLabel}
      </Button>
      <Modal isOpen={open} onClose={handleClose} title={t('common.import')}>
        <div className="space-y-4 p-1">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t('common.importHint').replace('{entity}', entityType.replace(/_/g, ' '))}
          </p>

          <Button
            variant="outline"
            size="sm"
            onClick={() => importService.downloadTemplate(entityType).catch(() => toast.error(t('common.error')))}
            icon={<Download className="h-4 w-4" />}
            className="w-full"
          >
            {t('common.downloadTemplate')}
          </Button>

          <div
            onClick={() => fileInputRef.current?.click()}
            className={clsx(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              file ? 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500',
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileChange}
              className="hidden"
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                {file.name.endsWith('.csv') ? <FileType className="h-8 w-8 text-primary-500" /> : <FileSpreadsheet className="h-8 w-8 text-green-500" />}
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }} className="p-1 text-gray-400 hover:text-red-500">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-gray-400" />
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('common.importDropHint')}</p>
                <p className="text-xs text-gray-400">CSV, XLSX</p>
              </div>
            )}
          </div>

          {result && (
            <div className={clsx('p-3 rounded-lg text-sm flex items-start gap-3', result.success ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400')}>
              {result.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
              <span>{result.success ? `${result.count} rows imported` : result.message}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={handleClose}>{t('common.close')}</Button>
            <Button onClick={handleImport} disabled={!file || importing} loading={importing} icon={importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}>
              {importing ? t('common.loading') : t('common.import')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
