import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  value?: ReactNode;
  trend?: { value: number; label: string; positive?: boolean };
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export function Card({
  title,
  subtitle,
  icon,
  value,
  trend,
  children,
  className,
  onClick,
  hoverable,
}: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-xl border bg-white p-6 shadow-sm dark:bg-gray-900 dark:border-gray-800',
        hoverable && 'cursor-pointer hover:shadow-md transition-shadow',
        className
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter') onClick(); } : undefined}
    >
      {(title || icon) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {icon && (
            <div className="text-gray-400 dark:text-gray-500">{icon}</div>
          )}
        </div>
      )}
      {value !== undefined && (
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {value}
        </p>
      )}
      {trend && (
        <div className="flex items-center gap-1 mt-2">
          <span
            className={clsx(
              'text-sm font-medium',
              trend.positive
                ? 'text-ok-600 dark:text-ok-400'
                : 'text-critical-600 dark:text-critical-400'
            )}
          >
            {trend.positive ? '+' : ''}{trend.value}%
          </span>
          <span className="text-sm text-gray-500">{trend.label}</span>
        </div>
      )}
      {children}
    </div>
  );
}
