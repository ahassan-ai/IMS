import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { CustomerSatisfactionSurvey } from '@/types';
import { customerSatisfactionService } from '@/services/customer-satisfaction.service';

export default function SurveyDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState<CustomerSatisfactionSurvey | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      customerSatisfactionService.getSurveyById(id).then(setSurvey).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !survey) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('customerSatisfaction.surveyNumber')} value={survey.surveyNumber} />
          <Card title={t('common.title')} value={survey.title} />
          <Card title={t('customerSatisfaction.surveyType')} value={survey.surveyType ? <Badge variant="info">{survey.surveyType}</Badge> : '-'} />
          <Card title={t('customerSatisfaction.startDate')} value={new Date(survey.startDate).toLocaleDateString()} />
          <Card title={t('customerSatisfaction.endDate')} value={survey.endDate ? new Date(survey.endDate).toLocaleDateString() : '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={survey.status} type="survey" />} />
        </div>
      </div>
    )},
    { id: 'responses', label: t('customerSatisfaction.responses'), content: (
      <div className="space-y-3">
        {(survey.responses || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (survey.responses || []).map((res, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{res.respondentName || '-'}</p>
                <p className="text-sm text-gray-500">{new Date(res.createdAt).toLocaleDateString()}</p>
              </div>
              <Badge variant={(res.overallScore ?? 0) >= 70 ? 'success' : (res.overallScore ?? 0) >= 40 ? 'warning' : 'danger'} size="sm">{res.overallScore ?? '-'}</Badge>
            </div>
          ))
        )}
      </div>
    )},
    { id: 'gapAnalysis', label: t('customerSatisfaction.gapAnalysis'), content: (
      <div className="space-y-3">
        {(survey.gapAnalyses || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (survey.gapAnalyses || []).map((gap, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
              <p className="font-medium text-gray-900 dark:text-gray-100">{gap.surveyId}</p>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>{t('customerSatisfaction.currentScore')}: {gap.overallScore}</span>
                <span>{t('customerSatisfaction.targetScore')}: {gap.targetScore}</span>
              </div>
            </div>
          ))
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/customer-satisfaction')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{survey.title}</h1>
        </div>
        <Button onClick={() => navigate(`/customer-satisfaction/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
