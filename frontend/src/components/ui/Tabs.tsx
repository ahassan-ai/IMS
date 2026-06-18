import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';

interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
  content: ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  variant?: 'underline' | 'pills' | 'boxed';
  className?: string;
}

export function Tabs({
  tabs,
  defaultTab,
  onChange,
  variant = 'underline',
  className,
}: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  const variantStyles = {
    underline: {
      container: 'border-b border-gray-200 dark:border-gray-800',
      tab: (active: boolean, disabled?: boolean) =>
        clsx(
          'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
          active
            ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300',
          disabled && 'opacity-50 cursor-not-allowed'
        ),
    },
    pills: {
      container: 'flex gap-1',
      tab: (active: boolean, disabled?: boolean) =>
        clsx(
          'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
          active
            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-800',
          disabled && 'opacity-50 cursor-not-allowed'
        ),
    },
    boxed: {
      container: 'border border-gray-200 rounded-lg dark:border-gray-800 overflow-hidden',
      tab: (active: boolean, disabled?: boolean) =>
        clsx(
          'px-4 py-3 text-sm font-medium transition-colors border-r dark:border-gray-800 last:border-r-0',
          active
            ? 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
            : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/50',
          disabled && 'opacity-50 cursor-not-allowed'
        ),
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className={className}>
      <div className={clsx('flex', styles.container)}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && handleTabClick(tab.id)}
            disabled={tab.disabled}
            className={clsx(
              'flex items-center gap-2 whitespace-nowrap',
              styles.tab(activeTab === tab.id, tab.disabled)
            )}
          >
            {tab.icon}
            {tab.label}
            {tab.badge !== undefined && (
              <span className="ml-1 rounded-full bg-gray-200 dark:bg-gray-700 px-2 py-0.5 text-xs">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tabs.find((t) => t.id === activeTab)?.content}
      </div>
    </div>
  );
}
