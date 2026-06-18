import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { Auditor } from '@/types';
import toast from 'react-hot-toast';
import { auditorService } from '@/services/auditor.service';

export default function AuditorList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [auditors, setAuditors] = useState<Auditor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditorService.getAll().then(setAuditors).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    try {
      await auditorService.delete(id);
      setAuditors((prev) => prev.filter((a) => a.id !== id));
      toast.success(t('common.deleted'));
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('auditor.title')}</h1>
        <Button onClick={() => navigate('/auditors/new')} icon={<Plus className="h-4 w-4" />}>{t('auditor.newAuditor')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'fullName', header: t('auditor.fullName'), sortable: true },
          { key: 'employeeId', header: t('auditor.employeeId') },
          { key: 'email', header: t('auditor.email') },
          { key: 'type', header: t('auditor.auditorType'), render: (item) => <span className="capitalize">{item.type}</span> },
          { key: 'department', header: t('auditor.department') },
          { key: 'certifications', header: t('auditor.certifications'), sortable: true },
          { key: 'auditCount', header: t('auditor.auditCount'), sortable: true },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="auditor" /> },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/auditors/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/auditors/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={auditors}
        keyExtractor={(item) => item.id}
        searchable
        loading={loading}
        onRowClick={(item) => navigate(`/auditors/${item.id}`)}
      />
    </div>
  );
}
