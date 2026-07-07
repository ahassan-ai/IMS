import { useTranslation } from 'react-i18next';
import { Cloud, CloudOff, Loader2, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface FormSaveIndicatorProps {
  saving: boolean;
  hasChanges: boolean;
  lastSaved: Date | null;
  className?: string;
}

export function FormSaveIndicator({ saving, hasChanges, lastSaved, className }: FormSaveIndicatorProps) {
  const { t } = useTranslation();

  return (
    <div className={clsx('flex items-center gap-1.5 text-xs', className)}>
      {saving ? (
        <>
          <Loader2 className="h-3 w-3 animate-spin text-primary-500" />
          <span className="text-gray-500">{t('common.saving')}</span>
        </>
      ) : hasChanges ? (
        <>
          <CloudOff className="h-3 w-3 text-warning-500" />
          <span className="text-warning-600 dark:text-warning-400">{t('common.unsavedChanges')}</span>
        </>
      ) : lastSaved ? (
        <>
          <Check className="h-3 w-3 text-ok-500" />
          <span className="text-gray-400">
            {t('common.savedAt')} {lastSaved.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
          </span>
        </>
      ) : (
        <>
          <Cloud className="h-3 w-3 text-gray-400" />
          <span className="text-gray-400">{t('common.ready')}</span>
        </>
      )}
    </div>
  );
}
