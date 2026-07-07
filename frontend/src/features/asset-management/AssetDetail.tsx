import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Asset } from '@/types';
import { assetManagementService } from '@/services/asset-management.service';

export default function AssetDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      assetManagementService.getAssetById(id).then(setAsset).finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !asset) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'details', label: t('common.details'), content: (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title={t('assetManagement.assetNumber')} value={asset.assetNumber} />
          <Card title={t('common.name')} value={asset.name} />
          <Card title={t('assetManagement.category')} value={asset.category ? <Badge variant="info">{asset.category}</Badge> : '-'} />
          <Card title={t('assetManagement.model')} value={asset.model || '-'} />
          <Card title={t('assetManagement.serialNumber')} value={asset.serialNumber || '-'} />
          <Card title={t('assetManagement.location')} value={asset.location || '-'} />
          <Card title={t('assetManagement.purchaseDate')} value={asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : '-'} />
          <Card title={t('assetManagement.nextCalibrationDue')} value={asset.nextCalibrationDue ? new Date(asset.nextCalibrationDue).toLocaleDateString() : '-'} />
          <Card title={t('common.status')} value={<StatusBadge status={asset.status} type="asset" />} />
        </div>
      </div>
    )},
    { id: 'calibrations', label: t('assetManagement.calibrations'), content: (
      <div className="space-y-3">
        {(asset.calibrations || []).length === 0 ? (
          <div className="text-center py-8 text-gray-500">{t('common.noData')}</div>
        ) : (
          (asset.calibrations || []).map((cal, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{cal.calibratedBy || '-'}</p>
                <p className="text-sm text-gray-500">{new Date(cal.calibrationDate).toLocaleDateString()}</p>
              </div>
              <Badge variant={cal.result === 'pass' ? 'success' : 'danger'} size="sm">{cal.result}</Badge>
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
          <Button variant="ghost" onClick={() => navigate('/asset-management')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{asset.name}</h1>
        </div>
        <Button onClick={() => navigate(`/asset-management/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="details" />
    </div>
  );
}
