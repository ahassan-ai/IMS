import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { auditProgramService } from '@/services/audit-program.service';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AuditMatrixView() {
  const { t } = useTranslation();
  const [selectedProgram, setSelectedProgram] = useState<string>('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => auditProgramService.getAll({ limit: '100' }),
  });

  const programs = (data?.data || []) as any[];
  const selected = selectedProgram
    ? programs.find((p: any) => p.id === selectedProgram)
    : programs[0];

  const matrix = useMemo(() => {
    if (!selected?.schedules) return { deptMonths: new Map<string, Set<number>>(), deptNames: new Map<string, string>() };
    const deptMonths = new Map<string, Set<number>>();
    const deptNames = new Map<string, string>();
    for (const s of selected.schedules) {
      const deptId = s.departmentId || s.department?.id;
      const deptName = s.department?.name || '-';
      if (deptId) {
        if (!deptMonths.has(deptId)) deptMonths.set(deptId, new Set());
        deptMonths.get(deptId)!.add(s.month);
        deptNames.set(deptId, deptName);
      }
    }
    return { deptMonths, deptNames };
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
          {t('auditProgram.matrixView')}
        </h1>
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
      ) : programs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <p>{t('common.noData')}</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
          <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">{selected?.name}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('auditProgram.departments')}
                  </th>
                  {MONTHS.map((month) => (
                    <th key={month} className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {month}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800">
                {matrix.deptMonths.size === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-4 py-10 text-center text-gray-400">
                      {t('common.noData')}
                    </td>
                  </tr>
                ) : (
                  Array.from(matrix.deptNames.entries()).map(([deptId, deptName]) => {
                    const months = matrix.deptMonths.get(deptId) || new Set();
                    return (
                      <tr key={deptId} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {deptName}
                        </td>
                        {MONTHS.map((_, idx) => {
                          const hasAudit = months.has(idx + 1);
                          return (
                            <td key={idx} className="px-3 py-3 text-center">
                              <div
                                className={clsx(
                                  'mx-auto w-6 h-6 rounded-full flex items-center justify-center',
                                  hasAudit
                                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                                    : 'text-gray-300 dark:text-gray-600'
                                )}
                              >
                                {hasAudit ? '●' : '○'}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
