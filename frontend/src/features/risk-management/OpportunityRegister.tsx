import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Eye, Edit } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Opportunity } from '@/types';
import { riskService } from '@/services/risk.service';

export default function OpportunityRegister() {
  const { t } = useTranslation();
  const _navigate = useNavigate();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    riskService.getOpportunities().then(setOpportunities).finally(() => setLoading(false));
  }, []);

  return (
    <PageHeader
      actions={
        <div className="flex items-center gap-2">
          <Button onClick={() => navigate('/opportunities/new')} icon={<Plus className="h-4 w-4" />}>{t('common.create')}</Button>
        </div>
      }
    >
      <DataTable
        columns={[
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'category', header: t('risk.opportunityCategory') },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="risk" /> },
          { key: 'department', header: t('risk.department') },
          { key: 'identifiedBy', header: t('common.identifiedBy'), render: (item) => item.identifiedBy?.fullName || item.identifiedById },
          { key: 'identifiedDate', header: t('common.date') },
          { key: 'actions', header: t('common.actions'), render: (_item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={opportunities}
        keyExtractor={(item) => item.id}
        searchable
        loading={loading}
      />
    </PageHeader>
  );
}
