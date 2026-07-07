import { useMemo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertCircle, RefreshCw, Plus, FileText, ExternalLink, Shield, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import FilterBar from '@/components/ui/FilterBar';
import { useFilters } from '@/hooks/useFilters';
import { clsx } from 'clsx';
import { auditProgramService } from '@/services/audit-program.service';
import { documentService } from '@/services/document.service';
import toast from 'react-hot-toast';
import type { AuditProgram, AuditProgramSchedule, Document } from '@/types';

interface CriteriaItem {
  id: string;
  type: 'document' | 'clause';
  label: string;
  code?: string;
  departments: string[];
  programs: { id: string; name: string; year: number }[];
  scheduleCount: number;
  statuses: string[];
}

const STATUS_COLORS: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-ok-100 text-ok-700 dark:bg-ok-900/30 dark:text-ok-400',
  cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export default function AuditCriteriaView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { filters, setFilter, clearFilters } = useFilters();
  const [criteriaTypeFilter, setCriteriaTypeFilter] = useState<string>('all');
  const [lookupId, setLookupId] = useState('');
  const [lookupResult, setLookupResult] = useState<{ type: string; data: Document } | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleLookup = async () => {
    if (!lookupId.trim()) {
      toast.error('Please enter a UUID');
      return;
    }
    setLookupLoading(true);
    setLookupResult(null);
    try {
      const doc = await documentService.getById(lookupId.trim());
      if (doc) {
        setLookupResult({ type: 'document', data: doc });
      }
    } catch {
      setLookupResult(null);
      toast.error('No record found for this UUID');
    } finally {
      setLookupLoading(false);
    }
  };

  const { data: programsData, isLoading: programsLoading, isError, refetch } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => auditProgramService.getAll({ limit: '100' }),
  });

  const { data: docsData } = useQuery({
    queryKey: ['documents', { limit: '500' }],
    queryFn: () => documentService.getAll({ limit: '500' }),
  });

  const programs: AuditProgram[] = (programsData?.data || []) as AuditProgram[];
  const documents: Document[] = (docsData?.data || []) as Document[];

  const documentMap = useMemo(() => {
    const map = new Map<string, Document>();
    documents.forEach((doc) => map.set(doc.id, doc));
    return map;
  }, [documents]);

  const criteriaItems = useMemo(() => {
    const criteriaMap = new Map<string, CriteriaItem>();

    programs.forEach((program) => {
      if (!program.schedules) return;

      program.schedules.forEach((schedule: AuditProgramSchedule) => {
        if (!schedule.criteriaId) return;

        const key = `${schedule.criteriaType}-${schedule.criteriaId}`;
        const existing = criteriaMap.get(key);
        const deptName = schedule.department?.name || 'Unknown';

        let label = schedule.criteriaId;
        let code: string | undefined;

        if (schedule.criteriaType === 'document') {
          const doc = documentMap.get(schedule.criteriaId);
          if (doc) {
            label = doc.title || doc.code || schedule.criteriaId;
            code = doc.code;
          }
        } else {
          label = schedule.criteriaId;
        }

        if (existing) {
          if (!existing.departments.includes(deptName)) {
            existing.departments.push(deptName);
          }
          const progRef = { id: program.id, name: program.name, year: program.year };
          if (!existing.programs.find((p) => p.id === program.id)) {
            existing.programs.push(progRef);
          }
          existing.scheduleCount++;
          if (schedule.status && !existing.statuses.includes(schedule.status)) {
            existing.statuses.push(schedule.status);
          }
        } else {
          criteriaMap.set(key, {
            id: schedule.criteriaId,
            type: schedule.criteriaType as 'document' | 'clause',
            label,
            code,
            departments: [deptName],
            programs: [{ id: program.id, name: program.name, year: program.year }],
            scheduleCount: 1,
            statuses: [schedule.status || 'planned'],
          });
        }
      });
    });

    return Array.from(criteriaMap.values());
  }, [programs, documentMap]);

  const filteredCriteria = useMemo(() => {
    return criteriaItems.filter((c) => {
      if (criteriaTypeFilter !== 'all' && c.type !== criteriaTypeFilter) return false;
      if (filters.status && !c.statuses.includes(filters.status)) return false;
      if (filters.department && !c.departments.includes(filters.department)) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !c.label.toLowerCase().includes(q) &&
          !c.code?.toLowerCase().includes(q) &&
          !c.departments.some((d) => d.toLowerCase().includes(q))
        )
          return false;
      }
      return true;
    });
  }, [criteriaItems, filters, criteriaTypeFilter]);

  const departments = useMemo(() => {
    const deptSet = new Set<string>();
    criteriaItems.forEach((c) => c.departments.forEach((d) => deptSet.add(d)));
    return [...deptSet].sort();
  }, [criteriaItems]);

  const filterFields = [
    {
      key: 'status',
      label: 'All Statuses',
      type: 'select' as const,
      options: [
        { value: 'planned', label: 'Planned' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
    {
      key: 'department',
      label: 'Department',
      type: 'select' as const,
      options: departments.map((d) => ({ value: d, label: d })),
    },
  ];

  const handleFilterChange = useCallback(
    (key: string, value: string) => {
      setFilter(key, value);
    },
    [setFilter]
  );

  const handleFilterClear = useCallback(() => {
    clearFilters();
    setCriteriaTypeFilter('all');
  }, [clearFilters]);

  const handleSearch = useCallback(
    (value: string) => {
      setFilter('search', value);
    },
    [setFilter]
  );

  const handleCriteriaTypeChange = useCallback((type: string) => {
    setCriteriaTypeFilter(type);
  }, []);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
        <AlertCircle className="h-10 w-10" />
        <p className="text-sm">{t('common.errorOccurred')}</p>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 text-xs text-primary-600 hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" /> {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <PageHeader
      actions={
        <Button onClick={() => navigate('/audit-programs/new')} icon={<Plus className="h-4 w-4" />}>
          {t('auditProgram.newProgram')}
        </Button>
      }
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden mb-4">
        <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2 mb-2">
            <Search className="h-5 w-5 text-primary-500" />
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
              {t('auditProgram.lookupUuid') || 'Lookup UUID'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter UUID (e.g. 2487f99f-417e-43aa-a510-2f7d0845357a)"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
            />
            <Button
              onClick={handleLookup}
              disabled={lookupLoading}
              icon={lookupLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            >
              {t('common.search')}
            </Button>
          </div>
          {lookupResult && (
            <div className="mt-3 p-3 rounded-lg border border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-sm text-green-800 dark:text-green-200">
                    Document Found
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/documents/${lookupResult.data.id}`)}
                  icon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  View
                </Button>
              </div>
              <div className="mt-2 text-xs text-green-700 dark:text-green-300 space-y-1">
                <p><strong>Title:</strong> {lookupResult.data.title}</p>
                <p><strong>Code:</strong> {lookupResult.data.code}</p>
                <p><strong>Type:</strong> {lookupResult.data.type}</p>
                <p><strong>Status:</strong> {lookupResult.data.status}</p>
                <p><strong>ID:</strong> <span className="font-mono">{lookupResult.data.id}</span></p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 overflow-hidden">
        <div className="px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary-500" />
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {t('auditProgram.auditCriteria') || 'Audit Criteria'}
              </h2>
              <Badge variant="info">{filteredCriteria.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'document', label: 'Documents' },
                  { value: 'clause', label: 'Clauses' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleCriteriaTypeChange(option.value)}
                    className={clsx(
                      'px-3 py-1 rounded-md text-xs font-medium transition-colors',
                      criteriaTypeFilter === option.value
                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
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

        {programsLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
          </div>
        ) : filteredCriteria.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-gray-400">
            {t('common.noData')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('auditManagement.criteria')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('auditProgram.departments')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('auditProgram.programs') || 'Programs'}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('common.status')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('auditProgram.schedules') || 'Schedules'}
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800">
                {filteredCriteria.map((criteria) => (
                  <tr
                    key={`${criteria.type}-${criteria.id}`}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {criteria.type === 'document' ? (
                          <FileText className="h-4 w-4 text-blue-500 flex-shrink-0" />
                        ) : (
                          <Shield className="h-4 w-4 text-green-500 flex-shrink-0" />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-xs">
                              {criteria.label}
                            </span>
                            <Badge variant={criteria.type === 'document' ? 'info' : 'success'}>
                              {criteria.type === 'document' ? 'Doc' : 'Clause'}
                            </Badge>
                          </div>
                          {criteria.code && (
                            <p className="text-xs text-gray-400 font-mono">{criteria.code}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {criteria.departments.slice(0, 2).map((dept) => (
                          <Badge key={dept} variant="info">
                            {dept}
                          </Badge>
                        ))}
                        {criteria.departments.length > 2 && (
                          <Badge variant="default">+{criteria.departments.length - 2}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {criteria.programs.slice(0, 2).map((prog) => (
                          <button
                            key={prog.id}
                            onClick={() => navigate(`/audit-programs/${prog.id}`)}
                            className="text-xs text-primary-600 hover:underline truncate max-w-[150px]"
                            title={`${prog.name} (${prog.year})`}
                          >
                            {prog.name}
                          </button>
                        ))}
                        {criteria.programs.length > 2 && (
                          <span className="text-xs text-gray-400">
                            +{criteria.programs.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {criteria.statuses.map((status) => (
                          <span
                            key={status}
                            className={clsx(
                              'inline-block rounded px-2 py-0.5 text-xs font-medium',
                              STATUS_COLORS[status] || STATUS_COLORS.planned
                            )}
                          >
                            {status}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant="default">{criteria.scheduleCount}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {criteria.type === 'document' && (
                        <button
                          onClick={() => navigate(`/documents/${criteria.id}`)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                          title={t('common.view')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageHeader>
  );
}
