import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { clsx } from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { useUIStore } from '@/stores/uiStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { notificationService } from '@/services/notification.service';
import { Sidebar } from './Sidebar';
import OfflineIndicator from '@/components/ui/OfflineIndicator';
import { TopHeader } from './TopHeader';
import { Breadcrumb } from './Breadcrumb';

function useDebounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return useCallback((...args: unknown[]) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }, [fn, delay]) as unknown as T;
}

export default function DashboardLayout() {
  const { sidebarCollapsed, setSidebarCollapsed, direction } = useUIStore();
  const { setNotifications, setUnreadCount } = useNotificationStore();
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await notificationService.getAll({ limit: '20' });
      setNotifications(res.data || []);
      return res;
    },
    refetchInterval: 30_000,
  });

  useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: async () => {
      try {
        const count = await notificationService.getUnreadCount();
        setUnreadCount(count);
      } catch {
        const res = await notificationService.getAll({ isRead: 'false', limit: '1' });
        setUnreadCount(res.meta?.total || 0);
      }
      return null;
    },
    refetchInterval: 30_000,
  });

  const debouncedResize = useDebounce(() => {
    if (window.innerWidth < 1024) {
      setSidebarCollapsed(true);
    }
  }, 200);

  useEffect(() => {
    debouncedResize();
    window.addEventListener('resize', debouncedResize);
    return () => window.removeEventListener('resize', debouncedResize);
  }, [debouncedResize]);

  useEffect(() => {
    if (mobileSidebar) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileSidebar]);

  const handleMobileToggle = useCallback(() => {
    setMobileSidebar((prev) => !prev);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = e.changedTouches[0].clientX - touchStart;
    const threshold = 80;
    if (direction === 'rtl') {
      if (diff > threshold) setMobileSidebar(false);
    } else {
      if (diff < -threshold) setMobileSidebar(false);
    }
    setTouchStart(null);
  }, [touchStart, direction]);

  return (
    <div
      className="min-h-screen bg-gray-50 dark:bg-gray-950"
      dir={direction}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Sidebar
        collapsed={sidebarCollapsed && !mobileSidebar}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobile={mobileSidebar}
        onMobileClose={() => setMobileSidebar(false)}
      />

      {mobileSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-fade-in"
          onClick={() => setMobileSidebar(false)}
          aria-hidden="true"
        />
      )}

      <div
        ref={mainRef}
        className={clsx(
          'transition-all duration-300 ease-out',
          sidebarCollapsed
            ? direction === 'rtl' ? 'lg:mr-16' : 'lg:ml-16'
            : direction === 'rtl' ? 'lg:mr-64' : 'lg:ml-64'
        )}
      >
        <TopHeader onMenuClick={handleMobileToggle} />

        <main className="p-3 sm:p-4 lg:p-6 min-h-[calc(100vh-4rem)]">
          <div className="mb-4">
            <Breadcrumb />
          </div>
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
      <OfflineIndicator />
    </div>
  );
}