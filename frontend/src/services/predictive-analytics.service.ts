import api from './api';
import type {
  TrendAnalysisResult,
  ForecastResult,
  AnomalyDetectionResult,
  DepartmentRisk,
} from '@/types';

export const predictiveAnalyticsService = {
  getTrends: async (params?: { departmentId?: string }): Promise<TrendAnalysisResult> => {
    const res = await api.get('/predictive-analytics/trends', { params });
    return res.data;
  },

  getForecast: async (params?: { months?: number; departmentId?: string }): Promise<ForecastResult> => {
    const res = await api.get('/predictive-analytics/forecast', { params });
    return res.data;
  },

  getAnomalies: async (params?: { startDate?: string; endDate?: string; departmentId?: string }): Promise<AnomalyDetectionResult> => {
    const res = await api.get('/predictive-analytics/anomalies', { params });
    return res.data;
  },

  getDepartmentRisks: async (): Promise<DepartmentRisk[]> => {
    const res = await api.get('/predictive-analytics/department-risks');
    return res.data;
  },
};
