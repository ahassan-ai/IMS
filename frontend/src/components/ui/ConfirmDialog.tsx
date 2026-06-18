import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  loading,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={title || t('common.areYouSure')}
    >
      <div className="flex flex-col items-center text-center py-4">
        <div
          className={`rounded-full p-3 mb-4 ${
            variant === 'danger'
              ? 'bg-critical-100 text-critical-600 dark:bg-critical-900/30'
              : variant === 'warning'
                ? 'bg-warning-100 text-warning-600 dark:bg-warning-900/30'
                : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
          }`}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          {message || t('common.confirmDelete')}
        </p>
      </div>
      <div className="flex justify-center gap-3">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          {cancelLabel || t('common.cancel')}
        </Button>
        <Button
          variant={variant === 'danger' ? 'danger' : 'primary'}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel || t('common.confirm')}
        </Button>
      </div>
    </Modal>
  );
}
