import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Calendar, Building2, Briefcase, BadgeCheck, Camera, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import api from '@/services/api';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullName = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '';
  const initials = fullName
    ? fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const roleNames = user?.roles?.map((r) => r.name).join(', ') || '—';

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(t('validation.invalidImage'));
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sourceType', 'user');
      formData.append('sourceId', user?.id || '');
      formData.append('uploadedById', user?.id || '');

      const res = await api.post('/attachments/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const avatarUrl = res.data?.id ? `/api/v1/attachments/${res.data.id}/download` : '';
      if (avatarUrl) {
        await updateProfile({ avatarUrl });
        toast.success(t('common.success'));
      }
    } catch (e: any) {
      toast.error(e?.response?.data?.message || t('error.uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('nav.profile')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={fullName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-primary-100 dark:border-primary-900/30"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-400">
                  {initials}
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50"
                title={t('common.upload')}
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {fullName || '—'}
              </h2>
              <p className="text-sm text-gray-500">{user?.jobTitle || '—'}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {user?.roles?.map((role) => (
                <Badge key={role.id} variant="info">{role.name}</Badge>
              ))}
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card title={t('common.overview')}>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              <div className="flex items-center gap-3 py-3">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.email')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.email || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('settings.phone')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('auditor.department')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.department?.name || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('user.site')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.site?.name || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Briefcase className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.position')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.jobTitle || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <BadgeCheck className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.role')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{roleNames}</span>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.createdAt')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                </span>
              </div>
            </div>
          </Card>

          <Card title={t('common.account')}>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              <div className="flex items-center gap-3 py-3">
                <BadgeCheck className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.status')}</span>
                {user?.isActive ? (
                  <Badge variant="success">{t('common.active')}</Badge>
                ) : (
                  <Badge variant="danger">{t('common.inactive')}</Badge>
                )}
              </div>
              <div className="flex items-center gap-3 py-3">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.lastLogin')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">
                  {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : '—'}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
