import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2, ArrowRight, BookOpen } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { StatusInfoPopover } from '@/components/ui/StatusInfoPopover';
import { managementReviewService } from '@/services/management-review.service';
import { userService } from '@/services/user.service';
import type { User, ManagementReview, Department } from '@/types';

const schema = z.object({
  title: z.string().min(1, 'validation.required'),
  reviewDate: z.string().min(1, 'validation.required'),
  period: z.string().min(1, 'validation.required'),
  chairperson: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ReviewForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = !!id;
  const [submitting, setSubmitting] = useState(false);
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
  const [nextStatus, setNextStatus] = useState<string>('');

  const { data: review } = useQuery({
    queryKey: ['management-review', id],
    queryFn: () => managementReviewService.getById(id!),
    enabled: isEdit,
  });

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  });
  const users: User[] = Array.isArray(usersData) ? usersData : [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (review) {
      const r = review as ManagementReview;
      reset({
        title: r.title || '',
        reviewDate: r.reviewDate || '',
        period: r.period || '',
        chairperson: r.chairperson?.id || r.chairpersonId || '',
      });
      const attendeeStr = Array.isArray(r.attendees) ? r.attendees.join(', ') : r.attendees || '';
      const names = attendeeStr.split(',').map((s: string) => s.trim()).filter(Boolean);
      const matched = users.filter((u) => {
        const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
        return names.includes(name) || names.includes(u.id) || names.includes(u.email || '');
      });
      setAttendeeIds(matched.map((u) => u.id));
    }
  }, [review, reset, users]);

  const statusMutation = useMutation({
    mutationFn: (status: string) => managementReviewService.updateStatus(id!, status),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['management-review', id] });
      setNextStatus('');
    },
    onError: () => toast.error(t('error.updateFailed')),
  });

  const handleAdvanceStatus = () => {
    if (!nextStatus || !isEdit) return;
    statusMutation.mutate(nextStatus);
  };

  const toggleAttendee = (userId: string) => {
    setAttendeeIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const attendeeNames = attendeeIds
        .map((id) => {
          const u = users.find((u) => u.id === id);
          return u ? u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email : id;
        })
        .join(', ');

      const payload: Record<string, unknown> = {
        title: data.title,
        date: data.reviewDate,
        period: data.period,
        chairperson: data.chairperson,
        attendees: attendeeNames,
      };
      if (isEdit) {
        await managementReviewService.update(id!, payload);
      } else {
        await managementReviewService.create(payload);
      }
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['management-review'] });
      navigate('/management-review');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const reviewStatus = review?.status;

  const statusFlow = [
    { key: 'draft', labelKey: 'managementReview.draft', bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-slate-600 dark:text-slate-400', dot: 'bg-slate-400' },
    { key: 'in_progress', labelKey: 'managementReview.inProgress', bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    { key: 'completed', labelKey: 'managementReview.completed', bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-600' },
  ];

  const nameLabel = (u: User) => u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/management-review')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('managementReview.editReview') : t('managementReview.newReview')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('managementReview.formSubtitle')}</p>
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
                  {t('managementReview.reviewDetails')}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField name="title" register={register} errors={errors} label={t('managementReview.reviewTitle')} required />
                <FormField name="period" register={register} errors={errors} label={t('managementReview.reviewPeriod')} type="select" required options={[
                  { value: 'quarterly', label: t('managementReview.quarterly') },
                  { value: 'semi_annual', label: t('managementReview.semiAnnual') },
                  { value: 'annual', label: t('managementReview.annual') },
                ]} />
                <FormField name="reviewDate" register={register} errors={errors} label={t('managementReview.reviewDate')} required htmlType="date" />
                <FormField name="chairperson" register={register} errors={errors} label={t('managementReview.chairperson')} />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-primary-500">
                <span className="w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <h2 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                  {t('managementReview.attendees')}
                </h2>
              </div>
              <div>
                {loadingUsers ? (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('common.loading')}
                  </div>
                ) : users.length === 0 ? (
                  <p className="text-sm text-gray-400">{t('common.noData')}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto border dark:border-gray-700 rounded-lg p-2">
                      {users.map((u) => {
                        const deptLabel: string = (() => {
                          const d = u.department as Department | null | undefined;
                          return d ? d.code || d.name || '' : '';
                        })();
                        const checked = attendeeIds.includes(u.id);
                        return (
                          <label
                            key={u.id}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                              checked
                                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                : 'hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAttendee(u.id)}
                              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="flex items-center gap-1.5">
                              {nameLabel(u)}
                              {deptLabel && <span className="text-xs text-gray-400">{deptLabel}</span>}
                            </span>
                          </label>
                        );
                      })}
                  </div>
                )}
                {attendeeIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {attendeeIds.map((id) => {
                      const u = users.find((u) => u.id === id);
                      return u ? (
                        <Badge key={id} variant="info">
                          {nameLabel(u)}
                          <button
                            type="button"
                            onClick={() => toggleAttendee(id)}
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
            </div>
          </div>

          <div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-5 sticky top-4 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                {t('auditManagement.workflowActions')}
              </h3>

              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  icon={submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? t('common.saving') : t('common.save')}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-center text-gray-500"
                  onClick={() => navigate('/management-review')}
                >
                  {t('common.cancel')}
                </Button>
              </div>

              {isEdit && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    {t('auditManagement.advanceStatus')}
                  </p>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 mb-2"
                  >
                    <option value="">{t('common.selectPlaceholder')}</option>
                    <option value="in_progress">{t('managementReview.inProgress')}</option>
                    <option value="completed">{t('managementReview.completed')}</option>
                  </select>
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
                  {statusFlow.map((s, i) => (
                    <div key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                          {t(s.labelKey)}
                        </span>
                        <StatusInfoPopover status={s.key} type="review" />
                      </div>
                      {i < statusFlow.length - 1 && <div className="pl-[10px] text-gray-300 dark:text-gray-600 text-xs leading-none">↓</div>}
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
                  {statusFlow.map((s) => {
                    const camel = s.key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
                    const refKey = `managementReview.referenceData.${camel}`;
                    const action = t(`${refKey}.action`, { defaultValue: '' });
                    const responsible = t(`${refKey}.responsible`, { defaultValue: '' });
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
