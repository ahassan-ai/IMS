import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  ArrowLeft, ArrowRight, Save, Send, Play, Loader2, FileX, Paperclip, BookOpen, Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { FormField } from '@/components/form/FormField';
import { auditService } from '@/services/audit.service';
import { attachmentService } from '@/services/attachment.service';
import api from '@/services/api';
import type { Department, Site, User, IsoStandardRef, AuditProgram, Audit } from '@/types';

const auditSchema = z.object({
  title: z.string().min(1, 'validation.required'),
  auditType: z.string().min(1, 'validation.required'),
  programId: z.string().optional(),
  departmentId: z.string().min(1, 'validation.required'),
  projectId: z.string().optional(),
  siteId: z.string().optional(),
  location: z.string().optional(),
  processArea: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  duration: z.string().optional(),
  leadAuditorId: z.string().optional(),
  scope: z.string().optional(),
  objectives: z.string().optional(),
  criteria: z.string().optional(),
  checklistTemplate: z.string().optional(),
  auditMethod: z.string().optional(),
  auditee: z.string().optional(),
  standardId: z.string().optional(),
  clauses: z.string().optional(),
});

type AuditFormData = z.infer<typeof auditSchema>;

export default function AuditForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [auditorIds, setAuditorIds] = useState<string[]>([]);
  const [auditeeIds, setAuditeeIds] = useState<string[]>([]);
  const [saveAction, setSaveAction] = useState<'draft' | 'submit' | 'start' | ''>('');
  const [nextStatus, setNextStatus] = useState<string>('');
  const [pendingFiles, setPendingFiles] = useState<{ label: string; file: File }[]>([]);

  const { data: programData, isLoading: loadingPrograms } = useQuery({
    queryKey: ['audit-programs'],
    queryFn: () => api.get('/audit-programs', { params: { limit: '100' } }).then(r => r.data),
  });
  const { data: deptData, isLoading: loadingDepts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then(r => r.data),
  });
  const { data: siteData } = useQuery({
    queryKey: ['sites'],
    queryFn: () => api.get('/sites').then(r => r.data),
  });
  const { data: userData, isLoading: loadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data),
  });
  const { data: stdData } = useQuery({
    queryKey: ['iso-standards'],
    queryFn: () => api.get('/iso-standards').then(r => r.data),
  });

  const programs = (programData?.data || []) as AuditProgram[];
  const departments = (deptData?.data || deptData || []) as Department[];
  const sites = (siteData?.data || siteData || []) as Site[];
  const users = (userData?.data || userData || []) as User[];
  const standards = (stdData?.data || stdData || []) as IsoStandardRef[];

  const { data: existing } = useQuery({
    queryKey: ['audit', id],
    queryFn: () => auditService.getById(id!),
    enabled: isEdit,
  });

  const currentStatus = (existing as Audit | undefined)?.status || 'draft';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuditFormData>({
    resolver: zodResolver(auditSchema),
  });

  useEffect(() => {
    if (existing) {
      const e = existing as Audit & { processId?: string };
      reset({
        title: e.title || '',
        auditType: e.auditType || '',
        programId: e.programId || '',
        departmentId: e.departmentId || '',
        projectId: e.projectId || '',
        siteId: e.siteId || '',
        location: e.location || '',
        processArea: (e as Audit & { processArea?: string }).processArea || e.processId || '',
        startDate: e.startDate ? e.startDate.split('T')[0] : '',
        endDate: e.endDate ? e.endDate.split('T')[0] : '',
        duration: e.duration ? String(e.duration) : '',
        leadAuditorId: e.leadAuditorId || '',
        scope: e.scope || '',
        objectives: e.objectives || '',
        criteria: e.criteria || '',
        auditee: (e as Audit & { auditee?: string }).auditee || '',
        standardId: (e as Audit & { standardId?: string }).standardId || '',
        clauses: Array.isArray(e.clauses) ? e.clauses.join(', ') : e.clauses || '',
      });
      if (e.auditors) setAuditorIds(e.auditors.map((a) => a.id));
      if (e.auditees) setAuditeeIds(e.auditees.map((a) => a.id));
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      if (isEdit) return auditService.update(id!, data as Partial<Audit>);
      return auditService.create(data as Partial<Audit>);
    },
    onSuccess: async (result: Audit) => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audits'] });
      for (const pf of pendingFiles) {
        try {
          await attachmentService.upload(pf.file, 'audit', result.id, '');
        } catch (err) {
          console.error(`Failed to upload ${pf.label}:`, err);
        }
      }
      setPendingFiles([]);
      navigate(`/audits/${result.auditNumber || ''}`);
    },
    onError: () => toast.error(t('error.saveFailed')),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => auditService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const handleGenerateNcr = () => {
    if (!id) return;
    navigate(`/ncrs/new?auditId=${id}`);
  };

  const onSubmit = (formData: AuditFormData) => {
    const clauseText = formData.clauses ? formData.clauses.split(',').map(s => s.trim()).filter(Boolean) : [];
    const payload: Record<string, unknown> = {
      title: formData.title,
      auditType: formData.auditType,
      programId: formData.programId || undefined,
      departmentId: formData.departmentId,
      projectId: formData.projectId || undefined,
      siteId: formData.siteId || undefined,
      location: formData.location || undefined,
      processId: formData.processArea ? formData.processArea : undefined,
      startDate: formData.startDate || undefined,
      endDate: formData.endDate || undefined,
      leadAuditorId: formData.leadAuditorId || undefined,
      scope: formData.scope || undefined,
      objectives: formData.objectives || undefined,
      criteria: clauseText.length ? (formData.criteria ? `${formData.criteria}\nClauses: ${clauseText.join(', ')}` : `Clauses: ${clauseText.join(', ')}`) : (formData.criteria || undefined),
      auditorIds: auditorIds.length > 0 ? auditorIds : undefined,
      auditeeIds: auditeeIds.length > 0 ? auditeeIds : undefined,
      status: saveAction === 'submit' ? 'planned' : saveAction === 'start' ? 'in_progress' : 'draft',
    };
    mutation.mutate(payload);
  };

  const displayName = (u: User) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || u.id;

  const toggleAuditor = (uid: string) => {
    setAuditorIds(prev => prev.includes(uid) ? prev.filter(x => x !== uid) : [...prev, uid]);
  };
  const toggleAuditee = (uid: string) => {
    setAuditeeIds(prev => prev.includes(uid) ? prev.filter(x => x !== uid) : [...prev, uid]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/audits')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {isEdit ? t('auditManagement.editAudit') : t('auditManagement.newAudit')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('auditManagement.formSubtitle')}</p>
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
                  {t('auditManagement.basicInfo')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label htmlFor="auditNumber" className="form-label block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">{t('auditManagement.auditNumber')}</label>
                  <input id="auditNumber" name="auditNumber" className="block w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400" value={isEdit ? '' : 'AUD-2026-00##'} disabled />
                </div>
                <FormField
                  name="programId"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.auditProgramYear')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    ...programs.map((p: AuditProgram) => ({ value: p.id, label: `${p.name} (${p.year})` })),
                  ]}
                />
                <div className="md:col-span-2">
                  <FormField
                    name="title"
                    register={register}
                    errors={errors}
                    label={t('auditManagement.auditTitle')}
                    required
                    placeholder={t('auditManagement.auditTitlePlaceholder')}
                    registerOptions={{ required: 'validation.required' }}
                  />
                </div>
                <FormField
                  name="auditType"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.auditType')}
                  required
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    { value: 'ISO 9001 Internal Audit', label: t('auditType.iso9001Internal') },
                    { value: 'ISO 14001 Internal Audit', label: t('auditType.iso14001Internal') },
                    { value: 'ISO 45001 Internal Audit', label: t('auditType.iso45001Internal') },
                    { value: 'Department Audit', label: t('auditType.department') },
                    { value: 'Project Audit', label: t('auditType.project') },
                    { value: 'Site Audit', label: t('auditType.site') },
                    { value: 'Factory Audit', label: t('auditType.factory') },
                    { value: 'Process Audit', label: t('auditType.process') },
                    { value: 'Compliance Audit', label: t('auditType.compliance') },
                    { value: 'Follow-up Audit', label: t('auditType.followUp') },
                    { value: 'Thematic Audit', label: t('auditType.thematic') },
                    { value: 'Special Audit', label: t('auditType.special') },
                  ]}
                />
                <FormField
                  name="standardId"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.relatedStandard')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    ...standards.map((s: IsoStandardRef) => ({ value: s.id || s.name, label: s.name })),
                  ]}
                />
                <FormField
                  name="clauses"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.relatedClauses')}
                  placeholder="8.1, 8.4, 8.5.1"
                />
                <FormField
                  name="departmentId"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.department')}
                  required
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    ...departments.map((d: Department) => ({ value: d.id, label: d.name })),
                  ]}
                />
                <FormField
                  name="projectId"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.project')}
                  placeholder={t('common.none')}
                />
                <FormField
                  name="location"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.siteLocation')}
                  placeholder={t('auditManagement.siteLocationPlaceholder')}
                />
                <FormField
                  name="processArea"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.processArea')}
                  placeholder={t('auditManagement.processAreaPlaceholder')}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('auditManagement.planningTeam')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  name="startDate"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.startDate')}
                  htmlType="date"
                />
                <FormField
                  name="duration"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.duration')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    { value: '4', label: t('auditDuration.halfDay') },
                    { value: '8', label: t('auditDuration.fullDay') },
                    { value: '16', label: t('auditDuration.twoDays') },
                    { value: '24', label: t('auditDuration.threeDays') },
                    { value: '40', label: t('auditDuration.oneWeek') },
                  ]}
                />
                <FormField
                  name="leadAuditorId"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.leadAuditor')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    ...users.map((u: User) => ({ value: u.id, label: displayName(u) })),
                  ]}
                />
                <div className="md:col-span-2">
                  <label htmlFor="auditorTeam" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t('auditManagement.auditorTeam')}
                  </label>
                  {loadingUsers ? (
                    <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {auditorIds.map(uid => {
                          const u = users.find((x: User) => x.id === uid);
                          return u ? (
                            <Badge key={uid} variant="info">
                              {displayName(u)}
                              <button type="button" onClick={() => toggleAuditor(uid)} className="ml-1 hover:text-critical-600">×</button>
                            </Badge>
                          ) : null;
                        })}
                      </div>
                      <select
                        id="auditorTeam"
                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                        onChange={(e) => { if (e.target.value) { toggleAuditor(e.target.value); e.target.value = ''; } }}
                      >
                        <option value="">{t('auditManagement.addTeamMember')}</option>
                        {users.filter((u: User) => !auditorIds.includes(u.id)).map((u: User) => (
                          <option key={u.id} value={u.id}>{displayName(u)}</option>
                        ))}
                      </select>
                    </>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="auditees" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t('auditManagement.auditees')}
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {auditeeIds.map(uid => {
                      const u = users.find((x: User) => x.id === uid);
                      return u ? (
                        <Badge key={uid} variant="purple">
                          {displayName(u)}
                          <button type="button" onClick={() => toggleAuditee(uid)} className="ml-1 hover:text-critical-600">×</button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                  <select
                    id="auditees"
                    className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                    onChange={(e) => { if (e.target.value) { toggleAuditee(e.target.value); e.target.value = ''; } }}
                  >
                    <option value="">{t('auditManagement.addAuditee')}</option>
                    {users.filter((u: User) => !auditeeIds.includes(u.id)).map((u: User) => (
                      <option key={u.id} value={u.id}>{displayName(u)}</option>
                    ))}
                  </select>
                </div>
                <FormField
                  name="auditMethod"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.auditMethod')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    { value: 'Document Review + Interview + Observation', label: t('auditMethod.docReviewInterviewObs') },
                    { value: 'Document Review Only', label: t('auditMethod.docReviewOnly') },
                    { value: 'Physical Inspection', label: t('auditMethod.physicalInspection') },
                    { value: 'Process Walkthrough', label: t('auditMethod.processWalkthrough') },
                    { value: 'Remote/Virtual', label: t('auditMethod.remoteVirtual') },
                  ]}
                />
                <FormField
                  name="auditee"
                  register={register}
                  errors={errors}
                  label={t('auditManagement.auditeeDepartment')}
                  placeholder={t('auditManagement.auditeeDepartmentPlaceholder')}
                />
                <div className="md:col-span-2">
                  <FormField
                    name="scope"
                    register={register}
                    errors={errors}
                    type="textarea"
                    label={t('auditManagement.scope')}
                    rows={3}
                    placeholder={t('auditManagement.scopePlaceholder')}
                  />
                </div>
                <div className="md:col-span-2">
                  <FormField
                    name="objectives"
                    register={register}
                    errors={errors}
                    type="textarea"
                    label={t('auditManagement.objectives')}
                    rows={3}
                    placeholder={t('auditManagement.objectivesPlaceholder')}
                  />
                </div>
                <div className="md:col-span-2">
                  <FormField
                    name="criteria"
                    register={register}
                    errors={errors}
                    type="textarea"
                    label={t('auditManagement.criteria')}
                    rows={3}
                    placeholder={t('auditManagement.criteriaPlaceholder')}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">3</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('auditManagement.checklistSetup')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  name="checklistTemplate"
                  register={register}
                  errors={errors}
                  type="select"
                  label={t('auditManagement.checklistTemplate')}
                  options={[
                    { value: '', label: t('common.selectPlaceholder') },
                    { value: 'ISO 9001:2015 Full Audit Checklist', label: 'ISO 9001:2015' },
                    { value: 'ISO 14001:2015 Environmental Checklist', label: 'ISO 14001:2015' },
                    { value: 'ISO 45001:2018 OHS Checklist', label: 'ISO 45001:2018' },
                    { value: 'Department Process Checklist', label: t('auditManagement.departmentProcess') },
                  ]}
                />
                <Select
                  label={t('auditManagement.checklistApplicability')}
                  options={[
                    { value: '', label: t('auditManagement.applyAllSections') },
                    { value: 'selective', label: t('auditManagement.selectSections') },
                    { value: 'clauses', label: t('auditManagement.isoClausesOnly') },
                  ]}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">4</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('auditManagement.attachments')}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'auditPlan', label: t('auditManagement.auditPlanDocument') },
                  { key: 'procedures', label: t('auditManagement.referenceProcedures') },
                  { key: 'previousReport', label: t('auditManagement.previousAuditReport') },
                  { key: 'supporting', label: t('auditManagement.supportingDocuments') },
                ].map(({ key, label }) => {
                  const attached = pendingFiles.find(pf => pf.label === key);
                  return (
                    <div
                      key={key}
                      onClick={() => document.getElementById(`audit-file-${key}`)?.click()}
                      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                        attached
                          ? 'border-ok-500 bg-ok-50 dark:bg-ok-900/20 text-ok-600'
                          : 'border-gray-300 dark:border-gray-600 text-gray-400 hover:border-primary-500'
                      }`}
                    >
                      {attached ? <Check className="h-5 w-5 mx-auto mb-1" /> : <Paperclip className="h-5 w-5 mx-auto mb-1" />}
                      <div className="text-xs truncate">{attached ? attached.file.name : label}</div>
                      <input
                        id={`audit-file-${key}`}
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setPendingFiles(prev => [...prev.filter(pf => pf.label !== key), { label: key, file }]);
                          }
                          e.target.value = '';
                        }}
                      />
                    </div>
                  );
                })}
              </div>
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
                  onClick={() => setSaveAction('draft')}
                  disabled={mutation.isPending}
                  variant="outline"
                  className="w-full justify-center"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                >
                  {t('auditManagement.saveAsDraft')}
                </Button>

                <Button
                  type="submit"
                  onClick={() => setSaveAction('submit')}
                  disabled={mutation.isPending}
                  variant="primary"
                  className="w-full justify-center"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                >
                  {t('auditManagement.submitForScheduling')}
                </Button>

                <Button
                  type="submit"
                  onClick={() => setSaveAction('start')}
                  disabled={mutation.isPending}
                  variant="primary"
                  className="w-full justify-center bg-ok-600 hover:bg-ok-700 border-ok-600"
                  icon={mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                >
                  {t('auditManagement.startExecution')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  {(() => {
                    const validTransitions: Record<string, string[]> = {
                      draft: ['planned', 'cancelled'],
                      planned: ['in_progress', 'cancelled'],
                      in_progress: ['completed', 'on_hold', 'cancelled'],
                      on_hold: ['in_progress', 'cancelled'],
                      completed: ['closed'],
                    };
                    const allowed = validTransitions[currentStatus] || [];
                    return (
                      <select
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 mb-2"
                      >
                        <option value="">{t('auditManagement.selectNextStatus')}</option>
                        {allowed.map(s => (
                          <option key={s} value={s}>{t(`audit.status.${s.replace(/_([a-z])/g, (_, l) => l.toUpperCase())}`, s)}</option>
                        ))}
                      </select>
                    );
                  })()}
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
                  {[
                    { key: 'draft', labelKey: 'audit.status.draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
                    { key: 'planned', labelKey: 'audit.status.planned', bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', dot: 'bg-blue-500' },
                    { key: 'in_progress', labelKey: 'audit.status.inProgress', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
                    { key: 'completed', labelKey: 'audit.status.completed', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
                    { key: 'closed', labelKey: 'audit.status.closed', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-700 dark:text-slate-400', dot: 'bg-slate-500' },
                  ].map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(s.labelKey)}
                        </span>
                        <StatusInfoPopover status={s.key} type="audit" />
                      </div>
                      {i < 4 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                    { key: 'draft', labelKey: 'audit.status.draft', dot: 'bg-slate-400' },
                    { key: 'planned', labelKey: 'audit.status.planned', dot: 'bg-blue-500' },
                    { key: 'in_progress', labelKey: 'audit.status.inProgress', dot: 'bg-orange-500' },
                    { key: 'completed', labelKey: 'audit.status.completed', dot: 'bg-green-600' },
                    { key: 'closed', labelKey: 'audit.status.closed', dot: 'bg-slate-500' },
                  ].map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const action = t(`audit.referenceData.${camel}.action`, { defaultValue: '' });
                    const responsible = t(`audit.referenceData.${camel}.responsible`, { defaultValue: '' });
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

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <Button variant="secondary" className="w-full justify-center text-xs" icon={<FileX className="h-3.5 w-3.5" />} onClick={handleGenerateNcr}>
                    {t('auditManagement.generateNcr')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}