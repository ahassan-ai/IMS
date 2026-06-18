import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  Bell,
  Moon,
  Sun,
  Globe,
  User,
  LogOut,
  Settings,
  Menu,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/stores/uiStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { SearchBar } from '@/features/search/components/SearchBar';

interface TopHeaderProps {
  onMenuClick: () => void;
}

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme, direction } = useUIStore();
  const { unreadCount } = useNotificationStore();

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

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b dark:bg-gray-900 dark:border-gray-800 no-print">
      <div className="flex items-center justify-between h-full px-4 lg:px-6 gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden md:flex">
            <SearchBar />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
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
            >
              <Globe className="h-5 w-5" />
              <span className="text-sm font-medium hidden sm:inline">
                {i18n.language === 'ar' ? 'AR' : 'EN'}
              </span>
            </button>
            {showLangMenu && (
              <div className={clsx('absolute mt-2 w-32 bg-white rounded-lg shadow-lg border dark:bg-gray-900 dark:border-gray-800 py-1 z-50', direction === 'rtl' ? 'left-0' : 'right-0')}>
                <button
                  onClick={() => switchLanguage('en')}
                  className={clsx(
                    'w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800',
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
                    'w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800',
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
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className={clsx('absolute -top-0.5 flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-critical-500 rounded-full', direction === 'rtl' ? '-left-0.5' : '-right-0.5')}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className={clsx('absolute mt-2 w-80 bg-white rounded-lg shadow-lg border dark:bg-gray-900 dark:border-gray-800 z-50', direction === 'rtl' ? 'left-0' : 'right-0')}>
                <div className="p-3 border-b dark:border-gray-800">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {t('common.notifications')}
                  </p>
                </div>
                <div className="py-2 max-h-64 overflow-y-auto">
                  <p className="px-4 py-8 text-center text-sm text-gray-500">
                    {t('common.noNotifications')}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <User className="h-4 w-4 text-primary-600 dark:text-primary-400" />
              </div>
              <div className={clsx('hidden md:block', direction === 'rtl' ? 'text-right' : 'text-left')}>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User'}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <ChevronDown className={clsx('hidden md:block h-4 w-4 transition-transform duration-200', showUserMenu && 'rotate-180', showUserMenu ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400')} />
            </button>
            {showUserMenu && (
              <div className={clsx('absolute mt-2 w-56 bg-white rounded-lg shadow-lg border dark:bg-gray-900 dark:border-gray-800 py-1 z-50', direction === 'rtl' ? 'left-0' : 'right-0')}>
                <div className="px-4 py-3 border-b dark:border-gray-800">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {user?.fullName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <button
                  onClick={() => navigate('/profile')}
                  className={clsx('w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 flex items-center gap-2', direction === 'rtl' ? 'text-right' : 'text-left')}
                >
                  <User className="h-4 w-4" />
                  {t('nav.profile')}
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className={clsx('w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 flex items-center gap-2', direction === 'rtl' ? 'text-right' : 'text-left')}
                >
                  <Settings className="h-4 w-4" />
                  {t('nav.settings')}
                </button>
                <div className="border-t dark:border-gray-800 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className={clsx('w-full px-4 py-2 text-sm text-critical-600 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2', direction === 'rtl' ? 'text-right' : 'text-left')}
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
