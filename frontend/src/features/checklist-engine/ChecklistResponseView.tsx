import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, X, Minus, Camera, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { checklistService } from '@/services/checklist.service';
import type { ChecklistResponse, ChecklistTemplate } from '@/types';

export default function ChecklistResponseView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [responses, setResponses] = useState<ChecklistResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setLoading(true);
      checklistService.getTemplateById(id).then((template) => {
        const auditIdFromTemplate = (template as ChecklistTemplate & { auditId?: string }).auditId || id;
        return checklistService.getResponses(auditIdFromTemplate);
      }).then(setResponses)
        .catch(() => setResponses([]))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>;
  }

  const complianceIcon = (c?: string) => {
    if (c === 'conformity') return <Check className="h-5 w-5 text-ok-500" />;
    if (c === 'non_conformity') return <X className="h-5 w-5 text-critical-500" />;
    return <Minus className="h-5 w-5 text-warning-500" />;
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/checklists')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{t('checklist.responses')}</h1>
      </div>

      {responses.length === 0 ? (
        <div className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</div>
      ) : (
        <div className="space-y-3">
          {responses.map((r) => (
            <div key={r.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{complianceIcon(r.compliance)}</div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">{r.question?.section?.title || r.question?.sectionId || ''}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{r.question?.questionText || ''}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{r.response}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {r.compliance && <Badge variant={r.compliance === 'conformity' ? 'success' : r.compliance === 'non_conformity' ? 'danger' : 'warning'}>{t(`checklist.${r.compliance}`)}</Badge>}
                    {r.evidence?.length ? <span className="flex items-center gap-1 text-xs text-gray-400"><Camera className="h-3 w-3" /> {t('checklist.evidence')}</span> : null}
                  </div>
                  {r.notes && <p className="text-xs text-gray-400 mt-1">{r.notes}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
