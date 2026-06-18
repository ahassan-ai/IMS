import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Eye, Edit } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { ComplianceObligation } from '@/types';
import { riskService } from '@/services/risk.service';

const complianceVariants: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
  compliant: 'success', partially_compliant: 'warning', non_compliant: 'danger', not_assessed: 'default',
};

export default function ComplianceObligations() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [obligations, setObligations] = useState<ComplianceObligation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    riskService.getComplianceObligations().then(setObligations).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('nav.complianceObligations')}</h1>
        <Button onClick={() => navigate('/compliance-obligations/new')} icon={<Plus className="h-4 w-4" />}>{t('common.create')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'reference', header: t('common.reference') },
          { key: 'type', header: t('common.type'), render: (item) => <Badge variant="info">{t(`risk.${item.type}`)}</Badge> },
          { key: 'status', header: t('common.status'), render: (item) => {
            const statusKey = item.status.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
            return <Badge variant={complianceVariants[item.status] || 'default'}>{t(`risk.${statusKey}`)}</Badge>;
          }},
          { key: 'department', header: t('risk.department'), render: (item) => item.department?.name || item.departmentId },
          { key: 'nextAssessmentDate', header: t('common.date') },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={obligations}
        keyExtractor={(item) => item.id}
        searchable
        loading={loading}
      />
    </div>
  );
}
