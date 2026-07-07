import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Edit, Plus, Award, BookOpen, Star, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/form/FormField';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import type { Auditor, AuditorCertification, TrainingRecord, CompetenceRecord } from '@/types';
import { auditorService } from '@/services/auditor.service';
import { userService } from '@/services/user.service';

const certificationSchema = z.object({
  certificationName: z.string().min(1),
  issuingBody: z.string().min(1),
  issueDate: z.string().min(1),
  expiryDate: z.string().optional(),
});

const competenceSchema = z.object({
  competenceArea: z.string().min(1),
  proficiencyLevel: z.string().min(1),
  lastAssessedDate: z.string().min(1),
  assessorId: z.string().optional(),
});

const formatDate = (d: string | undefined | null) =>
  d ? new Date(d).toLocaleDateString() : '';

const daysUntil = (d: string | undefined | null): number | null => {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
};

const auditorTypeLabels: Record<string, string> = {
  lead: 'auditor.leadAuditor',
  internal: 'auditor.internalAuditor',
  external: 'auditor.externalAuditor',
};

export default function AuditorDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [auditor, setAuditor] = useState<Auditor | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTraining, setShowTraining] = useState(false);
  const [showCertification, setShowCertification] = useState(false);
  const [showCompetence, setShowCompetence] = useState(false);
  const [editingCert, setEditingCert] = useState<AuditorCertification | null>(null);
  const [editingTraining, setEditingTraining] = useState<TrainingRecord | null>(null);
  const [editingComp, setEditingComp] = useState<CompetenceRecord | null>(null);

  const trainingSchema = z.object({
    trainingName: z.string().min(1),
    provider: z.string().min(1),
    date: z.string().min(1),
    expiryDate: z.string().optional(),
    certificateUrl: z.string().optional(),
  });

  const certForm = useForm({ resolver: zodResolver(certificationSchema) });
  const compForm = useForm({ resolver: zodResolver(competenceSchema) });
  const trainingForm = useForm({ resolver: zodResolver(trainingSchema) });
  const { formState: { errors: certErrors } } = certForm;
  const { formState: { errors: trainingErrors } } = trainingForm;
  const { formState: { errors: compErrors } } = compForm;

  const loadAuditor = () => {
    if (id) {
      auditorService.getById(id).then(setAuditor);
    }
  };

  useEffect(() => {
    if (id) {
      setLoading(true);
      auditorService.getById(id).then(setAuditor).finally(() => setLoading(false));
    }
  }, [id]);

  const expiryInfo = (d: string | undefined | null) => {
    const remaining = daysUntil(d);
    if (remaining === null) return null;
    if (remaining < 0) return <span className="text-critical-600 ml-1 rtl:mr-1">({Math.abs(remaining)} {t('auditor.daysOverdue')})</span>;
    if (remaining <= 30) return <span className="text-warning-600 ml-1 rtl:mr-1">({remaining} {t('auditor.daysLeft')})</span>;
    return <span className="text-gray-400 ml-1 rtl:mr-1">({remaining} {t('auditor.daysLeft')})</span>;
  };

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });

  const cleanPayload = (data: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== '' && v != null));

  const handleAddTraining = async (data: Record<string, unknown>) => {
    if (editingTraining) {
      await auditorService.updateTraining(id!, editingTraining.id, cleanPayload(data));
    } else {
      await auditorService.addTraining(id!, cleanPayload(data));
    }
    loadAuditor();
    setShowTraining(false);
    setEditingTraining(null);
    trainingForm.reset();
  };

  const handleAddCertification = async (data: Record<string, unknown>) => {
    if (editingCert) {
      await auditorService.updateCertification(id!, editingCert.id, cleanPayload(data));
    } else {
      await auditorService.addCertification(id!, cleanPayload(data));
    }
    loadAuditor();
    setShowCertification(false);
    setEditingCert(null);
    certForm.reset();
  };

  const handleAddCompetence = async (data: Record<string, unknown>) => {
    if (editingComp) {
      await auditorService.updateCompetence(id!, editingComp.id, cleanPayload(data));
    } else {
      await auditorService.addCompetence(id!, cleanPayload(data));
    }
    loadAuditor();
    setShowCompetence(false);
    setEditingComp(null);
    compForm.reset();
  };

  const startEditCert = (cert: AuditorCertification) => {
    setEditingCert(cert);
    certForm.reset({
      certificationName: cert.certificationName,
      issuingBody: cert.issuingBody,
      issueDate: cert.issueDate?.split('T')[0] || '',
      expiryDate: cert.expiryDate?.split('T')[0] || '',
    });
    setShowCertification(true);
  };

  const startEditTraining = (tr: TrainingRecord) => {
    setEditingTraining(tr);
    trainingForm.reset({
      trainingName: tr.trainingName,
      provider: tr.provider,
      date: tr.date?.split('T')[0] || '',
      expiryDate: tr.expiryDate?.split('T')[0] || '',
      certificateUrl: tr.certificateUrl || '',
    });
    setShowTraining(true);
  };

  const startEditComp = (comp: CompetenceRecord) => {
    setEditingComp(comp);
    compForm.reset({
      competenceArea: comp.competenceArea,
      proficiencyLevel: comp.proficiencyLevel,
      lastAssessedDate: comp.lastAssessedDate?.split('T')[0] || '',
      assessorId: comp.assessorId || '',
    });
    setShowCompetence(true);
  };

  const handleDeleteCertification = async (certId: string) => {
    try {
      await auditorService.removeCertification(id!, certId);
      toast.success(t('common.deleted'));
      loadAuditor();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleDeleteTraining = async (trainingId: string) => {
    try {
      await auditorService.removeTraining(id!, trainingId);
      toast.success(t('common.deleted'));
      loadAuditor();
    } catch {
      toast.error(t('common.error'));
    }
  };

  const handleDeleteCompetence = async (compId: string) => {
    try {
      await auditorService.removeCompetence(id!, compId);
      toast.success(t('common.deleted'));
      loadAuditor();
    } catch {
      toast.error(t('common.error'));
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;
  if (!auditor) return <div className="p-8 text-center text-gray-500">{t('common.notFound')}</div>;

  const tabs = [
    { id: 'overview', label: t('common.overview'), content: (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title={t('auditor.fullName')} value={auditor.fullName} />
        <Card title={t('auditor.employeeId')} value={auditor.employeeId} />
        <Card title={t('auditor.email')} value={auditor.email} />
        <Card title={t('auditor.department')} value={auditor.department?.name || auditor.departmentId || '—'} />
        <Card title={t('auditor.auditorType')} value={t(auditorTypeLabels[auditor.type] || auditor.type)} />
        <Card title={t('auditor.status')} value={<StatusBadge status={auditor.status} type="auditor" />} />
        <Card title={t('auditor.auditCount')} value={String(auditor.auditCount || 0)} />
        <Card title={t('auditor.lastAuditDate')} value={auditor.lastAuditDate || '—'} />
        <Card title={t('auditor.qualificationLevel')} value={auditor.qualificationLevel || '—'} />
        <Card title={t('auditor.yearsExperience')} value={auditor.yearsExperience != null ? String(auditor.yearsExperience) : '—'} />
        <Card title={t('auditor.position')} value={auditor.position || '—'} />
        <Card title={t('auditor.phone')} value={auditor.phone || '—'} />
      </div>
    )},
    { id: 'certifications', label: t('auditor.certifications'), icon: <Award className="h-4 w-4" />, content: (
      <div className="space-y-3">
          {(auditor.certifications || []).map((cert) => (
          <div key={cert.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-start">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{cert.certificationName}</p>
              <p className="text-sm text-gray-500">{cert.issuingBody} | {t('auditor.issued')}: {formatDate(cert.issueDate)}{cert.expiryDate ? <span> | {t('auditor.expires')}: {formatDate(cert.expiryDate)}{expiryInfo(cert.expiryDate)}</span> : ''}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => startEditCert(cert)} className="p-1 text-gray-400 hover:text-primary-600"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => handleDeleteCertification(cert.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShowCertification(true)} icon={<Plus className="h-4 w-4" />}>{t('auditor.addCertification')}</Button>
      </div>
    )},
    { id: 'training', label: t('auditor.trainingRecords'), icon: <BookOpen className="h-4 w-4" />, content: (
      <div className="space-y-3">
          {(auditor.trainingRecords || []).map((tr) => (
          <div key={tr.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-start">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{tr.trainingName}</p>
              <p className="text-sm text-gray-500">{tr.provider} | {formatDate(tr.date)}{tr.expiryDate ? <span> | {t('auditor.expires')}: {formatDate(tr.expiryDate)}{expiryInfo(tr.expiryDate)}</span> : ''}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => startEditTraining(tr)} className="p-1 text-gray-400 hover:text-primary-600"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => handleDeleteTraining(tr.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShowTraining(true)} icon={<Plus className="h-4 w-4" />}>{t('auditor.addTraining')}</Button>
      </div>
    )},
    { id: 'competence', label: t('auditor.competence'), icon: <Star className="h-4 w-4" />, content: (
      <div className="space-y-3">
          {(auditor.competenceRecords || []).map((comp) => (
          <div key={comp.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-start">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{comp.competenceArea}</p>
              <p className="text-sm text-gray-500 capitalize">{comp.proficiencyLevel} | {t('auditor.lastAssessedDate')}: {formatDate(comp.lastAssessedDate)}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => startEditComp(comp)} className="p-1 text-gray-400 hover:text-primary-600"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => handleDeleteCompetence(comp.id)} className="p-1 text-gray-400 hover:text-critical-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShowCompetence(true)} icon={<Plus className="h-4 w-4" />}>{t('auditor.addCompetence')}</Button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/auditors')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{auditor.fullName}</h1>
        </div>
        <Button onClick={() => navigate(`/auditors/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />

      <Modal isOpen={showCertification} onClose={() => { setShowCertification(false); setEditingCert(null); certForm.reset(); }} title={editingCert ? t('auditor.editCertification') : t('auditor.addCertification')} size="lg">
        <form onSubmit={certForm.handleSubmit(handleAddCertification)} className="space-y-4">
          <FormField name="certificationName" register={certForm.register} errors={certErrors} label={t('auditor.certificationName')} required />
          <FormField name="issuingBody" register={certForm.register} errors={certErrors} label={t('auditor.issuingBody')} required />
          <div className="grid grid-cols-2 gap-4">
            <FormField name="issueDate" register={certForm.register} errors={certErrors} label={t('auditor.issueDate')} htmlType="date" required />
            <FormField name="expiryDate" register={certForm.register} errors={certErrors} label={t('auditor.expiryDate')} htmlType="date" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => { setShowCertification(false); setEditingCert(null); certForm.reset(); }}>{t('common.cancel')}</Button>
            <Button type="submit" icon={<Plus className="h-4 w-4" />}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showTraining} onClose={() => { setShowTraining(false); setEditingTraining(null); trainingForm.reset(); }} title={editingTraining ? t('auditor.editTraining') : t('auditor.addTraining')} size="lg">
        <form onSubmit={trainingForm.handleSubmit(handleAddTraining)} className="space-y-4">
          <FormField name="trainingName" register={trainingForm.register} errors={trainingErrors} label={t('auditor.trainingTitle')} required />
          <FormField name="provider" register={trainingForm.register} errors={trainingErrors} label={t('auditor.trainingProvider')} required />
          <div className="grid grid-cols-2 gap-4">
            <FormField name="date" register={trainingForm.register} errors={trainingErrors} label={t('auditor.trainingDate')} htmlType="date" required />
            <FormField name="expiryDate" register={trainingForm.register} errors={trainingErrors} label={t('auditor.expiryDate')} htmlType="date" />
          </div>
          <FormField name="certificateUrl" register={trainingForm.register} errors={trainingErrors} label={t('auditor.certificateUrl')} />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => { setShowTraining(false); setEditingTraining(null); trainingForm.reset(); }}>{t('common.cancel')}</Button>
            <Button type="submit" icon={<Plus className="h-4 w-4" />}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showCompetence} onClose={() => { setShowCompetence(false); setEditingComp(null); compForm.reset(); }} title={editingComp ? t('auditor.editCompetence') : t('auditor.addCompetence')} size="lg">
        <form onSubmit={compForm.handleSubmit(handleAddCompetence)} className="space-y-4">
          <FormField name="competenceArea" register={compForm.register} errors={compErrors} label={t('auditor.competenceName')} required />
          <FormField name="proficiencyLevel" register={compForm.register} errors={compErrors} label={t('auditor.proficiencyLevel')} type="select" required options={[
            { value: 'basic', label: t('auditor.basic') },
            { value: 'intermediate', label: t('auditor.intermediate') },
            { value: 'advanced', label: t('auditor.advanced') },
            { value: 'expert', label: t('auditor.expert') },
          ]} />
          <FormField name="lastAssessedDate" register={compForm.register} errors={compErrors} label={t('auditor.lastAssessedDate')} htmlType="date" required />
          <FormField name="assessorId" register={compForm.register} errors={compErrors} label={t('auditor.assessorId')} type="select" options={[
            { value: '', label: t('common.none') },
            ...users.map((u: { id: string; fullName?: string; firstName?: string; lastName?: string; email: string }) => ({
              value: u.id,
              label: u.fullName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
            })),
          ]} />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => { setShowCompetence(false); setEditingComp(null); compForm.reset(); }}>{t('common.cancel')}</Button>
            <Button type="submit" icon={<Plus className="h-4 w-4" />}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
