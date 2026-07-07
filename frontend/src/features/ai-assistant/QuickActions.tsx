import { useTranslation } from 'react-i18next';
import {
  FileText,
  FileSearch,
  FileX,
  Search,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  TrendingUp,
  Calendar,
  Activity,
  Languages,
  Mic,
} from 'lucide-react';
import { clsx } from 'clsx';

interface QuickActionsProps {
  onAction: (action: string) => void;
}

const actions = [
  { key: 'writeFinding', icon: FileText, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
  { key: 'suggestClauses', icon: FileSearch, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' },
  { key: 'generateNcr', icon: FileX, color: 'text-red-600 bg-red-50 dark:bg-red-900/30' },
  { key: 'rootCauseAnalysis', icon: Search, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
  { key: 'suggestCapa', icon: ShieldCheck, color: 'text-green-600 bg-green-50 dark:bg-green-900/30' },
  { key: 'predictRecurring', icon: AlertTriangle, color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/30' },
  { key: 'generateReport', icon: BarChart3, color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/30' },
  { key: 'identifyHighRisk', icon: TrendingUp, color: 'text-rose-600 bg-rose-50 dark:bg-rose-900/30' },
  { key: 'scheduleAudits', icon: Calendar, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30' },
  { key: 'detectAnomalies', icon: Activity, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/30' },
  { key: 'translateReport', icon: Languages, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
  { key: 'voiceAssistant', icon: Mic, color: 'text-violet-600 bg-violet-50 dark:bg-violet-900/30' },
];

export function QuickActions({ onAction }: QuickActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.key}
            onClick={() => onAction(action.key)}
            className={clsx(
              'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:shadow-sm',
              action.color,
              'hover:scale-[1.02] active:scale-[0.98]'
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{t(`ai.${action.key}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
