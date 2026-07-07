import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Save, Loader2, Search, X, BookOpen, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import type { AuditProgram, AuditCriteriaType } from '@/types';
import { auditProgramService } from '@/services/audit-program.service';
import api from '@/services/api';

interface DeptOption {
  id: string;
  name: string;
  code: string;
}

interface CriteriaSelection {
  criteriaType: 'iso_standard' | 'procedure' | 'instruction' | 'legal' | 'document' | 'clause';
  criteriaId?: string;
  criteriaName: string;
  isRequired: boolean;
}

interface DeptSelection {
  deptId: string;
  criteriaType: 'clause' | 'document';
  freq: number;
  riskScore: number;
  processImportance: 'high' | 'medium' | 'low';
  previousAuditResult: 'conforming' | 'minor' | 'major' | 'none';
  lastFindingCount: number;
  lastNcrCount: number;
  changesDescription: string;
  criteria: CriteriaSelection[];
}

const programSchema = z.object({
  name: z.string().min(1, 'validation.required'),
  description: z.string().optional(),
  objectives: z.string().optional(),
  scope: z.string().optional(),
  year: z.string().min(1, 'validation.required'),
  status: z.string().optional(),
  riskBased: z.boolean().optional(),
});

type ProgramFormData = z.infer<typeof programSchema>;

export default function AuditProgramForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const isEdit = !!id;
  const [selectedDepts, setSelectedDepts] = useState<DeptSelection[]>([]);
  const [nextStatus, setNextStatus] = useState('');
  const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set());

  const { data: program, isLoading: loadingProgram } = useQuery({
    queryKey: ['audit-program', id],
    queryFn: () => auditProgramService.getById(id!),
    enabled: isEdit,
  });

  const { data: deptData, isLoading: loadingDepts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then((r) => r.data),
  });

  const departments: DeptOption[] =
    deptData?.data || deptData || [];

  const [deptSearch, setDeptSearch] = useState('');

  const filteredDepts = useMemo(() => {
    if (!deptSearch) return departments;
    const q = deptSearch.toLowerCase();
    return departments.filter((d) =>
      d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
    );
  }, [departments, deptSearch]);

  const handleDeptSearchClear = useCallback(() => setDeptSearch(''), []);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProgramFormData>({
    resolver: zodResolver(programSchema),
    defaultValues: { riskBased: true },
  });

  const riskBased = watch('riskBased');

  useEffect(() => {
    if (program) {
      const p = program as AuditProgram;
      reset({
        name: p.name,
        description: p.description || '',
        objectives: p.objectives || '',
        scope: p.scope || '',
        year: String(p.year),
        status: p.status || 'draft',
        riskBased: p.riskBased ?? true,
      });
      const depts: DeptSelection[] = (p.programDepartments || []).map((pd) => ({
        deptId: pd.departmentId,
        criteriaType: pd.criteriaType || 'clause',
        freq: pd.auditFrequency || 12,
        riskScore: pd.riskScore || 5,
        processImportance: pd.processImportance || 'medium',
        previousAuditResult: pd.previousAuditResult || 'none',
        lastFindingCount: pd.lastFindingCount || 0,
        lastNcrCount: pd.lastNcrCount || 0,
        changesDescription: pd.changesDescription || '',
        criteria: (pd.criteriaTypes || []).map(ct => ({
          criteriaType: ct.criteriaType,
          criteriaId: ct.criteriaId,
          criteriaName: ct.criteriaName || '',
          isRequired: ct.isRequired,
        })),
      })).filter((d): d is DeptSelection => !!d.deptId);
      setSelectedDepts(depts);
    }
  }, [program, reset]);

  const toggleDept = (deptId: string) => {
    setSelectedDepts((prev) => {
      const exists = prev.find((d) => d.deptId === deptId);
      if (exists) return prev.filter((d) => d.deptId !== deptId);
      return [...prev, {
        deptId,
        criteriaType: 'clause' as const,
        freq: 12,
        riskScore: 5,
        processImportance: 'medium' as const,
        previousAuditResult: 'none' as const,
        lastFindingCount: 0,
        lastNcrCount: 0,
        changesDescription: '',
        criteria: [],
      }];
    });
  };

  const updateDeptField = (deptId: string, field: keyof DeptSelection, value: unknown) => {
    setSelectedDepts((prev) =>
      prev.map((d) => (d.deptId === deptId ? { ...d, [field]: value } : d))
    );
  };

  const addCriteria = (deptId: string) => {
    setSelectedDepts((prev) =>
      prev.map((d) => {
        if (d.deptId !== deptId) return d;
        return {
          ...d,
          criteria: [...d.criteria, { criteriaType: 'clause' as const, criteriaName: '', isRequired: true }],
        };
      })
    );
  };

  const removeCriteria = (deptId: string, index: number) => {
    setSelectedDepts((prev) =>
      prev.map((d) => {
        if (d.deptId !== deptId) return d;
        return {
          ...d,
          criteria: d.criteria.filter((_, i) => i !== index),
        };
      })
    );
  };

  const updateCriteria = (deptId: string, index: number, field: keyof CriteriaSelection, value: unknown) => {
    setSelectedDepts((prev) =>
      prev.map((d) => {
        if (d.deptId !== deptId) return d;
        const newCriteria = [...d.criteria];
        newCriteria[index] = { ...newCriteria[index], [field]: value };
        return { ...d, criteria: newCriteria };
      })
    );
  };

  const statusMutation = useMutation({
    mutationFn: (status: string) => auditProgramService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-program', id] });
      setNextStatus('');
    },
    onError: (err: unknown) => {
      const axiosErr = err as { response?: { data?: { message?: string } }; serverMessage?: string };
      toast.error(axiosErr?.response?.data?.message || axiosErr?.serverMessage || t('error.updateFailed'));
    },
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const [currentStatus, setCurrentStatus] = useState('draft');

  const onSubmit = async (formData: ProgramFormData) => {
    if (selectedDepts.length === 0) {
      toast.error(t('validation.required'));
      return;
    }
    try {
      const payload: Record<string, unknown> = {
        name: formData.name,
        description: formData.description || undefined,
        objectives: formData.objectives || undefined,
        scope: formData.scope || undefined,
        year: parseInt(formData.year),
        status: formData.status || 'draft',
        riskBased: formData.riskBased ?? true,
        departments: selectedDepts.map((d) => ({
          departmentId: d.deptId,
          criteriaType: d.criteriaType,
          auditFrequency: d.freq,
          riskScore: d.riskScore,
          processImportance: d.processImportance,
          previousAuditResult: d.previousAuditResult,
          lastFindingCount: d.lastFindingCount,
          lastNcrCount: d.lastNcrCount,
          changesDescription: d.changesDescription || undefined,
          criteria: d.criteria.map(c => ({
            criteriaType: c.criteriaType,
            criteriaId: c.criteriaId || undefined,
            criteriaName: c.criteriaName || undefined,
            isRequired: c.isRequired,
          })),
        })),
      };
      if (isEdit) {
        await auditProgramService.update(id!, payload);
      } else {
        const created = await auditProgramService.create(payload);
        queryClient.invalidateQueries({ queryKey: ['audit-program', created.id] });
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit-programs'] });
      navigate('/audit-programs');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } }; serverMessage?: string };
      const msg = axiosErr?.response?.data?.message || axiosErr?.serverMessage || t('error.saveFailed');
      toast.error(msg);
    }
  };

  if (isEdit && loadingProgram) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
      </div>
    );
  }

  const statuses = [
    { key: 'draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'reviewed', bg: 'bg-yellow-50 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', dot: 'bg-yellow-500' },
    { key: 'active', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
    { key: 'completed', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/audit-programs')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {isEdit ? t('auditProgram.editProgram') : t('auditProgram.newProgram')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('auditProgram.formSubtitle')}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">1</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('auditProgram.programDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="name" label={t('auditProgram.programName')} required register={register} errors={errors} />
                <FormField name="year" label={t('auditProgram.year')} required htmlType="number" register={register} errors={errors} />
                <div className="md:col-span-2">
                  <FormField name="description" label={t('auditProgram.description')} type="textarea" rows={3} register={register} errors={errors} />
                </div>
                <div className="md:col-span-2">
                  <FormField name="objectives" label={t('auditProgram.objectives')} type="textarea" rows={3} register={register} errors={errors} />
                </div>
                <div className="md:col-span-2">
                  <FormField name="scope" label={t('auditProgram.scope')} type="textarea" rows={3} register={register} errors={errors} />
                </div>
                <div className="flex items-center gap-3 md:col-span-2">
                  <input
                    type="checkbox"
                    id="riskBased"
                    checked={riskBased ?? true}
                    onChange={(e) => setValue('riskBased', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="riskBased" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('auditProgram.riskBased')}
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('auditProgram.departments')}
                </h2>
              </div>
              <div>
                {loadingDepts ? (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('common.loading')}
                  </div>
                ) : departments.length === 0 ? (
                  <p className="text-sm text-gray-400">{t('common.noData')}</p>
                ) : (
                  <>
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={deptSearch}
                      onChange={(e) => setDeptSearch(e.target.value)}
                      placeholder={t('common.search')}
                      className="w-full pl-10 pr-8 py-2 rounded-lg border border-gray-300 bg-white text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    {deptSearch && (
                      <button onClick={handleDeptSearchClear} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto border dark:border-gray-700 rounded-lg p-2">
                    {filteredDepts.length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-4">{t('common.noData')}</p>
                    ) : filteredDepts.map((dept) => {
                      const sel = selectedDepts.find((d) => d.deptId === dept.id);
                      const checked = !!sel;
                      return (
                        <div
                          key={dept.id}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                            checked
                              ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                              : 'hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDept(dept.id)}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="flex-1">{dept.name} <span className="text-xs text-gray-400">{dept.code}</span></span>
                          {checked && (
                            <div className="flex items-center gap-1.5">
                              <label className="text-xs text-gray-500">{t('auditProgram.criteriaType')}</label>
                              <select
                                value={sel.criteriaType}
                                onChange={(e) => updateDeptField(dept.id, 'criteriaType', e.target.value)}
                                className="text-xs rounded border border-gray-300 bg-white px-1.5 py-1 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <option value="clause">Clause</option>
                                <option value="document">Document</option>
                              </select>
                              <label className="text-xs text-gray-500">{t('auditProgram.frequency')}</label>
                              <select
                                value={sel.freq}
                                onChange={(e) => updateDeptField(dept.id, 'freq', Number(e.target.value))}
                                className="text-xs rounded border border-gray-300 bg-white px-1.5 py-1 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <option value={1}>1m</option>
                                <option value={2}>2m</option>
                                <option value={3}>3m</option>
                                <option value={4}>4m</option>
                                <option value={6}>6m</option>
                                <option value={12}>12m</option>
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  </>
                )}
                {selectedDepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {selectedDepts.map((sel) => {
                      const dept = departments.find((d) => d.id === sel.deptId);
                      return dept ? (
                        <Badge key={sel.deptId} variant="info">
                          {dept.name} ({sel.criteriaType}, {sel.freq}m)
                          <button
                            type="button"
                            onClick={() => toggleDept(sel.deptId)}
                            className="ml-1.5 hover:text-critical-600"
                          >
                            ×
                          </button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {selectedDepts.length > 0 && (
                <div className="mt-6 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 border-t dark:border-gray-700 pt-4">
                    {t('auditProgram.riskAssessment')}
                  </h3>
                  {selectedDepts.map((sel) => {
                    const dept = departments.find((d) => d.id === sel.deptId);
                    if (!dept) return null;
                    const isExpanded = expandedDepts.has(sel.deptId);
                    return (
                      <div key={sel.deptId} className="border dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{dept.name}</span>
                            <Badge variant={sel.riskScore >= 7 ? 'error' : sel.riskScore >= 4 ? 'warning' : 'success'}>
                              {t('auditProgram.riskScore')}: {sel.riskScore}/10
                            </Badge>
                            <Badge variant={sel.processImportance === 'high' ? 'error' : sel.processImportance === 'medium' ? 'warning' : 'success'}>
                              {sel.processImportance}
                            </Badge>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedDepts(prev => {
                                const next = new Set(prev);
                                if (next.has(sel.deptId)) next.delete(sel.deptId);
                                else next.add(sel.deptId);
                                return next;
                              });
                            }}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                        {isExpanded && (
                          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {t('auditProgram.riskScore')} (1-10)
                              </label>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={sel.riskScore}
                                onChange={(e) => updateDeptField(sel.deptId, 'riskScore', Math.min(10, Math.max(1, Number(e.target.value))))}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {t('auditProgram.processImportance')}
                              </label>
                              <select
                                value={sel.processImportance}
                                onChange={(e) => updateDeptField(sel.deptId, 'processImportance', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                              >
                                <option value="high">{t('auditProgram.high')}</option>
                                <option value="medium">{t('auditProgram.medium')}</option>
                                <option value="low">{t('auditProgram.low')}</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {t('auditProgram.previousAuditResult')}
                              </label>
                              <select
                                value={sel.previousAuditResult}
                                onChange={(e) => updateDeptField(sel.deptId, 'previousAuditResult', e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                              >
                                <option value="none">{t('auditProgram.none')}</option>
                                <option value="conforming">{t('auditProgram.conforming')}</option>
                                <option value="minor">{t('auditProgram.minorNC')}</option>
                                <option value="major">{t('auditProgram.majorNC')}</option>
                              </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {t('auditProgram.lastFindings')}
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={sel.lastFindingCount}
                                  onChange={(e) => updateDeptField(sel.deptId, 'lastFindingCount', Math.max(0, Number(e.target.value)))}
                                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  {t('auditProgram.lastNCRs')}
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={sel.lastNcrCount}
                                  onChange={(e) => updateDeptField(sel.deptId, 'lastNcrCount', Math.max(0, Number(e.target.value)))}
                                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                />
                              </div>
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {t('auditProgram.changesDescription')}
                              </label>
                              <textarea
                                value={sel.changesDescription}
                                onChange={(e) => updateDeptField(sel.deptId, 'changesDescription', e.target.value)}
                                rows={2}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                  {t('auditProgram.auditCriteria')}
                                </label>
                                <button
                                  type="button"
                                  onClick={() => addCriteria(sel.deptId)}
                                  className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
                                >
                                  <Plus className="h-3 w-3" /> {t('auditProgram.addCriteria')}
                                </button>
                              </div>
                              {sel.criteria.length > 0 && (
                                <div className="space-y-2">
                                  {sel.criteria.map((c, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                      <select
                                        value={c.criteriaType}
                                        onChange={(e) => updateCriteria(sel.deptId, idx, 'criteriaType', e.target.value)}
                                        className="text-xs rounded border border-gray-300 bg-white px-2 py-1.5 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                      >
                                        <option value="iso_standard">{t('auditProgram.isoStandard')}</option>
                                        <option value="procedure">{t('auditProgram.procedure')}</option>
                                        <option value="instruction">{t('auditProgram.instruction')}</option>
                                        <option value="legal">{t('auditProgram.legal')}</option>
                                        <option value="document">{t('auditProgram.document')}</option>
                                        <option value="clause">{t('auditProgram.clause')}</option>
                                      </select>
                                      <input
                                        type="text"
                                        value={c.criteriaName}
                                        onChange={(e) => updateCriteria(sel.deptId, idx, 'criteriaName', e.target.value)}
                                        placeholder={t('auditProgram.criteriaName')}
                                        className="flex-1 text-xs rounded border border-gray-300 bg-white px-2 py-1.5 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                                      />
                                      <label className="flex items-center gap-1 text-xs text-gray-500">
                                        <input
                                          type="checkbox"
                                          checked={c.isRequired}
                                          onChange={(e) => updateCriteria(sel.deptId, idx, 'isRequired', e.target.checked)}
                                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                        />
                                        {t('auditProgram.required')}
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => removeCriteria(sel.deptId, idx)}
                                        className="text-red-400 hover:text-red-600"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>

              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="outline"
                  className="w-full justify-center"
                  icon={isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                >
                  {isSubmitting ? t('common.saving') : t('common.save')}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-center text-gray-500"
                  onClick={() => navigate('/audit-programs')}
                >
                  {t('common.cancel')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <div className="mb-2 flex items-center gap-2">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    >
                      <option value="">{t('auditManagement.selectNextStatus')}</option>
                      <option value="draft">Draft</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <Button
                    variant="secondary"
                    className="w-full justify-center text-xs"
                    icon={statusMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    onClick={handleAdvanceStatus}
                    disabled={!nextStatus || statusMutation.isPending}
                  >
                    {t('auditManagement.advanceStatus')}
                  </Button>
                </div>
              )}

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  {t('auditManagement.statusFlow')}
                </p>
                <div className="flex flex-col gap-[3px] text-xs text-gray-400">
                  {statuses.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(`auditProgram.${s.key}`)}
                        </span>
                        <StatusInfoPopover status={s.key} type="audit_program" />
                      </div>
                      {i < statuses.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  {t('auditManagement.referenceData')}
                </p>
                <div className="space-y-1.5">
                  {[
                    { key: 'draft', labelKey: 'auditProgram.draft', dot: 'bg-slate-400' },
                    { key: 'reviewed', labelKey: 'auditProgram.reviewed', dot: 'bg-yellow-500' },
                    { key: 'active', labelKey: 'auditProgram.active', dot: 'bg-green-600' },
                    { key: 'completed', labelKey: 'auditProgram.completed', dot: 'bg-blue-500' },
                  ].map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`auditProgram.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`auditProgram.referenceData.${camel}.responsible`, { defaultValue: '' });
                    if (!action && !responsible) return null;
                    return (
                      <div key={s.key} className="flex items-start gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full ${s.dot} mt-1.5 shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{t(s.labelKey)}</span>
                          {action && <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-0.5">{action}</p>}
                          {responsible && (
                            <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">
                              {t('auditManagement.responsible')}: {responsible}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
