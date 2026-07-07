import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Mail, Phone, MapPin, Calendar, Building2, Briefcase, BadgeCheck,
  Camera, Loader2, Pencil, Shield, Clock, FileCheck, Search,
  TrendingUp, Award, Activity, CheckCircle, XCircle, AlertCircle,
  Upload, X,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KpiCard } from '@/components/ui/KpiCard';
import { useAuth } from '@/hooks/useAuth';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';
import api from '@/services/api';
import { clsx } from 'clsx';

const ACTIVITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  audit_completed: FileCheck,
  finding_raised: Search,
  ncr_opened: AlertCircle,
  capa_closed: CheckCircle,
  review_submitted: TrendingUp,
};

const ACTIVITY_COLORS: Record<string, string> = {
  audit_completed: 'text-ok-600 dark:text-ok-400 bg-ok-50 dark:bg-ok-900/20',
  finding_raised: 'text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20',
  ncr_opened: 'text-critical-600 dark:text-critical-400 bg-critical-50 dark:bg-critical-900/20',
  capa_closed: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20',
  review_submitted: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20',
};

export default function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ phone: '', jobTitle: '' });
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullName = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '';
  const initials = fullName
    ? fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const roleNames = user?.roles?.map((r) => r.name).join(', ') || '—';

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['profile', 'stats', user?.id],
    queryFn: () => api.get(`/users/${user?.id}/stats`).then((r) => r.data),
    enabled: !!user?.id,
  });

  const { data: activity, isLoading: activityLoading } = useQuery({
    queryKey: ['profile', 'activity', user?.id],
    queryFn: () => api.get(`/users/${user?.id}/activity?limit=5`).then((r) => r.data),
    enabled: !!user?.id,
  });

  const startEditing = useCallback(() => {
    setEditForm({ phone: user?.phone || '', jobTitle: user?.jobTitle || '' });
    setEditing(true);
  }, [user]);

  const handleSaveProfile = useCallback(async () => {
    setSaving(true);
    try {
      await updateProfile(editForm);
      toast.success(t('common.saved'));
      setEditing(false);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  }, [editForm, updateProfile, t]);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error(t('validation.invalidImage'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('validation.fileTooLarge'));
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sourceType', 'user');
      formData.append('sourceId', user?.id || '');
      formData.append('uploadedById', user?.id || '');
      const res = await api.post('/attachments/upload', formData);
      const avatarUrl = res.data?.id ? `/api/v1/attachments/${res.data.id}/download` : '';
      if (avatarUrl) {
        await updateProfile({ avatarUrl });
        toast.success(t('common.success'));
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      toast.error(err?.response?.data?.message || t('error.uploadFailed'));
    } finally {
      setUploading(false);
    }
  }, [user, updateProfile, t]);

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  return (
    <PageHeader>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <div
              className="flex flex-col items-center text-center space-y-4"
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
            >
              <div className="relative group">
                <div className={clsx(
                  'w-28 h-28 rounded-full overflow-hidden border-4 transition-colors',
                  dragOver
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-primary-100 dark:border-primary-900/30'
                )}>
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-400">
                      {initials}
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full">
                      <Loader2 className="h-8 w-8 animate-spin text-white" />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-all shadow-lg hover:shadow-primary-500/25 disabled:opacity-50"
                  title={t('common.upload')}
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>
              {dragOver && (
                <p className="text-sm text-primary-600 dark:text-primary-400 animate-pulse">
                  {t('common.dropHere')}
                </p>
              )}
              <div>
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {fullName || '—'}
                  </h2>
                  {!editing && (
                    <button onClick={startEditing} className="p-1 text-gray-400 hover:text-primary-600 transition-colors">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              <p className="text-sm text-gray-500">{user?.jobTitle || '—'}</p>
            </div>
              <div className="flex flex-wrap justify-center gap-2">
                {user?.roles?.map((role) => (
                  <Badge key={role.id} variant="info" className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    {role.name}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          {editing ? (
            <Card title={t('profile.editProfile')}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('settings.phone')}
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('common.jobTitle')}
                  </label>
                  <input
                    type="text"
                    value={editForm.jobTitle}
                    onChange={(e) => setEditForm((p) => ({ ...p, jobTitle: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveProfile} loading={saving} size="sm">
                    {t('common.save')}
                  </Button>
                  <Button variant="ghost" onClick={() => setEditing(false)} size="sm">
                    {t('common.cancel')}
                  </Button>
                </div>
              </div>
            </Card>
          ) : null}

            <Card title={t('profile.quickStats')}>
            {statsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : stats ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <FileCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{stats.auditCount || 0}</p>
                    <p className="text-xs text-blue-500">{t('nav.audits')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-warning-50 dark:bg-warning-900/20">
                  <Search className="h-5 w-5 text-warning-600 dark:text-warning-400" />
                  <div>
                    <p className="text-lg font-bold text-warning-600 dark:text-warning-400">{stats.findingCount || 0}</p>
                    <p className="text-xs text-warning-500">{t('nav.findings')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-ok-50 dark:bg-ok-900/20">
                  <Award className="h-5 w-5 text-ok-600 dark:text-ok-400" />
                  <div>
                    <p className="text-lg font-bold text-ok-600 dark:text-ok-400">{stats.closedRate || 0}%</p>
                    <p className="text-xs text-ok-500">{t('dashboard.kpis.closureRate')}</p>
                  </div>
                </div>
              </div>
            ) : null}
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card title={t('common.overview')}>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.email')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100 font-medium">{user?.email || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('settings.phone')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('auditor.department')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.department?.name || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('user.site')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.site?.name || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <Briefcase className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.position')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{user?.jobTitle || '—'}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <BadgeCheck className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.role')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">{roleNames}</span>
              </div>
              <div className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 rounded-lg px-3 -mx-3 transition-colors">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.createdAt')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                </span>
              </div>
            </div>
          </Card>

          <Card title={t('dashboard.recentActivity')}>
            {activityLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton variant="circular" className="h-10 w-10" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity?.length > 0 ? (
              <div className="space-y-1">
                {activity.map((item: { id: string; type: string; description: string; createdAt: string; targetId?: string; targetType?: string }) => {
                  const Icon = ACTIVITY_ICONS[item.type] || Activity;
                  const colorClass = ACTIVITY_COLORS[item.type] || 'text-gray-400 bg-gray-50 dark:bg-gray-800';
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer"
                      onClick={() => {
                        if (item.targetId && item.targetType) {
                          navigate(`/${item.targetType}s/${item.targetId}`);
                        }
                      }}
                    >
                      <div className={clsx('shrink-0 w-10 h-10 rounded-lg flex items-center justify-center', colorClass)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                          {item.description}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(item.createdAt).toLocaleDateString(undefined, {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center py-12 text-gray-400">
                <Activity className="h-10 w-10 mb-2" />
                <p className="text-sm">{t('dashboard.noRecentActivity')}</p>
              </div>
            )}
          </Card>

          <Card title={t('profile.accountInfo')}>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              <div className="flex items-center gap-3 py-3 rounded-lg px-3 -mx-3 transition-colors">
                <BadgeCheck className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.status')}</span>
                {user?.isActive ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> {t('common.active')}
                  </Badge>
                ) : (
                  <Badge variant="danger" className="flex items-center gap-1">
                    <XCircle className="h-3 w-3" /> {t('common.inactive')}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 py-3 rounded-lg px-3 -mx-3 transition-colors">
                <Clock className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-500 w-24">{t('common.lastLogin')}</span>
                <span className="text-sm text-gray-900 dark:text-gray-100">
                  {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : '—'}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </PageHeader>
  );
}