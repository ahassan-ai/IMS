import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/form/FormField';
import { supplierService } from '@/services/supplier.service';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  nameAr: z.string().optional(),
  contactPerson: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  category: z.string().optional(),
});

const categoryOptions = [
  { value: 'Raw Materials', label: 'Raw Materials' },
  { value: 'Services', label: 'Services' },
  { value: 'Equipment', label: 'Equipment' },
  { value: 'IT', label: 'IT' },
  { value: 'Consulting', label: 'Consulting' },
];

export default function SupplierForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: supplier } = useQuery({
    queryKey: ['supplier', id],
    queryFn: () => supplierService.getById(id!),
    enabled: !!id,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name,
        nameAr: supplier.nameAr || '',
        contactPerson: supplier.contactPerson || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        category: supplier.category || '',
      });
    }
  }, [supplier, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? supplierService.update(id, data) : supplierService.create(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      navigate('/suppliers');
    },
    onError: () => toast.error(t('common.error')),
  });

  const onSubmit = (data: Record<string, unknown>) => {
    mutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/suppliers')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('supplier.editSupplier') : t('supplier.newSupplier')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('supplier.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="name" register={register} errors={errors} label={t('supplier.name')} required />
            <FormField name="nameAr" register={register} errors={errors} label={t('supplier.nameAr')} />
            <FormField name="contactPerson" register={register} errors={errors} label={t('supplier.contactPerson')} />
            <FormField name="email" register={register} errors={errors} label={t('supplier.email')} />
            <FormField name="phone" register={register} errors={errors} label={t('supplier.phone')} />
            <FormField name="category" register={register} errors={errors} label={t('supplier.category')} type="select" options={categoryOptions} />
            <div className="md:col-span-2">
              <FormField name="address" register={register} errors={errors} label={t('supplier.address')} type="textarea" rows={3} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/suppliers')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
