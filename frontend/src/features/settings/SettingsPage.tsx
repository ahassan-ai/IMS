import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { User, Palette, Shield, Bell, Settings as SettingsIcon, Mail, ArrowLeft, Camera, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/auth.service';
import { systemSettingsService, type SystemSettingsData, type SmtpSettingsData } from '@/services/system-settings.service';
import api from '@/services/api';

const SETTINGS_KEY = 'ims-settings';

interface UserSettings {
  language: string;
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
  smsNotifications: boolean;
  whatsAppNotifications: boolean;
  timezone: string;
  dateFormat: string;
}

const defaultSettings: UserSettings = {
  language: 'en',
  theme: 'system',
  emailNotifications: true,
  smsNotifications: true,
  whatsAppNotifications: true,
  timezone: 'UTC',
  dateFormat: 'YYYY-MM-DD',
};

function loadSettings(): UserSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) return { ...defaultSettings, ...JSON.parse(stored) };
  } catch (err) {
    console.warn('Failed to load settings from localStorage:', err);
  }
  return defaultSettings;
}

function applyTheme(theme: UserSettings['theme']) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
  } else {
    root.classList.toggle('dark', window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', jobTitle: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingSystem, setSavingSystem] = useState(false);
  const [savingNotifs, setSavingNotifs] = useState(false);
  const [notifForm, setNotifForm] = useState({
    emailNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    auditReminders: true,
    ncrAlerts: true,
    capaUpdates: true,
    documentApprovals: true,
  });
  const [systemForm, setSystemForm] = useState({
    data_retention_days: 365,
    audit_log_retention_days: 730,
    session_timeout_minutes: 60,
    max_login_attempts: 5,
  });
  const [smtpForm, setSmtpForm] = useState({
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_pass: '',
    smtp_from: 'noreply@ims-system.com',
  });
  const [savingSmtp, setSavingSmtp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data: systemSettings } = useQuery({
    queryKey: ['system-settings'],
    queryFn: () => systemSettingsService.getAll(),
  });

  const { data: smtpSettings } = useQuery({
    queryKey: ['smtp-settings'],
    queryFn: () => systemSettingsService.getSmtp(),
  });

  useEffect(() => {
    if (systemSettings) {
      setSystemForm({
        data_retention_days: systemSettings.data_retention_days,
        audit_log_retention_days: systemSettings.audit_log_retention_days,
        session_timeout_minutes: systemSettings.session_timeout_minutes,
        max_login_attempts: systemSettings.max_login_attempts,
      });
    }
  }, [systemSettings]);

  useEffect(() => {
    if (smtpSettings) {
      setSmtpForm({
        smtp_host: smtpSettings.smtp_host || '',
        smtp_port: smtpSettings.smtp_port || '587',
        smtp_user: smtpSettings.smtp_user || '',
        smtp_pass: smtpSettings.smtp_pass || '',
        smtp_from: smtpSettings.smtp_from || 'noreply@ims-system.com',
      });
    }
  }, [smtpSettings]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        jobTitle: user.jobTitle || '',
        phone: user.phone || '',
      });
      setNotifForm({
        emailNotifications: user.emailNotifications ?? true,
        smsNotifications: user.smsNotifications ?? true,
        whatsappNotifications: user.whatsappNotifications ?? true,
        auditReminders: user.auditReminders ?? true,
        ncrAlerts: user.ncrAlerts ?? true,
        capaUpdates: user.capaUpdates ?? true,
        documentApprovals: user.documentApprovals ?? true,
      });
    }
  }, [user]);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  const updateSetting = useCallback(<K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveSettings = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    if (settings.language !== i18n.language) {
      i18n.changeLanguage(settings.language);
    }
    applyTheme(settings.theme);
    toast.success(t('settings.settingsSaved'));
  };

  const handleSaveSystem = async () => {
    setSavingSystem(true);
    try {
      await systemSettingsService.update(systemForm);
      queryClient.invalidateQueries({ queryKey: ['system-settings'] });
      toast.success(t('settings.settingsSaved'));
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSavingSystem(false);
    }
  };

  const handleSaveSmtp = async () => {
    setSavingSmtp(true);
    try {
      await systemSettingsService.updateSmtp({
        smtp_host: smtpForm.smtp_host,
        smtp_port: smtpForm.smtp_port,
        smtp_user: smtpForm.smtp_user,
        smtp_pass: smtpForm.smtp_pass,
        smtp_from: smtpForm.smtp_from,
      });
      queryClient.invalidateQueries({ queryKey: ['smtp-settings'] });
      toast.success(t('settings.settingsSaved'));
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSavingSmtp(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSavingNotifs(true);
    try {
      const updated = await authService.updateProfile(notifForm as unknown as Partial<{ id?: string; firstName?: string; lastName?: string; email?: string; avatarUrl?: string }>);
      if (updated) setUser({ ...user, ...updated } as import('@/types').User);
      toast.success(t('settings.settingsSaved'));
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSavingNotifs(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await authService.updateProfile(profileForm);
      const profile = await authService.getProfile();
      setUser(profile);
      toast.success(t('settings.profileUpdated'));
    } catch {
      toast.error(t('error.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.current) {
      toast.error(t('settings.currentPasswordRequired'));
      return;
    }
    if (passwordForm.newPass !== passwordForm.confirm) {
      toast.error(t('settings.passwordsDoNotMatch'));
      return;
    }
    if (passwordForm.newPass.length < 8) {
      toast.error(t('validation.minLength'));
      return;
    }
    try {
      await authService.updateProfile({ password: passwordForm.newPass });
      toast.success(t('settings.passwordChanged'));
      setPasswordForm({ current: '', newPass: '', confirm: '' });
    } catch {
      toast.error(t('error.saveFailed'));
    }
  };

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

      const res = await api.post<{ id: string }>('/attachments/upload', formData);

      const avatarUrl = res.data?.id ? `/api/v1/attachments/${res.data.id}/download` : '';
      if (avatarUrl) {
        await authService.updateProfile({ avatarUrl });
        const profile = await authService.getProfile();
        setUser(profile);
        toast.success(t('common.success'));
      }
    } catch {
      toast.error(t('error.uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  const fullNameStr = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '';
  const initials = fullNameStr
    ? fullNameStr.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const tabs = [
    {
      id: 'profile',
      label: t('settings.profile'),
      icon: <User className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={fullNameStr} className="w-16 h-16 rounded-full object-cover border-2 border-primary-100" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {initials}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
                </button>
                <input ref={fileInputRef} id="avatarUpload" name="avatarUpload" type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {fullNameStr || '—'}
                </p>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('user.firstName')}</label>
                <input id="firstName" name="firstName" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={profileForm.firstName} onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('user.lastName')}</label>
                <input id="lastName" name="lastName" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={profileForm.lastName} onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))} />
              </div>
            </div>
            <div>
              <label htmlFor="jobTitle" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('user.jobTitle')}</label>
              <input id="jobTitle" name="jobTitle" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={profileForm.jobTitle} onChange={(e) => setProfileForm((p) => ({ ...p, jobTitle: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.phone')}</label>
              <input id="phone" name="phone" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('common.email')}</label>
              <input id="email" name="email" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" defaultValue={user?.email || ''} readOnly />
            </div>
            <Button variant="primary" onClick={handleSaveProfile} loading={saving}>{t('settings.saveSettings')}</Button>
          </div>
        </Card>
      ),
    },
    {
      id: 'security',
      label: t('settings.security'),
      icon: <Shield className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            <div>
              <label htmlFor="currentPassword" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.currentPassword')}</label>
              <input id="currentPassword" name="currentPassword" type="password" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={passwordForm.current} onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.newPassword')}</label>
              <input id="newPassword" name="newPassword" type="password" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={passwordForm.newPass} onChange={(e) => setPasswordForm((p) => ({ ...p, newPass: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.confirmPassword')}</label>
              <input id="confirmPassword" name="confirmPassword" type="password" className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm" value={passwordForm.confirm} onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))} />
            </div>
            <Button variant="primary" onClick={handleChangePassword}>{t('settings.changePassword')}</Button>
          </div>
        </Card>
      ),
    },
    {
      id: 'preferences',
      label: t('settings.preferences'),
      icon: <Palette className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            <div>
              <label htmlFor="language" className="block text-xs font-semibold uppercase text-gray-500 mb-2">{t('settings.language')}</label>
              <select
                id="language"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={settings.language}
                onChange={(e) => updateSetting('language', e.target.value)}
              >
                <option value="en">{t('common.english')}</option>
                <option value="ar">{t('common.arabic')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-2">{t('settings.theme')}</label>
              <div className="flex gap-3">
                {(['light', 'dark', 'system'] as const).map((mode) => (
                  <label key={mode} className="flex items-center gap-2 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 dark:has-[:checked]:bg-primary-900/20">
                    <input
                      type="radio"
                      name="theme"
                      className="accent-primary-500"
                      checked={settings.theme === mode}
                      onChange={() => updateSetting('theme', mode)}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t('settings.' + (mode === 'system' ? 'systemTheme' : mode))}</span>
                  </label>
                ))}
              </div>
            </div>
            <Button variant="primary" onClick={handleSaveSettings}>{t('settings.saveSettings')}</Button>
          </div>
        </Card>
      ),
    },
    {
      id: 'notifications',
      label: t('settings.notifications'),
      icon: <Bell className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            {[
              { key: 'emailNotifications' as const, desc: t('settings.emailNotifications') },
              { key: 'whatsappNotifications' as const, desc: 'WhatsApp' },
              { key: 'smsNotifications' as const, desc: t('settings.smsNotifications') },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.desc}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={notifForm[item.key]}
                    onChange={(e) => setNotifForm((p) => ({ ...p, [item.key]: e.target.checked }))}
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-500" />
                </label>
              </div>
            ))}
            <p className="text-xs font-semibold uppercase text-gray-500 mt-4 mb-2">Events</p>
            {[
              { key: 'auditReminders' as const, desc: t('settings.auditReminders') },
              { key: 'ncrAlerts' as const, desc: t('settings.ncrAlerts') },
              { key: 'capaUpdates' as const, desc: t('settings.capaUpdates') },
              { key: 'documentApprovals' as const, desc: t('settings.documentApprovals') },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.desc}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={notifForm[item.key]}
                    onChange={(e) => setNotifForm((p) => ({ ...p, [item.key]: e.target.checked }))}
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-500" />
                </label>
              </div>
            ))}
            <Button variant="primary" onClick={handleSaveNotifications} loading={savingNotifs}>{t('settings.saveSettings')}</Button>
          </div>
        </Card>
      ),
    },
    {
      id: 'email',
      label: 'SMTP',
      icon: <Mail className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            <div>
              <label htmlFor="smtpHost" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.smtpHost')}</label>
              <input
                id="smtpHost"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={smtpForm.smtp_host}
                onChange={(e) => setSmtpForm((p) => ({ ...p, smtp_host: e.target.value }))}
                placeholder="smtp.example.com"
              />
            </div>
            <div>
              <label htmlFor="smtpPort" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.smtpPort')}</label>
              <input
                id="smtpPort"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={smtpForm.smtp_port}
                onChange={(e) => setSmtpForm((p) => ({ ...p, smtp_port: e.target.value }))}
                placeholder="587"
              />
            </div>
            <div>
              <label htmlFor="smtpUser" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.smtpUser')}</label>
              <input
                id="smtpUser"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={smtpForm.smtp_user}
                onChange={(e) => setSmtpForm((p) => ({ ...p, smtp_user: e.target.value }))}
                placeholder="user@example.com"
              />
            </div>
            <div>
              <label htmlFor="smtpPass" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.smtpPass')}</label>
              <input
                id="smtpPass"
                type="password"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={smtpForm.smtp_pass}
                onChange={(e) => setSmtpForm((p) => ({ ...p, smtp_pass: e.target.value }))}
                placeholder="••••••••"
              />
            </div>
            <div>
              <label htmlFor="smtpFrom" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.smtpFrom')}</label>
              <input
                id="smtpFrom"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={smtpForm.smtp_from}
                onChange={(e) => setSmtpForm((p) => ({ ...p, smtp_from: e.target.value }))}
                placeholder="noreply@ims-system.com"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="primary" onClick={handleSaveSmtp} loading={savingSmtp}>{t('settings.saveSettings')}</Button>
              <Button variant="secondary" onClick={async () => {
                try {
                  const res = await api.post<{ message: string }>('/mail/test', {
                    to: smtpForm.smtp_from,
                    subject: 'IMS Platform - Test Email',
                    message: '<h1>Test Email</h1><p>SMTP is working correctly.</p>',
                  });
                  toast.success(res.data?.message || 'Test email sent');
                } catch {
                  toast.error(t('error.saveFailed'));
                }
              }}>{t('settings.testEmail')}</Button>
            </div>
          </div>
        </Card>
      ),
    },
    {
      id: 'system',
      label: t('settings.system'),
      icon: <SettingsIcon className="h-4 w-4" />,
      content: (
        <Card>
          <div className="space-y-4 max-w-lg">
            <div>
              <label htmlFor="dataRetention" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.dataRetention')}</label>
              <input
                id="dataRetention"
                type="number"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={systemForm.data_retention_days}
                onChange={(e) => setSystemForm((p) => ({ ...p, data_retention_days: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label htmlFor="auditLogRetention" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.auditLogRetention')}</label>
              <input
                id="auditLogRetention"
                type="number"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={systemForm.audit_log_retention_days}
                onChange={(e) => setSystemForm((p) => ({ ...p, audit_log_retention_days: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label htmlFor="sessionTimeout" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.sessionTimeout')}</label>
              <input
                id="sessionTimeout"
                type="number"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={systemForm.session_timeout_minutes}
                onChange={(e) => setSystemForm((p) => ({ ...p, session_timeout_minutes: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label htmlFor="maxLoginAttempts" className="block text-xs font-semibold uppercase text-gray-500 mb-1">{t('settings.maxLoginAttempts')}</label>
              <input
                id="maxLoginAttempts"
                type="number"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent text-gray-900 dark:text-gray-100 text-sm"
                value={systemForm.max_login_attempts}
                onChange={(e) => setSystemForm((p) => ({ ...p, max_login_attempts: Number(e.target.value) }))}
              />
            </div>
            <Button variant="primary" onClick={handleSaveSystem} loading={savingSystem}>{t('settings.saveSettings')}</Button>
          </div>
        </Card>
      ),
    },
  ];

  return (
    <PageHeader
      actions={
        <Button variant="ghost" onClick={() => navigate(-1)} icon={<ArrowLeft className="h-4 w-4" />}>{t('common.back')}</Button>
      }
    >
      <Tabs tabs={tabs} defaultTab="profile" />
    </PageHeader>
  );
}
