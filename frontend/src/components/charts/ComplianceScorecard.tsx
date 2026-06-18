import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Shield, ShieldCheck, ShieldAlert } from 'lucide-react';

interface ComplianceScorecardProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { gauge: 'h-2', icon: 'h-4 w-4', text: 'text-lg' },
  md: { gauge: 'h-3', icon: 'h-6 w-6', text: 'text-2xl' },
  lg: { gauge: 'h-4', icon: 'h-8 w-8', text: 'text-3xl' },
};

export function ComplianceScorecard({
  score,
  label,
  size = 'md',
  className,
}: ComplianceScorecardProps) {
  const { t } = useTranslation();
  const config = sizeConfig[size];

  const getColor = () => {
    if (score >= 90) return 'bg-ok-500';
    if (score >= 75) return 'bg-ok-400';
    if (score >= 60) return 'bg-warning-400';
    if (score >= 40) return 'bg-warning-500';
    return 'bg-critical-500';
  };

  const getIcon = () => {
    if (score >= 75) return <ShieldCheck className={clsx(config.icon, 'text-ok-500')} />;
    if (score >= 40) return <ShieldAlert className={clsx(config.icon, 'text-warning-500')} />;
    return <ShieldAlert className={clsx(config.icon, 'text-critical-500')} />;
  };

  return (
    <div className={clsx('flex flex-col items-center gap-3', className)}>
      {getIcon()}
      <span className={clsx('font-bold text-gray-900 dark:text-gray-100', config.text)}>
        {score.toFixed(1)}%
      </span>
      <div className="w-full max-w-xs bg-gray-200 rounded-full dark:bg-gray-700">
        <div
          className={clsx('rounded-full transition-all duration-500', config.gauge, getColor())}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
      {label && (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {label}
        </span>
      )}
    </div>
  );
}
