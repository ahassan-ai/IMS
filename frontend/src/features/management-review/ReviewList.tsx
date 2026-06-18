import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Plus, Eye, Edit } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { managementReviewService } from '@/services/management-review.service';
import type { ManagementReview } from '@/types';

export default function ReviewList() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['management-review'],
    queryFn: () => managementReviewService.getAll(),
  });

  const reviews = (Array.isArray(data) ? data : []) as ManagementReview[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('managementReview.title')}</h1>
        <Button onClick={() => navigate('/management-review/new')} icon={<Plus className="h-4 w-4" />}>{t('managementReview.newReview')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'date', header: t('managementReview.reviewDate'), render: (item) => (item as any).date ? new Date((item as any).date).toLocaleDateString() : '—' },
          { key: 'period', header: t('managementReview.reviewPeriod'), render: (item) => item.period ? <span className="capitalize">{t(`managementReview.${item.period}`)}</span> : '—' },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="review" /> },
          { key: 'chairperson', header: t('managementReview.chairperson'), render: (item) => (item as any).chairperson || '—' },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/management-review/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/management-review/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={reviews}
        keyExtractor={(item) => item.id}
        searchable
        loading={isLoading}
        onRowClick={(item) => navigate(`/management-review/${item.id}`)}
      />
    </div>
  );
}
