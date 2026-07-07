import api from './api';

export interface BackupRecord {
  id: string;
  filename: string;
  sizeBytes: number;
  source: string;
  type: 'manual' | 'scheduled';
  status: 'running' | 'completed' | 'failed';
  errorMessage?: string;
  checksum?: string;
  createdById?: string;
  createdBy?: { id: string; firstName: string; lastName: string };
  createdAt: string;
}

export interface BackupScheduleConfig {
  enabled: boolean;
  cron: string;
  retention: number;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export const adminBackupService = {
  create: async (): Promise<BackupRecord> => {
    const response = await api.post('/admin/backup', {});
    return response.data;
  },

  list: async (params?: {
    type?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<BackupRecord>> => {
    const response = await api.get('/admin/backup', { params });
    return response.data;
  },

  getById: async (id: string): Promise<BackupRecord> => {
    const response = await api.get(`/admin/backup/${id}`);
    return response.data;
  },

  downloadUrl: (id: string): string => `/api/v1/admin/backup/${id}/download`,

  restore: async (id: string): Promise<void> => {
    await api.post(`/admin/backup/${id}/restore`);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/admin/backup/${id}`);
  },

  getSchedule: async (): Promise<BackupScheduleConfig> => {
    const response = await api.get('/admin/backup/schedule');
    return response.data;
  },

  updateSchedule: async (config: BackupScheduleConfig): Promise<BackupScheduleConfig> => {
    const response = await api.post('/admin/backup/schedule', config);
    return response.data;
  },
};
