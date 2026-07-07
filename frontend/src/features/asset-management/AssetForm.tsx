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
import { assetManagementService } from '@/services/asset-management.service';
import { departmentService } from '@/services/department.service';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  nameAr: z.string().optional(),
  model: z.string().optional(),
  serialNumber: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  departmentId: z.string().optional(),
  manufacturer: z.string().optional(),
  purchaseDate: z.string().optional(),
  warrantyExpiry: z.string().optional(),
  calibrationFrequencyDays: z.string().optional(),
});

const categoryOptions = [
  { value: 'Measurement', label: 'Measurement' },
  { value: 'Testing', label: 'Testing' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'IT', label: 'IT' },
  { value: 'Safety', label: 'Safety' },
  { value: 'Office', label: 'Office' },
];

export default function AssetForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: asset } = useQuery({
    queryKey: ['asset', id],
    queryFn: () => assetManagementService.getAssetById(id!),
    enabled: !!id,
  });

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (asset) {
      reset({
        name: asset.name,
        nameAr: asset.nameAr || '',
        model: asset.model || '',
        serialNumber: asset.serialNumber || '',
        category: asset.category || '',
        location: asset.location || '',
        departmentId: asset.departmentId || '',
        manufacturer: asset.manufacturer || '',
        purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
        warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.split('T')[0] : '',
        calibrationFrequencyDays: asset.calibrationFrequencyDays ? String(asset.calibrationFrequencyDays) : '',
      });
    }
  }, [asset, reset]);

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      id ? assetManagementService.updateAsset(id, data) : assetManagementService.createAsset(data),
    onSuccess: () => {
      toast.success(t('common.success'));
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      navigate('/asset-management');
    },
    onError: () => toast.error(t('common.error')),
  });

  const onSubmit = (data: Record<string, unknown>) => {
    mutation.mutate(data);
  };

  const deptList = (Array.isArray(departments) ? departments : []) as { id: string; name: string }[];
  const departmentOptions = deptList.map((d) => ({ value: d.id, label: d.name }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/asset-management')} icon={<ArrowLeft className="h-4 w-4" />} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {id ? t('asset.editAsset') : t('asset.newAsset')}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{t('asset.formSubtitle')}</p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField name="name" register={register} errors={errors} label={t('asset.name')} required />
            <FormField name="nameAr" register={register} errors={errors} label={t('asset.nameAr')} />
            <FormField name="model" register={register} errors={errors} label={t('asset.model')} />
            <FormField name="serialNumber" register={register} errors={errors} label={t('asset.serialNumber')} />
            <FormField name="category" register={register} errors={errors} label={t('asset.category')} type="select" options={categoryOptions} />
            <FormField name="location" register={register} errors={errors} label={t('asset.location')} />
            <FormField name="departmentId" register={register} errors={errors} label={t('asset.department')} type="select" options={departmentOptions} />
            <FormField name="manufacturer" register={register} errors={errors} label={t('asset.manufacturer')} />
            <FormField name="purchaseDate" register={register} errors={errors} label={t('asset.purchaseDate')} htmlType="date" />
            <FormField name="warrantyExpiry" register={register} errors={errors} label={t('asset.warrantyExpiry')} htmlType="date" />
            <FormField name="calibrationFrequencyDays" register={register} errors={errors} label={t('asset.calibrationFrequencyDays')} htmlType="number" />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-6">
          <Button type="submit" icon={<Save className="h-4 w-4" />} disabled={mutation.isPending}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" className="text-gray-500" onClick={() => navigate('/asset-management')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  );
}
