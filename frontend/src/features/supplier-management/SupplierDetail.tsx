import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Supplier } from '@/types';
import { supplierService } from '@/services/supplier.service';

export default function SupplierDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      supplierService.getById(id).then(setSupplier).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !supplier) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const _scoreColors: Record<string, 'danger' | 'warning' | 'info' | 'success'> = {
    high: 'success', medium: 'warning', low: 'danger',
  };

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('supplier.supplierNumber')} value={supplier.supplierNumber} />
          <Card title={t('supplier.name')} value={supplier.name} />
          <Card title={t('supplier.nameAr')} value={supplier.nameAr || '-'} />
          <Card title={t('supplier.category')} value={supplier.category ? <Badge variant="info">{supplier.category}</Badge> : '-'} />
          <Card title={t('supplier.contactPerson')} value={supplier.contactPerson || '-'} />
          <Card title={t('supplier.email')} value={supplier.email || '-'} />
          <Card title={t('supplier.phone')} value={supplier.phone || '-'} />
          <Card title={t('supplier.lastScore')} value={supplier.lastScore !== undefined ? <Badge variant={supplier.lastScore >= 70 ? 'success' : supplier.lastScore >= 40 ? 'warning' : 'danger'}>{supplier.lastScore}</Badge> : '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={supplier.status} type="supplier" />} />
        </div>
        {supplier.address && (
          <Card title={t('supplier.address')}>
            <p className="text-gray-600 dark:text-gray-400">{supplier.address}</p>
          </Card>
        )}
      </div>
    )},
    { id: 'evaluations', label: t('supplier.evaluations'), content: (
      <div className="space-y-3">
        {(supplier.evaluations || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (supplier.evaluations || []).map((ev, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{typeof ev.evaluator === 'object' && ev.evaluator ? (ev.evaluator as any).fullName || (ev.evaluator as any).email : ev.evaluatorId || '-'}</p>
                <p className="text-sm text-gray-500">{new Date(ev.createdAt).toLocaleDateString()}</p>
              </div>
              <Badge variant={ev.totalScore >= 70 ? 'success' : ev.totalScore >= 40 ? 'warning' : 'danger'} size="sm">{ev.totalScore}</Badge>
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
          <Button variant="ghost" onClick={() => navigate('/suppliers')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{supplier.name}</h1>
        </div>
        <Button onClick={() => navigate(`/suppliers/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
