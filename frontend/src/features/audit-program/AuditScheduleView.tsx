import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Plus, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { clsx } from 'clsx';
import { auditProgramService } from '@/services/audit-program.service';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS_COLORS: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-ok-100 text-ok-700 dark:bg-ok-900/30 dark:text-ok-400',
  cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export default function AuditScheduleView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedProgram, setSelectedProgram] = useState<string>('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => auditProgramService.getAll({ limit: '100' }),
  });

  const programs = (data?.data || []) as any[];
  const selected = selectedProgram
    ? programs.find((p: any) => p.id === selectedProgram)
    : programs[0];

  const scheduleData = useMemo(() => {
    if (!selected?.schedules) return [];
    return selected.schedules.map((s: any) => ({
      id: s.id,
      month: s.month,
      deptName: s.department?.name || '-',
      clauseNumber: s.clause?.clauseNumber || '',
      clauseTitle: s.clause?.title || '',
      status: s.status || 'planned',
    }));
  }, [selected]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
        <AlertCircle className="h-10 w-10" />
        <p className="text-sm">{t('common.errorOccurred')}</p>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline">
          <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('auditProgram.scheduleView')}
        </h1>
        <Button onClick={() => navigate('/audit-programs/new')} icon={<Plus className="h-4 w-4" />}>
          {t('auditProgram.newProgram')}
        </Button>
      </div>

      {/* Program selector */}
      {programs.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {programs.map((p: any) => (
            <button
              key={p.id}
              onClick={() => setSelectedProgram(p.id)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                (selectedProgram ? p.id === selectedProgram : p === programs[0])
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              )}
            >
              {p.name} ({p.year})
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : !selected ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <p>{t('common.noData')}</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
          <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">{selected.name}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{selected.description || t('auditProgram.year')}: {selected.year}</p>
          </div>

          {scheduleData.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-gray-400">
              {t('common.noData')}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditProgram.departments')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditProgram.month')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditManagement.clauses')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('common.status')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-800">
                  {scheduleData.map((s: any) => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {s.deptName}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        <Badge variant="default">{MONTH_NAMES[s.month - 1] || s.month}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        {s.clauseNumber ? `${s.clauseNumber} - ${s.clauseTitle}` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx('inline-block rounded px-2 py-0.5 text-xs font-medium', STATUS_COLORS[s.status] || STATUS_COLORS.planned)}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
