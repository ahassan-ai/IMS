import api from '@/services/api';

export const dataExportService = {
  exportEntityData: async (
    entityType: string,
    format: string = 'csv',
    filters?: Record<string, unknown>,
  ): Promise<Blob> => {
    const params: Record<string, unknown> = { format };
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params[key] = value;
        }
      });
    }

    const response = await api.get(`/reports/data/${entityType}`, {
      params,
      responseType: 'blob',
    });
    return response as unknown as Blob;
  },
};
