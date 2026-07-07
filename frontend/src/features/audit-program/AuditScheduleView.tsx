import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, AlertCircle, RefreshCw, Loader2, ClipboardCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import FilterBar from '@/components/ui/FilterBar';
import { useFilters } from '@/hooks/useFilters';
import { clsx } from 'clsx';
import type { AuditProgram, AuditProgramSchedule } from '@/types';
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
  const { filters, setFilter, clearFilters } = useFilters();
  const queryClient = useQueryClient();

  const createAuditsMutation = useMutation({
    mutationFn: (programId: string) => auditProgramService.createAuditsFromSchedule(programId),
    onSuccess: () => {
      toast.success('Audits created from schedule');
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
    },
    onError: () => toast.error('Failed to create audits'),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => auditProgramService.getAll({ limit: '100' }),
  });

  const programs: AuditProgram[] = (data?.data || []) as AuditProgram[];
  const selected = selectedProgram
    ? programs.find((p: AuditProgram) => p.id === selectedProgram)
    : programs[0];

  const standards = useMemo(() => {
    if (!selected?.schedules) return [];
    const stdSet = new Set<string>();
    selected.schedules!.forEach((s: AuditProgramSchedule) => {
      stdSet.add(s.criteriaType === 'document' ? 'Document' : 'ISO Clause');
    });
    return [...stdSet].sort();
  }, [selected]);

  const scheduleData = useMemo(() => {
    if (!selected?.schedules) return [];
    return selected.schedules
      .map((s: AuditProgramSchedule) => {
        const deptProg = selected.programDepartments?.find(
          (pd: { departmentId: string }) => pd.departmentId === s.departmentId
        );
        return {
          id: s.id,
          month: s.month,
          deptName: s.department?.name || '-',
          criteriaType: s.criteriaType,
          criteriaLabel: s.criteriaId,
          status: s.status || 'planned',
          riskScore: deptProg?.riskScore || 5,
          processImportance: deptProg?.processImportance || 'medium',
          previousAuditResult: deptProg?.previousAuditResult || 'none',
        };
      })
      .filter((s: { status: string; month: number; criteriaType: string; deptName: string; criteriaLabel: string; id: string; riskScore: number; processImportance: string; previousAuditResult: string }) => {
        if (filters.status && s.status !== filters.status) return false;
        if (filters.month && String(s.month) !== filters.month) return false;
        if (filters.standard && s.criteriaType !== filters.standard.toLowerCase()) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (!s.deptName.toLowerCase().includes(q) && !s.criteriaLabel.toLowerCase().includes(q)) return false;
        }
        return true;
      });
  }, [selected, filters]);

  const filterFields = [
    { key: 'status', label: 'All Statuses', type: 'select' as const, options: [
      { value: 'planned', label: 'Planned' },
      { value: 'completed', label: 'Completed' },
      { value: 'cancelled', label: 'Cancelled' },
    ]},
    { key: 'month', label: 'Month', type: 'select' as const, options: MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name })) },
    { key: 'standard', label: 'Type', type: 'select' as const, options: standards.map((s) => ({ value: s.toLowerCase(), label: s })) },
  ];

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilter(key, value);
  }, [setFilter]);

  const handleFilterClear = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  const handleSearch = useCallback((value: string) => {
    setFilter('search', value);
  }, [setFilter]);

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
    <PageHeader
      actions={
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => selected && createAuditsMutation.mutate(selected.id)}
            disabled={!selected || createAuditsMutation.isPending}
            icon={createAuditsMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ClipboardCheck className="h-4 w-4" />}
          >
            Create Audits
          </Button>
          <Button onClick={() => navigate('/audit-programs/new')} icon={<Plus className="h-4 w-4" />}>
            {t('auditProgram.newProgram')}
          </Button>
        </div>
      }
    >

      {/* Program selector */}
      {programs.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {programs.map((p: AuditProgram) => (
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
          <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">{selected.name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{selected.description || t('auditProgram.year')}: {selected.year}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={filters.search || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={t('common.search')}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 w-48"
                />
                <FilterBar
                  fields={filterFields}
                  values={filters}
                  onChange={handleFilterChange}
                  onClear={handleFilterClear}
                />
              </div>
            </div>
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
                      {t('auditProgram.standard')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditManagement.criteria')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditProgram.riskScore')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditProgram.processImportance')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('auditProgram.previousResult')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('common.status')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-800">
                  {scheduleData.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {s.deptName}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        <Badge variant="default">{MONTH_NAMES[s.month - 1] || s.month}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.criteriaType === 'document' ? 'warning' : 'info'}>
                          {s.criteriaType === 'document' ? 'Document' : 'Clause'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300 font-mono text-xs">
                        {s.criteriaLabel}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.riskScore >= 7 ? 'error' : s.riskScore >= 4 ? 'warning' : 'success'}>
                          {s.riskScore}/10
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.processImportance === 'high' ? 'error' : s.processImportance === 'medium' ? 'warning' : 'success'}>
                          {s.processImportance}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.previousAuditResult === 'major' ? 'error' : s.previousAuditResult === 'minor' ? 'warning' : s.previousAuditResult === 'conforming' ? 'success' : 'default'}>
                          {s.previousAuditResult}
                        </Badge>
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
    </PageHeader>
  );
}
