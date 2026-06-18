import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import type { FindingsSummary } from '@/types';

interface PieChartProps {
  data: FindingsSummary[];
  height?: number;
}

const COLORS = {
  observation: '#3b82f6',
  minor: '#f59e0b',
  major: '#f97316',
  critical: '#ef4444',
};

export function FindingsPieChart({ data, height = 300 }: PieChartProps) {
  const { t } = useTranslation();

  const chartData = data.map((d) => ({
    name: t(`finding.severity.${d.severity}`, { defaultValue: d.severity }),
    value: d.count,
    severity: d.severity,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsPie>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
          label={({ name, percent }) =>
            `${name} ${(percent * 100).toFixed(0)}%`
          }
        >
          {chartData.map((entry) => (
            <Cell
              key={entry.severity}
              fill={COLORS[entry.severity as keyof typeof COLORS] || '#9ca3af'}
            />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--bg-color, #fff)',
            border: '1px solid var(--border-color, #e5e7eb)',
            borderRadius: '0.5rem',
          }}
        />
        <Legend />
      </RechartsPie>
    </ResponsiveContainer>
  );
}
