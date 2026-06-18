import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import type { TrendData } from '@/types';

interface AuditTrendChartProps {
  data: TrendData[];
  height?: number;
}

export function AuditTrendChart({ data, height = 300 }: AuditTrendChartProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
        <XAxis
          dataKey="month"
          className="text-xs text-gray-500"
          tick={{ fill: 'currentColor' }}
        />
        <YAxis className="text-xs text-gray-500" tick={{ fill: 'currentColor' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--bg-color, #fff)',
            border: '1px solid var(--border-color, #e5e7eb)',
            borderRadius: '0.5rem',
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="audits"
          name={t('auditManagement.title')}
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
        <Line
          type="monotone"
          dataKey="findings"
          name={t('findings.title')}
          stroke="#f59e0b"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="ncrs"
          name={t('ncr.title')}
          stroke="#ef4444"
          strokeWidth={2}
          dot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
