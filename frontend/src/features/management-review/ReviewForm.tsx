import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { managementReviewService } from '@/services/management-review.service';
import { userService } from '@/services/user.service';
import type { User } from '@/types';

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
  const isEdit = !!id;
  const [submitting, setSubmitting] = useState(false);
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);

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
      const r = review as any;
      reset({
        title: r.title || '',
        reviewDate: r.reviewDate || (r.date ? r.date.split('T')[0] : ''),
        period: r.period || '',
        chairperson: r.chairperson || '',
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

      const payload: any = {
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
      navigate('/management-review');
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toast.error(typeof msg === 'string' ? msg : t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/management-review')} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
        <h1 className="text-2xl font-bold">{id ? t('managementReview.editReview') : t('managementReview.newReview')}</h1>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6 space-y-4">
        <Input label={t('managementReview.reviewTitle')} required error={errors.title && t(errors.title.message as string)} {...register('title')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label={t('managementReview.reviewDate')} type="date" required error={errors.reviewDate && t(errors.reviewDate.message as string)} {...register('reviewDate')} />
          <Select label={t('managementReview.reviewPeriod')} required options={[
            { value: 'quarterly', label: t('managementReview.quarterly') },
            { value: 'semi_annual', label: t('managementReview.semiAnnual') },
            { value: 'annual', label: t('managementReview.annual') },
          ]} {...register('period')} />
        </div>
        <Input label={t('managementReview.chairperson')} {...register('chairperson')} />
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {t('managementReview.attendees')}
          </label>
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
                  const name = u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
                  const deptLabel: string = (() => {
                    const d = u.department as any;
                    return d ? (typeof d === 'string' ? d : d.code || d.name) : '';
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
                        {name}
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
                    {u.fullName || [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email}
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

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/management-review')}>{t('common.cancel')}</Button>
          <Button type="submit" disabled={submitting} icon={submitting ? undefined : <Save className="h-4 w-4" />}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
