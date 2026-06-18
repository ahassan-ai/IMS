import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, FileText, Edit, Trash2, Play, Download, Calendar, Clock, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { advancedReportingService } from '@/services/advanced-reporting.service';
import toast from 'react-hot-toast';

export default function MyReports() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);

  const { data: definitions, isLoading } = useQuery({ queryKey: ['report-definitions'], queryFn: advancedReportingService.getDefinitions });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => advancedReportingService.deleteDefinition(id),
    onSuccess: () => { toast.success(t('common.deleted')); queryClient.invalidateQueries({ queryKey: ['report-definitions'] }); },
    onError: () => toast.error(t('common.error')),
  });

  const handleGenerate = async (id: string) => {
    setGenerating(id);
    try {
      const exec = await advancedReportingService.generateReport(id, 'pdf');
      toast.success('Report generated');
      if (exec.filePath) {
        const link = document.createElement('a');
        link.href = `/api/v1/reports/download/${exec.id}`;
        link.download = 'report.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } catch { toast.error(t('common.error')); }
    finally { setGenerating(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold dark:text-gray-100">{t('reports.myReports')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('reports.myReportsHint')}</p>
        </div>
        <Button onClick={() => navigate('/reports/builder/new')} icon={<Plus className="h-4 w-4" />}>{t('reports.newReport')}</Button>
      </div>

      <div className="grid gap-4">
        {!isLoading && definitions?.length === 0 && (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">{t('reports.noReports')}</p>
            <Button className="mt-4" onClick={() => navigate('/reports/builder/new')}>{t('reports.createFirst')}</Button>
          </div>
        )}

        {definitions?.map((def) => (
          <div key={def.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <FileText className="h-5 w-5 text-primary-500 shrink-0" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{def.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500">
                    {def.entityType.replace(/_/g, ' ')}
                  </span>
                </div>
                {def.description && <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{def.description}</p>}
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span>{def.fields?.length || 0} fields</span>
                  <span>{(def.filters?.length || 0) > 0 ? `${def.filters!.length} filters` : 'No filters'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleGenerate(def.id)} disabled={generating === def.id}
                  className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20" title="Generate">
                  <Play className={clsx('h-4 w-4', generating === def.id && 'animate-spin')} />
                </button>
                <button onClick={() => navigate(`/reports/schedules/new?reportDefId=${def.id}`)}
                  className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20" title="Schedule">
                  <Calendar className="h-4 w-4" />
                </button>
                <button onClick={() => navigate(`/reports/builder/${def.id}/edit`)}
                  className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20" title="Edit">
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => setDeleteId(def.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}
        title={t('common.confirmDelete')} loading={deleteMutation.isPending} />
    </div>
  );
}
