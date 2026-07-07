import api from './api';
import type { DashboardLayoutConfig, DashboardWidgetConfig, DashboardGridLayout } from '@/types';

export const dashboardLayoutService = {
  getAll: async (): Promise<DashboardLayoutConfig[]> => {
    const res = await api.get('/dashboard-layouts');
    return res.data;
  },

  getDefault: async (): Promise<DashboardLayoutConfig | null> => {
    const res = await api.get('/dashboard-layouts/default');
    return res.data;
  },

  create: async (data: { name: string; isDefault?: boolean; widgets?: DashboardWidgetConfig[]; layouts?: DashboardGridLayout[] }): Promise<DashboardLayoutConfig> => {
    const res = await api.post('/dashboard-layouts', data);
    return res.data;
  },

  update: async (id: string, data: Partial<{ name: string; isDefault: boolean; widgets: DashboardWidgetConfig[]; layouts: DashboardGridLayout[] }>): Promise<DashboardLayoutConfig> => {
    const res = await api.patch(`/dashboard-layouts/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/dashboard-layouts/${id}`);
  },
};
