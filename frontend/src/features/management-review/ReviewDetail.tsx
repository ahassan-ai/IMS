import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit, Wand2, AlertTriangle, RefreshCw, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AutoGenerateInputs } from './AutoGenerateInputs';
import { managementReviewService } from '@/services/management-review.service';
import { userService } from '@/services/user.service';
import { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import type { User, ManagementReview, ReviewInput, ReviewOutput } from '@/types';

export default function ReviewDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showAutoGen, setShowAutoGen] = useState(false);
  const [showOutputForm, setShowOutputForm] = useState(false);
  const [outputForm, setOutputForm] = useState({ title: '', description: '', outputType: 'action', responsiblePersonId: '', dueDate: '' });
  const [saving, setSaving] = useState(false);

  const { data: review, isLoading, isError, refetch } = useQuery({
    queryKey: ['management-review', id],
    queryFn: () => managementReviewService.getById(id!),
    enabled: !!id,
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });
  const users: User[] = Array.isArray(usersData) ? usersData : [];

  const attendees = useMemo(() => {
    if (!review?.attendees) return [];
    const attendeeStr = Array.isArray(review.attendees) ? review.attendees.join(', ') : review.attendees;
    const names = attendeeStr.split(',').map((s: string) => s.trim()).filter(Boolean);
    return names
      .map((name: string) => users.find((u) => {
        const uname = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
        return uname === name || u.id === name || u.email === name;
      }))
      .filter(Boolean) as User[];
  }, [review, users]);

  const attendeeOptions = attendees.map((u) => ({
    value: u.id,
    label: u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email,
  }));

  const handleAddOutput = async () => {
    if (!outputForm.title) { toast.error(t('validation.required')); return; }
    setSaving(true);
    try {
      await managementReviewService.addOutput(id!, {
        title: outputForm.title,
        description: outputForm.description || undefined,
        outputType: outputForm.outputType,
        responsiblePersonId: outputForm.responsiblePersonId || undefined,
        dueDate: outputForm.dueDate || undefined,
      });
      toast.success(t('common.success'));
      setShowOutputForm(false);
      setOutputForm({ title: '', description: '', outputType: 'action', responsiblePersonId: '', dueDate: '' });
      refetch();
    } catch { toast.error(t('common.error')); }
    setSaving(false);
  };

  if (isLoading || !review) {
    return <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" /></div>;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-400" />
        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('common.error')}</p>
        <p className="text-sm text-gray-500">{t('error.loadFailed')}</p>
        <Button onClick={() => refetch()} icon={<RefreshCw className="h-4 w-4" />}>Retry</Button>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: t('common.overview'), content: (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title={t('managementReview.reviewTitle')} value={review.title} />
        <Card title={t('managementReview.reviewDate')} value={review.reviewDate ? new Date(review.reviewDate).toLocaleDateString() : '—'} />
        <Card title={t('managementReview.reviewPeriod')} value={review.period ? t(`managementReview.${review.period}`) : '—'} />
        <Card title={t('managementReview.status')} value={<StatusBadge status={review.status} type="review" />} />
        <Card title={t('managementReview.chairperson')} value={review.chairperson?.fullName || review.chairpersonId || '—'} />
        <Card title={t('managementReview.attendees')} value={Array.isArray(review.attendees) ? review.attendees.join(', ') : (review.attendees || '—')} />
      </div>
    )},
    { id: 'inputs', label: t('managementReview.inputs'), content: (
      <div className="space-y-3">
        {(review.inputs || []).length === 0 ? (
          <p className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</p>
        ) : (review.inputs || []).map((input: ReviewInput) => (
          <div key={input.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-gray-900 dark:text-gray-100">{input.title}</h3>
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{input.category}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{input.description}</p>
          </div>
        ))}
      </div>
    )},
    { id: 'outputs', label: t('managementReview.outputs'), content: (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Button size="sm" onClick={() => setShowOutputForm(true)} icon={<Plus className="h-4 w-4" />}>{t('managementReview.addOutput')}</Button>
        </div>
        {(review.outputs || []).length === 0 ? (
          <p className="text-center py-12 text-gray-500 text-sm">{t('common.noData')}</p>
        ) : (review.outputs || []).map((output: ReviewOutput) => (
          <div key={output.id} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100">{output.title}</h3>
                {(output.targetDate || output.responsiblePerson) && (
                  <p className="text-sm text-gray-500">
                    {output.targetDate && <>Due: {output.targetDate}</>}
                    {output.targetDate && output.responsiblePerson && <> · </>}
                    {output.responsiblePerson && <>{output.responsiblePerson.fullName || output.responsiblePersonId}</>}
                  </p>
                )}
              </div>
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{output.category}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{output.description}</p>
          </div>
        ))}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/management-review')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
          <h1 className="text-2xl font-bold">{review.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAutoGen(true)} icon={<Wand2 className="h-4 w-4" />}>{t('managementReview.autoGenerate')}</Button>
          <Button onClick={() => navigate(`/management-review/${id}/edit`)} icon={<Edit className="h-4 w-4" />}>{t('common.edit')}</Button>
        </div>
      </div>
      <Tabs tabs={tabs} defaultTab="overview" />
      {showAutoGen && <AutoGenerateInputs reviewId={id!} onClose={() => { setShowAutoGen(false); refetch(); }} />}
      {showOutputForm && (
        <Modal isOpen onClose={() => setShowOutputForm(false)} title={t('managementReview.addOutput')} size="md">
          <div className="space-y-4">
            <Input label={t('managementReview.outputTitle')} value={outputForm.title} onChange={(e) => setOutputForm({ ...outputForm, title: e.target.value })} />
            <div>
              <label htmlFor="outputDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('managementReview.outputDescription')}</label>
              <textarea id="outputDescription" name="outputDescription" className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500" rows={3} value={outputForm.description} onChange={(e) => setOutputForm({ ...outputForm, description: e.target.value })} />
            </div>
            <Select label={t('managementReview.outputCategory')} options={[
              { value: 'action', label: t('managementReview.outputs') + ' - Action' },
              { value: 'decision', label: t('managementReview.outputs') + ' - Decision' },
              { value: 'resource', label: t('managementReview.outputs') + ' - Resource' },
            ]} value={outputForm.outputType} onChange={(e) => setOutputForm({ ...outputForm, outputType: e.target.value })} />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('managementReview.responsiblePerson')}</label>
              {attendeeOptions.length > 0 ? (
                <div className="border dark:border-gray-700 rounded-lg p-2 max-h-40 overflow-y-auto space-y-1">
                  {attendeeOptions.map((opt) => (
                    <label key={opt.value} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-sm ${outputForm.responsiblePersonId === opt.value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                      <input type="radio" name="responsiblePerson" checked={outputForm.responsiblePersonId === opt.value} onChange={() => setOutputForm({ ...outputForm, responsiblePersonId: opt.value })} className="text-primary-600 focus:ring-primary-500" />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">{t('common.noData')}</p>
              )}
            </div>
            <Input label={t('managementReview.dueDate')} type="date" value={outputForm.dueDate} onChange={(e) => setOutputForm({ ...outputForm, dueDate: e.target.value })} />
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setShowOutputForm(false)}>{t('common.cancel')}</Button>
              <Button onClick={handleAddOutput} disabled={saving} icon={saving ? undefined : <Plus className="h-4 w-4" />}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
