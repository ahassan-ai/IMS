import { useState, useCallback, useEffect } from 'react';

export interface DashboardWidget {
  id: string;
  title: string;
  visible: boolean;
  order: number;
}

const STORAGE_KEY = 'ims-dashboard-widgets';

const DEFAULT_WIDGETS: DashboardWidget[] = [
  { id: 'executive-summary', title: 'dashboard.executiveDashboard', visible: true, order: 1 },
  { id: 'kpi-row', title: 'dashboard.kpis', visible: true, order: 2 },
  { id: 'trend-chart', title: 'dashboard.trendChart', visible: true, order: 3 },
  { id: 'department-performance', title: 'dashboard.departmentPerformance', visible: true, order: 4 },
  { id: 'findings-pie', title: 'dashboard.findingsBySeverity', visible: true, order: 5 },
  { id: 'risk-heatmap', title: 'dashboard.riskHeatMap', visible: true, order: 6 },
  { id: 'clause-heatmap', title: 'dashboard.clauseHeatmap', visible: true, order: 7 },
  { id: 'department-ranking', title: 'dashboard.departmentRanking', visible: true, order: 8 },
  { id: 'upcoming-audits', title: 'dashboard.upcomingAudits', visible: true, order: 9 },
  { id: 'recent-activity', title: 'dashboard.recentActivity', visible: true, order: 10 },
  { id: 'predictive-analytics', title: 'dashboard.predictiveAnalytics', visible: false, order: 11 },
  { id: 'anomaly-detection', title: 'dashboard.anomalyDetection', visible: false, order: 12 },
  { id: 'risk-based-schedule', title: 'dashboard.riskBasedSchedule', visible: false, order: 13 },
  { id: 'forecast-chart', title: 'dashboard.forecastChart', visible: false, order: 14 },
];

function loadWidgets(): DashboardWidget[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as DashboardWidget[];
      const merged = DEFAULT_WIDGETS.map((dw) => {
        const found = parsed.find((pw) => pw.id === dw.id);
        return found ?? dw;
      });
      merged.sort((a, b) => a.order - b.order);
      return merged;
    }
  } catch {}
  return [...DEFAULT_WIDGETS].sort((a, b) => a.order - b.order);
}

export function useDashboardWidgets() {
  const [widgets, setWidgets] = useState<DashboardWidget[]>(loadWidgets);
  const [customizing, setCustomizing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets));
    } catch {}
  }, [widgets]);

  const toggleWidget = useCallback((id: string) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w))
    );
  }, []);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setWidgets((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next.map((w, i) => ({ ...w, order: i + 1 }));
    });
  }, []);

  const reset = useCallback(() => {
    setWidgets([...DEFAULT_WIDGETS].sort((a, b) => a.order - b.order));
  }, []);

  const visibleWidgets = widgets.filter((w) => w.visible).sort((a, b) => a.order - b.order);

  return { widgets, visibleWidgets, customizing, setCustomizing, toggleWidget, reorder, reset };
}
