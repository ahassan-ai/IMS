import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { managementReviewService } from '@/services/management-review.service';

interface AutoGenerateInputsProps {
  reviewId: string;
  onClose: () => void;
}

export function AutoGenerateInputs({ reviewId, onClose }: AutoGenerateInputsProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<string[]>([]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await managementReviewService.generateInputs(reviewId);
      setGenerated(result?.inputs?.map((i: { title: string }) => i.title) || [t('common.success')]);
    } catch {
      toast.error(t('common.error'));
    }
    setLoading(false);
  };

  return (
    <Modal isOpen onClose={onClose} title={t('managementReview.autoGenerate')} size="md">
      <div className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">{t('managementReview.generateInputs')}</p>
        <Button onClick={handleGenerate} loading={loading} disabled={generated.length > 0}>
          {loading ? t('common.loading') : t('managementReview.generateInputs')}
        </Button>
        {generated.length > 0 && (
          <div className="space-y-2">
            {generated.map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-ok-50 dark:bg-ok-900/20 text-sm text-gray-700 dark:text-gray-300">
                <CheckCircle className="h-4 w-4 text-ok-500" /> {item}
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>{t('common.close')}</Button>
          {generated.length > 0 && <Button onClick={() => { toast.success(t('common.success')); onClose(); }}>{t('common.save')}</Button>}
        </div>
      </div>
    </Modal>
  );
}
