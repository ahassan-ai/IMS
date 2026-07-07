import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, GripVertical, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { auditService } from '@/services/audit.service';
import type { Audit, AuditAgendaItem } from '@/types';

interface AgendaItem {
  id: string;
  time: string;
  activity: string;
  responsible: string;
}

export default function AuditAgendaBuilder() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    auditService.getById(id)
      .then((audit) => {
        const agendas = (audit as Audit).agendas || [];
        if (agendas.length > 0) {
          const sorted = [...agendas].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
          setItems(sorted.map((a) => ({
            id: a.id,
            time: a.title || '',
            activity: a.description || '',
            responsible: a.responsible || '',
          })));
        } else {
          setItems([
            { id: '1', time: '09:00 - 09:30', activity: 'Opening Meeting', responsible: 'Lead Auditor' },
            { id: '2', time: '09:30 - 12:00', activity: 'Site Tour & Document Review', responsible: 'Audit Team' },
            { id: '3', time: '12:00 - 13:00', activity: 'Lunch Break', responsible: 'All' },
            { id: '4', time: '13:00 - 15:30', activity: 'Process Interviews', responsible: 'Audit Team' },
            { id: '5', time: '15:30 - 16:30', activity: 'Auditor Team Review', responsible: 'Audit Team' },
            { id: '6', time: '16:30 - 17:00', activity: 'Closing Meeting', responsible: 'Lead Auditor' },
          ]);
        }
      })
      .catch(() => toast.error(t('error.loadFailed')))
      .finally(() => setLoading(false));
  }, [id]);

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), time: '', activity: '', responsible: '' }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: keyof AgendaItem, value: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const handleDragStart = (idx: number) => setDragIdx(idx);

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const reordered = [...items];
    const [moved] = reordered.splice(dragIdx, 1);
    reordered.splice(idx, 0, moved);
    setItems(reordered);
    setDragIdx(idx);
  };

  const handleDragEnd = () => setDragIdx(null);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const audit = await auditService.getById(id);
      const existingAgendas: AuditAgendaItem[] = (audit as Audit).agendas || [];
      const existingMap = new Map(existingAgendas.map((a) => [a.id, a]));
      const newIds = new Set(items.map((i) => i.id));

      for (const item of items) {
        const payload = {
          title: item.time,
          description: item.activity,
          responsible: item.responsible,
          type: 'agenda_item',
          sortOrder: items.indexOf(item),
        };
        if (existingMap.has(item.id)) {
          await auditService.updateAgenda(id, item.id, payload);
        } else {
          await auditService.addAgenda(id, payload);
        }
      }

      for (const existing of existingAgendas) {
        if (!newIds.has(existing.id)) {
          await auditService.removeAgenda(id, existing.id);
        }
      }

      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(`/audits/${id}`)} icon={<ArrowLeft className="h-4 w-4" />}>
            {t('common.back')}
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('auditPlanning.agendaBuilder')}</h1>
        </div>
        <Button onClick={handleSave} disabled={saving} icon={<Save className="h-4 w-4" />}>{t('common.save')}</Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
        <p className="text-sm text-gray-500 mb-4">{t('auditPlanning.dragToReorder')}</p>
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} draggable onDragStart={() => handleDragStart(idx)} onDragOver={(e) => handleDragOver(e, idx)} onDragEnd={handleDragEnd} className={clsx('flex items-center gap-3 p-3 rounded-lg border dark:border-gray-800', dragIdx === idx ? 'opacity-50' : 'opacity-100', 'bg-gray-50 dark:bg-gray-800/50')}>
              <GripVertical className="h-5 w-5 text-gray-400 cursor-grab" />
              <span className="text-sm text-gray-400 w-6">{idx + 1}</span>
              <input
                className="w-40 px-2 py-1 rounded border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                value={item.time}
                onChange={(e) => updateItem(item.id, 'time', e.target.value)}
                placeholder={t('auditPlanning.timeSlot')}
              />
              <input
                className="flex-1 px-2 py-1 rounded border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                value={item.activity}
                onChange={(e) => updateItem(item.id, 'activity', e.target.value)}
                placeholder={t('auditPlanning.activity')}
              />
              <input
                className="w-40 px-2 py-1 rounded border border-gray-300 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                value={item.responsible}
                onChange={(e) => updateItem(item.id, 'responsible', e.target.value)}
                placeholder={t('auditPlanning.responsible')}
              />
              <button onClick={() => removeItem(item.id)} className="p-1 text-gray-400 hover:text-critical-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <Button variant="outline" onClick={addItem} icon={<Plus className="h-4 w-4" />} className="mt-4">
          {t('auditPlanning.addAgendaItem')}
        </Button>
      </div>
    </div>
  );
}
