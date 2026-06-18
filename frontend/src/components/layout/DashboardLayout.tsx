import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { clsx } from 'clsx';
import { useUIStore } from '@/stores/uiStore';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { Breadcrumb } from './Breadcrumb';

function useDebounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  return useCallback((...args: any[]) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }, [fn, delay]) as unknown as T;
}

export default function DashboardLayout() {
  const { sidebarCollapsed, setSidebarCollapsed, direction } = useUIStore();
  const [mobileSidebar, setMobileSidebar] = useState(false);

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

  const handleMobileToggle = useCallback(() => {
    setMobileSidebar((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950" dir={direction}>
      <Sidebar
        collapsed={sidebarCollapsed && !mobileSidebar}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobile={mobileSidebar}
        onMobileClose={() => setMobileSidebar(false)}
      />

      {mobileSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileSidebar(false)}
        />
      )}

      <div
        className={clsx(
          'transition-all duration-300',
          sidebarCollapsed
            ? direction === 'rtl' ? 'lg:mr-16' : 'lg:ml-16'
            : direction === 'rtl' ? 'lg:mr-64' : 'lg:ml-64'
        )}
      >
        <TopHeader onMenuClick={handleMobileToggle} />

        <main className="p-4 lg:p-6">
          <div className="mb-4">
            <Breadcrumb />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
