import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Edit, Eye, Play, Trash2 } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import type { ChecklistTemplate } from '@/types';
import { checklistService } from '@/services/checklist.service';

export default function ChecklistTemplateList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checklistService.getAllTemplates().then(setTemplates).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirmDelete'))) return;
    try {
      await checklistService.deleteTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      toast.success(t('common.deleted'));
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('checklist.title')}</h1>
        <Button onClick={() => navigate('/checklists/new')} icon={<Plus className="h-4 w-4" />}>{t('checklist.newTemplate')}</Button>
      </div>
      <DataTable
        columns={[
          { key: 'name', header: t('checklist.templateName'), sortable: true },
          { key: 'standard', header: t('checklist.standard'), render: (item) => item.standard?.name || item.standardId || '-' },
          { key: 'sections', header: t('checklist.section'), sortable: true },
          { key: 'questions', header: t('checklist.question'), sortable: true },
          { key: 'isActive', header: t('common.status'), render: (item) => <Badge variant={item.isActive ? 'success' : 'default'}>{item.isActive ? 'Active' : 'Inactive'}</Badge> },
          { key: 'actions', header: t('common.actions'), render: (item) => (
            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => navigate(`/checklists/${item.id}/edit`)} className="p-1 text-gray-400 hover:text-primary-600"><Edit className="h-4 w-4" /></button>
              <button onClick={() => navigate(`/checklists/${item.id}/execute`)} className="p-1 text-gray-400 hover:text-ok-600"><Play className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          )},
        ]}
        data={templates}
        keyExtractor={(item) => item.id}
        searchable
        loading={loading}
        onRowClick={(item) => navigate(`/checklists/${item.id}/edit`)}
      />
    </div>
  );
}
