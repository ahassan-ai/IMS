import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { TrainingPlan } from '@/types';
import { trainingService } from '@/services/training.service';

export default function TrainingPlanDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      trainingService.getPlanById(id).then(setPlan).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !plan) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('training.planNumber')} value={plan.planNumber} />
          <Card title={t('common.title')} value={plan.title} />
          <Card title={t('training.year')} value={<Badge variant="info">{plan.year}</Badge>} />
          <Card title={t('common.status')} value={<StatusBadge status={plan.status} type="training" />} />
        </div>
      </div>
    )},
    { id: 'courses', label: t('training.courses'), content: (
      <div className="space-y-3">
        {(plan.courses || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (plan.courses || []).map((course, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{course.title}</p>
                <p className="text-sm text-gray-500">{t('training.enrollments')}: {(course as any).enrollmentsCount ?? (course as any).enrollments?.length ?? 0}</p>
              </div>
              <StatusBadge status={course.status} type="training" />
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
          <Button variant="ghost" onClick={() => navigate('/training')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{plan.title}</h1>
        </div>
        <Button onClick={() => navigate(`/training/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
