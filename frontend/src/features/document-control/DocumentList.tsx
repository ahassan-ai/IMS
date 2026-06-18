import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Document } from '@/types';
import toast from 'react-hot-toast';
import { documentService } from '@/services/document.service';

export default function DocumentList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    documentService.getAll().then((res: any) => {
      const list = Array.isArray(res) ? res : res?.data || [];
      setDocuments(list);
    }).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    try {
      await documentService.delete(id);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      toast.success(t('common.deleted'));
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('document.title')}</h1>
        <Button onClick={() => navigate('/documents/new')} icon={<Plus className="h-4 w-4" />}>{t('document.newDocument')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'documentNumber', header: t('document.documentNumber'), sortable: true },
          { key: 'title', header: t('common.title'), sortable: true },
          { key: 'type', header: t('document.documentType'), render: (item) => <span className="capitalize">{item.type.replace(/_/g, ' ')}</span> },
          { key: 'currentVersion', header: t('document.version'), render: (item) => <Badge>v{item.currentVersion}</Badge> },
          { key: 'status', header: t('common.status'), render: (item) => <StatusBadge status={item.status} type="document" /> },
          { key: 'owner', header: t('document.owner'), render: (item: any) => {
            const u = item.owner;
            if (!u) return '—';
            return u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || '—';
          }},
          { key: 'department', header: t('document.department'), render: (item: any) => item.department?.name || '—' },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/documents/${item.id}`)} className="p-1 text-gray-400 hover:text-primary-600"><Eye className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/documents/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={documents}
        keyExtractor={(item) => item.id}
        searchable
        loading={loading}
        onRowClick={(item) => navigate(`/documents/${item.id}`)}
      />
    </div>
  );
}
