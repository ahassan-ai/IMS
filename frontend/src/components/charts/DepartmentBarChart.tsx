import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import type { DepartmentPerformance } from '@/types';

interface DepartmentBarChartProps {
  data: DepartmentPerformance[];
  height?: number;
}

const COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

export function DepartmentBarChart({
  data,
  height = 300,
}: DepartmentBarChartProps) {
  const { t } = useTranslation();

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
        <XAxis
          type="number"
          domain={[0, 100]}
          className="text-xs text-gray-500"
          tick={{ fill: 'currentColor' }}
          tickFormatter={(v) => `${v}%`}
        />
        <YAxis
          dataKey="department"
          type="category"
          className="text-xs text-gray-500"
          tick={{ fill: 'currentColor' }}
          width={80}
        />
        <Tooltip
          formatter={(value: number) => `${value.toFixed(1)}%`}
          contentStyle={{
            backgroundColor: 'var(--bg-color, #fff)',
            border: '1px solid var(--border-color, #e5e7eb)',
            borderRadius: '0.5rem',
          }}
        />
        <Bar dataKey="complianceRate" name={t('dashboard.complianceRate')} radius={[0, 4, 4, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
