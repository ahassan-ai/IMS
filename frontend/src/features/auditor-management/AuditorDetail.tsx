import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Edit, Plus, Award, BookOpen, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import type { Auditor } from '@/types';
import { TrainingRecordForm } from './TrainingRecordForm';
import { auditorService } from '@/services/auditor.service';

export default function AuditorDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [auditor, setAuditor] = useState<Auditor | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTraining, setShowTraining] = useState(false);
  const [showCertification, setShowCertification] = useState(false);
  const [showCompetence, setShowCompetence] = useState(false);

  useEffect(() => {
    if (id) {
      auditorService.getById(id).then(setAuditor).finally(() => setLoading(false));
    }
  }, [id]);

  const handleAddTraining = async (data: Record<string, unknown>) => {
    await auditorService.addTraining(id!, data);
    const updated = await auditorService.getById(id!);
    setAuditor(updated);
    setShowTraining(false);
  };

  const handleAddCertification = async (data: Record<string, unknown>) => {
    await auditorService.addCertification(id!, data);
    const updated = await auditorService.getById(id!);
    setAuditor(updated);
    setShowCertification(false);
  };

  const handleAddCompetence = async (data: Record<string, unknown>) => {
    await auditorService.addCompetence(id!, data);
    const updated = await auditorService.getById(id!);
    setAuditor(updated);
    setShowCompetence(false);
  };

  if (loading || !auditor) return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;

  const tabs = [
    { id: 'overview', label: t('common.overview'), content: (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title={t('auditor.fullName')} value={auditor.fullName} />
        <Card title={t('auditor.employeeId')} value={auditor.employeeId} />
        <Card title={t('auditor.email')} value={auditor.email} />
        <Card title={t('auditor.department')} value={auditor.department?.name || auditor.departmentId} />
        <Card title={t('auditor.auditorType')} value={t('auditor.' + auditor.type + 'Auditor')} />
        <Card title={t('auditor.status')} value={<StatusBadge status={auditor.status} type="auditor" />} />
        <Card title={t('auditor.auditCount')} value={String(auditor.auditCount || 0)} />
        <Card title={t('auditor.lastAuditDate')} value={auditor.lastAuditDate || '—'} />
      </div>
    )},
    { id: 'certifications', label: t('auditor.certifications'), icon: <Award className="h-4 w-4" />, content: (
      <div className="space-y-3">
        {(auditor.certifications || []).map((cert, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
            <p className="font-medium text-gray-900 dark:text-gray-100">{cert.name}</p>
            <p className="text-sm text-gray-500">{cert.issuingBody} | Expires: {cert.expiryDate}</p>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShowCertification(true)} icon={<Plus className="h-4 w-4" />}>{t('auditor.addCertification')}</Button>
      </div>
    )},
    { id: 'training', label: t('auditor.trainingRecords'), icon: <BookOpen className="h-4 w-4" />, content: (
      <div className="space-y-3">
        {(auditor.trainingRecords || []).map((tr, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4 flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{tr.title}</p>
              <p className="text-sm text-gray-500">{tr.provider} | {tr.trainingDate} | {tr.duration}h</p>
            </div>
            <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShowTraining(true)} icon={<Plus className="h-4 w-4" />}>{t('auditor.addTraining')}</Button>
      </div>
    )},
    { id: 'competence', label: t('auditor.competence'), icon: <Star className="h-4 w-4" />, content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(auditor.competenceAreas || []).map((comp, i) => (
          <Card key={i} title={comp.name} value={<span className="capitalize text-sm">{comp.proficiencyLevel}</span>} />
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
    </div>
  );
}
