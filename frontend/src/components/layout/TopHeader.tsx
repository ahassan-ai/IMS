import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Bell, Moon, Sun, Globe, User, LogOut, Settings, Menu,
  ChevronDown, Brain, CheckCheck, ExternalLink, BellRing,
  AlertCircle, ShieldCheck, Clock,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/stores/uiStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { SearchBar } from '@/features/search/components/SearchBar';

interface TopHeaderProps {
  onMenuClick: () => void;
}

const NOTIFICATION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  info: Bell,
  warning: AlertCircle,
  error: AlertCircle,
  success: ShieldCheck,
};

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme, direction } = useUIStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationStore();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const switchLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setShowLangMenu(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNotificationClick = (notification: { id: string; isRead?: boolean; resourceType?: string; resourceId?: string }) => {
    if (!notification.isRead) markAsRead(notification.id);
    if (notification.resourceType && notification.resourceId) {
      navigate(`/${notification.resourceType}s/${notification.resourceId}`);
    }
    setShowNotifications(false);
  };

  const getTimeAgo = (dateStr: string) => {
    const now = Date.now();
    const diff = now - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return t('common.justNow');
    if (mins < 60) return t('common.minutesAgo', { count: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('common.hoursAgo', { count: hours });
    const days = Math.floor(hours / 24);
    if (days < 7) return t('common.daysAgo', { count: days });
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b dark:bg-gray-900/95 dark:border-gray-800 no-print">
      <div className="flex items-center justify-between h-full px-4 lg:px-6 gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden md:flex">
            <SearchBar />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => navigate('/ai-assistant')}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
            title={t('nav.aiAssistant')}
          >
            <Brain className="h-5 w-5" />
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {t('nav.aiAssistant')}
            </span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative group"
            title={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          <div className="relative" ref={langRef}>
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1 p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Language"
            >
              <Globe className="h-5 w-5" />
              <span className="text-sm font-medium hidden sm:inline">
                {i18n.language === 'ar' ? 'AR' : 'EN'}
              </span>
            </button>
            {showLangMenu && (
              <div className={clsx('absolute mt-2 w-32 bg-white rounded-lg shadow-lg border dark:bg-gray-900 dark:border-gray-800 py-1 z-50 animate-fade-in', direction === 'rtl' ? 'left-0' : 'right-0')}>
                <button
                  onClick={() => switchLanguage('en')}
                  className={clsx(
                    'w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                    direction === 'rtl' ? 'text-right' : 'text-left',
                    i18n.language === 'en'
                      ? 'text-primary-600 font-medium'
                      : 'text-gray-700 dark:text-gray-300'
                  )}
                >
                  {t('common.english')}
                </button>
                <button
                  onClick={() => switchLanguage('ar')}
                  className={clsx(
                    'w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                    direction === 'rtl' ? 'text-right' : 'text-left',
                    i18n.language === 'ar'
                      ? 'text-primary-600 font-medium'
                      : 'text-gray-700 dark:text-gray-300'
                  )}
                >
                  {t('common.arabic')}
                </button>
              </div>
            )}
          </div>

          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Notifications"
            >
              {unreadCount > 0 ? (
                <BellRing className="h-5 w-5 animate-pulse-soft text-primary-600 dark:text-primary-400" />
              ) : (
                <Bell className="h-5 w-5" />
              )}
              {unreadCount > 0 && (
                <span className={clsx(
                  'absolute -top-0.5 flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-critical-500 rounded-full',
                  direction === 'rtl' ? '-left-0.5' : '-right-0.5',
                  'animate-scale-in'
                )}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className={clsx(
                'absolute mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border dark:bg-gray-900 dark:border-gray-800 z-50 animate-fade-in',
                direction === 'rtl' ? 'left-0' : 'right-0'
              )}>
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-800">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {t('common.notifications')}
                    </p>
                    {unreadCount > 0 && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {unreadCount} {t('common.unread')}
                      </p>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => markAllAsRead()}
                      className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 transition-colors"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      {t('common.markAllRead')}
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 10).map((notif) => {
                      const Icon = NOTIFICATION_ICONS[notif.type] || Bell;
                      return (
                        <button
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className={clsx(
                            'w-full flex items-start gap-3 p-4 text-left transition-colors border-b border-gray-50 dark:border-gray-800/50 last:border-0',
                            notif.isRead
                              ? 'hover:bg-gray-50 dark:hover:bg-gray-800/30'
                              : 'bg-primary-50/50 dark:bg-primary-900/10 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                          )}
                        >
                          <div className={clsx(
                            'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center',
                            notif.isRead
                              ? 'bg-gray-100 dark:bg-gray-800'
                              : 'bg-primary-100 dark:bg-primary-900/30'
                          )}>
                            <Icon className={clsx(
                              'h-4 w-4',
                              notif.isRead ? 'text-gray-400' : 'text-primary-600 dark:text-primary-400'
                            )} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={clsx(
                              'text-sm truncate',
                              notif.isRead
                                ? 'text-gray-600 dark:text-gray-400'
                                : 'text-gray-900 dark:text-gray-100 font-medium'
                            )}>
                              {notif.title}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <Clock className="h-3 w-3 text-gray-400" />
                              <span className="text-[10px] text-gray-400">
                                {getTimeAgo(notif.createdAt)}
                              </span>
                              {notif.resourceId && (
                                <ExternalLink className="h-3 w-3 text-gray-400 ltr:ml-auto rtl:mr-auto" />
                              )}
                            </div>
                          </div>
                          {!notif.isRead && (
                            <span className="shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-2" />
                          )}
                        </button>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center py-12 text-gray-400">
                      <Bell className="h-10 w-10 mb-3" />
                      <p className="text-sm font-medium">{t('common.noNotifications')}</p>
                      <p className="text-xs mt-1">{t('common.noNotificationsDesc')}</p>
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="p-3 border-t dark:border-gray-800">
                    <button
                      onClick={() => { navigate('/settings'); setShowNotifications(false); }}
                      className="w-full text-center text-xs text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {t('common.viewAll')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="User menu"
            >
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                )}
              </div>
              <div className={clsx('hidden md:block', direction === 'rtl' ? 'text-right' : 'text-left')}>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 leading-tight">
                  {user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User'}
                </p>
                <p className="text-xs text-gray-500 leading-tight">{user?.email}</p>
              </div>
              <ChevronDown className={clsx('hidden md:block h-4 w-4 transition-transform duration-200', showUserMenu && 'rotate-180', showUserMenu ? 'text-primary-600' : 'text-gray-400')} />
            </button>
            {showUserMenu && (
              <div className={clsx('absolute mt-2 w-56 bg-white rounded-xl shadow-xl border dark:bg-gray-900 dark:border-gray-800 py-1 z-50 animate-fade-in', direction === 'rtl' ? 'left-0' : 'right-0')}>
                <div className="px-4 py-3 border-b dark:border-gray-800">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {user?.fullName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
                </div>
                <button
                  onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                  className={clsx('w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors', direction === 'rtl' ? 'text-right' : 'text-left')}
                >
                  <User className="h-4 w-4" />
                  {t('nav.profile')}
                </button>
                <button
                  onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                  className={clsx('w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors', direction === 'rtl' ? 'text-right' : 'text-left')}
                >
                  <Settings className="h-4 w-4" />
                  {t('nav.settings')}
                </button>
                <div className="border-t dark:border-gray-800 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className={clsx('w-full px-4 py-2.5 text-sm text-critical-600 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 transition-colors', direction === 'rtl' ? 'text-right' : 'text-left')}
                  >
                    <LogOut className="h-4 w-4" />
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}